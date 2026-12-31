exec(open('/tmp/claude-0/s/918851586084/scratchpad/mdl/conv.py').read().split("P=''")[0])
def mesh(name,vs,faces,uvs,mats,mi,col=None):
    m=bpy.data.meshes.new(name); m.from_pydata([(x,-z,y) for x,y,z in vs],[],faces); u=m.uv_layers.new(name='UVMap')
    for i,q in enumerate(uvs): u.data[i].uv=q
    for k in mats: m.materials.append(k)
    for p,i in zip(m.polygons,mi): p.material_index=i; p.use_smooth=False
    o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def grab(o,f,keep=None):   # -> verts in y-up body units, faces, uvs, material index
    me=o.data; idx={}; vs=[]; fs=[]; us=[]; mi=[]; uv=me.uv_layers.active
    for p in me.polygons:
        if keep and not keep(p): continue
        r=[]
        for l in p.loop_indices:
            v=me.loops[l].vertex_index
            if v not in idx: idx[v]=len(vs); vs.append(tuple(f(me.vertices[v].co)))
            r.append(idx[v]); us.append(tuple(uv.data[l].uv) if uv else (0,0))
        fs.append(r); mi.append(p.material_index)
    return vs,fs,us,mi
def sharp(o):
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    for p in o.data.polygons: p.use_smooth=True
    o.data.set_sharp_from_angle(angle=.6); o.select_set(False)
def cop():
    fbx('cop/source/roblox cop.fbx'); T=N+'cop/textures/'
    M=bpy.data.materials
    for m in list(M): tex(m,T+{'1Mtl':'1_diff.png','Rig1Mtl':'CopHat1_diff.png','Handle1Mtl':'Handle11_diff.png'}.get(m.name,'Body1_diff.png'))
    src={o.name:o for o in bpy.data.objects if o.type=='MESH'}; made=[]
    # part: source, y shift so that the origin sits at the joint
    for n,(s,dy) in {'head':('Cop(epic).002',.6),'hat':('Cop(epic).001',1.05),'torso':('Cop(epic).003',0),'aL':('Cop(epic).005',-.5),'aR':('Cop(epic).004',-.5),'lL':('Cop(epic).006',-1),'lR':('Cop(epic)',-1),'baton':('baton',0),'pistol':('pistol',0)}.items():
        o=src[s]; a=grab(o,lambda c,dy=dy:(c.x,c.y+dy,c.z)); q=mesh('cop_'+n,*a[:3],list(o.data.materials),a[3]); sharp(q); made.append(q)
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    save('cop',False)
def woman():
    fbx('woman/source/Roblox Women Rigged.fbx'); o=[x for x in bpy.data.objects if x.type=='MESH'][0]; W=o.matrix_world.copy(); k=5.2/15.3; g={i.index:i.name for i in o.vertex_groups}; me=o.data
    dom=[g[max(v.groups,key=lambda q:q.weight).group] if v.groups else None for v in me.vertices]; made=[]; m=bpy.data.materials.new('w'); tex(m,None,(.8,.8,.8))
    piv={'Head':('head',0,4,0),'Torso':('torso',0,3,0),'LeftArm':('aL',3.05*k,3.5,0),'RightArm 2':('aR',-3.05*k,3.5,0),'LeftLeg':('lL',1.49*k,2,0),'RightLeg':('lR',-1.49*k,2,0)}
    for b,(n,px,py,pz) in piv.items():
        f=lambda c:(lambda w:(w.x*k-px,w.z*k-py,-w.y*k-pz))(W@c); a=grab(o,f,lambda p:all(dom[v]==b for v in p.vertices)); q=mesh('woman_'+n,*a[:3],[m],[0]*len(a[3])); sharp(q); made.append(q); print(n,[round(min(v[i] for v in a[0]),2) for i in range(3)],[round(max(v[i] for v in a[0]),2) for i in range(3)])
    for x in list(bpy.data.objects):
        if x not in made: bpy.data.objects.remove(x)
    save('woman',False)
def agent():
    bpy.ops.import_scene.gltf(filepath=R+'new/agent/source/agent noob.glb'); bpy.context.view_layer.update(); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    for b in arm.data.bones: print('b',b.name,[round(x,2) for x in arm.matrix_world@b.head_local])
    dg=bpy.context.evaluated_depsgraph_get()

    k=2/.74; J={'body':('torso',0,3,0),'head':('head',0,4,0),'arm.R':('aL',.55*k,3.5,0),'arm.L':('aR',-.55*k,3.5,0),'leg.R':('lL',.19*k,2,0),'leg.L':('lR',-.19*k,2,0),'sword':('sword',.77*k,3.5,0),'jetpack':('jetpack',0,3,0)}; G={}; made=[]
    for o in [o for o in bpy.data.objects if o.type=='MESH' and o.vertex_groups]:
        e=o.evaluated_get(dg); hi=max((e.matrix_world@Vector(c)).z for c in e.bound_box); g={i.index:i.name for i in o.vertex_groups}; c={}
        for q in o.data.vertices:
            if q.groups: n=g[max(q.groups,key=lambda z:z.weight).group]; c[n]=c.get(n,0)+1
        n=max(c,key=c.get) if c else None
        if hi>2.4 or n not in J: continue
        if o.name.startswith('Meshesjetpackcube0021'): n='jetpack'
        me=bpy.data.meshes.new_from_object(e); q=bpy.data.objects.new(o.name+'_c',me); bpy.context.collection.objects.link(q); _,px,py,pz=J[n]; W=e.matrix_world.copy(); me.transform(W); me.transform(Matrix.Translation((-px,0,-py))@Matrix.Scale(k,4)); 
        if len(me.polygons)>3000: d=q.modifiers.new('d','DECIMATE'); d.ratio=.2; bpy.context.view_layer.update(); m2=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.modifiers.clear(); q.data=m2
        G.setdefault(J[n][0],[]).append(q)
    for n,l in G.items():
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in l]; bpy.context.view_layer.objects.active=l[0]
        if len(l)>1: bpy.ops.object.join()
        l[0].name='agent_'+n; made.append(l[0])
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    shrink(256); save('agent',False)
def dungeon():
    fbx('dungeon/source/x/A_dark_underground_d_0716050328_texture_fbx/A_dark_underground_d_0716050328_texture.fbx'); shrink(1024); save('dungeon',False)
def castle():
    bpy.ops.import_scene.fbx(filepath=R+'new/medieval/source/medi2.fbx')
    for m in bpy.data.materials: tex(m,R+'new/medieval/textures/medi2.jpeg')
    shrink(1024); save('castle',False)
def city():
    bpy.ops.import_scene.fbx(filepath=R+'new/city/source/city.fbx')
    for o in list(bpy.data.objects):
        if o.type!='MESH' and o.type!='EMPTY' or any(m.type=='ARMATURE' for m in o.modifiers) or o.name in('House_02__4_','Head_2','LLeg_2','LArm_2','Body','RArm_2','RLeg_2'): bpy.data.objects.remove(o)
    T=glob.glob(R+'new/city/**/*.*',recursive=True)
    for i in bpy.data.images:
        nm=os.path.splitext(os.path.basename(i.filepath.replace('\\','/')))[0].lower()
        if 'shrek' in nm or 'zombie' in nm: print('c drop',nm); continue
        for t in T:
            if os.path.splitext(os.path.basename(t))[0].lower()==nm and t.lower().endswith(('png','jpg','jpeg')): i.filepath=t; i.reload(); break
    shrink(512); save('city',False)
def house():
    fbx('medhouse/source/forsketchfab.fbx')
    for m in bpy.data.materials: c=m.diffuse_color; tex(m,None,(c[0],c[1],c[2]))
    for o in list(bpy.data.objects):
        if o.type!='MESH': continue
        if o.name in('grass1','nails'): bpy.data.objects.remove(o); continue
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>900: d=o.modifiers.new('d','DECIMATE'); d.ratio=max(.15,900/n)
    # one mesh per material keeps drawing fast
    dg=bpy.context.evaluated_depsgraph_get(); ms=[o for o in bpy.data.objects if o.type=='MESH']
    for o in ms: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); ms[0].name='medhouse'; print('tri',sum(len(p.vertices)-2 for p in ms[0].data.polygons)); save('medhouse',False)
def clutter():
    import re; C=R+'new/clutter/'; i=0
    for d in sorted(os.listdir(C)):
        for f in sorted(os.listdir(C+d)):
            if not f.lower().endswith(('.fbx','.obj','.glb')): continue
            old=set(bpy.data.objects); p=C+d+'/'+f; e=f.lower().rsplit('.',1)[1]
            (bpy.ops.import_scene.fbx if e=='fbx' else bpy.ops.import_scene.gltf if e=='glb' else bpy.ops.wm.obj_import)(filepath=p); new=[o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update(); ms=[o for o in new if o.type=='MESH']
            if not ms: continue
            v=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box]; lo=Vector([min(q[a] for q in v) for a in range(3)]); hi=Vector([max(q[a] for q in v) for a in range(3)]); n=re.sub(r'\W+','_',d.split('-')[0].strip().lower()); s=1/max(hi-lo); H=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(H); J=bpy.data.objects.new(n+'_in',None); bpy.context.collection.objects.link(J); J.parent=H
            for o in new:
                if o.parent is None: o.parent=J
            J.scale=(s,)*3; J.location=-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))*s; print('c',n,[round(x,2) for x in (hi-lo)*s])
    for o in list(bpy.data.objects):
        if o.type in('LIGHT','CAMERA'): bpy.data.objects.remove(o)
    shrink(256); save('clutter',False)
for k in sys.argv[1:]: clear(); globals()[k]()
