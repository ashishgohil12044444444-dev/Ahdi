// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "bald", "beanie", "rainHat", "cap", "truckerCap", "topHat"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional() }).strict(),
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
  z.object({ kind: z.literal("suit"), color: hex, shirt: hex, tie: hex }).strict(),
  z.object({ kind: z.literal("collarShirt"), color: hex, inner: hex }).strict(),
  z.object({ kind: z.literal("jacket"), color: hex, strip: hex, collar: hex }).strict(),
]);

export const characterDef = z.object({
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex, color2: hex.optional(), accent: hex.optional() }).strict(),
  /** colour of the face drawing (default near-black; use a light colour on a dark face) */
  ink: hex.optional(),
  /** a hand-drawn outline around every part (the stone peg-people) */
  outline: hex.optional(),
  /** a carved stone peg-person: rounded sculpted body, round head with a carved face, moss (seed varies the moss) */
  stone: z.object({ moss: z.number().min(0).max(1).optional(), seed: z.number().optional() }).strict().optional(),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional() }).strict(),
  }).strict(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
