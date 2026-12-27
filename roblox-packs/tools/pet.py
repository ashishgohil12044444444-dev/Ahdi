import json,struct
D='../up20b/roblox_pet_pack_low_poly/'; d=json.load(open(D+'scene.gltf')); B=bytearray(open(D+'scene.bin','rb').read())
for im in d['images']:
    while len(B)%4: B.append(0)
    x=open(D+im.pop('uri'),'rb').read(); d['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=len(x))); im['bufferView']=len(d['bufferViews'])-1; im['mimeType']='image/png' if x[:4]==b'\x89PNG' else 'image/jpeg'; B.extend(x)
while len(B)%4: B.append(0)
d['buffers']=[dict(byteLength=len(B))]; J=json.dumps(d,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
open('pets.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B)); print('pets',len(B))
