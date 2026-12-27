# grandma says all her lines in one go, so it is one and the same voice
import sys,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32)
D=dict(C="Elderly Southern grandmother, 78 years old, husky weathered voice, slow vibrato of old age, low female pitch, sassy, stubborn and playful, theatrical animated film acting.")   # used in the film: voice C, take 1
T="I can do that. ... Moon, here I come! ... Then why didn't MINE work? ... Uh-oh. ... In this town... on the moon..."
s0,n=int(sys.argv[1]),int(sys.argv[2])
for s in range(s0,s0+n):
    for k,d in D.items():
        torch.manual_seed(700+s);a=time.time();w,sr=m.generate_voice_design(text=T,instruct=d,language='English',max_new_tokens=260)
        sf.write(f'gma/{k}{s}.wav',w[0],sr);print(k,s,round(len(w[0])/sr,1),'s took',round(time.time()-a),flush=True)
