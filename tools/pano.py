import bpy,os
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/bar_lm.blend'));sc=bpy.context.scene
sc.render.engine='CYCLES';c=sc.cycles;c.samples=int(os.environ.get("SPP","96"));c.use_denoising=True;c.max_bounces=5;c.sample_clamp_indirect=4
cam=bpy.data.cameras.new('c');cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';o=bpy.data.objects.new('c',cam);sc.collection.objects.link(o);sc.camera=o
o.location=(-.4,.6,1.55);o.rotation_euler=(1.5707963,0,0);sc.render.resolution_x=1024;sc.render.resolution_y=512;sc.render.threads_mode="FIXED";sc.render.threads=int(os.environ.get("TH","4"))
sc.render.image_settings.file_format='HDR';sc.render.filepath=os.path.abspath('out/env.hdr');bpy.ops.render.render(write_still=True);print('PANO',os.path.getsize('out/env.hdr'))
