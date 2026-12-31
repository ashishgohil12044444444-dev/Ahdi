import sys; sys.path.insert(0,'bpyenv')
import bpy,numpy as np,math,pickle,os
from mathutils import Quaternion,Vector,Matrix
D=pickle.load(open('parts2.pkl','rb')); B,J=D['B'],D['J']; cx=-.063; ss=lambda x,a,b:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
bpy.ops.wm.read_factory_settings(use_empty=True); g2b=lambda p:Vector((p[0],-p[2],p[1])); sc=bpy.context.scene; sc.render.fps=30
ar=bpy.data.armatures.new('Rig'); ao=bpy.data.objects.new('Rig',ar); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for a_,b_,p in B:
    q=ar.edit_bones.new(a_); q.head=g2b(J[a_]); q.tail=g2b(J[b_]); q.parent=ar.edit_bones[p] if p else None
bpy.ops.object.mode_set(mode='OBJECT')
for nm,(V,F,UV,W),tx in(('Hero',D['body'],'tex_fix.png'),('HeroArms',D['add'],'atlas.png'),('HeroFace',D['face'],'face.png')):
    _,inv=np.unique(V.round(5),axis=0,return_inverse=True); inv=inv.ravel(); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros((inv.max()+1,3)); [np.add.at(N,inv[F[:,k]],fn) for k in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); N=N[inv]
    me=bpy.data.meshes.new(nm); me.from_pydata([g2b(p) for p in V],[],F.tolist()); uvl=me.uv_layers.new(name='UV'); li=np.zeros(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',li); uvl.data.foreach_set('uv',UV[li].astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.normals_split_custom_set_from_vertices(np.c_[N[:,0],-N[:,2],N[:,1]].tolist())
    im=bpy.data.images.load(os.path.abspath(tx)); im.pack(); mt=bpy.data.materials.new(nm); mt.use_nodes=True; nt=mt.node_tree; bs=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'); ti=nt.nodes.new('ShaderNodeTexImage'); ti.image=im; nt.links.new(ti.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=1; bs.inputs['Metallic'].default_value=0; me.materials.append(mt)
    ob=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(ob); W=np.array(W); W[W<.02]=0; o=np.argsort(-W,1)[:,4:]; np.put_along_axis(W,o,0,1); W/=W.sum(1,keepdims=True)
    for i,b_ in enumerate(B):
        nz=np.where(W[:,i]>0)[0]
        if len(nz)==0: continue
        vg=ob.vertex_groups.new(name=b_[0]); rw=W[nz,i].round(3)
        for u in np.unique(rw): vg.add(nz[rw==u].tolist(),float(u),'REPLACE')
    ob.parent=ao; md=ob.modifiers.new('Rig','ARMATURE'); md.object=ao
ao.animation_data_create(); PB=ao.pose.bones; REST={b.name:b.bone.matrix_local.to_quaternion() for b in PB}
def eul(a): a=[math.radians(v) for v in a]; return Quaternion((0,0,1),a[1])@Quaternion((0,-1,0),a[2])@Quaternion((1,0,0),a[0])
A0=math.radians(40); AX={}
for sd,n in((1,'L'),(-1,'R')):
    d=Vector((sd*math.sin(A0),0,-math.cos(A0))); out=Vector((sd*math.cos(A0),0,math.sin(A0))); AX[n]=(sd,d,-out,Vector((0,-1,0)))
def arms(n,A,Fo,P,curl,out):
    """A upper-arm direction, Fo forearm direction, P palm direction (x = away from body, y up, z forward); curl: 5 finger values 0..1"""
    sd,d,pl,fw=AX[n]; v=lambda a:Vector((sd*a[0],-a[2],a[1])).normalized(); A,Fo,P=v(A),v(Fo),v(P); qa=d.rotation_difference(A); ax=(qa@d).rotation_difference(Fo); qf=ax@qa
    P=(P-Fo*P.dot(Fo)).normalized(); cur=qf@pl; cur=(cur-Fo*cur.dot(Fo)).normalized(); an=math.atan2(cur.cross(P).dot(Fo),cur.dot(P)); qh=Quaternion(Fo,an)@qf
    out['arm'+n]=qa; out['fore'+n]=qa.inverted()@qf; out['hand'+n]=qf.inverted()@qh
    for k,c in zip('timrp',curl):
        for j in range(3):
            b0=Vector(g2b(J[f'{k}{j}{n}'])); b1=Vector(g2b(J[f'{k}{j+1}{n}'])); td=(b1-b0).normalized(); to=pl if k!='t' else (pl*.62-fw*.70-d*.05).normalized(); a=td.cross(to-td*to.dot(td)).normalized(); mx=(78,92,62)[j] if k!='t' else (34,34,48)[j]; out[f'{k}{j}{n}']=Quaternion(a,math.radians(mx*c))
def key(fr,rot,loc):
    for pb in PB:
        pb.rotation_mode='QUATERNION'; q=rot.get(pb.name,Quaternion()); q=q if isinstance(q,Quaternion) else eul(q); r=REST[pb.name]; q=r.inverted()@q@r
        if pb.name in last and last[pb.name].dot(q)<0: q.negate()
        last[pb.name]=q.copy(); pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=fr)
    pb=PB['hips']; pb.location=pb.bone.matrix_local.to_3x3().inverted()@Vector((loc[0],-loc[2],loc[1])); pb.keyframe_insert('location',frame=fr)
last={}; S=math.sin; pi=math.pi
REL=(.25,.16,.22,.27,.32); OPEN=(0,.0,.0,.0,.0); FIST=(.95,.98,1,1,1)
mix=lambda a,b,k:tuple(p+(q-p)*k for p,q in zip(a,b))
DOWN=((.30,-1,.0),(.20,-1,.22),(-1,-.05,.12),REL)
def lerp(P,Q,k): return tuple(mix(a,b,k) for a,b in zip(P,Q))
def idle(p,arm=True):
    b=S(p); s=S(p+.9); r={'spine':(.7*b,0,.6*b),'chest':(-1.4*b,2*b,0),'neck':(.5*b,2*S(p+.4),0),'head':(1.2*S(p+.5),5*S(p+.2),1.5*b),'hair':(2.0*s,0,2.0*S(p-.6)),'hair2':(3*S(p-.4),0,3*S(p-1.2)),'coatL':(2*S(p-.5),0,b),'coatR':(2*S(p-.8),0,b),'sword':(.8*S(p-.3),0,0)}
    if arm:
        for n,h in(('L',0),('R',.5)): q=S(p+h); arms(n,(.30+.015*q,-1,.0+.02*q),(.20+.015*q,-1,.22+.03*q),DOWN[2],tuple(c+.04*S(p+h+i*.5) for i,c in enumerate(REL)),r)
    return r,(0,-.003+.003*S(p*2),0)
def walk(p):
    sL,sR=S(p),S(p+pi); K=lambda q:-8-36*max(0,S(q+pi*.5+.35))**1.4; r={'hips':(3,5*sL,1.5*S(p+pi/2)),'spine':(1,-4*sL,0),'chest':(2,-7*sL,0),'neck':(-2,3*sL,0),'head':(-2.5+.8*S(2*p),3*sL,0),'hair':(-4+2*S(2*p-.6),-2*sL,3*S(p-.7)),'hair2':(-6+3*S(2*p-1.4),0,4*S(p-1.3)),'sword':(2*S(2*p-.5),1.5*S(p),0)}
    for n,q,o in(('L',p,1),('R',p+pi,-1)):
        s=S(q); r['leg'+n]=(-24*s-2,0,0); r['shin'+n]=(-K(q),0,0); r['foot'+n]=(-(-24*s-2)*.55+K(q)*.55-3,0,0); r['coat'+n]=(-11*s+4+3*S(2*p-.8),0,-o*2.0); arms(n,(.30,-1,-.34*s+.02),(.20,-1,.26-.42*s),(-1,-.05,.12),(.35,.38,.42,.46,.5),r)
    return r,(0,-.012+.014*math.cos(2*p),0)

UPH=((.42,-1,.22),(.30,.80,.62),(-.12,.18,1),OPEN); TPO=((1,.0,.0),(1,.02,.03),(0,-1,.0),OPEN)
def hands(p):
    t=p/(2*pi)*8; r,l=idle(p*2,False)
    for n,o in(('L',0),('R',0)):
        P=lerp(DOWN,UPH,ss(t,.1,1.1)); P=lerp(P,TPO,ss(t,5.0,5.9)); P=lerp(P,DOWN,ss(t,7.0,7.9)); c=list(P[3])
        for i in range(5):
            dl=(4-i)*.07; f=ss(t,1.3+dl,1.7+dl)-ss(t,2.3+dl,2.7+dl)+ss(t,3.2,3.5)-ss(t,4.1,4.4); c[i]=c[i]+(FIST[i]-c[i])*f
        arms(n,P[0],P[1],P[2],c,r)
    return r,l
def wave(p):
    r,l=idle(p,True); w=S(p*4); arms('R',(.85,-.42,.42),(.42+.34*w,1,.26),(.0,.12,1),tuple(.05+.06*S(p*4-.8+i*.2) for i in range(5)),r); r['head']=(1,-4,3+1.5*S(p*2)); return r,l
for nm,fn,L,st in(('Idle',idle,120,5),('Walk',walk,32,1),('Hands',hands,240,3),('Wave',wave,120,2)):
    last.clear(); ac=bpy.data.actions.new(nm); ac.use_fake_user=True; ao.animation_data.action=ac
    for fr in range(0,L+1,st): key(fr,*fn(2*pi*fr/L))
    tr=ao.animation_data.nla_tracks.new(); tr.name=nm; tr.strips.new(nm,0,ac); tr.mute=True; ao.animation_data.action=None
for pb in PB: pb.rotation_quaternion=(1,0,0,0); pb.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath='out2/hero.glb',export_format='GLB',export_animation_mode='NLA_TRACKS',export_image_format='JPEG',export_jpeg_quality=92,export_yup=True)
bpy.context.preferences.filepaths.save_version=0; bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out2/hero.blend'),compress=True); print('ok bones',len(B))
