import bpy,os,glob
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='out/people/Male_Adult_11.glb')
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];ms=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.polygons)>500]
import bmesh
print([ (m.name,len(m.data.polygons),[x.name for x in m.data.materials]) for m in ms])
m=max(ms,key=lambda o:len(o.data.polygons))
if m.data.shape_keys: m.shape_key_clear()
def side(S):
    o=m.copy();o.data=m.data.copy();bpy.context.scene.collection.objects.link(o);o.name='hand'+S
    ok={g.index for g in o.vertex_groups if f' {S} ' in g.name and any(k in g.name for k in('Hand','Finger','Forearm'))}
    bm=bmesh.new();bm.from_mesh(o.data);d=bm.verts.layers.deform.verify()
    bad=[v for v in bm.verts if sum(w for i,w in v[d].items() if i in ok)<.55];bmesh.ops.delete(bm,geom=bad,context='VERTS')
    for v in bm.verts:
        w=v[d];tot=sum(x for i,x in w.items() if i in ok)
        for i in list(w.keys()):
            if i in ok:w[i]=w[i]/tot
            else:del w[i]
    mats=[i for i,x in enumerate(o.data.materials) if 'opacity' in x.name];bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in mats],context='FACES')
    bm.to_mesh(o.data);bm.free();print(S,len(o.data.polygons));return o
a,b=side('L'),side('R')
for x in list(bpy.data.objects):
    if x not in(arm,a,b):bpy.data.objects.remove(x)
for o in(a,b):
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.material_slot_remove_unused()
bpy.ops.export_scene.gltf(filepath='game/data/hands.glb',export_format='GLB',export_image_format='WEBP',export_image_quality=85,export_animations=False);print('HANDS',os.path.getsize('game/data/hands.glb'))
