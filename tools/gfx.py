# Menus, screens, posters and book spines for the shops: one 2048 sheet of sixteen 512 px pictures, plus two tile textures.
import random,math,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
random.seed(8);F='/usr/share/fonts/';B=F+'opentype/inter/InterDisplay-Bold.otf';S=F+'truetype/liberation/LiberationSerif-Bold.ttf';I=F+'truetype/liberation/LiberationSerif-Italic.ttf';MO=F+'truetype/jetbrains-mono/JetBrainsMono-Bold.ttf';ft=lambda p,s:ImageFont.truetype(p,s)
sh=Image.new('RGB',(2048,2048),(20,18,16))
def cell(i,bg):
    im=Image.new('RGB',(512,512),bg);return im,ImageDraw.Draw(im),(i%4*512,i//4*512)
def put(im,at):sh.paste(im,at)
def ctr(d,y,t,f,c,x=256):d.text((x,y),t,font=f,fill=c,anchor='mm')
def menu(i,title,rows,bg,ink,acc):
    im,d,at=cell(i,bg);d.rectangle((10,10,501,501),outline=acc,width=4);ctr(d,62,title,ft(S,54),acc);d.line((60,102,452,102),fill=acc,width=3)
    for k,(n,p) in enumerate(rows):y=142+k*48;d.text((44,y),n,font=ft(B,30),fill=ink,anchor='lm');d.text((468,y),p,font=ft(B,30),fill=acc,anchor='rm')
    put(im,at)
menu(0,'Moonlight Diner',[('Burger','$9'),('Hot dog','$6'),('Cherry pie','$5'),('Coffee','$4'),('Toast tower','$7'),('Eggs, any way','$8'),('Soup of last night','$3')],(24,20,20),(236,226,206),(236,84,60))
menu(1,'Slice of Night',[('Margherita','$5'),('Pepperoni','$6'),('Four cheese','$6'),('The Midnight','$8'),('Garlic knots','$4'),('Whole pie','$20'),('Drivers wanted','ask')],(26,40,28),(240,232,210),(240,190,70))
menu(2,"Rosa's Bakery",[('Croissant','$4'),('Pink ring','$3'),('Chocolate ring','$3'),('Baguette','$5'),('Cherry pie','$5'),('Bagel','$4'),('Yesterday\'s, free','$0')],(58,34,28),(250,238,220),(244,176,150))
im,d,at=cell(3,(236,240,236));d.rectangle((0,0,512,120),fill=(10,120,80));ctr(d,60,'Corner Chemist',ft(B,56),(255,255,255));d.rectangle((216,170,296,390),fill=(10,150,95));d.rectangle((146,240,366,320),fill=(10,150,95));ctr(d,450,'First aid. Bandages. Advice.',ft(B,30),(20,70,55));put(im,at)
im,d,at=cell(4,(2,2,10));SP=['0010000100','0001001000','0011111100','0110110110','1111111111','1011111101','1010000101','0001101100']
for r in range(5):
    for c in range(8):
        col=[(80,255,120),(255,80,160),(90,190,255),(255,220,70),(255,130,60)][r]
        for y,row in enumerate(SP):
            for x,b in enumerate(row):
                if b=='1' and random.random()>.0 and (r*8+c)%11:d.rectangle((40+c*55+x*4,90+r*48+y*4,43+c*55+x*4,93+r*48+y*4),fill=col)
d.polygon([(230,462),(282,462),(256,432)],fill=(120,255,120));d.rectangle((254,350,258,420),fill=(255,255,255));d.text((20,20),'SCORE 019940',font=ft(MO,30),fill=(255,255,255));d.text((330,20),'HI 88020',font=ft(MO,30),fill=(255,70,70));put(im,at)
im,d,at=cell(5,(30,10,60));
for y in range(256):d.line((0,y,512,y),fill=(int(30+y*.8),int(10+y*.25),int(80+y*.3)))
d.ellipse((176,120,336,280),fill=(255,200,80));d.rectangle((0,256,512,512),fill=(14,10,30));
for k in range(14):y=256+int(256*(k/13)**2);d.line((0,y,512,y),fill=(220,50,200),width=2)
for k in range(-10,11):d.line((256+k*14,256,256+k*150,512),fill=(120,40,190),width=2)
d.polygon([(200,512),(312,512),(268,256),(244,256)],fill=(20,20,26));d.rounded_rectangle((196,398,316,470),14,fill=(230,30,40));d.rectangle((214,408,298,432),fill=(20,20,30));d.rectangle((204,444,232,456),fill=(255,120,80));d.rectangle((280,444,308,456),fill=(255,120,80));ctr(d,50,'NIGHT DRIVE',ft(B,58),(120,240,255));put(im,at)
im,d,at=cell(6,(0,0,0));random.seed(4);n=15;c=512//n;g=[[1]*n for _ in range(n)];st=[(1,1)];g[1][1]=0
while st:
    x,y=st[-1];o=[(dx,dy) for dx,dy in((2,0),(-2,0),(0,2),(0,-2)) if 0<x+dx<n-1 and 0<y+dy<n-1 and g[y+dy][x+dx]]
    if not o:st.pop();continue
    dx,dy=random.choice(o);g[y+dy//2][x+dx//2]=0;g[y+dy][x+dx]=0;st.append((x+dx,y+dy))
for y in range(n):
    for x in range(n):
        if g[y][x]:d.rounded_rectangle((x*c+4,y*c+4,x*c+c-2,y*c+c-2),6,outline=(40,90,255),width=3)
        else:d.ellipse((x*c+c//2-3,y*c+c//2-3,x*c+c//2+3,y*c+c//2+3),fill=(255,200,160))
d.pieslice((c*1+4,c*1+4,c*2,c*2),30,330,fill=(255,225,40))
for (x,y),q in zip(((7,7),(9,3),(3,11)),((255,60,60),(90,230,255),(255,150,220))):d.rounded_rectangle((x*c+4,y*c+4,x*c+c-4,y*c+c-4),9,fill=q)
put(im,at)
im,d,at=cell(7,(12,24,60));d.rectangle((0,390,512,512),fill=(170,16,20));d.rectangle((0,372,512,390),fill=(240,236,226));ctr(d,428,'CASH MACHINE EATS CARD, MAN',ft(B,29),(255,255,255));ctr(d,472,'Rain until further notice',ft(B,28),(255,220,190))
for k in range(26):x=k*21;h=60+random.random()*180;d.rectangle((x,372-h,x+18,372),fill=(10,14,34));[d.rectangle((x+4+(j%2)*6,376-h+j*9,x+7+(j%2)*6,380-h+j*9),fill=(240,190,90)) for j in range(int(h//10)-1) if random.random()<.4]
d.ellipse((200,130,312,262),fill=(196,140,108));d.pieslice((192,112,320,230),180,360,fill=(40,24,16));d.rounded_rectangle((150,256,362,400),40,fill=(40,40,56));d.rectangle((0,390,512,512),fill=(170,16,20));ctr(d,428,'CASH MACHINE EATS CARD, MAN',ft(B,29),(255,255,255));ctr(d,472,'Rain until further notice',ft(B,28),(255,220,190));put(im,at)
im,d,at=cell(8,(26,16,10));T=['NIGHT BUS','SALT','THE LAST TRAM','OAK','MAPS','WINTER','A QUIET BAR','TIN','HARBOUR','SEVEN DOORS','RUST','OLD MONEY','FOG','THE LOCK','PAPER MOON','EAST','COINS','NO REFUNDS']
for r in range(3):
    x=4
    while x<500:
        w=random.randint(16,36);h=random.randint(122,158);y=166*r+164;q=random.choice([(120,30,26),(24,52,96),(34,86,54),(150,110,50),(70,40,84),(200,186,150),(30,30,34),(150,70,30)]);d.rectangle((x,y-h,x+w-2,y),fill=q);z=(240,220,170) if sum(q)<420 else (60,40,30);d.rectangle((x+2,y-h+10,x+w-4,y-h+13),fill=z);d.rectangle((x+2,y-14,x+w-4,y-12),fill=z)
        t=Image.new('RGBA',(150,30),(0,0,0,0));ImageDraw.Draw(t).text((66,15),random.choice(T),font=ft(B,min(16,w-6)),fill=z,anchor='mm');t=t.rotate(90,expand=True);im.paste(t,(x+w//2-16,y-h+4),t);x+=w
    d.rectangle((0,166*r+164,512,166*r+170),fill=(70,42,20))
put(im,at)
im,d,at=cell(9,(18,16,16));N=['Low E','Neon Rain','The Regulars','Static','Moss','Taxi Blues','3 a.m.','Closing Time','Velvet','Kyle','Last Tram','Pool Shark','Hush','Tilt','Copper','Exit']
for k in range(16):
    x,y=k%4*128,k//4*128;a,b,q=[tuple(random.randint(20,235) for _ in range(3)) for _ in range(3)];d.rectangle((x+4,y+4,x+123,y+123),fill=a);m=k%4
    if m==0:[d.ellipse((x+64-r,y+72-r,x+64+r,y+72+r),fill=[b,q][(r//10)%2]) for r in range(44,4,-10)]
    if m==1:[d.polygon([(x+4,y+123),(x+30+j*24,y+44),(x+54+j*24,y+123)],fill=[b,q][j%2]) for j in range(3)]
    if m==2:[d.rectangle((x+4,y+44+j*20,x+123,y+54+j*20),fill=[b,q][j%2]) for j in range(4)]
    if m==3:d.rectangle((x+34,y+50,x+94,y+110),fill=b);d.ellipse((x+44,y+60,x+84,y+100),fill=q)
    ctr(d,y+24,N[k],ft(B,20),(255,255,255) if sum(a)<400 else (20,20,20),x+64)
put(im,at)
im,d,at=cell(10,(232,220,196));ctr(d,34,'Iron Rose Tattoo',ft(S,38),(30,24,24))
def rose(x,y,r):
    for k in range(5):a=k*1.257;d.ellipse((x+r*.5*math.cos(a)-r*.5,y+r*.5*math.sin(a)-r*.5,x+r*.5*math.cos(a)+r*.5,y+r*.5*math.sin(a)+r*.5),fill=(178,30,34),outline=(20,16,16),width=4)
    d.arc((x-r*.4,y-r*.4,x+r*.4,y+r*.4),20,300,fill=(20,16,16),width=5);d.line((x,y+r,x-6,y+r*2.1),fill=(28,80,44),width=8);d.ellipse((x,y+r*1.3,x+r*.8,y+r*1.7),fill=(40,110,60),outline=(20,16,16),width=3)
rose(110,130,44);d.line((256,90,256,220),fill=(20,16,16),width=12);d.arc((200,150,312,230),0,180,fill=(20,16,16),width=12);d.ellipse((242,72,270,100),outline=(20,16,16),width=8);d.line((226,122,286,122),fill=(20,16,16),width=10)
d.ellipse((350,86,450,176),fill=(240,236,226),outline=(20,16,16),width=5);d.rectangle((374,164,426,204),fill=(240,236,226),outline=(20,16,16),width=5);[d.ellipse((x,112,x+26,142),fill=(20,16,16)) for x in(368,406)];[d.line((x,176,x,204),fill=(20,16,16),width=4) for x in(388,400,412)]
d.polygon([(110,470),(40,370),(66,330),(110,356),(154,330),(180,370)],fill=(190,34,36),outline=(20,16,16));d.rectangle((40,386,180,418),fill=(238,214,150),outline=(20,16,16),width=3);ctr(d,402,'RAY',ft(S,28),(20,16,16),110)
d.line((256,320,256,470),fill=(120,126,134),width=16);d.polygon([(248,470),(264,470),(256,496)],fill=(120,126,134));d.rectangle((222,344,290,356),fill=(150,104,40));[d.arc((226,376+k*26,286,412+k*26),(0 if k%2 else 180),(180 if k%2 else 360),fill=(40,110,60),width=9) for k in range(4)]
P=[(400+62*math.cos(-1.571+k*.6283)*(1 if k%2==0 else .42),400+62*math.sin(-1.571+k*.6283)*(1 if k%2==0 else .42)) for k in range(10)];d.polygon(P,fill=(226,170,50),outline=(20,16,16));put(im,at)
im,d,at=cell(11,(16,16,18));d.rectangle((0,0,512,512),outline=(230,60,30),width=14);ctr(d,120,'IRON HOUSE',ft(B,76),(240,236,226));ctr(d,200,'LIFT. HIT. REPEAT.',ft(B,40),(230,60,30));d.rounded_rectangle((60,300,130,430),12,fill=(200,200,204));d.rounded_rectangle((382,300,452,430),12,fill=(200,200,204));d.rectangle((120,352,392,378),fill=(160,160,166));put(im,at)
im,d,at=cell(12,(12,34,62));ctr(d,90,'FIRST CITY BANK',ft(S,50),(236,204,130));d.polygon([(100,220),(412,220),(256,140)],fill=(236,204,130));[d.rectangle((x,228,x+30,350),fill=(236,204,130)) for x in(120,188,256+38,362)];d.rectangle((96,356,416,378),fill=(236,204,130));ctr(d,430,'Savings that sleep soundly',ft(I,34),(230,230,236));put(im,at)
im,d,at=cell(13,(240,236,224));d.rectangle((14,14,497,497),outline=(130,90,40),width=6);ctr(d,80,'Bail & Appeal',ft(S,54),(40,30,24));ctr(d,150,'This certifies that the holder',ft(I,30),(60,50,40));ctr(d,190,'has read most of the law',ft(I,30),(60,50,40));d.ellipse((196,290,316,410),fill=(176,40,34));d.ellipse((214,308,298,392),outline=(240,200,120),width=6);[d.line((90,y,420,y),fill=(120,110,100),width=2) for y in(240,262)];put(im,at)
im,d,at=cell(14,(10,8,26))
for k in range(9):
    x,y=random.randint(60,450),random.randint(130,360);q=random.choice([(255,90,70),(255,210,80),(90,220,255),(255,120,230),(140,255,130)])
    for a in range(24):t=a*math.pi/12;r=random.randint(40,82);d.line((x+10*math.cos(t),y+10*math.sin(t),x+r*math.cos(t),y+r*math.sin(t)),fill=q,width=3);d.ellipse((x+r*math.cos(t)-4,y+r*math.sin(t)-4,x+r*math.cos(t)+4,y+r*math.sin(t)+4),fill=(255,255,240))
ctr(d,60,'BIG BANG',ft(B,76),(255,230,120));ctr(d,450,'Light it. Leave it. Look up.',ft(B,32),(255,255,255));put(im,at)
im,d,at=cell(15,(196,24,30));ctr(d,180,'SALE',ft(B,190),(255,246,220));ctr(d,340,'50% off',ft(B,92),(255,216,90));ctr(d,440,'Ask nicely',ft(I,48),(255,240,230));put(im,at)
sh.save('out/tex/gfx.jpg',quality=93)
# tiles
def tile(n,px,cols,grout,g,chk):
    N=512;im=Image.new('RGB',(N,N),grout);d=ImageDraw.Draw(im);c=N//px
    for y in range(px):
        for x in range(px):q=cols[(x+y)%2 if chk else random.randrange(len(cols))];k=random.uniform(.94,1.05);d.rounded_rectangle((x*c+g,y*c+g,x*c+c-g-1,y*c+c-g-1),3,fill=tuple(int(min(255,v*k)) for v in q))
    a=np.asarray(im).astype(float)+np.random.default_rng(2).normal(0,3,(N,N,1));Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'out/tex/{n}_c.jpg',quality=93)
tile('check',4,[(206,200,188),(28,26,28)],(90,86,80),1,True);tile('tilew',8,[(216,218,212),(208,212,208)],(150,150,146),2,False)
Image.open('out/tex/gfx.jpg').resize((1024,1024)).save('out/gfx.png')
