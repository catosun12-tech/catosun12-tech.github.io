# samples Rocketbox clips -> compact int16 quaternion tracks
import bpy,sys,glob,json,numpy as np,os
from mathutils import Matrix
out=sys.argv[1];files=sys.argv[2:]
C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
FPS=20
for f in files:
    nm=os.path.basename(f)[:-8]
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=f)
    sc=bpy.context.scene
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];help_=bpy.data.objects.get('MotionExtractionHelper')
    act=arm.animation_data.action;a,b=act.frame_range;sfps=30
    maxs={'drink_drinking':30,'sit_chair_idle_neutral_01':14,'dancing_silly':16}.get(nm[2:],11)
    n=int(min((b-a)/sfps,maxs)*FPS)+1
    face=('Eye','Jaw','Lip','Tongue','Mouth','Masseter','Caninus','Cheek','brow','Nose','Nub','Toe0Nub')
    bones=[p for p in arm.pose.bones if not any(x in p.name for x in face)]
    assert bones[0].name=='Bip01 Pelvis',bones[0].name
    Q=np.zeros((n,len(bones),4));P=np.zeros((n,3));H=np.zeros((n,3))
    for i in range(n):
        t=a+i*sfps/FPS;sc.frame_set(int(t),subframe=t-int(t))
        for j,p in enumerate(bones):
            M=(C@arm.matrix_world@p.matrix) if j==0 else (p.parent.matrix.inverted()@p.matrix)
            q=M.to_quaternion().normalized();v=np.array([q.x,q.y,q.z,q.w])
            if i and np.dot(v,Q[i-1,j])<0:v=-v
            Q[i,j]=v
            if j==0:P[i]=M.translation[:]
        if help_:H[i]=(C@help_.matrix_world).translation[:]
    np.savez_compressed(f'{out}/{nm}.npz',q=Q,p=P,h=H,b=[p.name for p in bones])
    print('OK',nm,n,'len',round((b-a)/30,1),'pelvis',P[0].round(2),P[-1].round(2),'help',H[0].round(2),H[-1].round(2),flush=True)
