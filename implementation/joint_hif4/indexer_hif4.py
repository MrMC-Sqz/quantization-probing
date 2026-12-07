"""DeepSeek V4.1 index Q and paged K. Packed layout matches the routed HiF4 codec."""
import torch
from torch.nn import functional as F
from vllm.triton_utils import tl, triton
from vllm.logger import init_logger

logger = init_logger(__name__)

from vllm_ascend.quantization.hif4_offline_weights import expand


@triton.jit
def _convert(x, out, meta, slots, PAGE: tl.constexpr, ROW: tl.constexpr,
             MPAGE: tl.constexpr, MROW: tl.constexpr, STORE_K: tl.constexpr):
    row = tl.program_id(0)
    i = tl.arange(0, 128)
    v = tl.load(x + row * 128 + i).to(tl.float32)
    mag = tl.abs(v)
    m4 = tl.max(tl.reshape(mag, (32, 4)), 1)
    m8 = tl.max(tl.reshape(m4, (16, 2)), 1)
    m64 = tl.max(tl.reshape(m8, (2, 8)), 1)
    base = (m64 * 0.142578125).to(tl.bfloat16).to(tl.float32)
    bits = tl.minimum(tl.maximum(base, 2.0**-48), 49152.).to(tl.int32, bitcast=True)
    bits = (bits + 1048575 + ((bits >> 21) & 1)) & -2097152
    base = bits.to(tl.float32, bitcast=True)
    inv = (1.0 / base).to(tl.bfloat16).to(tl.float32)
    e8 = tl.reshape(tl.reshape(m8, (2, 8)) * inv[:, None] >= 4., (16,))
    scaled = tl.reshape(tl.reshape(m4, (2, 16)) * inv[:, None], (16, 2))
    e4 = tl.reshape(scaled >= tl.where(e8, 4., 2.)[:, None], (32,))
    micro = tl.reshape(tl.reshape(tl.where(e4, 2., 1.), (16, 2)) * tl.where(e8, 2., 1.)[:, None], (32,))
    units = tl.reshape(tl.reshape(mag, (2, 64)) * inv[:, None], (32, 4))
    level = tl.minimum(tl.floor(units / micro[:, None] * 4. + 0.5), 7.)
    if STORE_K:
        code = tl.reshape(level, (128,)).to(tl.int32) | ((v < 0).to(tl.int32) << 3)
        packed = tl.sum(tl.reshape(code, (64, 2)) << (tl.arange(0, 2)[None, :] * 4), 1)
        page = tl.load(slots + row * 2).to(tl.int64)
        slot = tl.load(slots + row * 2 + 1).to(tl.int64)
        valid = (page >= 0) & (slot >= 0)
        tl.store(out + page * PAGE + slot * ROW + tl.arange(0, 64), packed.to(tl.uint8), mask=valid)
        exp8 = tl.sum(tl.reshape(e8.to(tl.int32), (2, 8)) << tl.arange(0, 8)[None, :], 1)
        exp4 = tl.sum(tl.reshape(e4.to(tl.int32), (2, 16)) << tl.arange(0, 16)[None, :], 1)
        word = (((bits >> 23) - 79) << 2) | ((bits >> 21) & 3) | (exp8 << 8) | (exp4 << 16)
        metadata = tl.reshape(word[:, None] >> (tl.arange(0, 4)[None, :] * 8), (8,))
        tl.store(meta + page * MPAGE + slot * MROW + tl.arange(0, 8), metadata.to(tl.uint8), mask=valid)
    else:
        val = tl.reshape(tl.reshape(level * micro[:, None], (2, 64)) * (base * 0.25)[:, None], (128,))
        tl.store(out + row * 128 + i, tl.where(v < 0, -val, val))


def _check(x):
    if x.shape[-1] != 128 or x.dtype != torch.bfloat16:
        raise ValueError("HiF4 indexer requires BF16 with head width 128")


def quantize_query(x):
    _check(x)
    out = torch.empty_like(x, memory_format=torch.contiguous_format)
    if x.numel():
        _convert[(x.numel() // 128,)](x.contiguous(), out, out, out, 0, 0, 0, 0, False)
    return out, None


def write_keys(key, slots, cache):
    _check(key)
    data, meta = cache
    if slots.shape != (key.shape[0], 2) or data.shape[-1] != 64 or meta.shape[-1] != 8:
        raise ValueError("Unexpected index K cache or slot dimensions")
    if key.shape[0]:
        _convert[(key.shape[0],)](key.contiguous(), data, meta, slots.contiguous(),
                                  *data.stride()[:2], *meta.stride()[:2], True)


@triton.jit
def _round_bf16(x):
    bits = x.to(tl.int32, bitcast=True)
    return ((bits + 32767 + ((bits >> 16) & 1)) & -65536).to(tl.float32, bitcast=True)


@triton.jit
def _weighted_relu(dot, weight, out, n, HEADS: tl.constexpr, TILE: tl.constexpr):
    row = tl.program_id(0)
    offs = tl.program_id(1) * TILE + tl.arange(0, TILE)
    acc = tl.full((TILE,), 0, tl.float32)
    for h in range(HEADS):
        d = tl.load(dot + (row * HEADS + h) * n + offs, mask=offs < n, other=0).to(tl.float32)
        w = _round_bf16(tl.load(weight + row * HEADS + h))
        acc = _round_bf16(tl.fma(tl.maximum(d, 0.), w, acc))
    tl.store(out + row * n + offs, acc, mask=offs < n)


def scores(q, k, weights):
    rows, heads, dim = q.shape
    dot = torch.mm(q.reshape(-1, dim), k.T).contiguous()
    out = torch.empty((rows, len(k)), device=q.device, dtype=torch.float32)
    _weighted_relu[(rows, triton.cdiv(len(k), 128))](dot, weights.contiguous(), out, len(k), heads, 128)
    return out


def read_keys(cache, block_table, count):
    data, meta = cache[:2]
    page_size = data.shape[1]
    pages = block_table[:(count + page_size - 1) // page_size].long()
    codes = data.index_select(0, pages).reshape(-1, 64)[:count].contiguous()
    words = meta.index_select(0, pages).reshape(-1, 8)[:count].contiguous().view(torch.int32)
    return expand(codes, words)


def best(values, limit):
    # Stable order breaks equal-score ties in favor of the earlier position.
    order = torch.argsort(values, dim=-1, descending=True, stable=True)[:, :limit]
    valid = values.gather(1, order) != -torch.inf
    length = valid.sum(-1).int()
    order = order.masked_fill(~valid, values.shape[1]).sort(-1).values
    return order.masked_fill(order == values.shape[1], -1).int(), length


def select(query, weights, positions, cache, md, *, ratio, topk, source, filtered,
           candidate_count, block_size, candidates, candidate_lengths, lengths, output):
    logger.info_once("Joint HiF4 indexer selection active (Q and packed K)")
    reqs = getattr(md, "num_actual_reqs", md.num_reqs)
    cu = md.query_start_loc_cpu if md.query_start_loc_cpu is not None else md.query_start_loc
    starts = cu[:reqs + 1].tolist()
    if md.seq_lens_cpu is None:
        counts = md.cache_seq_lens[:reqs].tolist()
    else:
        counts = [length // ratio for length in md.seq_lens_cpu[:reqs].tolist()]
    if output is None:
        output = torch.empty((len(query), topk), dtype=torch.int32, device=query.device)
    output.fill_(-1)
    if lengths is not None:
        lengths.zero_()
    if source:
        candidates = torch.full((len(query), 1, candidate_count), -1, dtype=torch.int32, device=query.device)
        candidate_lengths.zero_()
    for req, (start, end) in enumerate(zip(starts, starts[1:])):
        count = counts[req]
        if not count or end == start:
            continue
        ids = torch.arange(count, device=query.device)
        # If all keys fit, selecting every visible position needs no score.
        # A consumer still applies its source's actual candidate list.
        if not filtered and count <= topk and (not source or (count + block_size - 1) // block_size <= candidate_count):
            rows = slice(start, end)
            visible = ((positions[rows] + 1) // ratio).clamp(0, count)
            output[rows, :count] = torch.where(ids < visible[:, None], ids, -1).int()
            if lengths is not None:
                lengths[rows].copy_(visible.reshape_as(lengths[rows]))
            if source:
                blocks = torch.arange((count + block_size - 1) // block_size, device=query.device)
                nblocks = (visible + block_size - 1) // block_size
                candidates[rows, 0, :len(blocks)] = torch.where(blocks < nblocks[:, None], blocks, -1).int()
                candidate_lengths[rows].copy_(nblocks.reshape_as(candidate_lengths[rows]))
            continue
        keys = read_keys(cache, md.block_table[req], count)
        for lo in range(start, end, 16):
            rows = slice(lo, min(lo + 16, end))
            visible = (positions[rows] + 1) // ratio
            logits = scores(query[rows], keys, weights[rows])
            logits.masked_fill_(ids[None, :] >= visible[:, None], -torch.inf)
            if source:
                blocks = F.pad(logits, (0, -count % block_size), value=-torch.inf)
                blocks = blocks.reshape(len(logits), -1, block_size).amax(-1)
                # The checkpoint reference pins the most recent visible candidate block.
                last = (visible - 1) // block_size
                blocks.masked_fill_(torch.arange(blocks.shape[1], device=query.device) == last[:, None], torch.inf)
                chosen, size = best(blocks, candidate_count)
                candidates[rows, 0, :chosen.shape[1]] = chosen
                candidate_lengths[rows].copy_(size.reshape_as(candidate_lengths[rows]))
            if filtered:
                nblocks = (count + block_size - 1) // block_size
                chosen = candidates[rows, 0].long()
                ok = (chosen >= 0) & (chosen < nblocks)
                ok &= torch.arange(chosen.shape[1], device=query.device) < candidate_lengths[rows].reshape(-1, 1)
                keep = torch.zeros((len(logits), nblocks + 1), dtype=torch.int32, device=query.device)
                keep.scatter_(1, torch.where(ok, chosen, nblocks), 1)
                logits.masked_fill_(keep[:, ids // block_size] == 0, -torch.inf)
            selected, size = best(logits, topk)
            output[rows, :selected.shape[1]] = selected
            if lengths is not None:
                lengths[rows].copy_(size.reshape_as(lengths[rows]))
    return output, candidates
