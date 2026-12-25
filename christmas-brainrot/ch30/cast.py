import sys,os; sys.path.insert(0,'bpyenv')
import bpy,numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
S='/tmp/claude-0/s/918851586084/scratchpad/chars/'
bpy.ops.wm.read_factory_settings(use_empty=True); keep=[]
def imp(p):
    b=set(bpy.data.objects); p=S+p; e=p.rsplit('.',1)[1]
    (bpy.ops.import_scene.gltf if e in('gltf','glb') else bpy.ops.wm.obj_import if e=='obj' else bpy.ops.import_scene.fbx)(filepath=p)
    n=[o for o in bpy.data.objects if o not in b]
    for o in n:
        if o.type=='ARMATURE': o.data.pose_position='REST'
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); out=[]
    for o in n:
        if o.type=='MESH' and not o.name.startswith('Icosphere'):
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); out.append((o.name,me))
    for o in n: bpy.data.objects.remove(o)
    return out
def V(me):
    v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); return v.reshape(-1,3)
def setV(me,v):
    me.vertices.foreach_set('co',np.asarray(v,float).ravel()); me.update()
def ex(me,name,mask=None):   # copy of mesh with only masked vertices
    import bmesh; bm=bmesh.new(); bm.from_mesh(me)
    if mask is not None: bmesh.ops.delete(bm,geom=[x for x in bm.verts if not mask[x.index]],context='VERTS')
    r=bpy.data.meshes.new(name); bm.to_mesh(r); bm.free()
    for m in me.materials: r.materials.append(m)
    return r
def add(me,name): o=bpy.data.objects.new(name,me); me.name=name; bpy.context.collection.objects.link(o); keep.append(o)
def comps(me):
    v=V(me); _,iv=np.unique(v.round(4),axis=0,return_inverse=True); iv=iv.ravel(); e=np.zeros(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=iv[e.reshape(-1,2)]; N=iv.max()+1
    return connected_components(csr_matrix((np.ones(len(e)),e.T),(N,N)),directed=False)[1][iv]
rz=lambda v,s: np.c_[-s*v[:,1],s*v[:,0],v[:,2]]     # +-90deg about z
PIV={'head':(0,0,4),'torso':(0,0,2),'aL':(1.5,0,3.5),'aR':(-1.5,0,3.5),'lL':(.5,0,2),'lR':(-.5,0,2)}
def kind(c): return 'head' if c[2]>4 else ('lL' if c[0]>0 else 'lR') if c[2]<1.9 else 'torso' if abs(c[0])<.8 else 'aL' if c[0]>0 else 'aR'
# noob
me=imp('roblox-noob/source/x/scene.gltf')[0][1]; v=rz(V(me),1); print('noob',v.min(0),v.max(0)); v-=np.array([(v[:,0].min()+v[:,0].max())/2,(v[:,1].min()+v[:,1].max())/2,v[:,2].min()]); setV(me,v); 
import bmesh
def exf(me,name,sel):
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[f for f in bm.faces if not sel[f.index]],context='FACES'); r=bpy.data.meshes.new(name); bm.to_mesh(r); bm.free()
    for m in me.materials: r.materials.append(m)
    return r
kf=np.array([kind(np.array(p.center)-np.array(p.normal)*.12) for p in me.polygons])
for k in np.unique(kf): r=exf(me,k,kf==k); q=V(r); print(' ',k,len(q),q.min(0).round(2),q.max(0).round(2)); setV(r,q-np.array(PIV[k])); add(r,'noob_'+k)
HEAD=[(V(o.data).min(0),V(o.data).max(0)) for o in keep if o.name=='noob_head'][0]; print('head',HEAD)
# baller
for n,me in imp('baller-roblox/source/x/Baller (Roblox).obj'):
    v=V(me); v=np.c_[-v[:,0],-v[:,1],v[:,2]]; k={'000':'ball','001':'l','002':'l','003':'a','004':'a','005':'torso','006':'head'}[n[:3]]; c0=(v.min(0)+v.max(0))/2
    if k in('l','a'):
        setV(me,v); A=np.array([p.normal[:] for p in me.polygons]); w=np.array([p.area for p in me.polygons]); ax=[]
        for i in np.argsort(-w):
            if all(abs(A[i]@a)<.2 for a in ax): ax.append(A[i])
            if len(ax)==3: break
        ax=np.array(ax); ex_=np.ptp(v@ax.T,axis=0); z=np.argmax(ex_); rest=[i for i in range(3) if i!=z]; y=rest[np.argmax(abs(ax[rest][:,1]))]; x=[i for i in rest if i!=y][0]
        R=np.array([ax[x]*np.sign(ax[x][0] or 1),ax[y]*np.sign(ax[y][1] or 1),ax[z]*np.sign(ax[z][2] or 1)]); 
        if np.linalg.det(R)<0: R[0]*=-1
        v=v@R.T; v-=(v.min(0)+v.max(0))/2; print('  baller limb',n,np.ptp(v,axis=0).round(2),c0.round(1))
        k=k+('L' if c0[0]>-6.5+(.0) else 'R') if k=='l' else k+('L' if c0[0]>-6.3 else 'R'); v+=np.array([0,0,-1.]) if k[0]=='l' else np.array([0,0,-.5])
    elif k=='ball': v-=c0
    elif k=='torso': v-=c0; v[:,2]+=1
    else: v-=c0; v+=(HEAD[0]+HEAD[1])/2
    setV(me,v); add(me,'baller_'+k); print(' baller',k,v.min(0).round(2),v.max(0).round(2))
# bacon
P=imp('roblox-bacon-hair/source/x/scene.gltf'); A=np.concatenate([V(m) for _,m in P]); A=np.c_[-A[:,0],-A[:,1],A[:,2]]
s=5.05/((V(dict(P)['Object_19'])[:,2].max())-A[:,2].min()); ce=(A[:,:2].min(0)+A[:,:2].max(0))/2
hd=[m for n,m in P if n=='Object_19'][0]; h0=V(hd); ce=-(h0[:,:2].min(0)+h0[:,:2].max(0))/2
N={'Object_7':'head','Object_9':'torso','Object_19':'head2'}
for n,me in P:
    v=V(me); v=np.c_[-v[:,0],-v[:,1],v[:,2]]; v=(v-np.array([*ce,A[:,2].min()]))*s; c=v.mean(0); k=N.get(n) or ('l' if c[2]<2 else 'a')+('L' if c[0]>0 else 'R'); print(' bacon',n,k,v.min(0).round(2),v.max(0).round(2))
    p={'head':(0,0,4),'head2':(0,0,4),'torso':(0,0,2),'aL':(1.15,0,3.65),'aR':(-1.15,0,3.65),'lL':(.5,0,2),'lR':(-.5,0,2)}[k]; setV(me,v-np.array(p)); add(me,'bacon_'+k)
# items on the noob head
I=imp('old-roblox-items/source/x/Old Roblox Items.glb'); man=[m for n,m in I if n=='Mannequins'][0]; mv=V(man); l=comps(man); H=[]
for c in np.unique(l):
    q=mv[l==c]; a,b=q.min(0),q.max(0); print('   man',len(q),a.round(2),b.round(2))
    if len(q)==276: H.append((a,b))
print('mannequin heads',[(a.round(1).tolist(),b.round(1).tolist()) for a,b in H])
for n,me in I:
    if n in('Mannequins','Jadeneck'): continue
    v=V(me); c=(v.min(0)+v.max(0))/2; a,b=min(H,key=lambda h:abs((h[0]+h[1])/2-c)[[0,2]].sum()); k=(HEAD[1]-HEAD[0]).max()/(b-a)[:2].max(); v=(v-(a+b)/2)*k*1.03+(HEAD[0]+HEAD[1])/2; setV(me,v); add(me,'item_'+n.strip().replace(' ','')); print(' item',n,k.round(2),v.min(0).round(2),v.max(0).round(2))
# sahur, furry (metres-free, height 1)
for k,f in(('sahur','sigma-tung-tung-sahur-roblox-bundle-r15/source/Sahur_Low.fbx'),('furry','roblox-furry/source/x/Pink Fur.obj')):
    me=imp(f)[0][1]; v=V(me); v[:,2]-=v[:,2].min(); v/=v[:,2].max(); v[:,0]-=(v[:,0].min()+v[:,0].max())/2; setV(me,v); add(me,k); print(k,v.min(0).round(2),v.max(0).round(2))
# titan, height 1
me=imp('utcm-roblox/source/x/UTCM Roblox.obj')[0][1]; v=rz(V(me),1); v-=np.array([(v[:,0].min()+v[:,0].max())/2,0,v[:,2].min()]); v[:,1]-=v[:,1].min(); s=1/v[:,2].max(); 
mt=np.zeros(len(v),int); 
for p in me.polygons:
    for i in p.vertices: mt[i]=p.material_index
nm=np.array([m.name for m in me.materials])[mt]; L=np.isin(nm,['Part1Mtl']); v[:,1]-=v[L,1].mean(); v[:,0]-=v[L,0].mean(); v*=s; setV(me,v); l=comps(me); g=np.array(['body']*len(v),dtype='U4')
for c in np.unique(l):
    m=l==c
    if nm[m][0]=='Default1Mtl' and m.sum()<400: g[m]='aL' if v[m,0].mean()>0 else 'aR'
g[nm=='Leftcamera1Mtl']='body'
bs='aL' if v[nm=='Blaster1Mtl',0].mean()>0 else 'aR'; g[nm=='Blaster1Mtl']=bs
for k in np.unique(g): r=ex(me,k,g==k); q=V(r); print(' titan',k,q.min(0).round(3),q.max(0).round(3)); add(r,'titan_'+k)
print('blaster',bs)
for o in list(bpy.data.objects):
    if o not in keep: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath='ch30/cast.glb',export_format='GLB',export_materials='EXPORT'); print('ok')
