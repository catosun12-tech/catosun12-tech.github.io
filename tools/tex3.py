src=open('tools/tex.py').read();exec(src[:src.index('# polished dark')])
import math,subprocess
FB=lambda s,st='FreeSerif:bold:italic':ImageFont.truetype(subprocess.run(['fc-match','-f','%{file}',st],capture_output=True,text=True).stdout,s)
def ctext(d,x,y,t,f,c):b=d.textbbox((0,0),t,font=f);d.text((x-(b[0]+b[2])/2,y-(b[1]+b[3])/2),t,font=f,fill=c)
# casino carpet: big medallions, 1 tile = 2 m
S=2048;im=Image.new('RGB',(S,S),(66,9,16));d=ImageDraw.Draw(im)
def flower(cx,cy,r,cols,pet=8):
    for k,(f,c) in enumerate(cols):
        for i in range(pet):
            a=2*math.pi*(i+(k%2)*.5)/pet;x,y=cx+math.cos(a)*r*f*.62,cy+math.sin(a)*r*f*.62;q=r*f*.36;d.ellipse((x-q,y-q,x+q,y+q),fill=c)
        q=r*f*.55;d.ellipse((cx-q,cy-q,cx+q,cy+q),fill=c)
G=(176,120,44);N=(18,24,60);D=(40,5,10);C=(208,176,120)
for ox in(-S,0,S):
    for oy in(-S,0,S):
        for cx,cy in((0,0),(S/2,S/2)):
            x,y=cx+ox+S/4,cy+oy+S/4
            for k in range(40):
                a=2*math.pi*k/40;d.line((x,y,x+math.cos(a)*S*.33,y+math.sin(a)*S*.33),fill=D,width=9)
            d.ellipse((x-S*.27,y-S*.27,x+S*.27,y+S*.27),outline=G,width=14);d.ellipse((x-S*.245,y-S*.245,x+S*.245,y+S*.245),outline=N,width=26)
            flower(x,y,S*.21,[(1,N),(.86,(110,16,24)),(.66,G),(.46,(66,9,16)),(.26,C)])
        for cx,cy in((S/2,0),(0,S/2)):flower(cx+ox+S/4,cy+oy+S/4,S*.105,[(1,G),(.8,(66,9,16)),(.5,C)],6)
a=np.asarray(im.resize((n:=1024,)*2,3)).astype(float)/255;w=noise(n,380,380);y,x=np.mgrid[0:n,0:n];wv=np.sin(x*math.pi/2)*np.sin(y*math.pi/2)
a=(a**2.0)*(1+.16*w+.10*noise(n,8,8))[...,None];save('carpet_c',a**.72);save('carpet_n',normal(.4*w,.5));orm('carpet_r',np.full((n,n),.96))
# cream marble
v=np.abs(noise(n,3,3)+.5*noise(n,9,9));v2=np.abs(noise(n,5,5)+.4*noise(n,14,14));m=1-np.clip(1-v*9,0,1)*.45-np.clip(1-v2*16,0,1)*.25
c=np.array([.62,.55,.45])*(m*(1+.05*noise(n,4,4)))[...,None];tile=((x%512<3)|(y%512<3));c[tile]*=.35;save('marble_c',c);save('marble_n',normal(-1.*tile,.4));orm('marble_r',np.clip(.10+.03*noise(n,6,6)+.4*tile,.05,.9))
# damask wall
im=Image.new('L',(1024,1024),0);d=ImageDraw.Draw(im)
for ox in(-512,0,512,1024):
    for oy in(-1024,-512,0,512,1024):
        for q,(cx,cy) in enumerate(((128,256),(384,0))):
            X,Y=ox+cx,oy+cy
            for k in range(9):
                t=k/8;w_=70*math.sin(math.pi*(.15+.8*t));yy=Y-200+400*t;d.ellipse((X-w_,yy-26,X-w_*.35,yy+26),fill=255);d.ellipse((X+w_*.35,yy-26,X+w_,yy+26),fill=255)
            d.polygon([(X,Y-225),(X+26,Y-120),(X,Y+190),(X-26,Y-120)],fill=255);d.ellipse((X-30,Y-30,X+30,Y+30),fill=0)
m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.5)))/255.;f=noise(n,300,300);c=(np.array([.20,.018,.026])*(1-m)[...,None]+np.array([.34,.13,.045])*m[...,None])*(1+.07*f)[...,None];save('damask_c',c);save('damask_n',normal(.5*m+.12*f,.5));orm('damask_r',np.clip(.8-.42*m,.2,1))
# pegboard, 1 tile = 25 cm
X=(x%128-64)/64.;Y=(y%128-64)/64.;h=(X*X+Y*Y)<.05;c=np.array([.42,.33,.22])*(1+.07*noise(n,90,90)+.05*noise(n,3,3))[...,None];c[h]*=.05;save('peg_c',c);save('peg_n',normal(-1.*h,.8));orm('peg_r',np.where(h,1,.62)+0*x)
# polished concrete
c=np.array([.20,.195,.185])*(1+.12*noise(n,4,4)+.06*noise(n,30,30)+.05*noise(n,300,300))[...,None];cr=np.clip(1-np.abs(noise(n,3,3))*60,0,1);c*=(1-.4*cr)[...,None];save('conc_c',c);save('conc_n',normal(.1*noise(n,120,120)-cr,.4));orm('conc_r',np.clip(.38+.10*noise(n,6,6),.15,.9))
# roulette layout 1600x640 -> 1.6 x .64 m
RED={1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36};W,H=2000,800;im=Image.new('RGB',(W,H),(6,62,34));d=ImageDraw.Draw(im);L=(226,206,150);cw=130;x0=170;rh=150
d.rectangle((40,40,x0,40+3*rh),fill=(8,96,44),outline=L,width=6);ctext(d,105,40+1.5*rh,'0',FB(110,'FreeSerif:bold'),(255,250,235))
for i in range(36):
    k=i+1;cx=x0+(i//3)*cw;cy=40+(2-i%3)*rh;d.rectangle((cx,cy,cx+cw,cy+rh),fill=(150,14,18) if k in RED else (16,15,16),outline=L,width=6);ctext(d,cx+cw/2,cy+rh/2,str(k),FB(74,'FreeSerif:bold'),(255,250,235))
yb=40+3*rh
for i,t in enumerate(['1st 12','2nd 12','3rd 12']):d.rectangle((x0+i*4*cw,yb,x0+(i+1)*4*cw,yb+120),outline=L,width=6);ctext(d,x0+(i+.5)*4*cw,yb+60,t,FB(64),L)
for i,t in enumerate(['1-18','EVEN','RED','BLACK','ODD','19-36']):
    r=(x0+i*2*cw,yb+120,x0+(i+1)*2*cw,yb+240);d.rectangle(r,fill={'RED':(150,14,18),'BLACK':(16,15,16)}.get(t),outline=L,width=6);ctext(d,(r[0]+r[2])/2,(r[1]+r[3])/2,t,FB(56),L)
save('roul',np.asarray(im.resize((1024,410),3)),92)
im=Image.new('RGB',(1024,512),(10,52,74));d=ImageDraw.Draw(im)
def arc(t,r,f,c,sp):
    for i,ch in enumerate(t):
        a=(i-(len(t)-1)/2)*sp;g=Image.new('L',(160,160),0);ImageDraw.Draw(g).text((80,80),ch,font=f,fill=255,anchor='mm');g=g.rotate(math.degrees(a),resample=3);px,py=512+math.sin(a)*r,-260+math.cos(a)*r;im.paste(c,(int(px-80),int(py-80)),g)
arc('BLACKJACK PAYS 3 TO 2',520,FB(66),(230,196,110),.074);arc('Dealer must stand on 17',610,FB(40),(235,230,215),.038);d.arc((512-470,-260-0-470+0,512+470,210),20,160,fill=(230,196,110),width=4)
save('bjfelt',np.asarray(im)*(1+.05*noise(1024,300,300)[:512])[...,None]/255.,92)
def art(n,W,H,bg,lines,border):
    im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
    if border:d.rounded_rectangle((8,8,W-9,H-9),24,outline=border,width=8)
    for t,y,s,c,*st in lines:ctext(d,W/2,y*H,t,FB(s,*(st or ['FreeSerif:bold:italic'])),c)
    save(n,np.asarray(im),92)
for i,(t,bg,c) in enumerate([('Lucky Sevens',(120,6,16),(255,210,90)),('Gold Rush',(14,22,96),(255,196,60)),('Wild Night',(60,8,92),(110,235,255))]):
    im=Image.new('RGB',(512,256),bg);d=ImageDraw.Draw(im)
    for k in range(24):a=k*math.pi/12;d.polygon([(256,128),(256+500*math.cos(a),128+500*math.sin(a)),(256+500*math.cos(a+.13),128+500*math.sin(a+.13))],fill=tuple(min(255,int(v*1.9)) for v in bg))
    ctext(d,259,132,t,FB(82),(20,4,4));ctext(d,256,128,t,FB(82),c);save(f'slot{i}',np.asarray(im),92)
art('cash',1024,192,(24,8,8),[('CASHIER',.5,130,(240,196,96),'FreeSerif:bold')],(240,196,96))
art('sgn0',1024,512,(236,226,200),[('NO REFUNDS',.28,120,(150,20,16),'FreeSans:bold'),('especially after use',.56,64,(40,30,24)),('Hank',.8,76,(40,30,24))],(150,20,16))
art('sgn1',1024,512,(20,40,24),[('AMMO',.3,190,(236,210,120),'FreeSans:bold'),('free with every purchase',.72,72,(236,226,200))],(236,210,120))
im=Image.new('RGB',(700,1000),(226,216,190));d=ImageDraw.Draw(im)
d.ellipse((250,90,450,330),fill=(24,22,22));d.polygon([(110,1000),(130,520),(270,380),(430,380),(570,520),(590,1000)],fill=(24,22,22))
for r in(170,130,90,50,20):d.ellipse((350-r,620-r,350+r,620+r),outline=(236,230,210),width=5)
for i in range(9):X,Y=350+rs_ if False else 350+random.Random(i).uniform(-120,120),620+random.Random(i+50).uniform(-130,110);d.ellipse((X-9,Y-9,X+9,Y+9),fill=(226,216,190))
save('target',np.asarray(im),90)
im=Image.new('RGB',(1024,512),(70,60,40));d=ImageDraw.Draw(im);rr=random.Random(4)
for i in range(6):
    for j in range(3):
        c=rr.choice([(120,20,16),(30,60,40),(180,140,40),(30,44,90),(150,80,24)]);X,Y=i*171,j*171;d.rectangle((X+3,Y+3,X+168,Y+168),fill=c);d.rectangle((X+14,Y+50,X+157,Y+122),fill=(228,218,190));ctext(d,X+86,Y+86,rr.choice(['.45','12 GA','9 MM','.308','5.56']),FB(44,'FreeSans:bold'),(30,24,20))
save('ammo',np.asarray(im),90)
