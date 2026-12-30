import json,sys; p=sys.argv[1]; f=json.load(open(p+'.voiced.json')); L=[dict(label=f'{i+1} {k}',film=f,i=i,u=s['d']*k) for i,s in enumerate(f['scenes']) for k in (.1,.5,.92)]; h=len(L)//2
json.dump(L[:h],open(p+'a.json','w')); json.dump(L[h:],open(p+'b.json','w'))
