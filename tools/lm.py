import numpy as np,json
from PIL import Image
from scipy.ndimage import gaussian_filter,median_filter
import sys,os
meta=json.load(open('game/data/lm.json')) if os.path.exists('game/data/lm.json') else {}
for n in sys.argv[1:]:
    a=np.load(f'out/lm_{n}.npy');r=float(min(16,np.percentile(a.max(-1),99.7)*1.3));print(n,a.shape,'range',round(r,2))
    b=np.stack([median_filter(a[...,c],3) for c in range(3)],-1);b=np.where((a>b*1.6+.02),b,a)      # fireflies
    Image.fromarray((np.sqrt(np.clip(b/r,0,1))*255+.5).astype(np.uint8)[::-1]).save(f'game/data/lm_{n}.webp',quality=93,method=5);meta[n]=round(r,3)
json.dump(meta,open('game/data/lm.json','w'))
