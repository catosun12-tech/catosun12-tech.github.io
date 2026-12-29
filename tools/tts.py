import sys,os,json,re,numpy as np,soundfile as sf
sys.path.insert(0,'tools');from lines import CAST,L
import onnxruntime as ort
from kokoro_onnx import Kokoro
i,n=int(sys.argv[1]),int(sys.argv[2])
o=ort.SessionOptions();o.intra_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('tts/kokoro.onnx',o,providers=['CPUExecutionProvider']),'tts/voices.bin')
jobs=[(w,c,j,t) for w in L for c in L[w] for j,t in enumerate(L[w][c])]
jobs=[x for x in jobs if len(sys.argv)<4 or x[0] in sys.argv[3].split(',')]
os.makedirs('out/voice',exist_ok=True)
for w,c,j,t in jobs[i::n]:
    if os.path.exists(f'out/voice/{w}_{c}_{j}.wav'):continue
    v,s=CAST[w];sp=s*(.86 if c=='drunk' else 1.12 if c in('taunt','watch','fight','mad') else 1)
    a,sr=k.create(t,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us')
    a=np.asarray(a,float);e=np.abs(a)>.01*np.abs(a).max();ix=np.where(e)[0];a=a[max(0,ix[0]-600):ix[-1]+2400]
    if c in('taunt','mad','fight','watch','hurt'): a=np.tanh(a/np.abs(a).max()*2.2)   # shouty saturation
    a=a/np.abs(a).max()*.85;sf.write(f'out/voice/{w}_{c}_{j}.wav',a,sr)
print('done',i,len(jobs))
