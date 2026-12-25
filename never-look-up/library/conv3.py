import sys; A=sys.argv[1:]; sys.argv=[sys.argv[0]]
exec(open('/tmp/claude-0/s/918851586084/scratchpad/mdl/conv2.py').read())
N3=R+'new3/'
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def nature():
    bpy.ops.wm.open_mainfile(filepath=glob.glob(N3+'rprops/source/*.blend')[0],use_scripts=False)
    C={'pamant 1':'8a5a34','pamant 2':'6f4527','pamant 3':'a56f42','verde':'5cb83c','pietre':'9aa0a8','pietre.2':'8b8f99','stanci low':'80766c','stanci vertical high':'8d8378','turn 1':'b9b2a6','turn 2':'6d5a4c','geamuri turn':'5a4636','zid':'a8a49c'}
    for m in list(bpy.data.materials): tex(m,None,lin(C.get(m.name,'9aa0a8')))
    G=[bpy.data.materials['pietre']]
    for o in list(bpy.data.objects):
        if o.type!='MESH' or o.name=='Plane': bpy.data.objects.remove(o); continue
        if not o.data.materials or not o.data.materials[0]: o.data.materials.clear(); o.data.materials.append(G[0])
        for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
    bpy.context.view_layer.update(); bb={}
    for o in bpy.data.objects: v=[o.matrix_world@Vector(c) for c in o.bound_box]; bb[o]=[(min(q[i] for q in v),max(q[i] for q in v)) for i in range(3)]
    L=list(bb); par={o:o for o in L}
    def fd(o):
        while par[o]!=o: o=par[o]
        return o
    kind=lambda o:(o.data.materials[0].name.split()[0].split('.')[0])
    grp={'pamant':'island','verde':'island','turn':'tower','geamuri':'tower','zid':'wall','stanci':'cliff','pietre':'rock'}
    for i,a in enumerate(L):
        for b in L[i+1:]:
            if all(bb[a][k][0]<bb[b][k][1]-.05 and bb[b][k][0]<bb[a][k][1]-.05 for k in range(2)):
                ga,gb=grp[kind(a)],grp[kind(b)]
                if ga==gb and ga in('island','tower') or 'wall' in(ga,gb) or (ga==gb=='rock' and max(bb[a][2][1],bb[b][2][1])<4.3 and bb[a][1][1]<21 and bb[b][1][1]<21): par[fd(a)]=fd(b)
    S={}
    for o in L: S.setdefault(fd(o),[]).append(o)
    cnt={}
    for ms in sorted(S.values(),key=lambda ms:(min(bb[o][0][0] for o in ms))):
        ks=[grp[kind(o)] for o in ms]; n='wall' if 'wall' in ks else ks[0]
        cnt[n]=cnt.get(n,0)+1; nm=f'{n}{cnt[n]}'
        lo=[min(bb[o][k][0] for o in ms) for k in range(3)]; hi=[max(bb[o][k][1] for o in ms) for k in range(3)]
        s={'island':3/(max(hi[0]-lo[0],hi[1]-lo[1])),'tower':9/(hi[2]-lo[2]),'wall':3.2/(hi[2]-lo[2]),'cliff':2.4/(hi[2]-lo[2]),'rock':1/(max(hi[k]-lo[k] for k in range(3)))}[n]
        H=bpy.data.objects.new(nm,None); J=bpy.data.objects.new(nm+'_in',None); bpy.context.collection.objects.link(H); bpy.context.collection.objects.link(J); J.parent=H
        for o in ms:
            w=o.matrix_world.copy(); o.parent=J; o.matrix_parent_inverse.identity(); o.matrix_basis=w
        J.scale=(s,)*3; J.location=(-(lo[0]+hi[0])/2*s,-(lo[1]+hi[1])/2*s,-lo[2]*s); print('c',nm,len(ms),[round((hi[k]-lo[k])*s,2) for k in range(3)])
    save('nature',False)
def boy():
    bpy.ops.wm.obj_import(filepath=N3+'boy/in/ROBLOXBoyR15.obj'); o=[x for x in bpy.data.objects if x.type=='MESH'][0]
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
    MT=[]
    for n,c in (('boy_shirt','e8edf2'),('boy_skin','f0c29a'),('boy_pants','3a4a78'),('boy_shoe','2b2b33')): m=bpy.data.materials.new(n); tex(m,None,lin(c)); MT.append(m)
    piv={'aL':(1.1,3.5),'aR':(-1.1,3.5),'lL':(.5,2),'lR':(-.5,2),'torso':(0,3)}; P={k:([],[],[],[]) for k in piv}
    for q in list(bpy.data.objects):
        v=[c.co for c in q.data.vertices]; x0,x1=min(c.x for c in v),max(c.x for c in v); z0,z1=min(c.z for c in v),max(c.z for c in v)
        if z0>=3.8 and x1<=.61 and not(3.85<z0<3.99): continue            # the head: Person brings its own, with a face that moves
        k='lL' if z1<2.3 and x0>0 and x1<.9 else 'lR' if z1<2.3 and x1<0 and x0>-.9 else 'aL' if x0>=.905 else 'aR' if x1<=-.905 else 'torso'
        import bmesh; bm=bmesh.new(); bm.from_mesh(q.data)               # cut along the colour borders, so sleeves, belt and shoes end in a clean line
        for h in {'a':(2.95,),'l':(.36,2.37),'t':(2.37,)}[k[0]]: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,h),plane_no=(0,0,1),dist=1e-4)
        bm.to_mesh(q.data); bm.free()
        px,py=piv[k]; vs,fs,us,mi=grab(q,lambda c:(c.x-px,c.z-py,-c.y)); A=P[k]; n=len(A[0])
        for f in fs: z=sum(vs[i][1] for i in f)/len(f)+py; A[3].append((0 if z>2.95 else 1) if k[0]=='a' else (3 if z<.36 else 2) if k[0]=='l' else (2 if z<2.37 else 0))
        A[0].extend(vs); A[1].extend([[i+n for i in f] for f in fs]); A[2].extend(us)
    made=[]
    for k,A in P.items(): q=mesh('boy_'+k,A[0],A[1],A[2],MT,A[3]); sharp(q); made.append(q); print('c',k,len(A[0]))
    for x in list(bpy.data.objects):
        if x not in made: bpy.data.objects.remove(x)
    save('boy',False)
def noob3():
    bpy.ops.import_scene.fbx(filepath=N3+'noob3/source/noob.fbx')
    for m in bpy.data.materials: print('m',m.name,[round(x,2) for x in m.diffuse_color[:3]])
    for m in bpy.data.materials:
        if m.name.startswith('Bloxman2'): tex(m,N3+'noob3/textures/Bloxman2Tex.png')
    shrink(512); save('noob3_test')
for k in A: clear(); globals()[k]()
