import json,struct,sys,io
from PIL import Image
src,dst,mx=sys.argv[1],sys.argv[2],int(sys.argv[3]); b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; d=json.loads(b[20:20+n]); bi=b[20+n+8:]
V=d['bufferViews']; im={i['bufferView']:i for i in d.get('images',[]) if 'bufferView' in i}; out=bytearray()
for k,v in enumerate(V):
    o=v.get('byteOffset',0); x=bi[o:o+v['byteLength']]
    if k in im:
        p=Image.open(io.BytesIO(x)); p=p.convert('RGBA' if p.mode in('RGBA','LA','P') and 'A' in p.convert('RGBA').getbands() and p.convert('RGBA').getextrema()[3][0]<255 else 'RGB'); s=mx/max(p.size)
        if s<1: p=p.resize((max(1,round(p.width*s)),max(1,round(p.height*s))),3)
        q=io.BytesIO(); p.save(q,'WEBP',quality=84,method=5)
        if len(q.getvalue())<len(x): x=q.getvalue(); im[k]['mimeType']='image/webp'
    while len(out)%4: out.append(0)
    v['byteOffset']=len(out); v['byteLength']=len(x); out+=x
W=[i for i,g in enumerate(d.get('images',[])) if g.get('mimeType')=='image/webp']
if W:
    for t in d['textures']:
        if t.get('source') in W: t.setdefault('extensions',{})['EXT_texture_webp']={'source':t.pop('source')}
    for k in('extensionsUsed','extensionsRequired'): d[k]=sorted(set(d.get(k,[]))|{'EXT_texture_webp'})
while len(out)%4: out.append(0)
d['buffers']=[{'byteLength':len(out)}]; J=json.dumps(d,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(out))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(out),b'BIN\0')+bytes(out))
