# designs a voice from a description and speaks the film's lines with it, several takes each
import sys,time,json,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.bfloat16 if 'bf' in sys.argv else torch.float32)
G="A funny, feisty American grandmother, about 78 years old. Clearly an old woman's voice: slightly raspy, a little shaky, thin and warm, cartoon-animation character acting. "
K="A real 8-year-old American boy with a natural, soft, slightly husky child voice, clean studio recording, like a child actor in an animated family film. "
J=[('b4','G','I can do that.','Smug, confident, quick, with a cheeky smile.'),
('b8','G','Moon, here I come!','Shouting with wild joy and excitement, about to blast off like a rocket.'),
('h1','G',"Then why didn't MINE work?",'Grumpy, offended and complaining, stressing the word mine.'),
('h4','G','Uh-oh.','Nervous, realising something is about to go wrong.'),
('h5','G','In this town... on the moon...','Happy, dreamy and proud, as if hosting her own show.'),
('d3','K','What year is it?!','Bewildered and worried, calling out to an old man, eyes wide, not screaming.')]
want=[a for a in sys.argv[1:] if a in {j[0] for j in J}] or [j[0] for j in J]
n=next((int(a[2:]) for a in sys.argv if a.startswith('n=')),2);s0=next((int(a[2:]) for a in sys.argv if a.startswith('s=')),0)
for id,v,t,how in J:
    if id not in want: continue
    for s in range(s0,s0+n):
        torch.manual_seed(100+s);a=time.time()
        w,sr=m.generate_voice_design(text=t,instruct=(G if v=='G' else K)+how,language='English',max_new_tokens=120)
        sf.write(f'out/{id}_{s}.wav',w[0],sr);print(id,s,round(len(w[0])/sr,2),'s took',round(time.time()-a),flush=True)
