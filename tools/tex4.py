# made-up groceries: an 8 x 4 sheet of labels, the shop's floor and its hanging signs
import random
from PIL import Image,ImageDraw,ImageFont
rr=random.Random(5);F=lambda s,n='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf':ImageFont.truetype(n,s)
N=[('OAT','LOOPS'),('CORN','STARS'),('BIG','FLAKES'),('NIGHT','BRAN'),('SEA SALT','CRISPS'),('ONION','RINGS'),('RYE','CRACKERS'),('GINGER','SNAPS'),
('TOMATO','SOUP'),('SWEET','CORN'),('BAKED','BEANS'),('PEACH','HALVES'),('CHILLI','NO. 3'),('TUNA','FLAKES'),('PEAS','& MINT'),('PLUM','JAM'),
('SPAGHETTI','500 G'),('WHITE','RICE'),('PLAIN','FLOUR'),('SUGAR','1 KG'),('STRONG','COFFEE'),('BLACK','TEA'),('COCOA','DARK'),('DOG','DINNER'),
('WHOLE','MILK'),('ORANGE','JUICE'),('ICED','TEA'),('COLA','CLASSIC'),('LEMON','FIZZ'),('MINERAL','WATER'),('PALE','LAGER'),('CHERRY','POP')]
C=[(188,36,28),(236,170,30),(30,92,160),(24,120,74),(232,110,30),(110,50,130),(20,34,60),(200,60,110),(240,232,214),(70,150,170)]
im=Image.new('RGB',(2048,1024));d=ImageDraw.Draw(im)
for i,(a,b) in enumerate(N):
    X,Y=i%8*256,i//8*256;c=C[(i*7+i//8)%10];k=C[(i*3+4+i//8)%10]
    if k==c:k=(250,244,230)
    d.rectangle((X,Y,X+255,Y+255),fill=c);lt=sum(c)>520;ink=(28,24,22) if lt else (252,246,232)
    s=i%4
    if s==0:d.ellipse((X+58,Y+118,X+198,Y+258),fill=k)
    elif s==1:d.polygon([(X,Y+150),(X+256,Y+110),(X+256,Y+256),(X,Y+256)],fill=k)
    elif s==2:d.rectangle((X,Y+146,X+255,Y+196),fill=k);d.ellipse((X+92,Y+132,X+164,Y+210),fill=ink)
    else:
        for j in range(7):d.ellipse((X+20+j*32,Y+150+(j%2)*34,X+52+j*32,Y+182+(j%2)*34),fill=k)
    for t,y,z in((a,42,50),(b,92,50)):
        f=F(z)
        while f.getlength(t)>226:z-=2;f=F(z)
        d.text((X+128,Y+y),t,font=f,fill=ink,anchor='mm')
im.resize((1536,768),3).save('out/tex/prod.jpg',quality=92)
im=Image.new('RGB',(512,512));p=im.load()
for y in range(512):
    for x in range(512):
        b=(x//128+y//128)%2;v=(150,146,132) if b else (92,104,96);n=rr.randint(-7,7);e=-30 if x%128<2 or y%128<2 else 0;p[x,y]=tuple(max(0,q+n+e) for q in v)
im.save('out/tex/lino_c.jpg',quality=92)
im=Image.new('RGB',(1024,256),(16,58,44));d=ImageDraw.Draw(im)
for i,t in enumerate(('Food','Drinks')):d.text((256+i*512,128),t,font=F(150),fill=(250,240,214),anchor='mm')
im.save('out/tex/aisle.jpg',quality=92)
