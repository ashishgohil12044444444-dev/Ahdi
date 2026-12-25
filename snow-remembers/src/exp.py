import sys;sys.path.insert(0,'bpyenv')
import bpy
from mathutils import Matrix,Vector
R='./'
if sys.argv[-1]=='v':
    bpy.ops.wm.open_mainfile(filepath=R+'chars/village/x/Low Poly Winter Village.blend',use_scripts=False,load_ui=False)
    keep={'Ground','House1','House2','House3','House4','House5','Lighting pole','Tree','Tree.001','Tree.036'}
    for o in list(bpy.data.objects):
        if o.name not in keep: bpy.data.objects.remove(o); continue
        o.data=o.data.copy(); o.data.transform(o.matrix_world); o.matrix_world=Matrix()
        if o.name!='Ground':
            v=[x.co for x in o.data.vertices]; c=Vector(((min(p.x for p in v)+max(p.x for p in v))/2,(min(p.y for p in v)+max(p.y for p in v))/2,min(p.z for p in v))); o.data.transform(Matrix.Translation(-c))
    for m in bpy.data.materials:
        b=m.node_tree and next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None); print(m.name,[round(x,2) for x in b.inputs['Base Color'].default_value] if b else None,round(b.inputs['Emission Strength'].default_value,2) if b else '')
    bpy.ops.export_scene.gltf(filepath=R+'ch/snow/village.glb',export_apply=True,export_cameras=False,export_lights=False)
else:
    bpy.ops.wm.open_mainfile(filepath=R+'chars/puppy/source/ChibiPuppySketchfab.blend',use_scripts=False,load_ui=False)
    a=bpy.data.objects['Armature']; a.data.pose_position='REST'
    dg=bpy.context.evaluated_depsgraph_get()
    for o in list(bpy.data.objects):
        if o.type in('CAMERA','LIGHT','CURVE'): bpy.data.objects.remove(o)
    for o in bpy.data.objects:
        if o.type!='MESH': continue
        for m in o.modifiers:
            if m.type=='ARMATURE': m.show_viewport=False
            if m.type=='SUBSURF': m.levels=2 if o.name!='Plane' else 1
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type!='MESH': continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); vg=[g.name for g in o.vertex_groups]
        am=[m.name for m in o.modifiers if m.type=='ARMATURE']; o.modifiers.clear(); o.data=me; m=o.modifiers.new('A','ARMATURE'); m.object=a
        print(o.name,len(me.vertices),vg)
    for m in bpy.data.materials:
        b=m.node_tree and next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None); print(m.name,[round(x,2) for x in b.inputs['Base Color'].default_value] if b else [n.type for n in m.node_tree.nodes] if m.node_tree else tuple(m.diffuse_color))
    bpy.ops.export_scene.gltf(filepath=R+'ch/snow/puppy.glb',export_cameras=False,export_lights=False,export_animations=False)
