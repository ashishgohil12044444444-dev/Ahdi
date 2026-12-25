exec(open('/tmp/claude-0/s/918851586084/scratchpad/mdl/conv.py').read().split("P=''")[0])
import numpy as np
def flat(o,W):  # world-space copy
    m=o.data.copy(); m.transform(W); m.update(); q=bpy.data.objects.new('t',m); bpy.context.collection.objects.link(q); return q
def move(q,M): q.data.transform(M); q.data.update()
def cars():
    fbx('pack/source/fab.fbx'); bpy.context.view_layer.update(); TX=glob.glob(N+'pack/textures/*.png'); ms=[o for o in bpy.data.objects if o.type=='MESH' and o.name!='Cylinder001']; B=[o for o in ms if 'body' in o.name.lower()]; Wh=[o for o in ms if o not in B]; made=[]
    ctr=lambda o:sum(((o.matrix_world@Vector(c)) for c in o.bound_box),Vector())/8
    find=lambda k:next((t for t in TX if os.path.basename(t).lower().startswith(k) and 'gloss' not in t.lower() and 'metal' not in t.lower()),None)
    for b in B:
        n=b.name.split()[0].lower(); c0=ctr(b); four=sorted(Wh,key=lambda w:(ctr(w)-c0).length)[:4]; let=four[0].name.split('_')[1][0].lower(); body=find(n); wt=find('wheel_'+let) or find('wheel_1'); print('car',n,os.path.basename(body or '-'),os.path.basename(wt or '-'),[w.name for w in four])
        for m in b.data.materials:
            k=m.name.split('.')[0]; tex(m,None if k=='Glass' else wt if k.startswith('Whe') else body,(.03,.04,.06) if k=='Glass' else None)
        q=flat(b,b.matrix_world); P=np.array([v.co[:2] for v in q.data.vertices]); w,V=np.linalg.eigh(np.cov((P-P.mean(0)).T)); d=V[:,1]; ang=math.atan2(d[1],d[0]); R0=Matrix.Rotation(-ang-math.pi/2,4,'Z'); move(q,R0)
        v=[x.co for x in q.data.vertices]; c=Vector(((min(p.x for p in v)+max(p.x for p in v))/2,(min(p.y for p in v)+max(p.y for p in v))/2,0)); move(q,Matrix.Translation(-c)); q.name=n; made.append(q)
        for i,wh in enumerate(four):
            r=flat(wh,Matrix.Translation(-c)@R0@wh.matrix_world); v=[x.co for x in r.data.vertices]; o=Vector([(min(p[a] for p in v)+max(p[a] for p in v))/2 for a in range(3)]); move(r,Matrix.Translation(-o)); r.location=o; r.name=f'{n}_w{i}'; r.parent=q; made.append(r)
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    shrink(512); save('cars',False)
def ae():
    fbx('toon/source/ae86.fbx'); bpy.context.view_layer.update(); C={'black parts':(.03,.03,.035),'car body':(.85,.86,.88),'carbon fiber':(.05,.05,.06),'chrome':(.6,.62,.66),'headlight glass':(.9,.92,1),'intercooler':(.5,.5,.52),'Pure black':(.01,.01,.01),'wheel':None,'window':(.04,.06,.09)}
    for m in bpy.data.materials: tex(m,N+'toon/textures/wheel_Base_color.jpeg' if m.name=='wheel' else None,C.get(m.name,(.2,.2,.2)) if m.name!='wheel' else None)
    dg=None
    for o in list(bpy.data.objects):
        if o.type!='MESH': continue
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>2500: d=o.modifiers.new('d','DECIMATE'); d.ratio=max(.12,2500/n)
    dg=bpy.context.evaluated_depsgraph_get(); k=.38; G={'body':[],'wfl':[],'wfr':[],'wr':[]}
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(Matrix.Scale(k,4)@Matrix.Translation((0,1,-1.07))@o.matrix_world); q=bpy.data.objects.new('q',me); bpy.context.collection.objects.link(q); G[{'front left wheel':'wfl','front right wheel':'wfr','rear wheels':'wr'}.get(o.name,'body')].append(q)
    made=[]
    for n,l in G.items():
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in l]; bpy.context.view_layer.objects.active=l[0]
        if len(l)>1: bpy.ops.object.join()
        q=l[0]; q.name='racer' if n=='body' else 'racer_'+n; made.append(q)
        if n!='body': v=[x.co for x in q.data.vertices]; o=Vector([(min(p[a] for p in v)+max(p[a] for p in v))/2 for a in range(3)]); q.data.transform(Matrix.Translation(-o)); q.location=o; q.parent=made[0]
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    shrink(512); print('car tri',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in made)); save('racer',False)
def police():
    import re; bpy.ops.import_scene.gltf(filepath=N+'police/scene.gltf'); bpy.context.view_layer.update(); ms=[o for o in bpy.data.objects if o.type=='MESH']; G={'body':[]}; k=1.9
    for o in ms:
        mn=o.data.materials[0].name if o.data.materials and o.data.materials[0] else ''
        if re.match(r'(INT_|stitch|key_hole|SKIN|Glass_int|INTERNAL|dod_charger|defrost|tech-slide)',mn) or 'SUB' in o.name and '_int' in mn.lower(): continue
        v=[o.matrix_world@Vector(c) for c in o.bound_box]; lo_=[min(q[i] for q in v) for i in range(3)]; hi=[max(q[i] for q in v) for i in range(3)]; c=[(lo_[i]+hi[i])/2 for i in range(3)]
        wh=abs(c[0])>.4 and hi[2]<.62 and hi[1]-lo_[1]<.45 and re.match(r'(WHEEL|RIM|DISK)',o.name); G.setdefault('w'+('l' if c[0]>0 else 'r')+('f' if c[1]<0 else 'b') if wh else 'body',[]).append(o)
    print('car',{a:(len(b),[o.name for o in b][:5]) for a,b in G.items()})
    for m in bpy.data.materials:
        if 'glass' in m.name.lower() and 'light' not in m.name.lower(): tex(m,None,(.03,.04,.06))
    for o in ms:
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        if n>1500: d=o.modifiers.new('d','DECIMATE'); d.ratio=max(.25,1500/n)
    dg=bpy.context.evaluated_depsgraph_get(); made=[]; lo=min((o.matrix_world@Vector(c)).z for g in G.values() for o in g for c in o.bound_box)
    for n,l in G.items():
        if not l: continue
        L=[]
        for o in l: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(Matrix.Scale(k,4)@Matrix.Translation((0,-.17,-lo))@o.matrix_world); q=bpy.data.objects.new('q',me); bpy.context.collection.objects.link(q); L.append(q)
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in L]; bpy.context.view_layer.objects.active=L[0]
        if len(L)>1: bpy.ops.object.join()
        q=L[0]; q.name='police' if n=='body' else 'police_'+n; made.append(q)
        if n!='body': v=[x.co for x in q.data.vertices]; o=Vector([(min(p[a] for p in v)+max(p[a] for p in v))/2 for a in range(3)]); q.data.transform(Matrix.Translation(-o)); q.location=o; q.parent=made[0]
    for o in list(bpy.data.objects):
        if o not in made: bpy.data.objects.remove(o)
    shrink(512); print('car tri',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in made)); save('police',False)
for k in sys.argv[1:]: clear(); globals()[k]()
