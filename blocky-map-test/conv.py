import sys,os,glob; sys.path.insert(0,'bpyenv')
import bpy,numpy as np
D='/tmp/claude-0/s/918851586084/scratchpad/map_in/'; tx={os.path.basename(p):p for p in glob.glob(D+'textures/*')}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=D+'source/Steal a Brainrot Map.fbx')
for i in list(bpy.data.images):
    n=os.path.basename(i.filepath).replace(' ','_'); p=tx.get(n)
    if not p: print('missing',n,'-> (5)'); p=tx['Roblox_Stud_Texture_(5).png']
    i.filepath=p; i.reload(); i.pack()
for m in bpy.data.materials:
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if b: 
        l=b.inputs['Base Color'].links; print(m.name,'linked' if l else 'flat', l[0].from_node.type if l else '', [round(v,2) for v in b.inputs['Alpha'].default_value] if hasattr(b.inputs['Alpha'].default_value,'__len__') else round(b.inputs['Alpha'].default_value,2)); b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=1
for o in list(bpy.data.objects):
    if o.type!='MESH': print('light',o.name,o.data.type,[round(v,2) for v in o.location]); bpy.data.objects.remove(o)
for o in bpy.data.objects:
    uv=np.zeros(len(o.data.loops)*2,np.float32); o.data.uv_layers[0].data.foreach_get('uv',uv); print(o.name,'uv',uv.min().round(2),uv.max().round(2))
bpy.ops.export_scene.gltf(filepath='map/map.glb',export_format='GLB'); 
