import bpy,sys,math
from mathutils import Matrix,Vector
D='/tmp/claude-0/s/918851586084/scratchpad/sk/dl/new11/'; O='/tmp/claude-0/s/918851586084/scratchpad/sk/dl/lib11/'; n=sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True)
def tex(m,path,col=None,alpha=0,rough=.8):
    m.use_nodes=True; t=m.node_tree; t.nodes.clear(); p=t.nodes.new('ShaderNodeBsdfPrincipled'); u=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(p.outputs[0],u.inputs[0]); p.inputs['Roughness'].default_value=rough
    if path: a=t.nodes.new('ShaderNodeTexImage'); a.image=bpy.data.images.load(path); t.links.new(a.outputs[0],p.inputs[0])
    if col: p.inputs[0].default_value=(*col,1)
def lin(h): return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4)]
def save(anim,mode='ACTIONS'):
    bpy.ops.export_scene.gltf(filepath=O+n+'.glb',export_format='GLB',export_animations=anim,export_animation_mode=mode,export_apply=not anim,export_yup=True,export_normals=True)
def flat():   # all meshes in one place, no parents
    bpy.context.view_layer.update(); ms=[o for o in bpy.data.objects if o.type=='MESH']
    for o in ms:
        dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e); me.transform(o.matrix_world); q=bpy.data.objects.new('_'+o.name,me); bpy.context.collection.objects.link(q)
    for o in list(bpy.data.objects):
        if not o.name.startswith('_'): bpy.data.objects.remove(o)
if n=='wolfs':
    bpy.ops.import_scene.fbx(filepath=D+'stylized-wolf/source/Wolf.fbx')
    for m in bpy.data.materials: tex(m,D+'stylized-wolf/textures/Material_ColorMap.png')
    for a in bpy.data.actions: a.name=a.name.split('|')[-1]
    save(True)
if n=='skycastle':
    bpy.ops.wm.obj_import(filepath=D+'skycastle/source/x/model/SFMC_main.obj')
    for m in bpy.data.materials: tex(m,D+'skycastle/source/x/model/Textures/Main_Pallete.png')
    save(False)
if n=='roads':
    bpy.ops.import_scene.gltf(filepath=D+'modular-city-road-pack-game-ready/source/modular road pack.glb')
    N={'4in 2.001':'cross4','4in 2.002':'long2','4in 2.003':'turnA','4in 2.004':'turnB','4in 2.005':'zebra','4in 2.006':'bend','4in 2.007':'tee','4in 2.008':'straight','4in 2.009':'curveBig','4in 2.010':'curveIn','4in 2.011':'curveOut','4in 2.012':'plainA','4in 2.013':'plainB','Cylinder':'lampArm','Cylinder.001':'lampB','Cylinder.002':'lampC','Cylinder.003':'signA','Cylinder.004':'signB','Cylinder.005':'signC','Plane':'platform','Plane.001':'kerb','Plane.002':'kerbB','Plane.003':'rail','Plane.004':'railLong','Plane.005':'busstop'}
    for o in list(bpy.data.objects):
        if o.name in N:
            bpy.context.view_layer.update(); w=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(w); o.matrix_world=Matrix(); vs=[v.co for v in o.data.vertices]; lo=[min(v[i] for v in vs) for i in range(3)]; hi=[max(v[i] for v in vs) for i in range(3)]; o.data.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))); o.name='r_'+N[o.name]; o.data.name=o.name
    save(False)
if n=='bus':
    bpy.ops.wm.obj_import(filepath=D+'isuzu-erga-mio-bus/source/x/erga.obj'); bpy.ops.object.select_all(action='DESELECT')
    for m in bpy.data.materials: tex(m,D+'isuzu-erga-mio-bus/textures/standard.png',rough=.45)
    save(False)
if n=='cplane':
    bpy.ops.import_scene.fbx(filepath=D+'cartoon-plane/source/Plane.fbx')
    for o in list(bpy.data.objects):
        if o.name in('Cube_3',): bpy.data.objects.remove(o)      # the same body twice
    C={'Body':'f2b21c','Glass':'8ad4f0','Red':'d8342a','Gum':'22242a'}
    for m in bpy.data.materials: tex(m,None,lin(C.get(m.name.split('.')[0],'cccccc')),rough=.5)
    save(True)
if n=='huey':
    bpy.ops.import_scene.fbx(filepath=D+'bell-huey-helicopter/source/Bell Huey.fbx')
    for m in bpy.data.materials:
        if m.name.startswith('Glass'): tex(m,None,lin('9fc4d8'),rough=.15)
        else: tex(m,D+'bell-huey-helicopter/textures/HueyTXTR3.png')
    save(True,'ACTIVE_ACTIONS')
if n in('hairlayers','hairpony'):
    p='long-hair-cut-in-layers-with-bones/source/Hair1.fbx' if n=='hairlayers' else 'wavy-white-ponytail-with-bones/source/Ponytail for fbx.fbx'; t='long-hair-cut-in-layers-with-bones/textures/Hair31_diff.png' if n=='hairlayers' else 'wavy-white-ponytail-with-bones/textures/Part1_diff.png'
    bpy.ops.import_scene.fbx(filepath=D+p); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; print('bones',[(b.name,[round(x,2) for x in arm.matrix_world@b.head_local]) for b in arm.data.bones][:3]); arm.data.pose_position='REST'
    for m in bpy.data.materials: tex(m,D+t); print('mat',m.name)
    flat(); save(False)
if n=='paper':
    bpy.ops.wm.open_mainfile(filepath=D+'paperbox-guy-free-3d-character-model-game/source/PaperboxGuy_Release1.blend',use_scripts=False)
    for o in list(bpy.data.objects):
        if o.type in('LIGHT','CAMERA') or o.name.startswith('Ground'): bpy.data.objects.remove(o)
    for m in bpy.data.materials: tex(m,D+'paperbox-guy-free-3d-character-model-game/textures/PaperboxGuy_d.png')
    for a in bpy.data.actions: a.name=a.name.split('_')[-1]
    save(True)
if n=='train':
    bpy.ops.import_scene.gltf(filepath=D+'train/source/train.glb'); flat(); save(False)
for o in bpy.data.objects:
    if o.type=='MESH' and len(bpy.data.objects)<8: vs=[o.matrix_world@v.co for v in o.data.vertices]; print('##',o.name,[round(min(v[i] for v in vs),2) for i in range(3)],[round(max(v[i] for v in vs),2) for i in range(3)])
