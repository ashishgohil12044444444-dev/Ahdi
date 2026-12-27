import torch,time,soundfile as sf,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32); O='../skill/cat/ref/'
C=dict(
M=("An eleven-year-old American girl, bright, sweet, high-pitched child voice, lively and heartfelt, clear words.","Hi! My name is Mia and I am eleven years old. I love racing, and I love cats, and tomorrow I am going to draw a really big picture.",61),
C=("A very excited American male sports commentator at a big car race, powerful, fast, booming stadium voice, thrilling energy.","Ladies and gentlemen, what a night! The cars are ready, the crowd is going wild, and here they come around the last corner!",62),
V=("An arrogant young American man in his twenties, cocky, mocking, loud and theatrical villain voice, clear words.","Look at me! I am the best there is, and everybody in this city knows it. Nobody can beat me, nobody!",63),
D=("A warm, loving American father in his late thirties, deep gentle voice, calm, a little smile in it.","Come here, you two. Sit down next to me. I want to tell you something important, and I want you to remember it.",64),
J=("A gruff but kind-hearted American mechanic in his fifties, deep gravelly voice, down to earth.","Listen, kid. I checked the engine twice and the tires are new. The rest is up to you. Now go out there and be careful.",65),
W=("A calm, caring female doctor in her forties, warm, serious, mature low female voice, American accent.","Good morning. Please have a seat. I have looked at all the results, and I want to explain them to you slowly.",66),
Z=("A snobby thirteen-year-old American girl, sassy, teasing, nasal valley-girl tone, clear words.","Oh my gosh, seriously? Who wears that to school? Come on, let's go, I do not want to be late for lunch.",67),
L=("A giggly thirteen-year-old American girl, playful, higher and softer voice, mischievous tone, clear words.","Hee hee, you are so funny! Did you see his face? I can't believe it. Wait for me, I am coming with you!",68),
X=("A cool, confident American woman in her late twenties, tough racing driver, slightly husky voice, respectful.","I have been racing for ten years, and I have seen a lot of things. But I have never seen anything like this.",69))
for k in sys.argv[1:] or C:
    d,t,s=C[k]; torch.manual_seed(s); b=time.time(); w,sr=m.generate_voice_design(text=t,instruct=d,language='English',max_new_tokens=170); sf.write(O+k+'.wav',w[0],sr); open(O+k+'.txt','w').write(t); print(k,round(len(w[0])/sr,1),'s took',round(time.time()-b),flush=True)
