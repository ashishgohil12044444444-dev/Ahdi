"""Multi-voice narration. <ep>/script.txt (id|[voice|]text) -> data/narration.wav, lines.json, words.json. Cached per sentence.
   ~/.faceless-shorts/venv/bin/python tools/voice2.py grandma"""
import sys, re, json, hashlib, os
from pathlib import Path
from multiprocessing import Pool
import numpy as np
P = Path(sys.argv[1]); C = P / 'data/cache'; C.mkdir(parents=True, exist_ok=True); SR = 24000
V = {'N': (os.environ.get('VO','am_puck'), 0.95), 'M': ('af_heart', 1.0), 'F': ('af_heart', 0.72)}
GAP = dict(a1=.3, a2=.4, b1=.3, b2=.5, c1=.6, d1=.55, d2=.7, e1=.4, e2=.8, f1=.4, f3=1.0, g1=.5, g2=1.3, h1=.35, h2=.55, h3=1.1, i1=.45, i2=.6, j1=.3, j2=.9, k1=.55, k2=.95, l1=.45, l2=.55, l4=.8, m1=.35, m2=1.9, n1=.5, n2=.8)
norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower())
def load():
    L = []
    for r in (P / 'script.txt').read_text().strip().split('\n'):
        a = r.split('|'); L.append(dict(id=a[0], v=a[1] if len(a) > 2 else 'N', text=a[-1].strip()))
    G, cur = [], []
    for i, l in enumerate(L):
        cur.append(i)
        if re.search(r'[.?!]["”]?$', l['text']) or i + 1 == len(L) or L[i + 1]['v'] != l['v']: G.append(cur); cur = []
    return L, G
def key(v, t): return hashlib.md5(f'{V[v]}{t}'.encode()).hexdigest()[:12]
def work(jobs):
    sys.path.insert(0, os.environ['SKILL_SCRIPTS']); import words as WT
    from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel; from scipy.signal import resample_poly
    H = Path.home() / '.faceless-shorts/kokoro'; k = Kokoro(str(H / 'kokoro-v1.0.onnx'), str(H / 'voices-v1.0.bin')); m = WhisperModel('small.en', compute_type='int8', cpu_threads=1)
    for v, t in jobs:
        f = C / (key(v, t) + '.npz')
        x = np.asarray(k.create(t.replace('"', ''), voice=V[v][0], speed=V[v][1], lang='en-gb' if V[v][0][0] == 'b' else 'en-us')[0], np.float32)
        q = np.where(np.abs(x) > .008)[0]; x = resample_poly(x[max(0, q[0] - 240):q[-1] + 900], 100, 107).astype(np.float32); x = x / np.abs(x).max() * .9
        seg, _ = m.transcribe(np.concatenate([resample_poly(x, 2, 3), np.zeros(8000)]).astype(np.float32), word_timestamps=True, beam_size=1, language='en')
        heard = [(w.word, float(w.start), float(w.end)) for s in seg for w in s.words]
        T = WT.align(t.split(), heard, 0, len(x) / SR); a = [norm(w) for w in t.split()]; b = {norm(h[0]) for h in heard}
        np.savez(f, x=x, T=np.array(T, float), miss=' '.join(w for w in a if w and w not in b)); print(len(x) // SR, t[:50], flush=True)
if __name__ == '__main__':
    L, G = load(); jobs = [(L[g[0]]['v'], ' '.join(L[i]['text'] for i in g)) for g in G]
    todo = [j for j in jobs if not (C / (key(*j) + '.npz')).exists()]; todo.sort(key=lambda j: -len(j[1]))
    if todo:
        n = min(4, len(todo))
        with Pool(n) as p: p.map(work, [todo[i::n] for i in range(n)])
    out = [np.zeros(int(.25 * SR), np.float32)]; t = .25; W = []; miss = []
    for gi, (g, j) in enumerate(zip(G, jobs)):
        z = np.load(C / (key(*j) + '.npz')); T = z['T']; n = 0; miss.append(str(z['miss']))
        for i in g:
            ws = L[i]['text'].split()
            for w in ws: W.append(dict(w=w, line=i, s=round(t + T[n][0], 3), e=round(t + T[n][1], 3))); n += 1
            L[i]['start'] = round(t if i == g[0] else W[-len(ws)]['s'], 3); L[i]['end'] = W[-1]['e']
        last = gi + 1 == len(G); nxt = None if last else L[G[gi + 1][0]]
        gap = 2.6 if last else GAP.get(L[g[-1]]['id'], .3 if nxt['id'][0] != L[g[-1]]['id'][0] else .14)
        L[g[-1]]['end'] = round(t + len(z['x']) / SR, 3); out += [z['x'], np.zeros(int(gap * SR), np.float32)]; t += len(z['x']) / SR + int(gap * SR) / SR
    y = np.concatenate(out); from scipy.io import wavfile; wavfile.write(P / 'data/narration.wav', SR, (y * 32767).astype(np.int16))
    json.dump(dict(duration=round(len(y) / SR, 3), lines=L), open(P / 'data/lines.json', 'w'), indent=0); json.dump(W, open(P / 'data/words.json', 'w'))
    print('duration', len(y) / SR, 'words', len(W)); print('not heard as written:', ' | '.join(m for m in miss if m))
