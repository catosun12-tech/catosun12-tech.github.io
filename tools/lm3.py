# lightmap for the flat: remove speckles, smooth where neighbours agree, save without loss
import numpy as np,json,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,median_filter
n=sys.argv[1];r=json.load(open('game/data/lm.json'))[n];a=np.load(f'out/lm_{n}.npy');M=lambda a,k:np.stack([median_filter(a[...,c],k) for c in range(3)],-1)
b=M(a,3);a=np.where((a>b*1.4+.01),b,a);L=lambda a:a.mean(-1,keepdims=True)
for k in(5,7):b=M(a,k);x,y=L(a),L(b);a=np.where((x>y*1.10+.002)&(x<y*3)|(x<y*.88)&(x>y*.4),b,a)
for s in(1.0,2.0,3.0):
    g=np.stack([gaussian_filter(a[...,c],s) for c in range(3)],-1);l=a.mean(-1);m=g.mean(-1);w=np.exp(-((l-m)/(.2*m+.006))**2)[...,None];a=a*(1-w)+g*w
x=np.sqrt(np.clip(a/r,0,1))*255;x=np.clip(x+np.random.default_rng(1).uniform(0,1,x.shape[:2])[...,None],0,255).astype(np.uint8)[::-1]
Image.fromarray(x).save(f'game/data/lm_{n}.webp',lossless=True,method=5);print(os.path.getsize(f'game/data/lm_{n}.webp'))
