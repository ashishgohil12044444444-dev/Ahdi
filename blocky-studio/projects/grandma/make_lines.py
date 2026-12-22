"""Splits source.txt (the whole grandma script, word for word) into voice lines for Chatterbox: numbers spelled out the way
they are said, the dialogue dashes turned into pauses, sentences (and long ones at ';' or ': ') grouped into lines of up to ~120 characters; a paragraph break is a
longer pause (P marks it). Writes voice_lines.txt.
usage: python3 projects/grandma/make_lines.py"""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
SAY = [("aren't even 8 minutes", "aren't even eight minutes"), ("At 1 year old", "At one year old"), ("5th birthday", "fifth birthday"),
       ("By age 6", "By age six"), ("At 7,", "At seven,"), ("At 8,", "At eight,"), ("3 km", "three kilometers"), ("30 minutes", "thirty minutes"),
       ("then 20, then 10", "then twenty, then ten"), ("you're 9", "you're nine"), ("At 10,", "At ten,"), ("30 drying", "thirty drying"),
       ("all 12", "all twelve"), ("€1", "one euro"), ("you're 13", "you're thirteen"), ("At 15,", "At fifteen,"), ("In PE,", "In P.E.,"),
       ("20 laps", "twenty laps"), ("2-ton", "two-ton"), ("250 kg", "two hundred and fifty kilos"), ("500 kg", "five hundred kilos"),
       ("1,000 kg", "a thousand kilos"), ("wake up at 7", "wake up at seven"), ("7 a.m.", "seven a.m."), ("takes 5 minutes", "takes five minutes"),
       ("drag 15 men", "drag fifteen men"), ("200 kg", "two hundred kilo"), ("30 people", "thirty people"), ("all 30", "all thirty"),
       ("at 17", "at seventeen"), ("3 meters", "three meters"), ("Matis", "Mattis"), ("crepe", "crêpe")]
src = open(os.path.join(here, "source.txt"), encoding="utf-8").read().strip().split("\n")
out, k = [], 0
for pi, para in enumerate(src):
    t = para.strip()
    for a, b in SAY: t = t.replace(a, b)
    t = t.replace("…", "...").replace(" — ", "... ").replace("—", ", ").replace("(", ", ").replace(")", ",").replace(",,", ",").replace(", ,", ",")
    t = re.sub(r"\s+,", ",", t); t = re.sub(r",\s*([.!?])", r"\1", t)
    sents = []
    for s0 in re.findall(r'[^.!?…]+(?:\.\.\.|[.!?])+["”]?\s*|[^.!?]+$', t):
        s0 = s0.strip()
        while len(s0) > 120:                     # a long sentence: break at the last ';' or ': ' or ', ' before ~110 characters
            cut = max(s0.rfind("; ", 0, 110), s0.rfind(": ", 0, 110))
            if cut < 30: cut = s0.rfind(", ", 0, 110)
            if cut < 30: break
            sents.append(s0[:cut + 1]); s0 = s0[cut + 2:].strip()
        sents.append(s0)
    cur = ""
    for s in sents:
        s = s.strip()
        if not s: continue
        if cur and len(cur) + 1 + len(s) > 120:
            out.append((cur, False)); cur = s
        else:
            cur = (cur + " " + s).strip()
    if cur: out.append((cur, True))
with open(os.path.join(here, "voice_lines.txt"), "w", encoding="utf-8") as f:
    f.write("# Grandma narration: one warm second-person narrator. id|speaker|exaggeration|cfg|text  (P after a paragraph's last line)\n")
    for i, (line, end) in enumerate(out):
        ex = 0.62 if '"' in line or "!" in line else 0.55
        f.write(f"G{i + 1:03d}|{'NARR_P' if end else 'NARR'}|{ex}|0.4|{line}\n")
print(len(out), "lines; longest", max(len(l) for l, _ in out), "chars")
