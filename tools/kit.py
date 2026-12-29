# Shared modelling kit for the shops: scene.py's helpers plus plain colours that end up in the vertices, so a shop needs very few materials.
S0=open('tools/scene.py').read()
exec(S0[:S0.index('# --- shell')])
_i=S0.index('def join(');exec(S0[_i:S0.index('A=join(' if 'A=join(' in S0[_i:] else "a=join(A",_i)])
PM={}
CLS=dict(matte=(.85,0),semi=(.45,0),gloss=(.16,0),metal=(.28,1),glow=(.5,0))
def K(r,g,b,cls='semi'):
    n=f'p_{r:.3f}_{g:.3f}_{b:.3f}_{cls}'
    if n not in M:
        ro,me=CLS[cls];M[n]=mat(n,col=(r,g,b),rough=ro,metal=me,emit=(r,g,b) if cls=='glow' else None,es=4 if cls=='glow' else 0);PM[n]=((r,g,b),cls)
    return n
def shared(cls):
    n='v_'+cls
    if n in bpy.data.materials:return bpy.data.materials[n]
    ro,me=CLS[cls];m=mat(n,rough=ro,metal=me);nt=m.node_tree;b=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';nt.links.new(a.outputs[0],b.inputs['Base Color'])
    if cls=='glow':nt.links.new(a.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=4
    return m
def collapse(o): # plain colours go into the vertices; what is left is one material per finish and one per texture
    me=o.data;ca=me.color_attributes.get('Col') or me.color_attributes.new('Col','FLOAT_COLOR','CORNER');me.color_attributes.active_color=ca;old=[m.name if m else '' for m in me.materials];new=[];ix=[];col=[]
    for n in old:
        q=n.split('.0')[0] if n.startswith('v_') else n
        if n in PM:m=shared(PM[n][1]);c=PM[n][0]
        else:m=bpy.data.materials.get(n);c=None
        if m not in new:new.append(m)
        ix.append(new.index(m));col.append(c)
    pi=[p.material_index for p in me.polygons]
    for p,i in zip(me.polygons,pi):
        if col[i] is not None:
            for l in p.loop_indices:ca.data[l].color=(*col[i],1)
        elif not old[i].startswith('v_'):
            for l in p.loop_indices:ca.data[l].color=(1,1,1,1)
    me.materials.clear()
    for m in new:me.materials.append(m)
    for p,i in zip(me.polygons,pi):p.material_index=ix[i]
    return o
def ball(m,x,y,z,r,n=12,sz=1):return lathe(m,[(r*math.sin(PI*i/(n//2)),-r*sz*math.cos(PI*i/(n//2))) for i in range(n//2+1)],x,y,z,n)
def torus(m,x,y,z,R,r,n=16,k=6,rot=None):
    a=[(R+r*math.cos(2*PI*i/k),r*math.sin(2*PI*i/k)) for i in range(k+1)];return lathe(m,a,x,y,z,n,rot=rot,crease=80)
def coll(fn): # everything fn models, as a list
    global GRP;s=GRP;GRP=[];fn();r=GRP;GRP=s;return r
