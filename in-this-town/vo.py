# places the user's recording on the film's clock: segments, small gaps for the gags, a voice colour per person
import json,re,subprocess,sys,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
sys.path.insert(0,'../roblox-style-animation/scripts')
R=48000
def ff(f,a,b,af=''):
    c=f'ffmpeg -v error -ss {a} -to {b} -i vo/{f}.mp3 -ac 1 -ar {R} {"-af "+af if af else ""} -f f32le -'
    return np.frombuffer(subprocess.run(c.split(),capture_output=True,check=True).stdout,np.float32).copy()
bp=lambda x,a,b:sosfilt(butter(3,[a,b],'band',fs=R,output='sos'),x)
def room(x,d=.5,g=.25): n=int(R*d);h=np.random.default_rng(2).standard_normal(n)*np.exp(-np.arange(n)/n*7);h/=np.sqrt((h**2).sum());y=np.pad(x,(0,n));return y+g*fftconvolve(y,h)[:len(y)]
RB={'G':'rubberband=pitch=1.16','K':'rubberband=pitch=1.30','O':'rubberband=pitch=.80:tempo=.92','T':'rubberband=pitch=.90','P':'','H':'','Q':''}
# id, voice, file, from, to, silence before, words
L=[('a1','Q','d',0,.88,.30,'In this town...'),
('a2','H','a',0,3.10,.22,'In this town, everyone is watching... "In This Town."'),
('a3','H','a',3.74,5.02,.14,'The teacher, while teaching.'),
('a4','H','a',5.36,6.68,.10,'The kids, while playing.'),
('a5','H','a',7.06,8.28,.10,'Mom, while cooking.'),
('a6','H','a',8.78,12.12,.18,'And because of ONE video... my grandma is on the moon.'),
('b1','P','a',12.72,14.94,2.75,'In this town, everyone has a power.'),
('b2','P','a',15.20,16.36,.12,'Mine is farting.'),
('b3','P','a',16.80,18.96,.20,'One fart, and I fly to the moon!'),
('b4','G','a',19.38,20.26,.55,'I can do that.'),
('b5','H','a',20.50,22.05,.30,'So she ate one pot of beans.'),
('b6','H','a',22.14,22.86,.35,'Then two.'),
('b7','H','a',22.98,24.20,.40,'Then the whole kitchen.'),
('b8','G','a',24.54,26.06,1.75,'Moon, here I come!'),
('b9','H','a',26.68,28.54,5.6,'She did not move one inch.'),
('b10','H','a',28.74,30.02,.45,'But the dog moved out.'),
('c1','P','a',30.48,32.85,1.55,'In this town, I can stop time!'),
('c2','T','b',0,.62,.55,'FREEZE!'),
('c3','H','b',.92,2.15,.95,'And the whole class froze!'),
('c4','H','b',2.32,4.16,.30,'He danced. He made silly faces.'),
('c5','H','b',4.26,5.16,1.70,'Nobody moved.'),
('c6','H','b',5.43,6.36,.45,"But they weren't frozen."),
('c7','H','b',6.54,8.10,.35,'They were watching "In This Town."'),
('d1','P','b',8.42,11.66,1.35,'In this town, if you spin fast enough, you go back in time!'),
('d2','H','b',11.84,15.20,.55,"So Timmy spun a hundred times, and fell into an old man's garden."),
('d3','K','b',15.48,16.28,1.45,'What year is it?!'),
('d4','O','b',16.52,18.44,.45,'Nineteen... sixty-two?'),
('d5','H','b',18.72,20.12,.75,'Timmy cried for an hour.'),
('e1','P','b',20.24,22.85,1.25,'In this town, I move things with my mind!'),
('e2','H','c',0,2.14,.85,'Mom stared at the dirty dishes all afternoon.'),
('e3','H','c',2.33,3.22,1.15,'The dishes won.'),
('f1','H','c',3.53,4.50,1.25,'Soon nobody taught.'),
('f1b','H','c',4.66,6.96,.12,'Nobody cooked. And the whole town was angry.'),
('f2','T','c',7.46,9.14,.55,'WHO makes these videos?!'),
('f3','H','c',9.33,10.26,.75,'Everyone looked at me.'),
('f4','H','c',10.57,10.98,1.05,'...Hi.'),
('g1','H','c',11.18,12.54,1.15,'So I made one last video.'),
('g2','P','c',12.80,15.32,.40,'"In this town, everyone has one real power.'),
('g3','P','c',15.56,17.47,.15,'Put down the phone, and help somebody."'),
('g4','H','c',17.80,18.78,.60,'And they copied it!'),
('g5','H','c',19.01,20.90,2.2,'It was the first power that ever worked.'),
('h1','G','c',21.18,22.52,.95,"Then why didn't MINE work?"),
('h2','H','c',22.83,24.76,.45,'Grandma... did you watch until the end?'),
('h3','P','c',25.86,27.42,.95,'Please wait three hours.'),
('h4','G','c',27.82,28.34,1.75,'Uh-oh.'),
('h5','G','c',28.64,30.45,8.3,'In this town... on the moon...'),
('h6','Q','d',0,.88,.80,'In this town...')]
H={}
E=json.load(open('vo/words.json'))
from rbx import align
out=[];t=0;J=[];W=[]
def put(x,t): i=int(t*R);global Y;Y=np.pad(Y,(0,max(0,i+len(x)-len(Y))));Y[i:i+len(x)]+=x
Y=np.zeros(0)
for i,(id,v,f,a,b,gap,txt) in enumerate(L):
    x=ff(f,a,b);n0=len(x)/R;x=ff(f,a,b,RB[v]) if RB[v] else x
    n=len(x);k=n/R/n0;e=int(.012*R);x[:e]*=np.linspace(0,1,e);x[-e:]*=np.linspace(1,0,e)
    x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.13
    if v=='G': tt=np.arange(n)/R;x*=1+.13*np.sin(2*np.pi*6.2*tt)
    if v in'PQ': y=np.tanh(bp(x,260,4600)*1.7)*.62;x=y/np.sqrt((y[np.abs(y)>.02]**2).mean())*.125
    if v=='Q': y=np.zeros(n+int(.22*R));[y.__setitem__(slice(int(d*R),int(d*R)+n),y[int(d*R):int(d*R)+n]+x*g) for d,g in((0,1),(.045,.6),(.09,.5),(.15,.35))];x=room(y,.6,.2)*.8
    t+=gap;s=t;t+=n/R;put(x,s)
    w=txt.split();hd=[(q[0],(q[1]-a)*k,(q[2]-a)*k) for q in E[f] if q[2]>a+.03 and q[1]<b-.03];T=align(w,hd,.05,n/R-.08)
    J.append(dict(id=id,v=v,text=txt,start=round(s,3),end=round(t,3),pause=None));W+=[dict(w=re.sub('["“”]','',z),line=i,s=round(s+max(0,p),3),e=round(s+max(q,p+.08),3)) for z,(p,q) in zip(w,T)]
D=round(t+.55,3);Y=np.pad(Y,(0,max(0,int(D*R)-len(Y))))[:int(D*R)]
wavfile.write('data/voice.wav',R,(np.clip(Y,-1,1)*32767).astype(np.int16));json.dump(dict(duration=D,lines=J),open('data/lines.json','w'),indent=0);json.dump(W,open('data/words.json','w'))
for l in J:print(l['id'],l['v'],l['start'],l['end'],' '.join(f"{w['w']}@{w['s']:.2f}" for w in W if J[w['line']] is l))
print(D,np.abs(Y).max())
