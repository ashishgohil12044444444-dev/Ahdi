import bpy,numpy as np,math
d=np.load('brook2.npz'); v,f,mi,col,c,cn,lo,hi=[d[k] for k in('v','f','mi','col','c','cn','lo','hi')]
bpy.ops.wm.read_factory_settings(use_empty=True)
P=v[f].mean(1); s=(hi-lo).max(1); mid=(lo+hi)/2; A=np.array([-4620,-4620]); B=np.array([-3380,-3480])
keep=(s>4)&((mid[:,:2]>A)&(mid[:,:2]<B)).all(1)&(s<2600)
big=(s>=2600); k=(keep[c]|big[c])&((P[:,:2]>A-300)&(P[:,:2]<B+300)).all(1)
f=f[k]; mi=mi[k]; c=c[k]; n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); ar=np.linalg.norm(n,axis=1); ok=ar>1e-4; f,mi,c,n=f[ok],mi[ok],c[ok],n[ok]; nz=np.abs(n[:,2])/np.linalg.norm(n,axis=1)
C=col[mi,:3].copy(); tx=col[mi,4]>0; h=(hi-lo)[c]; flat=(h[:,2]<3)&(h[:,:2].max(1)>40)
C[tx&flat]=[.09,.095,.11]; C[tx&~flat]=[.62,.55,.45]; al=col[mi,3]<1; C=np.minimum(C,.62); C[al]=[.35,.6,.8]
print('B polys',len(f),'tx',tx.sum(),'flat',(tx&flat).sum()); q=(C**.45*7).round()/7; pal,pi=np.unique(q,axis=0,return_inverse=True); pi=pi.ravel()
u,f2=np.unique(f,return_inverse=True); f2=f2.reshape(-1,3); S=.34; V=(v[u]-np.array([-4000,-4050,553]))*S; g=np.median(V[:,2]); 
me=bpy.data.meshes.new('b'); me.from_pydata(V.tolist(),[],f2.tolist())
for i,p in enumerate(pal): m=bpy.data.materials.new(str(i)); me.materials.append(m)
me.polygons.foreach_set('material_index',pi); o=bpy.data.objects.new('brook',me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.01); bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(4),delimit={'MATERIAL'}); bpy.ops.object.mode_set(mode='OBJECT'); print('B dissolved',len(o.data.polygons),len(o.data.vertices))
t=o.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); print('B tris',len(o.data.polygons)); 
R=125000/len(o.data.polygons)
if R<1: t=o.modifiers.new('d','DECIMATE'); t.ratio=R; bpy.ops.object.modifier_apply(modifier='d')
me=o.data; z=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',z); z=z.reshape(-1,3); print('B final',len(me.polygons),z.min(0).round(1),z.max(0).round(1),np.percentile(z[:,2],[5,25,50,75,95]).round(2))
pm=np.empty(len(me.polygons),int); me.polygons.foreach_get('material_index',pm); a=me.color_attributes.new('Color','BYTE_COLOR','CORNER'); cc=np.ones((len(me.loops),4)); cc[:,:3]=np.repeat(pal[pm]**2.2,3,axis=0); a.data.foreach_set('color',cc.ravel()); me.materials.clear(); m=bpy.data.materials.new('map'); m.use_nodes=True; nt=m.node_tree; x=nt.nodes.new('ShaderNodeVertexColor'); x.layer_name='Color'; nt.links.new(x.outputs[0],nt.nodes['Principled BSDF'].inputs[0]); me.materials.append(m)
bpy.ops.export_scene.gltf(filepath='../lib/brook.glb',export_format='GLB',export_normals=False,export_texcoords=False,export_yup=True); print('B ok')
