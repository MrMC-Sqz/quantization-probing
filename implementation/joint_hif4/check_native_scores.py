"""Run the deployed native MXFP4 scorer and new reduction on exactly representable inputs."""
import torch
import torch_npu
from vllm_ascend.models.deepseek_v41.indexer_hif4 import scores, best
from vllm_ascend.ops import packaged_attention as ops
from vllm_ascend.ops.triton.quantize_mxfp4_indexer import quantize_mxfp4_indexer

torch.manual_seed(314159)
def samples(rows, heads):
    levels = torch.tensor([-6,-4,-3,-2,-1.5,-1,-.5,0,.5,1,1.5,2,3,4,6]).bfloat16()
    x = levels[torch.randint(len(levels), (rows,heads,128))]
    x[:,:,::32] = 6
    return x.npu()

n = 1024
q = samples(1, 32)
k = samples(n, 1)
w = torch.randn(1,32).npu()
data, scale = quantize_mxfp4_indexer(k)
qd, qs = quantize_mxfp4_indexer(q)
loc = torch.tensor([0,1],dtype=torch.int32).npu()
seq = torch.tensor([n],dtype=torch.int32).npu()
opts = dict(mask_mode=3, cmp_ratio=1, layout_q="TND", layout_k="PA_BBND",
            candidate_topk_blocks=64, candidate_block_size=8)
md = ops.quant_lightning_indexer_metadata(cu_seqlens_q=loc, seqused_k=seq,
        batch_size=1,num_heads_q=32,num_heads_k=1,head_dim=128,topk=512,**opts)
ids, values, candidates, lengths = ops.quant_lightning_indexer(
    qd,data.view(-1,128,1,64),w,qs.view(1,32,2,2),scale.view(-1,128,1,2,2),
    512,1,cu_seqlens_q=loc,seqused_k=seq,block_table=torch.arange(n//128,dtype=torch.int32).view(1,-1).npu(),
    metadata=md,return_value=True,**opts)
s = scores(q,k[:,0],w).cpu()
idx = ids.cpu().reshape(1,-1).long()
vals = values.cpu().reshape(1,-1).float()
pred = s.gather(1,idx)
print("native score type",values.dtype,"mismatches",int((pred!=vals).sum()),"max difference",float((pred-vals).abs().max()),flush=True)
print("sample native",vals[0,:8],"custom",pred[0,:8],flush=True)
assert torch.equal(pred,vals)
ours = best(s,512)[0].long()
outside = set(idx[0].tolist()) ^ set(ours[0].tolist())
assert all(s[0,i] == s[0,ours[0]].min() for i in outside)
blocks=s.view(1,-1,8).amax(-1)
blocks[0,-1]=torch.inf
ours=best(blocks,64)[0].long()
native=candidates.cpu().flatten()[:int(lengths.cpu().item())].tolist()
boundary=blocks[0,ours[0]].min()
assert len(set(native))==64 and all(blocks[0,i]==boundary for i in set(native)^set(ours[0].tolist()))
print("native score, position and candidate top-k passed; position boundary differences",len(outside))
