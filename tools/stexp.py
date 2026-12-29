# all shops and goods into one file, sharing materials and pictures
import bpy,os,re
bpy.ops.wm.read_factory_settings(use_empty=True);keep=[]
for P,pre in [('stores_a','st_'),('stores_b','st_'),('stores_c','st_'),('stores_d','st_'),('goods2',None)]:
    with bpy.data.libraries.load(os.path.abspath(f'out/{P}.blend')) as (a,b):b.objects=[n for n in a.objects if (n.startswith(pre) if pre else True)]
    for o in b.objects:
        if o and o.type=='MESH' and (pre or not o.name.startswith(('st_','L_','cam','Cam'))):bpy.context.scene.collection.objects.link(o);keep.append(o)
base=lambda n:re.sub(r'\.\d{3}$','',n);first={}
for i in bpy.data.images:first.setdefault(('i',base(i.name)),i)
for m in bpy.data.materials:first.setdefault(('m',base(m.name)),m)
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image:n.image=first[('i',base(n.image.name))]
for o in keep:
    for s in o.material_slots:
        if s.material:s.material=first[('m',base(s.material.name))]
    if o.name.startswith('st_'):o.select_set(True)
    else:o.location=(0,0,0);o.select_set(True)
print('OBJ',len(keep),[o.name for o in keep if re.search(r'\.\d{3}$',o.name)])
bpy.ops.export_scene.gltf(filepath='out/stores_raw.glb',export_format='GLB',use_selection=True,export_image_format='WEBP',export_image_quality=82,export_animations=False,export_cameras=False,export_lights=False)
print('GLB',os.path.getsize('out/stores_raw.glb'))
