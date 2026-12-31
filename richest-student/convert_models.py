import bpy,sys,os,glob
TX=None
if sys.argv[-1].startswith('tex='): TX=dict(q.split(':') for q in sys.argv.pop()[4:].split('|'))
s,o=sys.argv[-2:]; bpy.context.preferences.filepaths.use_scripts_auto_execute=False
e=s.lower().rsplit('.',1)[1]
if e=='blend': bpy.ops.wm.open_mainfile(filepath=s,use_scripts=False,load_ui=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if e=='fbx':
        try: bpy.ops.wm.fbx_import(filepath=s)
        except Exception as x: print('fbx2',x); bpy.ops.import_scene.fbx(filepath=s)
    elif e=='obj': bpy.ops.wm.obj_import(filepath=s)
    elif e in('glb','gltf'): bpy.ops.import_scene.gltf(filepath=s)
root=os.path.abspath(s).split('/up_ty/')[0]+'/up_ty/'+os.path.abspath(s).split('/up_ty/')[1].split('/')[0]
P={os.path.basename(p).lower():p for p in glob.glob(glob.escape(root)+'/**/*',recursive=True) if p.lower().endswith(('png','jpg','jpeg'))}
for i in bpy.data.images:
    if i.type!='IMAGE' or i.source!='FILE': continue
    if not i.packed_file and not os.path.exists(bpy.path.abspath(i.filepath)):
        q=P.get(os.path.basename(i.filepath.replace('\\','/')).lower()); print('  missing',i.filepath,'->',q)
        if q: i.filepath=q; i.reload()
    if i.size[0]>1024: k=1024/max(i.size); i.scale(max(1,int(i.size[0]*k)),max(1,int(i.size[1]*k)))
if TX:
    mt=[m for m in bpy.data.materials if m.users and m.name.lower()!='glass']
    if not mt:
        mt=[bpy.data.materials.new('main')]
        for x in bpy.data.objects:
            if x.type=='MESH': x.data.materials.clear(); x.data.materials.append(mt[0])
    for m in mt:
        m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); b=nt.nodes.new('ShaderNodeBsdfPrincipled'); u=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0],u.inputs[0]); b.inputs['Roughness'].default_value=.7
        for k,f in TX.items():
            i=bpy.data.images.load(root+'/textures/'+f); z=max(i.size)
            if z>1024: i.scale(int(i.size[0]*1024/z),int(i.size[1]*1024/z))
            t=nt.nodes.new('ShaderNodeTexImage'); t.image=i; nt.links.new(t.outputs[0],b.inputs[k])
import mathutils
lo=[1e9]*3;hi=[-1e9]*3;n=0
bpy.context.view_layer.update()
M=[x for x in bpy.context.scene.objects if x.type=='MESH']
for x in M:
    n+=len(x.data.polygons)
    for c in x.bound_box:
        v=x.matrix_world@mathutils.Vector(c); lo=[min(a,b) for a,b in zip(lo,v)]; hi=[max(a,b) for a,b in zip(hi,v)]
print('OK',os.path.basename(o),'size',[round(b-a,2) for a,b in zip(lo,hi)],len(M),'obj',n,'faces |',', '.join(x.name for x in sorted(M,key=lambda x:-len(x.data.polygons))[:14]))
print('   mats',', '.join(f"{m.name}{'*' if m.use_nodes and any(q.type=='TEX_IMAGE' and q.image for q in m.node_tree.nodes) else ''}" for m in bpy.data.materials if m.users)[:500])
bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_apply=True,use_visible=False,export_cameras=False,export_lights=False,export_animations=e!='blend' and False)
