import torch,time,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32)
B="A 14-year-old American boy with a medium-low, slightly husky youthful voice, calm natural chest voice, never high or squeaky, actor in an animated drama, clean studio recording. "
C=dict(
B=(B+"He holds back tears and speaks slowly and low, his voice cracking with grief, quiet sobs between the words.","No, please. I didn't know. All this time, I didn't know. It was me. I'm so sorry.",[122]),
H=(B+"He is proud and amazed, speaking with a big smile, energetic and confident, slightly breathless.","Look at me. I can do it. I can really do it. For the first time in my life, I am strong.",[131,132]))
for k,(d,t,SS) in C.items():
    n=5 if k=="B" else 3
    for s in SS:
        torch.manual_seed(s); b=time.time(); w,sr=m.generate_voice_design(text=[t]*2,instruct=[d]*2,language=['English']*2,max_new_tokens=150)
        for x in w: sf.write(f'emo/{k}{n}.wav',x,sr); n+=1
        print(k,s,'took',round(time.time()-b),flush=True)
    open(f'emo/{k}n.txt','w').write(t)
print('DONE',flush=True)
