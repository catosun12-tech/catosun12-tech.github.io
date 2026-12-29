import numpy as np,json,glob,os,sys
sys.path.insert(0,'tools');from lines import L
import soundfile as sf
if glob.glob('game/audio/v_*.mp3'):
    blob=b'';idx={}
    for w in L:
        for c in L[w]:
            for j,t in enumerate(L[w][c]):
                k=f'{w}_{c}_{j}';d=open(f'game/audio/v_{k}.mp3','rb').read();a,sr=sf.read(f'out/voice/{k}.wav');h=sr//25;lip=[]
                for i in range(0,len(a)-h,h):
                    s=a[i:i+h];e=np.sqrt((s**2).mean());S=np.abs(np.fft.rfft(s*np.hanning(h)))**2;f=np.fft.rfftfreq(h,1/sr);tot=S.sum()+1e-9
                    hi=S[f>3000].sum()/tot;lo=S[f<520].sum()/tot;o=min(1,e*5.5)
                    lip+=[int(9*o*(1-hi)),int(9*o*lo),int(9*o*hi)]
                idx[k]=dict(o=len(blob),n=len(d),t=t,l=''.join(map(str,[min(9,x) for x in lip])));blob+=d
    open('game/audio/voices.bin','wb').write(blob);json.dump(idx,open('game/audio/voices.json','w'),separators=(',',':'))
    for f in glob.glob('game/audio/v_*.mp3'):os.remove(f)
# animations
B=None;meta={};out=[];off=0
for f in sorted(glob.glob('out/anim/*.npz')):
    z=np.load(f);b=[str(x) for x in z['b']];B=B or b;ix=[b.index(x) for x in B];q=z['q'][:,ix];p=z['p'].copy();h=z['h'];n=len(q);spd=0;p=p-(h if 'crouch' in f else 0)
    if 'walk' in f or 'run' in f: spd=float((h[-1,2]-h[0,2])/((n-1)/20));p=p-h
    a=np.concatenate([np.round(q*32767).astype(np.int16).reshape(n,-1),np.round(p*8000).astype(np.int16)],1);out.append(a.tobytes());meta[os.path.basename(f)[:-4]]=dict(o=off,n=n,v=round(spd,3));off+=a.nbytes
os.makedirs('game/data',exist_ok=True);open('game/data/anims.bin','wb').write(b''.join(out));json.dump(dict(bones=B,fps=20,clips=meta),open('game/data/anims.json','w'),separators=(',',':'))
print('anims',off,len(B),{k:v['v'] for k,v in meta.items() if v['v']})
