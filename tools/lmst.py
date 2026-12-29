# all shop light maps on one scale (range 8), and one file describing the rooms
import json,glob,os,numpy as np
from PIL import Image
d={}
for p in 'abcd':d.update(json.load(open(f'out/stores_{p}.json')))
json.dump({k:{q:([[round(c,3) if isinstance(c,float) else c for c in r] for r in x] if isinstance(x,list) and x and isinstance(x[0],list) else x) for q,x in v.items()} for k,v in d.items()},open('game/data/stores.json','w'),separators=(',',':'))
for k in d:
    f=f'out/lm/{k}.webp'
    if not os.path.exists(f'out/lm/{k}.json'):print('no map yet',k);Image.new('RGB',(64,64),(90,88,84)).save(f'game/data/shops/{k}.webp');continue
    r=json.load(open(f'out/lm/{k}.json'));a=np.asarray(Image.open(f).convert('RGB'),float)*np.sqrt(r/8);Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8)).save(f'game/data/shops/{k}.webp',quality=96,method=5)
print(sum(os.path.getsize(x) for x in glob.glob('game/data/shops/*'))//1024,'KB')
