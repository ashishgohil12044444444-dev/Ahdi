# look.py <name> <fractions, comma> [first last] : pictures of the shots at these fractions of their length -> look_<name>.jpg, 12 to a sheet
import sys,re,json,subprocess,pathlib
sys.argv,av=[sys.argv[0]],sys.argv[1:]; K=pathlib.Path('../roblox-style-animation'); sys.path.insert(0,str(K/'scripts'))
import rbx; P=pathlib.Path('.').resolve(); name=av[0]; F=[float(x) for x in av[1].split(',')]
cut=P/'cuts.json'
if '--cuts' in av or not cut.exists():
    src=(K/'scripts/capture.mjs').read_text(); js="const i=await p.evaluate('info');console.log('INFO'+JSON.stringify(i.shots));"; q=K/'scripts/.info2.mjs'
    q.write_text(src.replace("fs.mkdirSync(O",js+"fs.mkdirSync(O",1)); r=subprocess.run(['node',str(q),str(P),str(P/'stills'),''],capture_output=True,text=True); q.unlink(); m=re.search(r'INFO(.*)',r.stdout)
    if not m: sys.exit((r.stdout+r.stderr)[-1500:])
    cut.write_text(m[1])
A=json.loads(cut.read_text()); D=json.load(open('data/lines.json'))['duration']; n=[int(x) for x in av[2:4]] if len(av)>3 and av[2].isdigit() else [0,len(A)-1]
L=[(i,A[i],(A+[D])[i+1]) for i in range(n[0],n[1]+1)]; T=[(i,a+(b-a)*min(max(f,.02),.97)) for i,a,b in L for f in F]; O=P/'stills'; O.mkdir(exist_ok=True); fr=[round(t*30) for _,t in T]
for f in fr: (O/f'{f:05d}.jpg').unlink(missing_ok=True)
ok=rbx.capture(P,O,sorted(set(fr))); c=len(F) if len(F)>2 else 4
for s in range(0,len(T),12): rbx.sheet([O/f'{f:05d}.jpg' for f in fr[s:s+12] if (O/f'{f:05d}.jpg').exists()],[f'#{i} {t:.2f}' for (i,t),f in zip(T[s:s+12],fr[s:s+12]) if (O/f'{f:05d}.jpg').exists()],P/f'look_{name}_{s//12}.jpg',480,c)
print('done',len(T),ok)
