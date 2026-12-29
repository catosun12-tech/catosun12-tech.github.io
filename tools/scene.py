import bpy,bmesh,sys,math,os,json,random
from mathutils import Matrix,Vector,Euler
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;TX=os.path.abspath('out/tex')+'/'
random.seed(3);PI=math.pi
def img(f,nc=False):
    i=bpy.data.images.load(TX+f+'.jpg',check_existing=True)
    if nc:i.colorspace_settings.name='Non-Color'
    return i
def mat(n,tex=None,col=(.5,.5,.5),rough=.5,metal=0,emit=None,es=0,nrm=True,single=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'] if 'Principled BSDF' in nt.nodes else None
    if not b:
        nt.nodes.clear();b=nt.nodes.new('ShaderNodeBsdfPrincipled');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(b.outputs[0],o.inputs[0])
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def T(f,nc):
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img(f,nc);return t
    if tex:
        nt.links.new(T(tex+'_c',0).outputs[0],b.inputs['Base Color'])
        t=T(tex+'_r',1) if os.path.exists(TX+tex+'_r.jpg') else None
        if t:
            s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(t.outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],b.inputs['Roughness'])
        if nrm:
            t=T(tex+'_n',1);k=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(t.outputs[0],k.inputs['Color']);nt.links.new(k.outputs[0],b.inputs['Normal'])
    if single:
        t=T(single,0);nt.links.new(t.outputs[0],b.inputs['Base Color'])
        if es: nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=es
    if emit: b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    return m
M=dict(
 mahog=mat('mahog','mahog'),floor=mat('floor','floor'),brick=mat('brick','brick'),green=mat('green','green'),tin=mat('tin','tin'),
 leather=mat('leather','leather'),felt=mat('felt','felt',rough=.95),
 brass=mat('brass',col=(.62,.40,.15),rough=.24,metal=1),steel=mat('steel',col=(.55,.55,.56),rough=.28,metal=1),iron=mat('iron',col=(.028,.026,.025),rough=.45,metal=.6),
 mirror=mat('mirror',col=(.62,.60,.56),rough=.07,metal=1),rubber=mat('rubber',col=(.018,.018,.018),rough=.8),
 enamel=mat('enamel',col=(.012,.06,.045),rough=.22),white=mat('white',col=(.75,.72,.66),rough=.4),
 cork=mat('cork',col=(.35,.2,.1),rough=.9),
 bulb=mat('bulb',col=(1,.8,.5),emit=(1,.62,.28),es=28),led=mat('led',emit=(1,.55,.2),es=9),
 neonr=mat('neonr',emit=(1,.07,.05),es=22),neonb=mat('neonb',emit=(.10,.45,1),es=16),juke=mat('juke',emit=(1,.30,.05),es=3),jukeb=mat('jukeb',emit=(.65,.10,.8),es=2),
 window=mat('window',rough=.12,single='window_c',es=1.6),menu=mat('menu',rough=.85,single='menu'),dart=mat('dart',rough=.85,single='dart'),
 **{f'poster{i}':mat(f'poster{i}',rough=.35,single=f'poster{i}') for i in range(4)})
SC={'mahog':1.1,'floor':2.6,'brick':1.6,'green':1.2,'tin':.6,'leather':.55,'felt':1.0}
A=[];B=[];GRP=A
def finish(o,m,bevel=0,smooth=False,seg=2,uv=True,grain=None):
    me=o.data;me.materials.clear();me.materials.append(M[m])
    if bevel:
        x=o.modifiers.new('b','BEVEL');x.width=bevel;x.segments=seg;x.limit_method='ANGLE';x.harden_normals=True
        bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.modifier_apply(modifier='b')
    if smooth: 
        for p in me.polygons:p.use_smooth=True
    if uv and m in SC:
        l=me.uv_layers.active or me.uv_layers.new(name='UVMap');W=o.matrix_world;s=SC[m];off=(random.random(),random.random()) if m in('mahog','leather') else (0,0)
        d=o.dimensions;g=grain if grain is not None else max(range(3),key=lambda i:d[i])
        for p in me.polygons:
            n=(W.to_3x3()@p.normal);a=max(range(3),key=lambda i:abs(n[i]))
            ax=[i for i in range(3) if i!=a]
            if m=='mahog' and ax[1]==g: ax.reverse()
            if m in('brick','green') and ax[1]!=2: ax.reverse()
            if m=='green': ax.reverse()
            for li in p.loop_indices:
                c=W@me.vertices[me.loops[li].vertex_index].co
                v=(c[ax[0]]/s,c[ax[1]]/s*(2 if m=='floor' else 1));l.data[li].uv=(v[0]+off[0],v[1]+off[1])
    elif not me.uv_layers: me.uv_layers.new(name='UVMap')
    me.uv_layers.active.name='UVMap'
    GRP.append(o);return o
def link(o):sc.collection.objects.link(o);return o
def box(m,x0,x1,y0,y1,z0,z1,bevel=.004,rot=None,**k):
    me=bpy.data.meshes.new('b');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bm.to_mesh(me);bm.free()
    for v in me.vertices:v.co=Vector((v.co.x*(x1-x0),v.co.y*(y1-y0),v.co.z*(z1-z0)))
    o=link(bpy.data.objects.new('b',me));o.location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    if rot:o.rotation_euler=rot
    bpy.context.view_layer.update();return finish(o,m,bevel,**k)
def lathe(m,prof,x,y,z,n=20,smooth=True,rot=None,crease=35):
    me=bpy.data.meshes.new('l');bm=bmesh.new();R=[]
    for r,h in prof:R.append([bm.verts.new((r*math.cos(2*PI*i/n),r*math.sin(2*PI*i/n),h)) for i in range(n)] if r>1e-5 else [bm.verts.new((0,0,h))])
    for a,b in zip(R,R[1:]):
        for i in range(n):
            j=(i+1)%n;f=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]];f=[v for k,v in enumerate(f) if v not in f[:k]]
            if len(f)>2:bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle()>math.radians(crease):e.smooth=False
    bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('l',me));o.location=(x,y,z)
    if rot:o.rotation_euler=rot
    bpy.context.view_layer.update();return finish(o,m,smooth=smooth)
def cyl(m,x,y,z0,z1,r,n=20):return lathe(m,[(0,0),(r,0),(r,z1-z0),(0,z1-z0)],x,y,z0,n)
def tube(m,pts,r,cyc=False,res=2,prof=6):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=cyc;c.use_fill_caps=True
    for p,q in zip(s.points,pts):p.co=(*q,1)
    o=link(bpy.data.objects.new('t',c));bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    return finish(link(bpy.data.objects.new('t',me)),m,smooth=True)
def quad(m,cx,cy,cz,w,h,face):
    # face: direction the picture looks at: +x,-x,+y,-y
    me=bpy.data.meshes.new('q');me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]);l=me.uv_layers.new(name='UVMap')
    for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)]):l.data[i].uv=u
    o=link(bpy.data.objects.new('q',me));o.location=(cx,cy,cz);o.rotation_euler=(0,0,{'-y':0,'+x':PI/2,'+y':PI,'-x':-PI/2}[face]);bpy.context.view_layer.update();return finish(o,m,uv=False)
def light(x,y,z,p,c,r=.05,spot=None):
    d=bpy.data.lights.new('L','SPOT' if spot else 'POINT');d.energy=p;d.color=c;d.shadow_soft_size=r
    if spot:d.spot_size=spot;d.spot_blend=.5
    o=link(bpy.data.objects.new('L',d));o.location=(x,y,z)
X,Y,H=6,4.5,3.2;WARM=(1,.66,.36)
# --- shell
box('floor',-X,X,-Y,Y,-.1,0,0,grain=0);box('tin',-X,X,-Y,Y,H,H+.1,0)
def wall(x0,x1,y0,y1):
    box('brick',x0,x1,y0,y1,0,H,0)
wall(-X,X,Y,Y+.2);wall(-X-.2,-X,-Y,Y);wall(X,X+.2,-Y,Y)
WIN=[(-4.6,-2.4),(2.6,4.8)];DOOR=(-.6,.5)
xs=[-X,WIN[0][0],WIN[0][1],DOOR[0],DOOR[1],WIN[1][0],WIN[1][1],X]
for i in range(0,8,2):wall(xs[i],xs[i+1],-Y-.2,-Y)
for a,b in WIN:
    box('brick',a,b,-Y-.2,-Y,0,.95,0);box('brick',a,b,-Y-.2,-Y,2.55,H,0);quad('window',(a+b)/2,-Y-.12,1.75,b-a,1.6,'+y')
    box('mahog',a-.08,b+.08,-Y-.02,-Y+.05,.87,.95);box('mahog',a-.08,b+.08,-Y-.02,-Y+.04,2.55,2.65)
    for x in(a-.04,(a+b)/2,b+.04):box('mahog',x-.04,x+.04,-Y-.1,-Y+.035,.95,2.55)
    box('mahog',a,b,-Y-.1,-Y+.02,2.08,2.12)
box('brick',DOOR[0],DOOR[1],-Y-.2,-Y,2.25,H,0)
box('mahog',DOOR[0]+.02,DOOR[1]-.02,-Y-.12,-Y-.05,0,2.25,.01,grain=2);quad('window',-.05,-Y-.045,1.55,.66,.95,'+y')
for x in(DOOR[0]-.05,DOOR[1]+.05):box('mahog',x-.06,x+.06,-Y-.05,-Y+.05,0,2.36)
box('mahog',DOOR[0]-.11,DOOR[1]+.11,-Y-.05,-Y+.05,2.25,2.38);cyl('brass',.36,-Y-.02,1.0,1.18,.014,10)
# wainscot with stiles, rail, skirting
def wains(a,b,side):
    n=max(1,round((b-a)/.62))
    def bx(m,u0,u1,z0,z1,d,bv=.006):
        if side=='L':box(m,-X,-X+d,u0,u1,z0,z1,bv,grain=None)
        if side=='R':box(m,X-d,X,u0,u1,z0,z1,bv)
        if side=='F':box(m,u0,u1,-Y,-Y+d,z0,z1,bv)
        if side=='B':box(m,u0,u1,Y-d,Y,z0,z1,bv)
    bx('green',a,b,0,1.02,.018,0);bx('green',a,b,0,.16,.04);bx('green',a,b,.90,1.02,.035);bx('mahog',a,b,1.02,1.07,.07)
    for i in range(n+1):
        u=a+(b-a)*i/n;bx('green',max(a,u-.045),min(b,u+.045),.16,.90,.034,.005)
wains(-Y,Y,'L');wains(-Y,Y,'R')
for i,(a,b) in enumerate([(-X,WIN[0][0]-.08),(WIN[0][1]+.08,DOOR[0]-.11),(DOOR[1]+.11,WIN[1][0]-.08),(WIN[1][1]+.08,X)]):wains(a,b,'F')
wains(2.9,X,'B')
for y in(-3,-1,1,3):box('mahog',-X,X,y-.09,y+.09,H-.2,H,.012,grain=0)
for s in(-1,1):box('mahog',min(s*X,s*(X-.06)),max(s*X,s*(X-.06)),-Y,Y,H-.14,H-.0,.01)
# --- bar counter
bx0,bx1,by0,by1,bt=-4.2,2.4,2.15,2.85,1.08
box('mahog',bx0,bx1,by0+.12,by1-.05,.0,bt-.05,0,grain=0);box('mahog',bx0-.1,bx1+.1,by0-.02,by1+.02,bt-.055,bt,.016,seg=4,grain=0)
tube('mahog',[(bx0-.08,by0-.03,bt-.02),(bx1+.08,by0-.03,bt-.02)],.035,res=4)
box('mahog',bx0,bx1,by0+.09,by0+.13,0,.14,.008,grain=0);box('mahog',bx0,bx1,by0+.08,by0+.13,bt-.2,bt-.055,.012,grain=0)
n=9
for i in range(n+1):
    x=bx0+(bx1-bx0)*i/n;box('mahog',x-.05,x+.05,by0+.09,by0+.13,.14,bt-.2,.008,grain=2)
    if i<n:
        w=(bx1-bx0)/n;box('mahog',x+.12,x+w-.12,by0+.10,by0+.13,.22,bt-.28,.02,seg=3,grain=2)
tube('brass',[(bx0,by0-.10,.2),(bx1,by0-.10,.2)],.025,res=4)
for i in range(6):
    x=bx0+.4+(bx1-bx0-.8)*i/5;tube('brass',[(x,by0+.1,.2),(x,by0-.10,.2)],.012);lathe('brass',[(0,0),(.035,0),(.035,.05),(0,.05)],x,by0-.10,.175,14)
box('mahog',bx1,bx1+.62,by1-.62+.02,by1-.0,bt-.05,bt-.01,.01,grain=0)   # flap
# drip mats & taps
for x in(-2.9,.2):box('rubber',x-.35,x+.35,by0+.32,by0+.56,bt,bt+.012,.004)
box('steel',-1.55,-.55,by0+.36,by0+.6,bt,bt+.02,.004)
lathe('brass',[(0,0),(.07,0),(.075,.02),(.05,.04),(.045,.3),(.05,.32),(.05,.36),(0,.37)],-1.35,by0+.52,bt+.02,24);lathe('brass',[(0,0),(.07,0),(.075,.02),(.05,.04),(.045,.3),(.05,.32),(.05,.36),(0,.37)],-.75,by0+.52,bt+.02,24)
tube('brass',[(-1.5,by0+.52,bt+.40),(-.6,by0+.52,bt+.40)],.045,res=5)
for i,c in enumerate(['enamel','leather','white','iron']):
    x=-1.41+i*.24;tube('brass',[(x,by0+.52,bt+.40),(x,by0+.46,bt+.40),(x,by0+.42,bt+.38),(x,by0+.42,bt+.29)],.012)
    lathe(c,[(0,0),(.012,0),(.014,.05),(.024,.15),(.022,.19),(0,.20)],x,by0+.52,bt+.45,14);cyl('brass',x,by0+.52,bt+.44,bt+.46,.016,12)
# --- back bar
box('mahog',bx0,2.6,3.98,Y,0,.92,.01,grain=0);box('mahog',bx0-.03,2.63,3.93,Y,.92,.96,.01,grain=0)
for i in range(8):
    x=bx0+.08+i*.84;box('mahog',x,x+.76,3.955,3.985,.12,.84,.014,seg=3,grain=2);lathe('brass',[(0,0),(.013,0),(.016,.02),(0,.028)],x+.68,3.955,.5,12,rot=(PI/2,0,0))
quad('mirror',(bx0+2.6)/2,Y-.03,1.72,2.6-bx0,1.4,'-y')
SH=[1.32,1.72,2.12]
for z in SH:
    box('mahog',bx0+.05,2.55,4.22,Y-.02,z,z+.028,.005,grain=0);box('led',bx0+.1,2.5,Y-.06,Y-.05,z-.012,z-.004,0)
box('led',bx0+.1,2.5,Y-.06,Y-.05,2.50,2.51,0)
for x in(bx0,-1.95,.35,2.55):box('mahog',x-.05,x+.05,4.18,Y,.96,2.55,.012,grain=2)
box('mahog',bx0-.12,2.67,4.12,Y,2.55,2.75,.03,seg=4,grain=0)
quad('menu',4.75,Y-.07,1.95,1.45,.9,'-y')
for a in((4.0,5.5,1.47,1.51),(4.0,5.5,2.39,2.43)):box('mahog',a[0],a[1],Y-.09,Y,a[2],a[3])
for x in(4.0,5.46):box('mahog',x,x+.04,Y-.09,Y,1.47,2.43)
# --- pendants
def pendant(x,y,z,p=22,m='enamel',s=1):
    tube('iron',[(x,y,z+.16*s),(x,y,H)],.006)
    lathe(m,[(.02*s,.20*s),(.035*s,.17*s),(.05*s,.14*s),(.10*s,.12*s),(.17*s,.05*s),(.19*s,0),(.185*s,0),(.165*s,.045*s),(.095*s,.11*s),(.045*s,.13*s),(0,.13*s)],x,y,z,28)
    lathe('bulb',[(0,-.035),(.02,-.03),(.032,-.01),(.03,.015),(.015,.04),(.013,.06),(0,.06)],x,y,z+.03*s,14);cyl('brass',x,y,z+.09*s,z+.14*s,.016,12);light(x,y,z-.035,p,WARM,.035)
PEND=[(-3.4,2.45),(-1.75,2.45),(-.1,2.45),(1.55,2.45)]
for x,y in PEND:pendant(x,y,1.98,24)
GRP=B
# --- furniture
def stool(x,y,r=0):
    lathe('leather',[(0,.80),(.13,.80),(.165,.785),(.18,.76),(.175,.735),(0,.735)],x,y,0,24);lathe('brass',[(.181,.735),(.184,.745),(.184,.725),(.181,.715),(.16,.715)],x,y,0,24)
    for i in range(4):
        a=r+PI/4+i*PI/2;c,s=math.cos(a),math.sin(a);tube('iron',[(x+.11*c,y+.11*s,.72),(x+.20*c,y+.20*s,0)],.013)
    tube('brass',[(x+.178*math.cos(t*PI/12),y+.178*math.sin(t*PI/12),.24) for t in range(24)],.009,True)
STOOLS=[(-3.7,1.62),(-2.75,1.62),(.55,1.62),(1.5,1.62)]
for i,(x,y) in enumerate(STOOLS):stool(x,y,i*.4)
def chair(x,y,a):
    k=len(B)
    box('leather',-.2,.2,-.2,.2,.42,.48,.022,seg=3);box('mahog',-.21,.21,-.21,.21,.385,.425,.008)
    for sx in(-1,1):
        box('mahog',sx*.18-.018,sx*.18+.018,.15,.186,0,.40,.005,grain=2);box('mahog',sx*.18-.018,sx*.18+.018,-.20,-.164,0,.92,.006,grain=2,rot=(.10,0,0))
    for z in(.84,.68):box('mahog',-.19,.19,-.245,-.222,z-.045,z+.045,.008,grain=0,rot=(.10,0,0))
    for y0 in(.168,-.18):box('mahog',-.17,.17,y0-.009,y0+.009,.19,.215,.004,grain=0)
    W=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    for o in B[k:]:o.matrix_world=W@o.matrix_world
def table(x,y,r=.42,h=.75):
    lathe('mahog',[(0,h),(r-.01,h),(r,h-.008),(r,h-.028),(r-.015,h-.036),(0,h-.036)],x,y,0,40);lathe('iron',[(0,0),(.25,0),(.25,.015),(.10,.045),(.04,.09),(.032,h-.12),(.05,h-.05),(.16,h-.036)],x,y,0,28)
# chair 'a' = yaw; chair front is +y local
def ring(x,y,angs,d):
    for a in angs:chair(x+d*math.cos(a),y+d*math.sin(a),a+PI/2)
T1=(3.9,.9);T2=(-4.6,-.6)
for t,an in((T1,(.2,2.3,4.4)),(T2,(0.9,3.3,5.3))):
    table(*t);ring(*t,an,.68);pendant(t[0],t[1],1.95,26,'iron')
HT=(.9,-2.35);table(*HT,.34,1.08);pendant(*HT,2.0,22,'iron')
# pool table
px,py=-2.7,-2.75
box('mahog',px-1.18,px+1.18,py-.66,py+.66,.58,.76,.02,grain=0);box('felt',px-1.05,px+1.05,py-.53,py+.53,.76,.795,.0)
for s in(-1,1):
    box('mahog',px-1.24,px+1.24,py+s*.66-.075,py+s*.66+.075,.775,.845,.018,seg=3,grain=0);box('mahog',px+s*1.18-.075,px+s*1.18+.075,py-.72,py+.72,.774,.844,.018,seg=3,grain=1)
    box('felt',px-1.05,px+1.05,py+s*.555-.03,py+s*.555+.03,.79,.835,.012);box('felt',px+s*1.075-.03,px+s*1.075+.03,py-.53,py+.53,.79,.834,.012)
    for sx in(-1,0,1):cyl('rubber',px+sx*1.09,py+s*.575,.80,.8465,.058,20)
    for sx in(-1,1):lathe('mahog',[(0,0),(.05,0),(.055,.05),(.035,.10),(.06,.30),(.075,.45),(.055,.5),(.08,.58),(0,.58)],px+sx*1.0,py+s*.5,0,20)
for z in(1.72,):
    box('enamel',px-.62,px+.62,py-.13,py+.13,z+.12,z+.16,.01)
    for sx in(-1,1):
        tube('brass',[(px+sx*.5,py,z+.16),(px+sx*.5,py,H)],.007)
    for sx in(-.42,0,.42):
        lathe('enamel',[(.03,.13),(.06,.11),(.15,.02),(.155,0),(.145,.02),(.05,.10),(0,.10)],px+sx,py,z,24);lathe('bulb',[(0,-.03),(.025,-.01),(.02,.03),(0,.05)],px+sx,py,z+.03,12);light(px+sx,py,z-.02,13,(1,.78,.52),.035)
tube('mahog',[(px-.8,py+.98,0.02),(px-.72,py+.76,.86)],.011) if 0 else None
# cue rack on the left wall
box('mahog',-X+.02,-X+.07,-3.4,-2.5,1.18,1.26);box('mahog',-X+.02,-X+.07,-3.4,-2.5,2.0,2.06)
for i in range(5):tube('cork',[(-X+.075,-3.25+i*.15,1.24),(-X+.065,-3.25+i*.15,2.62)],.009)
# dartboard on right wall, posters
lathe('rubber',[(0,0),(.235,0),(.235,.035),(0,.035)],X-.0,-.9,1.73,40,rot=(0,-PI/2,0));quad('dart',X-.037,-.9,1.73,.46,.46,'-x')
def pic(i,x,y,z,f,w=.5,h=.7):
    quad(f'poster{i}',x,y,z,w,h,f);t=.025
    if f in('+x','-x'):
        s=1 if f=='+x' else -1;a,b=sorted((x-s*.03,x+s*.012))
        for dz in(-1,1):box('iron',a,b,y-w/2-t,y+w/2+t,z+dz*(h/2+t/2)-t/2,z+dz*(h/2+t/2)+t/2,.003)
        for d in(-1,1):box('iron',a,b,y+d*(w/2+t/2)-t/2,y+d*(w/2+t/2)+t/2,z-h/2,z+h/2,.003)
    else:
        a,b=(y-.03,y+.012)
        for dz in(-1,1):box('iron',x-w/2-t,x+w/2+t,a,b,z+dz*(h/2+t/2)-t/2,z+dz*(h/2+t/2)+t/2,.003)
        for d in(-1,1):box('iron',x+d*(w/2+t/2)-t/2,x+d*(w/2+t/2)+t/2,a,b,z-h/2,z+h/2,.003)
pic(0,-X+.035,-1.4,1.85,'+x');pic(1,-X+.035,-.6,1.85,'+x');pic(2,X-.035,.6,1.85,'-x');pic(3,X-.035,1.35,1.85,'-x');pic(1,1.55,-Y+.035,1.8,'+y',.55,.78)
# jukebox, left wall
jx,jy=-X+.36,1.25
def arch(w,z1,n=14):return [(-w,0.0)]+[(w*math.cos(PI-PI*i/n),z1+w*.75*math.sin(PI*i/n)) for i in range(n+1)]+[(w,0.0)]
def juke(m,w,z1,x0,x1,z0=0):
    p=arch(w,z1);me=bpy.data.meshes.new('j');v=[(x0,jy+a,z0+b) for a,b in p]+[(x1,jy+a,z0+b) for a,b in p];k=len(p)
    me.from_pydata(v,[],[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=link(bpy.data.objects.new('j',me));bpy.context.view_layer.update();return finish(o,m,.012)
juke('mahog',.42,1.1,-X+.05,jx+.2)
for w,m in((.385,'juke'),(.335,'jukeb')):tube(m,[(jx+.215,jy+a,.08+b) for a,b in arch(w,1.02)],.02,res=4)
juke('iron',.29,.95,jx+.15,jx+.21,.12);box('juke',jx+.205,jx+.213,jy-.22,jy+.22,.78,.98,0)
for i in range(7):box('brass',jx+.205,jx+.225,jy-.24+i*.08-.008,jy-.24+i*.08+.008,.18,.68,.004)
box('steel',jx+.2,jx+.25,jy-.25,jy+.25,.70,.76,.012);light(jx+.55,jy,.9,3,(1,.4,.25),.2)
# neon
def neon(txt,x,y,z,size,face,m,r=.009):
    c=bpy.data.curves.new('n','FONT');c.body=txt;c.size=size;c.align_x='CENTER';c.fill_mode='NONE';c.bevel_depth=r;c.bevel_resolution=1;c.resolution_u=4;c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf',check_existing=True) if os.path.exists('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf') else c.font
    o=link(bpy.data.objects.new('n',c));o.location=(x,y,z);o.rotation_euler=(PI/2,0,{'-y':0,'+x':PI/2,'+y':PI,'-x':-PI/2}[face]);bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.transform(o.matrix_world);bpy.data.objects.remove(o);return finish(link(bpy.data.objects.new('n',me)),m,smooth=True)
neon('Last Round',X-.06,-3.0,2.25,.46,'-x','neonr');light(X-.5,-3.0,2.3,7,(1,.08,.06),.4)
neon('COLD BEER',-3.5,-Y+.02,2.72,.2,'+y','neonb',.007);light(-3.5,-Y+.4,2.8,3,(.15,.5,1),.3)
# imported props
def imp(f,W,dec={},maxtex=1024,skip=()):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'repos/glTF-Sample-Assets/Models/{f}/glTF-Binary/{f}.glb');new=[o for o in bpy.data.objects if o not in old];r=[]
    bpy.context.view_layer.update()
    for o in new:
        if o.type!='MESH' or o.name in skip:continue
        w=o.matrix_world.copy();me=o.data.copy();n=link(bpy.data.objects.new(o.name,me));n.matrix_world=W@w
        d=dec.get(o.name,dec.get('*',1))
        if d<1:
            x=n.modifiers.new('d','DECIMATE');x.ratio=d;bpy.context.view_layer.objects.active=n;bpy.ops.object.select_all(action='DESELECT');n.select_set(True);bpy.ops.object.modifier_apply(modifier='d')
        while len(n.data.uv_layers)>1:n.data.uv_layers.remove(n.data.uv_layers[-1])
        (n.data.uv_layers[0] if n.data.uv_layers else n.data.uv_layers.new(name='UVMap')).name='UVMap';n.name='P_'+f;r.append(n)
    for o in new:bpy.data.objects.remove(o)
    return r
P=[]
def place(rs,at,yaw,base=True):
    bpy.context.view_layer.update();z=min((o.matrix_world@v.co).z for o in rs for v in o.data.vertices) if base else 0
    W=Matrix.Translation((at[0],at[1],at[2]-z))@Matrix.Rotation(yaw,4,'Z')
    for o in rs:o.matrix_world=W@o.matrix_world
    P.extend(rs)
place(imp('CommercialRefrigerator',Matrix(),{'ChampagneBottles':.05},skip=()),(3.35,Y-.38,0),0)
place(imp('SheenWoodLeatherSofa',Matrix.Scale(.86,4),{'Frame':.35,'Fringe':.25,'Paisley':.6}),(5.35,-2.95,0),-PI/2)
light(3.35,Y-.62,1.3,2.5,(.75,.88,1),.2)
table(4.15,-2.95,.36,.48)
SCON=[(-X+.02,-2.1,2.25,PI/2),(-X+.02,.25,2.25,PI/2),(X-.02,.1,2.35,-PI/2),(X-.02,2.3,2.25,-PI/2)]
for x,y,z,a in SCON:
    rs=imp('AnisotropyBarnLamp',Matrix.Scale(1.25,4),{'Lamp Metal':.5});place(rs,(x,y,z),a,False)
    k=.22*(1 if x<0 else -1);light(x+k,y,z-.12,9,WARM,.03)
for m in bpy.data.materials:
    if m.name.startswith('Lamp Filament'):
        b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
print('props',[(o.name,[round(v,2) for v in o.dimensions],[round(v,2) for v in o.matrix_world.translation],len(o.data.polygons)) for o in P])
for i in bpy.data.images:
    if i.size[0]>1024 and not i.filepath.startswith(TX):i.scale(1024,int(1024*i.size[1]/i.size[0]))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND']
if bg:bg[0].inputs[0].default_value=(.02,.025,.04,1);bg[0].inputs[1].default_value=.0
def join(os_,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_:o.select_set(True)
    bpy.context.view_layer.objects.active=os_[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return o
a=join(A,'shell');b=join(B+P,'furn')
print('tris',[sum(len(p.vertices)-2 for p in o.data.polygons) for o in(a,b)])
json.dump(dict(stools=STOOLS,t1=T1,t2=T2,ht=HT,pool=(px,py),shelves=SH,pend=PEND),open('out/layout.json','w'))
for i in bpy.data.images:
    if not i.packed_file:
        try:i.pack()
        except Exception as e:print(e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/bar.blend'))
print('SAVED')
