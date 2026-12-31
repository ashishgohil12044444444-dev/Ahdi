# cut a long Grandma take into its five lines; print length, pitch range, loudness and words of each
import sys,os,numpy as np,librosa,soundfile as sf
from faster_whisper import WhisperModel
W=WhisperModel('small.en',compute_type='int8',cpu_threads=2);ID=['b4','b8','h1','h4','h5'];KEY=['that','come','work','oh','moon']
for f in sys.argv[1:]:
    x,sr=sf.read(f);iv=librosa.effects.split(x,top_db=34,frame_length=1024,hop_length=256);k=os.path.basename(f)[:-4]
    s,_=W.transcribe(librosa.resample(x,orig_sr=sr,target_sr=16000).astype(np.float32),language='en',word_timestamps=True);w=[z for g in s for z in g.words]
    ends=[];i=0
    for key in KEY:
        while i<len(w) and key not in w[i].word.lower(): i+=1
        if key=='come' : pass
        ends.append(w[i].end if i<len(w) else None);i+=1
    if None in ends: print(k,'missing a line',[z.word for z in w]);continue
    # line borders = the longest silence between the end word and the next word
    b=[0]
    for j in range(4):
        nx=min([z.start for z in w if z.start>=ends[j]-.05] or [ends[j]+.3]);c=[(iv[q+1][0]-iv[q][1],(iv[q+1][0]+iv[q][1])/2/sr) for q in range(len(iv)-1) if ends[j]-.35<iv[q][1]/sr<nx+.4];b.append(max(c)[1] if c else (ends[j]+nx)/2)
    b.append(len(x)/sr)
    for j,id in enumerate(ID):
        y=x[int(b[j]*sr):int(b[j+1]*sr)];y,_=librosa.effects.trim(y,top_db=32,frame_length=1024,hop_length=256);y=np.pad(y,(int(.02*sr),int(.05*sr)));sf.write(f'cut/{k}_{id}.wav',y,sr)
        f0,v,_=librosa.pyin(librosa.resample(y,orig_sr=sr,target_sr=16000),fmin=80,fmax=700,sr=16000);f0=f0[v];f0=f0 if len(f0) else np.zeros(1)
        s,_=W.transcribe(np.pad(librosa.resample(y,orig_sr=sr,target_sr=16000),(4000,8000)).astype(np.float32),language='en')
        print(k,id,'%.2fs'%(len(y)/sr),'f0',*[int(np.percentile(f0,q)) for q in(10,50,90)],'rms %.3f'%np.sqrt((y**2).mean()),' '.join(g.text.strip() for g in s),flush=True)
