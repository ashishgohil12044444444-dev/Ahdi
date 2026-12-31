# 50 monsters, each frozen in its pose, one mesh with vertex colours -> monsters.glb
import json,struct,re,numpy as np
D='../up20b/ultimate_monsters_pack_1/'; d=json.load(open(D+'scene.gltf')); b=open(D+'scene.bin','rb').read(); T={5121:np.uint8,5126:np.float32,5123:np.uint16,5125:np.uint32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=d['accessors'][i]; v=d['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); n=NC[a['type']]; t=T[a['componentType']]; w=n*t().itemsize; st=v.get('byteStride',0) or w; q=np.frombuffer(b,np.uint8,count=st*(a['count']-1)+w,offset=o); return q[np.arange(a['count'])[:,None]*st+np.arange(w)].copy().view(t).reshape(-1,n)
N=d['nodes']; par={c:i for i,n in enumerate(N) for c in n.get('children',[])}; W={}
def loc(n):
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    M=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); M[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(n.get('scale',[1,1,1])); M[:3,3]=n.get('translation',[0,0,0]); return M
def wm(i):
    if i not in W: W[i]=(wm(par[i]) if i in par else np.eye(4))@loc(N[i])
    return W[i]
G={}
for i,n in enumerate(N):
    if 'mesh' not in n: continue
    j=i; arm=None
    while j in par:
        if str(N[j].get('name','')).startswith('CharacterArmature') : arm=j
        j=par[j]
    G.setdefault(arm if 'skin' not in n else d['skins'][n['skin']]['joints'][0],[]).append(i)
out=[]
for k,L in G.items():
    P=[];Q=[];C=[];I=[];o=0
    for i in L:
        n=N[i]
        for p in d['meshes'][n['mesh']]['primitives']:
            A=p['attributes']; v=acc(A['POSITION']).astype(float); nn=acc(A['NORMAL']).astype(float) if 'NORMAL' in A else np.zeros_like(v)
            if 'skin' in n:
                s=d['skins'][n['skin']]; ib=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); M=np.array([wm(j)@ib[q] for q,j in enumerate(s['joints'])]); jj=acc(A['JOINTS_0']); ww=acc(A['WEIGHTS_0']).astype(float); ww/=ww.sum(1,keepdims=True)+1e-9; S=np.einsum('vk,vkab->vab',ww,M[jj])
            else: S=np.repeat(wm(i)[None],len(v),0)
            v=np.einsum('vab,vb->va',S[:,:3,:3],v)+S[:,:3,3]; nn=np.einsum('vab,vb->va',S[:,:3,:3],nn); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            c=np.array(d['materials'][p['material']].get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1]))[:3] if 'material' in p else np.ones(3); P.append(v);Q.append(nn);C.append(np.repeat(c[None],len(v),0)); I.append(acc(p['indices']).ravel().astype(int)+o); o+=len(v)
    nm=re.sub(r'(\.\d+)?_\d+$','',str(N[L[0]].get('name'))) if L else '?'
    out.append((nm,np.concatenate(P),np.concatenate(Q),np.concatenate(C),np.concatenate(I)))
def glb(path,items):
    B=bytearray(); V=[];AC=[];ME=[];NO=[]
    def add(a,t,ct,tgt,norm=False,mm=False):
        while len(B)%4: B.append(0)
        V.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tgt)); B.extend(a.tobytes()); q=dict(bufferView=len(V)-1,componentType=ct,count=len(a),type=t)
        if norm: q['normalized']=True
        if mm: q['min']=[float(x) for x in a.min(0)]; q['max']=[float(x) for x in a.max(0)]
        AC.append(q); return len(AC)-1
    for nm,P,Q,C,I in items:
        c=np.concatenate([np.clip(C,0,1),np.ones((len(C),1))],1); at=dict(POSITION=add(P.astype('<f4'),'VEC3',5126,34962,mm=True),NORMAL=add(np.concatenate([np.round(Q*127),np.zeros((len(Q),1))],1).astype('i1'),'VEC3',5120,34962,True),COLOR_0=add(np.round(c*255).astype('u1'),'VEC4',5121,34962,True)); V[AC[at['NORMAL']]['bufferView']]['byteStride']=4
        ME.append(dict(primitives=[dict(attributes=at,indices=add(I.astype('<u4') if len(P)>65535 else I.astype('<u2'),'SCALAR',5125 if len(P)>65535 else 5123,34963),material=0)])); NO.append(dict(name=nm,mesh=len(ME)-1))
    J=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(NO))))],nodes=NO,meshes=ME,materials=[dict(pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.75))],accessors=AC,bufferViews=V,buffers=[dict(byteLength=len(B))]),separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
    while len(B)%4: B.append(0)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B)); print(path,len(items),'things',28+len(J)+len(B))
it=[];used=set()
for nm,P,Q,C,I in out:
    s=re.sub(r'_(Eyes|Body|Blob)$','',nm).replace(' ','_').lower(); s=s if s not in used else s+'2'; used.add(s); h=np.ptp(P[:,1]); c=(P.min(0)+P.max(0))/2; P=(P-[c[0],P[:,1].min(),c[2]])/h; it.append((s,P,Q,C,I))
it.sort(); print([x[0] for x in it],sum(len(x[1]) for x in it)); glb('monsters50.glb',it)
