"""Writes cast.json for "Everybody Falls in This World!": the narrator (no phone), the phone people, their bandaged selves.
usage: python3 projects/falls/make_cast.py"""
import copy, json, os
here = os.path.dirname(os.path.abspath(__file__))
def shoes(c, sole="#e6e1d6", laces="#ffffff", stripe=None): return {"color": c, "sole": sole, "laces": laces, "stripe": stripe or c}
C = {
  # the narrator: teal hoodie that says OFFLINE, rolled jeans, white sneakers with an orange stripe, a watch (no phone)
  "veer": {"skin": "#c98f66", "hair": {"style": "animeSwept", "color": "#2a1e16", "accent": "#4a3a2a"}, "iris": "#4a3020", "headScale": 1.06,
           "outfit": {"torso": {"kind": "hoodie", "color": "#2f8f86", "trim": "#236e67", "print": "OFFLINE"}, "sleeves": {"color": "#2f8f86", "length": 1}, "legs": {"color": "#3d5f92", "length": 1, "shoes": "#f4f4f4"}},
           "wear": {"hood": "#2f8f86", "strings": "#eeeeee", "pocket": "#2a8078", "hem": "#236e67", "cuffs": "#236e67", "rolled": "#5577aa", "shoes": shoes("#f4f4f4", stripe="#f2742a"), "watch": "#2a2a30", "stitch": "#c8a070"}},
  # the office walker who drops into the pit
  "walker": {"skin": "#e2b896", "hair": {"style": "sidePart", "color": "#3a2418"}, "glasses": "#202024", "iris": "#3a2a20",
             "outfit": {"torso": {"kind": "suit", "color": "#5a6270", "shirt": "#e8ecf0", "tie": "#2a6ac8"}, "sleeves": {"color": "#5a6270", "length": 1}, "legs": {"color": "#5a6270", "length": 1, "shoes": "#3a2418"}},
             "wear": {"satchel": "#6a4a32", "belt": {"color": "#2a1e16", "buckle": "#c8b078"}, "shoes": shoes("#3a2418", "#1e1612", "#3a2418")}},
  # the jogger who runs into the lamppost
  "jogger": {"skin": "#8a5a3a", "hair": {"style": "buzz", "color": "#141010"}, "iris": "#2a1a10",
             "outfit": {"torso": {"kind": "varsity", "color": "#e84a3a", "strip": "#ffffff"}, "sleeves": {"color": "#e84a3a", "length": 0.3}, "legs": {"color": "#1e1e22", "length": 0.45, "shoes": "#f2742a"}},
             "wear": {"headphones": {"color": "#f2f2f2"}, "shoes": shoes("#f2742a", "#ffffff", "#ffffff", "#1e1e22"), "watch": "#1e1e22", "hem": "#c83a2a"}},
  # the teenager eating with a phone, and the parents at the same table (also on phones)
  "eater": {"skin": "#f0d2b4", "hair": {"style": "animeShort", "color": "#7a3a22"}, "iris": "#4a6a3a", "headScale": 1.04,
            "outfit": {"torso": {"kind": "hoodie", "color": "#7a4ac8", "trim": "#5a3a9a"}, "sleeves": {"color": "#7a4ac8", "length": 1}, "legs": {"color": "#2a3a5a", "length": 1, "shoes": "#f2f2f2"}},
            "wear": {"hood": "#7a4ac8", "strings": "#eeeeee", "pocket": "#6e42b8", "hem": "#5a3a9a", "cuffs": "#5a3a9a", "headphones": {"color": "#e8e8e4", "neck": True}, "shoes": shoes("#f2f2f2", stripe="#7a4ac8")}},
  "mom": {"skin": "#d7a07c", "hair": {"style": "bob", "color": "#2a1a14"}, "iris": "#4a3020",
          "outfit": {"torso": {"kind": "collarShirt", "color": "#e87a6a", "inner": "#f4f0e8"}, "sleeves": {"color": "#e87a6a", "length": 1}, "legs": {"color": "#4a5a7a", "length": 1, "shoes": "#6a3a2a"}},
          "wear": {"belt": {"color": "#6a3a2a", "buckle": "#d8b860"}, "watch": "#d8b860", "shoes": shoes("#6a3a2a", "#2a1a14", "#6a3a2a")}},
  "dad": {"skin": "#c98f66", "hair": {"style": "sidePart", "color": "#1a1412"}, "mustache": "#2a1e16", "iris": "#3a2a20",
          "outfit": {"torso": {"kind": "plaid", "color": "#3a6a9a", "color2": "#e8e4dc"}, "sleeves": {"color": "#3a6a9a", "length": 1}, "legs": {"color": "#5a5046", "length": 1, "shoes": "#2a1e18"}},
          "wear": {"belt": {"color": "#2a1e16", "buckle": "#c8b078"}, "watch": "#2a2a30", "shoes": shoes("#2a1e18", "#141210", "#2a1e18")}},
  # in the shower: a striped swimsuit, a yellow swim cap, shampoo foam
  "bather": {"skin": "#e8c6a2", "hair": {"style": "buzz", "color": "#3a2418"}, "iris": "#3a4a6a",
             "outfit": {"torso": {"kind": "stripes", "color": "#2a6ad8", "color2": "#f4f4f4", "bands": 6}, "sleeves": {"color": "#2a6ad8", "length": 0.15}, "legs": {"color": "#2a6ad8", "length": 0.3, "shoes": "#e8c6a2"}},
             "wear": {"swimCap": "#f2c230", "foam": "#ffffff"}},
  # the two obby players
  "kidA": {"skin": "#d7a07c", "hair": {"style": "cap", "color": "#e84a3a", "color2": "#c8302a"}, "iris": "#4a3020", "headScale": 1.08,
           "outfit": {"torso": {"kind": "zip", "color": "#3ab86a", "yoke": "#2a8a4a", "zip": "#f4f4f4"}, "sleeves": {"color": "#3ab86a", "length": 1}, "legs": {"color": "#2a3a5a", "length": 1, "shoes": "#f4f4f4"}},
           "wear": {"zip": "#f4f4f4", "hem": "#2a8a4a", "cuffs": "#2a8a4a", "collar": "#2a8a4a", "shoes": shoes("#f4f4f4", stripe="#e84a3a")}},
  "kidB": {"skin": "#8a5a3a", "hair": {"style": "ponytail", "color": "#141010"}, "iris": "#2a1a10", "headScale": 1.08,
           "outfit": {"torso": {"kind": "stripes", "color": "#f28a3a", "color2": "#ffffff", "bands": 5}, "sleeves": {"color": "#f28a3a", "length": 0.4}, "legs": {"color": "#4a4aa8", "length": 0.75, "shoes": "#e84a8a"}},
           "wear": {"shoes": shoes("#e84a8a", "#ffffff", "#ffffff", "#ffffff"), "backpack": "#2a6ad8"}},
  # the girl who checks a map, then puts the phone away
  "mapGirl": {"skin": "#e8c6a2", "hair": {"style": "long", "color": "#5a3420"}, "iris": "#4a6a3a",
              "outfit": {"torso": {"kind": "jacket", "color": "#c8a03a", "strip": "#ffffff", "collar": "#a8802a"}, "sleeves": {"color": "#c8a03a", "length": 1}, "legs": {"color": "#3d5f92", "length": 1, "shoes": "#f4f4f4"}},
              "wear": {"backpack": "#b8482a", "rolled": "#5577aa", "shoes": shoes("#f4f4f4", stripe="#b8482a"), "stitch": "#c8a070"}},
}
# their bandaged selves, back on their feet in the square
for k, extra in [("walker", {"head": True, "cheek": True}), ("jogger", {"head": True, "arm": True}), ("eater", {"cheek": True, "head": False}),
                 ("kidA", {"cheek": True, "head": False, "arm": True}), ("kidB", {"head": True}), ("dad", {"cheek": True, "head": False})]:
    b = copy.deepcopy(C[k]); b.setdefault("wear", {})["bandage"] = extra; C[k + "B"] = b
bath = copy.deepcopy(C["bather"]); bath["outfit"] = {"torso": {"kind": "plain", "color": "#e8e4dc"}, "sleeves": {"color": "#e8e4dc", "length": 0.35}, "legs": {"color": "#6a5a4a", "length": 1, "shoes": "#2a2a2e"}}
bath["wear"] = {"bandage": {"head": True, "cheek": True}, "shoes": shoes("#2a2a2e", "#f2f2f2", "#f2f2f2")}; C["batherB"] = bath
json.dump(C, open(os.path.join(here, "cast.json"), "w"), indent=1)
print(len(C), "characters")
