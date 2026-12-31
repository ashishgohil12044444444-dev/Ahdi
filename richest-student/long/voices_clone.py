# every line of plan.py in the voice of its reference: ../skill/big/vo/<id>.wav
import sys,os,time,torch,numpy as np,soundfile as sf,librosa
sys.path.insert(0,'../skill/big'); from plan import S
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(int(os.environ.get('TH','4'))); R='../skill/big/ref/'; O='../skill/big/vo/'
if not os.path.exists(R+'N.wav'):
    x,sr=sf.read('ty/N0.wav'); sf.write(R+'N.wav',x[:int(9.75*sr)],sr); open(R+'N.txt','w').write("In this world, the richest person in the country is... me. Three hundred companies. Twelve private jets. Forty luxury cars.")
    x,sr=sf.read('ty/R0.wav'); sf.write(R+'R.wav',x,sr); open(R+'R.txt','w').write("Hey! Are you blind? Watch where you're going!")
    x,sr=sf.read('ty/G0.wav'); sf.write(R+'G.wav',x,sr); open(R+'G.txt','w').write("Sir. Should we handle this?")
m=Qwen3TTSModel.from_pretrained('base',device_map='cpu',dtype=torch.float32); PR={}
want=sys.argv[1:]
for sc in S:
    for i,v,x,_ in S[sc]:
        f=O+i+'.wav'; k='N' if v=='H' else v
        if want and i not in want or (os.path.exists(f) and not want): continue
        if k not in PR: PR[k]=m.create_voice_clone_prompt(ref_audio=R+k+'.wav',ref_text=open(R+k+'.txt').read())
        n=len(x.split()); torch.manual_seed(int(os.environ.get('SEED','7'))+sum(map(ord,i))); b=time.time()
        w,sr=m.generate_voice_clone(text=x,language='English',voice_clone_prompt=PR[k],max_new_tokens=int(n*7.5+45)); sf.write(f,w[0],sr); print(i,v,n,'words',round(len(w[0])/sr,1),'s took',round(time.time()-b),flush=True)
