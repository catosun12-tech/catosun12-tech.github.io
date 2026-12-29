import bpy,os,math
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/bar.blend'))
for n in('shell','furn'):
    o=bpy.data.objects[n];me=o.data
    for l in list(me.uv_layers):
        if l.name!='UVMap':me.uv_layers.remove(l)
    l=me.uv_layers.new(name='LM');me.uv_layers.active=l
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    import bmesh
    bm=bmesh.new();bm.from_mesh(me);D=[]
    for f in bm.faces:
        c=f.calc_center_median()
        if abs(c.x)>6.005 or c.y>4.505 or c.y<-4.62 or c.z<-.005 or c.z>3.205 or (c.z<.002 and f.normal.z<-.9):D.append(f)
    bmesh.ops.delete(bm,geom=D,context='FACES');bm.to_mesh(me);bm.free();print(n,'culled',len(D))
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=0,area_weight=0,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,rotate_method='AXIS_ALIGNED',margin_method='FRACTION',margin=.0011,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
    me.uv_layers['UVMap'].active_render=True
    import numpy as np
    uv=np.zeros(len(me.loops)*2);l=me.uv_layers['LM'];l.data.foreach_get('uv',uv);uv=uv.reshape(-1,2);A=0;W=0
    me.calc_loop_triangles()
    for t in me.loop_triangles:
        a,b,c=[uv[i] for i in t.loops];A+=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;W+=t.area
    print(n,'uv use',round(A,3),'area m2',round(W,1),'px/m @2048',round(math.sqrt(A/W)*2048))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/bar_lm.blend'))
bpy.ops.object.select_all(action='DESELECT')
for n in('shell','furn'):bpy.data.objects[n].select_set(True)
bpy.ops.export_scene.gltf(filepath='out/bar.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=80,export_animations=False,export_cameras=False,export_lights=False)
print('GLB',os.path.getsize('out/bar.glb'))
