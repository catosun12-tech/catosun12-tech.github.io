# smoother lightmaps for the big rooms: blur only where neighbours nearly agree
import numpy as np,json,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,median_filter
meta=json.load(open('game/data/lm.json'))
for n in sys.argv[1:]:
    a=np.load(f'out/lm_{n}.npy');r=meta[n];b=np.stack([median_filter(a[...,c],3) for c in range(3)],-1);a=np.where(a>b*1.5+.02,b,a)
    for s in(1.2,2.4,3.6):
        g=np.stack([gaussian_filter(a[...,c],s) for c in range(3)],-1);l=a.mean(-1);m=g.mean(-1);w=np.exp(-((l-m)/(.22*m+.01))**2)[...,None];a=a*(1-w)+g*w
    Image.fromarray((np.sqrt(np.clip(a/r,0,1))*255+.5).astype(np.uint8)[::-1]).save(f'game/data/lm_{n}.webp',quality=93,method=5)
