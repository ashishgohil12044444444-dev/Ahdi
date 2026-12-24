// Set library: a set builds static scenery into a scene from a params object (defaults merged with per-shot overrides).
import type * as THREE from "three";
import plazaDefaults from "../../../params/plaza_defaults.json";
import { Registry } from "../core/registry";
import { buildTabletPlaza, type TabletPlazaParams } from "./tabletPlaza";
import aerialDefaults from "../../../params/aerial_defaults.json";
import { buildAerialKingdoms, type AerialParams } from "./aerialKingdoms";
import { buildTownStreet, FIRE_STREET, WATER_STREET, type TownStreetParams } from "./townStreet";
import { vfx, type Vfx } from "../vfx";
import { buildCourtyard, FIRE_COURTYARD, WATER_COURTYARD, type CourtyardParams } from "./courtyard";
import { buildVolcano, VOLCANO_DEFAULTS, type VolcanoParams } from "./volcano";
import { kitchenDressing } from "./pegDetail";
import { buildKitchen, KITCHEN_DEFAULTS, type KitchenParams } from "./kitchen";
import { buildNightField, NIGHT_FIELD_DEFAULTS, type NightFieldParams } from "./nightField";

/** a set may return effects it placed itself (e.g. flames on its fire bowls); the shot updates them every frame */
export type SetBuilder = (scene: THREE.Scene, params: Record<string, unknown>, seed: number) => void | Vfx[];
export const sets = new Registry<SetBuilder>("set");

sets.add("tabletPlaza", (scene, p) => buildTabletPlaza(scene, { ...(plazaDefaults as unknown as TabletPlazaParams), ...p }));
sets.add("nightField", (scene, p) => {
  const q = p as Partial<NightFieldParams>;
  buildNightField(scene, { ground: { ...NIGHT_FIELD_DEFAULTS.ground, ...q.ground }, houses: { ...NIGHT_FIELD_DEFAULTS.houses, ...q.houses }, canal: q.canal });
});
sets.add("aerialKingdoms", (scene, p) => buildAerialKingdoms(scene, { ...(aerialDefaults as unknown as AerialParams), ...p }));

const street = (base: TownStreetParams): SetBuilder => (scene, p, seed) => {
  const q = p as Partial<TownStreetParams> & { flames?: boolean };
  const params: TownStreetParams = {
    seed: q.seed ?? base.seed, ground: { ...base.ground, ...q.ground }, houses: { ...base.houses, ...q.houses },
    kerb: q.kerb === null ? null : base.kerb ? { ...base.kerb, ...q.kerb } : q.kerb ?? null,
    bowls: q.bowls === null ? null : base.bowls ? { ...base.bowls, ...q.bowls } : q.bowls ?? null,
  };
  const { bowlSpots } = buildTownStreet(scene, params);
  if (q.flames === false) return;
  return bowlSpots.map((pos, i) => {
    const f = vfx.get("flame")({ pos, size: 1.5 * (params.bowls?.scale ?? 1), light: i < 3 ? 9 : 0 }, seed + i * 17); // only the nearest bowls carry a light
    scene.add(f.object);
    return f;
  });
};
sets.add("fireStreet", street(FIRE_STREET));
sets.add("waterStreet", street(WATER_STREET));
sets.add("kitchen", (scene, p) => {
  const q = p as Partial<KitchenParams>;
  const k = { ...KITCHEN_DEFAULTS, ...q, window: { ...KITCHEN_DEFAULTS.window, ...q.window }, table: q.table === null ? null : { ...KITCHEN_DEFAULTS.table!, ...q.table } };
  buildKitchen(scene, k);
  if ((p as { homey?: boolean }).homey) kitchenDressing(scene, -k.depth / 2, -k.width / 2);
});
sets.add("fireCourtyard", (scene, p, seed) => buildCourtyard(scene, { ...FIRE_COURTYARD, ...(p as Partial<CourtyardParams>) }, seed));
sets.add("waterCourtyard", (scene, p, seed) => buildCourtyard(scene, { ...WATER_COURTYARD, ...(p as Partial<CourtyardParams>) }, seed));
sets.add("volcano", (scene, p, seed) => {
  const q = p as Partial<VolcanoParams>;
  return buildVolcano(scene, { ...VOLCANO_DEFAULTS, ...q, houses: q.houses === null ? null : { ...VOLCANO_DEFAULTS.houses!, ...q.houses } }, seed);
});

// ---- "Don't Grab The Pegs" sets
import { addFeast, BACKYARD_DEFAULTS, buildBackyard, buildOrchard, buildPegWall, buildQuarry, ORCHARD_DEFAULTS, PEG_WALL_DEFAULTS, QUARRY_DEFAULTS,
  type BackyardParams, type OrchardParams, type PegWallParams, type QuarryParams } from "./pegStory";
sets.add("pegWall", (scene, p) => buildPegWall(scene, { ...PEG_WALL_DEFAULTS, ...(p as Partial<PegWallParams>) }));
sets.add("backyard", (scene, p) => buildBackyard(scene, { ...BACKYARD_DEFAULTS, ...(p as Partial<BackyardParams>) }));
sets.add("orchard", (scene, p) => buildOrchard(scene, { ...ORCHARD_DEFAULTS, ...(p as Partial<OrchardParams>) }));
sets.add("quarry", (scene, p) => buildQuarry(scene, { ...QUARRY_DEFAULTS, ...(p as Partial<QuarryParams>) }));
/** the Castle: a gold-and-cream courtyard with a feast table of cakes */
export const CASTLE: CourtyardParams = { ...FIRE_COURTYARD, stone: "#e8d8b0", stoneDark: "#bca878", mortar: "#7a6440", floor: "#e8dcc0", floorDark: "#c4b48e",
  carpet: "#b01c1c", carpetTrim: "#e8b040", banner: "#d4a020", emblem: "#b01c1c", roof: "#2b4fa6", torches: false };
sets.add("castle", (scene, p, seed) => {
  const q = p as Partial<CourtyardParams> & { feast?: boolean; feastZ?: number };
  const fx = buildCourtyard(scene, { ...CASTLE, ...q }, seed);
  if (q.feast !== false) addFeast(scene, q.feastZ ?? -8);
  return fx;
});

// ---- "Rocky" sets
import { buildClassroom, buildCorridor, CLASSROOM_DEFAULTS, CORRIDOR_DEFAULTS, type ClassroomParams, type CorridorParams } from "./school";
sets.add("classroom", (scene, p) => buildClassroom(scene, { ...CLASSROOM_DEFAULTS, ...(p as Partial<ClassroomParams>) }));
sets.add("corridor", (scene, p) => buildCorridor(scene, { ...CORRIDOR_DEFAULTS, ...(p as Partial<CorridorParams>) }));
import { BEDROOM_DEFAULTS, buildBedroom, buildCanteen, buildGate, buildRooftop, buildWashroom, CANTEEN_DEFAULTS, GATE_DEFAULTS, ROOFTOP_DEFAULTS, WASHROOM_DEFAULTS,
  type BedroomParams, type CanteenParams, type GateParams, type RooftopParams, type WashroomParams } from "./rockySets";
sets.add("schoolGate", (scene, p) => buildGate(scene, { ...GATE_DEFAULTS, ...(p as Partial<GateParams>) }));
sets.add("collegeGate", (scene, p) => buildGate(scene, { ...GATE_DEFAULTS, college: true, name: "CITY COLLEGE", motto: "KNOWLEDGE  •  COURAGE  •  CHARACTER", bus: true, ...(p as Partial<GateParams>) }));
sets.add("bedroom", (scene, p) => buildBedroom(scene, { ...BEDROOM_DEFAULTS, ...(p as Partial<BedroomParams>) }));
sets.add("canteen", (scene, p) => buildCanteen(scene, { ...CANTEEN_DEFAULTS, ...(p as Partial<CanteenParams>) }));
sets.add("washroom", (scene, p) => buildWashroom(scene, { ...WASHROOM_DEFAULTS, ...(p as Partial<WashroomParams>) }));
sets.add("rooftop", (scene, p) => buildRooftop(scene, { ...ROOFTOP_DEFAULTS, ...(p as Partial<RooftopParams>) }));

// ---- "Aetheris" sets
import { ARENA_DEFAULTS, buildArena, buildSilt, buildSkyCity, SILT_DEFAULTS, SKY_CITY_DEFAULTS, type ArenaParams, type SiltParams, type SkyCityParams } from "./aetherisSets";
sets.add("skyCity", (scene, p) => buildSkyCity(scene, { ...SKY_CITY_DEFAULTS, ...(p as Partial<SkyCityParams>) }));
sets.add("spireArena", (scene, p) => buildArena(scene, { ...ARENA_DEFAULTS, ...(p as Partial<ArenaParams>) }));
sets.add("underSilt", (scene, p) => buildSilt(scene, { ...SILT_DEFAULTS, ...(p as Partial<SiltParams>) }));
import { ALLEY_DEFAULTS, buildAlley, buildArbiterHall, buildEdge, EDGE_DEFAULTS, HALL_DEFAULTS, type AlleyParams, type EdgeParams, type HallParams } from "./aetherisSets2";
sets.add("siltAlley", (scene, p) => buildAlley(scene, { ...ALLEY_DEFAULTS, ...(p as Partial<AlleyParams>) }));
sets.add("arbiterHall", (scene, p) => buildArbiterHall(scene, { ...HALL_DEFAULTS, ...(p as Partial<HallParams>) }));
sets.add("sectorEdge", (scene, p) => buildEdge(scene, { ...EDGE_DEFAULTS, ...(p as Partial<EdgeParams>) }));

// ---- "Triple Zero" sets
import { buildDiner, buildRankStreet, DINER_DEFAULTS, RANK_STREET_DEFAULTS, type DinerParams, type RankStreetParams } from "./heartbeatSets";
sets.add("rankStreet", (scene, p) => buildRankStreet(scene, { ...RANK_STREET_DEFAULTS, ...(p as Partial<RankStreetParams>) }));
sets.add("diner", (scene, p) => buildDiner(scene, { ...DINER_DEFAULTS, ...(p as Partial<DinerParams>) }));

// ---- "The Star" sets
import { buildGamerRoom, buildStarArena, GAMER_ROOM_DEFAULTS, STAR_ARENA_DEFAULTS, type GamerRoomParams, type StarArenaParams } from "./starSets";
sets.add("starArena", (scene, p) => buildStarArena(scene, { ...STAR_ARENA_DEFAULTS, ...(p as Partial<StarArenaParams>) }));
sets.add("gamerRoom", (scene, p) => buildGamerRoom(scene as THREE.Scene, { ...GAMER_ROOM_DEFAULTS, ...(p as Partial<GamerRoomParams>) }));

// ---- "Unseen" sets
import { buildStation, STATION_DEFAULTS, type StationParams, buildConcourse, CONCOURSE_DEFAULTS, type ConcourseParams, buildFootbridge, BRIDGE_DEFAULTS, type BridgeParams } from "./station";
sets.add("station", (scene, p) => buildStation(scene, { ...STATION_DEFAULTS, ...(p as Partial<StationParams>) }));
sets.add("concourse", (scene, p) => buildConcourse(scene, { ...CONCOURSE_DEFAULTS, ...(p as Partial<ConcourseParams>) }));
sets.add("footbridge", (scene, p) => buildFootbridge(scene, { ...BRIDGE_DEFAULTS, ...(p as Partial<BridgeParams>) }));
// ---- "Everybody Falls" sets
import {
  buildPhoneStreet, PHONE_STREET_DEFAULTS, type PhoneStreetParams, buildDiningRoom, DINING_DEFAULTS, type DiningParams, buildBathroom, BATHROOM_DEFAULTS, type BathroomParams,
  buildParkObby, PARK_OBBY_DEFAULTS, type ParkObbyParams, buildTownSquare, TOWN_SQUARE_DEFAULTS, type TownSquareParams,
} from "./fallsSets";
sets.add("phoneStreet", (scene, p) => buildPhoneStreet(scene, { ...PHONE_STREET_DEFAULTS, ...(p as Partial<PhoneStreetParams>) }));
sets.add("diningRoom", (scene, p) => buildDiningRoom(scene, { ...DINING_DEFAULTS, ...(p as Partial<DiningParams>) }));
sets.add("bathroom", (scene, p) => buildBathroom(scene, { ...BATHROOM_DEFAULTS, ...(p as Partial<BathroomParams>) }));
sets.add("parkObby", (scene, p) => buildParkObby(scene, { ...PARK_OBBY_DEFAULTS, ...(p as Partial<ParkObbyParams>) }));
sets.add("townSquare", (scene, p) => buildTownSquare(scene, { ...TOWN_SQUARE_DEFAULTS, ...(p as Partial<TownSquareParams>) }));
// ---- the grandma story's sets
import {
  buildHospital, HOSPITAL_DEFAULTS, type HospitalParams, buildGrannyHouse, HOUSE_DEFAULTS, type HouseParams, buildGrannyYard, YARD_DEFAULTS, type YardParams,
  buildCellar, CELLAR_DEFAULTS, type CellarParams,
} from "./grandmaSets";
sets.add("hospital", (scene, p) => buildHospital(scene, { ...HOSPITAL_DEFAULTS, ...(p as Partial<HospitalParams>) }));
sets.add("grannyHouse", (scene, p) => buildGrannyHouse(scene, { ...HOUSE_DEFAULTS, ...(p as Partial<HouseParams>) }));
sets.add("grannyYard", (scene, p) => buildGrannyYard(scene, { ...YARD_DEFAULTS, ...(p as Partial<YardParams>) }));
sets.add("cellar", (scene, p) => buildCellar(scene, { ...CELLAR_DEFAULTS, ...(p as Partial<CellarParams>) }));
import {
  buildVillage, VILLAGE_DEFAULTS, type VillageParams, buildParkingLot, LOT_DEFAULTS, type LotParams, buildSchoolGym, GYM_DEFAULTS, type GymParams,
  buildSchoolGrounds, GROUNDS_DEFAULTS, type GroundsParams, buildContestField, CONTEST_DEFAULTS, type ContestParams, buildSkiCourse, SKI_DEFAULTS, type SkiParams,
} from "./grandmaSets2";
sets.add("village", (scene, p) => buildVillage(scene, { ...VILLAGE_DEFAULTS, ...(p as Partial<VillageParams>) }));
sets.add("parkingLot", (scene, p) => buildParkingLot(scene, { ...LOT_DEFAULTS, ...(p as Partial<LotParams>) }));
sets.add("schoolGym", (scene, p) => buildSchoolGym(scene, { ...GYM_DEFAULTS, ...(p as Partial<GymParams>) }));
sets.add("schoolGrounds", (scene, p) => buildSchoolGrounds(scene, { ...GROUNDS_DEFAULTS, ...(p as Partial<GroundsParams>) }));
sets.add("contestField", (scene, p) => buildContestField(scene, { ...CONTEST_DEFAULTS, ...(p as Partial<ContestParams>) }));
sets.add("skiCourse", (scene, p) => buildSkiCourse(scene, { ...SKI_DEFAULTS, ...(p as Partial<SkiParams>) }));
// ---- "Trust Nobody" (the one-million game)
import { buildMillionHall, MILLION_DEFAULTS, type MillionParams } from "./millionSets";
sets.add("millionHall", (scene, p) => buildMillionHall(scene as THREE.Scene, { ...MILLION_DEFAULTS, ...(p as Partial<MillionParams>) }));
// ---- "I Chose the Poorest One" (Choosing Day, the toymaker's cottage, the toy room)
import { buildChoosingDay, buildToyCottage, buildToyHome, CHOOSING_DAY_DEFAULTS, TOY_COTTAGE_DEFAULTS, TOY_HOME_DEFAULTS, type ChoosingDayParams, type ToyCottageParams, type ToyHomeParams } from "./parentsSets";
sets.add("choosingDay", (scene, p) => buildChoosingDay(scene as THREE.Scene, { ...CHOOSING_DAY_DEFAULTS, ...(p as Partial<ChoosingDayParams>) }));
sets.add("toyCottage", (scene, p) => buildToyCottage(scene as THREE.Scene, { ...TOY_COTTAGE_DEFAULTS, ...(p as Partial<ToyCottageParams>) }));
sets.add("toyHome", (scene, p) => buildToyHome(scene as THREE.Scene, { ...TOY_HOME_DEFAULTS, ...(p as Partial<ToyHomeParams>) }));
