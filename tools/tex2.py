src=open('tools/tex.py').read();exec(src[:src.index('# polished dark')])
# wet asphalt with puddles
R=np.random.default_rng(21);n=1024
s=noise(n,220,220);b=noise(n,60,60);p=noise(n,3,3);w=np.clip((p-.55)*3.2,0,1);cr=np.clip(1-np.abs(noise(n,5,5))*28,0,1)*(1-w)
c=(np.array([.060,.060,.064])*(1+.32*s*(1-w)+.10*b+.12*noise(n,6,6))[...,None])*(1-.45*w)[...,None]*(1-.5*cr)[...,None]
save('asph_c',c);save('asph_n',normal((.5*s+.25*b)*(1-w)-1.2*cr,.55));orm('asph_r',np.clip((.50+.07*s+.05*b)*(1-w)+.045*w,.04,.95))
# warm frosted glass seen from the street
W,H=512,512;y,x=np.mgrid[0:H,0:W]/512.;im=np.zeros((H,W,3))+np.array([.30,.15,.055])*(1.15-.55*y)[...,None]
rs=random.Random(8)
for i in range(26):
    cx,cy,r=rs.random(),rs.uniform(.12,.55),rs.uniform(.03,.10);im+=np.exp(-((x-cx)**2+(y-cy)**2)/r**2)[...,None]*np.array(rs.choice([(1,.6,.25),(1,.75,.4),(.9,.3,.12)]))*rs.uniform(.12,.6)
for i in range(4):
    cx=rs.uniform(.1,.9);im*=(1-.6*np.exp(-((x-cx)/.07)**4)*(y>.45)*np.clip((y-.45)*8,0,1))[...,None]
im*=(1+.05*noise(512,120,120))[...,None];save('glow',im,86)
