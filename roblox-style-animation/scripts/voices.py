# voices.py jobs.json : [{ref, txt, text, out}] -> wav files, cloned from the reference voices. Lines that exist are skipped.
import sys, os, json, gc, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
J = [j for j in json.load(open(sys.argv[1])) if not os.path.exists(j['out'])]; J.sort(key=lambda j: len(j['text'])); N = int(os.environ.get('RBX_VOICE_BATCH', 2)); gpu = torch.cuda.is_available()      # 3 needs about 14 GB of memory
if J:
    m = Qwen3TTSModel.from_pretrained(os.environ.get('RBX_QWEN', 'Qwen/Qwen3-TTS-12Hz-1.7B-Base'), device_map='cuda:0' if gpu else 'cpu', dtype=torch.bfloat16 if gpu else torch.float32); P = {}
    for k in range(0, len(J), N):
        B = J[k:k + N]
        for j in B:
            if j['ref'] not in P: P[j['ref']] = m.create_voice_clone_prompt(ref_audio=j['ref'], ref_text=j['txt'])
        torch.manual_seed(100 + k); w, sr = m.generate_voice_clone(text=[j['text'] for j in B], language=['English'] * len(B), voice_clone_prompt=[P[j['ref']][0] for j in B], max_new_tokens=int(max(len(j['text'].split()) for j in B) * 7.5 + 45))
        for j, y in zip(B, w): sf.write(j['out'], y, sr)
        gc.collect(); print(f'voice lines {min(k + N, len(J))} of {len(J)}', flush=True)
