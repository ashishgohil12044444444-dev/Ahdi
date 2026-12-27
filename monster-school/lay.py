import json,sys,numpy as np; from scipy.io import wavfile; from plan import *
R=48000; CL=np.load('data/cuts.npy',allow_pickle=True).item(); FAST={'N':1.0}
GAIN={'y1':1.0}; t=0; A=[]; LN=[]; W=[]; FIX=json.load(open('fix.json')) if __import__('os').path.exists('fix.json') else {}
for k,(i,v,x,g) in enumerate(L):
    t+=g; w=x.replace('-',' ').split(); c=CL[i]; y=c[0].astype(float); n=len(y); r=np.sqrt(np.mean(y[np.abs(y)>.02]**2)); y=y*(.15 if v in 'PMX' else .13)/r; y=np.tanh(y*1.1)/1.1; f=int(.02*R); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    A.append((t,y)); d=n/R; have={a:(p-c[1],q-c[1]) for a,p,q in c[2]}; have.update({int(a):b for a,b in FIX.get(i,{}).items()})
    s=[have.get(j,(None,None))[0] for j in range(len(w))]; s[0]=.02
    for j in range(1,len(w)):
        if s[j] is None:
            m=next((q for q in range(j,len(w)) if s[q] is not None),None); e=s[m] if m else d-.1; m=m or len(w); s[j]=s[j-1]+(e-s[j-1])/(m-j+1)
        s[j]=max(s[j],s[j-1]+.06)
    for j,q in enumerate(w):
        e=have.get(j,(None,None))[1] or d-.05; e=min(max(e,s[j]+.12),s[j+1] if j+1<len(w) else d-.03); W.append(dict(w=q,line=k,s=round(t+s[j],3),e=round(t+max(e,s[j]+.08),3)))
    LN.append(dict(id=i,v=v,text=x,start=round(t,3),end=round(t+d-.06,3),pause=None)); t+=d-.06
D=t+TAIL; O=np.zeros(int(D*R)+1)
for a,y in A: k=int(a*R); O[k:k+len(y)]+=y[:len(O)-k]
wavfile.write('data/voice.wav',R,(np.clip(O,-1,1)*32767).astype(np.int16)); json.dump(dict(duration=round(D,3),lines=LN),open('data/lines.json','w'),indent=0); json.dump(W,open('data/words.json','w')); print('film',round(D,2)); print(' '.join(f"{l['id']}={l['start']:.1f}-{l['end']:.1f}" for l in LN))
