import bpy,sys,os,glob
s,o,job=sys.argv[-3:]; bpy.context.preferences.filepaths.use_scripts_auto_execute=False
if s.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=s,use_scripts=False,load_ui=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try: bpy.ops.wm.fbx_import(filepath=s)
    except Exception as x: print('fbx2',x); bpy.ops.import_scene.fbx(filepath=s)
root=os.path.dirname(s)
print(job,'OBJ',[(x.name,x.type,len(x.data.polygons) if x.type=='MESH' else '',[round(v,2) for v in x.dimensions]) for x in bpy.data.objects][:40]); print('MATS',[m.name for m in bpy.data.materials if m.users]); print('ACT',[(a.name,[round(v) for v in a.frame_range]) for a in bpy.data.actions])
def mat(m,tex,**k):
    m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); b=nt.nodes.new('ShaderNodeBsdfPrincipled'); u=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0],u.inputs[0]); b.inputs['Roughness'].default_value=.7; b.inputs['Metallic'].default_value=0
    if tex:
        i=bpy.data.images.load(tex,check_existing=True); z=max(i.size)
        if z>1024: i.scale(int(i.size[0]*1024/z),int(i.size[1]*1024/z))
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=i; nt.links.new(t.outputs[0],b.inputs['Base Color'])
if job=='bld':
    T={os.path.basename(f)[:-14].lower():f for f in glob.glob(root+'/*_BaseColor.png')}
    import re
    for m in bpy.data.materials:
        if not m.users: continue
        n=re.sub(r'\.\d+$','',m.name).lower(); z=re.fullmatch(r't_b(\d)base_(gray|white)',n); q=[k for k in T if z and k.startswith(f'building{z[1]}_{z[2]}_t_b{z[1]}base')] or [k for k in T if k.endswith(n)] or [k for k in T if n.replace('t_','') in k]; q.sort(key=lambda k:'gray' in k); print('  ',m.name,'->',q); mat(m,T[q[0]] if q else None)
if job=='mon':
    f=glob.glob(os.path.dirname(root)+'/textures/*albedo*')[0]
    for m in bpy.data.materials: 
        if m.users: mat(m,f)
if job=='mon': bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_animations=True,export_image_format='JPEG',export_jpeg_quality=88)
else:
    for x in list(bpy.data.objects):
        if x.type=='MESH' and len(x.data.polygons)>60000: d=x.modifiers.new('d','DECIMATE'); d.ratio=60000/len(x.data.polygons)
    bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_apply=True,export_cameras=False,export_lights=False,export_animations=False,export_image_format='JPEG',export_jpeg_quality=88)
print('SIZE',os.path.getsize(o)//1000,'K')
