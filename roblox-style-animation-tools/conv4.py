import sys; A4=sys.argv[1:]; sys.argv=[sys.argv[0]]
src=open('/tmp/claude-0/s/918851586084/scratchpad/mdl/conv3.py').read(); exec(src.split("def nature():")[0])
def bounds(ms): v=[o.matrix_world@q.co for o in ms for q in o.data.vertices]; return [min(q[i] for q in v) for i in range(3)],[max(q[i] for q in v) for i in range(3)]
def hold(n,ms,size,axis=2):   # a node called n, standing on the origin, `size` high (axis 2) or big (None)
    bpy.context.view_layer.update(); lo,hi=bounds(ms); s=size/((hi[2]-lo[2]) if axis==2 else max(hi[i]-lo[i] for i in range(3))); H=bpy.data.objects.new(n,None); J=bpy.data.objects.new(n+'_in',None); [bpy.context.collection.objects.link(x) for x in(H,J)]; J.parent=H
    for o in ms: w=o.matrix_world.copy(); o.parent=J; o.matrix_parent_inverse.identity(); o.matrix_basis=w
    J.scale=(s,)*3; J.location=(-(lo[0]+hi[0])/2*s,-(lo[1]+hi[1])/2*s,-lo[2]*s); print('c',n,[round((hi[i]-lo[i])*s,2) for i in range(3)])
def noobr6():
    bpy.ops.import_scene.fbx(filepath=N+'noob9/source/roblox_noob_r6.fbx')
    for m in bpy.data.materials: tex(m,N+'noob9/textures/Sizecomparationdummy1_diff.png')
    for a in bpy.data.actions: a.name=a.name.split('|')[-1].replace('Anim','')
    save('noobr6')
def loot():
    bpy.ops.import_scene.fbx(filepath=N+'loot/source/Sci_Fi_Crate.fbx')
    for m in bpy.data.materials: tex(m,N+'loot/textures/Crate_lambert1_BaseColor.png')
    D=bpy.data.objects; bpy.context.view_layer.update(); [print('c',o.name,[[round(x*100,1) for x in q] for q in bounds([o])]) for o in list(D) if o.type=='MESH']
    hold('lootClosed',[D['polySurface1'],D['polySurface19']],1,None); hold('lootOpen',[D['polySurface20'],D['polySurface21']],1.3,None); shrink(512); save('loot',False)
def drt():
    bpy.ops.wm.open_mainfile(filepath=glob.glob(R+'new/dr/source/*.blend')[0],use_scripts=False)
    for m in list(bpy.data.materials):
        i=m.name.replace('Mtl','Tex.png')
        if os.path.exists(R+'new/dr/textures/'+i): tex(m,R+'new/dr/textures/'+i)
    ms=[o for o in bpy.data.objects if o.type=='MESH']; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type!='MESH']; hold('dr',ms,1.8); shrink(512); save('dr',False)
def spider():
    bpy.ops.wm.obj_import(filepath=N3+'spider/in/TheAmazingSpiderman.obj'); m=bpy.data.materials[0]; tex(m,N3+'spider/textures/TheAmazingSpiderman1Tex.png'); made=[]
    for n,(k,px,py) in {'1':('torso',0,3),'2':('lR',-.5,2),'3':('aR',-1.1,3.5),'4':('lL',.5,2),'5':('aL',1.1,3.5),'6':('head',0,4),'7':('head2',0,4)}.items():
        o=bpy.data.objects['TheAmazingSpiderman'+n]; bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.transform_apply(); a=grab(o,lambda c:(c.x-px,c.z-py,-c.y)); q=mesh('spider_'+k,*a[:3],[m],[0]*len(a[3])); sharp(q); made.append(q)
    for x in list(bpy.data.objects):
        if x not in made: bpy.data.objects.remove(x)
    shrink(1024); save('spider',False)
def lance():
    bpy.ops.wm.obj_import(filepath=R+'new/r6/in/lance r6.obj'); o=[x for x in bpy.data.objects if x.type=='MESH'][0]; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply()
    for m,c in zip(o.data.materials,('2f6fd0','20242c')): tex(m,None,lin(c))
    me=o.data; up=[all(me.vertices[v].co.z>(3.88 if abs(me.vertices[v].co.x-21.605)<.6 and abs(me.vertices[v].co.y+45.26)<.62 else 4.02) for v in p.vertices) for p in me.polygons]; a=grab(o,lambda c:(c.x-21.605,c.z-4,-(c.y+45.26)),lambda p:up[p.index]); q=mesh('item_SpikyHelm',*a[:3],list(me.materials),a[3]); bpy.data.objects.remove(o)
    d=q.modifiers.new('d','DECIMATE'); d.ratio=.45; bpy.context.view_layer.objects.active=q; bpy.ops.object.modifier_apply(modifier='d'); print('c',len(q.data.polygons)); save('lance',False)
def frankie():
    bpy.ops.wm.usd_import(filepath=R+'new/frankie/frankie.usdz')
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        if len(o.data.polygons)>3000:
            d=o.modifiers.new('d','DECIMATE'); d.ratio=.4; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_move_to_index(modifier='d',index=0); bpy.ops.object.modifier_apply(modifier='d')
    for a in bpy.data.objects:
        if a.type=='ARMATURE': a.data.pose_position='REST'
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); made=[]
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        e=o.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e); me.transform(Matrix.Rotation(math.pi,4,'Z')@Matrix.Rotation(-math.pi/2,4,'X')@e.matrix_world); q=bpy.data.objects.new('f_'+o.data.materials[0].name,me); bpy.context.collection.objects.link(q); made.append(q)
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    lo,hi=bounds(made); k=1/(hi[2]-lo[2]); print('c',lo,hi)
    for o in made: o.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
    for i in bpy.data.images: i.scale(512,512); i.pack()
    save('frankie',False)
def classroom():
    import random; random.seed(4); bpy.ops.wm.obj_import(filepath=N+'classroom/source/x/LowPoly ClassRoom.obj'); C={}
    def col(h):
        if h not in C: m=bpy.data.materials.new('c_'+h); tex(m,None,lin(h)); C[h]=m
        return C[h]
    G={}; ms=[o for o in bpy.data.objects if o.type=='MESH']; bpy.context.view_layer.update()
    for o in ms:
        w=o.matrix_world.copy(); o.data.transform(w); o.matrix_world=Matrix(); v=len(o.data.vertices); n=o.name; lo,hi=bounds([o]); o.data.materials.clear(); g='props'
        if n.startswith('Cube.000'):
            for h in('f1e2c0','b98a55','7fb7a6'): o.data.materials.append(col(h))
            for p in o.data.polygons: p.material_index=1 if p.normal.z>.5 and p.center.z<.3 else 0
            g='walls'
        elif n.startswith('Cube.015'): o.data.materials.append(col('b98a55')); g='floor'
        elif n.startswith('Cube.018'): o.data.materials.append(col('fbf7ea')); g='ceiling'
        elif n.startswith('Cube.001'): [o.data.materials.append(col(h)) for h in('2c6b4c','8a5a34')]; g='board'
        elif 'Glass' in n or n[:8] in('Cube.003','Cube.005','Cube.006') and v==8: o.data.materials.append(col('a9dcff')); g='glass'
        elif v==1040: o.data.materials.append(col('3f78c9')); g='chairs'
        elif v==854: o.data.materials.append(col('d9a866')); g='desks'
        elif v==48 and lo[2]<4: o.data.materials.append(col('f2b821'))
        elif n.startswith('Bezier'): o.data.materials.append(col('e0453a'))
        elif n.startswith('Cube_Cube.005'): o.data.materials.append(col('8a5a34')); g='teacherDesk'
        elif v==196: o.data.materials.append(col('ffffff')); g='frames'
        elif v==16: o.data.materials.append(col('ffffff'))
        elif lo[2]>3 and v in(24,32): o.data.materials.append(col(random.choice(['e0453a','2f8f5b','f2b821','6a4bc4','ef7f3a','2b6fd6'])))
        else: o.data.materials.append(col('6b7280'))
        G.setdefault(g,[]).append(o)
    for g,l in G.items():
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active=l[0]; len(l)>1 and bpy.ops.object.join(); o=l[0]; o.name='class_'+g; o.data.transform(Matrix.Scale(.32,4)@Matrix.Translation((1.4,.4,0))); lo,hi=bounds([o]); print('c',o.name,[round(x,1) for x in lo+hi])
    J=[o for o in bpy.data.objects if o.type=='MESH' and o.name!='class_floor']; W={}
    for o in J:
        me=o.data; lab=[]
        for p in me.polygons:
            c=p.center; d={'E':5.6-c.x,'W':c.x+5.6,'N':5.6-c.y,'S':c.y+5.6}; k=min(d,key=d.get)
            if o.name=='class_walls': l='ceiling' if abs(p.normal.z)>.7 and c.z>3.6 else ('floor' if abs(p.normal.z)>.7 and c.z<.3 else 'wall'+k)
            elif o.name=='class_ceiling': l='ceiling'
            elif d[k]<.55 and o.name in('class_board','class_frames','class_glass') or o.name=='class_props' and d[k]<.5: l='wall'+k
            else: l=o.name[6:]
            lab.append(l)
        for l in set(lab):
            q=grab(o,lambda c:(c.x,c.z,-c.y),lambda p:lab[p.index]==l); W.setdefault(l,[]).append(mesh('t',*q[:3],list(me.materials),q[3]))
        bpy.data.objects.remove(o)
    for l,q in W.items():
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in q]; bpy.context.view_layer.objects.active=q[0]; len(q)>1 and bpy.ops.object.join(); q[0].name='room_'+l; lo,hi=bounds([q[0]]); print('c',q[0].name,len(q[0].data.polygons),[round(x,1) for x in lo+hi])
    bpy.data.objects['class_floor'].name='room_base'
    save('classroom',False)
for k in A4: clear(); globals()[k]()
