import json,re
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8',cpu_threads=2);s,_=m.transcribe('snow/mixn.wav',word_timestamps=True,language='en');H=[(w.word.strip(),w.start) for x in s for w in x.words];print(' '.join(h[0] for h in H))
W=[w for g in json.load(open('snow/words.json'))['G'] for w in g];n=lambda a:re.sub('[^a-z0-9]','',a.lower());o=[];miss=[]
for w in W:
    c=[abs(h[1]-w['s']) for h in H if n(h[0])==n(w['w'])]
    (o.append(min(c)) if c and min(c)<1 else miss.append(w['w']))
print('match',len(o),'of',len(W),'median offset',round(sorted(o)[len(o)//2],3),'missed',miss)
