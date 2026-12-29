# smooths the 4 px and 8 px blocks that lossy webp left in the light maps, without touching edges
import numpy as np,glob,json,os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def one(f):
    k=os.path.basename(f)[:-5];r=json.load(open(f[:-5]+'.json'));a=np.asarray(Image.open(f).convert('RGB'),np.float32);L=a.mean(2);R=6
    P=np.pad(a,((R,R),(R,R),(0,0)),'edge');Q=np.pad(L,R,'edge');s=np.zeros_like(a);w=np.zeros_like(L);h,W=L.shape
    for dy in range(-R,R+1):
        for dx in range(-R,R+1):
            if dx*dx+dy*dy>R*R+2:continue
            q=Q[R+dy:R+dy+h,R+dx:R+dx+W];p=P[R+dy:R+dy+h,R+dx:R+dx+W];d=np.abs(p-a).max(2);g=np.exp(-(dx*dx+dy*dy)/24.-(d/3.6)**2);s+=p*g[...,None];w+=g
    o=s/w[...,None]*np.sqrt(r/8);o=np.clip(o+.5,0,255).astype(np.uint8);Image.fromarray(o).save(f'game/data/shops/{k}.jpg',quality=96,subsampling=0,optimize=True);return k
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:print(len(list(e.map(one,glob.glob('out/lm/*.webp')))))
