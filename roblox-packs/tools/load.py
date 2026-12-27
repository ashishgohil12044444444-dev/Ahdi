import json,numpy as np
D='/tmp/claude-0/s/918851586084/scratchpad/up18/roblox_character_1/'
def load():
    d=json.load(open(D+'scene.gltf')); b=open(D+'scene.bin','rb').read(); T={5126:np.float32,5123:np.uint16,5125:np.uint32}; N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=d['accessors'][i]; v=d['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); n=N[a['type']]; t=T[a['componentType']]; st=v.get('byteStride',0); w=n*t().itemsize
        if st and st!=w: q=np.frombuffer(b,np.uint8,count=st*(a['count']-1)+w,offset=o); ix=np.arange(a['count'])[:,None]*st+np.arange(w); return q[ix].copy().view(t).reshape(-1,n)
        return np.frombuffer(b,t,count=a['count']*n,offset=o).reshape(-1,n).copy()
    out=[]
    def walk(i,M):
        n=d['nodes'][i]; m=np.eye(4)
        if 'matrix' in n: m=np.array(n['matrix']).reshape(4,4).T
        elif any(k in n for k in('translation','scale','rotation')): raise SystemExit('trs')
        M=M@m
        if 'mesh' in n:
            for p in d['meshes'][n['mesh']]['primitives']:
                P=acc(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3]; Nn=acc(p['attributes']['NORMAL'])@M[:3,:3].T; Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
                mt=d['materials'][p['material']]; tx=mt.get('pbrMetallicRoughness',{}).get('baseColorTexture'); im=d['images'][d['textures'][tx['index']]['source']]['uri'] if tx else None
                out.append(dict(name=mt['name'],img=im,P=P,N=Nn,U=acc(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else np.zeros((len(P),2)),I=acc(p['indices']).ravel().astype(int)))
        for c in n.get('children',[]): walk(c,M)
    for r in d['scenes'][0]['nodes']: walk(r,np.eye(4))
    return out
if __name__=='__main__':
    from PIL import Image
    for m in load(): print(m['name'],m['img'],Image.open(D+m['img']).size if m['img'] else None,len(m['P']),len(m['I'])//3,m['P'].min(0).round(1),m['P'].max(0).round(1),m['U'].min(0).round(2),m['U'].max(0).round(2))
