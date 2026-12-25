# four finished people + every dance, walk and idle from "Roblox Characters", all on one bone convention, so any clip fits any of them
exec(open('/tmp/claude-0/s/918851586084/scratchpad/mdl/conv.py').read().split("P=''")[0])
import re
bpy.ops.wm.open_mainfile(filepath=N+'chars/source/x/Roblox Charecters.blend',use_scripts=False); sc=bpy.context.scene
D=bpy.data.objects; ref=D['Mutant Rock']; BN=[b.name for b in ref.data.bones]; rot=lambda m:m.to_quaternion().to_matrix()
for o in D: o.hide_set(False); o.hide_viewport=False
X90=Matrix.Rotation(math.pi/2,3,'X'); Z180=Matrix.Rotation(math.pi,3,'Z'); canon={n:X90@rot(ref.matrix_world@ref.data.bones[n].matrix_local) for n in BN}
def frames(a):   # what this rig's bone frames would be in the shared convention, and the offset to it
    r={}
    for n in BN:
        b=a.data.bones[n]; R=rot(a.matrix_world@b.matrix_local); d=(R@Vector((0,1,0))); c=canon[n]@Vector((0,1,0)); q=c.rotation_difference(d).to_matrix()@canon[n]; r[n]=(R.inverted()@q)
    return r
for n in () and ('mixamorig:LeftArm','mixamorig:LeftUpLeg','mixamorig:Hips','mixamorig:Head'): print('dir',n,{a.name[:9]:[round(x,1) for x in rot(a.matrix_world@a.data.bones[n].matrix_local)@Vector((0,1,0))] for a in D if a.type=='ARMATURE'})
hip=lambda a:(a.matrix_world@a.data.bones['mixamorig:Hips'].head_local)
CH={'guy':('MixPat','MixPat Mesh'),'officer':('Officer.001','Officer_Mesh.003'),'commando':('Special Forces','Special Forces Mesh'),'tactical':('Tactical Charecter','Tactical Main')}
SRC={'dance':'Salsa Dance','clap':'Clapping','creepWalk':'Mutant Rock','bigIdle':'Orc Idel','run':'Running Steady','sitCold':'Sitting Rubbing Arm','sitTalk':'Sitting Talking','strut':'Strut Walk','walk':'Walking Casual','idle':'Warrior Idel','guyMove':'MixPat','commandoMove':'Special Forces'}
# ---- 1 read all clips as world rotations
dg=bpy.context.evaluated_depsgraph_get(); clips={}
for k,s in SRC.items():
    a=D[s]; ctl=len(a.data.bones)>30; U=Matrix.Identity(3) if ctl else Z180@X90; LEG=sum((a.matrix_world@a.data.bones[x].head_local-a.matrix_world@a.data.bones[y].head_local).length for x,y in(('mixamorig:LeftUpLeg','mixamorig:LeftLeg'),('mixamorig:LeftLeg','mixamorig:LeftFoot'))); f0,f1=[int(x) for x in a.animation_data.action.frame_range]; f1=min(f1,f0+300); O=frames(a) if len(a.data.bones)>30 else {n:Matrix.Identity(3) for n in BN}; out=[]
    for f in range(f0,f1+1,2):
        sc.frame_set(f); e=a.evaluated_get(bpy.context.evaluated_depsgraph_get()); W=e.matrix_world; pt=lambda n:U@(W@e.pose.bones['mixamorig:'+n].matrix).translation/LEG; out.append(({n:U@rot(W@e.pose.bones[n].matrix)@O[n] for n in BN},pt('Hips'),min(pt(q).z for q in('LeftFoot','RightFoot','LeftToeBase','RightToeBase'))))
    g=min(q[2] for q in out); n=len(out)-1; A,B=out[0][1],out[-1][1]; go=(B-A).length>.6      # walks stay on the spot
    out=[(r,Vector((h.x-A.x-(B.x-A.x)*i/n*go,h.y-A.y-(B.y-A.y)*i/n*go,h.z-g))) for i,(r,h,_) in enumerate(out)]; clips[k]=out; print('clip',k,len(out),'hip',round(out[0][1].z,2),'go',go,[round(x,2) for x in B-A],'fwd',[round(x,1) for x in out[0][0]['mixamorig:Hips']@Vector((0,0,1))])
sc.frame_set(1)
# ---- 2 rebuild each person on clean bones, 1.7 high, standing on the origin
import json
def person(k):
    a=D[CH[k][0]]; m=D[CH[k][1]]; a.data.pose_position='REST'; bpy.context.view_layer.update(); W=m.matrix_world.copy(); v=[W@q.co for q in m.data.vertices]; lo=[min(q[i] for q in v) for i in range(3)]; hi=[max(q[i] for q in v) for i in range(3)]
    s=1.7/(hi[2]-lo[2]); T=Matrix.Scale(s,4)@Matrix.Translation(Vector((-(hip(a).x),-(hip(a).y),-lo[2]))); O=frames(a); J={n:(T@(a.matrix_world@a.data.bones[n].head_local),rot(a.matrix_world@a.data.bones[n].matrix_local)@O[n],a.data.bones[n].length*a.matrix_world.to_scale().x*s) for n in BN}
    ad=bpy.data.armatures.new(k); ao=bpy.data.objects.new(k,ad); sc.collection.objects.link(ao); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for n in BN:
        eb=ad.edit_bones.new(n); eb.head=(0,0,0); eb.tail=(0,max(J[n][2],.02),0); eb.matrix=Matrix.Translation(J[n][0])@J[n][1].to_4x4()
    for n in BN:
        p=ref.data.bones[n].parent
        if p: ad.edit_bones[n].parent=ad.edit_bones[p.name]
    bpy.ops.object.mode_set(mode='OBJECT')
    me=m.data.copy(); q=bpy.data.objects.new(k+'_mesh',me); sc.collection.objects.link(q); me.transform(T@W)
    if me.shape_keys: q.shape_key_clear()
    d=q.modifiers.new('d','DECIMATE'); d.ratio=.3; bpy.context.view_layer.objects.active=q; bpy.ops.object.modifier_apply(modifier='d'); print('mesh',k,len(q.data.polygons),[g.name for g in q.vertex_groups if g.name not in BN])
    q.parent=ao; q.modifiers.new('a','ARMATURE').object=ao
    for mt in q.data.materials:
        im=[n.image for n in mt.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]; col=[l.from_node.image for l in mt.node_tree.links if l.to_socket.name=='Base Color' and l.from_node.type=='TEX_IMAGE']
        t=mt.node_tree; t.nodes.clear(); p=t.nodes.new('ShaderNodeBsdfPrincipled'); u=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(p.outputs[0],u.inputs[0]); p.inputs['Roughness'].default_value=.8
        if col: x=t.nodes.new('ShaderNodeTexImage'); x.image=col[0]; col[0].scale(512,512) if col[0].size[0]>512 else 0; t.links.new(x.outputs[0],p.inputs[0])
        else: p.inputs[0].default_value=(.03,.05,.07,1)
    return ao,q
P={k:person(k) for k in CH}
# ---- 3 write the clips on the first person's bones
ao=P['guy'][0]; ao.animation_data_create(); LG=sum((ao.data.bones[x].head_local-ao.data.bones[y].head_local).length for x,y in(('mixamorig:LeftUpLeg','mixamorig:LeftLeg'),('mixamorig:LeftLeg','mixamorig:LeftFoot'))); toe=ao.data.bones['mixamorig:LeftToeBase'].head_local.z; hz=ao.data.bones['mixamorig:Hips'].head_local.z; par={n:(ref.data.bones[n].parent.name if ref.data.bones[n].parent else None) for n in BN}
rest={n:ao.data.bones[n].matrix_local.to_3x3() for n in BN}
for pb in ao.pose.bones: pb.rotation_mode='QUATERNION'
for k,out in clips.items():
    act=bpy.data.actions.new(k); ao.animation_data.action=act; act.use_fake_user=True
    for i,(R,hp) in enumerate(out):
        for n in BN:
            p=par[n]; rl=rest[p].inverted()@rest[n] if p else rest[n]; pl=(R[p].inverted()@R[n]) if p else R[n]; ao.pose.bones[n].rotation_quaternion=(rl.inverted()@pl).to_quaternion()
            if i: 
                pq=prev[n]; q=ao.pose.bones[n].rotation_quaternion
                if pq.dot(q)<0: q.negate()
            ao.pose.bones[n].keyframe_insert('rotation_quaternion',frame=1+i*2)
        h=ao.pose.bones['mixamorig:Hips']; h.location=rest['mixamorig:Hips'].inverted()@(hp*LG+Vector((0,0,toe))-ao.data.bones['mixamorig:Hips'].head_local); h.keyframe_insert('location',frame=1+i*2)
        prev={n:ao.pose.bones[n].rotation_quaternion.copy() for n in BN}
    ao.animation_data.action=None
print('acts',[a.name for a in bpy.data.actions if a.name in clips])
0 and json.dump({k:[[round(c,4) for c in hp] for _,hp in o] for k,o in clips.items()},open(R+'mdl/hips.json','w'))
keep=lambda S:[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o not in S]
for a in list(bpy.data.actions):
    if a.name not in clips: bpy.data.actions.remove(a)
def out(name,S,anim):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in S]
    bpy.ops.export_scene.gltf(filepath=O_+name+'.glb',export_format='GLB',use_selection=True,export_animations=anim,export_animation_mode='ACTIONS',export_yup=True,export_force_sampling=False,export_def_bones=False); print('##',name,os.path.getsize(O_+name+'.glb')//1024)
O_='/tmp/claude-0/s/918851586084/scratchpad/lib/'
for k in P: out('p_'+k,P[k],False)
out('p_moves',[P['guy'][0]],True)
