# asks until somebody answers: loop.py text out minutes [pictures] models..
import sys,time,base64; from ask import ask
f,out,mins,*M=sys.argv[1:]; t=open(f).read(); imgs=[m for m in M if m.endswith('.jpg')]; M=[m for m in M if not m.endswith('.jpg')]; c=[{'type':'text','text':t}]+[{'type':'image_url','image_url':{'url':'data:image/jpeg;base64,'+base64.b64encode(open(i,'rb').read()).decode()}} for i in imgs]; t0=time.time(); n=0
while time.time()-t0<float(mins)*60:
    m=M[n%len(M)]; n+=1; r=ask(m,[{'role':'user','content':c}],to=140,response_format={'type':'json_object'},max_tokens=60000); print(time.strftime('%T'),m,len(r[0] or ''),str(r[1])[:150] if not r[0] else '',r[2],flush=True)
    if r[0]: open(out,'w').write(r[0]); break
    if r[2]==429: M.remove(m)
    if not M: break
    time.sleep(12)
