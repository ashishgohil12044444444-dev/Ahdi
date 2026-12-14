import sys, glob, os
from PIL import Image
files = sorted(f for f in glob.glob('png/*.png') if not f.endswith('_alpha.png'))
cols = 5; W, H = 432, 768
sheet = Image.new('RGB', (cols * W, ((len(files) + cols - 1) // cols) * H), '#00FF00')
for i, f in enumerate(files):
    sheet.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), ((i % cols) * W, (i // cols) * H))
sheet.save(sys.argv[1] if len(sys.argv) > 1 else 'character_sheet.png')
