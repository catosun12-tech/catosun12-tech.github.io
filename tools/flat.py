# Your flat, shared with Kyle. Blender (x, y, z) is the game's (x, z, -y). x 24.4..33, y 29..37
S0=open('tools/scene.py').read()
def cut(a,b):i=S0.index(a);return S0[i:S0.index(b,i)]
exec(S0[:S0.index('# --- shell')]);exec(cut('def join(',"a=join(A"))
for n,s in(('conc',3.0),('marble',1.2),('carpet',2.0)):M[n]=mat(n,n);SC[n]=s
M['paint']=mat('paint',col=(.42,.40,.33),rough=.85);M['ceil']=mat('ceil',col=(.55,.53,.48),rough=.9);M['cab']=mat('cab',col=(.20,.26,.22),rough=.5);M['fab']=mat('fab',col=(.16,.10,.075),rough=.95);M['sheet']=mat('sheet',col=(.40,.42,.47),rough=.95);M['blanket']=mat('blanket',col=(.09,.12,.20),rough=.95);M['black']=mat('black',col=(.010,.010,.012),rough=.2);M['tv']=mat('tv',col=(.02,.03,.05),rough=.2,emit=(.25,.45,1),es=2.2);M['pizza']=mat('pizza',col=(.42,.28,.15),rough=.9);M['bag']=mat('bag',col=(.012,.012,.014),rough=.35);M['red']=mat('red',col=(.45,.03,.03),rough=.5)
def hq(m,x0,x1,y0,y1,z):return box(m,x0,x1,y0,y1,z-.002,z,0)
X0,X1,Y0,Y1,H=24.4,33.0,29.0,37.0,2.8;D0,D1=32.4,33.6;W0,W1=29.8,31.8;t=.06;L=(1,.74,.45)
hq('floor',24.0,X1,Y0,Y1,0);hq('ceil',X0,X1,Y0,Y1,H+.002)
box('paint',X0,X1,Y1,Y1+t,0,H,0);box('paint',X0,X1,Y0-t,Y0,0,H,0);box('brick',X1,X1+t,Y0,Y1,0,H,0)
for a,b,c,e in((Y0,W0,0,H),(W1,D0,0,H),(D1,Y1,0,H),(W0,W1,0,.9),(W0,W1,2.2,H),(D0,D1,2.2,H)):box('brick',X0-t,X0,a,b,c,e,0)
for y in(D0,D1):box('mahog',23.96,X0+.03,y-.05,y+.05,0,2.25,.005,grain=2)
box('mahog',23.96,X0+.03,D0-.05,D1+.05,2.18,2.27,.005,grain=1);box('mahog',24.0,X0+.14,W0-.05,W1+.05,.87,.92,.006,grain=1)
for y in(W0,(W0+W1)/2,W1):box('mahog',24.05,24.12,y-.03,y+.03,.92,2.2,.003,grain=2)
for a in((X0,X1,Y0,Y0+.02),(X0,X1,Y1-.02,Y1),(X1-.02,X1,Y0,Y1),(X0,X0+.02,Y0,D0-.05),(X0,X0+.02,D1+.05,Y1)):box('mahog',*a,0,.11,.003)
# the door, pushed open against the wall
box('mahog',24.45,25.55,33.66,33.71,.01,2.15,.006,grain=2);lathe('brass',[(0,0),(.028,.01),(.03,.04),(0,.055)],25.45,33.66,1.02,14,rot=(PI/2,0,0))
# kitchen on the back wall
box('cab',32.4,X1,32.5,35.5,.10,.88,.004);box('black',32.46,X1,32.5,35.5,0,.10,0);box('marble',32.34,X1,32.46,35.5,.88,.92,.005)
for i in range(5):
    y=32.52+i*.596;box('cab',32.375,32.40,y,y+.575,.13,.86,.006);tube('steel',[(32.36,y+.2,.80),(32.345,y+.2,.80),(32.345,y+.38,.80),(32.36,y+.38,.80)],.006)
for i in range(4):y=32.6+i*.62;box('cab',32.66,X1,y,y+.60,1.5,2.2,.006)
box('steel',32.42,32.92,33.1,33.75,.921,.926,.002);box('black',32.46,32.88,33.14,33.71,.9262,.9268,0);tube('steel',[(32.92,33.42,.92),(32.92,33.42,1.2),(32.80,33.42,1.24),(32.70,33.42,1.18)],.011)
box('white',32.36,X1,34.75,35.35,.12,.925,.006)
for x in(32.52,32.80):
    for y in(34.9,35.2):lathe('black',[(0,0),(.085,0),(.085,.008),(0,.008)],x,y,.926,22)
box('white',32.28,X1,35.6,36.35,.03,1.82,.03);box('steel',32.262,32.28,35.66,35.68,.7,1.0,.003);box('steel',32.262,32.28,35.66,35.68,1.2,1.5,.003);box('black',32.276,32.281,35.6,36.35,1.10,1.115,0)
# sofa towards a television on a crate
sx0,sx1=26.5,28.6
box('fab',sx0,sx1,33.9,34.8,.10,.40,.05,seg=3);box('fab',sx0,sx1,33.86,34.10,.30,.86,.07,seg=3)
for x in(sx0-.12,sx1-.10):box('fab',x,x+.22,33.88,34.82,.10,.62,.06,seg=3)
for i in range(3):x=sx0+.13+i*.62;box('fab',x,x+.60,34.12,34.82,.38,.50,.045,seg=3)
box('red',26.75,27.12,34.15,34.28,.50,.86,.05,rot=(-.25,.15,0),seg=3)
box('mahog',26.8,28.3,35.35,35.95,.36,.40,.006,grain=0)
for x in(26.87,28.23):
    for y in(35.42,35.88):box('mahog',x-.025,x+.025,y-.025,y+.025,0,.36,.003,grain=2)
box('mahog',26.8,28.35,36.5,36.95,.0,.42,.01,grain=0);box('black',26.85,28.3,36.72,36.77,.52,1.34,.006);quad('tv',27.575,36.717,.93,1.40,.77,'-y');box('black',27.4,27.75,36.65,36.85,.42,.53,.004)
light(27.57,36.4,.95,16,(.35,.55,1),.35)
# beds: yours with a frame, his mattress on the floor
box('mahog',30.85,X1-.02,29.12,30.75,.14,.34,.01,grain=0);box('mahog',X1-.07,X1-.01,29.08,30.79,0,1.05,.01,grain=1)
for x in(30.9,32.9):
    for y in(29.17,30.7):box('mahog',x-.03,x+.03,y-.03,y+.03,0,.15,0)
box('sheet',30.88,X1-.09,29.16,30.71,.34,.54,.05,seg=3);box('blanket',30.86,32.15,29.13,30.74,.50,.585,.035,seg=3)
for y in(29.32,30.02):box('sheet',32.28,32.78,y,y+.58,.53,.65,.055,seg=3)
box('mahog',32.5,X1-.03,30.9,31.35,0,.5,.006,grain=1);lathe('iron',[(0,0),(.07,0),(.07,.012),(.012,.02),(.012,.26),(0,.26)],32.74,31.12,.5,16);lathe('white',[(.13,0),(.075,.17),(.072,.17),(.127,0)],32.74,31.12,.72,22);lathe('bulb',[(0,0),(.028,.02),(.02,.07),(0,.08)],32.74,31.12,.74,10);light(32.6,31.12,.80,14,L,.06)
box('sheet',25.3,27.2,29.1,30.05,.0,.17,.045,seg=3);box('red',25.9,27.0,29.2,30.1,.15,.22,.03,rot=(0,0,.2),seg=3);box('sheet',25.36,25.74,29.3,29.85,.16,.27,.05,rot=(0,0,-.2),seg=3)
# Kyle's housekeeping
random.seed(9)
def can(x,y,z=0,lie=False):
    a=random.uniform(0,6.28);lathe(random.choice(['red','steel','enamel']),[(0,0),(.028,0),(.033,.008),(.033,.108),(.027,.12),(0,.118)],x,y,z+(.033 if lie else 0),14,rot=(PI/2,0,a) if lie else None)
for i in range(16):can(random.uniform(25.3,30.4),random.choice([random.uniform(30.2,30.6),random.uniform(34.9,35.2),random.uniform(36.1,36.4)]),0,random.random()<.7)
for x,y in((26.95,35.5),(27.05,35.62),(28.15,35.8),(28.02,35.47)):can(x,y,.40)
for i in range(4):box('pizza',30.05+random.uniform(-.02,.02),30.39,36.3+random.uniform(-.02,.02),36.65,.001+i*.042,.040+i*.042,.002,rot=(0,0,random.uniform(-.15,.15)))
box('pizza',27.4,27.74,35.46,35.80,.401,.436,.002,rot=(0,0,.3))
for x,y,r in((31.5,36.45,.24),(31.1,36.6,.2),(31.75,36.0,.17)):lathe('bag',[(0,0),(r*.8,.0),(r,r*.5),(r*.85,r*1.15),(r*.25,r*1.55),(r*.1,r*1.75),(r*.18,r*1.95),(0,r*1.9)],x,y,0,16)
for i in range(6):lathe('white',[(0,0),(.05,0),(.105,.012),(.10,.014),(0,.006)],32.68+random.uniform(-.02,.02),33.42+random.uniform(-.02,.02),.928+i*.013,20)
quad('poster1',29.6,Y1-.006,1.55,.62,.88,'-y');quad('poster3',25.6,Y1-.006,1.5,.62,.88,'-y');quad('poster2',28.6,Y0+.006,1.5,.62,.88,'+y')
# lights
for x,y in((28.0,32.3),(31.3,34.3)):
    tube('iron',[(x,y,H),(x,y,H-.42)],.005);lathe('white',[(.02,.18),(.10,.14),(.19,0),(.185,0),(.095,.13),(.02,.17)],x,y,H-.60,24);lathe('bulb',[(0,-.02),(.032,0),(.028,.05),(0,.07)],x,y,H-.57,12);light(x,y,H-.63,46,L,.07)
o=join(A+B,'flat')
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.05,.07,.13,1);bg.inputs[1].default_value=.25
for i in bpy.data.images:
    if i.size[0]>512:i.scale(512,int(512*i.size[1]/i.size[0]))
me=o.data
for l in list(me.uv_layers):
    if l.name!='UVMap':me.uv_layers.remove(l)
me.uv_layers.new(name='LM');me.uv_layers.active=me.uv_layers['LM'];bm=bmesh.new();bm.from_mesh(me);D=[]
for f in bm.faces:
    c=f.calc_center_median();n=f.normal
    if c.z<-.0015 or c.x>X1+.003 or c.y<Y0-.003 or c.y>Y1+.003 or (c.z>H-.004 and n.z>.5) or (c.z<.0005 and n.z<-.5) or (c.x<X0-.05 and n.x<-.9 and c.x>X0-.07):D.append(f)
bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();print('tris',sum(len(p.vertices)-2 for p in me.polygons))
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=[],dist=0);bm.faces.ensure_lookup_table();uvl=bm.loops.layers.uv['LM']
def dom(f):n=f.normal;a=max(range(3),key=lambda i:abs(n[i]));return a,n[a]>0
seen=set();I=[]
for f0 in bm.faces:   # islands: joined faces that look the same way, flattened along that axis at true scale
    if f0.index in seen:continue
    k=dom(f0);st=[f0];seen.add(f0.index);g=[]
    while st:
        f=st.pop();g.append(f)
        for e in f.edges:
            for q in e.link_faces:
                if q.index not in seen and dom(q)==k:seen.add(q.index);st.append(q)
    ax=[i for i in range(3) if i!=k[0]];P=[(l,l.vert.co[ax[0]],l.vert.co[ax[1]]) for f in g for l in f.loops];u0=min(p[1] for p in P);v0=min(p[2] for p in P);w=max(p[1] for p in P)-u0;h=max(p[2] for p in P)-v0
    if h>w:P=[(l,v,u) for l,u,v in P];u0,v0,w,h=v0,u0,h,w
    I.append((w,h,u0,v0,P))
I.sort(key=lambda i:-i[1]);PX=1024
def pack(s,put=False):
    x=y=2;rowh=0
    for w,h,u0,v0,P in I:
        W=math.ceil(w*s)+4;Hh=math.ceil(h*s)+4
        if x+W>PX-2:x=2;y+=rowh;rowh=0
        if W>PX-4 or y+Hh>PX-2:return False
        if put:
            for l,u,v in P:l[uvl].uv=((x+2+(u-u0)*s)/PX,(y+2+(v-v0)*s)/PX)
        x+=W;rowh=max(rowh,Hh)
    return True
lo,hi=5,200
for _ in range(30):
    m=(lo+hi)/2
    if pack(m):lo=m
    else:hi=m
pack(lo,True);print('islands',len(I),'texels per metre',round(lo,1));bm.to_mesh(me);bm.free();me.uv_layers['UVMap'].active_render=True
for i in bpy.data.images:
    if not i.packed_file:
        try:i.pack()
        except Exception as e:print(e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/flat.blend'))
bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
bpy.ops.export_scene.gltf(filepath='out/flat.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False);print('GLB',os.path.getsize('out/flat.glb'))
L=me.uv_layers['LM'].data;import statistics
R=[]
for p in me.polygons:
    l=list(p.loop_indices);
    if p.area<.05:continue
    for a,b in zip(l,l[1:]):
        d=(me.vertices[me.loops[a].vertex_index].co-me.vertices[me.loops[b].vertex_index].co).length
        if d>.1:R.append((L[a].uv-L[b].uv).length/d)
R.sort();print('uv per metre min/med/max',R[0],R[len(R)//2],R[-1],'cover',max(x.uv.x for x in L),max(x.uv.y for x in L))
