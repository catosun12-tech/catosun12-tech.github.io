import numpy as np,soundfile as sf,glob,os,subprocess,json
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
SR=44100;R=np.random.default_rng(5);O='out/sfx/';os.makedirs(O,exist_ok=True)
def t(d):return np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def modal(d,F,A,T):
    x=np.zeros(int(d*SR));tt=t(d)
    for f,a,k in zip(F,A,T):x+=a*np.sin(2*np.pi*f*tt+R.random()*6)*np.exp(-tt/k)
    return x
def add(x,y,at):
    i=int(at*SR);n=min(len(y),len(x)-i);x[i:i+n]+=y[:n]
def room(x,w=.16,d=.5):
    n=int(d*SR);ir=R.normal(size=(n,))*np.exp(-t(d)/(d/5));ir=bp(ir,200,5000);ir/=np.sqrt((ir**2).sum());return np.concatenate([x,np.zeros(n//2)])+w*fftconvolve(x,ir)[:len(x)+n//2]
def save(n,x,g=.9):
    x=x/np.abs(x).max()*g;x[-400:]*=np.linspace(1,0,400);sf.write(O+n+'.wav',x,SR)
def glass(d=.7,f=2300,k=.13):
    r=[1,1.62,2.44,3.37,4.1,5.23];return modal(d,[f*q*(1+R.normal()*.006) for q in r],[1,.7,.55,.35,.25,.15],[k,k*.8,k*.6,k*.4,k*.3,k*.2])+.4*bp(R.normal(size=int(d*SR)),3000,9000)*np.exp(-t(d)/.003)
for i in range(3):save(f'clink{i}',room(glass(.8,[2150,2480,2790][i])+.6*np.roll(glass(.8,[2630,2210,3050][i]),220)))
for i in range(2):
    x=np.zeros(int(1.5*SR));n=bp(R.normal(size=len(x)),1500,12000);x+=n*np.exp(-t(1.5)/.05)*1.4
    for k in range(75):add(x,glass(.5,R.uniform(2500,7500),R.uniform(.02,.08))*R.uniform(.05,.35),min(1.0,R.exponential(.16)))
    save(f'smash{i}',room(x,.2,.6))
for i in range(4):
    d=.42;tt=t(d);f=130*np.exp(-tt/.03)+52;x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/.075)+1.0*bp(R.normal(size=len(tt)),500,[2600,3200,2100,3800][i])*np.exp(-tt/.012)+.35*lp(R.normal(size=len(tt)),400)*np.exp(-tt/.06)
    save(f'punch{i}',room(np.tanh(x*1.6),.13,.35))
d=.28;x=bp(R.normal(size=int(d*SR)),400,2200)*np.sin(np.pi*t(d)/d)**3;save('whoosh',x,.5)
d=.9;tt=t(d);x=np.sin(2*np.pi*np.cumsum(70*np.exp(-tt/.1)+38)/SR)*np.exp(-tt/.13)+.5*lp(R.normal(size=len(tt)),700)*np.exp(-tt/.05);add(x,.5*lp(R.normal(size=9000),500)*np.exp(-np.arange(9000)/1600),.16);save('thud',room(np.tanh(1.5*x),.2,.4))
for i in range(3):
    d=.26;tt=t(d);f=190+330*(tt/d)**2+40*np.sin(2*np.pi*17*tt);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d)**2+.35*bp(R.normal(size=len(tt)),500,1600)*np.sin(np.pi*tt/d)**4;save(f'gulp{i}',lp(x,1700),.7)
d=3.2;tt=t(d);x=.35*bp(R.normal(size=len(tt)),900,7000)*(.7+.3*lp(R.normal(size=len(tt)),9)/.02)
x=.30*bp(R.normal(size=len(tt)),900,6500)
for k in range(210):
    at=R.uniform(0,d-.1);f0=R.uniform(420,800)*(1+.9*at/d);b=t(.05);add(x,np.sin(2*np.pi*(f0*b+f0*5*b*b))*np.exp(-b/.012)*R.uniform(.1,.5),at)
x*=np.minimum(1,tt/.15)*np.minimum(1,(d-tt)/.4);save('pour',x,.6)
d=.16;save('set',room(modal(d,[190,410,760,1800],[1,.6,.4,.3],[.03,.02,.015,.02])+.4*bp(R.normal(size=int(d*SR)),600,4000)*np.exp(-t(d)/.004),.1,.3),.6)
for i in range(3):
    d=.15;save(f'step{i}',lp(R.normal(size=int(d*SR)),[420,520,360][i])*np.exp(-t(d)/.022)+.3*modal(d,[95+9*i,170],[1,.5],[.03,.02]),.5)
d=.5;tt=t(d);x=np.sin(2*np.pi*np.cumsum(320+520*np.exp(-((tt-.05)/.04)**2))/SR)*np.exp(-((tt-.06)/.045)**2);save('hic',lp(np.tanh(3*x),2300),.6)
d=1.0;tt=t(d);f0=92+14*np.sin(2*np.pi*3*tt);s=((np.cumsum(f0)/SR)%1)*2-1;s=np.sign(s)*np.abs(s)**.4+.3*R.normal(size=len(tt));save('burp',(bp(s,350,650)+.6*bp(s,1000,1500))*np.sin(np.pi*np.minimum(1,tt/.9))**.5*(.6+.4*np.sin(2*np.pi*27*tt)),.6)
d=1.3;tt=t(d);x=sum((np.exp(-((tt-p)/.035)**2)-.5*np.exp(-((tt-p-.05)/.05)**2))*a for p,a in((.1,1),(.36,.7)));save('heart',lp(x*np.sin(2*np.pi*48*tt),140),.9)
d=2.6;x=bp(R.normal(size=int(d*SR)),1200,3800)*.06
# crowd: overlap many real voice lines, far away, in stereo
import soundfile
V=[f for f in glob.glob('out/voice/*.wav') if any(k in f for k in('greet','chat','drunk','cheers','watch')) ]
D=48;L=np.zeros((int((D+2)*SR),2))
for k in range(230):
    a,sr=soundfile.read(V[R.integers(len(V))]);a=resample_poly(a,SR,int(sr*R.uniform(.86,1.12)));a=a*(R.uniform(.12,.45));p=R.random();i=int(R.uniform(0,D-0.01)*SR);
    for c,g in((0,np.cos(p*1.57)),(1,np.sin(p*1.57))):
        idx=(np.arange(len(a))+i)%int(D*SR);np.add.at(L[:,c],idx,a*g)
L=L[:int(D*SR)];n=int(1.1*SR)
for c in(0,1):
    ir=R.normal(size=n)*np.exp(-np.arange(n)/SR/.24);ir/=np.sqrt((ir**2).sum());z=np.concatenate([L[:,c]]*2);z=.25*z+fftconvolve(z,ir)[:len(z)];L[:,c]=bp(z,180,1900)[int(D*SR):]
sf.write(O+'crowd.wav',L/np.abs(L).max()*.8,SR)
