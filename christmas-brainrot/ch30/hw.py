import sys,os,json; sys.path.insert(0,'bpyenv')
import bpy,numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='ch30/cast.glb')
o=bpy.data.objects['sahur']; bpy.context.view_layer.objects.active=o
for x in list(bpy.data.objects):
    if x!=o: bpy.data.objects.remove(x)
o.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(o.data); bm.free(); me=o.data
v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); print(len(v),v.min(0).round(3),v.max(0).round(3))
# geodesic distance from the finger tips separates arm from torso
e=np.zeros(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); d=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1); n=len(v); G=csr_matrix((np.r_[d,d],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n))
r=(v[:,0]>.17)&(v[:,2]<.45)&(v[:,2]>.3); t=np.where(r)[0][np.argmin(v[r,2])]; D=dijkstra(G,indices=t); 
for a in np.arange(0,.62,.03):
    m=(D>=a)&(D<a+.03); q=v[m]; print(round(a,2),m.sum(),q.mean(0).round(3),np.ptp(q,axis=0).round(3))
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
J=dict(hip=((0,0,.42),(0,0,.52),.09),ch=((0,0,.55),(0,0,.72),.12),hd=((0,0,.79),(0,0,.98),.07),tL=((.065,0,.41),(.095,0,.26),.055),sL=((.1,0,.24),(.1,-.03,.03),.05),tR=((-.065,0,.41),(-.095,0,.26),.055),sR=((-.1,0,.24),(-.1,-.03,.03),.05))
names=['hip','ch','hd','uL','fL','uR','fR','tL','sL','tR','sR']; W=np.zeros((n,len(names))); 
def seg(p,a,b): a=np.array(a);b=np.array(b);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1)
for k,(a,b,rad) in J.items(): W[:,names.index(k)]=np.maximum(seg(v,a,b),.002)**-5*rad**5
# keep each leg on its own side
W[v[:,0]>.004,names.index('tR')]=0;W[v[:,0]>.004,names.index('sR')]=0;W[v[:,0]<-.004,names.index('tL')]=0;W[v[:,0]<-.004,names.index('sL')]=0
W[v[:,2]>.79,:]*=0; W[v[:,2]>.79,2]=1
W/=W.sum(1,keepdims=True); tot=np.zeros(n)
A=(G>0).astype(float); A=A.multiply(1/np.asarray(A.sum(1)).ravel()[:,None]).tocsr()
for s,u,f in((1,'uL','fL'),(-1,'uR','fR')):
    x=v[:,0]*s; r=(x>.17)&(v[:,2]<.45)&(v[:,2]>.3); t=np.where(r)[0][np.argmin(v[r,2])]; D=dijkstra(G,indices=t)
    low=D<.285; th=np.interp(v[:,2],[.6,.66,.74],[.14,.13,.112]); arm=np.where(low,1.,S(x,th-.03,th+.03)*(v[:,2]<.8)*(v[:,2]>.5)); print(u,low.sum(),v[low].min(0).round(3),v[low].max(0).round(3))
    for _ in range(3): arm=np.where(D<.24,1,.4*arm+.6*(A@arm))
    fo=1-S(v[:,2],.455,.545); fo=np.where(arm>.5,fo,0)
    for _ in range(2): fo=.5*fo+.5*(A@fo)
    W*=(1-arm)[:,None]; W[:,names.index(u)]+=arm*(1-fo); W[:,names.index(f)]+=arm*fo
W/=W.sum(1,keepdims=True)
json.dump(dict(n=names,p=np.c_[v[:,0],v[:,2],-v[:,1]].round(5).ravel().tolist(),w=W.round(4).ravel().tolist()),open('ch30/sahur_w.json','w')); print('saved')
