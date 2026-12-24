// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "buzz", "bald", "beanie", "rainHat", "cap", "truckerCap", "topHat", "silkHat", "animeSpiky", "animeSwept", "animeLong", "animeShort", "hood"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional() }).strict(),
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
  z.object({ kind: z.literal("suit"), color: hex, shirt: hex, tie: hex }).strict(),
  z.object({ kind: z.literal("collarShirt"), color: hex, inner: hex }).strict(),
  z.object({ kind: z.literal("jacket"), color: hex, strip: hex, collar: hex }).strict(),
  /** a school uniform shirt: collar, striped tie, pocket badge, buttons, tucked in */
  z.object({ kind: z.literal("school"), color: hex, tie: hex, tie2: hex.optional(), badge: hex.optional() }).strict(),
  /** a hoodie: kangaroo pocket, drawstrings, a print on the chest */
  z.object({ kind: z.literal("hoodie"), color: hex, trim: hex, print: z.string().max(8).optional() }).strict(),
  /** a wrapped robe: crossed collar and edges in `trim`, a sash at the waist */
  z.object({ kind: z.literal("robe"), color: hex, trim: hex, sash: hex.optional() }).strict(),
  /** plate armour: a ridged chest plate, banded lames below, rivets, a round crest */
  z.object({ kind: z.literal("armor"), color: hex, trim: hex, crest: hex.optional() }).strict(),
  /** a work shirt under a bib apron with a front pocket and neck strap */
  z.object({ kind: z.literal("apron"), color: hex, apron: hex, strap: hex.optional() }).strict(),
  /** a baby's onesie with a round bib (a little duck on it) */
  z.object({ kind: z.literal("baby"), color: hex, bib: hex }).strict(),
  /** a zip-up jacket: centre zip, chest pocket, a darker yoke over the shoulders */
  z.object({ kind: z.literal("zip"), color: hex, yoke: hex, zip: hex.optional() }).strict(),
]);

export const characterDef = z.object({
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex, color2: hex.optional(), accent: hex.optional() }).strict(),
  /** colour of the face drawing (default near-black; use a light colour on a dark face) */
  ink: hex.optional(),
  /** spectacles (frame colour) */
  glasses: hex.optional(),
  /** a moustache (colour) */
  mustache: hex.optional(),
  /** a metal collar round the neck with a small tag plate in front (text on the plate) */
  collar: z.object({ color: hex, text: z.string().max(8).optional(), plate: hex.optional() }).strict().optional(),
  /** stubble on the jaw (colour) */
  stubble: hex.optional(),
  /** a theatre mask over the face: white with a painted grin; it can be torn in half in a shot */
  mask: z.object({ color: hex, paint: hex.optional() }).strict().optional(),
  /** head size relative to the body (a baby 1.5, a child 1.1) */
  headScale: z.number().min(0.6).max(2).optional(),
  /** ripped, dirty clothes */
  torn: z.boolean().optional(),
  /** sewn-on patches (a mended coat): on the chest, a shoulder, the left elbow and the right knee; color2 = a check, thread = stitching */
  patches: z.object({ color: hex, color2: hex.optional(), thread: hex.optional() }).strict().optional(),
  /** a hand-drawn outline around every part (the stone peg-people) */
  outline: hex.optional(),
  /** a carved stone peg-person: rounded sculpted body, round head with a carved face, moss (seed varies the moss) */
  stone: z.object({ moss: z.number().min(0).max(1).optional(), seed: z.number().optional() }).strict().optional(),
  /** iris colour of anime eyes */
  iris: hex.optional(),
  /** wings on the back: feathered or metal plates; span 1 = normal */
  wings: z.object({ kind: z.enum(["feather", "metal"]), color: hex, color2: hex.optional(), span: z.number().min(0.3).max(2).optional(), glow: z.number().min(0).max(2).optional() }).strict().optional(),
  /** a cloak hanging from the shoulders (colour), with a trim colour */
  cape: z.object({ color: hex, trim: hex.optional() }).strict().optional(),
  /** plate armour on the shoulders (colour) */
  pauldrons: hex.optional(),
  /** an empty scabbard at the left hip (colour) */
  scabbard: hex.optional(),
  /** 3D clothes: real geometry layered over the body (each part is optional; colours) */
  wear: z.object({
    /** fabric parts get soft rounded edges and a knit relief (default true) */
    soft: z.boolean().optional(),
    /** a hood lying on the back with a roll round the neck */
    hood: hex.optional(),
    /** hoodie drawstrings with metal tips */
    strings: hex.optional(),
    /** a kangaroo pocket on the belly */
    pocket: hex.optional(),
    /** a raised zip down the front with a pull tab */
    zip: hex.optional(),
    /** ribbed waistband at the bottom of the top */
    hem: hex.optional(),
    /** ribbed cuffs at the wrists */
    cuffs: hex.optional(),
    /** a stand-up jacket collar */
    collar: hex.optional(),
    /** a quilted puffer jacket: padded bands round the body and arms */
    puffer: hex.optional(),
    /** a belt with a buckle */
    belt: z.object({ color: hex, buckle: hex.optional() }).strict().optional(),
    /** rolled-up trouser cuffs above the shoes */
    rolled: hex.optional(),
    /** cargo pockets on the outside of the legs */
    cargo: hex.optional(),
    /** chunky sneakers: upper, sole, laces, a stripe */
    shoes: z.object({ color: hex, sole: hex.optional(), laces: hex.optional(), stripe: hex.optional() }).strict().optional(),
    /** a gaming headset with glowing ear cups and a mic */
    headset: z.object({ color: hex, glow: hex.optional() }).strict().optional(),
    /** a wristwatch on the left wrist */
    watch: hex.optional(),
    /** a small backpack */
    backpack: hex.optional(),
    /** a long wool overcoat worn open: back and front panels, notch lapels and a collar, buttons, flap pockets, a lining at
     *  the opening, sleeves with turned-back cuffs, a skirt that swings with the legs (length 1 = to the knee); belt: a trench belt */
    coat: z.object({ color: hex, lining: hex.optional(), buttons: hex.optional(), belt: z.boolean().optional(), length: z.number().min(0.3).max(1.3).optional() }).strict().optional(),
    /** a knitted scarf wrapped twice round the neck, two ends down the chest with stripes and a fringe */
    scarf: z.object({ color: hex, stripe: hex.optional() }).strict().optional(),
    /** a leather messenger bag on the back, its strap across the chest from the left shoulder */
    satchel: hex.optional(),
    /** a cardigan front: V neck over a collared shirt, a button placket, two patch pockets */
    cardigan: z.object({ shirt: hex, buttons: hex.optional() }).strict().optional(),
    /** plain over-ear headphones (no lights); neck: resting round the neck */
    headphones: z.object({ color: hex, neck: z.boolean().optional() }).strict().optional(),
    /** jeans stitching in this thread colour: curved front pockets, a coin pocket, side seams, back pockets */
    stitch: hex.optional(),
    /** first aid after a fall: a gauze wrap round the head, a crossed plaster on the cheek, a bandaged left forearm */
    bandage: z.object({ color: hex.optional(), head: z.boolean().optional(), cheek: z.boolean().optional(), arm: z.boolean().optional() }).strict().optional(),
    /** shampoo foam piled on the head (colour), with a few bubbles on the shoulders */
    foam: hex.optional(),
    /** a swim cap over the hair (colour) */
    swimCap: hex.optional(),
  }).strict().optional(),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional(),
      /** modelled shoes in the `shoes` colour (default a sneaker): style, sole, accent (panels, stripes), laces; "none" = the old painted band */
      shoe: z.object({ style: z.enum(["sneaker", "canvas", "boot", "worn", "dress", "flat", "none"]).optional(), sole: hex.optional(), accent: hex.optional(), laces: hex.optional() }).strict().optional() }).strict(),
  }).strict(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
