import json,re
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8',cpu_threads=3); s,_=m.transcribe('ch30/mixn.wav',word_timestamps=True,language='en'); H=[(w.word.strip(),w.start) for x in s for w in x.words]; print(' '.join(h[0] for h in H))
W=json.load(open('ch30/words.json'))['words']; n=lambda a:re.sub('[^a-z]','',a.lower()); o=[]
for w in W:
    c=[abs(h[1]-w['s']) for h in H if n(h[0])==n(w['w'])]
    if c and min(c)<1: o.append(min(c))
print('caption match',len(o),'of',len(W),'median offset',sorted(o)[len(o)//2])
