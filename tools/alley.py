# The alley outside the front door, its swinging door, and the hole for it in the bar's shell.
import re
S0=open('tools/scene.py').read()
def cut(a,b):i=S0.index(a);return S0[i:S0.index(b,i)]
exec(S0[:S0.index('# --- shell')])
H=5.6
exec(cut('def neon(',"neon('Last Round'"));exec(cut('def imp(','place(imp('));exec(cut('def join(',"a=join(A"))
M['asph']=mat('asph','asph');SC['asph']=2.4;M['glow']=mat('glow',rough=.25,single='glow',es=1.5);M['street']=mat('street',rough=1,single='window_c',es=2.2)
M['dump']=mat('dump',col=(.030,.085,.060),rough=.42,metal=.35);M['bag']=mat('bag',col=(.012,.012,.014),rough=.28);M['canvas']=mat('canvas',col=(.16,.030,.025),rough=.75);M['stone']=mat('stone',col=(.10,.095,.09),rough=.6);M['card']=mat('card',col=(.30,.20,.11),rough=.9)
F=-4.72;B0=-8.4;X0,X1=-5.0,4.6;WARM=(1,.62,.32)
box('asph',X0,8,B0,F,-.1,0,0);box('stone',-.6,.5,F-.32,-4.5,-.1,.006,.0)
# facade with the bar's windows and door
WIN=[(-4.6,-2.4),(2.6,4.8)];D0,D1=-.6,.5
xs=[X0,WIN[0][0],WIN[0][1],D0,D1,WIN[1][0],WIN[1][1],8]
for i in range(0,8,2):box('brick',xs[i],xs[i+1],F-.0,F+.02,0,H,0)
for a,b in WIN:
    box('brick',a,b,F,F+.02,0,.95,0);box('brick',a,b,F,F+.02,2.55,H,0);quad('glow',(a+b)/2,F+.09,1.75,b-a,1.6,'-y')
    box('stone',a-.08,b+.08,F-.07,F+.09,.86,.95,.01);box('stone',a-.1,b+.1,F-.03,F+.05,2.55,2.72,.01)
    for x in(a+.03,(a+b)/2,b-.03):box('mahog',x-.035,x+.035,F-.01,F+.085,.95,2.55)
    box('mahog',a,b,F-.01,F+.085,2.08,2.12)
box('brick',D0,D1,F,F+.02,2.25,H,0)
for x in(D0-.05,D1+.05):box('mahog',x-.055,x+.055,F-.04,F+.03,0,2.36)
box('mahog',D0-.12,D1+.12,F-.05,F+.03,2.25,2.38);box('stone',-6,8,F-.06,F+.02,3.55,3.75,.015)
# far wall, dead end
box('brick',X0,8,B0-.05,B0,0,H,0);box('brick',X0-.05,X0,B0,F,0,H,0);box('stone',X0,8,B0-.0,B0+.05,4.1,4.28,.012)
for x in(-3.9,2.2):
    box('iron',x-.55,x+.55,B0-.02,B0+.015,2.6,3.9,.0);box('stone',x-.65,x+.65,B0,B0+.09,2.5,2.6,.01)
    for i in range(7):tube('iron',[(x-.48+i*.16,B0+.07,2.6),(x-.48+i*.16,B0+.07,3.9)],.011)
# street end: iron gate, glow of the city behind it
quad('street',7.6,(F+B0)/2,2.6,F-B0,5.4,'-x')
for i in range(25):
    y=B0+.08+i*(F-B0-.16)/24;tube('iron',[(X1,y,.06),(X1,y,2.5)],.012);lathe('iron',[(.022,0),(.012,.05),(0,.11)],X1,y,2.5,8)
for z in(.16,1.3,2.38):box('iron',X1-.02,X1+.02,B0,F,z-.022,z+.022,.003)
for y in(B0+.05,(F+B0)/2,F-.05):box('iron',X1-.04,X1+.04,y-.04,y+.04,0,2.62,.005)
# Nico's spot: awning, crates
ax0,ax1=-2.45,.05
me=bpy.data.meshes.new('aw');me.from_pydata([(ax0,B0,2.95),(ax1,B0,2.95),(ax1,B0+1.35,2.58),(ax0,B0+1.35,2.58),(ax0,B0+1.35,2.42),(ax1,B0+1.35,2.42),(ax0,B0,2.93),(ax1,B0,2.93),(ax1,B0+1.34,2.56),(ax0,B0+1.34,2.56)],[],[(0,3,2,1),(3,4,5,2),(6,7,8,9),(0,6,9,3),(1,2,8,7)]);finish(link(bpy.data.objects.new('aw',me)),'canvas')
for x in(ax0+.03,ax1-.03):tube('iron',[(x,B0+1.33,2.56),(x,B0+.02,2.1)],.012);tube('iron',[(x,B0+1.33,2.56),(x,B0+.02,2.93)],.010)
def crate(x,y,z,w,d,h):
    box('mahog',x-w/2+.012,x+w/2-.012,y-d/2+.012,y+d/2-.012,z+.01,z+h-.004,0)
    n=3
    for i in range(n):
        a=z+i*h/n
        for s in(-1,1):
            box('mahog',x-w/2,x+w/2,y+s*(d/2-.006)-.009,y+s*(d/2-.006)+.009,a+.006,a+h/n-.006,.003,grain=0);box('mahog',x+s*(w/2-.006)-.009,x+s*(w/2-.006)+.009,y-d/2,y+d/2,a+.006,a+h/n-.006,.003,grain=1)
    for sx in(-1,1):
        for sy in(-1,1):box('mahog',x+sx*(w/2-.03)-.035,x+sx*(w/2-.03)+.035,y+sy*(d/2+.006)-.008,y+sy*(d/2+.006)+.008,z,z+h,.003,grain=2)
    for i in range(4):box('mahog',x-w/2,x+w/2,y-d/2+i*d/4+.004,y-d/2+(i+1)*d/4-.004,z+h-.012,z+h,.003,grain=0)
crate(-.62,-7.86,0,.72,.52,.42);crate(-.62,-7.86,.42,.66,.48,.42);crate(-2.75,-8.05,0,.6,.5,.42)
box('card',-3.55,-3.1,-8.25,-7.9,0,.32,.004,rot=(0,0,.3));box('card',-2.95,-2.55,-8.2,-7.9,.42,.70,.004,rot=(0,0,-.2))
# Nico's other table: a door on two trestles, under the window
box('mahog',-4.4,-2.6,-5.42,-4.92,.745,.78,.004,grain=0);box('canvas',-4.36,-2.64,-5.39,-4.95,.78,.785,.002)
for x in(-4.15,-2.85):
    for y in(-5.34,-5.0):tube('mahog',[(x-.12,y,0),(x,y,.745)],.018);tube('mahog',[(x+.12,y,0),(x,y,.745)],.018)
    tube('mahog',[(x-.07,-5.34,.3),(x-.07,-5.0,.3)],.012)
# dumpster
dx0,dx1,dy0,dy1=1.35,3.25,-8.32,-7.42
box('dump',dx0,dx1,dy0,dy1,.16,1.12,.02);box('dump',dx0-.04,dx1+.04,dy0-.02,dy1+.05,1.08,1.17,.012)
for i in range(6):box('dump',dx0+.12+i*.32,dx0+.18+i*.32,dy1-.01,dy1+.04,.2,1.08,.008)
for i,(a,r) in enumerate([(dx0,-.05),(dx0+.96,-.30)]):box('bag',a,a+.93,dy0+.02,dy1+.06,1.19+i*.12,1.23+i*.12,.012,rot=(r,0,0))
for x in(dx0+.2,dx1-.2):
    for y in(dy0+.15,dy1-.12):lathe('rubber',[(0,-.03),(.075,-.03),(.08,0),(.075,.03),(0,.03)],x,y,.08,16,rot=(0,PI/2,0))
def bag(x,y,z,s):
    o=lathe('bag',[(0,0),(.2*s,.01),(.29*s,.10*s),(.30*s,.22*s),(.22*s,.38*s),(.09*s,.47*s),(.045*s,.50*s),(.09*s,.57*s),(0,.55*s)],x,y,z,26)
    for v in o.data.vertices:
        k=1+.09*math.sin(v.co.z*31/s+7*math.atan2(v.co.y,v.co.x))+random.uniform(-.035,.035);v.co.x*=k;v.co.y*=k
for b in((1.0,-7.95,0,1),(.72,-8.12,0,.8),(3.62,-8.0,0,1.05),(-4.5,-8.0,0,1.1),(-4.6,-7.4,0,.9),(-4.1,-8.12,0,.8)):bag(*b)
# pipes, drain, vent, wires, posters
for x,r in((-3.0+.0,.05),(3.95,.055)):
    y=B0+.09;tube('iron',[(x,y,.12),(x,y,H)],r,res=3)
    for z in(.9,2.2,3.5,4.8):box('iron',x-.08,x+.08,B0,y+.05,z,z+.04,.004)
tube('iron',[(-1.35,F-.07,.1),(-1.35,F-.07,H)],.045,res=3)
box('steel',1.1,1.75,F-.32,F,2.75,3.25,.02);lathe('iron',[(0,0),(.2,0),(.2,.012),(0,.012)],1.42,F-.322,3.0,28,rot=(PI/2,0,0))
for i in range(5):tube('steel',[(1.42+(.04+.036*i)*math.cos(t*PI/12),F-.34,3.0+(.04+.036*i)*math.sin(t*PI/12)) for t in range(24)],.0035,True,1)
tube('rubber',[(-5,F-.2,4.6),(-2,-6,4.25),(1.6,-7.2,4.3),(5,B0+.1,4.8)],.012);lathe('iron',[(0,.004),(.24,.004),(.25,0)],2.2,-6.3,0,60)
def bill(i,x,y,z,f,r):
    o=quad(f'poster{i}',x,y,z,.5,.7,f);o.rotation_euler.y+=r;bpy.context.view_layer.update()
bill(1,-3.55,B0+.012,1.6,'+y',.03);bill(1,.55,B0+.012,1.62,'+y',-.04);bill(3,1.05,B0+.013,1.95,'+y',.02);bill(1,1.35,F-.012,1.6,'-y',.02)
neon('Last Round',-.05,F-.10,2.78,.50,'-y','neonr');light(-.05,F-.5,2.85,10,(1,.08,.05),.35)
# lamps
for x,y,a,p in((-1.2,B0+.02,PI,75),(1.75,F-.02,0,48),(-3.6,F-.02,0,60)):
    z=2.42 if y<-6 else 2.95
    rs=imp('AnisotropyBarnLamp',Matrix.Scale(1.35,4),{'Lamp Metal':.5});W=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')
    for o in rs:o.matrix_world=W@o.matrix_world
    B.extend(rs);light(x,y+(.46 if y<-6 else -.46),z-.24,p,WARM,.04)
light(6.4,(F+B0)/2,2.6,85,(1,.60,.28),.7);light(-2.6,-6.4,5.4,26,(.35,.5,1),1.2)
light(1.1,-6.2,5.2,30,(.4,.55,1),1.2)
print('lamp',[(o.name,[round(c,2) for c in (o.matrix_world@Vector(o.bound_box[0]))]) for o in B][:6])
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.05,.07,.13,1);bg.inputs[1].default_value=.35
for i in bpy.data.images:
    if i.size[0]>1024:i.scale(1024,int(1024*i.size[1]/i.size[0]))
al=join(A+B,'alley');A.clear();B.clear()
# the door, origin on its hinge, closed in the wall at y=-4.585
hx,hy=-.575,-4.585
def dbox(*k,**q):return box(*k,**q)
dbox('mahog',hx,.475,hy-.022,hy+.022,.012,2.24,.006,grain=2)
for s,m in((1,'window'),(-1,'glow')):
    y=hy+s*.022
    for a,b,c,d in((hx+.1,.375,.18,.92),):
        for u in((a,b,c,c+.05),(a,b,d-.05,d),(a,a+.05,c,d),(b-.05,b,c,d)):box('mahog',u[0],u[1],min(y,y+s*.014),max(y,y+s*.014),u[2],u[3],.005)
    quad(m,-.05,y+s*.004,1.55,.66,.95,'+y' if s>0 else '-y')
    for u in((-.42,.32,1.03,1.08),(-.42,.32,2.02,2.07),(-.42,-.37,1.03,2.07),(.27,.32,1.03,2.07)):box('mahog',u[0],u[1],min(y,y+s*.016),max(y,y+s*.016),u[2],u[3],.004)
    tube('brass',[(.415,y+s*.002,.98),(.415,y+s*.045,1.0),(.415,y+s*.045,1.2),(.415,y+s*.002,1.22)],.010,res=3)
dr=join(A+B,'door');A.clear();B.clear()
for v in dr.data.vertices:v.co-=Vector((hx,hy,0))
dr.location=(hx,hy,0)
print('tris',[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons)) for o in(al,dr)])
# lightmap UVs
me=al.data;
for l in list(me.uv_layers):
    if l.name!='UVMap':me.uv_layers.remove(l)
me.uv_layers.new(name='LM');me.uv_layers.active=me.uv_layers['LM']
bm=bmesh.new();bm.from_mesh(me);D=[]
for f in bm.faces:
    c=f.calc_center_median()
    if c.z<-.005 or c.y<B0-.004 or c.x<X0-.004 or c.z>H-.001 or c.x>7.7 or(c.y>F+.001 and f.normal.y>.9):D.append(f)
bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();print('culled',len(D))
bpy.ops.object.select_all(action='DESELECT');al.select_set(True);bpy.context.view_layer.objects.active=al
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',margin_method='FRACTION',margin=.0012,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
me.uv_layers['UVMap'].active_render=True
for i in bpy.data.images:
    if not i.packed_file:
        try:i.pack()
        except Exception as e:print(e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/alley_lm.blend'))
for o in(al,dr):o.select_set(True)
bpy.ops.export_scene.gltf(filepath='out/alley.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False)
print('GLB',os.path.getsize('out/alley.glb'))
# cut the painted-on door out of the bar, everything else keeps its light map
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/bar_lm.blend'));o=bpy.data.objects['shell'];me=o.data;bm=bmesh.new();bm.from_mesh(me);D=[]
for f in bm.faces:
    c=f.calc_center_median();n=me.materials[f.material_index].name
    if -.59<c.x<.49 and c.z<2.255 and -4.66<c.y<-4.46 and((n=='mahog' and c.y<-4.549) or n in('window','brass')):D.append(f)
bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();print('door faces out of shell',len(D))
bpy.ops.object.select_all(action='DESELECT')
for n in('shell','furn'):bpy.data.objects[n].select_set(True)
bpy.ops.export_scene.gltf(filepath='out/bar.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False)
print('BAR',os.path.getsize('out/bar.glb'))
