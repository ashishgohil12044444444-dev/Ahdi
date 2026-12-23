"""Hindi voiceover with Gemini text-to-speech (Google Generative Language API).
The API key is NOT in this file: the session's network proxy adds the `x-goog-api-key` header for
generativelanguage.googleapis.com (saved as a network secret). Outside such a session set GEMINI_API_KEY.

To save quota, each speaker's lines go in ONE request (3 requests in total), read with long pauses
between lines, and the result is split on those pauses. If the split does not give the right
number of lines, that speaker falls back to one request per line.

Writes audio/lines/NN.wav (48 kHz mono) and audio/lines.json (durations + mouth envelopes),
the same format voices.py writes, so sound.py and render_video.py work unchanged."""
import os, sys, json, wave, base64, subprocess, time, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lines import SCENES
API = 'https://generativelanguage.googleapis.com/v1beta'
OUT = os.path.join(HERE, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
RAW = os.path.join(HERE, 'audio', 'gemini_raw'); os.makedirs(RAW, exist_ok=True)

CAST = {
    'VO': ('Charon',
           'You are the narrator of a dark Hindi crime-thriller. Read in Hindi with a deep, slow, calm and ominous '
           'documentary-thriller voice, low and close to the microphone, with dramatic pauses at every "…". '
           'Natural Indian Hindi pronunciation, never robotic.'),
    'RUDRA': ('Algenib',
              'You are Iron Rudra, a tough, battle-worn prison warden in his forties. Speak Hindi in a low, gravelly, '
              'controlled and dangerous voice, a little tired, every word heavy with authority. Natural Indian Hindi.'),
    'SHUNYA': ('Enceladus',
               'You are Shunya, a genius prisoner who knows everything. Speak Hindi softly and slowly, calm, amused and '
               'deeply unsettling, almost a whisper, with a faint smile in the voice and long pauses at "…". Natural Indian Hindi.'),
}
FILTER = {   # light post-processing per character (after Gemini's 24 kHz PCM)
    'VO': 'aresample=48000,highpass=f=60,acompressor=threshold=0.15:ratio=2.5:attack=10:release=200,aecho=0.9:0.4:35:0.12',
    'RUDRA': 'aresample=48000,highpass=f=70,equalizer=f=130:t=q:w=1:g=3,acompressor=threshold=0.12:ratio=3:attack=8:release=180',
    'SHUNYA': 'aresample=48000,highpass=f=90,aecho=0.85:0.6:60|130:0.25|0.15,acompressor=threshold=0.15:ratio=2',
}


def curl_json(method, url, body=None):
    cmd = ['curl', '-sS', '-X', method, url, '-H', 'Content-Type: application/json']
    key = os.environ.get('GEMINI_API_KEY')
    if key: cmd += ['-H', 'x-goog-api-key: ' + key]
    if body is not None: cmd += ['--data-binary', '@-']
    r = subprocess.run(cmd, input=json.dumps(body).encode() if body is not None else None, capture_output=True, timeout=600)
    return json.loads(r.stdout or b'{}')


def pick_model():
    if os.environ.get('GEMINI_TTS_MODEL'): return os.environ['GEMINI_TTS_MODEL']
    ms = curl_json('GET', API + '/models?pageSize=200').get('models', [])
    tts = [m['name'].split('/')[-1] for m in ms if 'tts' in m['name']]
    if not tts: raise SystemExit('no TTS model visible for this key: ' + json.dumps(ms)[:300])
    # prefer pro over flash, newest version first
    tts.sort(key=lambda n: (('pro' in n), n), reverse=True)
    print('TTS models:', tts, '-> using', tts[0])
    return tts[0]


def tts(model, voice, style, text, tag):
    raw = os.path.join(RAW, tag + '.pcm')
    if os.path.exists(raw) and os.path.getsize(raw) > 1000:
        return np.frombuffer(open(raw, 'rb').read(), np.int16)
    body = {'contents': [{'parts': [{'text': style + '\n\n' + text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
    for attempt in range(8):
        r = curl_json('POST', f'{API}/models/{model}:generateContent', body)
        try:
            data = r['candidates'][0]['content']['parts'][0]['inlineData']['data']
            pcm = base64.b64decode(data); open(raw, 'wb').write(pcm)
            return np.frombuffer(pcm, np.int16)
        except (KeyError, IndexError):
            err = r.get('error', {})
            print('  retry', attempt, err.get('code'), (err.get('message') or str(r))[:160])
            if err.get('code') in (400, 401, 403): raise SystemExit('Gemini refused: ' + str(err.get('message')))
            time.sleep(20 + attempt * 15)
    raise SystemExit('Gemini TTS kept failing for ' + tag)


def split_on_pauses(a, sr, n):
    """split PCM on its n-1 longest silences (each >= 0.6 s)"""
    x = np.abs(a.astype(np.float32) / 32768)
    hop = sr // 100
    e = np.array([x[i:i + hop].max() for i in range(0, len(x), hop)])
    quiet = e < 0.02
    runs, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) >= 60 and i > 0 and j < len(quiet): runs.append((j - i, i, j))
            i = j
        else:
            i += 1
    if len(runs) < n - 1: return None
    cuts = sorted(runs, reverse=True)[:n - 1]
    cuts = sorted((s + l // 2) * hop for l, s, _ in [(c[0], c[1], c[2]) for c in cuts])
    edges = [0] + cuts + [len(a)]
    return [a[edges[k]:edges[k + 1]] for k in range(n)]


def finish(a24, spk, dst):
    tmp = dst + '.raw.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(a24.tobytes())
    f = FILTER[spk] + ',silenceremove=start_periods=1:start_threshold=-45dB,areverse,' \
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.15,loudnorm=I=-17:TP=-2'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f, '-ar', '48000', '-ac', '1', dst], check=True)
    os.remove(tmp)


def main():
    model = pick_model()
    lines, n = [], 0
    for scene, ls in SCENES:
        for spk, text in ls:
            n += 1; lines.append((n, scene, spk, text))
    per_spk = {}
    for spk, (voice, style) in CAST.items():
        mine = [l for l in lines if l[2] == spk]
        batch_style = style + (' Read the numbered lines in order. Do NOT read the numbers. After each line stay completely '
                               'silent for three seconds before the next line.')
        text = '\n\n'.join(f'{i + 1}. {l[3]}' for i, l in enumerate(mine))
        a = tts(model, voice, batch_style, text, f'batch_{spk}')
        parts = split_on_pauses(a, 24000, len(mine))
        if parts is None:
            print(spk, ': split failed, one request per line')
            parts = [tts(model, voice, style, l[3], f'line_{l[0]:02d}') for l in mine]
        for l, p in zip(mine, parts): per_spk[l[0]] = p
        print(spk, 'ok', len(mine), 'lines')
    meta = []
    for n, scene, spk, text in lines:
        dst = os.path.join(OUT, f'{n:02d}.wav')
        finish(per_spk[n], spk, dst)
        with wave.open(dst) as w:
            a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        dur = len(a) / 48000
        hop = 48000 // 24
        env = [float(np.sqrt(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)]
        mx = max(env) or 1
        meta.append(dict(n=n, scene=scene, speaker=spk, text=text, file=f'lines/{n:02d}.wav', dur=round(dur, 3),
                         env=[round(e / mx, 3) for e in env]))
        print(n, spk, round(dur, 2))
    json.dump(meta, open(os.path.join(HERE, 'audio', 'lines.json'), 'w'), ensure_ascii=False)
    print('total speech', round(sum(m['dur'] for m in meta), 1), 's')


if __name__ == '__main__':
    main()
