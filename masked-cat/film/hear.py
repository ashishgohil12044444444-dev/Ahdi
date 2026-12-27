import json,re,difflib,librosa,sys
from faster_whisper import WhisperModel
W=WhisperModel('small.en',compute_type='int8',cpu_threads=3); nz=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
for s in sys.argv[1:]:
    x,_=librosa.load(f's{s}/mix.wav',sr=16000); seg,_=W.transcribe(x,language='en',beam_size=1,condition_on_previous_text=False); h=[nz(w) for g in seg for w in g.text.split()]; e=[(nz(q['w']),q['line']) for q in json.load(open(f's{s}/data/words.json'))]
    ok=set()
    for a,b,n in difflib.SequenceMatcher(None,[q[0] for q in e],h,autojunk=False).get_matching_blocks(): ok|=set(range(a,a+n))
    print('s'+s,len(ok),'of',len(e),'missed',[(q[0],q[1]) for i,q in enumerate(e) if i not in ok][:16],flush=True)
