import numpy as np,subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
R=48000;D=59.6;N=int(R*D);rg=np.random.default_rng(4);T=lambda d:np.arange(int(R*d))/R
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
M=np.zeros((2,N));X=np.zeros((2,N))
C=(48,(55,60,64));G=(43,(55,59,62));Fm=(41,(53,57,60));Am=(45,(57,60,64));Em=(40,(55,59,64));Dm=(38,(53,57,62))
SN=[[(67,1.5),(69,.5),(67,1)],[(64,3)],[(67,1.5),(69,.5),(67,1)],[(64,3)],[(74,2),(74,1)],[(71,3)],[(72,2),(72,1)],[(67,3)],[(69,2),(69,1)],[(72,1.5),(71,.5),(69,1)],[(67,1.5),(69,.5),(67,1)],[(64,3)],[(69,2),(69,1)],[(72,1.5),(71,.5),(69,1)],[(67,1.5),(69,.5),(67,1)],[(64,3)],[(74,2),(74,1)],[(77,1.5),(74,.5),(71,1)],[(72,3)],[(76,3)],[(72,1.5),(67,.5),(64,1)],[(67,1.5),(65,.5),(62,1)],[(60,3)]]
CH=[C,C,C,C,G,G,C,C,Fm,Fm,C,C,Fm,Fm,C,Am,G,G,Am,C,C,G,C]
def song(a,b,t,q,ins,g,up=12,arp=0,ch=0,bs=0):
    for k in range(a,b):
        u=t
        for m,l in SN[k]: put(M,ins(m+up),u,g,.12);u+=l*q
        r,c=CH[k]
        if arp: 
            for i,m in enumerate((c[0],c[1],c[2],c[1]+12,c[2],c[1])): put(M,piano(m,1.8),t+i*q/2,arp,-.25)
        if ch: put(M,strg(c,3*q+.35,1700,.35,.4),t,ch,-.1);put(M,strg([m+12 for m in c],3*q+.35,2200,.4,.4),t,ch*.6,.25)
        if bs: put(M,low(r,3*q),t,bs)
        t+=3*q
    return t
# 1 the town: music box
e=song(0,8,.12,.485,box,.5,12,.10,.30,.14)
# 2 mine always left: lonely piano in A minor
for i,(r,c) in enumerate((Am,Fm,Dm,Em,Am,Fm)):
    t=11.95+i*1.6; put(M,strg(c,1.9,900,.5,.5),t,.42);put(M,low(r,1.6),t,.2)
    for k,m in enumerate((c[0]+12,c[2]+12,c[1]+12,c[2])): put(M,piano(m),t+k*.4,.30-.03*k,.15)
# 3 the chase: ticking pulse that grows, then stops dead with the footprints
q=.2;pat=(57,64,69,72,71,69,64,60)
for i in range(37):
    t=21.7+i*q;o=(0,-4,-7,-5)[(i//8)%4];g=.16+.16*i/37
    put(M,piano(pat[i%8]+o,.9),t,g*1.25,.3*(-1)**i)
    if i%4==0: put(M,low(45+o-(12 if o==0 else 0)+0,.7),t,.32);tt=T(.25);put(M,np.sin(2*np.pi*(46*tt+14*(1-np.exp(-tt*30))/3))*np.exp(-tt*14),t,.5*(.4+.6*i/37))
    if i%8==0: r=(Am,Fm,Dm,Em)[(i//8)%4];put(M,strg([m+12 for m in r[1]],1.75,1600,.25,.3),t,.3+.25*i/37)
put(M,piano(33,4),29.2,.8);put(M,strg((57,60),4,700,1.2,1.2),29.2,.4)
for i,m in enumerate((76,72,71,69)): put(M,box(m+12),30.5+i*.75,.26,.2)
for i,(r,c) in enumerate((Fm,Dm,G)): put(M,strg(c,2.0,900+300*i,.7,.5),32.3+i*1.55,.45+.1*i);put(M,low(r,1.7),32.3+i*1.55,.2)
t=T(1.5);put(M,hp(noise(1.5),4000)*(t/1.5)**3,35.45,.10)
# 4 he never left us: everything
e=song(8,13,36.98,.55,bell,.34,12,.30,.95,.42)
for m in(48,60,67,72,76,84): put(M,bell(m,3),36.98,.16,(m-66)/30)
for k,t in((13,45.23),): e=song(13,16,45.23,.47,box,.44,12,.16,.42,.2)
# 5 walking home
e=song(16,20,49.75,.44,box,.40,12,.22,.5,.25);e=song(20,23,55.05,.5,bell,.32,12,.28,.9,.4);print('music ends',e)
for i,m in enumerate((60,64,67,72,76,79,84)): put(M,bell(m,3),58.05+i*.06,.18,(i-3)*.15)
# ================= effects
def crunch(g=1,d=.2): t=T(d);return g*(bp(noise(d)*(rg.random(int(R*d))>.45),900,5200)*np.exp(-t*19)*np.minimum(1,t*90)*.9+lp(noise(d),170)*np.exp(-t*26)*1.5)
def whoosh(d=.5,a=250,b=3500): t=T(d);return bp(noise(d),a,b)*np.sin(np.pi*t/d)**2
def gl(ms,g=.06,f=bell):
    x=np.zeros(int(R*2.6))
    for i,m in enumerate(ms): y=f(m,1.8);j=int(i*g*R);x[j:j+len(y)]+=y[:len(x)-j]
    return x
SP=(84,88,91,95,98)
def magic(t,g=.09,p=0): put(X,crunch(),t,.75,p);put(X,gl((SP[int(rg.integers(5))],SP[int(rg.integers(5))]+12),.05),t,g,p)
for i in range(9):
    b=-.62+i/3.6+.02
    if 0<b<2.15: magic(b,.10,-.1+.05*i)
for b in np.arange(2.2,4.2,.17): put(X,crunch(),b,.22,rg.uniform(-.7,.7))
put(X,gl((79,84,88,91,96)),4.55,.13);
for b in(5.95,6.75): t=T(3);put(X,sum(np.sin(2*np.pi*f*t)*np.exp(-t*k)*a for f,k,a in((131,.9,1),(262,1.3,.7),(314,1.7,.5),(393,2.1,.4),(524,2.6,.4),(786,4,.2)))*np.minimum(1,t*300),b,.16,-.2)
for i in range(4): put(X,crunch(),7.3+i*.6,.5,-.2);put(X,crunch(),7.55+i*.6,.3,.3)
for i in range(18): b=9.5+i*.135;put(X,crunch(1,.09),b,.28,.6*np.sin(i*.4));t=T(.12);put(X,sum(np.sin(2*np.pi*f*t) for f in(4300,5650,7100))*np.exp(-t*34),b,.05,.6*np.sin(i*.4))
def yip(f0): t=T(.13);f=f0*(1+.5*np.sin(np.pi*t/.13));ph=np.cumsum(f)/R;return lp(np.sin(2*np.pi*ph)+.5*np.sin(4*np.pi*ph)+.3*np.sin(6*np.pi*ph),3800)*np.sin(np.pi*t/.13)**.7
for b,f in((9.48,620),(9.64,700),(11.72,650)): put(X,yip(f),b,.22,.3)
put(X,crunch(1.2,.3),13.72,1.0)
for i in range(11):
    b=14.75+i/3.1
    if b<18.4: magic(b,.07,.1*(-1)**i)
put(X,gl((76,79,84,88)),18.6,.10)
t=T(.05)
click=lambda:np.concatenate([bp(noise(.02),1500,8000)*np.exp(-T(.02)*200),np.zeros(1200),bp(noise(.03),900,6000)*np.exp(-T(.03)*150)])
put(X,whoosh(.35),22.35,.3);put(X,click(),23.15,1.3)
def creak(d,f0): t=T(d);f=f0*(1+.35*np.sin(np.pi*t/d)+.05*np.sin(2*np.pi*7*t));return bp(((np.cumsum(f)/R)%1*2-1)*(.5+.5*rg.random(len(t))),500,3200)*np.sin(np.pi*t/d)
thud=lambda:lp(noise(.25),260)*np.exp(-T(.25)*18)*2.2
put(X,thud(),23.97,.9);put(X,creak(.35,150),23.97,.25);put(X,whoosh(.6),23.95,.4)
for b in np.arange(24.15,28.55,.224): put(X,crunch(),b,.7,.12*(-1)**int(b/.224));
put(X,creak(.5,210),25.32,.25,.3)
for b in np.arange(24.2,28.6,.45): t=T(.3);put(X,bp(noise(.3),700,2600)*np.sin(np.pi*t/.3)**2,b,.10)
for b in(28.75,29.15,29.6): put(X,crunch(),b,.6)
put(X,whoosh(1.3,150,1200),30.4,.22)
put(X,crunch(1,.35),34.5,.8)
put(X,whoosh(1.6,300,5000),36.0,.35);put(X,gl((72,76,79,84,88,91,96,100),.09),37.0,.17)
for b in(38.75,38.95,39.15): put(X,thud(),b,.55)
put(X,creak(.5,190),39.45,.28);put(X,thud(),39.95,.6)
for b in(42.1,45.0): put(X,whoosh(.6,400,6000),b,.4);put(X,gl((91,88,84,79),.07),b+.1,.07)
for b in(45.78,46.32): put(X,crunch(1.2,.3),b,1.0)
for b in(50.05,51.4,51.95): magic(b,.20,.1);put(X,thud(),b,.3)
for i in range(11): magic(52.4+i/6.5,.08,-.5+.08*i)
for b in np.arange(52.4,54.1,.39): put(X,crunch(),b,.45,-.2)
for b in np.arange(54.15,57.7,.58): put(X,crunch(),b,.5,-.15);put(X,crunch(),b+.04,.45,.2);
put(X,gl((76,79,84,88,91,96),.09),55.05,.13)
w=np.arange(N)/R;wind=lambda s:bp(rg.standard_normal(N),180,850)*(.55+.3*np.sin(2*np.pi*.11*w+s)+.15*np.sin(2*np.pi*.27*w+s*2))
ins=1-.85*(((w>21.6)&(w<23.95))|((w>42.3)&(w<45.2)));W2=np.stack([wind(0),wind(1.5)])*ins*.085
# ================= voice and mix
sr,v=wavfile.read('snow/vo/data/narration.wav');v=v.astype(float)/32768;v=v if v.ndim==1 else v.mean(1);v=resample_poly(v,R//8000,sr//8000)[:N];v=np.pad(v,(0,N-len(v)))
v=hp(v,85);v+=.18*hp(v,3500);v=np.tanh(v/np.abs(v).max()*1.7)*.85
room=np.stack([bp(noise(1.6)*np.exp(-T(1.6)*3.6),250,5000) for _ in(0,1)]);room/=np.sqrt((room**2).sum(1))[:,None];V=np.stack([v,v])+.07*np.stack([fftconvolve(v,r)[:N] for r in room])
hall=np.stack([bp(noise(2.6)*np.exp(-T(2.6)*2.2),200,6000) for _ in(0,1)]);hall/=np.sqrt((hall**2).sum(1))[:,None];rv=lambda B,g:B+g*np.stack([fftconvolve(B[i],hall[i])[:N] for i in(0,1)])
e=lp(np.abs(v),6);e=np.clip(e/.09,0,1);M=rv(M,.32);X=rv(X,.12);Y=M*.36*(1-.66*e)+X*.85*(1-.5*e)+W2+V*.92
f=np.ones(N);k=int(58.9*R);f[k:]=np.linspace(1,0,N-k);Y=np.tanh(Y*f);wavfile.write('snow/mix.wav',R,(Y.T/np.abs(Y).max()*.93*32767).astype(np.int16))
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
for a,b in((0,2),(2.3,7),(7.4,11.7),(12.2,14.2),(14.8,21.3),(22,25),(25.5,28.4),(29,32),(32.5,36.4),(37.3,41.9),(42.4,44.7),(45.5,48.5),(49.6,53.7),(54.3,55.8),(56,58.8)): s=slice(int(a*R),int(b*R));print(a,b,'voice',db(V[:,s]*.92),'music',db((M*.36*(1-.66*e))[:,s]),'fx',db((X*.85*(1-.5*e))[:,s]))
subprocess.run('ffmpeg -v error -y -i snow/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000 snow/mixn.wav',shell=True,check=True)
print(subprocess.run('ffmpeg -hide_banner -i snow/mixn.wav -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|Peak:|LRA:"',shell=True,capture_output=True,text=True).stdout)
