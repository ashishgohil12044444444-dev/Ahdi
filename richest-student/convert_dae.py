import bpy,sys,xml.etree.ElementTree as E,mathutils,os
f,tex,o=sys.argv[-3:]; raw=open(f,encoding='utf8').read(); assert '<!DOCTYPE' not in raw and '<!ENTITY' not in raw
R=E.fromstring(raw); n='{http://www.collada.org/2005/11/COLLADASchema}'; bpy.ops.wm.read_factory_settings(use_empty=True)
by={e.get('id'):e for e in R.iter() if e.get('id')}; g=lambda u:by[u.lstrip('#')]
def src(u):
    s=g(u)
    if s.tag==n+'vertices': s=g(next(i.get('source') for i in s.findall(n+'input') if i.get('semantic')=='POSITION'))
    a=[float(x) for x in s.find(n+'float_array').text.split()]; k=int(s.find('.//'+n+'accessor').get('stride','1')); return [a[i:i+k] for i in range(0,len(a),k)]
m=bpy.data.materials.new('wood'); m.use_nodes=True; nt=m.node_tree; b=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); nt.links.new(t.outputs[0],b.inputs['Base Color'])
V=[];F=[];UV=[]
def mesh(u,M):
    for tr in g(u).iter(n+'triangles'):
        I=tr.findall(n+'input'); st=max(int(i.get('offset')) for i in I)+1; S={i.get('semantic'):(int(i.get('offset')),src(i.get('source'))) for i in I}; p=[int(x) for x in tr.find(n+'p').text.split()]
        for a in range(0,len(p),st*3):
            c=[p[a+k*st:a+(k+1)*st] for k in range(3)]; F.append((len(V),len(V)+1,len(V)+2))
            for q in c: V.append(M@mathutils.Vector(S['VERTEX'][1][q[S['VERTEX'][0]]])); UV.append(S['TEXCOORD'][1][q[S['TEXCOORD'][0]]][:2] if 'TEXCOORD' in S else (0,0))
def walk(e,M):
    x=e.find(n+'matrix')
    if x is not None: v=[float(q) for q in x.text.split()]; M=M@mathutils.Matrix([v[i:i+4] for i in range(0,16,4)])
    for c in e:
        if c.tag==n+'node': walk(c,M)
        elif c.tag==n+'instance_geometry': mesh(c.get('url'),M)
        elif c.tag==n+'instance_node': walk(g(c.get('url')),M)
for vs in R.iter(n+'visual_scene'):
    for e in vs.findall(n+'node'): walk(e,mathutils.Matrix())
d=bpy.data.meshes.new('desk'); d.from_pydata(V,[],F); l=d.uv_layers.new()
for i,u in enumerate(UV): l.data[i].uv=u
d.materials.append(m); x=bpy.data.objects.new('desk',d); bpy.context.scene.collection.objects.link(x); print('OK desk',[round(q,1) for q in x.dimensions],len(F)); bpy.ops.export_scene.gltf(filepath=o,export_format='GLB')
