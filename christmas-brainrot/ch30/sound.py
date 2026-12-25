import numpy as np,subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
R=48000;D=30.2;N=int(R*D);rg=np.random.default_rng(4);T=lambda d:np.arange(int(R*d))/R
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x);lp=lambda x,a:sosfilt(butter(2,a,'low',fs=R,output='sos'),x);hp=lambda x,a:sosfilt(butter(2,a,'high',fs=R,output='sos'),x)
def put(B,x,t,g=1,p=0):
    i=int(t*R); x=x[:max(0,N-i)]; 
    if i>=0 and len(x): B[0,i:i+len(x)]+=x*g*np.cos((p+1)*np.pi/4)*1.414; B[1,i:i+len(x)]+=x*g*np.sin((p+1)*np.pi/4)*1.414
hz=lambda m:440*2**((m-69)/12);noise=lambda d:rg.standard_normal(int(R*d))
def bell(m,d=1.2): t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,.6,3.2),(2,.3,4.5),(2.99,.22,6),(4.2,.12,9),(5.4,.08,13)))*np.minimum(1,t*600)
def box(m,d=1.6): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*2.4)+.25*np.sin(2*np.pi*f*3*t)*np.exp(-t*7))*np.minimum(1,t*500)*.6
def pad(ms,d,c=1200,a=.08): t=T(d);x=sum(((hz(m)*(1+e)*t)%1*2-1) for m in ms for e in(-.003,.003));return lp(x,c)/len(ms)*.35*np.minimum(1,t/a)*np.minimum(1,(d-t)/.12)
def bass(m,d): t=T(d);return lp(np.sin(2*np.pi*hz(m)*t)+.4*((hz(m)*t)%1*2-1),500)*np.minimum(1,t*200)*np.exp(-t*2.2)*np.minimum(1,(d-t)/.02)
def kick(): t=T(.3);return np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*30))/3))*np.exp(-t*13)
def snare(): return bp(noise(.18),900,7000)*np.exp(-T(.18)*24)*.7
def sleigh(g=1): t=T(.16);return g*(hp(noise(.16),6500)*np.exp(-t*26)*.55+sum(np.sin(2*np.pi*f*t)*np.exp(-t*30) for f in(5210,6130,7480))*.09)
M=np.zeros((2,N));X=np.zeros((2,N))
# ---- 1 Jingle Bells 0-8.5 (G major)
q=60/184;JB=[(71,1),(71,1),(71,2),(71,1),(71,1),(71,2),(71,1),(74,1),(67,1.5),(69,.5),(71,4),(72,1),(72,1),(72,1.5),(72,.5),(72,1),(71,1),(71,1),(71,.5),(71,.5)]
t=.05
for m,b in JB: put(M,bell(m+12),t,.30,.15);put(M,bell(m,.8),t,.12,-.3);t+=b*q
ch=[(43,(59,62,67))]*4+[(48,(60,64,67)),(43,(59,62,67))]
for i in range(26):
    tt=.05+i*q
    if tt>8.3: break
    b,c=ch[min(5,i//4)]; put(M,bass(b if i%2==0 else b+7,q),tt,.42);put(M,sleigh(),tt,.5,.3);put(M,sleigh(.5),tt+q/2,.5,-.3)
    if i%2: put(M,pad(c,q*.5,2500,.01),tt,.35);put(M,snare(),tt,.18)
    else: put(M,kick(),tt,.4)
# ---- 2 theft and chase 8.5-13.2 (E minor, same tune gone dark)
q2=60/168/2;ar=[52,59,64,67,64,59,55,59]
for i in range(int(4.15/q2)):
    tt=8.5+i*q2; o=0 if i//8%2==0 else -4; put(M,lp(pad([ar[i%8]+o],q2*.9,1800,.005),2500),tt,.8,.25*(-1)**i)
    if i%4==0: put(M,kick(),tt,.75);put(M,bass(40+o,q2*3.6),tt,.55)
    if i%4==2: put(M,snare(),tt,.35)
    put(M,sleigh(.6),tt,.3,.4)
for i,(m,b) in enumerate([(76,2),(76,2),(76,4),(75,2),(76,2),(79,4),(78,8)]): 
    tt=8.5+sum(x for _,x in [(76,2),(76,2),(76,4),(75,2),(76,2),(79,4),(78,8)][:i])*q2; put(M,bell(m,1),tt,.22)
# ---- 3 sad and shake
for i,m in enumerate((64,62,59)): put(M,box(m+12),13.3+i*.34,.3)
t=T(2.4);put(M,lp(noise(2.4),140)*(t/2.4)**2*3,13.25,.9);put(M,pad([40,47,52],2.4,700,1.2)*(t/2.4),13.25,1.0)
# ---- 4 titan 15.62-21.2
for i in range(5):
    tt=15.62+i*1.12; c=[(28,(52,59,64,67)),(24,(48,55,60,64)),(31,(55,59,62,67)),(26,(54,57,62,66)),(28,(52,59,64,67))][i]; put(M,pad(c[1],1.14,1500,.03),tt,.95);put(M,bass(c[0]+12,1.1),tt,.7);put(M,kick(),tt,.8);put(M,kick(),tt+.56,.5);put(M,snare(),tt+.56,.4)
    for k in range(4): put(M,sleigh(.7),tt+k*.28,.3)
# ---- 5 Silent Night, music box 21.25-24.4 (C)
t=21.3;s=.29
for m,b in[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,1.6)]: put(M,box(m+12),t,.42,.1);t+=b*s
put(M,pad([48,55,60,64],3.2,900,.4),21.25,.5)
# ---- 6 We Wish You a Merry Christmas 24.5-30 (G)
q=60/190;WW=[(62,1),(67,1),(67,.5),(69,.5),(67,.5),(66,.5),(64,1),(64,1),(64,1),(69,1),(69,.5),(71,.5),(69,.5),(67,.5),(66,1),(62,1),(62,1)]
t=24.5-0*q
for m,b in WW: put(M,bell(m+12),t,.34,.12);put(M,bell(m+24,.7),t,.10,-.3);put(M,pad([m],b*q,3000,.01),t,.35);t+=b*q
for i,(b,c) in enumerate([(43,(59,62,67)),(48,(60,64,67)),(45,(61,64,69)),(50,(57,62,66)),(47,(59,63,66))]):
    tt=24.5+q+i*3*q; put(M,bass(b,q*1.5),tt,.55);put(M,kick(),tt,.6)
    for k in(1,2): put(M,pad(c,q*.5,2600,.01),tt+k*q,.45);put(M,snare(),tt+k*q,.22)
    for k in range(6): put(M,sleigh(.8),tt+k*q/2,.45,.3*(-1)**k)
t=max(t,28.9-.4);
for i,m in enumerate((67,71,74,79,83,86,91)): put(M,bell(m,2.4),28.95+i*.045,.26,(i-3)*.15)
put(M,pad([43,55,59,62,67],1.2,2400,.02),28.95,.8);put(M,kick(),28.95,.9)
# ================= effects
def whoosh(d=.4,a=300,b=5000): t=T(d);return bp(noise(d),a,b)*np.sin(np.pi*t/d)**2
def step(): t=T(.13);return (bp(noise(.13),1400,6500)*np.exp(-t*34)*.6+lp(noise(.13),200)*np.exp(-t*30)*1.6)
def metal(d,fs,k): t=T(d);return sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*(k+i*.7)) for i,f in enumerate(fs))/len(fs)
def boom(d=2.2): t=T(d);return np.sin(2*np.pi*(34*t+26*(1-np.exp(-t*9))/2))*np.exp(-t*2.1)*1.2+lp(noise(d),420)*np.exp(-t*4.5)*2.2
def ding(ms,g=.08):
    x=np.zeros(int(R*1.4))
    for i,m in enumerate(ms): y=bell(m,1.0);j=int(i*g*R);x[j:j+len(y)][:]+=y[:len(x)-j]
    return x
for c,g in((1.75,.5),(3.0,.35),(4.55,.4),(6.15,.35),(8.5,.6),(10.0,.5),(11.15,.55),(16.75,.45),(21.25,.3),(24.45,.5),(26.7,.5)): put(X,whoosh(),c-.2,g*.7,rg.uniform(-.4,.4))
put(X,whoosh(1.2,150,1800),.0,.35)
for i in range(3): put(X,ding([84,88],.05),2.0+i*.33,.08,.3)
put(X,ding([88,95],.07),4.62,.35)                                    # sale
for i,(m) in enumerate((58,57,56,55)): t_=T(.3 if i<3 else .5);f=hz(m)*(1+.02*np.sin(2*np.pi*6*t_)*(i==3)); put(X,lp(np.sign(np.sin(2*np.pi*np.cumsum(f*np.ones_like(t_))/R)),900)*np.sin(np.pi*t_/t_[-1])**.5,5.35+i*.17,.10)  # sad trombone
for b in np.arange(8.55,12.72,.262): put(X,step(),b,.7,.15);
for b in np.arange(10.1,12.7,.262): put(X,step(),b+.11,.4,-.3)
put(X,whoosh(.25,400,3000),12.42,.6);put(X,metal(1.6,(211,340,517,783,1190,1730,2480),3.2),12.74,1.0);put(X,boom(.5),12.70,.45);put(X,step(),12.78,1.0)
t=T(2.4);put(X,lp(noise(2.4),90)*(t/2.4)*5,13.3,.8)
t=T(1.45);put(X,(bp(noise(1.45),180,2600)*1.1+lp(noise(1.45),160)*3)*(t/1.45)**1.6,14.2,.42)
put(X,boom(),15.66,.72);put(X,bp(noise(1.6),700,6000)*np.exp(-T(1.6)*2.6),15.62,.5);put(X,metal(1.2,(92,147,233,401),4),15.66,.8)
put(X,ding([64,71,76,83],.06),15.98,.28)
for i in range(26): put(X,bp(noise(.05),2500,8000)*np.exp(-T(.05)*50),16.8+rg.random()*1.9,.28,rg.uniform(-.8,.8))
for i in range(5): put(X,ding([91,96],.05),16.9+i*.36,.07,rg.uniform(-.6,.6))
for b in(18.12,18.5,18.88): put(X,boom(.6),b,.5);put(X,metal(.4,(130,260,410),9),b,.3)
t=T(.62);f=np.cumsum(180+260*t+40*np.sin(2*np.pi*23*t))/R;put(X,bp(((f)%1*2-1)*(.4+.6*rg.random(len(t))),250,3200)*(t/.62),19.0,.8)
put(X,boom(1.4),19.62,.6);put(X,metal(1.8,(173,291,463,702,1103,1620,2333,3100),3),19.62,.95);put(X,whoosh(.7,300,4500),19.7,.7)
for i,b in enumerate((20.35,20.55,20.72)): put(X,metal(.5,(420+i*90,910,1500),9),b,.35)
for b in np.arange(20.4,21.2,.2): put(X,step(),b,.45)
put(X,ding([79,83,86,91],.05),23.32,.14)
for b in np.arange(24.5,25.6,.2): put(X,step(),b,.5,rg.uniform(-.4,.4))
for i in range(4):
    for k in(0,1.7):
        b=26.85+i*.42+k
        if b<29.6: put(X,boom(.7),b,.20,(i-1.5)*.4);put(X,hp(noise(.9),3000)*np.exp(-T(.9)*4)*(rg.random(int(R*.9))>.9),b+.12,.5,(i-1.5)*.4)
w=lp(hp(noise(D),250),900)*(.6+.4*np.sin(2*np.pi*.17*np.arange(int(R*D))/R));put(X,w,0,.05,-.3)
# ================= voices
z=np.load('ch30/vo/stems.npz');sr=int(z['sr']);v={k:resample_poly(z[k],2,1)[:N] for k in 'NBT'};v={k:np.pad(a,(0,N-len(a))) for k,a in v.items()}
wavfile.write('ch30/vo/t.wav',R,(v['T']*32000).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','ch30/vo/t.wav','-af','asetrate=48000*0.8,aresample=48000,atempo=1.25,atempo=1.0,bass=g=5:f=110','ch30/vo/t2.wav'],check=True);a=wavfile.read('ch30/vo/t2.wav')[1]/32768;a=np.pad(a[:N],(0,max(0,N-len(a))));v['T']=np.tanh(a*1.6)*.95
room=noise(1.3)*np.exp(-T(1.3)*4.5);room=bp(room,200,3500);room/=np.sqrt((room**2).sum());v['T']=v['T']+.35*fftconvolve(v['T'],room)[:N]
v['B']=np.tanh(v['B']*1.7)*.85;V=hp(v['N'],80)+v['B']+.6*v['T'];V=np.tanh(V*1.25)*.86
e=lp(np.abs(V),7);e=np.clip(e/.10,0,1);duck=1-.60*e
rv=lambda B,g:B+g*np.stack([fftconvolve(B[i],hp(noise(1.1)*np.exp(-T(1.1)*5),250))[:N]*.02 for i in(0,1)])
M=rv(M,1.2);Y=M*.37*duck+X*.62*(1-.62*e)+V*.95
fade=np.ones(N);k=int(29.3*R);fade[k:]=np.clip(1-np.arange(N-k)/(R*.7),0,1);Y=np.tanh(Y*fade*.95);Y=Y[:,:int(30*R)]
wavfile.write('ch30/mix.wav',R,(Y.T/np.abs(Y).max()*.93*32767).astype(np.int16))
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
for a,b in((0,3),(3,8.5),(8.5,13),(13,16),(16.7,20.3),(21.3,24),(24.5,27),(27.7,29.5)): s=slice(int(a*R),int(b*R));print(a,b,'voice',db(V[s]*.95),'music',db((M*.5*duck)[:,s]),'fx',db(X[:,s]*.62))
