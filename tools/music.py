# slow 12-bar blues (original), 2 choruses, looped
import struct,random,subprocess
random.seed(11);TPQ=480;BPM=84;ev=[]
def n(ch,p,at,d,v):ev.append((int(at*TPQ),1,bytes([0x90|ch,p,max(1,min(127,int(v+random.randint(-6,6))))])));ev.append((int((at+d)*TPQ),0,bytes([0x80|ch,p,0])))
for ch,pr in((0,32),(1,16),(2,27),(3,66),(4,0)):ev.append((0,-1,bytes([0xC0|ch,pr])))
for ch,v in((0,105),(1,62),(2,78),(3,84),(4,70),(9,92)):ev.append((0,-1,bytes([0xB0|ch,7,v])));ev.append((0,-1,bytes([0xB0|ch,91,55])))
for ch,v in((1,30),(2,95),(3,58),(4,40)):ev.append((0,-1,bytes([0xB0|ch,10,v])))
I,IV,V=43,48,50;prog=[I,IV,I,I,IV,IV,I,I+4,V,IV,I,V];sw=.64
bl=[67,70,72,73,74,77,79,82,84]
CH=3
for c in range(CH):
    for b,r in enumerate(prog):
        t0=(c*12+b)*4;q=r;third=3 if (b==7) else 4
        nx=prog[(b+1)%12]
        for i,p in enumerate([q,q+third,q+7,(nx+1 if nx+1>q+7 else nx-1)]):n(0,p-12 if p>45 else p,t0+i+random.uniform(0,.015),.92,88)
        ch=[q+12+third,q+12+7,q+12+10,q+24+2]
        for p in ch:n(1,p,t0+.0,3.6,46)
        for off in ([1+sw,3] if c%2==0 else [sw,2+sw,3+sw]):
            for p in ch[:3]:n(4 if c%2 else 2,p+0,t0+off+random.uniform(0,.02),.28,60)
        for i in range(4):
            n(9,51,t0+i,.2,62 if i%2==0 else 78);n(9,51,t0+i+sw,.2,46)if i%2 else None
            if i%2:n(9,38 if c else 37,t0+i+.01,.2,64);n(9,44,t0+i,.1,60)
        n(9,36,t0,.2,74);n(9,36,t0+2+(sw if b%4==3 else 0),.2,62)
        if b==11:
            for k in range(3):n(9,[45,43,41][k],t0+3+k/3,.2,70)
        # call & response lead
        if (b%4 in(0,1,2)) and not(c==0 and b<4):
            t=t0+random.choice([0,.5,sw]);k=random.choice([4,5,6]);cc=3 if c%2==0 else 2
            while t<t0+3.2:
                d=random.choice([1/3,1/3,2/3,1,1.3]);k=max(0,min(8,k+random.choice([-2,-1,-1,1,1,2])));n(cc,bl[k],t,d*.92,random.randint(68,94));t+=d+(random.choice([0,0,.33]))
ev.sort(key=lambda e:(e[0],e[1]))
def vl(x):
    o=[x&127];x>>=7
    while x:o.append(x&127|128);x>>=7
    return bytes(o[::-1])
trk=b'\0\xff\x51\x03'+int(60e6/BPM).to_bytes(3,'big');last=0
for t,_,b in ev:trk+=vl(t-last)+b;last=t
trk+=b'\0\xff\x2f\0';open('out/blues.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPQ)+b'MTrk'+struct.pack('>I',len(trk))+trk)
subprocess.run('fluidsynth -ni -g 0.6 -r 44100 -F out/sfx/music_full.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 out/blues.mid',shell=True,capture_output=True)
import soundfile as sf,numpy as np
a,sr=sf.read('out/sfx/music_full.wav');L=int(CH*48*60/BPM*sr);tail=a[L:L*2];a=a[:L].copy();a[:len(tail)]+=tail;sf.write('out/sfx/music.wav',a/abs(a).max()*.85,sr);print('music',L/sr)
