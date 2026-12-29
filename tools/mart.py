# Your flat, shared with Kyle. Blender (x, y, z) is the game's (x, z, -y). x 24.4..33, y 29..37
S0=open('tools/scene.py').read()
def cut(a,b):i=S0.index(a);return S0[i:S0.index(b,i)]
exec(S0[:S0.index('# --- shell')]);exec(cut('def join(',"a=join(A"))

# The Night Owl grocery, on the other side of the bar. Blender (x, y, z) is the game's (x, z, -y): x -3..7.6, y 6..16, door on the street
M['lino']=mat('lino','lino',rough=.35,nrm=False);SC['lino']=1.6
for n,c,r in(('paint',(.50,.52,.46),.8),('ceil',(.60,.60,.57),.9),('trim',(.02,.10,.07),.45),('shelfw',(.52,.52,.49),.45),('black',(.012,.012,.014),.3),('crate',(.30,.17,.07),.8),('apple',(.36,.022,.015),.35),('orange',(.62,.20,.015),.55),('cabb',(.12,.24,.04),.7),('cardb',(.34,.21,.11),.9),('tag',(.75,.62,.12),.6)):M[n]=mat(n,col=c,rough=r)
M['prod']=mat('prod',rough=.4,single='prod');M['aisle']=mat('aisle',rough=.6,single='aisle')
M['tube']=mat('tube',emit=(.90,1,.94),es=9);M['scr']=mat('scr',emit=(.2,.8,.5),es=1.6)
def hq(m,x0,x1,y0,y1,z):return box(m,x0,x1,y0,y1,z-.002,z,0)
random.seed(21);X0,X1,Y0,Y1,H=-3.0,7.6,6.0,16.0,3.0;D0,D1=8.2,9.6;W0,W1=10.5,15.3;t=.06;L=(.90,1,.95)
hq('lino',X0,8.0,Y0,Y1,0);hq('ceil',X0,X1,Y0,Y1,H+.002)
box('paint',X0,X1,Y1,Y1+t,0,H,0);box('paint',X0,X1,Y0-t,Y0,0,H,0);box('paint',X0-t,X0,Y0,Y1,0,H,0)
for a,b,c,e in((Y0,D0,0,H),(D1,W0,0,H),(W1,Y1,0,H),(W0,W1,0,.5),(W0,W1,2.6,H),(D0,D1,2.4,H)):box('paint',X1,X1+t,a,b,c,e,0)
for y in(D0,D1):box('steel',X1-.03,8.04,y-.05,y+.05,0,2.45,.004)
box('steel',X1-.03,8.04,D0-.05,D1+.05,2.38,2.47,.004);box('steel',X1-.12,8.0,W0,W1,.48,.53,.005)
for i in range(4):y=W0+(W1-W0)*i/3;box('steel',7.84,7.92,y-.03,y+.03,.53,2.6,.003)
for a in((X0,X1,Y0,Y0+.02),(X0,X1,Y1-.02,Y1),(X0,X0+.02,Y0,Y1),(X1-.02,X1,Y0,D0-.05),(X1-.02,X1,D1+.05,Y1)):box('trim',*a,0,.13,.003)
box('rubber',5.6,7.4,8.25,9.55,.0,.012,.004)
# goods: one mesh, every face mapped into the label sheet
PV=[];PF=[];PU=[]
def cell(i,u,v):return((i%8+.02+.96*u)/8,1-(i//8+.02+.96*(1-v))/4)
def pbox(i,x,y,z,w,h,d,face):   # stands on z, its front at (x, y) looking along face
    r={'+y':(-1,0,0,1),'-y':(1,0,0,-1),'+x':(0,1,1,0),'-x':(0,-1,-1,0)}[face];rx,ry,fx,fy=r;q=len(PV)
    for dd in(0,-d):
        for u,v in((-.5,0),(.5,0),(.5,1),(-.5,1)):PV.append((x+rx*u*w+fx*dd,y+ry*u*w+fy*dd,z+v*h))
    for f,uv in(((0,1,2,3),((0,0),(1,0),(1,1),(0,1))),((1,5,6,2),((.02,.8),(.06,.8),(.06,.98),(.02,.98))),((4,0,3,7),((.02,.8),(.06,.8),(.06,.98),(.02,.98))),((3,2,6,7),((.02,.95),(.98,.95),(.98,.99),(.02,.99)))):PF.append(tuple(q+k for k in f));PU.extend(cell(i,*k) for k in uv)
def pcan(i,x,y,z,r,h,neck=0):
    n=8;q=len(PV);a0=random.uniform(0,6.28);R=[(r,0),(r,h)]+([(r*.38,h*1.28),(r*.36,h*1.45)] if neck else [])
    for rr,hh in R:
        for k in range(n):a=a0+k*2*PI/n;PV.append((x+rr*math.cos(a),y+rr*math.sin(a),z+hh))
    for s in range(len(R)-1):
        for k in range(n):
            m=(k+1)%n;PF.append((q+s*n+k,q+s*n+m,q+s*n+n+m,q+s*n+n+k));u0,u1=(k*2/n)%1,(k*2/n)%1+2/n
            PU.extend(cell(i,u,v) for u,v in(((u0,0),(u1,0),(u1,1),(u0,1)) if s==0 else((.03,.9),(.05,.9),(.05,.97),(.03,.97))))
    PF.append(tuple(q+(len(R)-1)*n+k for k in range(n)));PU.extend([cell(i,.04,.93)]*n)
def fruit(i,x,y,z,r):
    n=7;q=len(PV);a0=random.uniform(0,6.28)
    for rr,h in((r*.8,-r*.7),(r,0),(r*.62,r*.76),(.0,r*.66)):
        for k in range(n if rr else 1):a=a0+k*2*PI/n;PV.append((x+rr*math.cos(a),y+rr*math.sin(a),z+h))
    c=[cell(i,.04,.93)]*4
    for s in(0,1):
        for k in range(n):m=(k+1)%n;PF.append((q+s*n+k,q+s*n+m,q+s*n+n+m,q+s*n+n+k));PU.extend(c)
    for k in range(n):PF.append((q+2*n+k,q+2*n+(k+1)%n,q+3*n));PU.extend(c[:3])
def fill(x0,x1,y,z,face,kind):
    x=x0+.03
    while x<x1-.08:
        i=random.choice(range(0,8) if kind==0 else range(8,16) if kind==1 else range(16,24));n=random.randint(2,5)
        for _ in range(n):
            w=.17 if kind==0 else .078 if kind==1 else .13
            if x+w>x1-.02:break
            if random.random()<.93:
                s=-1 if face=='+y' else 1
                if kind==1:
                    pcan(i,x+w/2,y+s*.05,z,.036,.10);random.random()<.6 and pcan(i,x+w/2,y+s*.05,z+.101,.036,.10)
                else:pbox(i,x+w/2,y+s*random.uniform(0,.02),z,w-.008,random.uniform(.24,.27) if kind==0 else random.uniform(.19,.22),.20,face)
            x+=w
        x+=.012
for g,yc in enumerate((10.45,12.95)):
    a,b=-1.5,4.4;box('shelfw',a,b,yc-.02,yc+.02,.0,1.62,.0);box('trim',a,b,yc-.42,yc+.42,.0,.12,.004)
    for x in(a,b):box('shelfw',x-.02,x+.02,yc-.42,yc+.42,.0,1.64,.004)
    for k,z in enumerate((.14,.50,.86,1.22)):
        box('shelfw',a,b,yc-.42,yc+.42,z-.02,z,.0)
        for s,f in((-1,'-y'),(1,'+y')):
            box('tag',a,b,yc+s*.42-.004,yc+s*.42+.004,z-.03,z+.006,0);fill(a+.03,b-.03,yc+s*.39,z,f,(k+g+(s>0))%3)
    # the end nearest the door is empty: that is where the things for sale stand
    for z in(.42,.86,1.24):box('shelfw',b+.02,b+.44,yc-.42,yc+.42,z-.025,z,.004);box('tag',b+.436,b+.444,yc-.42,yc+.42,z-.03,z+.004,0)
    box('trim',b+.02,b+.46,yc-.42,yc+.42,0,.12,.004)
    box('trim',b-.4,b+.4,yc-.43,yc+.43,2.36,2.70,.006)
    for s,f in((-1,'-x'),(1,'+x')):
        q=quad('aisle',b+s*.402,yc,2.53,.80,.32,f);u=q.data.uv_layers.active.data
        for l in u:l.uv=(l.uv[0]*.5+g*.5,l.uv[1])
    for y in(yc-.3,yc+.3):tube('iron',[(b,y,2.7),(b,y,H)],.005)
# the cold wall
cx0,cx1=-2.4,5.4
box('black',cx0,cx1,Y1-.04,Y1,.0,2.25,0);box('trim',cx0-.05,cx1+.05,Y1-.78,Y1,2.1,2.38,.01);box('black',cx0-.05,cx1+.05,Y1-.76,Y1,.0,.14,.004)
for i in range(7):
    x=cx0+(cx1-cx0)*i/6;box('steel',x-.03,x+.03,Y1-.78,Y1-.72,.14,2.1,.004)
    if i in(0,6):box('shelfw',x-.03,x+.03,Y1-.74,Y1,.14,2.1,0)
    if i<6:box('steel',x+.10,x+.125,Y1-.83,Y1-.80,.85,1.35,.006);box('steel',x+.10,x+.125,Y1-.81,Y1-.76,.86,.88,0);box('steel',x+.10,x+.125,Y1-.81,Y1-.76,1.32,1.34,0);box('tube',x+.045,x+.06,Y1-.70,Y1-.69,.2,2.05,0);light(x+.65,Y1-.62,1.85,5,(.85,.95,1),.1)
for z in(.16,.62,1.08,1.54):
    box('shelfw',cx0,cx1,Y1-.68,Y1-.04,z-.015,z,0);x=cx0+.10
    while x<cx1-.1:
        i=random.choice(range(24,32));n=random.randint(4,8)
        for _ in range(n):
            if x>cx1-.1:break
            if random.random()<.92:
                if i in(24,25):pbox(i,x,Y1-.62,z,.078,.24,.08,'-y')
                else:
                    pcan(i,x,Y1-.58,z,.033,.17,1)
            x+=.088
        x+=.02
# fruit and vegetables against the far wall
for k,(m,y0) in enumerate((('apple',7.3),('orange',8.7),('cabb',10.1),('apple',11.5),('orange',12.9))):
    box('crate',X0+.05,X0+.85,y0,y0+1.25,.62,.66,.004);o1=box('crate',X0+.83,X0+.87,y0,y0+1.25,.62,.80,.004)
    for y in(y0,y0+1.23):box('crate',X0+.05,X0+.87,y,y+.03,.0,.80,.004)
    r=.042 if m!='cabb' else .085;nx=int(.74/(r*2));ny=int(1.17/(r*2))
    for i in range(nx):
        for j in range(ny):
            if random.random()<.94:fruit({'apple':0,'orange':2,'cabb':23}[m],X0+.09+r+i*r*2.02+random.uniform(-.004,.004),y0+.05+r+j*r*2.02,.66+r*.86+random.uniform(0,.035),r)
# the till
box('trim',3.2,6.0,7.25,7.95,.0,.90,.01);box('shelfw',3.15,6.05,7.2,8.0,.90,.94,.008);box('rubber',3.4,4.7,7.45,7.9,.94,.948,.002)
box('black',5.1,5.5,7.35,7.7,.94,1.05,.01);box('black',5.12,5.48,7.50,7.54,1.08,1.36,.01,rot=(.2,0,0));quad('scr',5.3,7.488,1.22,.30,.20,'-y')
for i in range(5):pbox(4+i%4,3.36+i*.0,7.97-.0,.94,.10,.16,.05,'+y') if i==0 else pbox(4+i%4,3.36+i*.11,7.97,.94,.10,.16,.05,'+y')
box('shelfw',2.2,6.6,Y0,Y0+.30,1.30,1.33,0);box('shelfw',2.2,6.6,Y0,Y0+.30,1.75,1.78,0)
fill(2.2,6.6,Y0+.28,1.33,'+y',2);fill(2.2,6.6,Y0+.28,1.78,'+y',0)
for x,y,w in((6.9,15.3,.5),(6.95,14.7,.42),(6.3,15.5,.4),(-.6,6.5,.55),(.1,6.45,.42)):box('cardb',x-w/2,x+w/2,y-w/2,y+w/2,.0,w*.8,.004,rot=(0,0,random.uniform(-.2,.2)))
box('cardb',6.72,7.10,15.12,15.50,.40,.72,.004)
quad('poster0',-1.6,Y0+.006,1.7,.62,.88,'+y')
for y in(7.6,9.2,11.7,14.2):
    box('shelfw',-1.9,6.4,y-.11,y+.11,H-.07,H,.004)
    for s in(-.05,.05):box('tube',-1.8,6.3,y+s-.013,y+s+.013,H-.095,H-.07,0)
    for x in(-.6,2.2,5.0):light(x,y,H-.17,19,L,.15)
o=join(A+B,'mart')
me=bpy.data.meshes.new('goods');me.from_pydata(PV,[],PF);l=me.uv_layers.new(name='UVMap')
for i,u in enumerate(PU):l.data[i].uv=u
go=link(bpy.data.objects.new('goods',me));me.materials.append(M['prod']);[setattr(p,'use_smooth',True) for p in me.polygons];me.set_sharp_from_angle(angle=.9);print('goods',len(PF),len(PU)==len(me.loops))
print('goods tris',sum(len(p.vertices)-2 for p in me.polygons))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.05,.07,.13,1);bg.inputs[1].default_value=.25
for i in bpy.data.images:
    n=1536 if i.name.startswith('prod') else 512;
    if i.size[0]>n:i.scale(n,int(n*i.size[1]/i.size[0]))
me=o.data
for l in list(me.uv_layers):
    if l.name!='UVMap':me.uv_layers.remove(l)
me.uv_layers.new(name='LM');me.uv_layers.active=me.uv_layers['LM'];bm=bmesh.new();bm.from_mesh(me);D=[]
for f in bm.faces:
    c=f.calc_center_median();n=f.normal
    if c.z<-.0015 or c.x>8.05 or c.y<Y0-.003 or c.y>Y1+.003 or (c.z>H-.004 and n.z>.5) or (c.z<.0005 and n.z<-.5) or c.x<X0-.003 or (c.x>X1+.05 and c.x<X1+.07 and n.x>.9):D.append(f)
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
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/mart.blend'))
bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
bpy.ops.export_scene.gltf(filepath='out/mart.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False);print('GLB',os.path.getsize('out/mart.glb'))
L=me.uv_layers['LM'].data;import statistics
R=[]
for p in me.polygons:
    l=list(p.loop_indices);
    if p.area<.05:continue
    for a,b in zip(l,l[1:]):
        d=(me.vertices[me.loops[a].vertex_index].co-me.vertices[me.loops[b].vertex_index].co).length
        if d>.1:R.append((L[a].uv-L[b].uv).length/d)
R.sort();print('uv per metre min/med/max',R[0],R[len(R)//2],R[-1],'cover',max(x.uv.x for x in L),max(x.uv.y for x in L))
