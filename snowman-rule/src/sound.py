import numpy as np,subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
R=48000;D=63.8;N=int(R*D);rg=np.random.default_rng(4);T=lambda d:np.arange(int(R*d))/R
F=lambda x,a,k:sosfilt(butter(2,a,k,fs=R,output='sos'),x);bp=lambda x,a,b:F(x,[a,b],'band');lp=lambda x,a:F(x,a,'low');hp=lambda x,a:F(x,a,'high')
def put(B,x,t,g=1,p=0):
    i=int(t*R);x=x[:max(0,N-i)]
    if i>=0 and len(x): B[0,i:i+len(x)]+=x*g*np.cos((p+1)*np.pi/4)*1.414;B[1,i:i+len(x)]+=x*g*np.sin((p+1)*np.pi/4)*1.414
hz=lambda m:440*2**((m-69)/12);noise=lambda d:rg.standard_normal(int(R*d))
def box(m,d=2.4): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*1.9)+.28*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*6)+.1*np.sin(2*np.pi*f*6.2*t)*np.exp(-t*14))*np.minimum(1,t*500)*.6
def bell(m,d=2): t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,.6,2.2),(2,.3,3.5),(2.99,.2,5),(4.2,.1,8)))*np.minimum(1,t*600)
def piano(m,d=2.6): t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.7*k))/k**1.5 for k in range(1,8))*np.minimum(1,t*300)*np.minimum(1,(d-t)/.1)*.5
def strg(ms,d,c=1500,a=.6,r=.6): 
    t=T(d);v=1+.0025*np.sin(2*np.pi*5.1*t)*np.minimum(1,t);x=sum(((np.cumsum(hz(m)*(1+e)*v)/R+e*99)%1*2-1) for m in ms for e in(-.004,0,.0045));return lp(lp(x,c),c*1.6)/len(ms)*.33*np.minimum(1,t/a)*np.minimum(1,(d-t)/r)
def low(m,d): t=T(d);return (np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.3)

import json
M=np.zeros((2,N));X=np.zeros((2,N));w=np.arange(N)/R
def drone(ms,a,b,g,c=420,p=0,r=1.0):
    d=b-a;t=T(d);x=sum(((hz(m)*(1+e)*t+rg.random())%1*2-1) for m in ms for e in(-.006,.001,.007));put(M,lp(lp(x,c),c)*np.minimum(1,t/r)*np.minimum(1,(d-t)/.5)*(.8+.2*np.sin(2*np.pi*.23*t))/len(ms)*.5,a,g,p)
def rise(a,b,g,f0=220,f1=900):
    d=b-a;t=T(d);k=(t/d);x=sum(np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**k*(1+e))/R) for e in(0,.013,-.017,.031));put(M,(x*.12+bp(noise(d),600,5000)*.25)*k**2.4*np.minimum(1,(d-t)/.015),a,g)
def beat(a,b,q,g):
    for k,t0 in enumerate(np.arange(a,b,q)):
        for o,v in((0,1),(.2,.65)): t=T(.22);put(M,np.sin(2*np.pi*(44*t+10*(1-np.exp(-t*30))/3))*np.exp(-t*15)*np.minimum(1,t*300),t0+o,g*v)
def sting(t0,g=1,ms=(61,62,67,68,74),d=2.2):
    t=T(d);x=sum(((hz(m)*(1+.004*np.sin(2*np.pi*6.5*t))*t)%1*2-1) for m in ms)/len(ms);put(M,hp(lp(x,4200),200)*np.exp(-t*1.9)*np.minimum(1,t*200)*.8,t0,g);t=T(1.8);put(M,(np.sin(2*np.pi*(36*t+30*(1-np.exp(-t*10))/2))*1.3+lp(noise(1.8),300)*np.exp(-t*4)*1.6)*np.exp(-t*2.2),t0,g)
def tick(t0,g,p=0): t=T(.05);put(X,bp(noise(.05),1800,5200)*np.exp(-t*160),t0,g,p)
# 1 the rule: a slightly wrong music box over a low drone
MB=(76,72,69,75,76,72,68,69,64,68,72,71)
for i,m in enumerate(MB): t=.3+i*.68; y=box(m);n=len(y);k=np.arange(n)/R;put(M,np.interp(k*(1+.0012*np.sin(2*np.pi*.9*k)*4)+0,k,y),t,.36,.25*(-1)**i)
drone((33,40),0,8.7,.55);drone((45,46),3.8,8.7,.14,900)
# 2 it turned around
drone((31,38),8.5,14.2,.6);rise(8.8,9.84,.5);sting(9.84,.75)
for t in(9.56,9.70): tick(t,1.2)
beat(10.95,16,.95,.5);rise(12.5,14.2,.28,150,420)
drone((32,33),14.1,16.3,.75,520);sting(14.9,.42,(73,74,79,80),1.8)
# 3 mom, too sweet: major music box, sour underneath
for i,m in enumerate((72,76,79,76,74,71,72,67)): put(M,box(m),16.2+i*.34,.24,.2)
drone((36,42),17.6,20.6,.5,380);put(M,strg((60,66,71),2.4,900,1.2,.5),18.3,.4)
# 4 the porch
drone((29,36),20.4,27.0,.7,360);beat(20.7,25.5,.86,.45);rise(22.6,24.6,.38,200,700);sting(24.6,.5,(66,67,73),1.9)
for i in range(8): put(M,piano((45,46)[i%2],.6),25.6+i*.19,.6)
# 5 mom's room
drone((28,34),27.0,30.7,.75,300);rise(27.8,29.35,.30,260,520);sting(29.4,.32,(62,68,69),2.0)
drone((33,39),30.6,33.4,.4,340)
put(M,strg((57,60,64),2.4,1100,.5,.5),33.35,.5);put(M,low(45,2.2),33.35,.25)
drone((31,37,38),35.5,41.6,.65,420);beat(35.6,41.4,.74,.55);rise(38.1,40.6,.40,180,760);sting(40.62,.5,(63,64,70),1.6)
# 6 the rule explained
drone((27,34),41.5,47.1,.85,380);put(M,strg((51,54,58,63),2.7,1300,.5,.4),43.35,.55);put(M,strg((50,53,56,62),1.5,1500,.4,.2),46.0,.6);rise(45.6,47.9,.75,160,1300);sting(47.95,1.15,(61,62,67,68,73,74),2.6)
# 7 run, door, storm
for i in range(26): t=49.15+i*.115;put(M,piano((33,34,33,39)[i%4]+12*(i%2),.5),t,.62);
for t in np.arange(49.15,51.9,.46): tt=T(.3);put(M,np.sin(2*np.pi*(48*tt+18*(1-np.exp(-tt*30))/3))*np.exp(-tt*12),t,1.0)
rise(50.3,52.95,1.0,140,1700);drone((26,33,38),50.4,53.0,1.0,700)
# 8 morning
for i,(r,c) in enumerate(((48,(60,64,67)),(43,(59,62,67)),(41,(60,65,69)))): put(M,strg(c,1.9,1500,.6,.6),53.2+i*1.55,.55);put(M,low(r,1.6),53.2+i*1.55,.22)
for i,m in enumerate((76,79,84,83,79,74,77,76)): put(M,box(m),53.4+i*.5,.34,.15*(-1)**i)
drone((36,42,43),57.7,61.45,.7,480,0,1.6)
for i,m in enumerate((76,72,69,75)): put(M,box(m),58.3+i*.68,.30)
rise(59.5,60.68,.55);sting(60.7,.9);sting(61.47,.55,(37,38,44),2.2)
# ================= effects
def crunch(g=1,d=.2): t=T(d);return g*(bp(noise(d)*(rg.random(int(R*d))>.45),900,5200)*np.exp(-t*19)*np.minimum(1,t*90)*.9+lp(noise(d),170)*np.exp(-t*26)*1.5)
def whoosh(d=.5,a=250,b=3500): t=T(d);return bp(noise(d),a,b)*np.sin(np.pi*t/d)**2
def creak(d,f0): t=T(d);f=f0*(1+.35*np.sin(np.pi*t/d)+.05*np.sin(2*np.pi*7*t));return bp(((np.cumsum(f)/R)%1*2-1)*(.5+.5*rg.random(len(t))),400,2800)*np.sin(np.pi*t/d)
def drag(d): t=T(d);return (bp(noise(d),250,1900)*(.45+.55*np.abs(np.sin(2*np.pi*3.1*t+np.sin(t*5))))+lp(noise(d),140)*2)*np.sin(np.pi*t/d)**.6
thud=lambda:lp(noise(.3),220)*np.exp(-T(.3)*15)*3
put(X,drag(.35),9.86,.55);put(X,creak(.4,95),9.9,.35)
for t in(11.1,11.6,12.0): put(X,drag(.4),t,.55);put(X,crunch(),t+.1,.7)
put(X,drag(1.3),12.55,.5,-.2);put(X,creak(.4,160),12.5,.2,.3)
put(X,creak(.9,70),15.0,.28)
t=T(4.2);put(X,lp(bp(noise(4.2)*(rg.random(len(t))>.7),300,1500),1500)*np.minimum(1,t)*np.minimum(1,(4.2-t)),16.2,.16)
put(X,drag(1.0),21.3,.8,.2);put(X,crunch(1.2),22.15,.9);put(X,thud(),23.05,1.0)
for t in(23.35,24.42,25.0): put(X,thud(),t,1.2);put(X,creak(.3,120),t+.05,.3)
put(X,creak(1.0,310),24.0,.16)
def foot(): t=T(.12);return lp(noise(.12),420)*np.exp(-t*34)*2.2
for t in np.arange(25.65,27.1,.224): put(X,foot(),t,.75)
put(X,creak(.7,140),27.15,.30);put(X,creak(.5,60),29.0,.3)
for t0 in(30.66,31.92,33.0): # phone buzz and ring
    d=.75 if t0<33 else .35;t=T(d);put(X,lp(np.sign(np.sin(2*np.pi*150*t)),500)*np.sin(np.pi*t/d)**.3*.35,t0,.42)
    for k,m in enumerate((88,84,88,84)):
        if k*.17<d: put(X,box(m,.5),t0+k*.17,.34,.2)
put(X,whoosh(.4),33.2,.3);put(X,whoosh(.4,200,1500),35.35,.3)
put(X,creak(.8,75),37.0,.25);t=T(.25);put(X,sum(np.sin(2*np.pi*f*t) for f in(1830,2740,4120))*np.exp(-t*14),40.15,.12)
put(X,drag(1.1),46.05,.9);put(X,creak(.9,90),46.1,.5)
for t in(47.58,47.80,48.33): tick(t,1.6);d=T(.14);put(X,bp(np.sign(np.sin(2*np.pi*120*d)),200,3000)*.25,t,.7)
for t in np.arange(49.2,50.4,.21): put(X,foot(),t,.9)
put(X,thud(),50.45,1.2);put(X,creak(.45,170),50.46,.45);t=T(3.1);put(X,(bp(noise(3.1),200,3800)*(t/3.1)**1.1+bp(noise(3.1),900,1500)*np.sin(2*np.pi*.8*t)**2*.6)*np.minimum(1,(3.1-t)/.12),50.6,.95)
def sq(d): t=T(d);f=np.cumsum(620+500*(t/d)+90*np.sin(2*np.pi*27*t))/R;return bp(((f)%1*2-1)*(.5+.5*rg.random(len(t))),500,5200)*np.sin(np.pi*t/d)**.5
put(X,sq(.9),52.05,.26)
for t in(53.7,54.05,54.4): put(X,crunch(),t,.5)
put(X,drag(.4),60.55,.8);put(X,creak(.3,90),60.6,.5)
wind=lambda s,a,b:bp(rg.standard_normal(N),a,b)*(.5+.35*np.sin(2*np.pi*.13*w+s)+.15*np.sin(2*np.pi*.31*w+s*2));ins=np.ones(N)
for a,b in((14.2,43.3),(47.1,50.4)): ins[int(a*R):int(b*R)]=.4
W2=np.stack([wind(0,260,780),wind(1.7,260,780)])*ins*.12;W2[:,int(61.47*R):]*=.25
# ================= voice
sr,v=wavfile.read('hz/vo/data/narration.wav');v=v.astype(float)/32768;v=resample_poly(v,2,1)[:N];v=np.pad(v,(0,N-len(v)))
v=hp(v,85);v+=.18*hp(v,3500);v=np.tanh(v/np.abs(v).max()*1.7)*.85;L={l['id']:l for l in json.load(open('hz/vo/data/lines.json'))['lines']}
def seg(a,b,f): i,j=int((L[a]['start']-.06)*R),int((L[b]['end']+.12)*R);v[i:j]=f(v[i:j])
seg('j1','j2',lambda x:.72*np.tanh(bp(x,380,3400)*2.6)+.18*x)
def fake(x): y=resample_poly(x,107,100)[:len(x)];y=np.pad(y,(0,len(x)-len(y)));d=int(.011*R);return .75*x+.42*np.concatenate([np.zeros(d),lp(y,2600)[:-d]])
seg('f3','f3',fake)
def ir(d,k,a,b): r=np.stack([bp(noise(d)*np.exp(-T(d)*k),a,b) for _ in(0,1)]);return r/np.sqrt((r**2).sum(1))[:,None]
r1=ir(1.4,4,250,5000);V=np.stack([v,v])+.07*np.stack([fftconvolve(v,r)[:N] for r in r1]);f=np.zeros(N);i,j=int((L['f3']['start']-.06)*R),int((L['f3']['end']+.12)*R);f[i:j]=v[i:j];big=ir(3,1.7,200,4000);V+=.22*np.stack([fftconvolve(f,r)[:N] for r in big])
h2=ir(2.8,2.0,150,5000);rv=lambda B,g:B+g*np.stack([fftconvolve(B[i],h2[i])[:N] for i in(0,1)])
e=np.clip(lp(np.abs(v),6)/.09,0,1);M=rv(M,.3);X=rv(X,.2);MG=M*.44*(1-.62*e);XG=X*.62*(1-.5*e);Y=MG+XG+W2+V*.92
f=np.ones(N);k=int(62.9*R);f[k:]=np.linspace(1,0,N-k);Y=np.tanh(Y*f);wavfile.write('hz/mix.wav',R,(Y.T/np.abs(Y).max()*.93*32767).astype(np.int16))
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
for a,b in((0,2.2),(4,8.3),(8.9,9.8),(9.84,10.6),(12.7,15.5),(16.4,18.2),(18.6,19.7),(20.7,24.5),(25.8,29.8),(31,33),(33.6,37.4),(38.3,40.9),(41.8,45.7),(46.3,47.1),(47.2,48.6),(49.4,51.5),(51.6,53),(53.4,57.4),(58.3,59.8),(60.7,62.5)): s=slice(int(a*R),int(b*R));print(a,b,'voice',db(V[:,s]*.92),'music',db(MG[:,s]),'fx',db(XG[:,s]))
subprocess.run('ffmpeg -v error -y -i hz/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000 hz/mixn.wav',shell=True,check=True)
print(subprocess.run('ffmpeg -hide_banner -i hz/mixn.wav -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:|LRA:"',shell=True,capture_output=True,text=True).stdout)
