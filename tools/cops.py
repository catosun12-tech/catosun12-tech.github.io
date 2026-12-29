from PIL import Image,ImageDraw,ImageFont
import numpy as np
D='repos/Microsoft-Rocketbox/Assets/Avatars/Professions/Security_%s_01/Textures/%s_body_color.tga';K=2.56
import subprocess;F=subprocess.run(['fc-match','-f','%{file}','sans:bold'],capture_output=True,text=True).stdout
def tag(im,cx,cy,w,h,rot,fg=(235,235,235),bg=(14,16,24)):
    w,h=int(w*K*4),int(h*K*4);t=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(t);s=h
    while True:
        f=ImageFont.truetype(F,s);b=d.textbbox((0,0),'POLICE',font=f)
        if b[2]-b[0]<w*.86 and b[3]-b[1]<h*.72:break
        s-=2
    d.rectangle((0,0,w-1,h-1),outline=fg,width=max(4,h//14));d.text(((w-b[2]-b[0])/2,(h-b[3]-b[1])/2),'POLICE',font=f,fill=fg)
    m=Image.new('L',(w,h),255).rotate(rot,expand=True,resample=3);t=t.rotate(rot,expand=True,resample=3);z=(m.width//4,m.height//4);im.paste(t.resize(z,3),(int(cx*K-z[0]/2),int(cy*K-z[1]/2)),m.resize(z,3))
p=D%('Male','m171');im=Image.open(p).convert('RGB');a=np.asarray(im).astype(float);l=a.mean(2);sat=a.max(2)-a.min(2);y,x=np.mgrid[0:2048,0:2048]/K
m=np.clip((l-42)/22,0,1)*(sat<26)*(y<665);a=a*(1-m[...,None])+m[...,None]*(l[...,None]*np.array([.36,.47,.92]));im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
tag(im,447,368,34,12,0)
for cx in(123,687):
    d=ImageDraw.Draw(im);c=[(cx-21)*K,(418-21)*K,(cx+21)*K,(418+21)*K];d.ellipse(c,fill=(16,20,40),outline=(205,170,70),width=5)
    pts=[]
    for i in range(10):
        r=(12 if i%2==0 else 5)*K;t=-np.pi/2+i*np.pi/5;pts.append((cx*K+r*np.cos(t),422*K+r*np.sin(t)))
    d.polygon(pts,fill=(214,180,80));tag(im,cx,404,24,7,0,(214,180,80),(16,20,40))
im.save(p)
p=D%('Female','f170');im=Image.open(p).convert('RGB');tag(im,399.5,201,112,30,180);tag(im,324.5,387,40,17,-9);im.save(p)
