import sys; sys.path.insert(0,'bpyenv')
import bpy,numpy as np,trimesh,math
from mathutils import Quaternion,Vector,Matrix
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
m=trimesh.load('tex_7_380.glb',force='mesh',process=False); V=np.array(m.vertices); F=np.array(m.faces); UV=np.array(m.visual.uv)
cx=-.063; J={'hips':(cx,.84,.09),'spine':(cx,.95,.09),'chest':(cx,1.10,.08),'neck':(cx,1.34,.08),'head':(cx,1.42,.09),'top':(cx,1.68,.09)}
for s,n in((1,'L'),(-1,'R')):
    J.update({'arm'+n:(cx+s*.135,1.27,.07),'fore'+n:(cx+s*.205,1.02,.09),'hand'+n:(cx+s*.215,.82,.165),'fing'+n:(cx+s*.205,.70,.175),'leg'+n:(cx+s*.075,.80,.09),'shin'+n:(cx+s*.10,.44,.10),'foot'+n:(cx+s*.13,.10,.10),'toe'+n:(cx+s*.145,.03,.24),'coat'+n:(cx+s*.12,.80,.08),'coat2'+n:(cx+s*.20,.40,.06)})
J.update({'hair':(cx,1.30,.0),'hair2':(cx,1.12,-.04),'hair3':(cx,.92,-.07)})
B=[('hips','spine',None),('spine','chest','hips'),('chest','neck','spine'),('neck','head','chest'),('head','top','neck'),('hair','hair2','head'),('hair2','hair3','hair')]
for n in 'LR': B+=[('arm'+n,'fore'+n,'chest'),('fore'+n,'hand'+n,'arm'+n),('hand'+n,'fing'+n,'fore'+n),('leg'+n,'shin'+n,'hips'),('shin'+n,'foot'+n,'leg'+n),('foot'+n,'toe'+n,'shin'+n),('coat'+n,'coat2'+n,'hips')]
B+=[('sword',None,'hips')]; J['sword']=(cx+.17,.90,.2); ID={b[0]:i for i,b in enumerate(B)}
ss=lambda x,a,b:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
def seg(P,a,b): a,b=np.array(a),np.array(b); t=np.clip((P-a)@(b-a)/((b-a)@(b-a)),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
x,y,z=V.T; W=np.zeros((len(V),len(B)))
def put(name,w): W[:,ID[name]]+=w
R=1-W.sum(1)
SA,SB=np.array([.3393,.3989,-.4741])+[0,-.012,.012],np.array([.0137,1.0925,.4643]); t=(V-SA)@(SB-SA)/((SB-SA)@(SB-SA)); d=np.linalg.norm(V-SA-t[:,None]*(SB-SA),axis=1); sw=(d<.036)&(t>-.03)&(t<1.03)&((t<.62)|(t>.70)); put('sword',sw*1.)
R=1-W.sum(1)
for s,n in((1,'L'),(-1,'R')):
    X=(x-cx)*s; bd=np.interp(y,[.60,.70,.82,1.0,1.18,1.30],[.19,.158,.162,.148,.125,.12]); zb=np.interp(y,[.7,.82,1.0,1.2],[.05,.03,-.03,-.05]); w=ss(X-bd,-.012,.018)*ss(z,zb-.02,zb+.02)*ss(y,.665,.69)*(1-ss(y,1.26,1.36))*R
    hairy=(y>.86)&(z<-.015); w=w*(~hairy)
    k1=ss(y,.97,1.07); k2=ss(y,.79,.85); put('arm'+n,w*k1); put('fore'+n,w*(1-k1)*k2); put('hand'+n,w*(1-k1)*(1-k2))
R=1-W.sum(1)
hw=ss(-(z-np.interp(y,[.9,1.1,1.3,1.4],[-.035,-.03,-.02,-.0])),0,.03)*ss(y,.90,.95)*(1-ss(y,1.34,1.42))*R; k=ss(y,1.06,1.18); put('hair',hw*k); put('hair2',hw*(1-k)); R=1-W.sum(1)
lo=1-ss(y,.76,.88)
for s,n in((1,'L'),(-1,'R')):
    side=ss((x-cx)*s,-.02,.02); a,b,c=J['leg'+n],J['shin'+n],J['foot'+n]; dl=np.minimum(seg(V,a,b),seg(V,b,c)); inl=np.maximum(1-ss(dl,.078,.10),1-ss(y,.36,.40)); w=lo*side*R
    kh=ss(y,.40,.49); ka=ss(y,.08,.13)
    put('leg'+n,w*inl*kh); put('shin'+n,w*inl*(1-kh)*ka); put('foot'+n,w*inl*(1-kh)*(1-ka)); c1=ss(-y,-.80,-.5); put('coat'+n,w*(1-inl)*c1); put('hips',w*(1-inl)*(1-c1))
up=(1-lo)*R; a=ss(y,.88,.98); b=ss(y,1.02,1.14); c=ss(y,1.33,1.40); e=ss(y,1.38,1.45); put('hips',up*(1-a)); put('spine',up*a*(1-b)); put('chest',up*b*(1-c)); put('neck',up*c*(1-e)); put('head',up*e)
_,inv=np.unique(V.round(5),axis=0,return_inverse=True); inv=inv.ravel(); n=inv.max()+1; cnt=np.bincount(inv); w=np.stack([np.bincount(inv,W[:,i],n)/cnt for i in range(len(B))],1); f=inv[F]; e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; A=csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); A.data[:]=1; D=1/np.maximum(np.asarray(A.sum(1)).ravel(),1); sv=np.bincount(inv,sw*1.,n)>0
w0=w.copy()
for _ in range(14): w=.5*w+.5*(A@w)*D[:,None]; w[sv]=w0[sv]
w[w<.02]=0; o=np.argsort(-w,1)[:,4:]; np.put_along_axis(w,o,0,1); w/=w.sum(1,keepdims=True); W=w[inv]
bpy.ops.wm.read_factory_settings(use_empty=True); g2b=lambda p:Vector((p[0],-p[2],p[1]))
me=bpy.data.meshes.new('Hero'); me.from_pydata([g2b(p) for p in V],[],F.tolist()); uvl=me.uv_layers.new(name='UV'); li=np.zeros(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',li); uvl.data.foreach_set('uv',np.c_[UV[li,0],UV[li,1]].astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
N=np.array(m.vertex_normals); N=np.c_[N[:,0],-N[:,2],N[:,1]]; me.normals_split_custom_set_from_vertices(N.tolist())
im=bpy.data.images.load(__import__('os').path.abspath('tex_7_380.png')); im.pack(); mt=bpy.data.materials.new('Hero'); mt.use_nodes=True; nt=mt.node_tree; bs=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'); ti=nt.nodes.new('ShaderNodeTexImage'); ti.image=im; nt.links.new(ti.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=1; bs.inputs['Metallic'].default_value=0; me.materials.append(mt)
ob=bpy.data.objects.new('Hero',me); bpy.context.collection.objects.link(ob); ar=bpy.data.armatures.new('Rig'); ao=bpy.data.objects.new('Rig',ar); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for a_,b_,p in B:
    q=ar.edit_bones.new(a_); q.head=g2b(J[a_]); q.tail=g2b(J[b_]) if b_ else g2b(np.array(J[a_])+[-.05,.1,.14]); q.parent=ar.edit_bones[p] if p else None
bpy.ops.object.mode_set(mode='OBJECT')
for i,b_ in enumerate(B):
    vg=ob.vertex_groups.new(name=b_[0]); nz=np.where(W[:,i]>0)[0]
    for u in np.unique(W[nz,i].round(3)): vg.add(nz[W[nz,i].round(3)==u].tolist(),float(u),'REPLACE')
ob.parent=ao; md=ob.modifiers.new('Rig','ARMATURE'); md.object=ao
sc=bpy.context.scene; sc.render.fps=30; ao.animation_data_create()
def pose(fr,rot,loc=(0,0,0)):
    # rot: name -> (pitch about x, yaw about up, roll about forward) in world axes, degrees
    for pb in ao.pose.bones:
        pb.rotation_mode='QUATERNION'; a=[math.radians(v) for v in rot.get(pb.name,(0,0,0))]; q=Quaternion((0,0,1),a[1])@Quaternion((0,-1,0),a[2])@Quaternion((1,0,0),a[0]); r=pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion=r.inverted()@q@r; pb.keyframe_insert('rotation_quaternion',frame=fr)
    pb=ao.pose.bones['hips']; pb.location=pb.bone.matrix_local.to_3x3().inverted()@Vector((loc[0],-loc[2],loc[1])); pb.keyframe_insert('location',frame=fr)
S=math.sin; pi=math.pi
def idle(p):
    b=S(p); s=S(p+.9)
    return {'spine':(.7*b,0,.6*S(p*1)),'chest':(-1.4*b,2*S(p),0),'neck':(.5*b,2*S(p+.4),0),'head':(1.2*S(p+.5),5*S(p+.2),1.5*S(p)),'armL':(1.5*s,0,-1.2-1.0*b),'armR':(1.5*S(p+1.4),0,1.2+1.0*b),'foreL':(-2-1.5*s,0,0),'foreR':(-2-1.5*s,0,0),'hair':(2.0*s,0,2.0*S(p-.6)),'hair2':(3*S(p-.4),0,3*S(p-1.2)),'coatL':(2*S(p-.5),0,1.0*S(p)),'coatR':(2*S(p-.8),0,1.0*S(p)),'sword':(.8*S(p-.3),0,0)},(0,-.003+.003*S(p*2),0)
def walk(p):
    sL,sR=S(p),S(p+pi); K=lambda q:-8-36*max(0,S(q+pi*.5+.35))**1.4; r={'hips':(3,5*sL,1.5*S(p+pi/2)),'spine':(1,-4*sL,0),'chest':(2,-7*sL,0),'neck':(-2,3*sL,0),'head':(-2.5+.8*S(2*p),3*sL,0),'hair':(-4+2*S(2*p-.6),-2*sL,3*S(p-.7)),'hair2':(-6+3*S(2*p-1.4),0,4*S(p-1.3)),'sword':(2*S(2*p-.5),1.5*S(p),0)}
    for n,q,o in(('L',p,1),('R',p+pi,-1)):
        s=S(q); r['leg'+n]=(-24*s-2,0,0); r['shin'+n]=(-K(q),0,0); r['foot'+n]=(-(-24*s-2)*.55+K(q)*.55-3,0,0); r['coat'+n]=(-11*s+4+3*S(2*p-.8),0,-o*2.0); r['arm'+n]=(17*s,0,-o*2.5); r['fore'+n]=(-12+7*s,0,0)
    return r,(0,-.012+.014*math.cos(2*p),0)
for nm,fn,L,st in(('Idle',idle,120,5),('Walk',walk,32,1)):
    ac=bpy.data.actions.new(nm); ac.use_fake_user=True; ao.animation_data.action=ac
    for fr in range(0,L+1,st): pose(fr,*fn(2*pi*fr/L))
    tr=ao.animation_data.nla_tracks.new(); tr.name=nm; stp=tr.strips.new(nm,0,ac); tr.mute=True; ao.animation_data.action=None
bpy.ops.export_scene.gltf(filepath='out/hero.glb',export_format='GLB',export_animation_mode='NLA_TRACKS',export_image_format='JPEG',export_jpeg_quality=92,export_yup=True)
for pb in ao.pose.bones: pb.rotation_quaternion=(1,0,0,0); pb.location=(0,0,0)
bpy.ops.wm.save_as_mainfile(filepath=__import__('os').path.abspath('out/hero.blend'),compress=True); print('ok',len(V),len(F))
