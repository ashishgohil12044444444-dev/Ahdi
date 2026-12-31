import sys,json,re,difflib,os,numpy as np,librosa
from scipy.io import wavfile
from est import L,TAIL
T='../../tts/ty/'; R=48000; pick=dict(a.split('=') for a in sys.argv[1:]); VO={i:v for i,v,_,_ in L}; TX={i:x for i,_,x,_ in L}
ORD={'N':[i for i,v,_,_ in L if v in 'NH'],'R':['c1'],'G':['c4']}; nz=lambda w:re.sub(r'[^a-z]','',w.lower().replace('300','threehundred').replace('12','twelve').replace('40','forty')); CL={}
for c,ids in ORD.items():
    f=T+pick.get(c,c+'0')+'.wav'; x,_=librosa.load(f,sr=R); J_=f+'.json'
    if not os.path.exists(J_):
        from faster_whisper import WhisperModel; W=WhisperModel('small.en',compute_type='int8',cpu_threads=3); seg,_=W.transcribe(np.pad(librosa.resample(x,orig_sr=R,target_sr=16000),(0,8000)),language='en',word_timestamps=True,condition_on_previous_text=False); json.dump([(q.word,q.start,q.end) for s in seg for q in s.words],open(J_,'w'))
    w=[(nz(q[0]),q[1],q[2]) for q in json.load(open(J_)) if nz(q[0])]; print(c,' '.join(q[0] for q in w)); ex=[(nz(q),i,k) for i in ids for k,q in enumerate(TX[i].split())]; hit={}
    for a,b,n in difflib.SequenceMatcher(None,[e[0] for e in ex],[q[0] for q in w],autojunk=False).get_matching_blocks():
        for k in range(n): hit[a+k]=w[b+k]
    e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same')[::480]); on=e>max(.012,.03*e.max()); B=[];st=None
    for k,v in enumerate(np.r_[on,False]):
        if v and st is None: st=k
        if not v and st is not None: B.append([st*.01,k*.01]); st=None
    J=[B[0]]
    for b in B[1:]:
        if b[0]-J[-1][1]<.14: J[-1][1]=b[1]
        else: J.append(b)
    J=[b for b in J if b[1]-b[0]>.05]; pe=0; P={i:[(n,hit[n]) for n,q in enumerate(ex) if q[1]==i and n in hit] for i in ids}
    for z,i in enumerate(ids):
        g=P[i]; nx=next((P[j][0][1][1] for j in ids[z+1:] if P[j]),1e9)
        I=[b for b in J if b[0]>pe-.05 and b[1]<nx+.15] if not g else [b for b in J if b[1]>g[0][1][1]+.05 and b[0]<g[-1][1][2]-.05 and b[0]>pe-.05]
        if not I: print('MISSING',i); continue
        if c=='G' and len(I)>1:        # shorter pause after "Sir."
            cut=int((I[1][0]-.06)*R); keep=int((I[0][1]+.30)*R)
            if cut>keep: d_=(cut-keep)/R; x=np.r_[x[:keep],x[cut:]]; g=[(n,q if k==0 else (q[0],q[1]-d_,q[2]-d_)) for k,(n,q) in enumerate(g)]; I=[I[0],[I[1][0]-d_,I[-1][1]-d_]]
        a,b=I[0][0],I[-1][1]; pe=b; CL[i]=(x[int(max(0,a-.04)*R):int((b+.09)*R)],a-.04,[(ex[n][2],q[1],q[2]) for n,q in g]); print('  ',i,f'{a:.2f}-{b:.2f}',len(I),len(g),'/',len(TX[i].split()))
t=0;A=[];LN=[];W=[]
for k,(i,v,x,g) in enumerate(L):
    t+=g; w=x.split(); c=CL[i]; y=c[0].astype(float); n=len(y); y=y*(.15 if v in 'RG' else .13)/np.sqrt(np.mean(y[np.abs(y)>.02]**2)); y=np.tanh(y*1.1)/1.1; f=int(.02*R); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); A.append((t,y)); d=n/R; have={a:(p-c[1],q-c[1]) for a,p,q in c[2]}
    if i=='h2': have={0:(.02,.27),1:(.28,.50),2:(.52,d-.06)}
    s=[have.get(j,(None,))[0] for j in range(len(w))]; s[0]=.02
    for j in range(1,len(w)):
        if s[j] is None: m=next((q for q in range(j,len(w)) if s[q] is not None),None); e=s[m] if m else d-.1; m=m or len(w); s[j]=s[j-1]+(e-s[j-1])/(m-j+1)
        s[j]=max(s[j],s[j-1]+.06)
    for j,q in enumerate(w): e=have.get(j,(None,None))[1] or d-.05; e=min(max(e,s[j]+.12),s[j+1] if j+1<len(w) else d-.03); W.append(dict(w=q,line=k,s=round(t+s[j],3),e=round(t+max(e,s[j]+.08),3)))
    LN.append(dict(id=i,v=v,text=x,start=round(t,3),end=round(t+d-.06,3),pause=None)); t+=d-.06
D=t+TAIL; O=np.zeros(int(D*R)+1)
for a,y in A: k=int(a*R); O[k:k+len(y)]+=y[:len(O)-k]
wavfile.write('data/voice.wav',R,(np.clip(O,-1,1)*32767).astype(np.int16)); json.dump(dict(duration=round(D,3),lines=LN),open('data/lines.json','w'),indent=0); json.dump(W,open('data/words.json','w')); print('film',round(D,2),' '.join(f"{l['id']}={l['start']:.1f}-{l['end']:.1f}" for l in LN))
open('script.txt','w').write('# own voices: never run rbx voice\n'+'\n'.join(f'voice {v} = am_puck 1' for v in 'NHRG')+'\n\n'+'\n'.join(f'{i} | {v} | {x}' for i,v,x,_ in L)+'\n')
