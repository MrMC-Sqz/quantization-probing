"""Export the 40 x 384 main routed experts. Requires Python 3.11+ and pack.so."""
import argparse
import ctypes
import fcntl
import hashlib
import json
import mmap
import os
import struct
import sys
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from pathlib import Path

FORMAT = "dsv41-hif4-block64-v1"
LAYERS, EXPERTS, GROUP = 40, 384, 8
SHAPES = {"w1": (2304, 5120), "w3": (2304, 5120), "w2": (5120, 2304)}


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def dump(path, data):
    temp = path.with_suffix(".tmp")
    with temp.open("w") as stream:
        json.dump(data, stream, separators=(",", ":"))
        stream.flush()
        os.fsync(stream.fileno())
    temp.replace(path)


def export(model, out, workers, library):
    idx = model / "model.safetensors.index.json"
    weights = json.loads(idx.read_text())["weight_map"]
    config = json.loads((model / "config.json").read_text())["text_config"]
    dims = (config["num_hidden_layers"], config["n_routed_experts"], config["hidden_size"], config["moe_intermediate_size"])
    if dims != (LAYERS, EXPERTS, 5120, 2304) or sys.byteorder != "little":
        raise ValueError("Unsupported model or byte order")
    pointer = ctypes.c_void_p
    fn = ctypes.CDLL(str(library.resolve())).pack_hif4
    fn.argtypes = [pointer, pointer, pointer, pointer, ctypes.c_size_t]
    fn.restype = ctypes.c_int
    signature = dict(format=FORMAT, index_sha256=sha(idx), config_sha256=sha(model/"config.json"),
                     layers=LAYERS, experts=EXPERTS, experts_per_shard=GROUP)
    marker = out/"source.json"
    if marker.exists() and json.loads(marker.read_text()) != signature:
        raise ValueError("Destination belongs to another source")
    dump(marker, signature)
    source = {}
    with ExitStack() as stack:
        for name in sorted({path for key,path in weights.items() if key.startswith("layers.") and ".ffn.experts." in key}):
            stream = stack.enter_context((model/name).open("rb"))
            length, = struct.unpack("<Q", stream.read(8))
            header = json.loads(stream.read(length))
            data = stack.enter_context(mmap.mmap(stream.fileno(), 0, access=mmap.ACCESS_COPY))
            source[name] = (data, header, length+8)

        def tensor(key, dtype, shape):
            data, header, base = source[weights[key]]
            item = header[key]
            lo, hi = item["data_offsets"]
            if item["dtype"] != dtype or item["shape"] != list(shape) or hi-lo != shape[0]*shape[1]:
                raise ValueError(f"Unexpected tensor {key}: {item}")
            return data, base+lo, hi-lo

        def emit(job):
            layer, first = job
            name = f"layer-{layer:02d}/experts-{first:03d}-{first+GROUP-1:03d}.safetensors"
            dest = out/name
            dest.parent.mkdir(exist_ok=True)
            receipt = dest.with_suffix(".json")
            if dest.exists() and receipt.exists():
                saved = json.loads(receipt.read_text())
                if saved["sha256"] != sha(dest):
                    raise ValueError(f"Corrupt shard {dest}")
                return name, saved
            header, offset = {}, 0
            for proj,(n,k) in SHAPES.items():
                for kind,dtype,cols,size in [("codes","U8",k//2,1),("scales","I32",k//64,4)]:
                    key = f"{proj}.{kind}"
                    end = offset + GROUP*n*cols*size
                    header[key] = dict(dtype=dtype,shape=[GROUP,n,cols],data_offsets=[offset,end])
                    offset = end
            blob = json.dumps(header,separators=(",",":")).encode()
            blob += b" " * (-len(blob)%8)
            start = 8+len(blob)
            temp = dest.with_suffix(".partial")
            digests = {}
            with temp.open("w+b") as f:
                f.write(struct.pack("<Q",len(blob))+blob)
                f.truncate(start+offset)
                f.flush()
                with mmap.mmap(f.fileno(),0) as mapped:
                    dst = ctypes.addressof(ctypes.c_ubyte.from_buffer(mapped))
                    for i in range(GROUP):
                        for proj,(n,k) in SHAPES.items():
                            key = f"layers.{layer}.ffn.experts.{first+i}.{proj}"
                            params=[]
                            h=hashlib.sha256()
                            for suffix,dtype,shape in [("weight","I8",(n,k//2)),("scale","F8_E8M0",(n,k//32))]:
                                data, off, count = tensor(key+"."+suffix,dtype,shape)
                                params.append(ctypes.addressof(ctypes.c_ubyte.from_buffer(data,off)))
                                h.update(memoryview(data)[off:off+count])
                            digests[f"{first+i}.{proj}"] = h.hexdigest()
                            codes=start+header[proj+".codes"]["data_offsets"][0]+i*n*(k//2)
                            scales=start+header[proj+".scales"]["data_offsets"][0]+i*n*(k//64)*4
                            err=fn(*params,dst+codes,dst+scales,n*k//64)
                            if err: raise ValueError(f"Invalid nonfinite MXFP4 {key}, code {err}")
                os.fsync(f.fileno())
            result=dict(sha256=sha(temp),bytes=temp.stat().st_size,source_tensors=digests)
            temp.replace(dest)
            dump(receipt,result)
            return name,result

        jobs=[(l,e) for l in range(LAYERS) for e in range(0,EXPERTS,GROUP)]
        with ThreadPoolExecutor(max_workers=workers) as pool:
            files={}
            for name,entry in pool.map(emit,jobs):
                files[name]=entry
                if len(files)%48==0: print(f"Completed {len(files)}/{len(jobs)} shards",flush=True)
        dump(out/"index.json",dict(**signature, shards=files))
        print("Published",len(files),"shards",sum(e["bytes"] for e in files.values()),"bytes",flush=True)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model",type=Path)
    parser.add_argument("destination",type=Path)
    parser.add_argument("--workers",type=int,default=32)
    parser.add_argument("--library",type=Path,default=Path(__file__).with_name("pack.so"))
    args=parser.parse_args()
    args.destination.mkdir(parents=True,exist_ok=True)
    with (args.destination/".convert.lock").open("a") as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        export(args.model,args.destination,args.workers,args.library)
