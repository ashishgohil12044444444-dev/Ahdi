"""VS poster (1920x1080) from the two transparent fighters, with white sticker outlines."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fighters')
W, H = 1920, 1080
bg = Image.new('RGB', (W, H))
dr = ImageDraw.Draw(bg)
dr.polygon([(0, 0), (1060, 0), (860, H), (0, H)], fill='#FF8A2B')        # kid side: orange
dr.polygon([(1060, 0), (W, 0), (W, H), (860, H)], fill='#3AA0F0')        # blocky side: blue
for i in range(0, W, 60):                                                 # speed streaks
    dr.line([(i, 0), (i - 300, H)], fill=(255, 255, 255), width=3)
bg = Image.blend(bg, Image.new('RGB', (W, H), '#FFFFFF'), 0.06)
dr = ImageDraw.Draw(bg)
dr.line([(1060, 0), (860, H)], fill='#FFFFFF', width=26)
dr.line([(1060, 0), (860, H)], fill='#111116', width=10)

def sticker(path, h, flip=False):
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getbbox())
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    pad = 30
    base = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2))
    base.paste(im, (pad, pad), im)
    a = base.split()[3]
    white = a.filter(ImageFilter.MaxFilter(21))
    dark = white.filter(ImageFilter.MaxFilter(9))
    out = Image.new('RGBA', base.size)
    out.paste(Image.new('RGBA', base.size, '#111116'), (0, 0), dark)
    out.paste(Image.new('RGBA', base.size, '#FFFFFF'), (0, 0), white)
    out.paste(base, (0, 0), base)
    return out

k = sticker(os.path.join(d, 'A_goggle_kid_alpha.png'), 980)
b = sticker(os.path.join(d, 'B_blocky_alpha.png'), 960)
bg.paste(k, (60, H - k.height + 40), k)
bg.paste(b, (W - b.width - 40, H - b.height + 40), b)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 260)
txt = 'VS'
tw = dr.textlength(txt, font=font)
x, y = (W - tw) / 2 - 20, 380
for r in range(22, 0, -2):
    ImageDraw.Draw(bg).text((x, y), txt, font=font, fill='#111116', stroke_width=r, stroke_fill='#111116')
ImageDraw.Draw(bg).text((x, y), txt, font=font, fill='#FFD23A', stroke_width=10, stroke_fill='#FFFFFF')
bg.save(os.path.join(d, 'VS_poster.png'))
print('poster ok')
