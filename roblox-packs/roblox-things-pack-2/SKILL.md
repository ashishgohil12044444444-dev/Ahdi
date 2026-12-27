---
name: roblox-things-pack-2
description: "Add-on for the roblox-style-animation skill: indoor and adventure 3D models - furniture, kitchen, food, space, pirates, dungeon, survival, animals, winter. Install it beside roblox-style-animation; that skill finds it by itself. Use its index to look up the name of an indoor thing for a film, never on its own."
---

# Indoor and adventure things for roblox-style-animation

This folder only holds files; the films are made by the skill `roblox-style-animation` (install that one too). Keep the folders side by side, or set `RBX_PACKS=<folder that holds the packs>`. `rbx packs .` of the main skill shows what is found.

`references/INDEX.md` lists every name, one folder per heading; it is long, so search it: `grep -io '[a-z0-9_-]*sofa[a-z0-9_-]*' references/INDEX.md`, or read one heading.

```js
import {prop} from '/kit/base.js'; const thing = await prop('folder/name', {height: 1.2});   // put(place, thing, x, 0, z, turn)
```
Folders: animals animals2 dungeon dungeon2 farm food2 furniture2 interior k_fantasy k_food k_furniture k_pirate k_space k_survival kitchen r_dungeon r_vehicles scifi space2 survival2 unchecked_houses unchecked_map winter

Credits: `kit/CREDITS.md` of the main skill.
