// Data contract for a video's shots (shots.json). An agent authors this file; it never edits engine code.
// Frames inside a shot are local (0 = the shot's first frame). Camera keys may start before 0 so that a whip-in is
// already moving on the first frame.
import { z } from "zod";
import { castFile } from "./cast";

const v3 = z.tuple([z.number(), z.number(), z.number()]);
const camKey = z.object({ f: z.number(), pos: v3, target: v3, ease: z.string().optional() }).strict();
const shake = z.object({
  f0: z.number(), f1: z.number(), ampDeg: z.tuple([z.number(), z.number()]),
  mode: z.enum(["alt", "random"]).optional(), decay: z.number().optional(), bursts: z.number().optional(),
}).strict();

export const actorSpec = z.object({
  /** key in the cast file */
  character: z.string(),
  pos: z.tuple([z.number(), z.number()]), // x, z on the ground
  yaw: z.number().optional(), // degrees; 0 faces +Z
  /** clips layered in start order: a later clip overrides the channels it animates */
  clips: z.array(z.object({ clip: z.string(), at: z.number() }).strict()).optional(),
  /** face decal swaps: the expression shown from local frame f on */
  faces: z.array(z.object({ f: z.number(), v: z.string() }).strict()).optional(),
  /** travel across the ground: positions at local frames (linear in between). Walk and run clips step in time with the distance covered */
  path: z.array(z.object({ f: z.number(), pos: z.tuple([z.number(), z.number()]) }).strict()).optional(),
  /** local frame ranges in which this character is speaking: the mouth moves */
  talk: z.array(z.tuple([z.number(), z.number()])).optional(),
  /** where the eyes look, as an offset of the pupils (x: + = to the viewer's right, y: + = down; about -0.05..0.05) */
  look: z.tuple([z.number(), z.number()]).optional(),
  /** false = never blink (default: blinks every 2.5 to 4 seconds) */
  blink: z.boolean().optional(),
  contactShadow: z.number().min(0).max(1).optional(),
  /** item carried in the right hand */
  prop: z.enum(["spear", "cane", "pickaxe", "basket", "rockChunk", "tray", "phone", "coffee", "lantern", "paperBall", "rapier", "broadsword", "erebus", "hilt", "crate", "staff", "spoon", "spoonHalf", "controlRod", "rebootKey", "pacifier", "ladle", "dodgeball", "gamepad", "umbrella", "briefcase", "thumb", "teaspoon", "soap", "bunny", "crepe", "plateStack", "egg", "jamJar", "coffeePot", "mug", "broom", "gasCyl", "gasCylUp", "bucket", "bucketUp", "baguette", "breadBag", "parcel", "tray8", "laundry", "stopwatch", "walkie", "clipboard", "oldPhoto", "notebook", "specs", "can", "earbud", "cartStack", "aquarium", "toyHorse", "shoePair"]).optional(),
  /** item in the left hand */
  propL: z.enum(["phone", "coffee", "paperBall", "tray", "rapier", "broadsword", "erebus", "hilt", "staff", "spoon", "spoonHalf", "controlRod", "rebootKey", "pacifier", "ladle", "dodgeball", "gamepad", "umbrella", "briefcase", "thumb", "teaspoon", "soap", "bunny", "crepe", "plateStack", "egg", "jamJar", "coffeePot", "mug", "broom", "gasCyl", "gasCylUp", "bucket", "bucketUp", "baguette", "breadBag", "parcel", "tray8", "laundry", "stopwatch", "walkie", "clipboard", "oldPhoto", "notebook", "specs", "can", "earbud", "cartStack", "aquarium", "toyHorse", "shoePair"]).optional(),
  /** turn the hand items (degrees [x, y, z] about the fist). Blades point along the arm's forward (+Z when the arm hangs) */
  propRot: z.tuple([z.number(), z.number(), z.number()]).optional(),
  propRotL: z.tuple([z.number(), z.number(), z.number()]).optional(),
  /** keys for the right-hand prop's length along its blade (1 whole, 0 gone) */
  propLen: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** wings: how far open at local frames (0 = folded on the back, 1 = spread, up to 1.4 = raised high), and the beat strength (1 = idle) */
  wingOpen: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  flap: z.number().optional(),
  /** a school bag on the back (its colour) */
  backpack: z.string().optional(),
  /** size of the whole body (1 = normal); a number or [x, y, z] */
  scale: z.union([z.number(), z.tuple([z.number(), z.number(), z.number()])]).optional(),
  /** see-through: opacity keyed on local frames (a ghost, a reflection, something fading in) */
  fade: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** dissolving into fog: 0 = whole, 1 = gone. The silhouette's edges go first and grey to ash; between keys the edge crawls
   *  (a small value makes the outline flicker) */
  erase: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** the face drawing glows (light ink on a dark face reads as glowing eyes) */
  glow: z.number().optional(),
  /** lift off the ground (studs) */
  y: z.number().optional(),
  /** free movement in 3D: positions [x, y, z] at local frames (linear in between); overrides pos, path and y */
  air: z.array(z.object({ f: z.number(), pos: v3 }).strict()).optional(),
  /** whole-body rotation keys in degrees [pitch, roll] about a pivot `pivotY` studs up (default 2.6 = the middle) */
  rot: z.array(z.object({ f: z.number(), v: z.tuple([z.number(), z.number()]) }).strict()).optional(),
  pivotY: z.number().optional(),
  /** ride on another actor of the shot (its index): parented to that actor's tilt, so both turn as one rigid body. offset is from the
   *  other actor's feet in its own frame; yaw is relative to it. While attached, pos/air/yaw of this actor are ignored (rot still applies). */
  attach: z.object({ to: z.number().int(), offset: z.tuple([z.number(), z.number(), z.number()]), yaw: z.number().optional() }).strict().optional(),
  /** stone growing over the body: height in studs covered, at local frames (linear) */
  stone: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** false = legs hidden (a peg: the legs are inside the stone) */
  legs: z.boolean().optional(),
  /** local frame range in which the actor is shown (default: always) */
  show: z.tuple([z.number(), z.number()]).optional(),
  propColor: z.string().optional(),
  /** the collar of a character who wears one: shown (1) or ripped off (0) at local frames (step) */
  collar: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** the theatre mask: 0 whole, 1 torn in half, 2 off, at local frames (step) */
  mask: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(),
  /** the glowing rank floating over the head. keys: text and style from local frame f on ("|" splits two lines);
   *  flicker/glitch 0..1; flip: frames at which it turns over like a card (the text changes half-way, at the key's own frame);
   *  pop: frame it pops in; fade: opacity keys; size in studs (default 0.85); lift above the head (default 0.35) */
  tag: z.object({
    keys: z.array(z.object({ f: z.number(), text: z.string(), style: z.string().optional() }).strict()).min(1),
    flicker: z.number().optional(), glitch: z.number().optional(), flip: z.array(z.number()).optional(), pop: z.number().optional(),
    fade: z.array(z.object({ f: z.number(), v: z.number() }).strict()).optional(), size: z.number().optional(), lift: z.number().optional(),
  }).strict().optional(),
}).strict();

export const shotSpec = z.object({
  id: z.string(),
  frames: z.number().int().positive(),
  set: z.string(),
  setParams: z.record(z.unknown()).optional(),
  look: z.string(),
  actors: z.array(actorSpec),
  camera: z.object({ fov: z.number().min(10).max(100).optional(), keys: z.array(camKey).min(1), shake: z.array(shake).optional(), roll: z.number().optional() }).strict(),
  /** where the sun's shadow box sits and how wide it is (studs). Default: around the first actor, 14 studs */
  shadow: z.object({ focus: v3, extent: z.number().positive() }).strict().optional(),
  /** effects: { type: "embers" | "flame" | "fireballs" | "rain" | "steam" | "water", ...parameters } */
  vfx: z.array(z.object({ type: z.string() }).passthrough()).optional(),
  crowds: z.array(z.object({
    palette: z.enum(["fire", "water", "school", "college", "aether", "silt", "city", "commute"]), count: z.number().int().min(1).max(2000), area: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
    facing: z.number().optional(), cheer: z.number().min(0).max(1).optional(), spears: z.number().min(0).max(1).optional(), seed: z.number().optional(),
    mood: z.string().optional(), walk: z.number().min(0).max(1).optional(), walkDir: z.number().optional(), bothWays: z.boolean().optional(), speed: z.number().optional(), run: z.boolean().optional(),
    grid: z.tuple([z.number().int(), z.number().int()]).optional(), sit: z.number().optional(), y: z.number().optional(),
    wings: z.number().min(0).max(1).optional(), wingColors: z.array(z.string()).optional(),
    /** floating rank tags over the members' heads; stealAt/stealTo: torn out and pulled to a point; returnAt: they fly home */
    tags: z.object({ fraction: z.number().optional(), size: z.number().optional(), stealAt: z.number().optional(), stealTo: v3.optional(), returnAt: z.number().optional(), style: z.string().optional(), dead: z.boolean().optional() }).strict().optional(),
    ring: z.object({ c: z.tuple([z.number(), z.number()]), r0: z.number(), r1: z.number(), a0: z.number(), a1: z.number(), tier: z.tuple([z.number(), z.number()]).optional(), seat: z.number().optional(), skip: z.array(z.number()).optional() }).strict().optional(),
    /** fraction holding phones (heads bowed); phonesOffAt: frame the phones go away and heads look round; bandages: fraction wearing gauze */
    phones: z.number().min(0).max(1).optional(), phonesOffAt: z.number().optional(), bandages: z.number().min(0).max(1).optional(),
  }).strict()).optional(),
  /** per-shot overrides of the look preset (merged per top-level key: sky, fog, lights, post) */
  lookOverrides: z.record(z.unknown()).optional(),
  /** "auto" (default) blurs frames where the camera turns or travels fast; "off"; or explicit local frame ranges */
  motionBlur: z.union([z.literal("auto"), z.literal("off"), z.array(z.tuple([z.number(), z.number()]))]).optional(),
  /** local frame shown on the shot's first frame (default 0). Storyboards use it to show one chosen frame per shot */
  startAt: z.number().optional(),
}).strict();

export const shotsFile = z.object({ fps: z.literal(30), width: z.number().int(), height: z.number().int(), shots: z.array(shotSpec).min(1),
  /** the characters of this video (same format as cast.json); optional */
  cast: castFile.optional(),
  /** frames rendered and averaged for a motion-blurred frame (default 5); fewer renders faster */
  blurSamples: z.number().int().min(1).max(8).optional() }).strict();
export type ShotSpec = z.infer<typeof shotSpec>;
export type ShotsFile = z.infer<typeof shotsFile>;
