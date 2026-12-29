# 24 shops in one shared frame: x -4..4, y 0 (street) .. 9 (back wall), Blender z up. The game's (x, z) is (x, -y).
import sys,os,json;sys.path.insert(0,'tools')
exec(open('tools/kit.py').read())
for n,t,r,nm in(('check','check',.25,False),('tilew','tilew',.2,False),('lino','lino',.35,False),('carpet','carpet',.95,True),('marble','marble',.15,True),('damask','damask',.7,True),('peg','peg',.8,True),('conc','conc',.8,True)):M[n]=mat(n,t,rough=r,nrm=nm)
SC.update(check=2.4,tilew=1.2,lino=1.6,carpet=2.2,marble=2.4,damask=1.3,peg=1.0,conc=2.5)
M['gfx']=mat('gfx',rough=.6,single='gfx');M['gfxe']=mat('gfxe',rough=.5,single='gfx',es=1.5);M['prod']=mat('prod',rough=.4,single='prod')
with bpy.data.libraries.load(os.path.abspath('out/goods2.blend')) as (a,b):b.objects=[o for o in a.objects]
GD={o.name:o for o in b.objects if o};X0,X1,YB,H=-4,4,9,3.4
for n in('scan','v_matte','v_semi','v_gloss','v_metal','v_glow'):
    if n in bpy.data.materials:M[n]=bpy.data.materials[n]
blk=K(.012,.012,.014,'gloss');gold=K(.85,.55,.16,'metal');silv=K(.62,.62,.64,'metal');wht=K(.70,.69,.65);wood=K(.26,.125,.05,'semi');dark=K(.035,.03,.03);red=K(.42,.02,.015);cream=K(.66,.58,.44)
OUT={};R=random.uniform
class S:pass
s=S()
def L(x,y,z,p,c,r=.12):
    light(x,y,z,p,c,r);o=sc.collection.objects[-1];o.name='L_'+s.id
def col(x0,x1,y0,y1,z0,z1,n):s.j['col'].append([round(v,3) for v in(x0,x1,z0,z1,-y1,-y0)]+[n])
def bx(m,x0,x1,y0,y1,z0,z1,b=.004,n=None,**k):
    o=box(m,x0,x1,y0,y1,z0,z1,b,**k)
    if n:col(x0,x1,y0,y1,z0,z1,n)
    return o
LOD={}
def lod(n): # shelf dressing gets a lighter model than the thing you can pick up
    if n not in LOD:
        o=GD[n].copy();o.data=GD[n].data.copy();link(o);t=len(o.data.loop_triangles) or (o.data.calc_loop_triangles(),len(o.data.loop_triangles))[1];want={'teddy':420,'guitar':300,'basket':260,'horse':240,'boot':220,'jacket1':200,'jacket2':200,'jacket3':200,'jacket4':200}.get(n,130)
        if t>want:
            bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;m=o.modifiers.new('d','DECIMATE');m.ratio=want/t;bpy.ops.object.modifier_apply(modifier='d')
        LOD[n]=o.data;bpy.data.objects.remove(o)
    return LOD[n]
def item(n,x,y,z,r=0,k=1): # a goods model as part of the furniture
    o=bpy.data.objects.new(n,lod(n).copy());link(o);o.location=(x,y,z);o.rotation_euler=(0,0,r);o.scale=(k,k,k);bpy.context.view_layer.update();GRP.append(o);return o
def live(kn,x,y,z,r=0):s.j['goods'].append([kn,round(x,3),round(z+.002,3),round(-y,3),round(r,3)])
def btn(k,x,y,z,r=.3):s.j['btn'][k]=[x,z,-y,r]
def pic(i,x,y,z,w,h,f,lit=False):
    o=quad('gfxe' if lit else 'gfx',x,y,z,w,h,f)
    for l in o.data.uv_layers.active.data:l.uv=((i%4+.004+.992*l.uv[0])/4,1-(i//4+.004+.992*(1-l.uv[1]))/4)
    return o
def tubes(ys,xs=(-2.4,0,2.4),c=(.93,.97,1),p=15): # ceiling panels
    for y in ys:
        for x in xs:
            box(wht,x-.62,x+.62,y-.16,y+.16,H-.06,H,.004);box(K(*c,'glow'),x-.58,x+.58,y-.12,y+.12,H-.075,H-.055,0);L(x,y,H-.22,p,c,.2)
def pend(x,y,z=2.45,c=(1,.68,.36),p=11,m=None):
    tube(blk,[(x,y,H),(x,y,z+.12)],.005,prof=3);lathe(m or blk,[(.03,.15),(.05,.12),(.15,.0),(.145,.0),(.045,.11)],x,y,z,16);ball(K(*c,'glow'),x,y,z+.035,.045,8);L(x,y,z-.06,p,c,.05)
def neonline(pts,c,p=5):
    tube(K(*c,'glow'),pts,.013,prof=6);m=[sum(q[i] for q in pts)/len(pts) for i in range(3)];L(m[0]+(.2 if m[0]<-3 else -.2 if m[0]>3 else 0),min(m[1],8.6),m[2],p,c,.25)
def shell(id,floor,wall,trim,sign,ceil=(.55,.54,.50),front=(.10,.07,.05),wains=None,back=None):
    global GRP
    GRP=[];s.id=id;s.j=dict(col=[],goods=[],btn={},glass=[],keep=[0,-8,0]);random.seed(id)
    q=lambda m,x0,x1,y0,y1,z:box(m,x0,x1,y0,y1,z-.002,z,0);w=wall if isinstance(wall,str) else K(*wall,'matte');t=trim if isinstance(trim,str) else K(*trim);f=K(*front,'gloss')
    q(floor,X0,X1,-.02,YB,0);q(K(*ceil,'matte'),X0,X1,0,YB,H+.002)
    box(back or w,X0,X1,YB,YB+.06,0,H,0);box(w,X0-.06,X0,0,YB,0,H,0);box(w,X1,X1+.06,0,YB,0,H,0)
    for a,b,c,d in((X0,-3.5,0,H),(1.5,2.0,0,H),(3.3,X1,0,H),(-3.5,1.5,0,.55),(-3.5,1.5,2.65,H),(2.0,3.3,2.35,H)):box(w,a,b,.16,.22,c,d,0)
    for a in((X0,X1,YB-.02,YB),(X0,X0+.02,.22,YB),(X1-.02,X1,.22,YB),(X0,2.0,.22,.24)):box(t,*a,0,.12,.003)
    if wains:
        for a in((X0,X1,YB-.015,YB),(X0,X0+.015,.22,YB),(X1-.015,X1,.22,YB)):box(wains,*a,.12,1.0,0)
        for a in((X0,X1,YB-.03,YB),(X0,X0+.03,.22,YB),(X1-.03,X1,.22,YB)):box(t,*a,1.0,1.05,.004)
    # the front: painted timber round the glass, a deep sign board, pilasters
    for a,b,c,d in((X0,-3.5,0,2.75),(1.5,2.0,0,2.75),(3.3,X1,0,2.75),(-3.5,1.5,0,.55)):box(f,a,b,0,.16,c,d,.0)
    box(f,X0,X1,0,.16,2.65,4.1,0);box(f,2.0,3.3,0,.16,2.35,2.65,0);box(f,X0-.0,X1+.0,-.20,0,2.92,3.86,.02);box(f,X0,X1,-.30,0,3.86,3.98,.02);box(f,X0,X1,-.24,0,2.84,2.92,.015)
    for x in(-3.98,1.62,3.44):
        w2=.40 if x<0 or x>3 else .26;box(f,x+.03,x+w2,-.07,0,.0,2.84,.012);box(f,x+.09,x+w2-.06,-.085,-.06,.75,2.6,.01);box(f,x+.01,x+w2+.02,-.10,0,0,.28,.012)
    for i in range(4):x=-3.44+i*1.235;box(f,x+.06,x+1.17,-.03,0,.10,.46,.012)
    box(f,-3.55,1.55,-.09,.20,.50,.565,.008)
    for x in(-3.48,-1.82,-.18,1.48):box(f,x-.03,x+.03,.02,.10,.56,2.66,.004)
    box(f,-3.5,1.5,.02,.10,2.20,2.25,.004);box(f,-3.5,1.5,.0,.12,2.60,2.68,.004)
    for x in(2.02,3.28):box(f,x-.04,x+.04,-.01,.22,0,2.38,.006)
    box(silv,2.0,3.3,-.02,.22,-.0,.012,.002);box(dark,2.05,3.25,.35,1.35,0,.012,.004) # step and mat
    box(f,3.20,3.25,.25,1.40,.02,2.28,.006);[box(f,3.195,3.255,a,b,c,d,.004) for a,b,c,d in((.24,.36,.02,2.28),(1.29,1.41,.02,2.28),(.24,1.41,.02,.30),(.24,1.41,2.14,2.28))];box(silv,3.10,3.19,1.20,1.23,.95,1.35,.006);col(3.18,3.27,.24,1.41,0,2.3,'door')
    s.j['glass']+=[[-3.5,1.5,.565,2.6,-.06,0]];pic2=None
    L(-.6,-1.1,3.2,16,sign,.5);L(1.2,-3.6,4.6,150,(1,.62,.30),.2);s.j['sign']=[round(v,3) for v in sign]
    col(X0,-3.5,0,.22,0,H,'wall');col(1.5,2.0,0,.22,0,H,'wall');col(3.3,X1,0,.22,0,H,'wall');col(-3.5,1.5,0,.22,0,.565,'wall');col(-3.5,1.5,0,.22,2.65,H,'wall');col(2.0,3.3,0,.22,2.35,H,'wall');col(-3.5,1.5,.04,.08,.565,2.65,'glass')
def keep(x,y,yaw=0):s.j['keep']=[x,-y,yaw]
def counter(x0,x1,y0,y1,h=1.0,body=wood,top=None,kick=dark,panels=True):
    bx(body,x0+.03,x1-.03,y0+.03,y1-.03,.08,h-.04,.004);box(kick,x0+.07,x1-.07,y0+.07,y1-.07,0,.08,0);box(top or K(.10,.05,.025,'gloss'),x0,x1,y0,y1,h-.045,h,.008);col(x0,x1,y0,y1,0,h,'counter')
    if panels and x1-x0>y1-y0:
        n=max(1,round((x1-x0)/.75));w=(x1-x0-.06)/n
        for i in range(n):box(body,x0+.03+i*w+.06,x0+.03+i*w+w-.06,y0+.012,y0+.032,.16,h-.12,.01)
def till(x,y,z,r=0):
    a=box(dark,x-.19,x+.19,y-.18,y+.18,z,z+.11,.01);box(blk,x-.17,x+.17,y+.02,y+.06,z+.14,z+.40,.01,rot=(-.2,0,0));box(K(.12,.55,.40,'glow'),x-.14,x+.14,y+.068,y+.072,z+.17,z+.37,0,rot=(-.2,0,0));box(K(.1,.7,.35,'glow'),x-.09,x+.09,y-.182,y-.18,z+.04,z+.075,0);btn('till',x,y,z+.15,.26)
def wallshelf(side,a0,a1,zs,d=.34,m=wood,back=None,base=.0):
    F={'L':lambda a0,a1,b0,b1:(X0+b0,X0+b1,a0,a1),'R':lambda a0,a1,b0,b1:(X1-b1,X1-b0,a0,a1),'B':lambda a0,a1,b0,b1:(a0,a1,YB-b1,YB-b0)}[side]
    top=max(zs)+.42
    if back:box(back,*F(a0,a1,0,.012),base,top,0)
    for z in zs:box(m,*F(a0,a1,.012,d),z-.028,z,.004)
    n=max(1,round((a1-a0)/1.3))
    for i in range(n+1):a=a0+(a1-a0)*i/n;box(m,*F(a-.015,a+.015,.0,d),base,top,.003)
    box(m,*F(a0-.02,a1+.02,0,d+.01),top,top+.05,.006);c=F(a0,a1,0,d);col(*c,base,top,'shelf')
    return lambda a,b=.18:(X0+b,a,PI/2) if side=='L' else (X1-b,a,-PI/2) if side=='R' else (a,YB-b,0)
def fill(side,P,names,a0,a1,z,step,b=.18,sk=.06,k=1,jit=.12):
    a=a0;i=0
    while a<=a1+1e-6:
        if random.random()>sk:x,y,r=P(a,b);n=names[i%len(names)] if isinstance(names,(list,tuple)) else names;item(n,x,y,z,r+R(-jit,jit),k)
        a+=step;i+=1
def boxes(side,P,rows,a0,a1,z,w=.17,h=.24,d=.16,b=.20): # labelled packets
    a=a0;global GRP
    while a<a1-w*.5:
        i=random.choice(rows);n=random.randint(2,4)
        for _ in range(n):
            if a>a1-w*.5:break
            x,y,r=P(a,b);o=box(wht,-w/2+.004,w/2-.004,-d/2,d/2,0,h*R(.9,1),0);o.data.materials.clear();o.data.materials.append(M['prod']);l=o.data.uv_layers.active.data
            for p in o.data.polygons:
                f=p.normal.y<-.5
                for li in p.loop_indices:c=o.data.vertices[o.data.loops[li].vertex_index].co;u=(c.x/(w-.008)+.5) if f else .04;v=(c.z/h+.5) if f else .95;v=min(.98,max(.02,v));l[li].uv=((i%8+.03+.94*u)/8,1-(i//8+.03+.94*(1-v))/4)
            o.location=(x,y,z+h/2-.0);o.rotation_euler=(0,0,r);a+=w
        a+=.015
def table(x0,x1,y0,y1,h=.86,top=wood,leg=dark,shelf=True):
    box(top,x0,x1,y0,y1,h-.04,h,.008)
    for x in(x0+.05,x1-.05):
        for y in(y0+.05,y1-.05):box(leg,x-.025,x+.025,y-.025,y+.025,0,h-.04,.004)
    if shelf:box(top,x0+.03,x1-.03,y0+.03,y1-.03,.26,.29,.004)
    col(x0,x1,y0,y1,0,h,'table')
def case(x0,x1,y0,y1,h=1.0,m=wood,glow_=(1,.8,.55),g=True): # glass-topped display case
    box(m,x0,x1,y0,y1,0,h-.32,.01);box(dark,x0+.05,x1-.05,y0+.05,y1-.05,0,.06,0);box(K(.05,.012,.02,'matte'),x0+.02,x1-.02,y0+.02,y1-.02,h-.32,h-.30,0)
    for x in(x0+.012,x1-.012):
        for y in(y0+.012,y1-.012):box(gold,x-.012,x+.012,y-.012,y+.012,h-.32,h,.002)
    for a in((x0,x1,y0,y0+.022),(x0,x1,y1-.022,y1),(x0,x0+.022,y0,y1),(x1-.022,x1,y0,y1)):box(gold,*a,h-.02,h,.002)
    box(K(*glow_,'glow'),x0+.04,x1-.04,y1-.05,y1-.035,h-.05,h-.035,0);L((x0+x1)/2,(y0+y1)/2,h-.06,1.6,glow_,.15);col(x0,x1,y0,y1,0,h,'case');s.j['glass'].append([x0,x1,y0,y1,h,1])
def fridge(a0,a1,side='B',rows=range(24,32)):
    P=wallshelf(side,a0,a1,(.18,.62,1.06,1.50),.62,dark,back=K(.02,.02,.022));n=max(1,round((a1-a0)/.8))
    for z in(.18,.62,1.06,1.50):boxes(side,P,rows,a0+.10,a1-.06,z,.085,.26,.08,.46)
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;x,y,r=P(a,.60);box(silv,x-.02,x+.02,y-.02,y+.02,.1,1.92,.003)
        if i<n:x,y,r=P(a+(a1-a0)/n/2,.56);box(K(.85,.95,1,'glow'),x-.25,x+.25,y-.008,y+.008,1.86,1.875,0) if side=='B' else box(K(.85,.95,1,'glow'),x-.008,x+.008,y-.25,y+.25,1.86,1.875,0);L(x,y,1.7,3,(.85,.95,1),.15)
def stool(x,y,c=red,h=.74):lathe(silv,[(0,0),(.19,0),(.18,.02),(.03,.035),(.028,h-.06),(0,h-.06)],x,y,0,16);lathe(c,[(0,h-.07),(.17,h-.07),(.185,h-.03),(.17,h),(0,h)],x,y,0,18);col(x-.15,x+.15,y-.15,y+.15,h-.08,h,'stool')
def booth(x0,x1,y0,c):
    for y,b in((y0,0),(y0+1.55,1)):
        box(c,x0,x1,y,y+.45,.12,.46,.04,seg=3);yb=y-.02 if not b else y+.35;box(c,x0,x1,yb,yb+.12,.40,1.08,.04,seg=3);box(dark,x0+.03,x1-.03,y+.03,y+.42,0,.12,0)
    box(wht,x0+.02,x1+.05,y0+.68,y0+1.32,.72,.76,.012);lathe(silv,[(0,0),(.2,0),(.03,.04),(.03,.72)],(x0+x1)/2,y0+1.0,0,14);col(x0,x1,y0,y0+.45,0,.46,'seat');col(x0,x1,y0+1.55,y0+2.0,0,.46,'seat');col(x0,x1,y0-.02,y0+.1,0,1.08,'seat');col(x0,x1,y0+1.9,y0+2.02,0,1.08,'seat');col(x0+.02,x1+.05,y0+.68,y0+1.32,.7,.76,'table')
    item('mug',(x0+x1)/2+.15,y0+.86,.76,R(0,6));lathe(red,[(0,0),(.025,0),(.025,.13),(.008,.17),(0,.17)],x0+.12,y0+1.0,.76,10)
def plant(x,y,k=1):
    item('pot2',x,y,0,0,1.25*k)
    for i in range(13):
        a=i*2.4;r=.06+.02*(i%4);e=.16+.05*(i%5);h=.62+.13*(i%4);tube(K(.045,.15,.03,'matte') if i%2 else K(.07,.20,.045,'matte'),[(x+r*.3*math.cos(a),y+r*.3*math.sin(a),.24*k),(x+r*math.cos(a),y+r*math.sin(a),h*.75*k),(x+(r+e)*math.cos(a),y+(r+e)*math.sin(a),(h+.06*(i%3)-.05)*k)],.012*k,prof=3)
        x1,y1,z1=x+(r+e*.8)*math.cos(a),y+(r+e*.8)*math.sin(a),h*k;box(K(.055,.19,.035,'matte'),x1-.10*k,x1+.10*k,y1-.035*k,y1+.035*k,z1-.003,z1+.003,.002,rot=(0,.35,a))
    col(x-.17,x+.17,y-.17,y+.17,0,.8,'plant')
def arcade(x,y,r,i,c):
    o=[];Rm=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z');n=len(GRP);w=.34
    box(K(*c),-w,w,-.05,.40,0,1.85,.01);box(K(*c),-w,w,-.42,.0,0,.92,.01);box(blk,-w+.02,w-.02,-.44,-.02,.92,.96,.008,rot=(.12,0,0));box(blk,-w+.02,w-.02,-.09,-.04,1.0,1.62,.0);pic(i,0,-.094,1.30,.56,.56,'-y',True);box(K(*c),-w,w,-.30,-.0,1.66,1.88,.01);pic(5 if i!=5 else 4,0,-.302,1.77,.62,.17,'-y',True)
    for sx in(-1,1):box(K(*c),sx*w-.012,sx*w+.012,-.40,.0,.90,1.70,.006)
    tube(silv,[(-.15,-.25,.95),(-.15,-.25,1.04)],.007);ball(red,-.15,-.25,1.055,.022,8);[cyl(K(*q,'gloss'),.03+k*.07,-.24,.95,.975,.017,10) for k,q in enumerate(((.7,.1,.05),(.1,.5,.8),(.7,.6,.1)))];box(silv,-.10,.10,-.424,-.42,.45,.62,.002);box(K(.9,.3,.05,'glow'),-.03,.03,-.427,-.423,.52,.55,0)
    for q in GRP[n:]:q.matrix_world=Rm@q.matrix_world
    p=Rm@Vector((0,-.5,1.3));L(p.x,p.y,p.z,1.6,(.6,.5,1),.2);h=max(abs(math.cos(r)),abs(math.sin(r)))*.42;col(x-.40,x+.40,y-.40,y+.40,0,1.85,'cabinet')
def rack(x0,x1,y,names,h=1.55): # clothes on a rail
    tube(silv,[(x0,y,0),(x0,y,h),(x1,y,h),(x1,y,0)],.016);[tube(silv,[(x,y-.22,.02),(x,y+.22,.02)],.014) for x in(x0,x1)];a=x0+.12;i=0
    while a<x1-.06:
        item(names[i%len(names)],a,y,h-.735,PI/2+R(-.1,.1));a+=.135;i+=1
    col(x0,x1,y-.3,y+.3,0,h,'rack')

def done(): # one mesh, hidden faces gone, light map unwrapped at an even scale
    o=join(GRP,'st_'+s.id);me=o.data
    for i,m in enumerate(me.materials): # goods bring their own copies of shared materials
        b=m.name.split('.0')[0] if m else '';me.materials[i]=M.get(b,bpy.data.materials.get(b,m))
    for l in list(me.uv_layers):
        if l.name!='UVMap':me.uv_layers.remove(l)
    collapse(o);bm=bmesh.new();bm.from_mesh(me);D=[]
    for f in bm.faces:
        c=f.calc_center_median();n=f.normal
        if c.z<.0005 and n.z<-.3 or c.z>H-.004 and c.y>.2 and n.z>.5 or c.x<X0-.003 and n.x<-.5 or c.x>X1+.003 and n.x>.5 or c.y>YB+.003 or c.z>4.09 and n.z>.5 or (c.x<X0+.001 and n.x<-.9 or c.x>X1-.001 and n.x>.9):D.append(f)
        elif c.y<.22 and c.y>.15 and abs(n.y)>.9 and n.y<0 and c.z>.0:D.append(f)
    bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();me.uv_layers.new(name='LM');bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bm.faces.index_update();uvl=bm.loops.layers.uv['LM']
    dom=lambda f:(lambda n,a:(a,n[a]>0))(f.normal,max(range(3),key=lambda i:abs(f.normal[i])));seen=set();I=[]
    for f0 in bm.faces:
        if f0.index in seen:continue
        k=dom(f0);st=[f0];seen.add(f0.index);g=[]
        while st:
            f=st.pop();g.append(f)
            for e in f.edges:
                for q in e.link_faces:
                    if q.index not in seen and dom(q)==k:seen.add(q.index);st.append(q)
        ax=[i for i in range(3) if i!=k[0]];P=[(l,l.vert.co[ax[0]],l.vert.co[ax[1]]) for f in g for l in f.loops];u0=min(p[1] for p in P);v0=min(p[2] for p in P);w=max(p[1] for p in P)-u0;h=max(p[2] for p in P)-v0
        if h>w:P=[(l,v,u) for l,u,v in P];u0,v0,w,h=v0,u0,h,w
        kk=.45 if w<.12 else .7 if w<.3 else 1;I.append((w*kk,h*kk,u0,v0,P,kk)) # small things get coarser light
    I.sort(key=lambda i:-i[1]);PX=1024
    def pack(sc_,put=False):
        x=y=1;rowh=0
        for w,h,u0,v0,P,kk in I:
            W=math.ceil(w*sc_)+2;Hh=math.ceil(h*sc_)+2
            if x+W>PX-1:x=1;y+=rowh;rowh=0
            if W>PX-2 or y+Hh>PX-1:return False
            if put:
                for l,u,v in P:l[uvl].uv=((x+1+(u-u0)*kk*sc_)/PX,(y+1+(v-v0)*kk*sc_)/PX)
            x+=W;rowh=max(rowh,Hh)
        return True
    lo,hi=3,120
    for _ in range(22):
        m=(lo+hi)/2
        if pack(m):lo=m
        else:hi=m
    pack(lo,True);bm.to_mesh(me);bm.free();me.uv_layers['UVMap'].active_render=True;me.uv_layers.active=me.uv_layers['UVMap'];tr=sum(len(p.vertices)-2 for p in me.polygons);print(s.id,'tris',tr,'mats',len(me.materials),'islands',len(I),'px/m',round(lo,1),'goods',len(s.j['goods']),flush=True);OUT[s.id]=s.j
exec(open('tools/stores2.py').read())
PART=sys.argv[1];ONLY=sys.argv[2:]
for f in SHOPS:
    if not ONLY or f.__name__[3:] in ONLY:f();done()
for o in list(GD.values()):bpy.data.objects.remove(o)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.05,.07,.13,1);bg.inputs[1].default_value=.25
for i in bpy.data.images:
    n=2048 if i.name.startswith(('gfx','scan')) else 1024 if i.name.startswith('prod') else 512
    if i.size[0]>n:i.scale(n,int(n*i.size[1]/i.size[0]))
    if i.users and not i.packed_file:
        try:i.pack()
        except Exception as e:print(e)
json.dump(OUT,open(f'out/stores_{PART}.json','w'));bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'out/stores_{PART}.blend'));print('saved',len(OUT))
