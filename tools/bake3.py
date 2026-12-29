import bpy,sys,os,time,numpy as np
n=sys.argv[1];spp=int(sys.argv[2]);S=int(sys.argv[3])
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(f'out/{sys.argv[5] if len(sys.argv)>5 else "inter"}.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.use_denoising=True;c.max_bounces=6;c.diffuse_bounces=5;c.sample_clamp_indirect=3;c.use_adaptive_sampling=False
sc.render.threads_mode='FIXED';sc.render.threads=int(sys.argv[4])
o=bpy.data.objects[n];im=bpy.data.images.new('bk',S,S,float_buffer=True,alpha=False)
for m in o.data.materials:
    t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t
o.data.uv_layers.active=o.data.uv_layers['LM']
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
b=sc.render.bake;b.use_pass_color=False;b.use_pass_direct=True;b.use_pass_indirect=True;b.margin=6
t=time.time();bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True)
a=np.zeros(S*S*4,np.float32);im.pixels.foreach_get(a);np.save(f'out/lm_{n}.npy',a.reshape(S,S,4)[...,:3]);print('BAKED',n,round(time.time()-t),'s',np.percentile(a.reshape(-1,4)[:,:3],[50,90,99,99.9]))
