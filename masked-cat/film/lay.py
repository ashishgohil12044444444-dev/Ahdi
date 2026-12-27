# lay.py n [n ...] : lines of scene n on the clock. Uses vo/<id>.wav (word times by whisper, kept in vo/<id>.json); a missing line gets guessed times
import sys,json,re,os,difflib,numpy as np
from scipy.io import wavfile
from plan import S,TAIL
import os; [os.makedirs(f's{n}/data',exist_ok=True) for n in S]
R=48000; nz=lambda w:re.sub(r'[^a-z0-9]','',w.lower()); W=None; NUM={'42':['forty','two'],'200':['two','hundred'],'150':['one','hundred','and','fifty'],'200000':['two','hundred','thousand'],'150000':['one','hundred','and','fifty','thousand'],'100000':['a','hundred','thousand'],'10':['ten'],'11':['eleven'],'5':['five'],'9':['nine'],'6':['six'],'1':['one'],'300':['three','hundred'],'12':['twelve'],'40':['forty'],'50':['fifty'],'20':['twenty'],'4':['four'],'2':['two'],'3':['three']}
def words(i,x):
    global W; f=f'vo/{i}.json'
    if not os.path.exists(f):
        import librosa
        if W is None:
            from faster_whisper import WhisperModel; W=WhisperModel('small.en',compute_type='int8',cpu_threads=2)
        y=librosa.resample(x,orig_sr=R,target_sr=16000); s,_=W.transcribe(np.pad(y,(1600,8000)),language='en',word_timestamps=True,condition_on_previous_text=False); json.dump([(q.word,q.start-.1,q.end-.1) for g in s for q in g.words],open(f,'w'))
    return json.load(open(f))
def line(i,v,t):
    import librosa
    x,_=librosa.load(f'vo/{i}.wav',sr=R); e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same')[::480]); on=np.where(e>max(.010,.03*e.max()))[0]; a,b=max(0,on[0]*480-int(.03*R)),min(len(x),on[-1]*480+int(.10*R)); x=x[a:b]
    # long holes inside a line are made shorter
    e=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same')[::480]); q=e<max(.010,.03*e.max()); k=0; keep=np.ones(len(x),bool)
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if (j-k)*.01>.62: keep[(k+31)*480:(j-31)*480]=False
            k=j
        else: k+=1
    x=x[keep]; x=x*(.135 if v in 'NH' else .14)/np.sqrt(np.mean(x[np.abs(x)>.02]**2)); x=np.tanh(x*1.1)/1.1; f=int(.015*R); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); return x
for n in map(int,sys.argv[1:]):
    t=0;A=[];LN=[];WD=[];bad=[]
    for k,(i,v,tx,g) in enumerate(S[n]):
        t+=g; w=tx.replace('-',' ').split() if False else tx.split()
        if os.path.exists(f'vo/{i}.wav'):
            x=line(i,v,t); d=len(x)/R; A.append((t,x)); h=[]
            for a,p,q in words(i,x):
                z=NUM.get(nz(a),[nz(a)])
                for m,y in enumerate(z): h.append((y,p+(q-p)*m/len(z),p+(q-p)*(m+1)/len(z)))
            h=[q for q in h if q[0]]; ex=[nz(q) for q in w]; hit={}
            for a,b,c in difflib.SequenceMatcher(None,ex,[q[0] for q in h],autojunk=False).get_matching_blocks():
                for m in range(c): hit[a+m]=h[b+m]
            if len(hit)<.8*len(ex): bad.append((i,len(hit),len(ex),' '.join(q[0] for q in h)))
            s=[hit[j][1] if j in hit else None for j in range(len(w))]; s[0]=.02
            for j in range(1,len(w)):
                if s[j] is None: m=next((q for q in range(j,len(w)) if s[q] is not None),None); e=s[m] if m else d-.1; m=m or len(w); s[j]=s[j-1]+(e-s[j-1])/(m-j+1)
                s[j]=max(s[j],s[j-1]+.05)
            for j,q in enumerate(w): e=hit[j][2] if j in hit else d-.05; e=min(max(e,s[j]+.12),s[j+1] if j+1<len(w) else d-.03); WD.append(dict(w=q,line=k,s=round(t+s[j],3),e=round(t+max(e,s[j]+.07),3)))
        else:
            q0=t
            for q in w: d=.14+.046*len(q); WD.append(dict(w=q,line=k,s=round(q0,3),e=round(q0+d,3))); q0+=d+(.35 if q.endswith('...') else .16 if q[-1] in '.,?!' else 0)
            d=WD[-1]['e']-t; bad.append((i,'guessed'))
        LN.append(dict(id=i,v=v,text=tx,start=round(t,3),end=round(t+d-.05,3),pause=None)); t+=d-.05
    D=t+TAIL[n]; O=np.zeros(int(D*R)+1)
    for a,y in A: k=int(a*R); O[k:k+len(y)]+=y[:len(O)-k]
    P=f's{n}/data/'; wavfile.write(P+'voice.wav',R,(np.clip(O,-1,1)*32767).astype(np.int16)); json.dump(dict(duration=round(D,3),lines=LN),open(P+'lines.json','w'),indent=0); json.dump(WD,open(P+'words.json','w'))
    open(f's{n}/script.txt','w').write('# own voices: never run rbx voice\n'+'\n'.join(f'voice {v} = am_puck 1' for v in sorted({q[1] for q in S[n]}))+'\n\n'+'\n'.join(f'{i} | {v} | {x}' for i,v,x,_ in S[n])+'\n')
    print('scene',n,round(D,1),'s',' '.join(f"{l['id']}={l['start']:.1f}" for l in LN)); print('  check',bad)
