import bpy,os,sys
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/mart.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=8;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.sample_clamp_indirect=4;sc.render.threads_mode='FIXED';sc.render.threads=1
sc.render.resolution_x=640;sc.render.resolution_y=384;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.6
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c;c.data.lens=20
V=[((7.3,8.9,1.65),(0,11.5,1.0)),((5.9,14.6,1.65),(-1,13.5,.9)),((3.2,11.7,1.65),(5,7,1.0)),((-2.0,14.2,1.65),(3,8,1.1))]
for i in map(int,sys.argv[1:]):
    p,t=V[i];c.location=p;c.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.abspath(f'out/s_j{i}.png');bpy.ops.render.render(write_still=True)
