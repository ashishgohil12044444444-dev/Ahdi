# voices of "Monster School": each character says all lines in one go (one take = one voice), several takes
import sys,time,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained('model',device_map='cpu',dtype=torch.float32)
N1="In this world, monsters go to school too! ... And I'm the only human there. ... And rule number one is... ... It's all my mom's fault. ... The school form said: describe your child. ... So they sent me here. ... I'm... a Monday. ... First class: scaring. ... The dragon got an eight. ... The demon got a nine. ... Then it was my turn. ... Surprise... math test. ... I got a hundred!"
N2="In one week, I was the scariest kid in school. ... But little Yeti couldn't scare anybody. ... So I helped him. He was my first friend. ... They opened the magic door. And behind it was... my own bedroom. ... And my mom. ... Forty-nine monsters hid behind me. ... That's my mom. ... Uh-oh. Rule number one. ... On Monday, the school got a new principal. ... And little Yeti finally scared somebody! ... So in this world, there are now two humans in the monster school. ... And everyone is scared of only one."
C=dict(
N=("A lively 12-year-old American boy telling a funny story to his friends. Natural youthful voice, clear and bright, expressive comic timing, animated family film narrator, quick pace, never flat.",N1+" ... "+N2,900),
P=("A gigantic monster school principal. Very deep, booming, gravelly beast voice, growling and theatrical, funny cartoon villain, loud and pompous, sometimes trembling with fear.","NO HUMANS! ... What kind of monster are YOU? ... Final exam! Scare one human child! ... Wh, what IS that thing? ... Then you are... a HUMAN! ... N, no, ma'am!",330),
M=("An American mom around 38 years old, warm but bossy, strong confident voice, comic acting in an animated family film: first cheerful, then very angry and loud like every mother, then dangerously calm.","He is a little monster! ... Where have you BEEN? And WHERE is your homework?! ... Is there a PROBLEM? ... Homework. Now. ... Aaah! ... Good boy.",330),
Y=("A tiny fluffy baby monster. Very small, high, soft, adorable shy creature voice, cute cartoon character, innocent and sweet.","Boo? ... Boo! ... You are my best friend!",140),
X=("A nervous nerdy little monster student with a squeaky, nasal, funny cartoon voice, screaming in terror and panic.","Aaah! Not MONDAY! ... Run! Run for your lives!",160))
for a in sys.argv[1:]:
    k,s=a[0],int(a[1:]);d,t,n=C[k];torch.manual_seed(900+s);b=time.time()
    w,sr=m.generate_voice_design(text=t,instruct=d,language='English',max_new_tokens=n);sf.write(f'ms/{a}.wav',w[0],sr);print(a,round(len(w[0])/sr,1),'s took',round(time.time()-b),flush=True)
