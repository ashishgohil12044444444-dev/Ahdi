# shift.py in.wav out.wav pitch formant   (deeper throat: both below 1)
import sys,numpy as np,librosa,pyworld as pw,soundfile as sf
x,r=librosa.load(sys.argv[1],sr=24000); x=x.astype(np.float64); p,q=float(sys.argv[3]),float(sys.argv[4]); f,t=pw.harvest(x,r,f0_floor=70,f0_ceil=900); f=pw.stonemask(x,f,t,r); s=pw.cheaptrick(x,f,t,r); a=pw.d4c(x,f,t,r)
n=s.shape[1]; k=np.minimum(np.arange(n)/q,n-1); w=lambda m: np.array([np.interp(k,np.arange(n),z) for z in m]); s2=np.exp(w(np.log(s+1e-16))); hi=np.arange(n)/q>n-1; s2[:,hi]*=.05; y=pw.synthesize(f*p,s2.copy(order='C'),np.clip(w(a),0,1).copy(order='C'),r); y/=np.abs(y).max()/.9; sf.write(sys.argv[2],y,r); v=f[f>0]; print(sys.argv[2],'f0',int(np.median(v)),'->',int(np.median(v)*p),len(y)/r)
