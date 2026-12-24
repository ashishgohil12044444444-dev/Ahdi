# 3D character

- `hero.glb`: textured, rigged model (90k triangles, 4K texture) with `Idle` and `Walk` clips
- `hero.blend`: the same in Blender
- `hero-viewer.html`: offline viewer, open in any browser
- `hero-3d.mp4`: 15 s, 1920x1080 showcase

Made from four drawn views. Order in `scripts/`: cut, lat, dec (Hunyuan3D-2mv shape), up (upscale), prep (clean views), tex3 (texture), rig, then show/vid (render) and viewer.js (viewer source). They expect one working folder holding the model weights, helper files and drawings, which are not in the repo.

The shape came from Tencent Hunyuan3D-2, whose community licence has territory limits (EU, UK, South Korea). Check it before commercial use.
