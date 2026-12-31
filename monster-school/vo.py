# cuts the long takes into lines, sets them on a clock, levels them
import sys,json,re,difflib,numpy as np,librosa
from scipy.io import wavfile
from plan import *
T='../../tts/ms/'; pick=dict(a.split('=') for a in sys.argv[1:]); R=48000
N1="h1 h1b h2 h4 m1 m3 g2 s1 s2 s3 s4 s5 s6".split();N2="f1 f2 f4 e2 e3 e5 e7 e9 z1 z3 z4 z5".split()
ORD=dict(N=N1+N2,P=['h3','g1','e1','e6','e8','e11'],M=['m2','e4','e10','z2','z3m','z3g'],Y=['f3','z3y','y1'],X=['g3','s5x']); TX={i:x for i,_,x,_ in L}; VO={i:v for i,v,_,_ in L}
nz=lambda w:re.sub(r'[^a-z]','',w.lower().replace('49','fortynine'))
CL={}
only=pick.pop('only',None)
for c,ids in ORD.items():
    if only and c not in only: continue
    x,_=librosa.load(T+pick.get(c,c+'0')+'.wav',sr=R); y=librosa.resample(x,orig_sr=R,target_sr=16000)
    import os; J_=T+pick.get(c,c+'0')+'.words.json'
    if not os.path.exists(J_):
        from faster_whisper import WhisperModel; W=WhisperModel('small.en',compute_type='int8',cpu_threads=2)
        seg,_=W.transcribe(np.pad(y,(0,8000)),language='en',word_timestamps=True,condition_on_previous_text=False); json.dump([(q.word,q.start,q.end) for s in seg for q in s.words],open(J_,'w'))
    w=[(nz(q[0]),q[1],q[2]) for q in json.load(open(J_))]; w=[q for q in w if q[0]]
    ex=[(nz(q),i,k) for i in ids for k,q in enumerate(TX[i].replace('-',' ').split())]; hit={}
    for a,b,n in difflib.SequenceMatcher(None,[e[0] for e in ex],[q[0] for q in w],autojunk=False).get_matching_blocks():
        for k in range(n): hit[a+k]=w[b+k]
    # loudness every 10 ms; sound islands
    h=480; e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same')[::h]); on=e>max(.012,.03*e.max()); 
    B=[]; st=None
    for k,v in enumerate(np.r_[on,False]):
        if v and st is None: st=k
        if not v and st is not None: B.append([st*.01,k*.01]); st=None
    J=[B[0]]
    for b in B[1:]:
        if b[0]-J[-1][1]<.16: J[-1][1]=b[1]
        else: J.append(b)
    J=[b for b in J if b[1]-b[0]>.05]; print(c,len(J),'islands',len(hit),'/',len(ex),'words')
    pos={}
    for i in ids:
        k=[n for n,q in enumerate(ex) if q[1]==i]; g=[(n,hit[n]) for n in k if n in hit]; pos[i]=(k,g)
    pe=0.0
    for z,i in enumerate(ids):
        k,g=pos[i]; nx=next((pos[j][1][0][1][1] for j in ids[z+1:] if pos[j][1]),len(x)/R+1)
        if not g: I=[b for b in J if b[0]>pe-.05 and b[1]<nx+.1]
        else:
            s,en=g[0][1][1],g[-1][1][2]
            if g[0][0]!=k[0]: s=min(s,next((b[0] for b in J if b[0]>pe+.02 and b[0]>s-1.3),s))
            if g[-1][0]!=k[-1]: en=max([en]+[b[1] for b in J if b[1]<nx-.05 and b[1]<en+1.3])
            I=[b for b in J if b[1]>s+.05 and b[0]<en-.05 and b[0]>pe-.05] or [min(J,key=lambda b:abs(b[0]-s))]
        if not I: print('   MISSING',i); CL[i]=None; continue
        a,b=I[0][0],I[-1][1]; pe=b
        CL[i]=(x[int(max(0,a-.04)*R):int((b+.09)*R)],a-.04,[(ex[n][2],q[1],q[2]) for n,q in g]); print('  ',i,f'{a:.2f}-{b:.2f}',len(I),'|',' '.join(q[0] for _,q in g),'' if len(g)==len(k) else '   <-- '+TX[i])
if not only: np.save('data/cuts.npy',CL,allow_pickle=True)
