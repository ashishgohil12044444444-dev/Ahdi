"""Writes cast.json for the grandma story. The look follows the user's reference: classic blocky bodies, plain solid clothes,
one big signature thing per person (Jeanne's white bun, round glasses and gold watch; the strawberry-red of "you"; the giant's
size and moustache; the mail carrier's cap and bag), classic hand-drawn faces (not anime) that are pushed hard in every shot.
usage: python3 projects/grandma/make_cast.py"""
import copy, json, os
here = os.path.dirname(os.path.abspath(__file__))
def shoes(c, sole="#e6e1d6", laces=None, stripe=None): return {"color": c, "sole": sole, "laces": laces or c, "stripe": stripe or c}
def P(skin, hair, torso, sleeves, legs, shoe, wear=None, **kw):
    d = {"skin": skin, "hair": hair, "outfit": {"torso": torso, "sleeves": sleeves, "legs": legs}, "wear": wear or {}}
    d["outfit"]["legs"]["shoes"] = shoe["color"]; d["wear"]["shoes"] = shoe; d.update(kw); return d
RED, RED2 = "#d8342e", "#a82420"
C = {
  # Grandma Jeanne: white bun, round glasses, lilac dress, rose cardigan, a gold watch (she times everything), felt slippers
  "jeanne": P("#f0d2b8", {"style": "bun", "color": "#f2f0ec"}, {"kind": "plain", "color": "#d86a8a"}, {"color": "#d86a8a", "length": 1},
              {"color": "#6a4a8a", "length": 1}, shoes("#8a3a4a", "#5a2a30"), {"cardigan": {"shirt": "#ece0f4", "buttons": "#f4e8d8"}, "watch": "#d8b048"},
              glasses="#5a3a2a", headScale=1.0),
  # you: the same strawberry red at every age, messy brown hair
  "youBaby": P("#f4d4b6", {"style": "tufts", "color": "#6a4228"}, {"kind": "baby", "color": "#f4e05a", "bib": "#ffffff"}, {"color": "#f4e05a", "length": 0.35},
               {"color": "#f4e05a", "length": 1}, shoes("#ffffff", "#ffffff"), headScale=1.55),
  "youKid": P("#f4d4b6", {"style": "spikyTop", "color": "#6a4228"}, {"kind": "plain", "color": RED}, {"color": RED, "length": 0.3},
              {"color": "#3d5f92", "length": 0.45}, shoes(RED, "#ffffff", "#ffffff", "#ffffff"), {"hem": RED2}, headScale=1.2),
  "youTeen": P("#f4d4b6", {"style": "spikyTop", "color": "#6a4228"}, {"kind": "hoodie", "color": RED, "trim": RED2}, {"color": RED, "length": 1},
               {"color": "#3d5f92", "length": 1}, shoes("#f4f4f4", stripe=RED), {"hood": RED, "strings": "#ffffff", "pocket": RED2, "hem": RED2, "cuffs": RED2}, headScale=1.05),
  "youSport": P("#f4d4b6", {"style": "spikyTop", "color": "#6a4228"}, {"kind": "varsity", "color": RED, "strip": "#ffffff"}, {"color": RED, "length": 0.3},
                {"color": "#1e1e22", "length": 0.45}, shoes("#f4f4f4", stripe=RED), {"hem": RED2}, headScale=1.05),
  # the family
  "mom": P("#e2b896", {"style": "ponytail", "color": "#5a3420"}, {"kind": "collarShirt", "color": "#3aa88a", "inner": "#f4f0e8"}, {"color": "#3aa88a", "length": 1},
           {"color": "#3d4a6a", "length": 1}, shoes("#6a3a2a", "#2a1a14"), {"watch": "#d8b860"}),
  "dad": P("#e2b896", {"style": "sidePart", "color": "#3a2418"}, {"kind": "plaid", "color": "#3a6a9a", "color2": "#e8e4dc"}, {"color": "#3a6a9a", "length": 1},
           {"color": "#5a5046", "length": 1}, shoes("#2a1e18", "#141210"), {"belt": {"color": "#2a1e16", "buckle": "#c8b078"}}, mustache="#3a2418"),
  "aunt": P("#c98f66", {"style": "curly", "color": "#2a1a14"}, {"kind": "plain", "color": "#f2a03a"}, {"color": "#f2a03a", "length": 0.4},
            {"color": "#5a3a2a", "length": 1}, shoes("#5a3a2a")),
  "uncle": P("#c98f66", {"style": "sidePart", "color": "#1a1412"}, {"kind": "stripes", "color": "#2a4a8a", "color2": "#f4f4f4", "bands": 5}, {"color": "#2a4a8a", "length": 0.3},
             {"color": "#c8b88a", "length": 0.5}, shoes("#2a2a2e")),
  "cousinA": P("#e2b896", {"style": "cap", "color": "#2a8a4a", "color2": "#1e6a3a"}, {"kind": "plain", "color": "#f4f4f4"}, {"color": "#f4f4f4", "length": 0.3},
               {"color": "#2a3a5a", "length": 0.45}, shoes("#2a8a4a", "#ffffff"), headScale=1.2),
  "cousinB": P("#8a5a3a", {"style": "ponytail", "color": "#141010"}, {"kind": "plain", "color": "#e84a8a"}, {"color": "#e84a8a", "length": 0.3},
               {"color": "#4a4aa8", "length": 0.75}, shoes("#ffffff"), headScale=1.2),
  # the well giant: huge, black vest, a big black moustache
  "giant": P("#d7a07c", {"style": "buzz", "color": "#141010"}, {"kind": "plain", "color": "#1e1e22"}, {"color": "#d7a07c", "length": 0.0},
             {"color": "#6a6a70", "length": 1}, shoes("#f4f4f4", "#2a2a2e"), {"watch": "#2a2a30"}, mustache="#141010", headScale=0.92),
  # the mail carrier: yellow jacket with a blue band, navy cap, a big leather bag
  "postman": P("#e2b896", {"style": "truckerCap", "color": "#1e2e5a", "color2": "#f2c230"}, {"kind": "jacket", "color": "#f2c230", "strip": "#2a4a9a", "collar": "#2a4a9a"},
               {"color": "#f2c230", "length": 1}, {"color": "#1e2e5a", "length": 1}, shoes("#2a1e18"), {"satchel": "#7a4a2a"}, mustache="#5a3a24"),
  # Matis: the best friend who films everything
  "matis": P("#f0d2b4", {"style": "curly", "color": "#2a1a14"}, {"kind": "zip", "color": "#3ab86a", "yoke": "#2a8a4a", "zip": "#f4f4f4"}, {"color": "#3ab86a", "length": 1},
             {"color": "#2a2a3a", "length": 1}, shoes("#f4f4f4", stripe="#2a8a4a"), {"zip": "#f4f4f4", "cuffs": "#2a8a4a", "hem": "#2a8a4a"}, glasses="#1e1e22", headScale=1.05),
  "coach": P("#c98f66", {"style": "truckerCap", "color": "#c8302a", "color2": "#ffffff"}, {"kind": "zip", "color": "#1e2e5a", "yoke": "#c8302a", "zip": "#ffffff"},
             {"color": "#1e2e5a", "length": 1}, {"color": "#1e2e5a", "length": 1}, shoes("#f4f4f4"), {"zip": "#ffffff"}, mustache="#2a1e16"),
  # the other two pro athletes
  "sprinter": P("#8a5a3a", {"style": "buzz", "color": "#141010"}, {"kind": "varsity", "color": "#2a6ad8", "strip": "#f2c230"}, {"color": "#2a6ad8", "length": 0.0},
                {"color": "#2a6ad8", "length": 0.4}, shoes("#f2c230", "#ffffff"), {"headphones": {"color": "#f2c230", "neck": True}}),
  "lifter": P("#e2b896", {"style": "bald", "color": "#e2b896"}, {"kind": "plain", "color": "#c83a3a"}, {"color": "#e2b896", "length": 0.0},
              {"color": "#2a2a2e", "length": 0.45}, shoes("#2a2a2e"), {"belt": {"color": "#2a1e16", "buckle": "#c8c8c8"}}, mustache="#8a5a2a"),
  # the race and the rescue
  "rescuer": P("#c98f66", {"style": "beanie", "color": "#1e2e5a"}, {"kind": "zip", "color": "#f27a1a", "yoke": "#1e2e5a", "zip": "#f4f4f4"}, {"color": "#f27a1a", "length": 1},
               {"color": "#1e2e5a", "length": 1}, shoes("#2a1e18", "#141210"), {"zip": "#f4f4f4", "cuffs": "#1e2e5a", "satchel": "#2a2a2e"}, stubble="#3a2a20"),
  "referee": P("#c98f66", {"style": "truckerCap", "color": "#1e1e22", "color2": "#f4f4f4"}, {"kind": "stripes", "color": "#1e1e22", "color2": "#f4f4f4", "bands": 7},
               {"color": "#1e1e22", "length": 0.3}, {"color": "#1e1e22", "length": 1}, shoes("#1e1e22")),
  # grandpa, back from vacation: a straw hat, a loud shirt, a white moustache
  "grandpa": P("#e8c0a0", {"style": "rainHat", "color": "#e8c870"}, {"kind": "plaid", "color": "#f28a3a", "color2": "#f4e8a0"}, {"color": "#f28a3a", "length": 0.3},
               {"color": "#e8e0c8", "length": 0.5}, shoes("#8a5a3a"), {"watch": "#d8b048"}, mustache="#f2f0ec", glasses="#2a2a2a"),
}
# Jeanne in her kitchen apron, in her bathrobe, and with her purse at the race
a = copy.deepcopy(C["jeanne"]); a["outfit"]["torso"] = {"kind": "apron", "color": "#d86a8a", "apron": "#f4f0e8"}; a["wear"].pop("cardigan"); C["jeanneApron"] = a
r = copy.deepcopy(C["jeanne"]); r["outfit"] = {"torso": {"kind": "robe", "color": "#7ab8d8", "trim": "#5a98b8", "sash": "#5a98b8"}, "sleeves": {"color": "#7ab8d8", "length": 1},
               "legs": {"color": "#7ab8d8", "length": 1, "shoes": "#f4a0c0"}}; r["wear"] = {"watch": "#d8b048", "shoes": shoes("#f4a0c0", "#f4a0c0")}; C["jeanneRobe"] = r
p = copy.deepcopy(C["jeanne"]); p["wear"]["satchel"] = "#8a2a3a"; C["jeannePurse"] = p
json.dump(C, open(os.path.join(here, "cast.json"), "w"), indent=1)
print(len(C), "characters")
