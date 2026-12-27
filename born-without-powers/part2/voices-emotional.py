import torch,time,soundfile as sf,os,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32)
B="A 12-year-old American boy, natural youthful clear voice, child actor in an animated family film, clean studio recording. "; G="A sweet 8-year-old American girl, natural light child voice, child actor in an animated family film, clean studio recording. "
C=dict(
A=(B+"He whispers very quietly and slowly, ashamed and close to the microphone, sad, breathy.","I never told anyone about this. It was me. I did it, and I am so sorry.",11),
B=(B+"He is crying, his voice is shaking and breaking with tears, desperate, sobbing between the words.","No, no, please. I didn't know. All this time, I didn't know. It was me. I'm so sorry.",21),
H=(B+"He is amazed and thrilled, breathless with joy, bright and fast, almost laughing.","Look at me! I can do it! I can really do it! For the first time in my life, I am strong!",31),
Q=(G+"She is terrified and out of breath, calling for help, her voice trembling, almost crying.","Wait for me! Please, wait! I can't hold on anymore, I'm falling, help me!",41),
T=("A strong American father in his forties, warm deep voice, now exhausted and broken, speaking slowly and quietly, holding back tears.","I don't know what to do anymore. I tried everything I could. I am so tired, and I am scared.",51),
S=("An ancient dark giant, extremely deep low resonant male voice, slow, calm and gentle, smiling, friendly in a frightening way, cinematic villain.","Good evening, my boy. I have waited for you for a very long time. Do not be afraid of me.",61))
for k in sys.argv[1:] or C:
    d,t,s=C[k]
    if os.path.exists(f'emo/{k}2.wav'): continue
    torch.manual_seed(s); b=time.time(); w,sr=m.generate_voice_design(text=[t]*3,instruct=[d]*3,language=['English']*3,max_new_tokens=170)
    for i,x in enumerate(w): sf.write(f'emo/{k}{i}.wav',x,sr)
    open(f'emo/{k}.txt','w').write(t); print(k,[round(len(x)/sr,1) for x in w],'s took',round(time.time()-b),flush=True)
print('DONE',flush=True)
