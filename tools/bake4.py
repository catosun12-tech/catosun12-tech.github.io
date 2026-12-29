# light for the shop's goods, kept in the vertices, then their model
import bpy,os,time,numpy as np
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/mart.blend'));sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=160;c.max_bounces=5;c.sample_clamp_indirect=3
sc.render.threads_mode='FIXED';sc.render.threads=2;o=bpy.data.objects['goods'];me=o.data;ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;me.color_attributes.render_color_index=0
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;t=time.time()
b=sc.render.bake;b.target='VERTEX_COLORS';bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS')
a=np.zeros(len(me.vertices)*4,np.float32);ca.data.foreach_get('color',a);a=a.reshape(-1,4);print('BAKED goods',round(time.time()-t),np.percentile(a[:,:3],[1,50,99]));a[:,:3]=np.clip(a[:,:3]/2,0,1);a[:,3]=1;ca.data.foreach_set('color',a.ravel())
m=me.materials[0];nt=m.node_tree
bpy.ops.export_scene.gltf(filepath='out/goods.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=84,export_animations=False,export_vertex_color='ACTIVE',export_normals=False);print('GLB',os.path.getsize('out/goods.glb'))
