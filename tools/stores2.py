# ---- the shops. shell(id, floor, wall, trim, sign colour, ...) then furniture; live() marks things you can pick up
lt=PI/2;rt=-PI/2
def st_pawn():
    shell('pawn','floor',(.30,.33,.22),(.10,.06,.03),(1,.75,.15),front=(.10,.12,.03));keep(-.6,8.1);counter(-3,1.6,6.6,7.2,1.05);till(1.1,6.95,1.05);btn('sell',-.6,6.75,1.2,.45)
    for x in(-2.9,-1.6,-.3,1.5):box(silv,x-.012,x+.012,6.64,6.66,1.05,2.1,0)
    box(silv,-2.92,1.52,6.63,6.67,2.08,2.12,.003)
    P=wallshelf('L',1.0,6.2,(.35,.85,1.35,1.85),.42);fill('L',P,['radio','clock','toaster','vase','camera'],1.3,6.1,.35,.52);fill('L',P,['clock','vase','radio','trophy','headph'],1.3,6.1,.85,.55);fill('L',P,['painting','radio','toaster'],1.4,6.0,1.85,.75)
    for i,(n,z) in enumerate((('camera',1.35),('trophy',1.35),('radio',1.35),('clock',1.35),('vase',1.35),('headph',1.35))):x,y,r=P(1.5+i*.75);live(n,x,y,z,r)
    P=wallshelf('B',-3.6,3.6,(1.2,1.7),.35);fill('B',P,['trophy','vase','clock','radio','camera','painting'],-3.3,3.4,1.2,.48);fill('B',P,['painting','trophy','laptop','toaster'],-3.2,3.2,1.7,.62)
    for i in range(4):item('guitar',3.86,3.2+i*.8,1.15,rt)
    table(-1.6,.6,2.4,3.4);[item(n,x,y,.86,R(0,6)) for n,x,y in(('toaster',-1.3,3.0),('pan',-.7,3.05),('mug',-.1,3.1))];live('laptop',-1.1,2.65,.86);live('watch',-.4,2.62,.86);live('guitar',.25,2.9,.86)
    case(1.9,3.4,6.5,7.1);[item(n,2.1+i*.3,6.8,.70,0,1.2) for i,n in enumerate(('watch','ring','necklace','watch'))];neonline([(-1.6,8.9,2.75),(1.6,8.9,2.75)],(1,.7,.1),8);tubes((2.2,5.6),c=(1,.90,.70),p=12);plant(-3.5,6.7,.9);pic(15,3.985,5.8,2.2,.8,.8,'-x')
def st_diner():
    shell('diner','check',(.55,.50,.40),(.40,.03,.02),(.35,1,.65),front=(.02,.16,.13));keep(-.5,7.6);counter(-3.2,1.6,6.0,6.6,1.02,K(.38,.025,.02,'gloss'),K(.62,.60,.55,'gloss'));till(1.2,6.35,1.02)
    for z in(.3,.5,.7):box(silv,-3.2,1.6,5.985,6.03,z,z+.03,.004)
    for i in range(5):stool(-2.7+i*.9,5.5)
    booth(-3.9,-2.7,1.0,K(.40,.02,.02,'gloss'));booth(-3.9,-2.7,3.2,K(.40,.02,.02,'gloss'))
    counter(-3.6,3.4,8.35,8.95,.95,K(.45,.45,.46,'metal'),silv,panels=False);box(silv,-2.8,-1.6,8.3,8.9,.95,1.3,.01);box(dark,-2.7,-1.7,8.28,8.31,1.0,1.25,0);[item('toaster',x,8.6,.95,0) for x in(-.9,)];[item('pan',x,8.55,.95,1) for x in(0,.5)]
    [item('mug',1.2+i*.17,8.5,.95,R(0,6),.8) for i in range(6)];pic(0,-.9,8.985,2.15,1.5,1.1,'-y',True);pic(0,.9,8.985,2.15,1.5,1.1,'-y',True);L(0,8.0,2.3,8,(1,.85,.7))
    for i,n in enumerate(('burger','burger','hotdog','pie','pie','coffee','coffee')):live(n,-2.4+i*.45,6.25,1.02)
    lathe(K(.75,.8,.85,'gloss'),[(.0,.0),(.17,0),(.17,.015),(0,.015)],-2.85,6.3,1.02,18);[item('donut1',-2.85+.05*k,6.28+.07*k,1.035+.0*k) for k in(-1,1)]
    neonline([(X0+.04,1,2.7),(X0+.04,5.4,2.7)],(1,.15,.12),7);neonline([(X0+.04,1,2.62),(X0+.04,5.4,2.62)],(.2,.8,1),5)
    for x,y in((-3.2,2),(-3.2,4.2),(-1.2,5.4),(.8,5.4)):pend(x,y,2.1,m=K(.40,.02,.02,'gloss'))
    tubes((2.6,),(0,2.4),(1,.90,.75),12);x,y=2.9,7.4;box(K(.30,.05,.03,'gloss'),3.35,3.95,3.6,4.5,0,1.35,.06);pic(9,3.34,4.05,.95,.5,.5,'-x',True);neonline([(3.33,3.66,.3),(3.33,3.66,1.2),(3.33,4.44,1.2),(3.33,4.44,.3)],(1,.4,.1),3);col(3.35,3.95,3.6,4.5,0,1.35,'jukebox');btn('juke',3.4,4.05,1.0,.35)
def st_bakery():
    shell('bakery','floor',(.62,.42,.34),(.45,.36,.28),(1,.55,.62),front=(.45,.20,.20));keep(-1,7.7);case(-3.2,.6,6.0,6.65,1.1,wht,(1,.82,.6));till(1.1,6.3,1.0);counter(.7,1.7,6.0,6.6,1.0,wht)
    for i in range(12):item(['donut1','donut2','croiss','bagel'][i//3%4],-2.95+i*.29,6.3,.80,R(0,6))
    P=wallshelf('B',-3.4,1.6,(.95,1.4,1.85),.42);
    for z in(.95,1.4,1.85):fill('B',P,['bread','bread','croiss'],-3.0,1.4,z,.52,jit=.1)
    P=wallshelf('L',1.2,5.2,(.55,1.0,1.45),.45);fill('L',P,['basket'],1.6,5,.55,.8)
    for i,n in enumerate(('bread','bread','croiss','croiss','bagel')):x,y,r=P(1.5+i*.75);live(n,x,y,1.0,r)
    for i,n in enumerate(('donut1','donut1','donut2','donut2','pie')):x,y,r=P(1.5+i*.75);live(n,x,y,1.45,r)
    pic(2,2.9,8.985,2.1,1.2,1.2,'-y');table(-1.2,.4,2.6,3.6,.9);[item('basket',x,3.1,.9,.2) for x in(-.9,-.4,.1)];[item('bread',x+.04*k,3.1,1.0+.03*k,1.3+.2*k) for x in(-.9,-.4,.1) for k in(-1,0,1)]
    for x,y in((-2.4,5.7),(-1,5.7),(.4,5.7),(-.4,3.1),(-2.9,3.2),(2.4,3)):pend(x,y,2.2,m=K(.55,.45,.35))
    plant(3.55,6.2);pic(15,3.985,3.4,1.7,.8,.8,'-x')
def st_pizza():
    shell('pizza','tilew',(.52,.10,.05),(.03,.20,.07),(1,.35,.10),front=(.05,.17,.06),wains='tilew');keep(-.6,7.7);counter(-3,1.6,6.1,6.75,1.02,K(.03,.18,.06),K(.55,.53,.48,'gloss'));till(1.15,6.45,1.02);btn('job',-.2,6.3,1.2,.4)
    lathe('brick',[(0,0),(1.05,0),(1.05,1.0),(1.0,1.45),(.7,1.85),(.3,2.02),(0,2.05)],-2.6,8.45,0,24);box(blk,-3.0,-2.2,7.36,7.46,1.0,1.4,.03);box(K(1,.32,.05,'glow'),-2.9,-2.3,7.345,7.365,1.04,1.22,0);L(-2.6,7.2,1.2,12,(1,.40,.10),.2);col(-3.65,-1.55,7.4,9,0,2,'oven')
    pic(1,.4,8.985,2.1,1.6,1.25,'-y',True);L(.4,8.2,2.2,6,(1,.85,.7));counter(-1.2,3.4,8.35,8.95,.95,wht,silv,panels=False);[item('pan',-.8+i*.5,8.65,.95,0,1.0) for i in range(3)]
    for i in range(5):box(K(.62,.50,.36,'matte'),1.6,2.1,8.42,8.92,.95+i*.055,1.0+i*.055,.002)
    for i in range(6):live('pizza',-2.5+i*.42,6.4,1.02)
    for x in(-2.9,-.6):
        for y in(2.2,4.3):
            lathe(wood,[(0,.72),(.42,.72),(.42,.755),(0,.755)],x,y,0,22);cyl(blk,x,y,0,.72,.035,10);cyl(blk,x,y,0,.02,.24,18);col(x-.36,x+.36,y-.36,y+.36,.7,.755,'table');lathe(K(.6,.08,.05),[(0,0),(.03,0),(.03,.07),(0,.07)],x+.1,y,.755,10);pend(x,y,1.95,m=K(.05,.25,.08));[stool(x+.62*math.cos(a),y+.62*math.sin(a),wood,.46) for a in(.4,2.6,4.6)]
    tubes((5.6,),(-1.6,1.4),(1,.88,.7),12);neonline([(3.96,2,2.2),(3.96,3,2.7),(3.96,4,2.2),(3.96,2,2.2)],(1,.4,.05),6);pic(15,3.985,5.6,1.7,.8,.8,'-x')
def st_liquor():
    shell('liquor','lino',(.20,.05,.05),(.05,.03,.02),(1,.15,.25),front=(.16,.02,.03));keep(-1.4,8.0);counter(-3.2,.8,6.9,7.45,1.05);till(.3,7.2,1.05);box(silv,-3.2,.8,6.93,6.95,1.7,1.74,0)
    G_=[K(.03,.10,.03,'gloss'),K(.20,.06,.01,'gloss'),K(.45,.44,.40,'gloss'),K(.05,.02,.01,'gloss'),K(.30,.16,.02,'gloss')]
    def bot(P,a,z,b=.17):
        c=random.choice(G_);x,y,r=P(a,b);h=R(.24,.30);w=R(.034,.042);lathe(c,[(0,0),(w,0),(w,h*.62),(.013,h*.78),(.013,h),(0,h)],x,y,z,8);lathe(random.choice([wht,cream,red,gold]),[(w+.001,h*.18),(w+.001,h*.46)],x,y,z,8)
    for side,a0,a1 in(('L',1.0,6.6),('R',3.0,8.4)):
        P=wallshelf(side,a0,a1,(.25,.72,1.19,1.66),.36,dark)
        for z in(.25,.72,1.19,1.66):
            a=a0+.12
            while a<a1-.08:
                if R(0,1)>.07 and not(side=='L' and z==1.19 and a>3.4):bot(P,a,z)
                a+=.115
        if side=='L':
            for i,n in enumerate(('rye','bottle','bottle','tequila','bottle','rye','bottle')):x,y,r=P(3.7+i*.38);live(n,x,y,1.19,r)
    P=wallshelf('B',-3.5,1.4,(1.2,1.65),.3,dark);[bot(P,-3.35+i*.13,z,.15) for i in range(36) for z in(1.2,1.65)];box(K(1,.25,.2,'glow'),-3.5,1.4,8.95,8.96,2.1,2.13,0);L(-1,8.5,2.0,6,(1,.4,.3))
    for x in(-1.3,.5):table(x-.5,x+.5,2.4,3.6,.6,wood);[box(K(.55,.40,.24,'matte'),x-.4+.42*i,x-.02+.42*i,2.5+.5*j,2.94+.5*j,.6,.9,.003) for i in(0,1) for j in(0,1)]
    fridge(1.7,3.7);tubes((2,5),(-2,1),(1,.80,.62),13);live('energy',-1.3,2.45,.9)
def st_chemist():
    shell('chemist','tilew',(.58,.66,.62),(.04,.28,.18),(.2,1,.5),front=(.04,.28,.18));keep(-.6,8.0);counter(-3,1.6,6.8,7.35,1.02,wht,K(.10,.42,.30,'gloss'));till(1.1,7.1,1.02)
    P=wallshelf('B',-3.7,3.6,(.9,1.3,1.7,2.1),.32,wht);[boxes('B',P,range(16,24),-3.6,3.5,z,.12,.20,.1) for z in(.9,1.3,1.7,2.1)]
    P=wallshelf('L',1.0,6.2,(.35,.80,1.25,1.70),.38,wht);[boxes('L',P,range(0,24),1.05,6.1,z,.13,.22,.12) for z in(.35,1.70)];fill('L',P,'pills',1.2,3.4,.80,.09,jit=1);fill('L',P,'perfume',3.7,6.0,.80,.10)
    for i,n in enumerate(('firstaid','firstaid','pills','pills','pills','perfume','perfume')):x,y,r=P(1.5+i*.62);live(n,x,y,1.25,r)
    P=wallshelf('R',2.6,6.6,(.35,.80,1.25,1.70),.38,wht);[boxes('R',P,range(0,24),2.7,6.5,z,.13,.22,.12) for z in(.35,.80,1.25,1.70)]
    for y in(2.6,4.4):table(-1.7,.5,y,y+.7,.9,wht,silv);[item(['pills','perfume','firstaid'][i%3],-1.5+i*.22,y+.35,.9,R(-.2,.2)) for i in range(9)]
    pic(3,-1.7,.40,2.95,.6,.6,'+y');pic(3,3.985,7.6,2.2,1.0,1.0,'-x',True);neonline([(X1-.03,7.1,2.72),(X1-.03,8.1,2.72)],(.1,1,.4),4);tubes((1.8,4.4,6.4),p=13)
def st_hardware():
    shell('hardware','conc','peg',(.12,.10,.03),(1,.60,.10),front=(.22,.11,.01));keep(-.8,8.1);counter(-3,1.6,6.8,7.4,1.0,wood);till(1.1,7.1,1.0)
    for i in range(5):item(['hammer','hammer','torch','tape','drill'][i],3.86,2.6+i*.55,1.7 if i%2 else 1.2,rt)
    for i in range(16):y=2.4+i*.28;[tube(silv,[(3.95,y,z),(3.86,y,z)],.004,prof=3) for z in(1.1,1.6,2.1)];item(random.choice(['hammer','tape','torch','drill']),3.84,y,random.choice([1.15,1.65,2.1]),rt)
    P=wallshelf('L',1.0,6.3,(.30,.78,1.26,1.74),.42,silv);fill('L',P,['tape','drill','torch','pan'],1.2,6.2,.30,.32);fill('L',P,['spray1','spray2'],1.15,6.2,.78,.085,jit=0);fill('L',P,['tape','torch','hammer'],1.3,6.1,1.74,.30)
    for i,n in enumerate(('picks','picks','spray1','spray2','torch','hammer','drill','crowbar')):x,y,r=P(1.45+i*.62);live(n,x,y,1.26,r)
    table(-1.6,.6,2.5,3.5,.8);[box(K(.03,.03,.035),-1.5+i*.42,-1.15+i*.42,2.6,3.4,.8,.92,.006) for i in range(5)];[item(['tape','hammer','torch','drill'][i%4],-1.3+i*.5,4.9,.8,1) for i in range(4)];table(-1.6,.6,4.5,5.3,.8)
    P=wallshelf('B',-3.6,3.5,(1.3,1.8),.35,silv);fill('B',P,['drill','toaster','torch','tape'],-3.4,3.4,1.3,.33);fill('B',P,['pot1','pot2','pan'],-3.3,3.3,1.8,.42)
    for i in range(4):tube(K(.35,.17,.06),[(3.2+.13*i,8.75,0),(3.3+.1*i,8.9,1.5)],.014);tube(silv,[(3.2+.13*i,8.75,0),(3.18+.13*i,8.72,.25)],.06,prof=3)
    tubes((2,4.6,7.4),(-2,1.6),(1,.92,.78),16)
def st_volt():
    shell('volt','lino',(.06,.07,.11),(.03,.10,.22),(.2,.55,1),(.05,.05,.07),front=(.02,.04,.10));keep(-.6,8.0);counter(-3,1.6,6.8,7.35,1.0,dark,K(.5,.5,.52,'gloss'));till(1.1,7.1,1.0)
    for i in range(6):
        for j in range(3):y=1.6+i*.82;z=.62+j*.66;box(blk,-3.98,-3.90,y-.37,y+.37,z,z+.52,.006);pic([7,5,4,7,6,14][(i+j*2)%6],-3.895,y,z+.26,.70,.48,'+x',True)
    for y in(2,4,5.6):L(-3.3,y,1.4,5,(.45,.6,1),.3)
    col(-4,-3.88,1.2,6.1,.6,2.5,'screens')
    for y in(2.0,3.6,5.1):table(-1.9,.9,y,y+.7,.9,wht,silv,shelf=False)
    [item('laptop',-1.6+i*.6,2.35,.9) for i in range(4) if i!=1];[item('camera',-1.6+i*.42,3.95,.9) for i in range(6) if i%3];[item('console',-1.5+i*.75,5.45,.9) for i in range(3)]
    for n,x,y in(('laptop',-1.0,2.35),('phone',.3,2.35),('phone',.5,2.35),('phone',.7,2.35),('camera',-1.6,3.95),('camera',-.34,3.95),('headph',.3,3.95),('headph',.6,3.95),('console',.72,5.45),('radio',.72,3.0)):
        if n!='radio':live(n,x,y,.9)
    P=wallshelf('R',2.4,6.6,(.5,1.0,1.5,2.0),.36,dark);fill('R',P,['radio','headph','radio'],2.7,6.4,.5,.42);fill('R',P,['headph','camera'],2.7,6.4,1.0,.26);fill('R',P,['radio','console'],2.7,6.4,1.5,.42);fill('R',P,['headph'],2.7,6.4,2.0,.25);live('radio',3.4,2.2,1.0,rt) if 0 else None
    P=wallshelf('B',-3.4,3.4,(1.2,1.7),.36,dark);fill('B',P,['radio','camera','console','headph'],-3.2,3.2,1.2,.36);fill('B',P,['radio','laptop'],-3.1,3.2,1.7,.42)
    neonline([(-3.8,8.93,2.7),(3.8,8.93,2.7)],(.15,.4,1),14);neonline([(3.94,.6,2.9),(3.94,8.6,2.9)],(.15,.4,1),10);tubes((2.4,4.6),(-.5,),(.8,.9,1),14)
def st_halo():
    shell('halo','marble',(.10,.13,.17),(.30,.20,.08),(1,.85,.5),(.35,.33,.30),front=(.02,.025,.05),wains=K(.05,.06,.08));keep(-.5,7.9);case(-2.8,1.2,6.5,7.1,1.0,blk);till(1.65,6.85,1.0,);counter(1.3,2.0,6.5,7.1,1.0,blk)
    [item(['ring','watch','necklace'][i%3],-2.5+i*.36,6.8,.70,0,1.25) for i in range(10)]
    for y0,y1 in((1.4,3.0),(3.6,5.2)):case(-3.4,-2.8,y0,y1,1.0,blk);[item(['necklace','ring','watch'][i%3],-3.1,y0+.2+i*.3,.70,lt,1.25) for i in range(5)]
    case(-1.2,.6,2.2,3.0,1.0,blk);case(-1.2,.6,4.0,4.8,1.0,blk)
    for i,n in enumerate(('ring','necklace','watch','ring')):live(n,-.95+i*.42,2.6,.70)
    for i,n in enumerate(('watch','ring','necklace','watch')):live(n,-.95+i*.42,4.4,.70)
    s.j['cases']=[[-1.2,.6,-3.0,-2.2,1.0],[-1.2,.6,-4.8,-4.0,1.0]]
    for i in range(5):x=-3+i*1.4;box(gold,x-.32,x+.32,8.95,9,1.5,2.4,.01);box(K(.03,.012,.02,'matte'),x-.28,x+.28,8.93,8.96,1.54,2.36,0);item('necklace',x,8.9,1.95,0,1.6);L(x,8.5,2.6,2.6,(1,.82,.55))
    for x,y in((-.3,2.6),(-.3,4.4),(-3.1,2.2),(-3.1,4.4),(-2,6.7),(0,6.7)):pend(x,y,2.35,(1,.84,.6),13,gold)
    plant(3.5,5.2);plant(3.5,7.8);neonline([(-3.9,8.92,2.95),(3.9,8.92,2.95)],(1,.7,.35),9)
def st_bank():
    shell('bank','marble',(.50,.44,.32),(.25,.15,.06),(.95,.8,.45),(.6,.57,.5),front=(.14,.13,.12),wains='mahog');keep(-1.2,5.7);counter(-3.98,1.0,4.2,4.8,1.1,'mahog',K(.06,.04,.03,'gloss'));till(.4,4.55,1.1);btn('teller',-1.2,4.35,1.25,.4)
    for i in range(6):x=-3.9+i*.95;box(gold,x-.015,x+.015,4.45,4.48,1.1,2.3,.002)
    box(gold,-3.98,1.0,4.44,4.49,2.28,2.34,.004);s.j['glass'].append([-3.9,.85,1.12,2.26,-4.46,0]);col(-3.98,.9,4.44,4.49,1.1,2.3,'glass')
    box('mahog',1.0,1.08,4.2,4.8,0,1.1,.006);box('mahog',.98,1.10,4.72,6.9,0,2.6,.004);col(.96,1.12,4.72,6.9,0,2.6,'wall') # the clerk's side is closed off; the vault is down the corridor
    w=K(.30,.30,.31);box(w,-4,1.35,6.9,7.1,0,H,0);box(w,3.55,4,6.9,7.1,0,H,0);box(w,1.35,3.55,6.9,7.1,2.5,H,0);col(-4,1.35,6.9,7.1,0,H,'wall');col(3.55,4,6.9,7.1,0,H,'wall')
    for x in(1.35,3.55):box(silv,x-.08,x+.08,6.82,7.18,0,2.55,.02)
    box(silv,1.3,3.6,6.82,7.18,2.45,2.6,.02);s.j['vault']=[2.45,1.22,-7.0];btn('vault',2.45,6.75,1.2,.5)
    P=wallshelf('B',-3.4,3.8,(.5,1.0,1.5),.45,silv)
    for z in(.5,1.0,1.5):[item('goldbar',-3.1+i*.21,8.72+.0*i,z,lt) for i in range(33) if R(0,1)>.3 and not(z==1.0 and i>21)]
    for i in range(8):live('goldbar',1.8+i*.2,8.68,1.0,lt)
    table(-2.6,.4,7.6,8.2,.8,silv,silv);[item('cash',-2.4+i%9*.3,7.75+.2*(i//9),.8+.0*i,R(-.1,.1)) for i in range(18)];[live('cash',1.3+i*.24,8.68,1.5) for i in range(5)]
    for i in range(10):
        for j in range(5):box(silv,3.93,3.985,7.2+i*.17,7.35+i*.17,.3+j*.36,.63+j*.36,.004)
    L(0,8,3.0,30,(.8,.9,1));L(2.6,7.8,3.0,20,(.8,.9,1))
    pic(12,-3.985,2.4,1.9,1.3,1.3,'+x');pic(12,3.985,3.2,1.9,1.2,1.2,'-x');box(silv,-3.98,-3.5,5.9,6.5,0,1.5,.03);pic(7,-3.49,6.2,1.15,.34,.26,'+x',True)
    for x in(-2.2,.1):[cyl(gold,x,y,0,1,.03,10) for y in(2.4,3.4)];tube(K(.30,.02,.03),[(x,2.4,.95),(x,2.7,.8),(x,3.1,.8),(x,3.4,.95)],.02);col(x-.05,x+.05,2.4,3.4,.7,1,'rope')
    for x,y in((-2.6,2.6),(.2,2.6),(2.6,3.4),(-2.6,5.6),(-.2,5.6),(2.3,5.8)):pend(x,y,2.6,(1,.80,.5),16,gold)
    plant(3.5,1.9);plant(-3.5,1.2)
def st_thread():
    shell('thread','floor',(.46,.40,.34),(.12,.08,.05),(.9,.85,.8),front=(.05,.05,.05));keep(-.8,8.1);counter(-2.4,1.4,6.9,7.45,1.0,wht);till(1.0,7.2,1.0);btn('wear',3.3,7.9,1.3,.5)
    rack(-3.3,-1.2,2.4,['jacket1','jacket2','jacket1','jacket4']);rack(-3.3,-1.2,4.2,['jacket3','jacket4','jacket2']);rack(-.2,1.3,3.4,['jacket1','jacket3'])
    P=wallshelf('L',5.0,8.4,(.5,1.0,1.5),.4,wood);fill('L',P,['loafer','boot','sneaker'],5.2,8.2,.5,.25);fill('L',P,['boot','loafer'],5.2,8.2,1.0,.25);fill('L',P,['hat','sunhat','cap'],5.3,8.2,1.5,.5)
    P=wallshelf('R',2.3,6.4,(.6,1.05,1.5),.4,wood);fill('R',P,['sneaker','boot'],2.5,6.2,.6,.3)
    for i,n in enumerate(('hat','cap','shades','loafer','boot','cap','sunhat')):x,y,r=P(2.6+i*.58);live(n,x,y,1.05 if i<4 else 1.5,r)
    for i,n in enumerate(('jacket1','jacket3','jacket4')):live(n,-2.4+i*.8,5.55,.86)
    table(-2.8,.0,5.2,5.9,.86,wood)
    for i in range(6):[box(K(*random.choice([(.3,.3,.32),(.10,.14,.24),(.5,.45,.36),(.25,.05,.05)]),'matte'),-1.9+i*.36,-1.6+i*.36,8.70,8.95,z+.05*k,z+.045+.05*k,.01) for z in(1.3,1.75) for k in range(4)]
    wallshelf('B',-2,.6,(1.3,1.75),.32,wood);box(K(.10,.03,.04,'matte'),2.4,2.5,7.0,8.98,.2,2.2,.02);tube(gold,[(2.45,7.0,2.25),(2.45,9,2.25)],.015);col(2.4,2.5,7.0,9,0,2.2,'curtain')
    for x,y in((-2.2,3.3),(.5,3.4),(-1.4,5.5),(2.8,4.4),(-1,7.2),(3.2,8)):pend(x,y,2.5,(1,.86,.66),15)
def st_party():
    shell('party','carpet',(.22,.07,.26),(.45,.35,.06),(1,.3,.9),(.10,.05,.12),front=(.24,.04,.24));keep(-.8,8.0);counter(-3,1.4,6.8,7.35,1.0,K(.35,.10,.40,'gloss'),K(.55,.42,.08,'gloss'));till(1.0,7.1,1.0)
    for i in range(22):
        y=1.2+(i%11)*.48;z=1.05+(i//11)*.55;item(['mask1','mask2','mask3'][i%3],-3.88,y,z+.35,lt)
    P=wallshelf('L',1.0,6.4,(.45,.95),.40,dark);fill('L',P,['hat','cap','sunhat'],1.3,6.2,.45,.5)
    for i,n in enumerate(('mask1','mask2','mask3','mask1','mask2','shades','shades','hat')):x,y,r=P(1.4+i*.62);live(n,x,y,.95,r)
    rack(-1.8,.7,3.0,['jacket3','jacket1','jacket4','jacket2']);rack(-1.8,.7,4.8,['jacket4','jacket3'])
    for i in range(26):
        x,y=R(-3.4,3.4),R(1.5,8.2);c=random.choice([K(.6,.05,.08,'gloss'),K(.8,.5,.05,'gloss'),K(.05,.35,.6,'gloss'),K(.5,.08,.5,'gloss'),K(.1,.5,.15,'gloss')]);z=R(2.75,3.15);ball(c,x,y,z,.14,12,1.15);tube(wht,[(x,y,z-.15),(x+.03,y,z-.55)],.002,prof=3)
    P=wallshelf('R',2.6,8.2,(.5,1.0,1.5,2.0),.36,dark);fill('R',P,['firework','ball','teddy'],2.8,8,.5,.45);fill('R',P,['mask3','hat','mask1'],2.8,8,1.0,.36);fill('R',P,['cap','mask2'],2.8,8,1.5,.36);boxes('R',P,range(0,24),2.7,8.1,2.0)
    [item('mask1',-3+i*.55,8.9,1.7+.3*(i%2),0,1.3) for i in range(12)];tubes((2.2,5.4),c=(1,.75,.95),p=15);neonline([(-3.9,8.93,2.7),(3.9,8.93,2.7)],(1,.2,.8),10)
def st_sports():
    shell('sports','floor',(.40,.46,.40),(.03,.16,.08),(.4,1,.4),front=(.02,.14,.07));keep(-.8,8.0);counter(-3,1.4,6.8,7.35,1.0,wood);till(1.0,7.1,1.0)
    P=wallshelf('L',1.0,6.4,(.4,.9,1.4,1.9),.42,wood);fill('L',P,'ball',1.25,6.2,.4,.29,jit=3);fill('L',P,'sneaker',1.2,6.2,.9,.2);fill('L',P,'cap',1.3,6.2,1.9,.32)
    for i,n in enumerate(('sneaker','sneaker','cap','ball','ball','dumb','dumb')):x,y,r=P(1.5+i*.72);live(n,x,y,1.4,r)
    P=wallshelf('R',2.6,6.6,(.4,.9),.42,wood);fill('R',P,'dumb',2.8,6.4,.4,.33);fill('R',P,['ball','cap'],2.8,6.4,.9,.33)
    for i in range(10):lathe(wood if i%3 else K(.05,.05,.06,'gloss'),[(0,0),(.034,.01),(.034,.35),(.014,.62),(.013,.82),(.019,.83),(0,.84)],3.88,2.8+i*.4,1.42,10)
    table(-1.6,.6,2.4,3.4,.8);[item('trophy',-1.35+i*.4,3.1,.8) for i in range(5)];live('bat',-.9,2.65,.8,lt);live('bat',0,2.65,.8,lt);table(-1.6,.6,4.5,5.3,.8);[item(['sneaker','ball','dumb'][i%3],-1.3+i*.4,4.9,.8,R(0,3)) for i in range(5)]
    P=wallshelf('B',-3.5,3.4,(1.3,1.8),.36,wood);fill('B',P,['trophy','ball','cap'],-3.3,3.3,1.3,.36);fill('B',P,['trophy'],-3.3,3.3,1.8,.36);tubes((2,4.6,7.2),(-2,1.6),(1,.97,.9),16)
def st_toys():
    shell('toys','check',(.10,.32,.46),(.60,.40,.05),(1,.8,.2),front=(.50,.22,.02));keep(-.8,8.0);counter(-3,1.4,6.8,7.35,.95,K(.55,.10,.05,'gloss'),K(.62,.45,.05,'gloss'));till(1.0,7.1,.95)
    P=wallshelf('L',1.0,6.4,(.35,.85,1.35,1.85),.42,K(.60,.42,.06));fill('L',P,['dino1','dino2','lion','horse','dino3'],1.2,6.2,.35,.32);fill('L',P,['train','firetruck','taxi','train'],1.2,6.2,.85,.24);boxes('L',P,range(0,16),1.1,6.3,1.85,.24,.26,.2)
    for i,n in enumerate(('teddy','dino1','horse','train','dino3','lion','taxi')):x,y,r=P(1.5+i*.72);live(n,x,y,1.35,r)
    P=wallshelf('R',2.6,7.8,(.35,.85,1.35,1.85),.42,K(.60,.42,.06));boxes('R',P,range(0,24),2.7,7.7,.35,.26,.28,.2);fill('R',P,['firetruck','dino2','ball','lion'],2.8,7.6,.85,.3);fill('R',P,['horse','train','dino1'],2.8,7.6,1.35,.3);boxes('R',P,range(0,16),2.7,7.7,1.85,.24,.26,.2)
    for x in(-1.0,):lathe(K(.05,.30,.12,'gloss'),[(0,0),(1.0,0),(1.0,.55),(0,.55)],x+.2,3.2,0,28);col(-1.6,.0+.0,2.5,3.9,0,.55,'table')
    [tube(K(.30,.16,.06),[(-.8+r*math.cos(a),3.2+r*math.sin(a),.56) for a in [2*PI*i/32 for i in range(33)]],.008,prof=3) for r in(.62,.72)];[item('train',-.8+.67*math.cos(a),3.2+.67*math.sin(a),.56,a) for a in(.4,1.2,3.4)];item('teddy',-.8,3.2,.55,.3,1.3)
    table(-1.8,.6,4.8,5.6,.7,K(.60,.42,.06));[box(K(*random.choice([(.6,.05,.04),(.05,.25,.6),(.7,.5,.04),(.05,.42,.12)]),'gloss'),x-.05,x+.05,5.0,5.1,.7+.1*k,.8+.1*k,.008) for x in(-1.5,-1.3,-1.1,-.4,-.2) for k in range(random.randint(1,4))]
    tubes((2,4.6,7.2),(-2,1.6),(1,.95,.85),17)
def st_books():
    shell('books','floor',(.10,.15,.12),(.18,.09,.03),(1,.8,.45),(.35,.31,.25),front=(.03,.09,.06));keep(-.8,8.0);counter(-2.6,1.4,6.9,7.4,1.0,'mahog');till(1.0,7.15,1.0)
    for side,a0,a1 in(('L',1.0,8.4),('R',2.4,8.4),('B',-3.4,3.4)):
        P=wallshelf(side,a0,a1,(.10,1.02,),.32,wood);n=int((a1-a0)/.92)
        for i in range(n):
            a=a0+.46+(a1-a0-.92)*i/max(1,n-1)
            for z in(.55,1.47,2.22) if side!='B' else(1.47,2.22):x,y,r=P(a,.30);pic(8,x,y,z,.92,.88 if z<2 else .60,'+x' if side=='L' else '-x' if side=='R' else '-y')
        wallshelf(side,a0,a1,(1.93,2.12),.32,wood,base=1.9)
    for y in(2.4,4.4):
        table(-1.7,.7,y,y+.8,.8,wood);[item('book%d'%(1+(i+j)%3),-1.5+i*.27,y+.4,.80+.034*j,R(-.15,.15)) if 0 else box(K(*[(.30,.04,.03),(.03,.10,.22),(.04,.16,.08),(.40,.30,.12)][(i+j)%4]),-1.6+i*.27,-1.44+i*.27,y+.15,y+.37,.80+.03*j,.828+.03*j,.002) for i in range(9) for j in range(random.randint(1,5))]
        for i in range(4):live('book%d'%(i%3+1),-1.4+i*.55,y+.6,.8)
    bx(K(.20,.05,.03,'matte'),2.6,3.5,5.0,5.9,.12,.44,.06,'seat');box(K(.20,.05,.03,'matte'),2.6,3.5,5.75,6.0,.4,1.0,.06)
    for x,y in((-.5,2.8),(-.5,4.8),(-1.8,7),(.6,7),(-2.8,3),(2.9,5.2)):pend(x,y,2.3,(1,.66,.34),14,K(.03,.10,.05))
def st_lowe():
    shell('lowe','floor',(.13,.06,.05),(.05,.03,.02),(1,.45,.15),(.10,.08,.07),front=(.05,.04,.04),back='brick');keep(-.8,8.0);counter(-2.6,1.4,6.8,7.35,1.0,blk,wood);till(1.0,7.1,1.0)
    for i in range(9):item('guitar',-3.86,1.4+i*.55,1.25,lt);
    for i in range(5):item('guitar',-2.6+i*1.1,8.86,1.55,0)
    for i,x in enumerate((-2.8,-2.8,-2.8)):live('guitar',x,2.0+i*1.3,.0,lt)
    for y in(2.2,4.2):
        bx(wood,-1.5,.7,y,y+.75,.5,.78,.006,'crate');[box(dark,x-.03,x+.03,y+.05,y+.7,0,.5,0) for x in(-1.4,.6)]
        for i in range(24):box(K(*[(.45,.10,.06),(.05,.2,.4),(.5,.42,.1),(.1,.3,.15),(.3,.1,.35)][i%5]),-1.44+i%12*.18,-1.28+i%12*.18,y+.08+.35*(i//12),y+.086+.35*(i//12),.62,.92,0,rot=(-.18,0,0))
        for i in range(2):live('record',-1.1+i*1.2,y+.36,.80)
    for j in range(2):pic(9,3.985,3.4+j*1.7,1.75,1.5,1.5,'-x')
    for z,yy in((0,7.7),(.62,7.7),(0,8.4)):box(blk,3.3,3.95,yy-.32,yy+.32,z,z+.6,.015);lathe(K(.10,.10,.11),[(0,0),(.22,0),(.24,.03),(0,.03)],3.3,yy,z+.3,18,rot=(0,-PI/2,0))
    col(3.3,3.95,7.38,8.72,0,1.22,'amp');bx(blk,1.9,3.2,8.2,8.7,.62,.78,.01,'piano');[box(wht,1.95+i*.05,1.996+i*.05,8.05,8.22,.68,.70,0) for i in range(24)];[box(blk,1.985+i*.05,2.01+i*.05,8.12,8.22,.70,.715,0) for i in range(24) if i%7 not in(2,6)];[tube(blk,[(x,8.3,0),(x+.3*s_,8.3,.65)],.015) for x,s_ in((2.1,1),(3.0,-1))];btn('piano',2.55,8.15,.75,.5)
    for x,y in((-.4,2.6),(-.4,4.6),(-3,2.6),(-3,4.6),(-1.4,7.1),(2.6,7.6),(2.6,4)):pend(x,y,2.4,(1,.62,.32),14)
    neonline([(-2.2,8.92,2.9),(-1.2,8.92,3.15),(0,8.92,2.8),(1.2,8.92,3.15),(2.2,8.92,2.9)],(1,.3,.08),12)
def st_petal():
    shell('petal','tilew',(.36,.44,.30),(.10,.18,.07),(.6,1,.5),front=(.10,.20,.09));keep(-.8,7.9);counter(-2.6,1.4,6.7,7.25,.95,wood);till(1.0,7.0,.95)
    def tub(x,y,z,k=1):
        lathe(K(.35,.36,.36,'metal'),[(0,0),(.10,0),(.13,.28),(.12,.28),(0,.02)],x,y,z,12);c=random.choice([K(.55,.03,.06),K(.75,.55,.60),K(.72,.45,.05),K(.45,.08,.45),K(.80,.78,.72)])
        for i in range(8):
            a=i*2.4;r=.02+.13*math.sqrt(i/8);h=.42+R(-.05,.08);tube(K(.05,.17,.04),[(x+r*.3*math.cos(a),y+r*.3*math.sin(a),z+.1),(x+r*math.cos(a),y+r*math.sin(a),z+h)],.004,prof=3);ball(c,x+r*math.cos(a),y+r*math.sin(a),z+h,.036,6,.7);torus(c,x+r*math.cos(a),y+r*math.sin(a),z+h-.012,.035,.014,7,4)
    for st_ in range(3):
        d=.45;bx(wood,-4,-4+.45*(3-st_),1.2,6.2,.0 if st_==0 else .32*st_,.32*(st_+1),.006,'steps')
        for i in range(9):tub(-4+.45*(3-st_)-.22,1.5+i*.55,.32*(st_+1))
    for x,y in((-1.1,2.8),(.3,2.8),(-1.1,4.4),(.3,4.4)):plant(x,y,1.1)
    table(-1.6,.8,5.3,5.8,.8);[live('bouquet',-1.3+i*.45,5.55,.8) for i in range(5)];[live('pot1',3.7,3+i*.6,1.0,rt) for i in range(3)];P=wallshelf('R',2.5,6.8,(.5,1.0,1.5),.4,wood);fill('R',P,['pot1','pot2','vase'],2.8,6.6,.5,.34);fill('R',P,['vase','pot1'],5,6.6,1.0,.34);fill('R',P,['vase','pot1','pot2'],2.8,6.6,1.5,.34)
    for i in range(9):
        x,y=R(-3,3),R(2.6,8.2);[tube(K(.05,.17,.04,'matte'),[(x,y,H),(x+.1*math.cos(a),y+.1*math.sin(a),H-.35),(x+.16*math.cos(a),y+.16*math.sin(a),H-.8)],.012,prof=3) for a in(0,1.3,2.6,3.9,5.2)]
    [tub(-3+i*.8,8.7,.0,1) for i in range(8)];tubes((2.2,5.0),c=(1,.95,.85),p=15);[pend(x,7,2.4,(1,.75,.45),10) for x in(-2,.4)]
def st_arcade():
    shell('arcade','carpet',(.045,.03,.10),(.30,.05,.40),(.8,.25,1),(.03,.02,.06),front=(.10,.02,.16));keep(2.6,7.9);counter(1.6,3.6,6.9,7.4,1.0,K(.12,.03,.22,'gloss'),blk);till(2.0,7.15,1.0)
    C_=[(.30,.02,.03),(.02,.06,.30),(.03,.22,.10),(.30,.18,.01),(.20,.02,.28)]
    for i in range(6):arcade(-3.55,1.5+i*.95,lt,4+i%3,C_[i%5]);
    for i in range(6):arcade(-1.25+(i%2)*.92,2.35+i//2*1.75,(rt if i%2==0 else lt) if 0 else(0 if i//2%2==0 else PI),4+(i+1)%3,C_[(i+2)%5])
    btn('game',-3.1,2.45,1.3,.45);bx(K(.30,.02,.03,'gloss'),3.2,3.9,2.7,3.5,0,1.1,.03,'punch');box(blk,3.3,3.9,2.8,3.4,1.1,2.3,.03);pic(11,3.295,3.1,2.0,.5,.5,'-x',True);tube(blk,[(3.35,3.1,1.75),(3.2,3.1,1.62)],.02);ball(red,3.12,3.1,1.45,.16,14,1.25);btn('punch',3.12,3.1,1.45,.3);L(3.0,3.1,2.1,3,(1,.3,.2))
    P=wallshelf('B',-3.4,1.4,(.9,1.4,1.9),.4,dark);fill('B',P,['teddy','dino1','ball','lion'],-3.1,1.2,.9,.42);fill('B',P,['radio','dino3','horse'],-3.1,1.2,1.4,.42);fill('B',P,['ball','firetruck','dino2'],-3.1,1.2,1.9,.36);[live(n,x,7.15,1.0) for n,x in(('teddy',2.5),('dino1',3.1))]
    for y,c in((1.2,(1,.1,.6)),(4.2,(.1,.5,1)),(7.2,(.6,.1,1))):neonline([(-3.94,y,2.3),(-3.94,y+1.2,2.9),(-3.94,y+2.4,2.3)],c,7);neonline([(3.94,y,2.9),(3.94,y+1.2,2.5),(3.94,y+2.4,2.9)],c,7)
    neonline([(-3.9,8.92,2.8),(3.9,8.92,2.8)],(.2,.9,1),12);[L(x,y,3.0,6,c,.3) for x,y,c in((0,2,(.6,.3,1)),(0,5,(1,.3,.6)),(2.6,5.4,(.3,.6,1)))]
def st_wash():
    shell('wash','lino',(.40,.55,.62),(.05,.20,.30),(.3,.85,1),front=(.03,.16,.25));keep(-1.6,7.9);counter(-2.8,.4,6.9,7.4,1.0,wht,K(.05,.25,.40,'gloss'));till(0,7.15,1.0);btn('wash',-3.4,3.6,1.0,.6)
    def wm(x,y,r):
        n=len(GRP);box(wht,-.33,.33,-.30,.32,0,1.02,.015);lathe(silv,[(.14,0),(.21,.0),(.22,.03),(.17,.045),(.14,.03)],0,-.30,.46,20,rot=(PI/2,0,0));lathe(K(.03,.05,.07,'gloss'),[(0,.02),(.15,.02)],0,-.30,.46,20,rot=(PI/2,0,0));box(K(.05,.20,.30),-.31,.31,-.306,-.29,.84,1.0,0);[cyl(silv,-.2+.08*k,-.0,.0,.0001,.0,3) for k in()];box(K(.2,.9,.5,'glow'),.10,.24,-.309,-.30,.89,.95,0)
        Rm=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z')
        for q in GRP[n:]:q.matrix_world=Rm@q.matrix_world
    for i in range(7):wm(-3.67,1.5+i*.7,lt)
    for i in range(7):wm(3.67,2.9+i*.7,rt)
    col(-4,-3.35,1.15,6.05,0,1.02,'washer');col(3.35,4,2.55,7.45,0,1.02,'washer')
    for i in range(6):
        y=1.6+i*.75;lathe(wht,[(.0,.05),(.34,.05),(.36,0),(.36,-.05)],-3.96,y,1.75,22,rot=(0,PI/2,0));lathe(K(.02,.03,.04,'gloss'),[(0,.055),(.27,.055)],-3.96,y,1.75,22,rot=(0,PI/2,0))
    for y in(2.6,4.6):bx(wood,-1.6,.6,y,y+.42,.42,.47,.01,'bench');[box(silv,x-.02,x+.02,y+.03,y+.39,0,.42,0) for x in(-1.4,.4)];[item('basket',x,y+.21,.47,.2,1.1) for x in(-1.2,)]
    counter(1.6,3.3,8.3,8.9,.95,wht,panels=False);boxes('B',lambda a,b=.2:(a,8.6,0),range(16,24),1.7,3.2,.95);[live(n,x,7.15,1.0) for n,x in(('energy',-2.4),('energy',-2.2),('water',-1.2))]
    pic(7,.6,8.985,2.2,1.1,.8,'-y',True);tubes((1.8,4.2,6.6),(-2,1.8),(.85,.95,1),18)
def st_rose():
    shell('rose','check',(.12,.02,.02),(.03,.02,.02),(1,.2,.35),(.06,.05,.05),front=(.03,.02,.02),back='brick');keep(-2.0,6.0);counter(-3.6,-.4,7.6,8.2,1.0,blk,K(.22,.02,.02,'gloss'),panels=False);till(-.8,7.9,1.0);btn('ink',.6,4.6,.9,.6)
    for i in range(5):pic(10,-3.985,1.5+i*1.05,1.75,.92,1.05,'+x')
    for i in range(4):pic(10,3.985,3.2+i*1.15,1.75,.92,1.05,'-x')
    c=K(.03,.025,.025,'gloss');box(c,.1,.8,4.2,5.2,.50,.62,.04,seg=3);box(c,.1,.8,5.15,5.75,.60,.74,.04,rot=(.8,0,0),seg=3);box(c,.15,.75,3.5,4.2,.44,.54,.04,rot=(.12,0,0),seg=3);lathe(silv,[(0,0),(.32,0),(.30,.03),(.05,.06),(.05,.5),(0,.5)],.45,4.7,0,20);col(.1,.8,3.6,5.8,0,.65,'chair');box(c,-.32,-.1,4.5,5.0,.75,.80,.02);tube(silv,[(-.2,4.75,.75),(-.2,4.75,.1)],.02)
    stool(-.5,3.9,K(.25,.02,.02,'gloss'),.55);bx(silv,-1.5,-.9,4.6,5.2,.1,.85,.01,'trolley');[lathe(random.choice([red,K(.02,.1,.4),K(.03,.25,.08),blk,K(.7,.5,.05)]),[(0,0),(.018,0),(.018,.06),(.006,.08),(0,.08)],-1.4+i%4*.12,4.72+i//4*.14,.85,8) for i in range(12)]
    P=wallshelf('B',-3.6,3.4,(1.4,1.85),.3,dark);fill('B',P,['book1','trophy','spray1','vase','mask2'],-3.4,3.2,1.4,.33);fill('B',P,['clock','radio','mask3'],-3.3,3.2,1.85,.45);[live(n,x,7.9,1.0) for n,x in(('ring',-2.8),('shades',-2.4),('spray1',-1.8))]
    tube(silv,[(-1.0,5.4,0),(-1.0,5.4,1.7),(-.2,5.0,2.0)],.015);L(-.1,4.9,1.9,14,(1,.93,.82));ball(K(1,.95,.85,'glow'),-.2,5.0,1.97,.05,8);neonline([(-1.2,8.92,2.4),(-.6,8.92,2.9),(0,8.92,2.5),(.6,8.92,2.9),(1.2,8.92,2.4),(0,8.92,2.1),(-1.2,8.92,2.4)],(1,.08,.15),14)
    for x,y in((-2.6,2.4),(-2.6,7.4),(2.4,3),(2.4,6.4)):pend(x,y,2.4,(1,.68,.42),13)
def st_iron():
    shell('iron','conc',(.20,.20,.21),(.35,.05,.02),(1,.35,.12),(.12,.12,.12),front=(.06,.06,.065),back='brick');keep(2.6,7.9);counter(1.6,3.6,6.9,7.4,1.0,blk,K(.3,.04,.02,'gloss'));till(2.0,7.15,1.0);btn('lift',-1.0,3.7,1.0,.6)
    box(K(.022,.022,.024,'matte'),-3.8,1.4,1.2,8.6,0,.012,0)
    for y in(2.6,4.8):
        box(K(.03,.03,.03,'gloss'),-1.6+.45,-1.6+.75+.0,y-.1,y+1.25,.42,.52,.03,seg=3);[tube(silv,[(x,y+.95,0),(x,y+.95,1.12)],.03) for x in(-1.55,-.45)];[tube(silv,[(x-.0,y+.95,.03),(x,y+.2,.03)],.03) for x in(-1.55,-.45)];tube(silv,[(-1,y,.42),(-1,y,.0)],.03)
        tube(silv,[(-2.05,y+.93,1.15),(.05,y+.93,1.15)],.014);[lathe(K(*c),[(0,-.03),(r,-.03),(r,.03),(0,.03)],x,y+.93,1.15,20,rot=(0,PI/2,0)) for x,r,c in((-1.86,.22,(.03,.03,.03)),(-1.78,.18,(.35,.03,.02)),(-.14,.22,(.03,.03,.03)),(-.22,.18,(.35,.03,.02)))];col(-1.9,-.1,y-.1,y+1.3,0,1.2,'bench')
    P=wallshelf('L',1.4,6.6,(.35,.80),.45,silv);fill('L',P,'dumb',1.6,6.4,.35,.32,jit=0,k=1.2);fill('L',P,'dumb',1.6,6.4,.80,.32,jit=0);[pic(11,-3.985,2.4+i*2.6,2.0,1.2,1.2,'+x') for i in(0,1)]
    tube(blk,[(-.2,7.6,H),(-.2,7.6,2.2)],.012);lathe(K(.28,.03,.02,'gloss'),[(0,0),(.17,.02),(.18,.1),(.18,1.05),(.12,1.15),(0,1.15)],-.2,7.6,1.05,18);col(-.36,.04,7.44,7.76,1.05,2.2,'bag');btn('bag',-.2,7.42,1.5,.3)
    box(K(.55,.57,.58,'metal'),3.97,3.985,3.0,6.6,.4,2.4,0);[live('dumb',x,7.15,1.0) for x in(2.5,3.1)];live('energy',2.8,7.05,1.0);live('energy',2.7,7.25,1.0);live('water',3.4,7.15,1.0);tubes((2.2,4.8,7.2),(-2,1.4),(.95,.97,1),16);neonline([(-3,8.92,2.8),(1,8.92,2.8)],(1,.15,.05),9)
def st_nine():
    shell('nine','conc',(.24,.25,.26),(.30,.18,.02),(1,.7,.1),(.10,.10,.10),front=(.24,.13,.01),back='brick');keep(-2.4,7.8);counter(-3.6,-1.2,6.8,7.4,1.0,K(.30,.03,.02),silv);till(-1.6,7.1,1.0);btn('chop',-2.4,6.9,1.2,.45);btn('spray',1.4,6.2,1.1,.6)
    # a car up on the lift
    for x in(-1.0+.4,2.2):bx(K(.35,.25,.02),x-.10,x+.10,4.4,4.7,0,2.7,.01,'lift')
    box(K(.35,.25,.02),-.7,2.3,4.45,4.65,2.6,2.75,.01);[box(silv,x0,x1,4.2,4.9,1.0,1.06,.01) for x0,x1 in((-.5,.3),(1.3,2.1))]
    c=K(.05,.16,.34,'gloss');box(c,0,1.65,2.6,6.6,1.25,1.72,.12,seg=3);box(blk,.12,1.53,3.6,5.7,1.70,2.12,.16,seg=3);box(c,.18,1.47,3.8,5.5,2.08,2.15,.05,seg=3);[lathe(blk,[(0,-.09),(.30,-.09),(.31,0),(.30,.09),(0,.09)],x,y,1.24,20,rot=(0,PI/2,0)) for x in(.05,1.6) for y in(3.3,5.8)];[lathe(silv,[(0,.0),(.19,.0),(.19,.01),(0,.01)],x,y,1.24,16,rot=(0,PI/2,0)) for x in(1.69,) for y in(3.3,5.8)];[box(K(.9,.85,.7,'gloss'),x,x+.3,2.58,2.62,1.42,1.54,.01) for x in(.12,1.23)];col(0,1.65,2.6,6.6,1.0,2.2,'car')
    P=wallshelf('L',1.2,6.2,(.4,.95,1.5),.45,silv);fill('L',P,['drill','tape','torch','hammer'],1.4,6,.95,.32);[lathe(blk,[(.19,-.09),(.31,-.09),(.32,0),(.31,.09),(.19,.09)],-3.7,1.7+i*.7,.72,18,rot=(0,PI/2,0)) for i in range(6)]
    for i,n in enumerate(('hammer','drill','spray2','spray1','torch','crowbar','tape')):x,y,r=P(1.5+i*.68);live(n,x,y,1.5,r)
    for i in range(4):[torus(blk,3.3,7.9-i*.75 if i<3 else 7.2,.1+.2*k,.23,.085,18,6) for k in range(4 if i<3 else 6)]
    col(2.95,3.65,6.0,8.3,0,.85,'tyres');bx(K(.40,.03,.02,'gloss'),2.2,3.0,8.5,8.95,0,1.2,.01,'chest');[box(silv,2.3,2.9,8.485,8.5,.12+k*.18,.14+k*.18,0) for k in range(6)];counter(-3.6,1.8,8.4,8.95,.9,wood,silv,panels=False);[item(n,-3.2+i*.5,8.65,.9,R(0,6)) for i,n in enumerate(('drill','hammer','tape','radio','torch','spray1','drill','hammer','pan'))];pic(15,2.5,8.985,2.2,.7,.7,'-y');tubes((2.4,5.2,7.8),(-2,2.6),(.92,.96,1),17)
def st_bang():
    shell('bang','lino',(.07,.06,.18),(.55,.30,.03),(1,.55,.15),(.05,.05,.10),front=(.30,.05,.02));keep(-.8,8.0);counter(-3,1.4,6.8,7.35,1.0,K(.40,.04,.02,'gloss'),K(.60,.42,.05,'gloss'));till(1.0,7.1,1.0)
    P=wallshelf('L',1.0,6.4,(.4,.95,1.5),.42,K(.45,.30,.05));[fill('L',P,'firework',1.2,6.2,z,.11,jit=1) for z in(.4,)];boxes('L',P,range(0,16),1.1,6.3,1.5,.22,.26,.2)
    for i in range(8):x,y,r=P(1.4+i*.6);live('firework',x,y,.95,r)
    P=wallshelf('R',2.6,8,(.4,.95,1.5),.42,K(.45,.30,.05));[fill('R',P,'firework',2.8,7.8,z,.10,jit=1) for z in(.4,.95)];boxes('R',P,range(0,16),2.7,7.9,1.5,.22,.26,.2)
    for x in(-1.2,.3):
        lathe(K(.30,.16,.06),[(0,0),(.36,0),(.42,.35),(.36,.7),(0,.7)],x,3.0,0,20);col(x-.36,x+.36,2.64,3.36,0,.7,'barrel');[item('firework',x+.22*math.cos(a)*q,3+.22*math.sin(a)*q,.70,a) for a in [k*1.05 for k in range(6)] for q in(.5,1.1)]
    lathe(K(.45,.04,.02,'gloss'),[(0,0),(.22,0),(.24,1.3),(0,1.9)],-.4,4.9,.25,18);lathe(K(.60,.42,.05,'gloss'),[(.225,.2),(.23,.4)],-.4,4.9,.25,18);[box(K(.60,.42,.05),-.4-.02+.0,-.4+.02,4.9+s_*.2,4.9+s_*.45,.0,.6,.0) for s_ in(-1,1)];col(-.65,-.15,4.6,5.2,0,2.1,'rocket')
    pic(14,-1.4,8.985,2.0,1.5,1.5,'-y',True);pic(14,1.0,8.985,2.0,1.5,1.5,'-y',True);L(0,8.2,2.1,8,(.8,.6,1));tubes((2.2,5.2),c=(1,.85,.65),p=14);neonline([(-3.94,1,2.7),(-3.94,3,2.3),(-3.94,5,2.7),(-3.94,7,2.3)],(1,.5,.1),8)
def st_bail():
    shell('bail','carpet',(.24,.28,.22),(.14,.07,.03),(1,.85,.5),(.45,.42,.36),front=(.06,.05,.09),wains='mahog');keep(-.6,6.7);counter(-2.2,.9,5.4,6.2,.80,'mahog',K(.10,.05,.02,'gloss'));btn('law',-.6,5.55,1.0,.5);item('laptop',-1.6,5.8,.80,PI)
    box(K(.03,.10,.05,'gloss'),.35,.55,5.7,5.8,1.10,1.17,.02);tube(gold,[(.45,5.75,.8),(.45,5.75,1.1)],.01);L(.45,5.7,1.05,3,(1,.8,.5));live('watch',-.3,5.6,.80);live('phone',.0,5.7,.80);live('trophy',.68,5.9,.80)
    for i in range(3):pic(13,-2.6+i*1.1,8.985,1.95,.7,.7,'-y')
    P=wallshelf('R',3.0,8.4,(.10,1.02),.32,wood)
    for i in range(6):
        for z in(.55,1.47):x,y,r=P(3.46+i*.9,.30);pic(8,x,y,z,.92,.88,'-x')
    for x in(-1.6,.2):c=K(.10,.05,.03,'gloss');bx(c,x-.32,x+.32,3.6,4.2,.36,.48,.03,'seat');box(c,x-.32,x+.32,3.52,3.62,.45,1.0,.03);[box(dark,x+a,x+a+.04,y,y+.04,0,.36,0) for a in(-.30,.26) for y in(3.6,4.14)]
    bx(K(.05,.10,.06,'matte'),-3.95,-3.2,1.4,3.6,.14,.46,.06,'sofa');box(K(.05,.10,.06,'matte'),-3.98,-3.7,1.4,3.6,.4,.95,.08);plant(-3.5,4.4);plant(-3.5,8.4);plant(2.6,8.5)
    pic(12,-3.985,6.4,1.9,1.1,1.1,'+x')
    for x,y in((-.6,5.8),(-.6,3.6),(-2.8,2.4),(2.4,3.4),(-2.6,7.4),(1.8,7.4)):pend(x,y,2.45,(1,.76,.46),16,gold)
SHOPS=[st_pawn,st_diner,st_bakery,st_pizza,st_liquor,st_chemist,st_hardware,st_volt,st_halo,st_bank,st_thread,st_party,st_sports,st_toys,st_books,st_lowe,st_petal,st_arcade,st_wash,st_rose,st_iron,st_nine,st_bang,st_bail]
