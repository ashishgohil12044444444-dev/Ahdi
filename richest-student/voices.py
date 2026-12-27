# voices of "Monster School": each character says all lines in one go (one take = one voice), several takes
import sys,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32)
C=dict(
N=("A 17-year-old American teenage boy narrating his own funny story. Warm, confident, natural young male voice, medium-low pitch, relaxed and charming, clear words, good comic timing, animated family film narrator.","In this world, the richest person in the country is... me. ... Three hundred companies. ... Twelve private jets. ... Forty luxury cars. ... So why do I ride this old bicycle to school? ... Sorry, man. ... Behind me, three black cars stopped. ... Absolutely not! I'm here to study, not run a business! ... Because at school, nobody knows who I really am.",420),
R=("An arrogant spoiled 18-year-old rich American boy, loud, annoyed, sneering teenage male voice, clear words.","Hey! Are you blind? Watch where you're going!",90),
G=("A huge serious bodyguard, deep calm adult male voice, low pitch, speaking quietly into a radio, professional.","Sir. Should we handle this?",70))
for a in sys.argv[1:]:
    k,s=a[0],int(a[1:]);d,t,n=C[k];torch.manual_seed(300+s);b=time.time()
    w,sr=m.generate_voice_design(text=t,instruct=d,language='English',max_new_tokens=n);sf.write(f'ty/{a}.wav',w[0],sr);print(a,round(len(w[0])/sr,1),'s took',round(time.time()-b),flush=True)
