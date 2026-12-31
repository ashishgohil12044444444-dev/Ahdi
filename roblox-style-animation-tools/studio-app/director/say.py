# voices with Kokoro for a film: every line gets a file; the film gets the true lengths
import json,sys,os,re,numpy as np; from kokoro_onnx import Kokoro
import wave
class sf:
    @staticmethod
    def write(p,x,r):
        w=wave.open(p,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes((np.clip(x,-1,1)*32767).astype("<i2").tobytes()); w.close()
f,out=sys.argv[1:3]; F=json.load(open(f)); K=Kokoro(os.path.expanduser('~/.roblox-style/kokoro/kokoro-v1.0.onnx'),os.path.expanduser('~/.roblox-style/kokoro/voices-v1.0.bin')); os.makedirs(out,exist_ok=True); print([v for v in K.get_voices() if v[0]=='h'])
def who(k):
    c=F['cast'].get(k,{}); w=(c.get('look') or {}).get('who','') or ('boy' if c.get('c')=='leo' else 'man'); w=w.lower()
    if 'old woman' in w or 'grandma' in w: return 'hf_beta',.92,.97
    if 'old' in w or 'grand' in w: return 'hm_omega',.88,.90
    if re.search('woman|mom|lady',w): return 'hf_alpha',1.0,1.0
    if 'girl' in w: return 'hf_beta',1.02,1.14
    if re.search('boy|kid|baby|teen|child',w): return 'hf_alpha',1.04,1.10
    return 'hm_psi',1.0,.97
EN={'hf_beta':('af_bella',1.0),'hm_omega':('bm_george',.9),'hf_alpha':('af_heart',1.0),'hm_psi':('am_michael',1.0),'boy':('am_puck',1.10)}
n=0
for i,s in enumerate(F['scenes']):
    for j,q in enumerate(s['says']):
        v,sp,p=who(q.get('off') or q['who']) if (q.get('off') or q['who'])!='N' else ('hf_alpha',1.0,1.10)
        w_=(q.get('off') or q['who']); L_='hi' if any('\u0900'<=c<='\u097f' for c in q['x']) else 'en-us'
        if L_!='hi': v,p=EN['boy'] if w_!='N' and (F['cast'].get(w_,{}).get('c')=='leo') else ('af_heart',.97) if w_=='N' else (EN[v][0],p)
        x,r=K.create(q['x'],voice=v,speed=sp/p,lang=L_); a=np.abs(x)>.01; x=x[max(0,a.argmax()-600):len(x)-max(0,a[::-1].argmax()-1800)]; m=int(len(x)/p); x=np.interp(np.linspace(0,len(x)-1,m),np.arange(len(x)),x); x=x/np.abs(x).max()*.86
        id=f'v{i}_{j}'; sf.write(f'{out}/{id}.wav',x.astype('float32'),r); q['file']=id; q['d']=round(len(x)/r,2); n+=1
    t=.22
    for q in s['says']: q['t']=round(t,2); t+=q['d']+.14
    if s['says']: s['d']=round(max(s['d'],t+.12)*20)/20
json.dump(F,open(f.replace('.film.json','.voiced.json'),'w'),ensure_ascii=False); print(n,'lines',round(sum(s['d'] for s in F['scenes']),1),'s')
