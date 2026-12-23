"""Model sheet (1920x1080) + Rudra rig-layer sheet, as HTML rendered by render_dir.js."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda f: 'file://' + os.path.join(HERE, 'png', f)
style = """<style>
body{margin:0} .s{width:1920px;height:1080px;position:relative;overflow:hidden;font-family:NotoDeva,sans-serif;
background:radial-gradient(ellipse at 50% 40%,#1f2a4a 0%,#0b0e1a 60%,#05060b 100%);color:#e8f6ff}
.s:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
h1{position:absolute;top:26px;left:0;right:0;text-align:center;margin:0;font-size:64px;font-weight:900;letter-spacing:2px;
color:#fff;text-shadow:0 0 18px #46E3FF,0 0 2px #000}
.sub{position:absolute;top:118px;left:0;right:0;text-align:center;font-family:Teko;font-size:30px;letter-spacing:8px;color:#FF8A2A}
.c{position:absolute;bottom:0;text-align:center} .c img{display:block;margin:0 auto}
.n{font-size:34px;font-weight:900;margin-top:-6px;text-shadow:0 0 10px currentColor}
.t{font-family:Teko;font-size:26px;letter-spacing:3px;color:#9aa6c4}
.lab{position:absolute;font-family:Teko;font-size:24px;color:#9aa6c4;letter-spacing:2px;text-align:center}
</style>"""
model = f"""<svg width="1920" height="1080" style="display:none"></svg>
<div class="s"><h1>अंधेरे का आर्काइव</h1><div class="sub">CHARACTER MODEL SHEET · PART 1</div>
<div class="c" style="left:40px;bottom:60px"><img src="{P('rudra_full_alpha.png')}" height="800"><div class="n" style="color:#46E3FF">आयरन रुद्र</div><div class="t">WARDEN · BLACK-ROCK TRENCH</div></div>
<div class="c" style="left:520px;bottom:250px"><img src="{P('shunya_5_grin_alpha.png')}" height="560"><div class="n" style="color:#9FF3FF">शून्य</div><div class="t">CELL #00</div></div>
<div class="c" style="left:1010px;bottom:60px"><img src="{P('mirror_man_alpha.png')}" height="800"><div class="n" style="color:#9FF3FF">मिरर-मैन</div><div class="t">PRISONER #09</div></div>
<div class="c" style="left:1440px;bottom:60px"><img src="{P('signal_girl_alpha.png')}" height="800"><div class="n" style="color:#FF4B2B">सिग्नल-गर्ल</div><div class="t">PRISONER #17 · AGE 22</div></div>
</div>"""
layers = ['coat_back', 'legs', 'body', 'coat_front', 'arm_hang', 'arm_scan', 'scanband', 'head', 'hair']
cells = ''.join(f'<div class="lab" style="left:{30 + i*208}px;top:170px;width:200px"><img src="{P("rudra_layer_"+l+".png")}" height="355"><br>{l}</div>'
                for i, l in enumerate(layers))
var = (['eyes_stern', 'eyes_angry', 'eyes_wide', 'eyes_blink', 'jaw_closed', 'jaw_talk', 'jaw_grit'])
crops = ''.join(f'<div class="lab" style="left:{40 + i*262}px;top:640px;width:250px;height:260px;overflow:hidden">'
                f'<img src="{P("rudra_layer_"+v+".png")}" style="width:1080px;margin-left:-415px;margin-top:-{230 if "eyes" in v else 380}px"><div style="position:absolute;bottom:0;width:100%">{v}</div></div>'
                for i, v in enumerate(var))
rig = f"""<svg width="1920" height="1080" style="display:none"></svg>
<div class="s"><h1 style="font-size:52px">आयरन रुद्र — रिग लेयर्स</h1><div class="sub">SEPARATE PNG LAYERS · SAME 1080×1920 CANVAS · STACK IN THIS ORDER →</div>
{cells}<div class="sub" style="top:585px;color:#46E3FF">EYE + JAW SWAPS (LIP-SYNC / EXPRESSION)</div>{crops}
<div class="lab" style="left:0;right:0;top:985px;color:#FF8A2A">SCAN-BAND STATES: scanband (cyan) · scanband_ok (green beep) · scanband_alert (red)</div></div>"""
for name, body in (('model_sheet', model), ('rudra_rig_sheet', rig)):
    open(os.path.join(HERE, 'sheets', name + '.html'), 'w').write(style + body)
print('sheets html ok')
