import json,re,numpy as np
from scipy.io import wavfile
J=json.load(open('../skill/four/data/lines.json'));W=json.load(open('../skill/four/data/words.json'));L=J['lines'];D=J['duration'];sr,v=wavfile.read('../skill/four/data/voice.wav');v=v/32768 if v.dtype==np.int16 else v
n=int(D*30)+2;A={k:[0]*n for k in'NKBT'}
for l in L:
    for f in range(int(l['start']*30),min(n,int(l['end']*30)+1)):
        x=v[int(f/30*sr):int((f+1)/30*sr)]; A[l['v']][f]=round(float(np.sqrt((x**2).mean())),3) if len(x) else 0
json.dump(dict(words=[dict(w=w['w'],s=w['s'],e=w['e'],v=L[w['line']]['v'],id=L[w['line']]['id']) for w in W],L={l['id']:[l['start'],l['end']] for l in L},D=D,**A),open('ch32/words.json','w'))
h=open('ch30/film.html').read().replace('/ch30/words.json','/ch32/words.json');i=h.index('const SH=[');j=h.index('const mt=new T.Object3D()')
def r(a,b,c=1):
    global h; assert h.count(a)>=1,a; h=h.replace(a,b)
h=h[:i]+open('ch32/shots.js').read()+h[j:]
r("const n=t>=8.5&&!(t>=23.35&&t<24.45);","const n=NT;");r("(s[0]>=13.2&&s[0]<14&&0||9)","9");r("for(const f of[15.62,19.62])","for(const f of[RIP])")
r("t>=26.85&&!raw","t>=BAN&&!raw");r("ss(t,26.85,27.15)","ss(t,BAN,BAN+.3)");r("(t-26.85)/.35","(t-BAN)/.35");r("if(t>29.75)","if(t>END-.3)");r("li(t,29.75,30)","li(t,END-.3,END-.03)")
r("const cap=t=>","const BAN=1e9;const cap=t=>");r("noob.hat.visible=true;sh=0;","noob.hat.visible=sahur.hat.visible=true;duck.g.scale.setScalar(1);deer.g.scale.setScalar(1);ngate(0);red.intensity=lp2.intensity=0;DARK=0;five.scale.setScalar(1);five.rotation.set(0,0,0);ey(eF,0);ey(eN,0);fake.hat.visible=noob2.hat.visible=true;fake.m.material.color.set(0xffffff);for(const k of['uL','uR','fL','fR'])fake.B[k].scale.setScalar(1);titan.core.scale.setScalar(.3);sh=0;")
r("W.snow(t,cam.position)","W.snow(t,INS?V(0,500,0):cam.position)");r("W.twinkle(t,n?1:.75)","W.twinkle(t,DARK?0:INS?.3:.7)");r("'#6ff4ff'","'#ff3028'")
r("X.globalAlpha=n?.34:.16","X.globalAlpha=.24");r("rgba(8,10,40,.42)","rgba(2,3,14,.72)")
open('ch32/film.html','w').write(h)
