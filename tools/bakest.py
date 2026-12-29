# light maps for the shops: bakest.py PART spp shop...
import bpy,sys,os,time,json,numpy as np
from scipy.ndimage import gaussian_filter,median_filter
from PIL import Image
P,spp=sys.argv[1],int(sys.argv[2]);S=1024;os.makedirs('out/lm',exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(f'out/stores_{P}.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.max_bounces=6;c.diffuse_bounces=5;c.sample_clamp_indirect=3;c.use_adaptive_sampling=False;sc.render.threads_mode='FIXED';sc.render.threads=1
M=lambda a,k:np.stack([median_filter(a[...,c],k) for c in range(3)],-1);L=lambda a:a.mean(-1,keepdims=True)
for n in sys.argv[3:]:
    t=time.time();o=bpy.data.objects['st_'+n]
    for q in bpy.data.objects:
        if q.name.startswith('st_'):q.hide_render=q!=o
        elif q.name.startswith('L_'):q.hide_render=q.name.split('.')[0]!='L_'+n
    im=bpy.data.images.new('bk_'+n,S,S,float_buffer=True,alpha=False);T=[]
    for m in o.data.materials:x=m.node_tree.nodes.new('ShaderNodeTexImage');x.image=im;m.node_tree.nodes.active=x;T.append((m,x))
    o.data.uv_layers.active=o.data.uv_layers['LM'];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    b=sc.render.bake;b.use_pass_color=False;b.use_pass_direct=b.use_pass_indirect=True;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3,use_clear=True)
    a=np.zeros(S*S*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(S,S,4)[...,:3];[m.node_tree.nodes.remove(x) for m,x in T]
    r=float(min(16,np.percentile(a.max(-1),99.7)*1.3));q=M(a,3);a=np.where(a>q*1.4+.01,q,a)
    for k in(5,7):q=M(a,k);x,y=L(a),L(q);a=np.where((x>y*1.10+.002)&(x<y*3)|(x<y*.88)&(x>y*.4),q,a)
    for s in(1.0,2.0,3.0):
        g=np.stack([gaussian_filter(a[...,c],s) for c in range(3)],-1);l=a.mean(-1);m=g.mean(-1);w=np.exp(-((l-m)/(.2*m+.006))**2)[...,None];a=a*(1-w)+g*w
    x=np.sqrt(np.clip(a/r,0,1))*255;x=np.clip(x+np.random.default_rng(1).uniform(0,1,x.shape[:2])[...,None],0,255).astype(np.uint8)[::-1];Image.fromarray(x).save(f'out/lm/{n}.webp',quality=92,method=5);json.dump(round(r,3),open(f'out/lm/{n}.json','w'));print('BAKED',n,round(time.time()-t),'s range',round(r,2),os.path.getsize(f'out/lm/{n}.webp')//1024,'KB',flush=True)
