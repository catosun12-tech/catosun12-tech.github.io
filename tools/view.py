import bpy,sys,math,os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/bar.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.sample_clamp_indirect=4
sc.render.resolution_x=720;sc.render.resolution_y=440;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.6;sc.render.use_persistent_data=True
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c;c.data.lens=17
V=[((0,-2.5,1.65),(-.8,3,1.3)),((-.5,1.2,1.65),(5.5,-3.2,1.0)),((3,.9,1.65),(-5,-2.5,1.0)),((1.2,.3,1.5),(-2.2,3.2,1.2))]
for i,(p,t) in enumerate(V):
    if len(sys.argv)>1 and str(i) not in sys.argv[1]:continue
    c.location=p;c.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.abspath(f'out/v{i}.png');bpy.ops.render.render(write_still=True)
