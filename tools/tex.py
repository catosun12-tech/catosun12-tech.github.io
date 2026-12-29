import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import os,random
R=np.random.default_rng(7);O='out/tex/';os.makedirs(O,exist_ok=True)
T='repos/three.js/examples/textures/'
def noise(n,fx,fy,p=1.0):
    X=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(X,X);r=np.sqrt((kx/fx)**2+(ky/fy)**2)
    f=np.fft.fft2(R.normal(size=(n,n)))*np.exp(-r**(2*p));z=np.fft.ifft2(f).real;z-=z.mean();return z/z.std()
def normal(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def save(n,a,q=88):
    a=np.asarray(a)
    if a.dtype!=np.uint8:a=(np.clip(a,0,1)*255).astype(np.uint8)
    Image.fromarray(a).convert('RGB').save(O+n+'.jpg',quality=q)
def orm(n,r): save(n,np.stack([np.ones_like(r),r,np.zeros_like(r)],-1))
def ramp(t,cols):
    t=np.clip(t,0,1)*(len(cols)-1);i=np.minimum(t.astype(int),len(cols)-2);f=(t-i)[...,None];c=np.array(cols)/255.;return c[i]*(1-f)+c[i+1]*f
n=1024
# polished dark mahogany, grain along U
warp=noise(n,2,5)*.9;yy=np.mgrid[0:n,0:n][0]/n
g=np.sin((yy*2*np.pi*9)+warp*2.2)*.5+.5
fine=noise(n,6,220);pore=noise(n,14,400)
t=.42+.22*(g-.5)+.10*fine+.05*noise(n,3,12)
c=ramp(t,[(26,11,6),(58,25,13),(92,43,21),(124,64,33)]);c*=(1-.35*(pore>1.7))[...,None]
save('mahog_c',c);save('mahog_n',normal(-1.0*(pore>1.7)+.12*fine,.5));orm('mahog_r',np.clip(.27+.05*noise(n,8,20)+.2*(pore>1.7)+.06*np.clip(noise(n,5,5)-1,0,2),.12,.8))
# old floor boards
A=np.asarray(Image.open(T+'hardwood2_diffuse.jpg').convert('RGB').resize((2048,1024)))/255.
B=np.asarray(Image.open(T+'hardwood2_bump.jpg').convert('L').resize((2048,1024)))/255.
def noise2():z=noise(1024,7,7);return np.tile(z,(1,2))
d=np.clip(noise2()*.5+.5,0,1.4);st=np.tile(noise(1024,3,3),(1,2))
L=A.mean(-1,keepdims=True);A=L*.35+A*.65
A=(A**1.35)*np.array([.60,.47,.37])*(1-.07*d)[...,None]*(1-.10*np.clip(st-.8,0,1))[...,None]
save('floor_c',A);save('floor_n',normal(B,3.0));orm('floor_r',np.clip(.46+.07*d-.06*np.clip(st,0,1)+.25*(1-B),.2,.95))
# brick
A=np.asarray(Image.open(T+'brick_diffuse.jpg').convert('RGB'))/255.;B=np.asarray(Image.open(T+'brick_bump.jpg').convert('L').resize((1024,1024)))/255.
s=noise(1024,4,4);g=A.mean(-1,keepdims=True);A=((A*.62+g*.38)**1.25)*np.array([.66,.58,.54])*(1-.045*np.clip(s,-1,2))[...,None]
save('brick_c',A);save('brick_n',normal(B+.03*noise(1024,200,200),5));orm('brick_r',np.clip(.86+.05*s,.6,1))
# painted wainscot (deep bottle green), worn
w=noise(1024,5,160);c=np.array([.055,.115,.085])*(1+.10*w+.10*noise(1024,8,8))[...,None];chip=(noise(1024,60,30)>2.9);c[chip]=[.25,.16,.10]
save('green_c',c);save('green_n',normal(.10*w-1.*chip,.7));orm('green_r',np.clip(.42+.06*noise(1024,10,10)+.3*chip,.2,.9))
# pressed tin ceiling, 0.6 m tile
n=1024;y,x=np.mgrid[0:n,0:n]/n*2-1;r=np.hypot(x,y);m=np.maximum(abs(x),abs(y));a=np.arctan2(y,x)
h=np.clip((.96-m)*40,0,1)*.6+np.clip(1-abs(m-.84)*28,0,1)*.5+np.clip(1-abs(r-.62)*20,0,1)*.7+np.clip(.55-r,0,1)*(.6+.5*np.cos(8*a))+np.clip(1-r*7,0,1)*.9+np.clip(1-np.hypot(abs(x)-.72,abs(y)-.72)*9,0,1)*.8
im=Image.fromarray((h/h.max()*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3));h=np.asarray(im)/255.
save('tin_n',normal(h,22));st=noise(n,3,3);c=np.array([.16,.125,.095])*(1+.12*st+.25*h)[...,None]*(1-.15*np.clip(noise(n,30,30)-1,0,1))[...,None];save('tin_c',c);orm('tin_r',np.clip(.5+.08*st,.2,.9))
# oxblood leather
v=noise(n,90,90);cr=np.abs(noise(n,40,40));h=np.clip(cr*1.2,0,1)+.15*v
save('leather_n',normal(h,.35));save('leather_c',np.array([.20,.038,.030])*(1+.12*noise(n,6,6)-.18*(1-np.clip(cr*2,0,1)))[...,None]);orm('leather_r',np.clip(.46+.04*noise(n,8,8),.3,.8))
# felt
save('felt_c',np.array([.03,.20,.13])*(1+.07*noise(n,300,300)+.05*noise(n,4,4))[...,None]);save('felt_n',normal(noise(n,300,300),.15))
# window : rainy street bokeh
W,H=1024,1024;im=np.zeros((H,W,3));im+=np.linspace(.02,.05,H)[:,None,None]*np.array([.6,.8,1.4]);
rs=random.Random(4);yy,xx=np.mgrid[0:H,0:W]
for i in range(85):
    cx=rs.random()*W;cy=H*(.42+.40*abs(rs.gauss(0,.45)));r=rs.uniform(12,46);col=rs.choice([(1,.55,.18),(1,.72,.38),(1,.12,.08),(.2,.75,.6),(1,.85,.7),(.35,.5,1)])
    dd=np.hypot(xx-cx,yy-cy);im+=np.clip((r-dd)/2.5,0,1)[...,None]*np.array(col)*rs.uniform(.06,.4)*(.75+.35*np.clip(dd/r,0,1)**4)[...,None]
im=np.asarray(Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))/255.
out=im.copy()
for i in range(900):
    cx,cy=rs.randrange(W),rs.randrange(H);r=int(rs.choice([2,2,3,3,4,6,9]));l=r*(rs.randrange(5,30) if r>5 and rs.random()<.5 else 1)
    y0,y1,x0,x1=max(0,cy-l),min(H,cy+r),max(0,cx-r),min(W,cx+r)
    if y1-y0<2 or x1-x0<2:continue
    src=im[np.clip(np.arange(y1-1,y0-1,-1)+rs.randrange(-120,40),0,H-1)][:,np.clip(np.arange(x1-1,x0-1,-1)+rs.randrange(-60,60),0,W-1)]
    Y,X=np.mgrid[y0:y1,x0:x1];k=np.clip(1.15-np.abs(X-cx)/r,0,1)[...,None]*.85
    out[y0:y1,x0:x1]=out[y0:y1,x0:x1]*(1-k)+(src*1.35+.01)*k
save('window_c',out,85)
# printed art
import glob
F=sorted(glob.glob('/usr/share/fonts/**/*.ttf',recursive=True));print([f.split('/')[-1] for f in F][:40])
def font(sz,serif=True,bold=True):
    c=[f for f in F if ('Serif' in f)==serif and ('Bold' in f)==bold and 'Italic' not in f and 'Oblique' not in f and 'Mono' not in f and ('DejaVu' in f or 'Liberation' in f)] or F
    return ImageFont.truetype(c[0],sz)
def text(d,xy,s,sz,fill,**k): d.text(xy,s,font=font(sz,**k),fill=fill,anchor='mm')
def age(im,a=.06):
    x=np.asarray(im.convert('RGB'))/255.;z=np.asarray(Image.fromarray(((noise(256,5,5)*.2+.5).clip(0,1)*255).astype(np.uint8)).resize(im.size))/255.;g=R.normal(size=x.shape[:2])*.02
    return x*(1-a*4*np.abs(z-.5))[...,None]*np.array([.97,.93,.85])+g[...,None]
def poster(i):
    im=Image.new('RGB',(512,720),[(214,196,158),(122,30,24),(24,50,60),(206,150,62)][i]);d=ImageDraw.Draw(im);ink=[(120,28,20),(236,214,170),(232,206,150),(48,24,14)][i]
    d.rectangle((18,18,494,702),outline=ink,width=5);d.rectangle((28,28,484,692),outline=ink,width=2)
    if i==0:
        text(d,(256,90),'HAROLD & SONS',40,ink);text(d,(256,630),'STOUT',90,ink);text(d,(256,140),'BREWED SINCE 1911',22,ink,serif=False)
        d.polygon([(180,240),(332,240),(312,540),(200,540)],fill=(38,18,12));d.polygon([(178,232),(334,232),(330,290),(182,290)],fill=(242,228,196));d.ellipse((178,215,334,250),fill=(250,240,214))
    if i==1:
        text(d,(256,110),'LIVE FRIDAY',58,ink);text(d,(256,330),'THE',44,ink);text(d,(256,400),'BROKEN',84,ink);text(d,(256,490),'STOOLS',84,ink);text(d,(256,620),'Doors 8 pm. No refunds.',26,ink,serif=False)
        for k in range(24):
            a=k*np.pi/12;d.line((256+60*np.cos(a),220+60*np.sin(a),256+92*np.cos(a),220+92*np.sin(a)),fill=ink,width=5)
        d.ellipse((206,170,306,270),fill=ink)
    if i==2:
        text(d,(256,110),'GOLDEN',70,ink);text(d,(256,185),'HERON',70,ink);text(d,(256,630),'Rye Whiskey',48,ink)
        d.ellipse((126,240,386,560),fill=ink);d.polygon([(300,300),(240,290),(180,310),(238,318),(250,370),(226,430),(262,500),(258,545),(268,545),(276,496),(330,470),(300,410),(268,372),(262,316)],fill=(24,50,60))
    if i==3:
        text(d,(256,120),'DART',96,ink);text(d,(256,220),'NIGHT',96,ink);text(d,(256,640),'Every Tuesday. Loser buys.',28,ink,serif=False)
        for r,cc in ((160,ink),(130,(206,150,62)),(100,(150,30,22)),(70,(206,150,62)),(40,ink),(15,(150,30,22))): d.ellipse((256-r,430-r,256+r,430+r),fill=cc)
    save(f'poster{i}',age(im),86)
for i in range(4):poster(i)
im=Image.new('RGB',(1024,640),(24,26,25));x=np.asarray(im)/255.;x=x+np.clip(np.asarray(Image.fromarray(((noise(512,4,9)*.2+.5).clip(0,1)*255).astype(np.uint8)).resize((1024,640)))/255.-.4,0,1)[...,None]*.10
im=Image.fromarray((x.clip(0,1)*255).astype(np.uint8));d=ImageDraw.Draw(im);ck=(222,220,208)
text(d,(512,70),'The Last Round',62,ck);d.line((250,118,774,118),fill=ck,width=3)
for i,(a,b) in enumerate([('House lager','4'),('Harold & Sons stout','5'),('Golden Heron rye','7'),('Tequila, no questions','6'),('Water','free')]):
    y=180+i*76;d.text((130,y),a,font=font(42,bold=False),fill=ck,anchor='lm');d.text((880,y),b,font=font(42,bold=False),fill=(236,200,120),anchor='rm')
text(d,(512,592),'Break a glass, buy a round.',30,(214,150,140),bold=False);save('menu',np.asarray(im.filter(ImageFilter.GaussianBlur(.7))),90)
# bottle labels, one atlas of 6 (256x320 each)
im=Image.new('RGB',(1536,320));d=ImageDraw.Draw(im)
for i,(bg,ink,a,b,c2) in enumerate([((226,212,176),(60,24,12),'GOLDEN','HERON','Rye whiskey'),((18,18,18),(210,170,90),'BLACK','MOOR','Single malt'),((232,232,226),(20,50,90),'NORTH','PIER','London gin'),((150,40,24),(240,220,170),'EL','PERRO','Tequila'),((240,236,226),(140,24,24),'ZIMA','No. 9','Vodka'),((210,160,60),(70,24,10),'PORT','ROYAL','Dark rum')]):
    x=i*256;d.rectangle((x,0,x+255,319),fill=bg);d.rectangle((x+10,10,x+245,309),outline=ink,width=4);text(d,(x+128,95),a,44,ink);text(d,(x+128,150),b,44,ink);d.line((x+50,190,x+206,190),fill=ink,width=3);text(d,(x+128,222),c2,24,ink,bold=False);text(d,(x+128,272),'40% vol  70 cl',16,ink,serif=False,bold=False)
save('labels',age(im,.04),90)
# dartboard
S=512;im=Image.new('RGB',(S,S),(14,12,11));d=ImageDraw.Draw(im);c=S/2
for k in range(20):
    a0=k*18-9-90
    for r0,cols in ((200,((160,24,20),(16,96,48))),(188,((20,18,17),(222,204,168))),(124,((160,24,20),(16,96,48))),(112,((20,18,17),(222,204,168)))):
        d.pieslice((c-r0,c-r0,c+r0,c+r0),a0,a0+18,fill=cols[k%2])
    a=np.radians(k*18-90);text(d,(c+226*np.cos(a),c+226*np.sin(a)),str([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5][k]),30,(226,222,210),serif=False)
d.ellipse((c-20,c-20,c+20,c+20),fill=(16,96,48));d.ellipse((c-9,c-9,c+9,c+9),fill=(160,24,20));save('dart',age(im,.03))
print('tex ok')
