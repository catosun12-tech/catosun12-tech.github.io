import bpy,sys,os,glob
from PIL import Image
import numpy as np
name,out=sys.argv[1:3]
D=glob.glob(f'repos/Microsoft-Rocketbox/Assets/Avatars/*/{name}')[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=f'{D}/Export/{name}_facial.fbx')
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
mesh=max([o for o in bpy.data.objects if o.type=='MESH'],key=lambda o:len(o.data.polygons))
for o in list(bpy.data.objects):
    if o not in (arm,mesh): bpy.data.objects.remove(o)
arm.animation_data_clear()
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
KEEP={'AA_VI_10_aa':'aa','AA_VI_13_O':'oh','AA_VI_11_E':'ee','AA_VI_07_SS':'ss','AU_45_Blink':'blink','AU_04_BrowLowerer':'angry','AU_12_LipCornerPuller':'smile','AU_15_LipCornerDepressor':'frown','AK_25_JawOpen':'jaw','AU_01_InnerBrowRaiser':'brow'}
kb=mesh.data.shape_keys.key_blocks
for k in list(kb):
    if k.name!='Basis' and k.name not in KEEP: mesh.shape_key_remove(k)
for k in kb:
    if k.name in KEEP: k.name=KEEP[k.name]
    k.value=0
# bake cm->m and the -90 yaw into data
bpy.ops.object.select_all(action='DESELECT')
for o in (arm,mesh): o.select_set(True)
bpy.context.view_layer.objects.active=arm
bpy.context.view_layer.update()
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
tex={os.path.basename(f).split('_',1)[1][:-4]:f for f in glob.glob(f'{D}/Textures/*.tga')}
print(sorted(tex))
tmp=f'out/people/_{name}';os.makedirs(tmp,exist_ok=True)
def save(k,size,fn=None):
    if k not in tex: return None
    im=Image.open(tex[k]);im=im.convert('RGBA' if 'opacity' in k else 'RGB').resize((size,size),Image.LANCZOS)
    if fn: im=fn(im)
    p=f'{tmp}/{k}.png';im.save(p);return bpy.data.images.load(os.path.abspath(p))
def rough(im):
    a=np.asarray(im).astype(float)/255;s=a.mean(2);r=np.clip(.86-.62*s,.32,.95)
    o=np.zeros(a.shape,np.uint8);o[...,0]=255;o[...,1]=(r*255);return Image.fromarray(o)
for m in mesh.data.materials:
    part=m.name.split('_')[-1].split('.')[0]
    m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    b=nt.nodes.new('ShaderNodeBsdfPrincipled');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(b.outputs[0],o.inputs[0])
    t=nt.nodes.new('ShaderNodeTexImage');t.image=save(part+'_color',1024);nt.links.new(t.outputs[0],b.inputs['Base Color'])
    b.inputs['Metallic'].default_value=0;b.inputs['Roughness'].default_value=.75
    if part=='opacity': nt.links.new(t.outputs[1],b.inputs['Alpha'])
    else:
        n=save(part+'_normal',1024)
        if n:
            n.colorspace_settings.name='Non-Color';tn=nt.nodes.new('ShaderNodeTexImage');tn.image=n;nm=nt.nodes.new('ShaderNodeNormalMap')
            nt.links.new(tn.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],b.inputs['Normal'])
        r=save(part+'_specular',512,rough)
        if r:
            r.colorspace_settings.name='Non-Color';tr=nt.nodes.new('ShaderNodeTexImage');tr.image=r;s=nt.nodes.new('ShaderNodeSeparateColor')
            nt.links.new(tr.outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],b.inputs['Roughness'])
    m.name=part
print('dims',mesh.dimensions[:],'tris',sum(len(p.vertices)-2 for p in mesh.data.polygons))
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='WEBP',export_image_quality=82,export_animations=False,export_morph_normal=False,export_try_sparse_sk=True,export_skins=True,export_influence_nb=4)
print('OK',name,os.path.getsize(out))
