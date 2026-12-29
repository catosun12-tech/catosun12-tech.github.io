import bpy,os
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/alley_lm.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';c=sc.cycles;c.samples=int(os.environ.get("SPP","96"));c.use_denoising=True;c.max_bounces=5;c.sample_clamp_indirect=4
cam=bpy.data.cameras.new('c');cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';o=bpy.data.objects.new('c',cam);sc.collection.objects.link(o);sc.camera=o
o.location=(-.6,-6.4,1.6);o.rotation_euler=(1.5707963,0,0);sc.render.resolution_x=512;sc.render.resolution_y=256;sc.render.threads_mode="FIXED";sc.render.threads=int(os.environ.get("TH","4"))
sc.render.image_settings.file_format='HDR';sc.render.filepath=os.path.abspath('out/env_alley.hdr');bpy.ops.render.render(write_still=True);print('PANO',os.path.getsize('out/env_alley.hdr'))
