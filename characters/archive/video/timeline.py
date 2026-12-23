"""Shot list for Part 1. Each shot: (name, [line numbers], pre-pad s, post-pad s, fixed duration if no lines).
Times are computed from the real voice-line durations, so picture, sound and subtitles stay in sync."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
META = {m['n']: m for m in json.load(open(os.path.join(HERE, 'audio', 'lines.json')))}
GAP = 0.45   # pause between two lines inside one shot

SHOTS = [
    ('descent',     [1, 2],   1.8, 0.4, None),
    ('gate',        [],       0,   0,   3.2),
    ('title',       [],       0,   0,   3.6),
    ('corridor',    [3, 4],   0.8, 0.6, None),
    ('cell',        [5, 6],   0.6, 0.4, None),
    ('rudra_cell',  [7],      0.2, 0.6, None),
    ('panels',      [8],      0.9, 0.7, None),
    ('rudra_zurich', [9],     0.3, 0.3, None),
    ('shunya_cu',   [10],     0.2, 0.5, None),
    ('alley',       [11],     0.5, 0.2, None),
    ('gun',         [12],     0.3, 0.7, None),
    ('alley_fight', [13],     0.2, 0.9, None),
    ('mask',        [14],     0.7, 1.2, None),
    ('signal',      [15],     0.9, 0.4, None),
    ('map',         [16],     0.2, 0.4, None),
    ('port',        [17],     0.3, 0.8, None),
    ('split',       [18, 19], 0.4, 0.8, None),
    ('sky',         [20],     0.6, 1.2, None),
    ('rudra_glass', [21],     0.9, 0.3, None),
    ('shunya_glass', [22, 23], 0.3, 0.4, None),
    ('rudra_wide',  [],       0,   0,   2.4),
    ('rudra_end',   [24],     0.3, 0.6, None),
    ('doors',       [],       0,   0,   3.2),
    ('black_vo',    [25],     0.9, 1.0, None),
    ('stamp',       [],       0,   0,   5.0),
]
SCENE_START = {'descent', 'panels', 'signal', 'rudra_glass'}   # fade through black before these


def build():
    shots, lines, t = [], {}, 0.0
    for name, ls, pre, post, fixed in SHOTS:
        start = t
        if ls:
            tt = start + pre
            for i, n in enumerate(ls):
                lines[n] = dict(META[n], t0=round(tt, 3), shot=name)
                tt += META[n]['dur'] + (GAP if i < len(ls) - 1 else 0)
            dur = tt + post - start
        else:
            dur = fixed
        shots.append(dict(name=name, t0=round(start, 3), dur=round(dur, 3), lines=ls))
        t = start + dur
    return shots, lines, t


SHOT_LIST, LINES, TOTAL = build()

if __name__ == '__main__':
    for s in SHOT_LIST:
        print(f"{s['t0']:7.2f} {s['dur']:5.2f}  {s['name']}")
    print('total', round(TOTAL, 2))
