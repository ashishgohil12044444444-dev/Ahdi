# pick.py name  shot:frac,frac ...   pictures of chosen shots
import sys,json,re,pathlib,subprocess
av=sys.argv[1:]; sys.argv=[sys.argv[0]]; K=pathlib.Path('../roblox-style-animation'); sys.path.insert(0,str(K/'scripts')); import rbx
P=pathlib.Path('.').resolve(); A=json.loads((P/'cuts.json').read_text()); D=json.load(open('data/lines.json'))['duration']; T=[]
for q in av[1:]:
    i,f=q.split(':'); i=int(i); a,b=A[i],(A+[D])[i+1]; T+=[(i,a+(b-a)*float(x)) for x in f.split(',')]
O=P/'stills'; fr=[min(round(t*30),int(D*30)-1) for _,t in T]
for f in fr: (O/f'{f:05d}.jpg').unlink(missing_ok=True)
rbx.capture(P,O,sorted(set(fr)))
for s in range(0,len(T),12): rbx.sheet([O/f'{f:05d}.jpg' for f in fr[s:s+12]],[f'#{i} {t:.2f}' for i,t in T[s:s+12]],P/f'pick_{av[0]}_{s//12}.jpg',480,4)
