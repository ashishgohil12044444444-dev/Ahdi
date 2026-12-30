# step.py n [from to] : every n-th frame of the film into frames/ (they stay for the full render)
import sys,json,pathlib
av=[int(x) for x in sys.argv[1:]]; sys.argv=[sys.argv[0]]; K=pathlib.Path('../roblox-style-animation'); sys.path.insert(0,str(K/'scripts')); import rbx
P=pathlib.Path('.').resolve(); N=rbx.total(P); O=P/'frames'; O.mkdir(exist_ok=True); a,b=(av[1],av[2]) if len(av)>2 else (0,N)
F=[f for f in range(a,min(b,N),av[0]) if not (O/f'{f:05d}.jpg').exists()]; print(len(F),rbx.capture(P,O,F),flush=True)
