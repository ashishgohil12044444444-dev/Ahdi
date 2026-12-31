# sheetc.sh answer name: pictures of a film of the crew
cd /tmp/claude-0/s/918851586084/scratchpad/sk/app; node ai.mjs compile ../../ai/$1.json $1 1 2>&1 | grep -v 404 | cut -c1-200; python3 - $1 <<'PY'
import json,sys
n=sys.argv[1]; J=json.load(open(f'../../ai/{n}.json')); f=json.load(open(f'{n}.film.json')); A=[]
print([(p['id'],p.get('who') or p.get('animal')) for p in J['people']],[d['id'] for d in J['designs']])
for i,z in enumerate(f['scenes']):
    T=[a for k,v in z['it'].items() if not v.get('bg') for a in (v.get('a') or []) if a['n'] in('putin','smash','helpup','grab','belly','toss','flyback','slip','feed')]; u=min(z['d']*.55,z['d']-.2)
    if T: a=T[0]; u=min(z['d']-.1,a['t']+{'helpup':1.0,'smash':1.75,'belly':1.0,'toss':.8,'slip':.9}.get(a['n'],.8))
    A.append(dict(label=str(i+1),film=f,i=i,u=u)); print(i+1,z['place'][:22],z['mood'],z['d'],{k:(v.get('a') or [{}])[-1].get('n') for k,v in z['it'].items() if not k.startswith(('x_','t_chunk','t_coin'))},z['shots'][0]['k'],[q['who'][:4]+': '+q['x'][:46] for q in z['says']],[x['n'] for x in z.get('fx',[])])
h=(len(A)+1)//2; json.dump(A[:h],open('q_a.json','w')); json.dump(A[h:],open('q_b.json','w'))
PY
rm -f q_a.jpg q_b.jpg; for k in a b; do timeout 80 node looklite.mjs q_$k.json q_$k.jpg 230 409 8 0 1 2>&1 | grep -v '^$\|toNonIndexed' | cut -c1-200 & done; wait; montage q_a.jpg q_b.jpg -tile 1x -geometry +0+0 q_.jpg
