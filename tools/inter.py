# The casino hall and Hank's gun shop. Blender (x, y, z) is the game's (x, z, -y).
S0=open('tools/scene.py').read()
def cut(a,b):i=S0.index(a);return S0[i:S0.index(b,i)]
exec(S0[:S0.index('# --- shell')]);exec(cut('def neon(',"neon('Last Round'"));exec(cut('def imp(','place(imp('));exec(cut('def join(',"a=join(A"))
import time
for n,s in(('carpet',2.0),('marble',1.2),('damask',1.5),('peg',.25),('conc',3.0)):M[n]=mat(n,n);SC[n]=s
for n,e in(('roul',0),('bjfelt',0),('slot0',3.5),('slot1',3.5),('slot2',3.5),('cash',2.5),('sgn0',0),('sgn1',0),('target',0),('ammo',0)):M[n]=mat(n,rough=.8 if not e else .3,single=n,es=e)
M['black']=mat('black',col=(.010,.010,.012),rough=.14);M['gold']=mat('gold',col=(.83,.55,.19),rough=.20,metal=1);M['cream']=mat('cream',col=(.55,.47,.36),rough=.6);M['rope']=mat('rope',col=(.28,.012,.02),rough=.8);M['cool']=mat('cool',emit=(.85,.93,1),es=11);M['ledw']=mat('ledw',emit=(1,.56,.22),es=6);M['ledp']=mat('ledp',emit=(.75,.12,1),es=5);M['cry']=mat('cry',col=(.9,.8,.6),rough=.08,emit=(1,.72,.4),es=2.2);M['dkc']=mat('dkc',col=(.035,.035,.038),rough=.8);M['neong']=mat('neong',emit=(.15,1,.35),es=14)
def hq(m,x0,x1,y0,y1,z,up=1):
    o=box(m,x0,x1,y0,y1,z-.002,z,0);return o
def chair(x,y,a,s='leather'):
    c,k=math.cos(a),math.sin(a)
    lathe(s,[(0,.44),(.19,.44),(.215,.47),(.21,.51),(.15,.53),(0,.535)],x,y,0,20);lathe('gold',[(0,0),(.17,0),(.17,.012),(.03,.03),(.024,.44),(0,.44)],x,y,0,18)
def pendant(x,y,z,r=.2,p=55):
    tube('gold',[(x,y,z+.16),(x,y,H)],.008);lathe('gold',[(.03,.17),(.05,.15),(r*.75,.09),(r,0),(r-.006,0),(r*.72,.08),(.03,.14)],x,y,z,28);lathe('bulb',[(0,-.02),(.035,0),(.03,.05),(0,.07)],x,y,z,12);light(x,y,z-.06,p,WARM,.06)
def stack(x,y,z,n,cols):
    for i in range(n):lathe(cols[i%len(cols)],[(0,0),(.0195,0),(.0195,.0033),(0,.0033)],x+random.uniform(-.0012,.0012),y+random.uniform(-.0012,.0012),z+i*.0036,14)
# ------------------------------------------------ casino: x 24.4..46, y -17.5..4.5
X0,X1,Y0,Y1,H=24.4,46.0,-17.5,4.5,4.6;WARM=(1,.68,.38);DY0,DY1=-8.1,-4.9
hq('marble',24.0,27.2,DY0-1.2,DY1+1.2,.0);hq('carpet',X0,X1,Y0,DY0-1.2,.0);hq('carpet',X0,X1,DY1+1.2,Y1,.0);hq('carpet',27.2,X1,DY0-1.2,DY1+1.2,.0)
for a in((X0,27.2,DY0-1.23,DY0-1.17),(X0,27.2,DY1+1.17,DY1+1.23),(27.17,27.23,DY0-1.2,DY1+1.2)):box('gold',a[0],a[1],a[2],a[3],-.01,.003,0)
def wallseg(x0,x1,y0,y1,z0=0,z1=None):
    z1=z1 or H;nx=x1-x0>y1-y0
    if z0<1.1:box('mahog',x0,x1,y0,y1,z0,1.1,0,grain=2)
    box('damask',x0,x1,y0,y1,max(z0,1.1),z1,0)
t=.06
wallseg(X0,X1,Y1,Y1+t);wallseg(X0,X1,Y0-t,Y0);wallseg(X1,X1+t,Y0,Y1);wallseg(X0-t,X0,Y0,DY0);wallseg(X0-t,X0,DY1,Y1);box('damask',X0-t,X0,DY0,DY1,3.1,H,0)
for y in(DY0,DY1):box('gold',23.95,X0+.05,y-.05,y+.05,0,3.15,.006)
box('gold',23.95,X0+.05,DY0-.05,DY1+.05,3.05,3.16,.006)
def rail(x0,x1,y0,y1):
    box('gold',x0,x1,y0,y1,1.08,1.13,.006);box('mahog',x0,x1,y0,y1,0,.16,.006);box('mahog',x0,x1,y0,y1,H-.34,H,.02)
rail(X0,X1,Y1-.045,Y1);rail(X0,X1,Y0,Y0+.045);rail(X1-.045,X1,Y0,Y1);rail(X0,X0+.045,Y0,DY0-.05);rail(X0,X0+.045,DY1+.05,Y1)
# pilasters and sconces
def pil(x,y,dx,dy):
    box('mahog',x-(.22 if dy else .0 if dx>0 else .13),x+(.22 if dy else .13 if dx>0 else 0),y-(.22 if dx else .0 if dy>0 else .13),y+(.22 if dx else .13 if dy>0 else 0),0,H,.012,grain=2)
    sx,sy=x+dx*.17,y+dy*.17;lathe('gold',[(0,0),(.05,.01),(.02,.06),(.05,.10),(.055,.11)],sx,sy,2.2,16);lathe('cry',[(.045,.11),(.075,.20),(.085,.34),(.075,.34),(.04,.12)],sx,sy,2.2,18);light(x+dx*.32,y+dy*.32,2.5,16,WARM,.05)
for x in(26.2,30.4,34.6,38.8,43.0):pil(x,Y0,0,1)
for y in(-13.5,-6.5,.5):pil(X1,y,-1,0)
for x in(38.8,43.0):pil(x,Y1,0,-1)
for y in(-11.2,-1.8):pil(X0,y,1,0)
# coffered ceiling with light coves
hq('cream',X0,X1,Y0,Y1,H+.25);
gx=[X0+i*(X1-X0)/6 for i in range(7)];gy=[Y0+i*(Y1-Y0)/6 for i in range(7)]
for x in gx:box('mahog',x-.14,x+.14,Y0,Y1,H-.12,H+.25,.01,grain=1)
for y in gy:box('mahog',X0,X1,y-.14,y+.14,H-.12,H+.25,.01,grain=0)
for i in range(6):
    for j in range(6):
        a,b,c,d=gx[i]+.2,gx[i+1]-.2,gy[j]+.2,gy[j+1]-.2
        for q in((a,b,c,c+.02),(a,b,d-.02,d),(a,a+.02,c,d),(b-.02,b,c,d)):box('ledw',q[0],q[1],q[2],q[3],H+.05,H+.075,0)
        if (i+j)%2==0:lathe('gold',[(0,.0),(.10,.0),(.12,.02),(.12,.04)],(a+b)/2,(c+d)/2,H+.2,20);light((a+b)/2,(c+d)/2,H+.1,9,WARM,.12)
# chandelier over the middle
cx,cy=35.4,-3.2
for r,z,n in((1.05,3.35,28),(.72,3.05,20),(.38,2.80,12)):
    tube('gold',[(cx+r*math.cos(k*PI/24),cy+r*math.sin(k*PI/24),z) for k in range(48)],.022,True,3)
    for k in range(n):
        a=2*PI*k/n;lathe('cry',[(0,-.20),(.016,-.13),(.019,-.05),(.006,0),(0,.0)],cx+r*math.cos(a),cy+r*math.sin(a),z,6)
    for k in range(6):a=k*PI/3;tube('gold',[(cx+r*math.cos(a),cy+r*math.sin(a),z),(cx+.05*math.cos(a),cy+.05*math.sin(a),H-.2)],.006)
lathe('gold',[(0,0),(.09,.03),(.05,.3),(.12,.6),(.03,1.1),(.03,1.9)],cx,cy,2.75,20);light(cx,cy,3.05,130,WARM,.4)
# slot machines along the wall
SX=[27.6+i*1.28 for i in range(8)]
for i,x in enumerate(SX):
    y1=Y1-.08;y0=y1-.62;w=.36
    box('black',x-w,x+w,y0+.10,y1,0,.62,.012);box('black',x-w,x+w,y0-.10,y1,.62,.86,.03);box('black',x-w,x+w,y0+.16,y1,.86,1.52,.012);box('black',x-w+.02,x+w-.02,y0+.12,y1,1.52,1.98,.05)
    quad(f'slot{i%3}',x,y0+.098,.34,.60,.40,'-y');quad(f'slot{(i+1)%3}',x,y0+.118,1.75,.62,.36,'-y')
    for s in(-1,1):box('ledp' if i%2 else 'ledw',x+s*w-.006,x+s*w+.006,y0+.13,y0+.15,.06,1.94,0);box('gold',x+s*(w-.012)-.012,x+s*(w-.012)+.012,y0+.085,y0+.17,.86,1.52,.004)
    box('gold',x-w,x+w,y0+.13,y0+.165,1.49,1.525,.004);box('gold',x-w,x+w,y0+.13,y0+.165,.86,.885,.004);box('gold',x-.31,x+.31,y0-.085,y0+.03,.857,.866,.003);box('steel',x-.16,x+.16,y0+.02,y0+.11,.52,.56,.01)
    if i%2:chair(x,y0-.52,0)
light(29.5,Y1-1.0,1.7,14,(1,.5,.35),.4);light(33.5,Y1-1.0,1.7,14,(.8,.4,1),.4)
neon('SLOTS',32.1,Y1-.14,2.75,.62,'-y','neonr',.014);light(32.1,Y1-.6,2.95,14,(1,.10,.06),.4)
# roulette
rx,ry=34.0,-8.5;Z=.92
def prism(m,pts,z0,z1,bev=0):
    me=bpy.data.meshes.new('p');n=len(pts);me.from_pydata([(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]);return finish(link(bpy.data.objects.new('p',me)),m,bev)
def rounded(x0,x1,y0,y1,r,n=8):
    p=[]
    for cx_,cy_,a in((x1-r,y1-r,0),(x0+r,y1-r,PI/2),(x0+r,y0+r,PI),(x1-r,y0+r,1.5*PI)):p+=[(cx_+r*math.cos(a+k*PI/2/n),cy_+r*math.sin(a+k*PI/2/n)) for k in range(n+1)]
    return p
prism('mahog',rounded(rx-1.45,rx+1.45,ry-.72,ry+.72,.3),Z-.13,Z-.012,.01);prism('felt',rounded(rx-1.38,rx+1.38,ry-.65,ry+.65,.26),Z-.02,Z-.004)
tube('leather',[(x,y,Z) for x,y in rounded(rx-1.45,rx+1.45,ry-.72,ry+.72,.3)],.045,True,3,8)
me=bpy.data.meshes.new('q');me.from_pydata([(rx-.40,ry-.36,Z-.0025),(rx+1.32,ry-.36,Z-.0025),(rx+1.32,ry+.33,Z-.0025),(rx-.40,ry+.33,Z-.0025)],[],[(0,1,2,3)]);l=me.uv_layers.new(name='UVMap')
for i,u in enumerate([(.0,.03),(.89,.03),(.89,1),(.0,1)]):l.data[i].uv=u
finish(link(bpy.data.objects.new('q',me)),'roul',uv=False)
wx=rx-.93;lathe('mahog',[(.43,-.02),(.44,.05),(.425,.085),(.40,.09),(.345,.045),(.335,.03),(.335,-.02)],wx,ry,Z,48);tube('gold',[(wx+.432*math.cos(k*PI/24),ry+.432*math.sin(k*PI/24),Z+.082) for k in range(48)],.007,True,2)
for x in(rx-.95,rx+.95):lathe('mahog',[(0,0),(.30,0),(.30,.04),(.12,.09),(.10,.20),(.16,.45),(.12,.70),(.22,.79),(0,.79)],x,ry,0,24)
CH=['rope','black','cream','neonb']
CH=['rope','black','cream','green']
for i in range(9):stack(rx+.35+(i%5)*.05,ry+.43+(i//5)*.05,Z-.003,random.randint(5,16),[CH[i%3]])
for x in(rx+.1,rx+.95):chair(x,ry-1.1,0)
pendant(rx-.5,ry,2.15);pendant(rx+.7,ry,2.15)
# blackjack
bx,by=40.4,-8.3;arc=[(bx+1.15*math.cos(PI+k*PI/20),by+.25+1.05*math.sin(PI+k*PI/20)) for k in range(21)];ins=lambda f:[(bx+(x-bx)*f,by+.25+(y-by-.25)*f-.0) for x,y in arc]
prism('mahog',arc+[(bx+1.15,by+.34),(bx-1.15,by+.34)],Z-.12,Z-.012,.008);tube('leather',[(x,y,Z) for x,y in arc],.045,False,3,8)
fp=ins(.965)+[(bx+1.11,by+.33),(bx-1.11,by+.33)];n=len(fp);me=bpy.data.meshes.new('q');me.from_pydata([(x,y,Z-.004) for x,y in fp],[],[tuple(range(n))]);l=me.uv_layers.new(name='UVMap')
for p in me.polygons:
    for li in p.loop_indices:c=me.vertices[me.loops[li].vertex_index].co;l.data[li].uv=((c.x-bx)/2.3+.5,(c.y-by-.33)/1.15+1)
finish(link(bpy.data.objects.new('q',me)),'bjfelt',uv=False);lathe('mahog',[(0,0),(.42,0),(.42,.05),(.16,.10),(.13,.4),(.18,.72),(.34,.80),(0,.80)],bx,by-.1,0,28)
box('black',bx-.42,bx+.42,by+.16,by+.29,Z-.01,Z+.012,.004)
for i in range(8):stack(bx-.37+i*.105,by+.225,Z+.011,random.randint(4,9),[CH[i%4]])
box('black',bx+.62,bx+.82,by+.0,by+.24,Z,Z+.10,.012,rot=(0,0,.35))
for a in(-2.25,-.89):chair(bx+1.6*math.cos(a),by+.25+1.5*math.sin(a),0)
pendant(bx-.45,by-.3,2.15);pendant(bx+.45,by-.3,2.15)
# a poker table nobody has left alone, the cashier's cage, ropes, the prize plinth
px,py=38.6,-14.2;el=[(px+1.25*math.cos(k*PI/18),py+.72*math.sin(k*PI/18)) for k in range(36)];prism('felt',el,.72,.75);tube('leather',[(x*1.0,y,.765) for x,y in el],.06,True,3,8);lathe('mahog',[(0,0),(.4,0),(.4,.05),(.15,.1),(.13,.6),(.3,.72),(0,.72)],px,py,0,24)
for k in range(6):a=k*PI/3+.3;chair(px+1.62*math.cos(a),py+1.1*math.sin(a),0)
for i in range(7):a=i*.9;stack(px+.75*math.cos(a),py+.42*math.sin(a),.751,random.randint(3,12),[CH[i%3]])
stack(px+.05,py,.751,9,CH);stack(px-.02,py+.05,.751,6,CH);stack(px+.02,py-.05,.751,11,CH);pendant(px-.5,py,2.0,.2,45);pendant(px+.5,py,2.0,.2,45)
box('mahog',28.2,33.4,Y0+.05,Y0+.75,0,1.06,.01,grain=0);box('marble',28.1,33.5,Y0+.0,Y0+.82,1.06,1.10,.006);box('mahog',28.2,33.4,Y0+.35,Y0+.72,2.35,2.85,.015,grain=0);quad('cash',30.8,Y0+.725,2.6,2.6,.42,'+y');box('black',28.3,33.3,Y0+.001,Y0+.02,1.1,2.35,0)
for i in range(53):x=28.28+i*.0965;tube('gold',[(x,Y0+.55,1.10),(x,Y0+.55,2.35)],.007)
for z in(1.45,2.0):box('gold',28.2,33.4,Y0+.535,Y0+.565,z,z+.02,.002)
light(29.5,Y0+.35,2.1,12,WARM,.1);light(32.2,Y0+.35,2.1,12,WARM,.1);light(30.8,Y0+1.3,2.7,8,(1,.8,.4),.2)
for x in(24.95,26.9):
    for y in(DY0-.35,DY1+.35):lathe('gold',[(0,0),(.16,0),(.16,.015),(.03,.04),(.022,.88),(.05,.92),(.03,.98),(0,1.0)],x,y,0,20)
for y in(DY0-.35,DY1+.35):tube('rope',[(24.95+1.95*k/12,y,.90-.30*(1-((k-6)/6)**2)) for k in range(13)],.022,False,2)
lathe('black',[(0,0),(2.75,0),(2.75,.16),(2.70,.18),(0,.18)],42.6,-1.2,0,64);tube('ledw',[(42.6+2.76*math.cos(k*PI/40),-1.2+2.76*math.sin(k*PI/40),.09) for k in range(80)],.014,True,1)
for k in range(4):a=k*PI/2+.5;light(42.6+2.2*math.cos(a),-1.2+2.2*math.sin(a),4.0,45,(1,.9,.8),.1)
cas=join(A+B,'casino');A.clear();B.clear();LC=[o for o in sc.objects if o.type=='LIGHT']
# wheel: spins, so it is its own object with its origin on the axle
RO=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];RED={1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36}
from PIL import Image,ImageDraw,ImageFont
import subprocess
im=Image.new('RGB',(2048,128));d=ImageDraw.Draw(im);f=ImageFont.truetype(subprocess.run(['fc-match','-f','%{file}','FreeSans:bold'],capture_output=True,text=True).stdout,44)
for i,nn in enumerate(RO):
    a,b=i*2048/37,(i+1)*2048/37;d.rectangle((a,0,b,128),fill=(6,96,40) if nn==0 else (150,12,16) if nn in RED else (12,12,13));t=str(nn);bb=d.textbbox((0,0),t,font=f);d.text(((a+b)/2-(bb[0]+bb[2])/2,64-(bb[1]+bb[3])/2),t,font=f,fill=(250,245,230));d.line((a,0,a,128),fill=(214,170,80),width=3)
im.save('out/tex/wheel.jpg',quality=93);M['wheel']=mat('wheel',rough=.3,single='wheel')
def ring(m,r0,z0,r1,z1,n=74):
    me=bpy.data.meshes.new('r');me.from_pydata([(r*math.cos(2*PI*i/n),r*math.sin(2*PI*i/n),z) for i in range(n+1) for r,z in((r0,z0),(r1,z1))],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]);l=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:v=me.loops[li].vertex_index;l.data[li].uv=((v//2)/n,v%2)
    return finish(link(bpy.data.objects.new('r',me)),m,uv=False)
ring('wheel',.255,.012,.325,.030);ring('black',.205,.0,.255,.012)
for i in range(37):a=2*PI*i/37;tube('gold',[(.206*math.cos(a),.206*math.sin(a),.008),(.254*math.cos(a),.254*math.sin(a),.016)],.0016,False,1)
lathe('mahog',[(.205,0),(.18,.02),(.06,.06),(0,.065)],0,0,0,40);lathe('gold',[(0,.06),(.045,.06),(.03,.08),(.014,.10),(.02,.12),(.012,.14),(0,.145)],0,0,0,24)
for k in range(4):a=k*PI/2;tube('gold',[(0,0,.105),(.085*math.cos(a),.085*math.sin(a),.105)],.006,False,2);lathe('gold',[(0,-.012),(.011,0),(0,.012)],.085*math.cos(a),.085*math.sin(a),.105,12)
rw=join(A+B,'rwheel');A.clear();B.clear();rw.location=(wx,ry,Z+.005)
# ------------------------------------------------ gun shop: x 24.4..34, y -54..-46
t=.06;X0,X1,Y0,Y1,H=24.4,34.0,-54.0,-46.0,3.2;D0,D1=-48.4,-47.2;W0,W1=-53.4,-49.2;COOL=(.88,.94,1)
hq('conc',24.0,X1,Y0,Y1,0);hq('dkc',X0,X1,Y0,Y1,H+.002)
box('brick',X0,X1,Y1,Y1+t,0,H,0);box('brick',X1,X1+t,Y0,Y1,0,H,0);box('peg',X0,X1,Y0-t,Y0,.0,H,0)
for a,b,c,e in((Y0,W0,0,H),(W1,D0,0,H),(D1,Y1,0,H),(W0,W1,0,.62),(W0,W1,2.6,H),(D0,D1,2.3,H)):box('brick',X0-t,X0,a,b,c,e,0)
for y in(D0,D1):box('iron',23.95,X0+.03,y-.045,y+.045,0,2.34,.005)
box('iron',23.95,X0+.03,D0-.04,D1+.04,2.29,2.36,.005);box('mahog',24.0,X0+.18,W0,W1,.60,.66,.008,grain=1)
for y in(W0,(W0+W1)/2,W1):box('iron',24.05,24.12,y-.03,y+.03,.62,2.62,.003)
box('mahog',X0,X1,Y0,Y0+.03,0,.14,.004);box('mahog',X0,X1,Y1-.03,Y1,0,.14,.004)
for y in(-52,-50,-48):
    box('steel',25.4,33.0,y-.10,y+.10,H-.07,H,.006)
    for s in(-.045,.045):lathe('cool',[(.013,0),(.013,7.3)],25.55,y+s,H-.085,10,rot=(0,PI/2,0))
    for x in(26.8,29.2,31.6):light(x,y,H-.16,26,COOL,.14)
# counter with a glass front, shelves of ammunition behind it
box('mahog',30.75,31.45,-53.6,-48.3,0,.32,.01,grain=1);box('mahog',30.72,31.48,-53.62,-48.28,.98,1.02,.006,grain=1);box('mahog',31.38,31.45,-53.6,-48.3,.32,.98,0,grain=1)
for y in(-53.58,-51.85,-50.1,-48.32):box('iron',30.75,30.78,y-.015,y+.015,.32,.98,.002)
box('steel',30.8,31.4,-53.55,-48.35,.655,.665,0)
for i in range(16):y=-53.35+i*.32;box('dkc',30.86,31.05,y,y+.2,.666,.70,.006);box('gun' if 'gun' in M else 'iron',30.9,31.0,y+.03,y+.17,.70,.722,.004)
box('ledw',30.80,30.82,-53.5,-48.4,.965,.975,0);light(30.95,-51,.86,3,(1,.8,.5),.05)
for k in range(5):
    z=.35+k*.5;box('mahog',33.55,X1,-53.6,-48.4,z-.03,z,.004,grain=1)
    y=-53.5
    while y<-48.8:
        w=random.uniform(.3,.62)
        if random.random()<.86:
            h=random.uniform(.2,.36);box('card',33.60,33.95,y,y+w-.03,z,z+h,.004) if 'card' in M else box('mahog',33.60,33.95,y,y+w-.03,z,z+h,.004);quad('ammo',33.597,y+w/2-.015,z+h/2,w-.05,h-.02,'-x')
        y+=w
for x,y in((33.75,-53.6),(33.75,-48.4)):box('mahog',33.55,X1,y-.02,y+.02,0,2.6,.004,grain=2)
quad('sgn0',X1-.012,-47.2,2.1,1.1,.55,'-x');quad('sgn1',X1-.03,-51,2.86,1.5,.42,'-x')
# racks: pegs for the long guns on the pegboard, a bench for blades on the other side
for x in(26.0,28.9):
    for i in range(3):
        for s in(-.17,.17):tube('steel',[(x+s,Y0,1.02+i*.44),(x+s,Y0+.10,1.02+i*.44),(x+s,Y0+.115,1.05+i*.44)],.006)
box('mahog',25.4,30.2,Y1-.72,Y1-.03,.80,.86,.006,grain=0);box('felt',25.45,30.15,Y1-.69,Y1-.06,.86,.864,0)
for x in(25.5,27.8,30.1):
    for y in(Y1-.66,Y1-.10):box('mahog',x-.035,x+.035,y-.035,y+.035,0,.80,.004,grain=2)
box('mahog',25.4,30.2,Y1-.70,Y1-.05,.22,.25,.004,grain=0)
for i in range(7):x=25.75+i*.66;box('ammo' if False else 'dkc',x-.22,x+.22,Y1-.6,Y1-.15,.25,.25+random.uniform(.18,.36),.01)
quad('target',26.6,Y1-.006,1.9,.62,.88,'-y');quad('target',29.2,Y1-.006,1.86,.62,.88,'-y')
neon('OPEN',24.10,-52.3,2.15,.34,'-x','neong',.010);light(23.9,-52.3,2.25,3,(.2,1,.4),.2)
for x,y in((32.9,-46.4),(33.4,-46.5)):lathe('iron',[(0,0),(.17,0),(.18,.02),(.18,.52),(.19,.54),(0,.54)],x,y,0,20)
sh=join(A+B,'shop');A.clear();B.clear()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.05,.07,.13,1);bg.inputs[1].default_value=.25
for i in bpy.data.images:
    if i.size[0]>1024:i.scale(1024,int(1024*i.size[1]/i.size[0]))
print('tris',[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons)) for o in(cas,sh,rw)])
for o,(x0,x1,y0,y1,h) in((cas,(24.0,46.0,-17.5,4.5,4.86)),(sh,(24.0,34.0,-54.0,-46.0,3.21))):
    me=o.data
    for l in list(me.uv_layers):
        if l.name!='UVMap':me.uv_layers.remove(l)
    me.uv_layers.new(name='LM');me.uv_layers.active=me.uv_layers['LM'];bm=bmesh.new();bm.from_mesh(me);D=[]
    for f in bm.faces:
        c=f.calc_center_median();n=f.normal
        if c.z<-.0015 or c.x<x0-.06 or c.x>x1+.003 or c.y<y0-.003 or c.y>y1+.003 or c.z>h-.004 and n.z>.5 or (c.z<.0005 and n.z<-.5) or (c.x<x0+.341 and n.x<-.9 and c.x>x0+.33):D.append(f)
    bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();print(o.name,'culled',len(D))
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',margin_method='FRACTION',margin=.0010,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT');me.uv_layers['UVMap'].active_render=True
for i in bpy.data.images:
    if not i.packed_file:
        try:i.pack()
        except Exception as e:print(e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/inter.blend'))
bpy.ops.object.select_all(action='DESELECT')
for o in(cas,sh,rw):o.select_set(True)
bpy.ops.export_scene.gltf(filepath='out/inter.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False);print('GLB',os.path.getsize('out/inter.glb'))
