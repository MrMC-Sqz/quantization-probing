"""Exercise HiF4 conversion, padded slots, noncontiguous pages and both selection stages."""
from types import SimpleNamespace

import torch
import torch_npu

from vllm_ascend.models.deepseek_v41 import indexer_hif4 as impl
from vllm_ascend.quantization.hif4_fake_quant import fake_quant_hif4_bf16

torch.manual_seed(20261207)
q = torch.randn(5, 32, 128).bfloat16()
raw = torch.randn(384, 128).bfloat16()
raw[0] = 0
raw[1] = torch.linspace(-26, 26, 128).bfloat16()
quant, _ = impl.quantize_query(q.npu())
assert torch.equal(quant.cpu(), fake_quant_hif4_bf16(q))
print("query roundtrip passed", flush=True)
pages = torch.tensor([5, 1, 3])
i = torch.arange(384)
slots = torch.stack((pages[i // 128], i % 128), dim=-1).int()
slots[-1] = -1
storage = torch.full((6, 128 * 80), 77, dtype=torch.uint8, device="npu")
data = storage[:, :128*64].view(6, 128, 1, 64)
meta = storage[:, 128*64:128*72].view(6, 128, 1, 8)
impl.write_keys(raw.npu(), slots.npu(), (data, meta))
decoded = impl.read_keys((data, meta), pages.npu(), 383).cpu()
assert torch.equal(decoded, fake_quant_hif4_bf16(raw[:-1]))
assert (storage[0].cpu() == 77).all() and (data[3,-1].cpu() == 77).all()
assert (storage[:, 128*72:].cpu() == 77).all()
print("packed paged K and masks passed", flush=True)
w = torch.randn(5, 32)
md = SimpleNamespace(num_reqs=2, query_start_loc_cpu=torch.tensor([0,3,5]),
                     seq_lens_cpu=torch.tensor([766, 256]), block_table=torch.stack((pages, pages.flip(0))).npu())
pos = torch.tensor([0, 762, 765, 254, 255]).npu()
lengths = torch.empty(5, dtype=torch.int32, device="npu")
clen = torch.empty_like(lengths)
def run(query, source, filtered, candidates):
    return impl.select(query, w.npu(), pos, (data, meta), md, ratio=2, topk=12, source=source,
                       filtered=filtered, candidate_count=4, block_size=8, candidates=candidates,
                       candidate_lengths=clen, lengths=lengths, output=None)

def reference(query, prior=None):
    indices = torch.full((5,12), -1, dtype=torch.int32)
    cands = torch.full((5,4), -1, dtype=torch.int32)
    for row, p in enumerate(pos.cpu().tolist()):
        n = (p+1)//2
        if not n:
            continue
        key = decoded[:n] if row < 3 else impl.read_keys((data,meta), pages.flip(0).npu(), n).cpu()
        prod = (query[row].float() @ key.float().T).bfloat16().float().clamp_min(0)
        acc = torch.zeros(n)
        for h in range(32):
            acc = (acc + prod[h] * w[row,h].bfloat16().float()).bfloat16().float()
        blocks = torch.nn.functional.pad(acc, (0,-n%8), value=-torch.inf).reshape(-1,8).amax(-1)
        blocks[-1] = torch.inf
        top = sorted(range(len(blocks)), key=lambda i:(-blocks[i].item(),i))[:4]
        cands[row,:len(top)] = torch.tensor(sorted(top))
        pool = range(n) if prior is None else [i for i in range(n) if i//8 in prior[row]]
        best = sorted(pool, key=lambda i:(-acc[i].item(),i))[:12]
        indices[row,:len(best)] = torch.tensor(sorted(best), dtype=torch.int32)
    return indices, cands

a, c = run(quant, True, False, None)
want, blocks = reference(quant.cpu())
assert torch.equal(c.cpu()[:,0], blocks), (c.cpu(),blocks)
assert torch.equal(a.cpu(), want), (a.cpu(),want)
assert torch.equal(lengths.cpu(), (want>=0).sum(-1).int())
assert torch.equal(clen.cpu(), (blocks>=0).sum(-1).int())
b, _ = run(-quant, False, True, c)
want, _ = reference(-quant.cpu(), blocks)
assert torch.equal(b.cpu(),want), (b.cpu(),want)
print("source, consumer, mixed requests, causal mask and lengths passed")
