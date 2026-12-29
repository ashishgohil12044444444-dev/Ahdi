import struct, json, glob, os, re, gzip, base64, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from words import D, G
B = '/tmp/claude-0/s/918851586084/scratchpad/'; K = B + 'sk/roblox-style-animation/kit/'; OUT = B + 'sk/app/pub/pk/'; os.makedirs(OUT, exist_ok=True)
def pak(p): b = open(p, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; j = json.loads(b[4:4 + n]); return {k: b[4 + n + o:4 + n + o + l] for k, (o, l) in j.items()}
def enc(b): z = gzip.compress(b, 9, mtime=0); return '~' + base64.b64encode(z).decode() if len(z) < .93 * len(b) else base64.b64encode(b).decode()
SZ = {}; WHERE = {}
def write(name, files):
    s = json.dumps({k: enc(v) for k, v in files.items()}, separators=(',', ':')); open(OUT + name + '.json', 'w').write(s); SZ[name] = len(s)
    for k in files: WHERE[k] = name
rd = lambda p: open(p, 'rb').read()
av = pak(K + 'av.pak'); names = sorted({k.split('.')[0] for k in av})
for n in names: write('av-' + n, {f'/kit/av/{n}.{e}': av[f'{n}.{e}'] for e in ('json', 'webp') if f'{n}.{e}' in av})
write('hero', {f'/kit/{f}': rd(K + f) for f in ('hero-rig.json', 'hero-tag.webp')}); write('img', {f'/kit/img/{k}': v for k, v in pak(K + 'img.pak').items()} | {'/kit/pro/father.jpg': rd(K + 'pro/father.jpg')}); write('vfx', {f'/kit/vfx/{k}': v for k, v in pak(K + 'vfx.pak').items()})
seen = set()
for d in (K, B + 'build/roblox-creatures-pack/kit/', B + 'build/roblox-places-pack/kit/'):
    for p in sorted(glob.glob(d + '*.glb')) + sorted(glob.glob(d + 'ty/*.glb')):
        r = os.path.relpath(p, d)
        if r in seen: continue
        seen.add(r); write('m-' + r[:-4].replace('/', '-'), {'/kit/' + r: rd(p)})

# things
T = {}; done = set()
for p in sorted(glob.glob(B + 'build/roblox-things-pack-*/kit/packs/*.pak') + glob.glob(B + 'build/roblox-creatures-pack/kit/packs/*.pak')):
    g = os.path.basename(p)[:-4]
    if g in done or g in ('buildings', 'transport', 'trees', 'furniture2', 'winter', 'unchecked_houses', 'unchecked_map', 'r_dungeon', 'r_vehicles'): continue
    chars = g in ('animals', 'animals2', 'farm')
    done.add(g); P = pak(p); write('k-' + g, {f'/kit/packs/{g}/{k}': v for k, v in P.items()}); L = []
    for k in sorted(P):
        if not k.endswith('.glb'): continue
        n = k[:-4]; w = [x for x in re.sub(r'([a-z])([A-Z0-9])', r'\1 \2', n).replace('-', ' ').replace('_', ' ').lower().split() if x not in ('em', 'px', 'bld', 'prop', 'detail', 'type', 'a', 'b', 'c', 'd') and not re.fullmatch(r'\d+[a-z]?', x)]
        hi = [(x, D[x]) for x in w if x in D]; main = [h for x, h in hi if h[1]]; adj = [h[0] for x, h in hi if not h[1]]; s = main[0][1] if main else 0
        if g in ('k_furniture', 'interior') and main and 'bookcase' in w: s = 1.8
        lab = ' '.join(dict.fromkeys([*adj[:2], *[m[0] for m in main[:2]]])) if main else ''
        L.append([n, lab, s or G[g][2]])
    if not chars: T[g] = {'hi': G[g][0], 'cat': G[g][1], 'list': L}
for p in glob.glob(B + 'build/*/kit/packs/furniture2.pak'):      # only for the older rooms, not offered as things
    write('k-furniture2', {f'/kit/packs/furniture2/{k}': v for k, v in pak(p).items()}); break
for p in glob.glob(B + 'build/*/kit/packs/transport.pak'): write('k-transport', {f'/kit/packs/transport/{k}': v for k, v in pak(p).items() if k.startswith('trafficlight') or not k.endswith('.glb')}); break
json.dump({'things': T, 'where': None, 'av': names}, open(B + 'sk/app/things.json', 'w'), ensure_ascii=False, separators=(',', ':'))
S = '/tmp/claude-0/s/918851586084/scratchpad/sk/app/snd/out/'; CORE = set(re.findall(r'(\w+)=\(', open(B + 'sk/app/snd/make.py').read().split('Y = dict(')[1].split('for n, (f, d)')[0])); FX = [f for f in sorted(os.listdir(S)) if not f.startswith('mus_')]; write('snd', {f'/snd/{f}': rd(S + f) for f in FX if f[:-4] in CORE}); write('snd2', {f'/snd/{f}': rd(S + f) for f in FX if f[:-4] not in CORE})
for f in sorted(os.listdir(S)):
    if f.startswith('mus_'): write(f[:-4], {f'/snd/{f}': rd(S + f)})
WHERE = {k: v for k, v in WHERE.items() if v == 'snd2' or not k.startswith(('/kit/av/', '/kit/packs/', '/snd/', '/kit/vfx/', '/kit/img/'))}
json.dump(WHERE, open(B + 'sk/app/where.json', 'w'), separators=(',', ':'))
print(len(SZ), 'packs', sum(SZ.values()) // 10**6, 'MB'); print(sorted(((v // 1000, k) for k, v in SZ.items()), reverse=True)[:24]); print(sum(len(t['list']) for t in T.values()), sum(1 for t in T.values() for x in t['list'] if x[1]))
