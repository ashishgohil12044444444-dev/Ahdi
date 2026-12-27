# lines of plan.py in batches: ../skill/cat/vo/<id>.wav
import sys,os,time,torch,soundfile as sf
sys.path.insert(0,'../skill/cat'); from plan import S
from qwen_tts import Qwen3TTSModel
N=int(os.environ.get('N','6')); torch.set_num_threads(4); R='../skill/cat/ref/'; O='../skill/cat/vo/'
m=Qwen3TTSModel.from_pretrained('base',device_map='cpu',dtype=torch.float32); PR={}
T=[(i,'N' if v=='H' else v,x) for sc in S for i,v,x,_ in S[sc] if not os.path.exists(O+i+'.wav')]; T.sort(key=lambda q:len(q[2]))      # equal lengths together
for k in range(0,len(T),N):
    B=T[k:k+N]
    for _,v,_ in B:
        if v not in PR: PR[v]=m.create_voice_clone_prompt(ref_audio=R+v+'.wav',ref_text=open(R+v+'.txt').read())
    b=time.time(); torch.manual_seed(100+k); n=max(len(x.split()) for *_,x in B)
    w,sr=m.generate_voice_clone(text=[x for *_,x in B],language=['English']*len(B),voice_clone_prompt=[PR[v][0] for _,v,_ in B],max_new_tokens=int(n*7.5+45))
    for (i,v,x),y in zip(B,w): sf.write(O+i+'.wav',y,sr); print(i,v,len(x.split()),'words',round(len(y)/sr,1),'s',flush=True)
    import gc; gc.collect()
    print('batch',k//N+1,'of',-(-len(T)//N),'took',round(time.time()-b),'s',flush=True)
