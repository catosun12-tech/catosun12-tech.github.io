import sys,os;sys.path.insert(0,'tools')
exec(open('tools/kit.py').read())
import numpy as np
from PIL import Image
SCAN={'teddy':'Lovable_Huggable_Cuddly_Boutique_Teddy_Bear_Beige','dino1':'Dino_3','dino2':'Dino_4','dino3':'Dino_5','loafer':'Mens_Gold_Cup_ASV_Capetown_Penny_Loafer_in_Black_EjPnk3E8fCs','sneaker':'Mens_Striper_Sneaker_in_White_rnp8HUli59Y','boot':'MARTIN_WEDGE_LACE_BOOT','hat':'DPC_Handmade_Hat_Brown','sunhat':'DPC_tropical_Trends_Hat','hammer':'Cole_Hardware_Hammer_Black','torch':'HeavyDuty_Flashlight','tape':'Shurtape_Gaffers_Tape_Silver_2_x_60_yd','clock':'Crosley_Alarm_Clock_Vintage_Metal','toaster':'Black_Decker_Stainless_Steel_Toaster_4_Slice','mug':'Cole_Hardware_Mug_Classic_Blue','pot1':'Ecoforms_Planter_Pot_GP12AAvocado','pot2':'Cole_Hardware_Flower_Pot_1025','taxi':'CITY_TAXI_POLICE_CAR','firetruck':'FIRE_TRUCK','horse':'Breyer_Horse_Of_The_Year_2015','lion':'Schleich_Lion_Action_Figure','pan':'Calphalon_Kitchen_Essentials_12_Cast_Iron_Fry_Pan_Black','bagel':'BAGEL_WITH_CHEESE','train':'SORTING_TRAIN','basket':'Smith_Hawken_Woven_BasketTray_Organizer_with_3_Compartments_95_x_9_x_13'}
D='src/mujoco_scanned_objects/models/';N=6;CS=341;AT=Image.new('RGB',(2048,2048),(120,110,100));OUT=[]
for i,(k,f) in enumerate(SCAN.items()):
    im=Image.open(f'{D}{f}/texture.png').convert('RGB').resize((CS,CS),Image.LANCZOS);AT.paste(im,(i%N*CS,i//N*CS))
AT.save('out/tex/scan.jpg',quality=94);M['scan']=mat('scan',rough=.55,single='scan')
def base(o,name):
    P=[v.co for v in o.data.vertices];cx=(min(p.x for p in P)+max(p.x for p in P))/2;cy=(min(p.y for p in P)+max(p.y for p in P))/2;z=min(p.z for p in P)
    for v in o.data.vertices:v.co-=Vector((cx,cy,z))
    o.name=o.data.name=name;d=o.dimensions;bpy.context.view_layer.update();o.data.calc_loop_triangles();print(name,[round(x,3) for x in o.dimensions],len(o.data.loop_triangles));OUT.append(o)
for i,(k,f) in enumerate(SCAN.items()):
    b=set(bpy.data.objects);bpy.ops.wm.obj_import(filepath=os.path.abspath(f'{D}{f}/model.obj'),forward_axis='Y',up_axis='Z');o=[x for x in bpy.data.objects if x not in b][0];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bm.to_mesh(o.data);bm.free();n=len(o.data.polygons);want=1100 if k in('teddy','boot','horse','toaster','train') else 750
    x=o.modifiers.new('d','DECIMATE');x.ratio=min(1,want/n);bpy.ops.object.modifier_apply(modifier='d')
    for p in o.data.polygons:p.use_smooth=True
    l=o.data.uv_layers.active;l.name='UVMap';c,r=i%N,i//N
    for q in l.data:u,v=min(.995,max(.005,q.uv.x)),min(.995,max(.005,q.uv.y));q.uv=((c+u)*CS/2048,1-(r+1-v)*CS/2048)
    o.data.materials.clear();o.data.materials.append(M['scan'])
    if k=='teddy':o.data.transform(Matrix.Rotation(PI/2,4,'X'))
    base(o,k)
R=random.uniform;blk=K(.012,.012,.014,'gloss');gold=K(.85,.55,.16,'metal');silv=K(.75,.75,.77,'metal');wht=K(.75,.74,.70);red=K(.42,.02,.015);wd=K(.30,.14,.05,'gloss')
def phone():box(blk,-.036,.036,-.004,.004,0,.15,.004);box(K(.05,.12,.3,'glow'),-.032,.032,-.0046,-.004,.008,.142,0)
def laptop():box(silv,-.16,.16,-.11,.11,0,.014,.004);box(silv,-.16,.16,.10,.112,.014,.22,.004,rot=(-.2,0,0));box(K(.08,.2,.35,'glow'),-.15,.15,.0955,.1,.03,.21,0,rot=(-.2,0,0));box(blk,-.14,.14,-.02,.08,.0142,.0155,0)
def camera():box(blk,-.065,.065,-.03,.03,0,.08,.008);box(blk,-.02,.02,-.025,.025,.08,.098,.005);lathe(blk,[(0,0),(.032,0),(.034,.05),(.026,.052),(.024,.03),(0,.03)],0,-.03,.04,18,rot=(PI/2,0,0));lathe(K(.05,.02,.10,'gloss'),[(0,.03),(.024,.031)],0,-.031,.04,18,rot=(PI/2,0,0));cyl(silv,.045,0,.08,.09,.009,10)
def headph():
    tube(blk,[(.075*math.cos(a),0,.09+.085*math.sin(a)) for a in [PI*i/12 for i in range(13)]],.007)
    for s in(-1,1):lathe(blk,[(0,-.018),(.036,-.018),(.04,0),(.032,.016),(0,.016)],s*.075,0,.06,16,rot=(0,PI/2,0))
def radio():box(K(.35,.06,.03,'gloss'),-.15,.15,-.045,.045,0,.17,.012);box(silv,-.14,-.02,-.0475,-.044,.02,.14,.002);[cyl(blk,x,0,.17,.178,.012,10) for x in(-.1,.1)];box(K(.9,.5,.15,'glow'),.01,.14,-.047,-.044,.10,.14,0);tube(silv,[(.12,.03,.17),(.16,.03,.34)],.0025);tube(blk,[(-.13,0,.17),(-.13,0,.20),(.13,0,.20),(.13,0,.17)],.006)
def console():box(blk,-.14,.14,-.1,.1,0,.05,.008);box(K(.1,.9,.3,'glow'),-.10,-.06,-.1012,-.1,.02,.026,0);box(K(.05,.05,.06),-.07,.05,-.18,-.12,0,.03,.012);[ball(blk,x,-.15,.034,.012,8) for x in(-.045,.025)]
def watch():torus(silv,0,0,.034,.031,.004,20,6,rot=(PI/2,0,0));lathe(gold,[(0,0),(.019,0),(.02,.008),(.017,.01),(0,.01)],0,-.036,.034,18,rot=(PI/2,0,0));lathe(wht,[(0,.0105),(.016,.0105)],0,-.036,.034,18,rot=(PI/2,0,0))
def ring():torus(gold,0,0,.011,.0095,.0016,18,6,rot=(PI/2,0,0));lathe(K(.7,.85,1,'gloss'),[(0,0),(.005,.005),(.0035,.0075),(0,.0075)],0,0,.021,8)
def necklace():
    tube(gold,[(.07*math.cos(a),.055*math.sin(a)-.01*0,.003) for a in [2*PI*i/28 for i in range(28)]],.0022,cyc=True);lathe(K(.02,.3,.12,'gloss'),[(0,0),(.011,.003),(.008,.010),(0,.010)],0,-.058,.002,8)
def goldbar():
    me=bpy.data.meshes.new('g');a,b,h=.055,.028,.034;me.from_pydata([(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0),(-a*.85,-b*.65,h),(a*.85,-b*.65,h),(a*.85,b*.65,h),(-a*.85,b*.65,h)],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);finish(link(bpy.data.objects.new('g',me)),gold,.003)
def cash():box(K(.18,.30,.14,'matte'),-.078,.078,-.033,.033,0,.022,.002);box(K(.8,.78,.6),-.014,.014,-.0338,.0338,-.0004,.0226,0)
def guitar():
    for y,r,z in((0,.19,.19),(0,.145,.44)):lathe(wd,[(0,-.045),(r,-.045),(r+.004,0),(r,.045),(0,.045)],0,0,z,28,rot=(PI/2,0,0))
    box(wd,-.115,.115,-.045,.045,.26,.42,.02);lathe(blk,[(0,.046),(.045,.0465)],0,0,.36,20,rot=(PI/2,0,0));box(K(.10,.045,.02),-.025,.025,-.062,-.04,.44,.92,.004);box(wd,-.034,.034,-.06,-.04,.90,1.04,.006);box(blk,-.06,.06,-.056,-.045,.17,.185,.003)
    for i in range(6):x=-.018+i*.0072;tube(silv,[(x,-.064,.178),(x,-.066,.93)],.0008,prof=3,res=0)
def record():box(K(.45,.10,.06),-.157,.157,-.002,.002,0,.314,0);lathe(K(.9,.6,.15),[(0,.0026),(.09,.0026)],0,0,.157,24,rot=(PI/2,0,0));lathe(K(.05,.10,.2),[(0,.003),(.05,.003)],0,0,.157,24,rot=(PI/2,0,0))
def book(c):
    def f():box(K(*c),-.075,.075,-.016,.016,0,.22,.002);box(wht,-.07,.0765,-.0125,.0125,.004,.216,0);box(gold,-.045,.045,-.0166,-.016,.15,.156,0);box(gold,-.05,.05,-.0166,-.016,.17,.18,0)
    return f
def flower(x,y,z,c,r):
    for i in range(6):a=i*PI/3;ball(c,x+r*.62*math.cos(a),y+r*.62*math.sin(a),z,r*.52,6,.55)
    ball(K(.7,.42,.05),x,y,z+r*.2,r*.4,6)
def bouquet():
    lathe(K(.55,.42,.30,'matte'),[(.022,0),(.03,.08),(.085,.24),(.082,.24),(.02,.02)],0,0,0,12,crease=20)
    for i in range(9):
        a=i*2.4;r=.02+.055*math.sqrt(i/9);flower(r*math.cos(a),r*math.sin(a),.29-r*.5,[K(.55,.03,.08),K(.75,.55,.60),K(.70,.30,.05),K(.5,.08,.3)][i%4],.034);tube(K(.05,.16,.04),[(0,0,.05),(r*math.cos(a),r*math.sin(a),.28-r*.5)],.0025,prof=3)
def burger():bn=K(.52,.24,.07);lathe(bn,[(0,0),(.052,0),(.057,.012),(.05,.022),(0,.022)],0,0,0,18);lathe(K(.10,.30,.05),[(0,.022),(.062,.022),(.06,.028),(0,.028)],0,0,0,13);lathe(K(.13,.05,.025),[(0,.028),(.056,.028),(.057,.042),(0,.042)],0,0,0,16);box(K(.85,.45,.05),-.045,.045,-.045,.045,.042,.046,0);lathe(bn,[(0,.046),(.056,.046),(.057,.060),(.043,.082),(.02,.092),(0,.094)],0,0,0,18)
def donut(c):
    def f():
        torus(K(.50,.25,.08),0,0,.017,.030,.016,18,8)
        a=[(.030+.0172*math.cos(t),.0175+.0172*math.sin(t)) for t in [PI*i/7 for i in range(8)]];lathe(c,a,0,0,0,18,crease=80)
        for i in range(12):t=i*2.4;box([wht,red,K(.8,.6,.1)][i%3],-.004+.03*math.cos(t),.004+.03*math.cos(t),-.0012+.03*math.sin(t),.0012+.03*math.sin(t),.0335,.0355,0,rot=(0,0,t*3))
    return f
def croiss():
    for i in range(7):t=(i-3)/3;lathe(K(.50,.22,.05),[(0,-.013),(.024*(1-.55*t*t),-.008),(.026*(1-.55*t*t),.006),(0,.014)],.062*t,.022*t*t,.024*(1-.4*t*t),10,rot=(0,PI/2,-t*.7))
def bread():lathe(K(.42,.19,.055),[(0,-.24),(.022,-.225),(.036,-.16),(.038,.16),(.022,.225),(0,.24)],0,0,.034,12,rot=(0,PI/2,0));[box(K(.75,.55,.30),x-.004,x+.004,-.022,.022,.066,.0715,0,rot=(0,0,.5)) for x in(-.15,-.09,-.03,.03,.09,.15)]
def pizza():
    me=bpy.data.meshes.new('p');n=7;V=[(0,-.12,.004),(0,-.12,.012)]
    for z in(.0,.012):V+=[(.20*math.sin(t),-.12+.20*math.cos(t),z) for t in [-.38+.76*i/n for i in range(n+1)]]
    F=[(1,)+tuple(2+n+1+i for i in range(n,-1,-1)),(0,)+tuple(2+i for i in range(n+1)),(0,2+n,2+n+1+n,1),(0,1,2+n+1,2)];me.from_pydata(V,[],F);finish(link(bpy.data.objects.new('p',me)),K(.80,.42,.08));tube(K(.50,.24,.07),[(.20*math.sin(t),-.12+.20*math.cos(t),.012) for t in [-.38+.76*i/n for i in range(n+1)]],.013)
    for x,y in((0,-.03),(-.03,.03),(.035,.02),(0,.055)):cyl(K(.38,.03,.015),x,y,.012,.0155,.014,10)
def pie():lathe(silv,[(0,0),(.085,0),(.11,.03),(.105,.03),(.08,.004),(0,.004)],0,0,0,20);lathe(K(.55,.27,.08),[(0,.045),(.05,.044),(.095,.035),(.112,.030),(.10,.022)],0,0,0,20);[box(K(.30,.06,.05),-.005,.005,-.04,.04,.0445,.047,0,rot=(0,0,a)) for a in(.3,1.35,2.4)]
def hotdog():lathe(K(.55,.28,.09),[(0,-.08),(.024,-.07),(.028,0),(.024,.07),(0,.08)],0,0,.024,12,rot=(0,PI/2,0));lathe(K(.42,.09,.035),[(0,-.095),(.013,-.085),(.014,.085),(0,.095)],0,0,.044,10,rot=(0,PI/2,0));tube(K(.85,.55,.04),[(-.07+.014*i,.007*(-1)**i,.059) for i in range(11)],.003)
def firstaid():box(K(.75,.74,.72),-.12,.12,-.045,.045,0,.17,.012);box(red,-.012,.012,-.0465,-.044,.045,.125,0);box(red,-.04,.04,-.0465,-.044,.073,.097,0);tube(red,[(-.035,0,.17),(-.035,0,.19),(.035,0,.19),(.035,0,.17)],.006)
def pills():lathe(K(.65,.26,.04,'gloss'),[(0,0),(.022,0),(.023,.055),(.017,.06),(0,.06)],0,0,0,16);cyl(wht,0,0,.06,.076,.019,16);lathe(wht,[(.0234,.012),(.0236,.048)],0,0,0,16)
def picks():
    box(K(.08,.05,.03,'matte'),-.04,.04,-.006,.006,0,.09,.004)
    for i in range(5):x=-.028+i*.014;box(silv,x-.002,x+.002,-.009,-.006,.03,.135-.008*(i%3),0);box(silv,x-.002,x+.007,-.009,-.006,.128-.008*(i%3),.135-.008*(i%3),0)
def spray(c):
    def f():lathe(c,[(0,0),(.032,0),(.0325,.15),(.027,.165),(0,.165)],0,0,0,18);cyl(wht,0,0,.165,.19,.013,12);lathe(silv,[(.0327,.0),(.033,.008)],0,0,0,18)
    return f
def mask(c,eye,kind):
    def f():
        R=9;S=12;V=[];F=[]
        for i in range(R+1):
            for j in range(S+1):
                u=-1.15+2.3*j/S;v=-1.05+2.1*i/R;x=.088*math.sin(u)*math.cos(v*.85);z=.115*math.sin(v)/math.sin(1.05)*1.0;y=-.085*math.cos(u)*math.cos(v*.75);y-=.028*math.exp(-(u/.16)**2-((v+.12)/.28)**2);V.append((x,y,z+.12))
        for i in range(R):
            for j in range(S):
                cx=(V[i*(S+1)+j][0]+V[i*(S+1)+j+1][0])/2;cz=(V[i*(S+1)+j][2]+V[(i+1)*(S+1)+j][2])/2-.12
                if abs(abs(cx)-.032)<.013 and abs(cz-.024)<.016:continue
                F.append((i*(S+1)+j,i*(S+1)+j+1,(i+1)*(S+1)+j+1,(i+1)*(S+1)+j))
        me=bpy.data.meshes.new('m');me.from_pydata(V,[],F+[tuple(reversed(q)) for q in F]);finish(link(bpy.data.objects.new('m',me)),c,smooth=True)
        if kind=='clown':ball(K(.6,.02,.02,'gloss'),0,-.122,.115,.02,10);tube(K(.5,.02,.03),[(-.036,-.082,.075),(-.018,-.094,.062),(.018,-.094,.062),(.036,-.082,.075)],.006);[ball(K(.05,.2,.7),s*.085,-.03,.19,.035,8) for s in(-1,1)]
        if kind=='hockey':[lathe(K(.02,.02,.02),[(0,0),(.004,0)],s*x,-.087-.0*x,z,8,rot=(PI/2,0,0)) for s in(-1,1) for x,z in((.02,.19),(.045,.17),(.03,.07))];box(red,-.006,.006,-.092,-.084,.17,.215,0)
        if kind=='cat':[lathe(c,[(0,.055),(.024,0),(0,-.004)],s*.055,-.02,.215,6) for s in(-1,1)];[tube(wht,[(s*.02,-.1,.10),(s*.075,-.085,.10+k)],.0012,prof=3) for s in(-1,1) for k in(-.01,.006,.02)]
    return f
def firework():lathe(K(.55,.03,.03),[(0,0),(.026,0),(.026,.20),(0,.20)],0,0,0,14);lathe(K(.85,.60,.10),[(0,.27),(.029,.20),(0,.199)],0,0,0,14);[lathe(K(.85,.7,.2),[(.0265,z),(.0265,z+.02)],0,0,0,14) for z in(.03,.09,.15)];tube(wd,[(0,.028,-.0),(0,.028,.30)],.003,prof=3);tube(wht,[(0,0,.0),(.008,-.01,-.03)],.0015,prof=3)
def cap():lathe(K(.05,.10,.32,'matte'),[(.092,0),(.095,.03),(.08,.08),(.045,.108),(0,.115)],0,0,0,18,crease=80);lathe(K(.05,.10,.32,'matte'),[(.05,.004),(.10,.0),(.10,.006),(.05,.010)],0,-.058,0,16)
def shades():
    for s in(-1,1):lathe(blk,[(0,-.002),(.026,-.002),(.026,.002),(0,.002)],s*.033,-.055,.026,14,rot=(PI/2,0,0));tube(blk,[(s*.058,-.055,.032),(s*.066,.05,.032),(s*.064,.075,.018)],.002,prof=3)
    tube(blk,[(-.01,-.055,.032),(.01,-.055,.032)],.002,prof=3)
def perfume():box(K(.75,.45,.5,'gloss'),-.028,.028,-.012,.012,0,.07,.006);cyl(gold,0,0,.07,.095,.011,12)
def wallet():box(K(.10,.045,.02),-.055,.055,-.008,.008,0,.09,.004);box(K(.2,.32,.15),-.045,.045,-.003,.003,.088,.096,0)
def dumb():tube(silv,[(-.06,0,.055),(.06,0,.055)],.014);[lathe(blk,[(0,-.035),(.05,-.035),(.055,-.02),(.055,.02),(.05,.035),(0,.035)],s*.095,0,.055,6,rot=(0,PI/2,0),smooth=False) for s in(-1,1)]
def ballp():ball(K(.62,.20,.05,'matte'),0,0,.12,.12,20);torus(blk,0,0,.12,.1195,.0014,24,4);torus(blk,0,0,.12,.1195,.0014,24,4,rot=(PI/2,0,0))
def trophy():box(K(.03,.02,.02,'gloss'),-.05,.05,-.05,.05,0,.05,.004);lathe(gold,[(0,.05),(.03,.05),(.012,.08),(.012,.12),(.05,.16),(.062,.25),(.056,.25),(.045,.17),(0,.14)],0,0,0,20);[tube(gold,[(s*.055,0,.24),(s*.09,0,.23),(s*.085,0,.19),(s*.045,0,.17)],.005) for s in(-1,1)]
def painting():box(gold,-.24,.24,-.02,.02,0,.36,.008);box(K(.06,.10,.16),-.20,.20,-.0215,-.019,.04,.32,0);box(K(.45,.25,.08),-.20,.20,-.0222,-.0215,.04,.13,0);lathe(K(.85,.75,.45),[(0,.0225),(.035,.0225)],.09,0,.25,16,rot=(PI/2,0,0));box(K(.02,.05,.03),-.17,-.07,-.0226,-.022,.10,.24,0)
def vase():lathe(K(.08,.20,.42,'gloss'),[(0,0),(.045,0),(.08,.09),(.075,.16),(.03,.23),(.04,.27),(.034,.27),(.024,.23),(0,.2)],0,0,0,20)
def drill():box(K(.75,.42,.02),-.02,.02,-.05,.10,.10,.165,.01);box(blk,-.016,.016,.02,.06,.0,.11,.008);box(blk,-.025,.025,-.01,.09,-.02,.02,.006);lathe(blk,[(0,0),(.018,0),(.012,.04),(0,.04)],0,-.05,.133,12,rot=(PI/2,0,0));tube(silv,[(0,-.09,.133),(0,-.17,.133)],.004)
def jacket(c,z=.62):
    def f():
        w,d=.21,.075;box(c,-w,w,-d,d,.0,.62,.05,seg=3);[box(c,s*.27-.05,s*.27+.05,-.05,.05,.03,.60,.035,rot=(0,s*-.12,0),seg=3) for s in(-1,1)];box(K(.02,.02,.02),-.006,.006,-d-.003,-d+.01,.02,.56,0);tube(silv,[(-.17,0,.60),(0,0,.67),(.17,0,.60)],.004,prof=3);tube(silv,[(0,0,.67),(0,0,.72),(.02,0,.735)],.003,prof=3)
    return f
for n,f in dict(phone=phone,laptop=laptop,camera=camera,headph=headph,radio=radio,console=console,watch=watch,ring=ring,necklace=necklace,goldbar=goldbar,cash=cash,guitar=guitar,record=record,book1=book((.30,.04,.03)),book2=book((.03,.10,.22)),book3=book((.04,.16,.08)),bouquet=bouquet,burger=burger,donut1=donut(K(.75,.25,.35,'gloss')),donut2=donut(K(.09,.035,.015,'gloss')),croiss=croiss,bread=bread,pizza=pizza,pie=pie,hotdog=hotdog,firstaid=firstaid,pills=pills,picks=picks,spray1=spray(K(.6,.03,.03,'gloss')),spray2=spray(K(.05,.35,.6,'gloss')),mask1=mask(K(.80,.78,.74),0,'clown'),mask2=mask(K(.72,.70,.62),0,'hockey'),mask3=mask(K(.06,.05,.06),0,'cat'),firework=firework,cap=cap,shades=shades,perfume=perfume,wallet=wallet,dumb=dumb,ball=ballp,trophy=trophy,painting=painting,vase=vase,drill=drill,jacket1=jacket(K(.03,.028,.03)),jacket2=jacket(K(.10,.14,.24,'matte')),jacket3=jacket(K(.34,.05,.04,'matte')),jacket4=jacket(K(.42,.34,.20,'matte'))).items():
    o=join(coll(f),n);collapse(o);base(o,n)
for l in OUT:
    for u in list(l.data.uv_layers):
        if u.name!='UVMap':l.data.uv_layers.remove(u)
for i in bpy.data.images:
    if i.users and not i.packed_file:i.pack()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/goods2.blend'))
bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in OUT]
bpy.ops.export_scene.gltf(filepath='out/goods2.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=84,export_animations=False,export_vertex_color='MATERIAL',export_yup=True);print('GLB',os.path.getsize('out/goods2.glb'),len(OUT))
