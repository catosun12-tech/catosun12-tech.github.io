S0=open('tools/scene.py').read();exec(S0[:S0.index('# --- shell')])
def cut(a,b):i=S0.index(a);return S0[i:S0.index(b,i)]
exec(cut('def join(',"a=join(A"))
M['gun']=mat('gun',col=(.045,.047,.052),rough=.30,metal=.9);M['steelb']=mat('steelb',col=(.50,.50,.50),rough=.24,metal=1);M['edge']=mat('edge',col=(.80,.80,.80),rough=.12,metal=1);M['poly']=mat('poly',col=(.014,.014,.015),rough=.65);M['tape']=mat('tape',col=(.05,.045,.04),rough=.9)
def plate(m,pts,t,bev=.0015): # outline in the YZ plane, thickness along X
    me=bpy.data.meshes.new('p');n=len(pts);me.from_pydata([(-t/2,y,z) for y,z in pts]+[(t/2,y,z) for y,z in pts],[],[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('p',me));bpy.context.view_layer.update();return finish(o,m,bev)
def done(n):
    o=join(A+B,n);A.clear();B.clear();return o
# bat: handle at the origin, up +Z
lathe('mahog',[(0,-.11),(.020,-.11),(.022,-.10),(.013,-.085),(.012,.06),(.014,.16),(.022,.36),(.031,.52),(.033,.66),(.030,.71),(.018,.732),(0,.737)],0,0,0,28);lathe('tape',[(.0128,-.085),(.0138,-.083),(.0138,.12),(.0128,.122)],0,0,0,20)
for i in range(7):lathe('iron',[(0,0),(.005,0),(.005,.003),(.0016,.004),(.0012,.030),(0,.033)],.031*math.cos(i*2.4),.031*math.sin(i*2.4),.50+i*.028,8,rot=(0,PI/2,i*2.4))
bat=done('bat')
plate('steelb',[(-.014,.055),(.018,.055),(.022,.20),(.036,.42),(.034,.50),(.012,.545),(-.012,.50),(-.016,.30)],.0032,.0008);plate('edge',[(.018,.055),(.024,.055),(.029,.20),(.043,.42),(.040,.505),(.012,.553),(.012,.545),(.034,.50),(.036,.42),(.022,.20)],.0014,.0)
plate('mahog',[(-.017,-.075),(.013,-.08),(.017,-.03),(.014,.02),(.018,.06),(-.015,.06),(-.014,.0),(-.018,-.03)],.022,.005)
for z in(-.045,.0,.042):lathe('brass',[(0,-.0122),(.004,-.0122),(.004,.0122),(0,.0122)],0,0,z,12,rot=(0,PI/2,0))
mac=done('machete')
# pistol: barrel along +Y, grip at the origin
box('gun',-.0125,.0125,-.035,.150,.050,.079,.004);box('poly',-.0115,.0115,-.028,.138,.032,.051,.003);plate('poly',[(-.030,.045),(.018,.045),(.006,-.052),(-.040,-.058)],.027,.006)
for i in range(6):box('poly',-.0132,.0132,-.029+i*.0055,-.0265+i*.0055,.054,.076,.0004)
tube('poly',[(.018,.036),(.022,.012),(.048,.008),(.062,.018),(.064,.036)] and [(0,.018,.036),(0,.022,.012),(0,.048,.008),(0,.062,.018),(0,.064,.036)],.0032);tube('gun',[(0,.036,.036),(0,.032,.024),(0,.037,.014)],.0028)
lathe('steelb',[(.0045,0),(.0068,0),(.0068,.006),(.0045,.006)],0,.147,.0655,16,rot=(-PI/2,0,0));lathe('poly',[(0,0),(.0045,0)],0,.1505,.0655,12,rot=(-PI/2,0,0));box('gun',-.002,.002,.138,.145,.079,.0835,.0005);box('gun',-.007,.007,-.031,-.024,.079,.084,.0008);box('steelb',.0123,.0129,.045,.080,.058,.072,.0004)
pis=done('pistol')
for s in(-1,1):
    x=s*.0125;tube('gun',[(x,.06,.052),(x,.42,.052)],.0122,res=4,prof=12);lathe('poly',[(0,0),(.0092,0)],x,.4215,.052,16,rot=(-PI/2,0,0))
box('gun',-.019,.019,-.012,.075,.022,.068,.006);box('gun',-.003,.003,.07,.41,.060,.0665,.001);lathe('brass',[(0,0),(.003,0),(.003,.004),(0,.005)],0,.405,.066,10);plate('mahog',[(.10,.044),(.265,.044),(.255,.020),(.115,.014)],.040,.008)
plate('mahog',[(-.005,.066),(-.005,.024),(-.030,-.016),(-.062,-.060),(-.095,-.052),(-.070,.005),(-.040,.048)],.030,.009);tube('gun',[(0,.055,.024),(0,.045,-.002),(0,.015,-.006),(0,-.004,.016)],.003);tube('gun',[(0,.030,.024),(0,.026,.010),(0,.031,.003)],.0026);box('gun',-.005,.005,-.018,.004,.066,.074,.002)
sho=done('shotgun')
print('tris',[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons),[round(v,3) for v in o.dimensions]) for o in(bat,mac,pis,sho)])
for i in bpy.data.images:
    if i.size[0]>512:i.scale(512,int(512*i.size[1]/i.size[0]))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath='game/data/weapons.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False);print('GLB',os.path.getsize('game/data/weapons.glb'))
