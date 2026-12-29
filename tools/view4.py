import bpy,os,sys
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/flat.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.sample_clamp_indirect=4;sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.resolution_x=800;sc.render.resolution_y=480;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.6
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c;c.data.lens=20
V=[((24.9,33,1.65),(31,33.4,1.1)),((31.6,31.6,1.65),(26.5,36,.8)),((29.5,33.4,1.65),(31.5,29.5,.7)),((30.5,32.6,1.65),(25,30.6,.8))]
V0=[((24.8,-6.5,1.65),(34,-5.5,1.5)),((36.5,-11.5,1.65),(31,0,1.2)),((38,-10.6,1.6),(33.5,-8,.9)),((24.8,-47.8,1.65),(31,-51,1.2)),((30.2,-48,1.65),(26,-53,1.2)),((44.5,-12,1.65),(34,-9,1.0))]
for i in map(int,sys.argv[1:]):
    p,t=V[i];c.location=p;c.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.abspath(f'out/s_h{i}.png');bpy.ops.render.render(write_still=True)
