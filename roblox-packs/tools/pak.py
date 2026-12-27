import os,sys,json,struct,shutil
# folder -> folder.pak : uint32 length, json {name:[offset,size]}, data
for d in sys.argv[1:]:
    d=d.rstrip('/'); I={}; B=bytearray()
    for r,_,F in os.walk(d):
        for f in sorted(F): p=os.path.join(r,f); x=open(p,'rb').read(); I[os.path.relpath(p,d).replace(os.sep,'/')]=[len(B),len(x)]; B+=x
    J=json.dumps(I,separators=(',',':')).encode(); open(d+'.pak','wb').write(struct.pack('<I',len(J))+J+bytes(B)); shutil.rmtree(d); print(d,len(I),len(B)//1000,'K')
