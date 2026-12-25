import bpy,math
L='../lib/'
def go(src,dst,ratio={}):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        if len(o.data.polygons)>4000:
            bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0001); bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(3),delimit={'MATERIAL','UV'} if dst=='brainrot' else {'MATERIAL'}); bpy.ops.object.mode_set(mode='OBJECT'); t=o.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); print('S',o.name,len(o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=L+dst+'.glb',export_format='GLB',export_yup=True)
go('../ch/snow/village.glb','village'); go('../ch/map/map.glb','brainrot')
