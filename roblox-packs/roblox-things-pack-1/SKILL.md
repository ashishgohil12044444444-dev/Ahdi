---
name: roblox-things-pack-1
description: "Add-on for the roblox-style-animation skill: outdoor 3D models - houses, shops, skyscrapers, roads, cars, trees, nature, castle, graveyard, village, ships. Install it beside roblox-style-animation; that skill finds it by itself. Use its index to look up the name of an outdoor thing for a film, never on its own."
---

# Outdoor things for roblox-style-animation

This folder only holds files; the films are made by the skill `roblox-style-animation` (install that one too). Keep the folders side by side, or set `RBX_PACKS=<folder that holds the packs>`. `rbx packs .` of the main skill shows what is found.

`references/INDEX.md` lists every name, one folder per heading; it is long, so search it: `grep -io '[a-z0-9_-]*sofa[a-z0-9_-]*' references/INDEX.md`, or read one heading.

```js
import {prop} from '/kit/base.js'; const thing = await prop('folder/name', {height: 1.2});   // put(place, thing, x, 0, z, turn)
```
Folders: buildings k_cars k_castle k_graveyard k_houses k_nature k_oldtown k_roads k_shops nature park ships transport trees village

Credits: `kit/CREDITS.md` of the main skill.
