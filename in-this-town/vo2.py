# puts the new Grandma and Timmy takes (vo/new/<id>.wav, trimmed) into the finished voice track; the film's clock does not move
import json,re,subprocess,sys,numpy as np
from scipy.io import wavfile
sys.path.insert(0,'../roblox-style-animation/scripts')
from rbx import align
from faster_whisper import WhisperModel
R=48000;ROOM=dict(b4=1.12,b8=1.56,h1=1.72,h4=1.22,h5=2.52,d3=1.15)   # the longest each line may run before the next thing happens
GAIN=dict(b8=1.12,d3=1.1,h4=1.0)
run=lambda f,af:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
_,Y=wavfile.read('data/voice_v1.wav');Y=Y/32768.;J=json.load(open('data/lines_v1.json'));W=json.load(open('data/words_v1.json'));M=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for i,l in enumerate(J['lines']):
    if l['v'] not in 'GK': continue
    f=f"vo/new/{l['id']}.wav";n0=len(run(f,'anull'))/R;tp=max(1,n0/ROOM[l['id']])
    x=run(f,('rubberband=tempo=%.4f:formant=preserved,'%tp if tp>1.005 else '')+'highpass=f=90,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=90')
    e=int(.008*R);x[:e]*=np.linspace(0,1,e);x[-3*e:]*=np.linspace(1,0,3*e)
    x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.13*GAIN.get(l['id'],1);x=np.tanh(x/.9)*.9
    a=int(l['start']*R);Y[a-int(.01*R):int(l['end']*R)+int(.02*R)]=0;Y[a:a+len(x)]+=x
    s,_=M.transcribe(np.pad(np.interp(np.arange(0,len(x),3),np.arange(len(x)),x),(4000,8000)).astype(np.float32),language='en',word_timestamps=True)
    hd=[(z.word,z.start-.25,z.end-.25) for g in s for z in g.words];q=[w for w in W if w['line']==i];D=len(x)/R
    for w,(p,r) in zip(q,align([w['w'] for w in q],hd,.0,D-.05)): w['s']=round(l['start']+max(0,p),3);w['e']=round(l['start']+min(D,max(r,p+.08)),3)
    print(l['id'],'%.2f s, tempo %.2f'%(D,tp),[(w['w'],w['s']) for w in q])
wavfile.write('data/voice.wav',R,(np.clip(Y,-1,1)*32767).astype(np.int16));json.dump(W,open('data/words.json','w'))
