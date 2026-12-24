"""No word starts before its line does (the aligner pulls some first words into the pause before them).
Run after scripts/align.py:  python3 projects/grandma/fix_words.py"""
import json, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "words.json")
d = json.load(open(p))
W = d["words"]
lines = json.load(open(os.path.join(os.path.dirname(p), "audio", "lines.json")))
k = 0
for ln in lines:
    for j, _ in enumerate([t for t in ln["text"].split() if any(c.isalnum() for c in t)]):
        if W[k]["t"] < ln["t0"] + 0.05: W[k]["t"] = round(ln["t0"] + 0.05 + 0.12 * j, 2)
        k += 1
assert k == len(W), (k, len(W))
for i in range(1, len(W)):
    if W[i]["t"] < W[i - 1]["t"] + 0.08: W[i]["t"] = round(W[i - 1]["t"] + 0.08, 2)
for w in W:
    if w.get("end", 0) < w["t"] + 0.06: w["end"] = round(w["t"] + 0.12, 2)
assert all(W[i]["t"] <= W[i + 1]["t"] for i in range(len(W) - 1)), "words out of order"
json.dump(d, open(p, "w"), indent=1)
print("words fixed; speech_end", d.get("speech_end"))
