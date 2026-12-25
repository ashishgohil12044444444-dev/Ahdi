import bpy,sys,os,glob,math
from mathutils import Vector,Matrix
R='/tmp/claude-0/s/918851586084/scratchpad/'; N=R+'new2/'; O=R+'lib/'
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def fbx(p): bpy.ops.import_scene.fbx(filepath=N+p)
def save(n,anim=True,tex='AUTO'):
    bpy.ops.export_scene.gltf(filepath=O+n+'.glb',export_format='GLB',export_animations=anim,export_animation_mode='ACTIONS' if anim else 'ACTIVE_ACTIONS',export_apply=not anim,export_image_format='AUTO',export_yup=True); print('##',n,round(os.path.getsize(O+n+'.glb')/1e6,2),'MB',flush=True)
def tex(m,path,col=None):
    m.use_nodes=True; t=m.node_tree; t.nodes.clear(); p=t.nodes.new('ShaderNodeBsdfPrincipled'); u=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(p.outputs[0],u.inputs[0]); p.inputs['Roughness'].default_value=.8
    if path: a=t.nodes.new('ShaderNodeTexImage'); a.image=bpy.data.images.load(path); t.links.new(a.outputs[0],p.inputs[0])
    if col: p.inputs[0].default_value=(*col,1)
def shrink(k=1024):
    for i in bpy.data.images:
        if i.source!='FILE': continue
        try:
            if max(i.size)>k: s=k/max(i.size); i.scale(int(i.size[0]*s),int(i.size[1]*s)); i.pack()
        except Exception as e: print('img',i.name,e)
def dragon():
    fbx('dragon/source/DragonAnimation.fbx')
    for o in bpy.data.objects:
        if o.type=='MESH':
            bb=[o.matrix_world@v.co for v in o.data.vertices]; print('D',o.name,len(o.data.polygons),[(m.name if m else None,sum(p.material_index==i for p in o.data.polygons)) for i,m in enumerate(o.data.materials)],[g.name for g in o.vertex_groups][:3],[round(min(v[a] for v in bb),2) for a in range(3)],[round(max(v[a] for v in bb),2) for a in range(3)])
        else: print('D',o.type,o.name,o.parent and o.parent.name)
    for m in list(bpy.data.materials): c={'25':(.32,.05,.06),'26':(.75,.45,.2),'27':(.5,.1,.08)}.get(m.name[-2:],(.4,.1,.1)); tex(m,None,c)
    for o in list(bpy.data.objects):
        if o.type=='MESH' and len(o.data.polygons)<10: bpy.data.objects.remove(o)
    save('dragon')
def dog():
    bpy.ops.wm.open_mainfile(filepath=N+'dog/source/GermanShepherdNew.blend',use_scripts=False)
    for o in list(bpy.data.objects):
        if o.type not in('MESH','ARMATURE'): bpy.data.objects.remove(o)
        elif o.type=='MESH': print('dog mods',o.name,[(m.type,m.name) for m in o.modifiers],[m.name for m in o.data.materials],[tuple(round(q,2) for q in m.diffuse_color) for m in o.data.materials])
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        bpy.context.view_layer.objects.active=o; o.hide_set(False)
        for m in list(o.modifiers):
            if m.type=='MIRROR': m.use_mirror_vertex_groups=True; bpy.ops.object.modifier_apply(modifier=m.name); print('mirrored',o.name,len(o.data.vertices))
    save('dog')
def monster():
    fbx('monster/source/monster.fbx'); print('mt',glob.glob(N+'monster/textures/*'))
    a=[p for p in glob.glob(N+'monster/textures/*') if 'lbedo' in p][0]
    for m in bpy.data.materials: tex(m,a)
    for x in list(bpy.data.actions):
        if not x.name.startswith('Armature'): bpy.data.actions.remove(x)
    for o in list(bpy.data.objects):
        if o.type not in('MESH','ARMATURE'): bpy.data.objects.remove(o)
    shrink(1024); save('monster')
def split(name,src,texf,out,bonemap,unit):
    fbx(src); 
    for o in bpy.data.objects:
        if o.type=='ARMATURE': o.data.pose_position='REST'
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); print(name,[(o.name,len(o.data.polygons),[g.name for g in o.vertex_groups],[m.name for m in o.data.materials if m]) for o in bpy.data.objects if o.type=='MESH'])
    for a in bpy.data.objects:
        if a.type=='ARMATURE':
            for b in a.data.bones: print('  b',b.name,[round(x,2) for x in a.matrix_world@b.head_local],[round(x,2) for x in a.matrix_world@b.tail_local])
    for o in bpy.data.objects:
        if o.type=='MESH': v=[o.matrix_world@Vector(c) for c in o.bound_box]; print('  m',o.name,o.parent_type,o.parent_bone,[round(min(q[i] for q in v),2) for i in range(3)],[round(max(q[i] for q in v),2) for i in range(3)])
def woman(): split('woman','woman/source/Roblox Women Rigged.fbx',0,0,0,0)
def cop(): split('cop','cop/source/roblox cop.fbx',0,0,0,0)
def house():
    fbx('medhouse/source/forsketchfab.fbx'); ms=[o for o in bpy.data.objects if o.type=='MESH']
    big=sorted(ms,key=lambda o:-sum(len(p.vertices)-2 for p in o.data.polygons)); print('H',[(o.name,sum(len(p.vertices)-2 for p in o.data.polygons),[m.name for m in o.data.materials if m]) for o in big[:24]]); print('Hm',[(m.name,tuple(round(x,2) for x in m.diffuse_color)) for m in bpy.data.materials])
    for o in ms:
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>1500: d=o.modifiers.new('d','DECIMATE'); d.ratio=max(.12,1200/n)
    save('medhouse',False)
def props():
    bpy.ops.import_scene.gltf(filepath=N+'crate/scene.gltf'); 
    for o in bpy.data.objects:
        if o.type=='MESH': o.name='crate'
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=N+'lantern/source/model.gltf'); new=[o for o in bpy.data.objects if o not in old]; e=bpy.data.objects.new('lantern',None); bpy.context.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    shrink(512); save('props',False)
def dungeon():
    fbx(P); 
P=''
for k in sys.argv[1:]: clear(); globals()[k]()
