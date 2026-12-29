import bpy,bmesh,os,math
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='repos/glTF-Sample-Assets/Models/CarConcept/glTF/CarConcept.gltf');bpy.context.view_layer.update()
def M(n,c,r,m,e=None,s=0):
    x=bpy.data.materials.new('car_'+n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e:b.inputs['Emission Color'].default_value=(*e,1);b.inputs['Emission Strength'].default_value=s
    return x
mt=dict(paint=M('paint',(1,1,1),.22,.35),door=M('door',(1,1,1),.22,.35),dark=M('dark',(.012,.012,.013),.5,.1),glass=M('glass',(.006,.007,.009),.05,0),rim=M('rim',(.45,.45,.47),.25,1),tire=M('tire',(.014,.014,.014),.85,0),head=M('head',(1,1,1),.2,0,(1,.93,.8),6),tail=M('tail',(.4,.01,.01),.3,0,(1,.03,.02),3))
def kind(o):
    n=o.name;m=o.data.materials[0].name
    if 'Interior' in n or 'Wiper' in n or 'Handle' in n or 'License' in n or 'Brake' in n and 'Wheel' in n or n in('Engine','BodyHoodInterior01','BodyHoodInterior02','BodyHoodUnder') or 'Gasket' in n and 'Shield' in n:return None
    if n.startswith('Mesh_'):return 'tire',1
    if 'Rim' in n:return 'rim',.035
    if m=='Glass' or n in('BodyRoofPanel',):return 'glass',.12
    if 'Headlight' in m:return 'head',1
    if m in('Brakelight','Signallight'):return 'tail',.8
    if n.startswith('BodyDoor') and 'Paint 1' in m and 'Mirror' not in n:return 'door',.2
    if 'Paint 1' in m:return 'paint',.11
    if 'Paint 2' in m or m in('Material_2','Mechanical','Mirror'):return 'dark',.08
    return None
G={}
for o in list(bpy.data.objects):
    if o.type!='MESH':continue
    k=kind(o)
    if not k:continue
    c=o.copy();c.data=o.data.copy();c.parent=None;c.matrix_world=o.matrix_world.copy();bpy.context.scene.collection.objects.link(c);c.data.transform(c.matrix_world);c.matrix_world.identity();me=c.data
    if me.shape_keys:c.shape_key_clear()
    me.materials.clear();me.materials.append(mt[k[0]])
    for p in me.polygons:p.material_index=0
    for l in list(me.uv_layers):me.uv_layers.remove(l)
    for l in list(me.color_attributes):me.color_attributes.remove(l)
    if k[1]<1:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);bm.to_mesh(me);bm.free();x=c.modifiers.new('d','DECIMATE');x.ratio=k[1];bpy.context.view_layer.objects.active=c;bpy.ops.object.select_all(action='DESELECT');c.select_set(True);bpy.ops.object.modifier_apply(modifier='d')
    for p in me.polygons:p.use_smooth=True
    G.setdefault(k[0],[]).append(c)
out=[]
for k,L in G.items():
    bpy.ops.object.select_all(action='DESELECT')
    for c in L:c.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    L[0].name='car_'+k;L[0].data.name='car_'+k
    if k not in('tire','head','tail'):
        x=L[0].modifiers.new('w','WEIGHTED_NORMAL');x.keep_sharp=True
    out.append(L[0]);print(k,sum(len(p.vertices)-2 for p in L[0].data.polygons),[[round(min((v.co[i] for v in L[0].data.vertices)),2),round(max((v.co[i] for v in L[0].data.vertices)),2)] for i in range(3)])
bpy.ops.object.select_all(action='DESELECT')
for o in out:o.select_set(True)
bpy.ops.export_scene.gltf(filepath='game/data/car.glb',export_format='GLB',use_selection=True,export_apply=True,export_animations=False,export_texcoords=False);print('CAR',os.path.getsize('game/data/car.glb'))
