# 3D character

- `hero.glb`: textured, rigged model with separate arms, finger bones and a modelled face; clips `Idle`, `Walk`, `Hands` (open and close, arms out) and `Wave`
- `hero.blend`: the same in Blender
- `hero-viewer.html`: offline viewer, open in any browser
- `hero-3d.mp4`: 20 s, 1920x1080 showcase

Made from four drawn views. Order in `scripts/`: cut, lat, dec (Hunyuan3D-2mv shape), up (upscale), prep (clean views), tex3 (texture), arms (new arms, hands, sword, coat sides; reads the first half of rig.py), texfix (side hair, collar), head (new face and fringe), rig2 (skeleton and clips), then show2/vid2 (render) and viewer2.js (viewer source). They expect one working folder holding the model weights, helper files and drawings, which are not in the repo.

The shape came from Tencent Hunyuan3D-2, whose community licence has territory limits (EU, UK, South Korea). Check it before commercial use.
