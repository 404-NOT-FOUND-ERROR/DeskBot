"""Optional build step. The preview is bundled, Python and CAD files are not needed to play.
Use Python 3 + NumPy to read the S17 owner's exterior only, in millimetres.
No CAD output. Reindex a hard corner when smooth normal weights would erase a crease.
"""
import json
from pathlib import Path
from struct import pack
import sys
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
src=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent/'S17-WishLab'/'assets'
target=ROOT/'web'/'port'/'s17.bin'
meta=json.loads((src/'core.json').read_text(encoding='utf-8-sig'))
assert meta['unit']=='mm' and meta['scene'].startswith('方案 17')
data=np.load(src/'s17.npz',allow_pickle=False)
def length(v):
    return np.maximum(np.linalg.norm(v,axis=1)[:,None],1e-16)
def unit(v):
    return v/length(v)

with target.open('wb') as out:
    out.write(b'S17M')
    for name in ['front','glass','rear','base','lid']:
        # +Z up, +Y front -> +Y up, +Z front. Reflect X to preserve orientation.
        v=data[name+'_v'].astype(np.float64)[:,[0,2,1]]*np.array([-1.,1.,1.])
        f=data[name+'_f'].astype(np.int64)
        assert f.min()==0 and f.max()<len(v)
        t=v[f]
        normal=unit(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]))
        ns=np.zeros_like(v)
        for i in range(3):
            a=unit(t[:,(i+1)%3]-t[:,i])
            b=unit(t[:,(i+2)%3]-t[:,i])
            angle=np.arccos((a*b).sum(axis=1).clip(-1.,1.))
            np.add.at(ns,f[:,i],normal*angle[:,None])
        ns=unit(ns)
        seam=(normal[:,None,:]*ns[f]).sum(axis=2)<.786
        j,k=np.where(seam)
        uv=np.vstack([v,t[j,k]])
        nn=np.vstack([ns,normal[j]])
        ix=f.copy()
        ix[j,k]=np.arange(len(j))+len(v)
        assert np.allclose(uv[ix],t) and np.isfinite(nn).all()
        print(name,len(v),'vertices',len(f),'triangles')
        out.write(pack('<II',len(uv),len(f)*3))
        out.write(uv.astype('<f4').tobytes())
        out.write(np.round(nn.clip(-1,1)*32767).astype('<i2').tobytes())
        if out.tell()%4:
            out.write(b'\0\0')
        out.write(ix.astype('<u4').tobytes())
print('Preview only',target.stat().st_size)
