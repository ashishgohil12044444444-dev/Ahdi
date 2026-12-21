"""Hand-set times for the words the aligner could not hear (the Star's processed voice, and the numbers at the end), read
off the narration's loudness. Run after scripts/align.py:  python3 projects/star/fix_words.py"""
import json, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "words.json")
d = json.load(open(p))
W = d["words"]
FIX = {  # (word, which occurrence of it from the end) -> (start, end)
    ("your", 1): (41.0, 41.2), ("login", 1): (41.2, 41.55), ("dies.", 1): (41.55, 42.1),
    ("And", 1): (52.72, 52.92), ("the", 1): (52.92, 53.02), ("timer", 1): (53.02, 53.3), ("hit", 1): (53.3, 53.62),
    ("zero", 2): (53.9, 54.18), ("point", 1): (54.18, 54.45), ("zero", 1): (54.45, 54.72), ("one.", 1): (54.72, 55.0),
}
# no word starts before its line does (the aligner pulls some first words into the pause before them)
lines = json.load(open(os.path.join(os.path.dirname(p), "audio", "lines.json")))
k = 0
for ln in lines:
    for j, _ in enumerate(ln["text"].split()):
        if W[k]["t"] < ln["t0"] + 0.02: W[k]["t"] = round(ln["t0"] + 0.02 + 0.12 * j, 2)
        k += 1
assert k == len(W), (k, len(W))
for i in range(1, len(W)):
    if W[i]["t"] < W[i - 1]["t"] + 0.08: W[i]["t"] = round(W[i - 1]["t"] + 0.08, 2)
for (w, k), (t, e) in FIX.items():
    idx = [i for i, x in enumerate(W) if x["w"] == w][-k]
    W[idx]["t"], W[idx]["end"] = t, e
assert all(W[i]["t"] <= W[i + 1]["t"] for i in range(len(W) - 1)), "words out of order"
json.dump(d, open(p, "w"), indent=1)
print("fixed", len(FIX), "words")
