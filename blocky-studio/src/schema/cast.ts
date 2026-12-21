// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "buzz", "bald", "beanie", "rainHat", "cap", "truckerCap", "topHat", "animeSpiky", "animeSwept", "animeLong", "animeShort", "hood"] as const;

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
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional() }).strict(),
  }).strict(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
