"""Renders "अंधेरे का आर्काइव" Part 1 to MP4 (1920x1080, 24 fps).
Every frame is composited in Python (PIL + numpy) from the character rig layers and the backgrounds:
camera moves, lip-sync from the voice loudness, blinks, glow pulses, weather, glitches, film grain.
usage: python3 render_video.py [out.mp4] [--preview SECONDS_LIST] [--workers N]"""
import os, sys, math, json, subprocess, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from timeline import SHOT_LIST, LINES, TOTAL, SCENE_START

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1920, 1080, 24
A = os.path.join(HERE, 'assets'); P = os.path.join(HERE, '..', 'png')
FONT_DIR = os.path.join(HERE, '..', 'fonts')
CYAN = (70, 227, 255); ORANGE = (255, 138, 42); RED = (255, 59, 59)
SHOT = {s['name']: s for s in SHOT_LIST}


# ------------------------------------------------------------------ helpers
@lru_cache(None)
def img(name, folder='A'):
    return Image.open(os.path.join(A if folder == 'A' else P, name + '.png')).convert('RGBA')


@lru_cache(None)
def scaled(name, folder, s):
    im = img(name, folder)
    return im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)


def ease(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)


def lerp(a, b, x): return a + (b - a) * x


def paste(base, im, x, y, alpha=1.0):
    """alpha-composite im onto base with its top-left at (x, y); clips to the frame."""
    if alpha <= 0.002: return
    if alpha < 1:
        im = im.copy(); a = im.getchannel('A').point(lambda v: int(v * alpha)); im.putalpha(a)
    x, y = int(round(x)), int(round(y))
    l, t = max(0, -x), max(0, -y)
    r, b = min(im.width, base.width - x), min(im.height, base.height - y)
    if r <= l or b <= t: return
    base.alpha_composite(im.crop((l, t, r, b)) if (l, t, r, b) != (0, 0, im.width, im.height) else im, (x + l, y + t))


def place(base, im, cx, by, s=1.0, alpha=1.0):
    """paste a pre-scaled image by its centre-x / bottom-y"""
    paste(base, im, cx - im.width / 2, by - im.height, alpha)


def camera(frame, zoom=1.0, cx=W / 2, cy=H / 2, rot=0):
    if zoom == 1 and cx == W / 2 and cy == H / 2 and not rot: return frame
    w, h = W / zoom, H / zoom
    x0 = min(max(cx - w / 2, 0), W - w); y0 = min(max(cy - h / 2, 0), H - h)
    out = frame.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))
    if rot: out = out.rotate(rot, Image.BILINEAR, expand=False)
    return out


def shake(t, amp, freq=17):
    return (amp * math.sin(t * freq * 2.1) * math.cos(t * freq * 0.7), amp * math.cos(t * freq * 1.7))


def bg_fit(name, zoom=1.0, cx=None, cy=None):
    """background image cropped to the frame with its own zoom / pan (parallax layers)"""
    im = img(name)
    s = max(W / im.width, H / im.height) * max(1.0, zoom)
    w, h = W / s, H / s
    cx = im.width / 2 if cx is None else cx; cy = im.height / 2 if cy is None else cy
    x0 = min(max(cx - w / 2, 0), im.width - w); y0 = min(max(cy - h / 2, 0), im.height - h)
    return im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))


@lru_cache(None)
def darkened(name, k, blur):
    im = img(name).convert('RGB')
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return ImageEnhance.Brightness(im).enhance(k).convert('RGBA')


@lru_cache(None)
def glow_of(name, folder, s, radius, color):
    """a soft coloured halo of an image's alpha (for neon / rim glow)"""
    im = scaled(name, folder, s)
    a = im.getchannel('A').filter(ImageFilter.GaussianBlur(radius))
    g = Image.new('RGBA', im.size, color + (0,)); g.putalpha(a.point(lambda v: int(v * 0.8)))
    return g


# ------------------------------------------------------------------ speech helpers
def speaking(t, who):
    """0..1 mouth openness for a speaker at global time t (from the voice line's loudness envelope)"""
    for ln in LINES.values():
        if ln['speaker'] == who and ln['t0'] <= t < ln['t0'] + ln['dur']:
            i = int((t - ln['t0']) * 24)
            e = ln['env']
            return e[i] if i < len(e) else 0
    return 0.0


def line_progress(n, t):
    ln = LINES[n]; return (t - ln['t0']) / ln['dur']


def blinking(t, seed=0, period=3.3):
    ph = (t + seed * 1.37) % period
    return ph < 0.13


# ------------------------------------------------------------------ character rigs
RUDRA_STACK = ['coat_back', 'legs', 'body', 'coat_front', 'arm_hang', 'arm_scan', 'BAND', 'head', 'hair', 'EYES', 'JAW']


@lru_cache(None)
def rudra(eyes='stern', jaw='closed', band='scanband'):
    base = Image.new('RGBA', (1080, 1920), (0, 0, 0, 0))
    for L in RUDRA_STACK:
        n = {'BAND': band, 'EYES': 'eyes_' + eyes, 'JAW': 'jaw_' + jaw}.get(L, L)
        base.alpha_composite(img('rudra_layer_' + n, 'P'))
    return base


@lru_cache(None)
def rudra_s(eyes, jaw, band, s):
    im = rudra(eyes, jaw, band); return im.resize((int(1080 * s), int(1920 * s)), Image.LANCZOS)


def rudra_state(t, eyes='stern', band='scanband', grit=False):
    m = speaking(t, 'RUDRA')
    jaw = 'talk' if m > 0.32 else ('grit' if grit else 'closed')
    if blinking(t, 1) and eyes != 'wide': eyes = 'blink'
    return eyes, jaw, band


def draw_rudra(base, t, cx, by, s, eyes='stern', band='scanband', grit=False, breathe=True, alpha=1.0):
    e, j, b = rudra_state(t, eyes, band, grit)
    s = round(s, 3)
    im = rudra_s(e, j, b, s)
    dy = math.sin(t * 2 * math.pi / 3.6) * 4 * s if breathe else 0
    place(base, im, cx, by + dy, alpha=alpha)
    # band glow pulse
    if b != 'scanband' or True:
        col = {'scanband': CYAN, 'scanband_ok': (90, 255, 140), 'scanband_alert': RED}[b]
        g = glow_of('rudra_layer_' + b, 'P', s, max(4, int(18 * s)), col)
        k = 0.55 + 0.45 * math.sin(t * 6)
        paste(base, g, cx - g.width / 2, by + dy - g.height, alpha=k * alpha)


@lru_cache(None)
def shunya(eyes='open', mouth='flat', s=1.0):
    base = img('shunya_layer_base', 'P').copy()
    base.alpha_composite(img('shunya_layer_eyes_' + eyes, 'P'))
    base.alpha_composite(img('shunya_layer_mouth_' + mouth, 'P'))
    if s != 1: base = base.resize((int(1080 * s), int(1080 * s)), Image.LANCZOS)
    return base


def draw_shunya(base, t, cx, by, s, eyes='open', rest='smirk', talk=('grin', 'smirk'), alpha=1.0):
    m = speaking(t, 'SHUNYA')
    mouth = rest
    if m > 0.3: mouth = talk[0]
    elif m > 0.1: mouth = talk[1]
    if eyes in ('open', 'narrow') and blinking(t, 4, 5.1): eyes = 'half'
    im = shunya(eyes, mouth, round(s, 3))
    dy = math.sin(t * 2 * math.pi / 4.2) * 3 * s
    place(base, im, cx, by + dy, alpha=alpha)


# ------------------------------------------------------------------ fonts / text
@lru_cache(None)
def font(kind, size):
    f = {'deva': 'NotoSansDevanagari-900.ttf', 'teko': 'Teko-600-latin.ttf'}[kind]
    return ImageFont.truetype(os.path.join(FONT_DIR, f), size, layout_engine=ImageFont.Layout.RAQM)


def deva_text(draw, xy, s, size, fill, stroke=6, anchor='mm', stroke_fill=(5, 5, 10)):
    draw.text(xy, s, font=font('deva', size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=stroke_fill)


def teko(draw, xy, s, size, fill, anchor='mm', stroke=0, spacing=0):
    if spacing:
        f = font('teko', size); total = sum(draw.textlength(ch, font=f) + spacing for ch in s) - spacing
        x = xy[0] - total / 2 if anchor[0] == 'm' else xy[0]
        for ch in s:
            draw.text((x, xy[1]), ch, font=f, fill=fill, anchor='l' + anchor[1], stroke_width=stroke, stroke_fill=(5, 5, 10))
            x += draw.textlength(ch, font=f) + spacing
    else:
        draw.text(xy, s, font=font('teko', size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(5, 5, 10))


SPK = {'RUDRA': ('रुद्र', CYAN), 'SHUNYA': ('शून्य', ORANGE), 'VO': (None, None)}


def wrap(text, f, maxw, d):
    words, lines, cur = text.split(' '), [], ''
    for w_ in words:
        tr = (cur + ' ' + w_).strip()
        if d.textlength(tr, font=f) > maxw and cur:
            lines.append(cur); cur = w_
        else:
            cur = tr
    lines.append(cur)
    return lines


@lru_cache(None)
def subtitle(n):
    ln = LINES[n]
    txt = ln['text']
    im = Image.new('RGBA', (W, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = font('deva', 50)
    rows = wrap(txt, f, 1500, d)
    y = 300 - 40 - (len(rows) - 1) * 70
    name, col = SPK[ln['speaker']]
    if name:
        d.text((W / 2, y - 62), name, font=font('deva', 34), fill=col, anchor='mm', stroke_width=5, stroke_fill=(5, 5, 10))
    for r in rows:
        d.text((W / 2, y), r, font=f, fill=(255, 255, 255) if ln['speaker'] != 'VO' else (225, 232, 245), anchor='mm',
               stroke_width=7, stroke_fill=(5, 5, 10))
        y += 70
    return im


def draw_subs(frame, t):
    for n, ln in LINES.items():
        if ln['t0'] - 0.05 <= t < ln['t0'] + ln['dur'] + 0.25:
            a = min(1, (t - ln['t0'] + 0.05) / 0.12, (ln['t0'] + ln['dur'] + 0.25 - t) / 0.15)
            paste(frame, subtitle(n), 0, H - 300, alpha=a)


# ------------------------------------------------------------------ overlays
rng_fx = random.Random(11)
RAIN = [(rng_fx.uniform(0, W + 400), rng_fx.uniform(0, H), rng_fx.uniform(0.7, 1.3)) for _ in range(380)]


def rain(frame, t, color=(170, 200, 255), alpha=120, slant=0.28):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for x, y, sp in RAIN:
        yy = (y + t * 1900 * sp) % (H + 80) - 40
        xx = (x - yy * slant) % (W + 200) - 100
        d.line([(xx, yy), (xx - 26 * slant * sp, yy + 46 * sp)], fill=color + (int(alpha * sp * 0.8),), width=2)
    frame.alpha_composite(ov)


def lightning(frame, t, seed, x0, strength):
    if strength <= 0: return
    r = random.Random(seed); pts = [(x0, 0)]; x, y = x0, 0
    while y < 700:
        y += r.uniform(40, 90); x += r.uniform(-70, 70); pts.append((x, y))
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.line(pts, fill=(200, 230, 255, int(255 * strength)), width=14)
    ov = ov.filter(ImageFilter.GaussianBlur(10))
    d = ImageDraw.Draw(ov); d.line(pts, fill=(255, 255, 255, int(255 * strength)), width=4)
    frame.alpha_composite(ov)
    frame.alpha_composite(Image.new('RGBA', (W, H), (190, 210, 255, int(90 * strength))))


def particles(frame, t, n=60, seed=1, color=(200, 235, 255), speed=-30, size=(1, 3), alpha=120, area=(0, 0, W, H)):
    r = random.Random(seed); d = ImageDraw.Draw(frame)
    x0, y0, x1, y1 = area
    for i in range(n):
        x = r.uniform(x0, x1) + math.sin(t * r.uniform(0.3, 1.0) + i) * 20
        y = (r.uniform(y0, y1) + t * speed * r.uniform(0.5, 1.5) - y0) % (y1 - y0) + y0
        s = r.uniform(*size)
        d.ellipse([x - s, y - s, x + s, y + s], fill=color + (int(alpha * r.uniform(0.4, 1)),))


def neon_text(frame, xy, s, size, color, kind='teko', spacing=0, alpha=1.0, glow=14):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    if kind == 'teko': teko(d, xy, s, size, color + (255,), spacing=spacing)
    else: deva_text(d, xy, s, size, color + (255,), stroke=0)
    g = ov.filter(ImageFilter.GaussianBlur(glow))
    d2 = ImageDraw.Draw(ov)
    if kind == 'teko': teko(d2, xy, s, size, (255, 255, 255, 255) if color != (255, 255, 255) else color + (255,), spacing=spacing)
    else: deva_text(d2, xy, s, size, (245, 252, 255, 255), stroke=0)
    out = Image.alpha_composite(g, g); out.alpha_composite(ov)
    paste(frame, out, 0, 0, alpha)


def caption_box(frame, x, y, s, color, alpha=1.0, size=46):
    """comic caption: dark box with neon border (top-left anchored)"""
    d0 = ImageDraw.Draw(frame)
    f = font('teko', size); w = d0.textlength(s, font=f) + 50
    ov = Image.new('RGBA', (int(w) + 20, size + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.rectangle([4, 4, w + 4, size + 24], fill=(7, 8, 14, 235), outline=color + (255,), width=4)
    d.text((w / 2 + 4, size / 2 + 16), s, font=f, fill=color + (255,), anchor='mm')
    paste(frame, ov, x, y, alpha)


# ------------------------------------------------------------------ shots
def sh_descent(t, s, T):
    d = s['dur']; k = ease(t / d)
    im = img('descent')
    y = lerp(H / 2 * (im.width / W), im.height - H / 2 * (im.width / W), k)
    f = bg_fit('descent', 1.03 + 0.03 * math.sin(t * 0.4), cy=y)
    particles(f, t, 70, 3, (210, 240, 255), -60, (1, 3), 110)
    return f, dict(zoom=1.0)


def sh_gate(t, s, T):
    f = bg_fit('descent', 1.0, cy=img('descent').height - 540)
    k = ease((t - 0.6) / 2.2)
    # light behind the gate
    gx, gy = 490, 60
    glow = Image.radial_gradient('L').resize((940, 660)).point(lambda v: int(max(0, 255 - v * 1.3) * k))
    lt = Image.new('RGBA', (940, 660), (200, 245, 255, 0)); lt.putalpha(glow)
    paste(f, Image.new('RGBA', (940, 660), (40, 120, 160, int(200 * k))), gx, gy); paste(f, lt, gx, gy)
    paste(f, img('gate_left'), gx - k * 470, gy)
    paste(f, img('gate_right'), gx + k * 470, gy)
    particles(f, t, 60, 3, (210, 240, 255), -60, (1, 3), 110)
    z = 1 + 0.25 * ease(t / 3.2)
    dx, dy = shake(t, 6 * max(0, 1 - abs(t - 0.8) * 1.2))
    return f, dict(zoom=z, cx=W / 2 + dx, cy=H / 2 - 120 + dy)


def sh_title(t, s, T):
    f = Image.new('RGBA', (W, H), (4, 5, 10, 255))
    a = ease(t / 0.6) * ease((s['dur'] - t) / 0.6)
    flick = 1 if (t > 0.35 or int(t * 30) % 2) else 0.2
    neon_text(f, (W / 2, H / 2 - 40), 'अंधेरे का आर्काइव', 150, CYAN, kind='deva', alpha=a * flick, glow=18)
    neon_text(f, (W / 2, H / 2 + 110), 'PART 1  ·  BLACK-ROCK TRENCH', 54, ORANGE, spacing=10, alpha=a * ease((t - 0.6) / 0.5), glow=8)
    return f, dict(zoom=1 + 0.04 * t / s['dur'])


def sh_corridor(t, s, T):
    d = s['dur']
    f = bg_fit('corridor', 1.22 - 0.18 * t / d)
    step = (t * 1.61) % 1
    gl = img('corridor_grid_glow')
    paste(f, gl, 0, 0, alpha=0.15 + 0.5 * max(0, 1 - step * 3))
    bob = abs(math.sin(t * math.pi * 1.61)) * 14
    sway = math.sin(t * math.pi * 1.61) * 6
    draw_rudra(f, T, W / 2 + sway, H + 520 - bob, 0.9, breathe=False)
    particles(f, t, 40, 5, (180, 220, 255), -15, (1, 2), 80)
    return f, dict(zoom=1.0)


def sh_cell(t, s, T):
    d = s['dur']
    f = darkened('cell_bg', 1.0, 0).copy()
    p5 = line_progress(5, T)
    if p5 < 0.55: eyes = 'closed'
    elif p5 < 0.9: eyes = 'half'
    else: eyes = 'open'
    hum = 0.85 + 0.15 * math.sin(t * 23) * math.sin(t * 3.1)
    # cyan under-light pool
    draw_shunya(f, T, W / 2, H + 40, 1.0, eyes=eyes, rest='line' if eyes != 'open' else 'smirk', talk=('grin', 'smirk'), alpha=hum)
    paste(f, img('cell_glass'), 0, 0)
    # Rudra's scan-band in the foreground (OTS) — big, out of focus, lower-left
    band = 'scanband_ok' if p5 > 0.45 else 'scanband'
    rb = rudra_s('stern', 'closed', band, 2.2)
    paste(f, rb.crop((1300, 1950, 2000, 2450)).filter(ImageFilter.GaussianBlur(3)), -120 + 0 * t, H - 470)
    g = glow_of('rudra_layer_' + band, 'P', 2.2, 30, (90, 255, 140) if band == 'scanband_ok' else CYAN)
    paste(f, g.crop((1300, 1950, 2000, 2450)), -120, H - 470, alpha=0.6 + 0.4 * math.sin(t * 7))
    z = 1.0 + 0.16 * ease(t / d)
    return f, dict(zoom=z, cy=H / 2 - 40)


def rudra_closeup(t, s, T, bgname, eyes='stern', band='scanband', grit=False, zoom0=1.0, zoom1=1.08, k=0.35, blur=10, xoff=0):
    f = darkened(bgname, k, blur).copy()
    draw_rudra(f, T, W / 2 + 260 + xoff, H + 1950, 1.75, eyes=eyes, band=band, grit=grit)
    z = lerp(zoom0, zoom1, ease(t / s['dur']))
    return f, z


def sh_rudra_cell(t, s, T):
    f, z = rudra_closeup(t, s, T, 'cell_bg', eyes='angry', k=0.6, blur=6)
    return f, dict(zoom=z)


def sh_panels(t, s, T):
    d = s['dur']
    f = Image.new('RGBA', (W, H), (8, 12, 24, 255))
    rad = Image.radial_gradient('L').resize((1400, 1400)).point(lambda v: int(max(0, 255 - v) * 0.5))
    halo = Image.new('RGBA', (1400, 1400), (60, 160, 220, 0)); halo.putalpha(rad)
    paste(f, halo, -250, -200)
    mm = scaled('mirror_man_alpha', 'P', 0.56)
    glow = glow_of('mirror_man_alpha', 'P', 0.56, 16, (150, 230, 255))
    paste(f, glow, 330 - glow.width / 2, H + 10 - glow.height, alpha=0.5 + 0.2 * math.sin(t * 3))
    place(f, mm, 330, H + 10 + math.sin(t * 1.6) * 3)
    for i, name in enumerate(('panel_vault', 'panel_guard', 'panel_gold')):
        t_in = 0.9 + i * 2.1
        k = ease((t - t_in) / 0.35)
        if k <= 0: continue
        pn = scaled(name, 'A', 0.68)
        x = 600 + i * 415; y = 150 + (i % 2) * 50
        paste(f, pn, x + (1 - k) * 900, y, alpha=k)
    caption_box(f, 60, 60, 'PRISONER #09 · MIRROR-MAN', (150, 230, 255), alpha=ease(t / 0.5))
    if t > 5.6:
        caption_box(f, 1300, 920 - 60, '= 7 NATIONS\' BUDGET', (255, 210, 90), alpha=ease((t - 5.6) / 0.3), size=40)
    return f, dict(zoom=1 + 0.05 * t / d)


def sh_rudra_zurich(t, s, T):
    f, z = rudra_closeup(t, s, T, 'panel_vault', k=0.45, blur=4)
    caption_box(f, 90, 90, 'ZÜRICH  ·  "THE GLASS LEDGER"', CYAN, alpha=ease(t / 0.3))
    return f, dict(zoom=z)


def sh_shunya_cu(t, s, T):
    f = darkened('cell_bg', 0.8, 0).copy()
    draw_shunya(f, T, W / 2, H + 260, 1.45, eyes='narrow', rest='smirk', talk=('grin', 'smirk'))
    paste(f, img('cell_glass'), 0, 0, alpha=0.7)
    return f, dict(zoom=1 + 0.08 * ease(t / s['dur']))


def sh_alley(t, s, T):
    d = s['dur']
    f = bg_fit('alley', 1.05 + 0.05 * t / d)
    mm = scaled('mirror_man_alpha', 'P', 0.34)
    glow = glow_of('mirror_man_alpha', 'P', 0.34, 12, (150, 230, 255))
    paste(f, glow, 960 - glow.width / 2, 800 - glow.height, alpha=0.6)
    place(f, mm, 960, 800)
    rain(f, t, alpha=90)
    return f, dict(zoom=1.0)


def sh_gun(t, s, T):
    f = bg_fit('alley', 1.3).convert('RGB').filter(ImageFilter.GaussianBlur(8)).convert('RGBA')
    f = ImageEnhance.Brightness(f).enhance(0.6)
    g = img('gun_closeup')
    paste(f, g, -60 + t * 12, 0)
    fire = 0.75
    if t > fire:
        k = (t - fire)
        # muzzle flash
        if k < 0.12:
            fl = Image.new('RGBA', (W, H), (255, 220, 150, int(120 * (1 - k / 0.12)))); f.alpha_composite(fl)
        # bullet path bends upward round the prism
        n = min(1, k / 0.5)
        pts = []
        for i in range(int(40 * n) + 1):
            u = i / 40
            x = 1300 + u * 700
            y = 535 - (u ** 2) * 520
            pts.append((x, y))
        if len(pts) > 1:
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(ov)
            dd.line(pts, fill=CYAN + (255,), width=16)
            ov = ov.filter(ImageFilter.GaussianBlur(9)); dd = ImageDraw.Draw(ov)
            dd.line(pts, fill=(255, 255, 255, 255), width=5)
            f.alpha_composite(ov)
    caption_box(f, 90, 90, 'PRISM!', CYAN, alpha=ease((t - 0.2) / 0.2), size=70)
    dx, dy = shake(t, 14 * max(0, 1 - (t - fire) * 2.5) if t > fire else 0)
    return f, dict(zoom=1.05, cx=W / 2 + dx, cy=H / 2 + dy)


def sh_alley_fight(t, s, T):
    p = line_progress(13, T)
    f, z = rudra_closeup(t, s, T, 'alley', eyes='angry', grit=True, k=0.55, blur=6)
    rain(f, t, alpha=70)
    fx = {}
    if 0.42 < p < 0.86:      # lights out: only the scan-band and eyes remain
        flick = 0.25 if (p < 0.47 and int(t * 20) % 2) else 0.05
        dark = Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - flick)))); f.alpha_composite(dark)
        g = glow_of('rudra_layer_scanband', 'P', 1.75, 25, CYAN)
        paste(f, g, W / 2 + 260 - g.width / 2, H + 1950 - g.height, alpha=0.9)
    if p >= 0.86:
        k = (p - 0.86) * LINES[13]['dur']
        if k < 0.1:
            f.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, 200)))
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        sc = 1 + 0.3 * max(0, 0.25 - k) * 4
        starp = [(560 + math.cos(a * math.pi / 8) * (r * sc), 420 + math.sin(a * math.pi / 8) * (r * sc))
                 for a, r in ((i, 260 if i % 2 == 0 else 150) for i in range(16))]
        d.polygon(starp, fill=(255, 210, 60, 255), outline=(5, 5, 10, 255), width=10)
        teko(d, (560, 430), 'CRACK!', int(150 * sc), (220, 30, 30, 255), stroke=6)
        ov = ov.rotate(-8, center=(560, 420))
        f.alpha_composite(ov)
        dx, dy = shake(t, 22 * max(0, 1 - k * 2))
        fx = dict(cx=W / 2 + dx, cy=H / 2 + dy)
    return f, dict(zoom=z, **fx)


def sh_mask(t, s, T):
    d = s['dur']
    f = Image.new('RGBA', (W, H), (6, 9, 18, 255))
    mm = scaled('mirror_man_broken_mask_alpha', 'P', 1.6)
    glow = glow_of('mirror_man_broken_mask_alpha', 'P', 1.6, 22, (150, 230, 255))
    cx, top = W / 2, -250
    paste(f, glow, cx - glow.width / 2, top, alpha=0.5)
    paste(f, mm, cx - mm.width / 2, top)
    sh = scaled('mirror_man_layer_falling_shards', 'P', 1.6)
    fall = (t * 70) ** 1.15
    paste(f, sh, cx - sh.width / 2, top + fall, alpha=max(0, 1 - t / d * 0.8))
    paste(f, sh, cx - sh.width / 2 + 40, top + fall * 1.6 - 200, alpha=max(0, 0.6 - t / d * 0.6))
    particles(f, t, 50, 9, (190, 240, 255), 60, (1, 3), 160, (500, 0, 1400, H))
    z = 1.0 + 0.22 * ease(t / d)
    return f, dict(zoom=z, cy=H / 2 - 60)


def sh_signal(t, s, T):
    d = s['dur']
    f = darkened('worldmap', 0.5, 3).copy()
    sg = scaled('signal_girl_no_waves_alpha', 'P', 0.55)
    glow = glow_of('signal_girl_no_waves_alpha', 'P', 0.55, 14, (255, 80, 60))
    x = 760
    paste(f, glow, x - glow.width / 2, H + 20 - glow.height, alpha=0.55 + 0.25 * math.sin(t * 4))
    place(f, sg, x, H + 20 + math.sin(t * 1.4) * 3)
    wv = scaled('signal_girl_layer_signal_waves', 'P', 0.55)
    for k in range(3):     # waves ripple out of the antenna
        ph = (t * 0.8 + k / 3) % 1
        sc = 0.6 + ph * 1.4
        w2 = wv.resize((int(wv.width * sc), int(wv.height * sc)), Image.BILINEAR)
        ax, ay = x - sg.width / 2 + 846 * 0.55, H + 20 - sg.height + 260 * 0.55
        paste(f, w2, ax - 80 * sc, ay - 140 * sc, alpha=(1 - ph))
    caption_box(f, 1180, 120, 'PRISONER #17 · SIGNAL-GIRL', (255, 90, 70), alpha=ease(t / 0.5))
    caption_box(f, 1180, 210, 'AGE 22 · RADIO + CABLES', (255, 160, 120), alpha=ease((t - 1.5) / 0.4), size=36)
    return f, dict(zoom=1.02 + 0.06 * t / d)


PINGS = [(450, 360), (1010, 330), (1450, 380), (1080, 640), (560, 720)]


def sh_map(t, s, T):
    f = img('worldmap').copy(); d = ImageDraw.Draw(f)
    for i, (x, y) in enumerate(PINGS):
        t_on = 0.3 + i * 0.55
        if t < t_on: continue
        k = (t - t_on)
        for r_ in range(3):
            ph = (k * 0.9 + r_ / 3) % 1
            rr = 10 + ph * 140
            d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=RED + (int(255 * (1 - ph)),), width=5)
        d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=RED + (255,))
        if i:
            px, py = PINGS[i - 1]; u = min(1, k / 0.4)
            mx, my = (px + x) / 2, min(py, y) - 140
            pts = [((1 - v) ** 2 * px + 2 * (1 - v) * v * mx + v * v * x, (1 - v) ** 2 * py + 2 * (1 - v) * v * my + v * v * y) for v in np.linspace(0, u, 20)]
            d.line(pts, fill=(255, 120, 90, 200), width=4)
    teko(d, (1700, 1000), 'RADAR: OFFLINE', 50, RED + (255 if int(t * 3) % 2 else 120,), stroke=0)
    return f, dict(zoom=1.0 + 0.08 * t / s['dur'], cx=W / 2 + 60 * t / s['dur'])


def sh_port(t, s, T):
    f = bg_fit('port', 1.05 + 0.04 * t / s['dur'])
    for (t_l, seed, x) in ((0.5, 3, 640), (2.6, 8, 1380)):
        k = t - t_l
        if 0 <= k < 0.35:
            st = (1 - k / 0.35) * (1 if int(k * 40) % 3 else 0.4)
            lightning(f, t, seed, x, st)
    rain(f, t, alpha=150, slant=0.45)
    return f, dict(zoom=1.0)


def sh_split(t, s, T):
    d = s['dur']
    f = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    L = img('control_room').copy()
    flash = 0.5 + 0.5 * math.sin(t * 2 * math.pi * 1.1)
    L.alpha_composite(Image.new('RGBA', L.size, (255, 30, 30, int(60 * flash))))
    # Rudra in the control room
    rr = Image.new('RGBA', (960, 1080), (0, 0, 0, 0))
    draw_rudra(rr, T, 480, 1080 + 1100, 1.2, eyes='angry', band='scanband_alert')
    L.alpha_composite(rr)
    teko(ImageDraw.Draw(L), (480, 70), 'TRAITOR?', 80, RED + (255 if int(t * 2.2) % 2 else 90,))
    R = img('bunker').copy()
    p19 = line_progress(19, T)
    sg = scaled('signal_girl_no_waves_alpha', 'P', 0.42)
    place(R, sg, 480, 1080)
    if p19 > 0.5:    # steam bursts from the cooling pipes, servers burn
        k = (p19 - 0.5) * LINES[19]['dur']
        for x in (140, 210, 750, 820):
            particles(R, t, 30, x, (230, 235, 245), -220, (10, 26), int(120 * min(1, k)), (x - 60, 380, x + 60, 1080))
        R.alpha_composite(Image.new('RGBA', R.size, (255, 120, 40, int(50 * min(1, k) * (0.6 + 0.4 * math.sin(t * 12))))))
    slide = ease(t / 0.4)
    paste(f, L, -960 * (1 - slide), 0); paste(f, R, 960 + 960 * (1 - slide), 0)
    dd = ImageDraw.Draw(f); dd.rectangle([952, 0, 968, H], fill=(5, 5, 10, 255)); dd.line([(960, 0), (960, H)], fill=CYAN + (255,), width=3)
    return f, dict(zoom=1.0)


def sh_sky(t, s, T):
    d = s['dur']; im = img('sky')
    k = ease(t / d)
    f = bg_fit('sky', 1.0, cx=lerp(W / 2, im.width - W / 2, k))
    dr = ImageDraw.Draw(f)
    for i, tx in enumerate((500, 1500, 2400)):
        x = tx - lerp(W / 2, im.width - W / 2, k) + W / 2 - W / 2
        x = tx - (lerp(W / 2, im.width - W / 2, k) - W / 2)
        for r_ in range(3):
            ph = (t * 0.5 + r_ / 3 + i * 0.2) % 1
            rr = 20 + ph * 260
            dr.ellipse([x - rr, 430 - rr * 0.6, x + rr, 430 + rr * 0.6], outline=(255, 90, 80, int(160 * (1 - ph))), width=3)
    return f, dict(zoom=1.0)


def sh_rudra_glass(t, s, T):
    f, z = rudra_closeup(t, s, T, 'cell_bg', eyes='stern', k=0.55, blur=6, zoom0=1.0, zoom1=1.1)
    return f, dict(zoom=z)


def sh_shunya_glass(t, s, T):
    d = s['dur']
    f = darkened('cell_bg', 0.7, 0).copy()
    p23 = line_progress(23, T)
    eyes = 'narrow' if T < LINES[23]['t0'] else 'open'
    draw_shunya(f, T, W / 2, H + 380, 1.7, eyes=eyes, rest='grin', talk=('grin', 'smirk'))
    paste(f, img('cell_glass'), 0, 0, alpha=0.6)
    fx = {}
    if 0.36 < p23 < 0.62:      # "समय ग्यारह सेकंड पीछे गया" — rewind glitch + counter
        k = (p23 - 0.36) / 0.26
        n = max(0, 11 - int(k * 12))
        dd = ImageDraw.Draw(f)
        teko(dd, (W / 2, 160), f'-00:{n:02d}', 150, RED + (255,), stroke=5)
        fx['glitch'] = 1.0
    z = 1.0 + 0.3 * ease(t / d)
    return f, dict(zoom=z, cy=H / 2 - 60, **fx)


def sh_rudra_wide(t, s, T):
    f, _ = rudra_closeup(t, s, T, 'cell_bg', eyes='wide', k=0.45, blur=8)
    z = 1.0 + 0.35 * ease(t / s['dur'])     # crash zoom to the eyes
    return f, dict(zoom=z, cx=W / 2 + 230, cy=430)


def sh_rudra_end(t, s, T):
    f, z = rudra_closeup(t, s, T, 'cell_bg', eyes='angry', band='scanband_alert', grit=True, k=0.5, blur=6)
    return f, dict(zoom=z)


def sh_doors(t, s, T):
    d = s['dur']
    f = darkened('cell_bg', 0.8, 0).copy()
    eyes = 'open' if t < 0.9 else ('half' if t < 1.4 else 'closed')
    draw_shunya(f, T, W / 2, H + 40, 1.0, eyes=eyes, rest='smirk')
    paste(f, img('cell_glass'), 0, 0)
    k = ease((t - 0.3) / 1.45)
    paste(f, img('door_left'), -960 + 960 * k, 0); paste(f, img('door_right'), W - 960 * k, 0)
    dx, dy = shake(t, 16 * max(0, 1 - abs(t - 1.85) * 3) if t > 1.75 else 0)
    if t > 2.4: f.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * ease((t - 2.4) / 0.7)))))
    return f, dict(zoom=1.0, cx=W / 2 + dx, cy=H / 2 + dy)


def sh_black_vo(t, s, T):
    f = Image.new('RGBA', (W, H), (3, 3, 6, 255))
    # counting the bars: thin bars appear one by one
    d = ImageDraw.Draw(f)
    n = int(t / 0.8)
    for i in range(min(n, 9)):
        x = 560 + i * 100
        d.rectangle([x, 300, x + 14, 700], fill=(40, 48, 70, 255))
        d.line([(x + 2, 300), (x + 2, 700)], fill=CYAN + (90,), width=2)
    return f, dict(zoom=1.0 + 0.05 * t / s['dur'])


def sh_stamp(t, s, T):
    f = Image.new('RGBA', (W, H), (3, 3, 6, 255))
    if t > 0.5:
        k = ease((t - 0.5) / 0.12)
        st = img('stamp')
        sc = lerp(2.6, 1.0, k)
        st2 = st.resize((int(st.width * sc), int(st.height * sc)), Image.BILINEAR)
        paste(f, st2, W / 2 - st2.width / 2, H / 2 - 80 - st2.height / 2, alpha=k)
    if t > 2.0:
        a = ease((t - 2.0) / 0.6)
        neon_text(f, (W / 2, H - 230), 'अंधेरे का आर्काइव', 70, CYAN, kind='deva', alpha=a, glow=10)
        neon_text(f, (W / 2, H - 140), 'PART 2 SOON', 44, ORANGE, spacing=8, alpha=a, glow=6)
    if t > s['dur'] - 0.6:
        f.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * ease((t - s['dur'] + 0.6) / 0.6)))))
    dx, dy = shake(t, 20 * max(0, 1 - (t - 0.62) * 3) if t > 0.62 else 0)
    return f, dict(zoom=1.0, cx=W / 2 + dx, cy=H / 2 + dy)


RENDER = {name[3:]: fn for name, fn in globals().items() if name.startswith('sh_')}


# ------------------------------------------------------------------ post FX
_vig = None
_grain = None


def post(frame, t, glitch=0):
    global _vig, _grain
    if _vig is None:
        yy, xx = np.mgrid[0:H, 0:W]
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        _vig = (1 - 0.42 * np.clip(r - 0.45, 0, 1) ** 1.5)[..., None].astype(np.float32)
        g = np.random.default_rng(5)
        _grain = [np.kron(g.normal(0, 1, (H // 2, W // 2)), np.ones((2, 2)))[..., None].astype(np.float32) for _ in range(6)]
    a = np.asarray(frame.convert('RGB')).astype(np.float32)
    if glitch:
        k = int(18 * glitch)
        a[..., 0] = np.roll(a[..., 0], k, axis=1); a[..., 2] = np.roll(a[..., 2], -k, axis=1)
        r = random.Random(int(t * 24))
        for _ in range(7):
            y0 = r.randint(0, H - 60); h = r.randint(8, 60); s = r.randint(-90, 90)
            a[y0:y0 + h] = np.roll(a[y0:y0 + h], s, axis=1)
    a = a * _vig
    a += _grain[int(t * 12) % 6] * 4.0      # grain changes every 2nd frame (lighter file, same film feel)
    a[::3] *= 0.97      # faint scanlines
    return np.clip(a, 0, 255).astype(np.uint8)


def frame_at(T):
    for s in SHOT_LIST:
        if s['t0'] <= T < s['t0'] + s['dur']:
            break
    t = T - s['t0']
    f, cam = RENDER[s['name']](t, s, T)
    glitch = cam.pop('glitch', 0)
    f = camera(f.convert('RGBA'), **cam)
    if not isinstance(f, Image.Image): f = Image.fromarray(f)
    f = f.convert('RGBA')
    # scene fades (fade through black)
    fade = 1.0
    if s['name'] in SCENE_START or s['name'] == 'title': fade = min(fade, ease(t / 0.5))
    nxt = SHOT_LIST.index(s) + 1
    if nxt < len(SHOT_LIST) and SHOT_LIST[nxt]['name'] in SCENE_START: fade = min(fade, ease((s['dur'] - t) / 0.5))
    if s['name'] == 'gate': fade = min(fade, ease((s['dur'] - t) / 0.4))
    if fade < 1: f.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - fade)))))
    draw_subs(f, T)
    return post(f, T, glitch)


def encode(path, frames, audio=None):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
    if audio: cmd += ['-i', audio, '-c:a', 'aac', '-b:a', '192k', '-shortest']
    cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-tune', 'film', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in frames:
        p.stdin.write(frame_at(i / FPS).tobytes())
    p.stdin.close(); p.wait()


def worker(args):
    k, a, b, path = args
    encode(path, range(a, b))
    return path


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else os.path.join(HERE, 'andhere_ka_archive_part1.mp4')
    if '--preview' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--preview') + 1].split(',')]
        for x in ts:
            Image.fromarray(frame_at(x)).save(os.path.join(os.environ.get('PREVIEW_DIR', '/tmp'), f'pv_{x:07.2f}.png'))
        sys.exit()
    nw = int(sys.argv[sys.argv.index('--workers') + 1]) if '--workers' in sys.argv else os.cpu_count()
    total_frames = int(TOTAL * FPS)
    tmp = os.path.join(os.environ.get('PREVIEW_DIR', '/tmp'), 'segs'); os.makedirs(tmp, exist_ok=True)
    cuts = [round(total_frames * i / nw) for i in range(nw + 1)]
    jobs = [(i, cuts[i], cuts[i + 1], os.path.join(tmp, f'seg{i:02d}.mp4')) for i in range(nw)]
    from multiprocessing import Pool
    with Pool(nw) as pool:
        segs = pool.map(worker, jobs)
    lst = os.path.join(tmp, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', os.path.join(HERE, 'audio', 'mix.wav'),
                    '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                    '-shortest', '-movflags', '+faststart', out], check=True)
    print('done', out)
