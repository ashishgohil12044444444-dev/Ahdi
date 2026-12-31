import torch,time,soundfile as sf,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32); O='../skill/big/ref/'
C=dict(
D=("A funny, energetic 17-year-old American boy, bright casual voice, joking tone, clear words.","Bro, are you serious right now? That is the craziest thing I have ever heard. Come on, let's go get some lunch before everything is gone.",51),
E=("A warm, kind 17-year-old American girl, soft clear natural young female voice, gentle and sincere.","Hey, are you okay? You look a little tired today. Sit down with us, we have plenty of food, and I think we can solve this together.",52),
O=("A loyal British male assistant in his forties, refined, calm, polite deep baritone, precise butler-like diction.","Good morning, sir. Your schedule for today is ready. The board is waiting upstairs, and the car will be here in ten minutes.",53),
K=("A strict American female math teacher in her fifties, firm, mature low female voice, dry humor, clear words.","Good morning, class. Please open your books on page forty. I hope that everyone has finished the homework, because I will check it today.",54),
P=("A friendly but official American male school principal, about sixty years old, warm resonant older voice.","Good morning, students and teachers. Welcome to our school. Today is a very important day, and I am proud of every one of you.",55),
F=("A nervous rich American businessman in his fifties, smooth adult male voice, medium pitch, a bit breathless.","Good afternoon. My name is Miller. I run a large company in this city, and I am sure that we can find a solution to this small problem.",56),
V=("An elderly polite chauffeur, soft slightly raspy old male voice, very formal and surprised.","Good morning, sir. The car has been washed and the engine is warm. The weather is lovely today, so the road should be quiet.",57),
C=("A proud middle-aged male chef with a light French accent, warm expressive voice.","Good evening. Tonight I have prepared something very special for you. The soup is hot, the bread is fresh, and dessert will follow.",58))
for k in sys.argv[1:] or C:
    d,t,s=C[k]; torch.manual_seed(s); b=time.time(); w,sr=m.generate_voice_design(text=t,instruct=d,language='English',max_new_tokens=170); sf.write(O+k+'.wav',w[0],sr); open(O+k+'.txt','w').write(t); print(k,round(len(w[0])/sr,1),'s took',round(time.time()-b),flush=True)
