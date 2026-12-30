import { addSkerriesBeaches } from './skerries-beaches';
import { extendAviationCoast, addAviationIsland } from './aviation-island-layout';
import type { AviationIslandPropKind } from './aviation-island-art';
import { addMillBranch } from './mill-branch';
import { addReefBranch } from './reef-branch';
import { placeLandmark } from './east-landmarks';
import { clearAuthoredDoorApproaches } from './door-clearance';
import { districtGeometry } from './raid-districts';
import { finalEastRealm } from './east-realms';
import { polishRoadContours } from './road-contours';
import { addCacheRoute } from './trail-caches';
import { buildBedroom } from './bedroom-map';
import { dressWetlands } from './hatchery-wetlands';
import { dressHatcheryRoseGarden } from './hatchery-rose-garden';
import { edgeMeadow, meadowPaths, type WheatPlant } from './meadow-fields';
import { furnishHaunt } from './playland-haunt';
import { makeSeascape, type Seascape } from './seascape';
import { CONTAINER_DEFS, ENEMIES, MAP_H, MAP_W, type EnemyType } from './data';
import type { RescueSpot } from './rescue';
import type { VehicleSpot } from './vehicles';
import { AMERICAN_TRUCK_SCALE, americanTruck } from './truck-scenery';

export const F_MOVE = 1;
export const F_BULLET = 2;
export const F_SIGHT = 4;
export const F_VEHICLE_BANK = 8;

export interface Solid {
  id: number;
  t: 0 | 1; // 0 rect, 1 circle
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  f: number;
  kind: string;
  v: number;
  stamp: number;
  dead: boolean;
  hp: number;
}

export type FloorType = 'wood' | 'tile' | 'concrete';
interface DoorPassage { x: number; y: number; hw: number; hh: number; width: number; horizontal: boolean }
export type HallTheme = 'air' | 'radar' | 'frost' | 'guard' | 'royal';
type RoofStyle = 'flat' | 'sawtooth' | 'rounded';
export interface Floor { x: number; y: number; w: number; h: number; type: FloorType; name: string; roofed: boolean; doors?: DoorPassage[]; wallInset?: number; theme?: HallTheme; roofStyle?: RoofStyle; pyramid?: boolean }
export const ROAD_EDGE_WIDTH = 69;
export const ROYAL_PLAZA_BORDER_WIDTH = 13;
export interface Decor { x: number; y: number; t: number; s: number; c: number; rot: number }
export interface Tree { x: number; y: number; r: number; v: number; solid: boolean; kind?: 'mushroom' | 'cedar' | 'broadleaf' | 'palm' | 'cactus' }
export interface ContainerSpot { type: string; x: number; y: number; fixedItem?: string }
export interface ExtractDef { id: string; name: string; x: number; y: number; r: number }
export interface SpawnDef { x: number; y: number; chick: [number, number] }
export interface EnemySpot { type: EnemyType; x: number; y: number; n: number; fixed?: boolean }
interface GauntletUnit { type: EnemyType; x: number; y: number }
interface GauntletStage {
  name: string;
  bosses: readonly EnemyType[];
  direction: string;
  entrance: { x: number; y: number };
  bossArena?: Floor;
  guards: readonly GauntletUnit[];
  reinforcements: Partial<Record<EnemyType, readonly GauntletUnit[]>>;
}
/** Ground pads use a top-left world origin, like floors and rectangular solids. */
export interface Pad { type: string; x: number; y: number; w: number; h: number }
export const FIELD_INSET = 14;
export function fieldRows(pad: Pad): number[] {
  const count = Math.floor((pad.h - FIELD_INSET * 2) / 26) + 1;
  return Array.from({ length: count }, (_, row) => pad.y + pad.h / 2 + (row - (count - 1) / 2) * 26);
}
export interface Zone { name: string; x: number; y: number; w: number; h: number }

/** 俯视角场景道具：由程序化 Canvas 绘制，车头/船头默认朝上，rot 为顺时针旋转弧度。 */
export interface SceneryProp {
  kind: AviationIslandPropKind | 'delivery_truck' | 'pickup_truck' | 'dump_truck' | 'container_truck'
      | 'rowboat' | 'fishing_boat' | 'speedboat' | 'flatbed'
      | 'barrels' | 'bollard' | 'crane'
      | 'water_bucket' | 'trash_bin' | 'mailbox' | 'bench_park' | 'wood_bridge'
      | 'fountain' | 'duck_king_statue' | 'billboard' | 'vending_machine'
      | 'bed' | 'table_map_cup' | 'table_field_kit' | 'wood_chair'
      | 'bedside_cabinet' | 'potted_flower' | 'egg_nest' | 'ice_beacon'
      | 'wood_table' | 'wood_bench' | 'bar_stool' | 'metal_workbench'
      | 'stone_steps' | 'wood_steps' | 'duck_throne' | 'nest_cluster'
      | 'berry_bush' | 'thorn_bush' | 'palace_topiary' | 'crate_stack' | 'hay_bale'
      | 'ice_block' | 'ice_crystal' | 'fighter_jet' | 'lava_pool' | 'lava_fissure' | 'basalt_spires' | 'steam_vent'
      | 'rope_coil' | 'buoy' | 'pipe_run' | 'cargo_net' | 'ingot_stack' | 'spore_pod' | 'cattail'
      | 'well' | 'bus_stop' | 'signpost' | 'laundry_line' | 'royal_lantern' | 'rune_pillar' | 'stone_lion'
      | 'royal_flagpole' | 'royal_flowerbed' | 'palace_fountain' | 'greek_column' | 'triumphal_arch'
      | 'castle_steps' | 'wall_rubble'
      | 'king_vault_gate' | 'checkpoint_gate' | 'water_barrier' | 'striped_barricade'
      | 'freight_boxcar' | 'freight_flatcar'
      | 'hangar' | 'fighter_jet_parked' | 'furnace_vent' | 'frost_pylon' | 'snow_drift'
      | 'stone_bridge' | 'radar_station' | 'missile_rack' | 'sandbag_wall' | 'fuel_tank'
      | 'antenna_mast' | 'street_lamp' | 'transport_plane' | 'parked_jeep' | 'outpost_tank'
      | 'outpost_aav' | 'outpost_btr' | 'range_howitzer' | 'range_antiair'
      | 'range_t90' | 'range_leopard2' | 'range_challenger2' | 'range_type99' | 'range_k2'
      | 'drive_f150' | 'drive_silverado' | 'drive_crown_vic' | 'drive_charger'
      | 'drive_buttonline' | 'drive_thimble_post' | 'drive_bramble_beetle'
      // 金砂绿洲（沙漠）：毛绒仙人掌、毛毡金字塔、狮身人面像、绿洲帐篷、棕榈
      | 'cactus_plush' | 'sand_dune_plush' | 'pyramid_plush' | 'sphinx_plush' | 'oasis_tent' | 'palm_plush'
      // 绒云乐园（游乐场）：巨型毛绒玩具、棉花糖摊与糖果摊
      | 'plush_toy_bear' | 'plush_toy_fish' | 'cotton_candy' | 'candy_stand' | 'plush_ferris' | 'plush_carousel' | 'toy_train_shelf' | 'toy_train_plush' | 'desert_market' | 'obelisk_plush' | 'silo' | 'coop' | 'apiary' | 'trellis' | 'farmCart' | 'cropBed' | 'spool_tower' | 'spool_bloom' | 'park_flowerbed' | 'park_garden_tree' | 'park_garden_shrub' | 'park_pendulum' | 'park_flying_swing' | 'park_sky_tower' | 'park_pirate_ship' | 'park_wishing_pool' | 'park_teacup' | 'park_ribbon_tree' | 'park_popcorn' | 'park_macaron' | 'park_bell' | 'park_snack_stall' | 'park_toy_stall' | 'park_icecream_cart' | 'park_welcome_sign' | 'harbor_freighter' | 'harbor_beacon' | 'harbor_gantry' | 'plant_stack' | 'plant_console' | 'pyramid_portal'
      // 载具试验场：毛绒靶标、轮胎堆
      | 'plush_target' | 'tire_stack_plush'
      // 鸭鸭岛：毛绒风车（农场地标）、稻草鸭（田块守望者）
      | 'windmill_plush' | 'scarecrow_duck'
      | 'mill_branch_works' | 'mill_branch_belt' | 'mill_branch_wheel' | 'mill_branch_shutter' | 'mill_branch_sign' | 'mill_branch_rice' | 'mill_branch_rows' | 'mill_branch_culvert'
      | 'skerries_stripe_lounger' | 'skerries_gingham_lounger' | 'skerries_sunshade' | 'skerries_picnic'
      | 'reef_seastack' | 'reef_strata' | 'reef_shingle'
      | 'reef_wreck' | 'reef_survey_lamp' | 'reef_log_box' | 'reef_rope_marker' | 'reef_tide_pool'
      // 盐雾货港：毛绒锚（泊位地标）、码头灯串（挂在两根杆子之间的彩灯，不挡路）
      | 'plush_anchor' | 'dock_light_string'
  // 赤炉工厂：毛绒坩埚（炉前广场地标）、齿轮组（立式咬合齿轮）
  | 'plush_crucible' | 'gear_cluster' | 'factory_conveyor' | 'factory_press' | 'factory_switchboard'
  // 霜锋哨站：毛绒雪人（元帅雪丘地标）、冰雕鸭（铁壁擂台地标）
  | 'plush_snowman' | 'ice_duck' | 'frost_watchtower' | 'frost_bunker' | 'gunship_helicopter'
  // 冰火空军基地：毛绒塔台（跑道中心地标）、熔岩毛绒火盆（熔岩焦土地标）
  | 'plush_tower' | 'plush_brazier' | 'large_radar_dish'
  | 'plush_giant_egg' | 'plush_mushroom_house' | 'hatchery_rose_garden' | 'hatchery_fuel_pumps' | 'hatchery_fuel_shop'
  // 金砂绿洲：毛绒骆驼（南缘补给线地标）、陶罐堆（补给站 / 集市货堆）
  | 'plush_camel' | 'pot_stack'
  // 绒云乐园：充气城堡（乐园广场主角）、气球拱门（广场南北入口的门户，不挡路）
  | 'plush_bouncy_castle' | 'balloon_arch' | 'park_ghost_portal' | 'park_roller_coaster'
  // 鸭王王宫：金鸭喷泉（旗庭正中的主角）、皇家马车（旗庭西南角停靠）
  | 'golden_duck_fountain' | 'royal_carriage'
  | 'bedroom_bed' | 'bedroom_desk' | 'bedroom_chair' | 'bedroom_castle' | 'bedroom_toybox'
  | 'bedroom_cup' | 'bedroom_snacks' | 'bedroom_stocking' | 'bedroom_sweater' | 'bedroom_christmas_pants' | 'bedroom_santa_hat' | 'bedroom_candy_cane' | 'bedroom_crumbs'
  | 'bedroom_gift' | 'bedroom_open_gift' | 'bedroom_window' | 'bedroom_nightlight'
  | 'bedroom_xmas_tree' | 'bedroom_toy_train' | 'bedroom_rocking_horse' | 'bedroom_bunny';
  x: number;
  y: number;
  rot: number;
  scale: number;
  len?: number;
  width?: number;
  /** Optional body paint for modular assets such as rail cars. */
  paint?: string;
  sweepRate?: number;
  railLoop?: { straight: number; radius: number };
  /** Use the island's American rig art and its matching static footprint. */
  americanRig?: true;
  /** Explicit opt-out for scenery that must never become cover. */
  solid?: false;
}

export interface GameMap {
  seascape?: Seascape;
  w: number;
  h: number;
  solids: Solid[];
  props: SceneryProp[];
  /**
   * Audit only: props that `withAssetCollisions()` silently moved or dropped.
   * Read by `scripts/probe-map-layout.mjs`; gameplay never looks at it.
   */
  wheatPlants?: readonly WheatPlant[];
  propMoves?: { kind: string; from: [number, number]; to: [number, number] | null; why: string; at?: string; near?: string }[];
  floors: Floor[];
  decor: Decor[];
  trees: Tree[];
  water: { x: number; y: number; r: number; w?: number; h?: number }[];
  roads: number[][];
  roadWidths?: number[];
  doorPaving?: DoorPaving[];
  pads: Pad[];
  containers: ContainerSpot[];
  extractions: ExtractDef[];
  spawns: SpawnDef[];
  enemySpots: EnemySpot[];
  reinforce: { x: number; y: number }[];
  zones: Zone[];
  tracks: number[];
  raidTime?: number;
  vehicleSpots?: readonly VehicleSpot[];
  gauntlet?: readonly GauntletStage[];
  rescue?: RescueSpot;
}

export type RaidMapId = 'skerries' | 'spool' | 'island' | 'harbor' | 'foundry' | 'hatchery' | 'outpost' | 'mausoleum' | 'airbase' | 'desert' | 'playland' | 'bedroom' | 'vehicleRange';

export interface RaidMapDef {
  id: RaidMapId;
  name: string;
  requiredExtracts: number;
  theme: string;
  loot: string;
  boss: EnemyType;
  /** All bosses present on the map; dual-boss maps list two. */
  bosses?: EnemyType[];
  /** Short difficulty label shown in the lobby. */
  difficulty: string;
  weaponCacheBonus?: readonly string[];
  build: () => GameMap;
}

function withDriveableVehicles(map: GameMap, spots: readonly VehicleSpot[], rescue?: RescueSpot): GameMap {
  return { ...map, vehicleSpots: [...(map.vehicleSpots ?? []), ...spots], rescue };
}

const ISLAND_VEHICLES: readonly VehicleSpot[] = [
  { kind: 'pickupF150', x: 1000, y: 1000, heading: 0, paint: '#456276' },
  { kind: 'sedanCrownVic', x: 2025, y: 675, heading: Math.PI, paint: '#c8cbc4' },
];

// 镇中心停车场的四辆车：直接复用可驾驶载具资源（vehicles.ts 的民用 kind + render3d 的
// drive_* 模型），玩家走近就能开走，不再用 pickup_truck / delivery_truck / flatbed 这类
// 只能当摆设的废弃道具 kind。车位取自 pad parking(1250,1300,340×230) 画出的车位线：
// 每排 5 个车位、每个 63.2 宽，上排 y 1310..1401、下排 y 1429..1520，停在第 2 / 第 4 个车位。
// 单独一份常量而不并进 ISLAND_VEHICLES，是因为 addIslandFields 会把 ISLAND_VEHICLES 当成
// r65 的「田块避让点」，保持它不变就不会影响农田判定。
const ISLAND_PARKING_VEHICLES: readonly VehicleSpot[] = [
  { kind: 'thimblePostVan', x: 1357, y: 1355, heading: -Math.PI / 2, paint: '#c87969' },
  { kind: 'sedanCrownVic', x: 1483, y: 1355, heading: -Math.PI / 2, paint: '#8c8b81' },
  { kind: 'sedanCharger', x: 1357, y: 1474, heading: Math.PI / 2, paint: '#b9584b' },
  { kind: 'pickupSilverado', x: 1483, y: 1474, heading: Math.PI / 2, paint: '#6a5550' },
];

const RAID_MAP_DEFS: readonly RaidMapDef[] = [
  { id: 'island', name: '鸭鸭镇', requiredExtracts: 0, theme: '农场与军事基地', loot: '通用补给、军械和保险箱', boss: 'goose', weaponCacheBonus: ['m1911', 'revolver'], difficulty: '入门', build: () => withDriveableVehicles(buildMap(), [...ISLAND_VEHICLES, ...ISLAND_PARKING_VEHICLES], { characterId:'chick', x:1336, y:1104 }) },
  { id: 'harbor', name: '盐雾货港', requiredExtracts: 1, theme: '水道、装卸场与集装箱', loot: '码头补给、武器箱和船长航海日志', boss: 'harborBoss', weaponCacheBonus: ['s12k'], difficulty: '普通', build: () => withDriveableVehicles(buildHarbor(), [
    { kind: 'pickupSilverado', x: 665, y: 615, heading: -Math.PI / 2, paint: '#a69a7c' },
    { kind: 'brambleBeetle', x: 851, y: 1546, heading: Math.PI / 2, paint: '#dba750' },
  ], { characterId:'gull', x:2670, y:495 }) },
  { id: 'foundry', name: '赤炉工厂', requiredExtracts: 3, theme: '铸造线、炉前广场与控制室', loot: '控制室机箱、保险箱和封存炉芯', boss: 'foundryBoss', weaponCacheBonus: ['mini14', 'm79'], difficulty: '困难', build: () => withDriveableVehicles(buildFoundry(), [
    { kind: 'sedanCrownVic', x: 745, y: 1520, heading: 0, paint: '#8c8b81' },
    { kind: 'pickupF150', x: 2568, y: 535, heading: Math.PI / 2, paint: '#6a5550' },
  ], { characterId:'tank', x:2775, y:735 }) },
  { id: 'playland', name: '绒云乐园', requiredExtracts: 4, theme: '毛绒玩具游乐场、缝影鬼屋与云轨过山车', loot: '毛绒箱、糖果补给与纽扣冠', boss: 'teddyBear', weaponCacheBonus: ['teddy'], difficulty: '游乐 · 熊掌震场', build: () => withDriveableVehicles(buildPlayland(), [
    { kind: 'sedanCrownVic', x: 136, y: 1574, heading: -Math.PI / 2, paint: '#a3b9aa' },
    { kind: 'sedanCharger', x: 270, y: 1697, heading: Math.PI / 2, paint: '#bda2c9' },
    { kind: 'buttonlineBus', x: 404, y: 1574, heading: -Math.PI / 2, paint: '#a36691' },
  ], { characterId:'hamster', x:2700, y:402 }) },
  { id: 'hatchery', name: '腐叶孵化场', requiredExtracts: 5, theme: '金羽步行街、八间商铺与鸭后别墅', loot: '巢穴补给、冰风 MP9 与鸭后金蛋', boss: 'broodQueen', difficulty: '精英 · 持续召怪', build: () => withDriveableVehicles(buildHatchery(), [], { characterId:'scout', x:915, y:1025 }) },
  { id: 'desert', name: '金砂绿洲', requiredExtracts: 6, theme: '沙漠绿洲、金字塔与狮身人面像', loot: '法老宝库、绿洲补给与圣甲虫', boss: 'pharaohFalcon', weaponCacheBonus: ['dusthowl'], difficulty: '精英 · 烈日法阵', build: () => withDriveableVehicles(buildDesert(), [
    { kind: 'pickupSilverado', x: 170, y: 650, heading: Math.PI / 2, paint: '#c99a4e' },
    { kind: 'pickupF150', x: 2500, y: 1125, heading: 0, paint: '#ae8159' },
  ], { characterId:'rabbit', x:1200, y:182 }) },
  { id: 'outpost', name: '霜锋哨站', requiredExtracts: 8, theme: '冰封机库、雷达站与冻土广场', loot: '军械库、传说枪械与双首领战利品', boss: 'frostMarshal', bosses: ['frostMarshal', 'ironGuard'], weaponCacheBonus: ['sr25'], difficulty: '噩梦 · 双首领', build: () => withDriveableVehicles(buildOutpost(), [
    { kind: 'pickupF150', x: 120, y: 1320, heading: 0, paint: '#b9c3bd' },
    { kind: 'sedanCrownVic', x: 760, y: 120, heading: Math.PI / 2, paint: '#d6dad4' },
    // Perimeter pull-offs in world coordinates. Each arrival route has nearby armor.
    { kind: 'tank', x: 235, y: 685, heading: Math.PI / 2, paint: '#92a9a1' },
    { kind: 'range_type99', x: 1350, y: 335, heading: Math.PI, paint: '#9aaea9' },
    { kind: 'aav', x: 525, y: 1695, heading: Math.PI / 2, paint: '#869e90' },
    { kind: 'btr', x: 2950, y: 650, heading: Math.PI, paint: '#91a6a0' },
    { kind: 'tank', x: 2300, y: 1835, heading: Math.PI, hostile: true },
    // Fixed guns in open yards, set back from the vehicle lanes and room doors.
    { kind: 'howitzer', x: 1310, y: 670, heading: -Math.PI / 2, paint: '#92a9a1' },
    { kind: 'howitzer', x: 2090, y: 1470, heading: -3 * Math.PI / 4, paint: '#92a9a1' },
    { kind: 'howitzer', x: 2150, y: 1150, heading: -3 * Math.PI / 4, hostile: true },
  ]) },
  { id: 'airbase', name: '冰火空军基地', requiredExtracts: 10, theme: '熔岩焦土、冰霜雪原与中央跑道', loot: '机库军械、重火力箱与双首领战利品', boss: 'flameAce', bosses: ['flameAce', 'radarWarden'], weaponCacheBonus: ['m79', 'm32'], difficulty: '噩梦 · 冰火双首领', build: () => withDriveableVehicles(buildAirbase(), [
    { kind: 'pickupSilverado', x: 840, y: 120, heading: 0, paint: '#59634f' },
    { kind: 'sedanCharger', x: 1880, y: 120, heading: Math.PI, paint: '#46575a' },
  ]) },
  { id: 'mausoleum', name: '鸭王王宫', requiredExtracts: 12, theme: '四境试炼、星月双廊与王座终庭', loot: '击败六名首领后，御花园开启回家传送门', boss: 'duckKing',
    bosses: ['frostMarshal', 'ironGuard', 'flameAce', 'radarWarden', 'broodQueen', 'duckKing'], difficulty: '地狱 · 六首领', build: buildMausoleum },
  { id:'spool',name:'麦浪花丘',requiredExtracts:0,theme:'红谷仓、蜂蜜花田与玻璃温室',loot:'轻装补给与金麦穗',boss:'harvest',bosses:['harvest'],difficulty:'轻松 · 单首领',build:buildSpool },
  { id:'skerries',name:'晚霞群岛',requiredExtracts:0,theme:'东灯塔救小翼 · 北灯岛寻宝',loot:'失散邮件、金色船长帽、落日珍珠',boss:'blackSail',difficulty:'轻松 · 群岛救援',build:buildSkerries },
  { id: 'bedroom', name: '圣诞卧室', requiredExtracts: 0, theme: '巨物卧室、玩具城堡与床底捷径', loot: '圣诞礼盒与猫猫珍藏', boss: 'cookieCat', difficulty: '普通 · 零食守卫', build: buildBedroom },
  { id: 'vehicleRange', name: '载具试验场', requiredExtracts: 0, theme: '装甲车、飞行与炮台操控试玩', loot: '自由练习 · 无装备消耗',
    boss: 'goose', difficulty: 'DEMO', build: buildVehicleRange },
];

// Expand after the authored layout is finalized. No spawn, door, objective,
// extraction, container or existing solid ID is translated or regenerated.
interface EastTrail {
  width: number;
  entry: number;
  bend: number;
  trees: Tree['kind'];
}

const EAST_TRAILS: Partial<Record<RaidMapId, EastTrail>> = {
  island: { width: 512, entry: 1968, bend: 832, trees: 'cedar' },
  spool: { width: 448, entry: 1104, bend: 448, trees: 'broadleaf' },
  harbor: { width: 480, entry: 1104, bend: 352, trees: 'palm' },
  foundry: { width: 416, entry: 1232, bend: 464, trees: 'cedar' },
  playland: { width: 480, entry: 1104, bend: 288, trees: 'broadleaf' },
  hatchery: { width: 448, entry: 1152, bend: 512, trees: 'mushroom' },
  desert: { width: 544, entry: 1024, bend: 384, trees: 'cactus' },
  outpost: { width: 512, entry: 1104, bend: 400, trees: 'cedar' },
  airbase: { width: 480, entry: 752, bend: 192, trees: 'cedar' },
  mausoleum: { width: 416, entry: 1968, bend: 1140, trees: 'broadleaf' },
};

function extendEast(map: GameMap, id: RaidMapId): GameMap {
  const spec = EAST_TRAILS[id];
  if (!spec) return map;
  const { width, entry, bend } = spec;
  const x = map.w, end = x + width, outer = end - 90;
  for (const wall of map.solids) {
    if (wall.kind !== 'bound') continue;
    if (wall.x === x) wall.x = end;
    else if (wall.w >= x) wall.w += width;
  }
  // The royal garden must remain sealed from the outer path at every stage.
  if (id === 'mausoleum') {
    for (const s of map.solids) {
      if (s.kind === 'castle_wall' && s.x + s.w >= x && s.w > s.h) s.w += width;
    }
  }
  map.w = end;
  // The old edge had an ornamental windbreak. Keep it outside the new lane.
  for (const tree of map.trees) if (!tree.solid && tree.x >= x) tree.x += width;
  const lanes = [
    [x - 100, entry, outer, entry],
    [outer, entry, outer, entry - 168, x + width * .56, (entry + bend) / 2, outer, bend, x + 100, bend],
    [x + 100, bend, x + 100, entry - 156, x + 200, entry],
  ];
  map.roadWidths ??= map.roads.map(() => 60);
  map.roads.push(...lanes);
  map.roadWidths.push(76, 56, 44);
  const seed = entry + width;
  for (const tuft of scatterDecor(width, map.h, Math.ceil(width * map.h / 11000), seed)) {
    map.decor.push({ ...tuft, x: x + tuft.x });
  }
  const random = mulberry32(seed);
  for (let y = 94; y < map.h - 65; y += 185 + random() * 110) {
    if (Math.abs(y - entry) < 130 || Math.abs(y - bend) < 105) continue;
    for (let j = 0; j < 3; j++) {
      map.trees.push({ x: end - 22 - random() * 20, y: y + j * 32, kind: spec.trees,
        v: Math.floor(random() * 3), r: 21 + random() * 12, solid: false });
    }
  }
  return map;
}

export const RAID_MAPS: readonly RaidMapDef[] = RAID_MAP_DEFS.map(def => ({
  ...def,
  build: () => {
    const first = addSouthHouseDoors(def.build(), def.id, 80);
    const second = addSouthHouseDoors(first, def.id, 60);
    const layout = clearAuthoredDoorApproaches(addSouthHouseDoors(second, def.id, 60, false), def.id);
    const dressed = placeLandmark(addCacheRoute(extendEast(layout, def.id), def.id, F_MOVE), def.id, F_MOVE);
    // Polish only settled road contours, after the existing buildings, gates,
    // props, routes, room entrances and interaction landmarks are positioned.
    const completed = def.id === 'spool' ? addMillBranch(dressed, F_MOVE)
      : def.id === 'skerries' ? addSkerriesBeaches(addAviationIsland(addReefBranch(dressed),F_MOVE|F_BULLET|F_SIGHT,F_VEHICLE_BANK))
        : districtGeometry(dressed,def.id,F_MOVE);
    return finalEastRealm(polishRoadContours(completed,def.id),def.id,F_MOVE,propBox);
  },
}));

export function getRaidMap(id: RaidMapId): RaidMapDef {
  return RAID_MAPS.find((map) => map.id === id) ?? RAID_MAPS[0];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Door = [string, number, number];
type Part = [string, number, number, number];
interface BDef {
  name: string;
  x: number; y: number; w: number; h: number;
  floor: FloorType;
  doors: Door[];
  parts?: Part[];
  cont?: [string, number, number][];
  abs?: [string, number, number][];
  racks?: [number, number, number, number][];
}

const T = 16;

const BUILDINGS: BDef[] = [
  { name: '湖畔小屋', x: 820, y: 190, w: 230, h: 170, floor: 'wood', doors: [['s', 0.5, 60], ['w', 0.55, 56]], cont: [['crate', 0, 0], ['duffel', 1, 0], ['toolbox', 1, 1]] },
  { name: '船屋', x: 160, y: 620, w: 210, h: 170, floor: 'wood', doors: [['n', 0.6, 60], ['e', 0.5, 56]], cont: [['crate', 0, 1], ['medbox', 1, 1], ['crate', 0, 0]] },
  { name: '红色谷仓', x: 1240, y: 170, w: 380, h: 260, floor: 'wood', doors: [['s', 0.16, 90], ['e', 0.5, 60], ['w', 0.5, 60]], parts: [['v', 0.68, 0.5, 60]], cont: [['crate', 0, 0], ['crate', 0.1, 1], ['toolbox', 0.55, 0], ['weaponcase', 1, 0], ['duffel', 1, 1]] },
  { name: '农舍', x: 1720, y: 210, w: 250, h: 200, floor: 'wood', doors: [['s', 0.3, 60], ['w', 0.65, 56]], parts: [['h', 0.5, 0.75, 60]], cont: [['pc', 1, 0], ['medbox', 0, 0], ['crate', 1, 1]] },
  { name: '便利店', x: 2480, y: 230, w: 300, h: 190, floor: 'tile', doors: [['s', 0.3, 70], ['e', 0.6, 56]], cont: [['pc', 0, 0], ['duffel', 1, 0], ['crate', 0.55, 0], ['medbox', 0, 1]] },
  // 岛屿正中央原来是军事基地指挥部，现改为镇中心：市政厅（多层）+ 购物中心。
  { name: '市政厅', x: 1240, y: 890, w: 350, h: 250, floor: 'tile', doors: [['s', 0.5, 80], ['e', 0.5, 60]], cont: [['pc', 0, 0], ['safe', 1, 0], ['crate', 0, 1], ['weaponcase', 1, 1], ['medbox', 0.45, 0]] },
  { name: '购物中心', x: 1710, y: 890, w: 330, h: 250, floor: 'tile', doors: [['s', 0.5, 80], ['w', 0.5, 60]], parts: [['v', 0.5, 0.5, 60]], cont: [['pc', 0, 0], ['duffel', 1, 0], ['crate', 0, 1], ['toolbox', 1, 1], ['medbox', 0.5, 1]] },
  { name: '民居A', x: 180, y: 980, w: 230, h: 180, floor: 'wood', doors: [['e', 0.5, 56], ['s', 0.5, 56]], cont: [['crate', 0, 0], ['duffel', 1, 0], ['medbox', 0, 1]] },
  { name: '民居B', x: 560, y: 1000, w: 210, h: 230, floor: 'tile', doors: [['w', 0.75, 56], ['s', 0.4, 56], ['n', 0.6, 56]], parts: [['h', 0.45, 0.3, 56]], cont: [['pc', 1, 0], ['crate', 0, 0], ['toolbox', 1, 1]] },
  { name: '民居C', x: 200, y: 1330, w: 250, h: 200, floor: 'wood', doors: [['n', 0.6, 56], ['e', 0.4, 56]], cont: [['crate', 0, 0], ['duffel', 0, 1], ['weaponcase', 1, 1]] },
  { name: '民居D', x: 620, y: 1400, w: 280, h: 210, floor: 'tile', doors: [['n', 0.3, 56], ['w', 0.6, 56], ['e', 0.45, 56]], parts: [['v', 0.55, 0.6, 56]], cont: [['safe', 1, 0], ['crate', 0, 1], ['pc', 1, 1]] },
  { name: '一号仓库', x: 2300, y: 930, w: 400, h: 280, floor: 'concrete', doors: [['w', 0.5, 80], ['s', 0.75, 80], ['n', 0.5, 60]], racks: [[2390, 1010, 220, 22], [2390, 1110, 220, 22]], abs: [['crate', 2342, 976], ['toolbox', 2655, 975], ['duffel', 2632, 1071], ['weaponcase', 2655, 1150], ['crate', 2345, 1170]] },
  { name: '二号仓库', x: 2560, y: 1340, w: 420, h: 300, floor: 'concrete', doors: [['n', 0.3, 80], ['w', 0.55, 70], ['e', 0.5, 60]], racks: [[2650, 1420, 22, 150], [2770, 1420, 22, 150], [2855, 1420, 22, 150]], abs: [['pc', 2605, 1385], ['crate', 2935, 1385], ['safe', 2935, 1590], ['crate', 2605, 1590], ['duffel', 2720, 1600]] },
  { name: '车站', x: 1480, y: 1830, w: 260, h: 160, floor: 'tile', doors: [['s', 0.5, 60], ['w', 0.5, 56], ['e', 0.5, 56]], cont: [['crate', 0, 0], ['pc', 1, 0], ['medbox', 1, 1]] },
  { name: '工具棚', x: 380, y: 1900, w: 170, h: 140, floor: 'wood', doors: [['e', 0.5, 56], ['n', 0.4, 56]], cont: [['toolbox', 0, 0], ['crate', 0, 1]] },
];

const OPEN_CONTAINERS: [string, number, number][] = [
  ['duffel', 720, 640], ['duffel', 1570, 620], ['crate', 2860, 300], ['toolbox', 2560, 700],
  // 镇中心搜刮点（原军事基地那四个）：停车场两角、中心广场两角
  ['crate', 1265, 1500], ['weaponcase', 2015, 1450], ['duffel', 1570, 1500], ['crate', 1745, 1345],
  ['crate', 2460, 1325], ['crate', 900, 1900], ['duffel', 2100, 1990], ['toolbox', 1250, 2250],
  // spawn starter caches
  ['crate', 255, 905], ['weaponcase', 330, 935],
  ['crate', 1205, 140], ['weaponcase', 1192, 250],
  ['crate', 3010, 760], ['weaponcase', 3010, 905],
  ['crate', 1480, 2290], ['weaponcase', 1765, 2290],
];

export function buildTrainingMap(): GameMap {
  const wall = F_MOVE | F_BULLET | F_SIGHT;
  const garage = buildRooms([{ name: '训练车库', x: 1200, y: 210, w: 420, h: 340, floor: 'concrete',
    doors: [['w', .5], ['e', .5]], doorWidth: 230 }]);
  return withAssetCollisions({
    w: 2150, h: 860,
    solids: [
      ...raidSolids(2150, 860, garage.cover, [], []).map((solid, id) => ({ ...solid, id: id + 4 })),
      // Divider between the entry room and the armoury room, with a wide doorway.
      { id: 0, t: 0, x: 560, y: 60, w: 22, h: 200, r: 0, f: wall, kind: 'wall', v: 0, stamp: 0, dead: false, hp: 0 },
      { id: 1, t: 0, x: 560, y: 500, w: 22, h: 200, r: 0, f: wall, kind: 'wall', v: 0, stamp: 0, dead: false, hp: 0 },
      // Cover between the armoury and the garage.
      { id: 2, t: 0, x: 1000, y: 200, w: 22, h: 70, r: 0, f: wall, kind: 'cargo', v: 1, stamp: 0, dead: false, hp: 0 },
      { id: 3, t: 0, x: 1000, y: 490, w: 22, h: 70, r: 0, f: wall, kind: 'cargo', v: 2, stamp: 0, dead: false, hp: 0 },
    ],
    floors: [
      ...garage.floors,
      { x: 90, y: 200, w: 450, h: 360, type: 'concrete', name: '入口训练场', roofed: false },
      { x: 600, y: 200, w: 590, h: 360, type: 'wood', name: '军械室', roofed: true },
    ],
    decor: scatterDecor(2150, 860, 100, 33), trees: [], water: [], pads: [],
    ...connectBuildingRoads([[1670, 380, 1970, 380]], garage.floors, []),
    vehicleSpots: [{ kind: 'pickupF150', x: 1450, y: 380, heading: 0 }],
    containers: [{ type: 'weaponcase', x: 350, y: 338 }, { type: 'crate', x: 898, y: 408 }],
    extractions: [{ id: 'A', name: '训练出口', x: 1970, y: 380, r: 100 }],
    spawns: [{ x: 150, y: 380, chick: [462, 380] }],
    enemySpots: [{ type: 'chicken', x: 462, y: 380, n: 2 }],
    reinforce: [], zones: [], tracks: [],
    // Stage the route along one uninterrupted horizontal aisle. Nothing solid
    // sits in the driving lane or in the sightlines to the two practice birds.
    props: [
      { kind:'signpost', x:110, y:229, scale:.75, rot:0 },
      { kind:'hay_bale', x:223, y:532, scale:.75, rot:0 },
      { kind:'striped_barricade', x:300, y:234, scale:.7, rot:0 },
      { kind:'striped_barricade', x:300, y:526, scale:.7, rot:0 },
      { kind:'plush_target', x:465, y:225, scale:.7, rot:0 },
      { kind:'crate_stack', x:700, y:240, scale:.75, rot:0 },
      { kind:'metal_workbench', x:850, y:237, scale:.7, rot:0 },
      { kind:'tire_stack_plush', x:1320, y:258, scale:.7, rot:0 },
      { kind:'tire_stack_plush', x:1490, y:500, scale:.7, rot:0 },
      { kind:'striped_barricade', x:1740, y:213, scale:.78, rot:0 },
      { kind:'striped_barricade', x:1740, y:547, scale:.78, rot:0 },
      { kind:'plush_target', x:1940, y:198, scale:.86, rot:0 },
      { kind:'signpost', x:2050, y:522, scale:.8, rot:0 },
    ],
  });
}

type Cover = [kind: 'wall' | 'castle_wall' | 'cargo' | 'sandbag' | 'train' | 'rack' | 'car' | 'fence' | 'pump', x: number, y: number, w: number, h: number];

interface RoomDef {
  theme?: HallTheme;
  roofStyle?: RoofStyle;
  doorWidth?: number;
  name: string;
  x: number; y: number; w: number; h: number;
  floor: FloorType;
  /** Doors per side: 'n'|'s'|'e'|'w' -> position along the wall (0..1) */
  doors?: [string, number][];
  /** Interior partitions: [orientation 'h'|'v', x, y, length, thickness] */
  parts?: [string, number, number, number, number][];
  /** Containers at fractional positions inside the room */
  loot?: [string, number, number][];
  /** Displays/racks: [x, y, w, h] absolute coordinates */
  racks?: [number, number, number, number][];
  kind?: string; // wall material variant
}

/** Deterministic ground scatter so industrial/harbour maps aren't bare. */
function scatterDecor(w: number, h: number, count: number, seed: number, water: GameMap['water'] = []): Decor[] {
  const rnd = mulberry32(seed * 7919 + 13);
  const out: Decor[] = [];
  const inWater = (x: number, y: number) => water.some((p) => p.w && p.h
    ? x >= p.x - p.w / 2 && x <= p.x + p.w / 2 && y >= p.y - p.h / 2 && y <= p.y + p.h / 2
    : Math.hypot(x - p.x, y - p.y) <= p.r);
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0;
    for (let attempt = 0; attempt < 8; attempt++) {
      x = 60 + rnd() * (w - 120);
      y = 60 + rnd() * (h - 120);
      if (!inWater(x, y)) break;
    }
    out.push({
      x, y,
      t: rnd() < 0.5 ? 2 : 0, // pebbles & tufts suit concrete/asphalt
      s: 3 + rnd() * 5,
      c: Math.floor(rnd() * 4),
      rot: rnd() * TAU_STATIC,
    });
  }
  return out;
}
const TAU_STATIC = Math.PI * 2;

type BiomeStyle = 'harbor' | 'foundry' | 'hatchery' | 'outpost' | 'mausoleum' | 'airbase' | 'desert' | 'playland';

/** Half-extents of each drawn asset in its local 128x128 canvas space. */
export const PROP_FOOTPRINT: Partial<Record<SceneryProp['kind'], [number, number]>> = {
  silo:[54,54],coop:[58,42],apiary:[28,26],trellis:[22,24],farmCart:[67,39],cropBed:[88,48],spool_tower:[57,57], spool_bloom:[37,37],
  park_wishing_pool:[32,29], park_teacup:[32,29], park_ribbon_tree:[32,29], park_popcorn:[32,29], park_macaron:[32,29], park_bell:[32,29],
  delivery_truck: [34, 54], pickup_truck: [34, 52], dump_truck: [34, 54], container_truck: [36, 56], flatbed: [32, 48],
  rowboat: [32, 56], fishing_boat: [32, 58], speedboat: [32, 58],
  barrels: [36, 36], bollard: [28, 22], crane: [60, 30],
  fountain: [50, 36], duck_king_statue: [46, 56], royal_flowerbed: [54, 25], billboard: [46, 42], vending_machine: [28, 58],
  palace_fountain: [75, 55], greek_column: [24, 24], triumphal_arch: [126, 38],
  bed: [44, 50], table_map_cup: [40, 40], table_field_kit: [40, 40], wood_chair: [30, 34],
  bedside_cabinet: [30, 32], potted_flower: [30, 36], egg_nest: [30, 28], ice_beacon: [28, 52],
  wood_table: [54, 48], wood_bench: [52, 40], bar_stool: [34, 30], metal_workbench: [50, 44],
  stone_steps: [56, 50], wood_steps: [56, 50], duck_throne: [50, 46], nest_cluster: [58, 40],
  spore_pod: [17, 12],
  // well 只有碰撞框没有视觉框，之前走默认 [50,50]（整框 100x100），实际模型只有 48x48。
  well: [26, 26],
  berry_bush: [52, 40], thorn_bush: [52, 40], palace_topiary: [24, 24], crate_stack: [50, 46], hay_bale: [36, 19],
  ice_block: [30, 34], ice_crystal: [28, 42], fighter_jet: [56, 56],
  lava_pool: [70, 53], lava_fissure: [61, 28], basalt_spires: [32, 26], steam_vent: [21, 18], king_vault_gate: [52, 42],
  hangar: [70, 44], fighter_jet_parked: [56, 56], furnace_vent: [26, 26], frost_pylon: [26, 40],
  snow_drift: [40, 30], stone_bridge: [56, 40], radar_station: [44, 44], missile_rack: [30, 34],
  wood_bridge: [110, 32], bus_stop: [40, 18], water_bucket: [17, 17], trash_bin: [17, 17], mailbox: [14, 14], bench_park: [28, 18], signpost: [26, 9],
  sandbag_wall: [44, 30], fuel_tank: [36, 40], antenna_mast: [22, 22], street_lamp: [20, 20],
  transport_plane: [87, 82], parked_jeep: [36, 44],
  checkpoint_gate: [61, 13], water_barrier: [35, 13], striped_barricade: [32, 12],
  freight_boxcar: [83, 21], freight_flatcar: [83, 21],
  cactus_plush: [22, 18], sand_dune_plush: [96, 47], pyramid_plush: [90, 90], sphinx_plush: [120, 60],
  oasis_tent: [46, 46], palm_plush: [34, 34],
  plush_toy_bear: [52, 52], plush_toy_fish: [60, 30], cotton_candy: [28, 28],
  park_pendulum: [100, 64], park_flying_swing: [82, 82], park_sky_tower: [76, 76], park_pirate_ship: [154, 68],
  candy_stand: [34, 34], plush_ferris: [104, 34], plush_carousel: [70, 70],
  toy_train_shelf: [88, 88], toy_train_plush: [58, 14], desert_market: [62, 36], obelisk_plush: [20, 20],
  harbor_freighter:[245,76], harbor_beacon:[36,36], harbor_gantry:[133,70], plant_stack:[37,37], plant_console:[44,25], pyramid_portal:[93,46],
  park_snack_stall: [66, 41], park_toy_stall: [66, 41], park_icecream_cart: [68, 42], park_welcome_sign: [86, 20],
  plush_target: [34, 22], tire_stack_plush: [44, 28],
  windmill_plush: [56, 56], scarecrow_duck: [30, 26],
  plush_anchor: [60, 52], dock_light_string: [72, 14],
  plush_crucible: [52, 46], gear_cluster: [42, 16],
  factory_conveyor: [72, 24], factory_press: [44, 35], factory_switchboard: [34, 22],
  plush_snowman: [44, 36], ice_duck: [32, 28],
  plush_tower: [56, 52], plush_brazier: [44, 40],
  plush_giant_egg: [62, 46], plush_mushroom_house: [46, 40],
  hatchery_fuel_pumps: [65, 23], hatchery_fuel_shop: [85, 57], hatchery_rose_garden: [155, 76],
  frost_watchtower: [39, 39], frost_bunker: [62, 46], gunship_helicopter: [81, 70],
  large_radar_dish: [74, 72],
  plush_camel: [62, 24], pot_stack: [42, 36],
  plush_bouncy_castle: [84, 74], balloon_arch: [88, 16],
  park_ghost_portal: [96, 25], park_roller_coaster: [284, 70],
  golden_duck_fountain: [88, 70], royal_carriage: [66, 36],
};

export function propBox(p: SceneryProp) {
  const f = (p.americanRig ? americanTruck(p.kind)?.footprint : undefined) ?? (p.kind === 'wood_bridge' || p.kind === 'castle_steps' || (p.kind === 'stone_bridge' && p.len !== undefined)
    ? [(p.len ?? 180) / 2, (p.width ?? 70) / 2]
    : PROP_FOOTPRINT[p.kind] ?? [50, 50]);
  const c = Math.abs(Math.cos(p.rot)), s = Math.abs(Math.sin(p.rot));
  return {
    x: p.x, y: p.y,
    hw: (f[0] * c + f[1] * s) * p.scale,
    hh: (f[0] * s + f[1] * c) * p.scale,
  };
}

/** Physical half-extents for low-poly scenery; boats stay governed by water collision. */
export const PROP_COLLISION_FOOTPRINT: Partial<Record<SceneryProp['kind'], [number, number]>> = {
  silo:[54,54],coop:[58,42],apiary:[28,26],trellis:[22,24],farmCart:[67,39],cropBed:[88,48],spool_tower:[57,57], spool_bloom:[37,37],
  park_wishing_pool:[32,29], park_teacup:[32,29], park_ribbon_tree:[32,29], park_popcorn:[32,29], park_macaron:[32,29], park_bell:[32,29],
  cactus_plush: [14,12], pyramid_plush: [84,84], sphinx_plush: [88,38], oasis_tent: [40,30],
  plush_toy_bear: [36,31], plush_toy_fish: [51,24], candy_stand: [24,22], plush_ferris: [94,22], plush_carousel: [63,49],
  toy_train_shelf: [83,83], toy_train_plush: [54,10], desert_market: [50,27], obelisk_plush: [15,15],
  park_snack_stall: [50, 26], park_toy_stall: [50, 26], park_icecream_cart: [57, 27], park_welcome_sign: [69, 13],
  park_roller_coaster: [242, 58],
  delivery_truck: [30, 62], pickup_truck: [28, 58], dump_truck: [30, 60], container_truck: [34, 64], flatbed: [31, 70],
  barrels: [26, 18], bollard: [7, 7], crane: [32, 20], fountain: [42, 36], duck_king_statue: [31, 31],
  billboard: [22, 16], vending_machine: [17, 16], bed: [29, 39], table_map_cup: [26, 20], table_field_kit: [26, 20],
  wood_chair: [21, 16], bedside_cabinet: [17, 16], potted_flower: [12, 12], egg_nest: [28, 25], ice_beacon: [13, 13],
  wood_table: [29, 18], wood_bench: [29, 19], bar_stool: [21, 16], metal_workbench: [29, 18],
  stone_steps: [30, 26], wood_steps: [30, 26], duck_throne: [29, 24], nest_cluster: [50, 36], berry_bush: [22, 18],
  thorn_bush: [22, 18], crate_stack: [38, 18], hay_bale: [36, 18], ice_block: [23, 20], ice_crystal: [16, 16],
  fighter_jet: [42, 55],
  hangar: [64, 40], fighter_jet_parked: [42, 55], furnace_vent: [16, 16], frost_pylon: [14, 14],
  radar_station: [28, 28], missile_rack: [20, 22],
  basalt_spires: [30, 23],
  sandbag_wall: [34, 20], fuel_tank: [24, 28], antenna_mast: [8, 8], street_lamp: [7, 7],
  transport_plane: [44, 60], parked_jeep: [28, 36],
  checkpoint_gate: [61, 13], water_barrier: [35, 13], striped_barricade: [32, 12],
  freight_boxcar: [77, 21], freight_flatcar: [77, 21],
  rope_coil: [18, 17],
  buoy: [12, 12],
  pipe_run: [44, 9],
  cargo_net: [25, 20],
  ingot_stack: [23, 17],
  spore_pod: [16, 15],
  well: [24, 24],
  bus_stop: [38, 18],
  signpost: [10, 8],
  laundry_line: [32, 7],
  water_bucket: [12, 12],
  trash_bin: [14, 14],
  mailbox: [14, 12],
  bench_park: [27, 13],
  royal_lantern: [9, 9],
  rune_pillar: [15, 15],
  stone_lion: [16, 25],
  royal_flagpole: [10, 10],
  palace_topiary: [14.5, 14.5],
  plush_target: [20, 12], tire_stack_plush: [34, 22],
  windmill_plush: [38, 38], scarecrow_duck: [14, 12],
  // 毛绒锚只给一个小的底座碰撞体，锚身立在上面；灯串故意不登记，杆子之间可以走人。
  plush_anchor: [30, 20],
  // 坩埚是实心的大锅；齿轮组只是一排立着的薄片，深度很浅。
  plush_crucible: [40, 36], gear_cluster: [34, 10],
  factory_conveyor: [68, 20], factory_press: [40, 30], factory_switchboard: [30, 18],
  plush_snowman: [26, 24], ice_duck: [24, 22],
  // 塔台只有一根立柱 + 顶部玻璃舱，碰撞体收到立柱那一圈；火盆是三足架上一口锅。
  plush_tower: [34, 32], plush_brazier: [26, 24],
  plush_giant_egg: [44, 34], plush_mushroom_house: [30, 26],
  hatchery_fuel_pumps: [58, 18], hatchery_fuel_shop: [72, 41],
  frost_watchtower: [29, 29], frost_bunker: [54, 36], gunship_helicopter: [37, 57],
  large_radar_dish: [40, 40],
  // 骆驼是侧身站着的动物：长 124、深 48；陶罐堆是实心的一堆罐子。
  plush_camel: [46, 16], pot_stack: [30, 26],
  // 充气城堡是实心的一整块；气球拱门故意不登记碰撞体，杆子之间可以走人（和货港的灯串一样）。
  plush_bouncy_castle: [66, 56],
};

function doorPassage(x: number, y: number, width: number, wallDepth: number, horizontal: boolean): DoorPassage {
  const halfWidth = width / 2;
  const halfDepth = wallDepth / 2 + 37;
  return { x, y, width, horizontal, hw: horizontal ? halfWidth : halfDepth, hh: horizontal ? halfDepth : halfWidth };
}

function overlapsDoor(doors: readonly DoorPassage[], x: number, y: number, hw: number, hh: number) {
  return doors.some((door) => Math.abs(x - door.x) < hw + door.hw - .001 && Math.abs(y - door.y) < hh + door.hh - .001);
}

function collisionPropBox(prop: SceneryProp) {
  if (prop.solid === false) return;
  const footprint = (prop.americanRig ? americanTruck(prop.kind)?.footprint : undefined) ?? PROP_COLLISION_FOOTPRINT[prop.kind];
  if (!footprint) return;
  const c = Math.abs(Math.cos(prop.rot)), s = Math.abs(Math.sin(prop.rot));
  return { hw: (footprint[0] * c + footprint[1] * s) * prop.scale,
    hh: (footprint[0] * s + footprint[1] * c) * prop.scale };
}

const removableRoadProps = new Set(['barrel', 'barrels', 'water_barrier', 'striped_barricade', 'street_lamp', 'signpost', 'billboard']);

function withAssetCollisions(map: GameMap): GameMap {
  map.props = map.props.map(prop => prop.americanRig ? { ...prop, scale: prop.scale * AMERICAN_TRUCK_SCALE } : prop);
  clearCoverFromRoads(map);
  let solids = map.solids.filter((solid) => solid.kind !== 'container');
  // Bridges are scenery, so they never add a blocking collider. Carve their
  // deck area out of rectangular water colliders to preserve the Quick route.
  let carvedId = solids.reduce((max, solid) => Math.max(max, solid.id), -1) + 1;
  for (const bridge of map.props.filter((prop) => prop.kind === 'wood_bridge' || prop.kind === 'stone_bridge')) {
    const length = (bridge.len ?? 180) * bridge.scale;
    const width = (bridge.width ?? 70) * bridge.scale;
    const c = Math.abs(Math.cos(bridge.rot)), s = Math.abs(Math.sin(bridge.rot));
    const hw = length / 2 * c + width / 2 * s;
    const hh = length / 2 * s + width / 2 * c;
    const cut = { x: bridge.x - hw, y: bridge.y - hh, w: hw * 2, h: hh * 2 };
    const next: Solid[] = [];
    for (const solid of solids) {
      if (solid.kind !== 'water' || solid.t !== 0 || cut.x >= solid.x + solid.w || cut.x + cut.w <= solid.x ||
        cut.y >= solid.y + solid.h || cut.y + cut.h <= solid.y) {
        next.push(solid);
        continue;
      }
      const x0 = Math.max(solid.x, cut.x), x1 = Math.min(solid.x + solid.w, cut.x + cut.w);
      const y0 = Math.max(solid.y, cut.y), y1 = Math.min(solid.y + solid.h, cut.y + cut.h);
      const pieces = [
        { x: solid.x, y: solid.y, w: solid.w, h: y0 - solid.y },
        { x: solid.x, y: y1, w: solid.w, h: solid.y + solid.h - y1 },
        { x: solid.x, y: y0, w: x0 - solid.x, h: y1 - y0 },
        { x: x1, y: y0, w: solid.x + solid.w - x1, h: y1 - y0 },
      ].filter((piece) => piece.w > 0 && piece.h > 0);
      pieces.forEach((piece, index) => next.push({ ...solid, ...piece, id: index === 0 ? solid.id : carvedId++ }));
    }
    solids = next;
  }
  let nextId = solids.reduce((max, solid) => Math.max(max, solid.id), -1) + 1;
  const addRect = (x: number, y: number, hw: number, hh: number, kind: 'container' | 'asset', flags = F_MOVE) => {
    solids.push({ id: nextId++, t: 0, x: x - hw, y: y - hh, w: hw * 2, h: hh * 2, r: 0,
      f: flags, kind, v: 0, stamp: 0, dead: false, hp: 0 });
  };
  for (const container of map.containers) {
    const def = CONTAINER_DEFS[container.type];
    if (def) addRect(container.x, container.y, def.w / 2, def.h / 2, 'container');
  }

  const indoor = (x: number, y: number) => map.floors.find((floor) => floor.roofed &&
    x > floor.x && x < floor.x + floor.w && y > floor.y && y < floor.y + floor.h);
  const doors = map.floors.flatMap((floor) => floor.doors ?? []);
  const accessPoints = [
    ...map.spawns.map(({ x, y }) => ({ x, y, r: 32 })),
    ...map.spawns.map(({ chick: [x, y] }) => ({ x, y, r: 24 })),
    ...map.enemySpots.map(({ x, y }) => ({ x, y, r: 38 })),
    ...map.extractions.map(({ x, y }) => ({ x, y, r: 24 })),
    ...map.reinforce.map(({ x, y }) => ({ x, y, r: 25 })),
  ];
  const propMoves: NonNullable<GameMap['propMoves']> = [];
  const props = map.props.flatMap((prop) => {
    const box = collisionPropBox(prop);
    if (!box) return [prop];
    const onRail = prop.kind === 'freight_boxcar' || prop.kind === 'freight_flatcar';
    // The container already supplies collision and interaction for the vending machine.
    if (prop.kind === 'vending_machine' && map.containers.some((container) =>
      container.type === 'vending' && container.x === prop.x && container.y === prop.y)) return [];
    const { hw, hh } = box;
    const onRoad = (x: number, y: number) => {
      const visual = propBox(prop);
      return overlapsRoad(map, x, y, Math.max(hw, visual.hw), Math.max(hh, visual.hh));
    };
    const room = indoor(prop.x, prop.y);
    const startedOnRoad = onRoad(prop.x, prop.y);
    const reserve = startedOnRoad || prop.americanRig;
    const visual = reserve ? propBox(prop) : box;
    const fitW = Math.max(hw, visual.hw), fitH = Math.max(hh, visual.hh);
    // Returns true when the spot is free, otherwise a short reason for the audit log.
    const fits = (x: number, y: number): true | string => {
      const pad = 5;
      if (x - fitW < pad || y - fitH < pad || x + fitW > map.w - pad || y + fitH > map.h - pad ||
        indoor(x, y) !== room) return 'bounds/room';
      if (overlapsDoor(doors, x, y, fitW, fitH)) return 'door';
      const intersectsCircle = (cx: number, cy: number, r: number) =>
        Math.hypot(Math.max(0, Math.abs(cx - x) - fitW), Math.max(0, Math.abs(cy - y) - fitH)) < r + pad;
      const intersectsRect = (left: number, top: number, w: number, h: number) =>
        x + fitW + pad > left && x - fitW - pad < left + w && y + fitH + pad > top && y - fitH - pad < top + h;
      const access = accessPoints.find(point => intersectsCircle(point.x, point.y, point.r));
      if (access) return `access point ${access.x},${access.y} r${access.r}`;
      if (prop.americanRig && map.pads.some(p => p.type === 'runway' && intersectsRect(p.x, p.y, p.w, p.h))) return 'runway';
      if (reserve) {
        const floor = map.floors.find(f => f.roofed && f !== room && (() => {
          const inset = f.wallInset ?? 0;
          return intersectsRect(f.x - inset, f.y - inset, f.w + inset * 2, f.h + inset * 2);
        })());
        if (floor) return `building ${floor.name}`;
        const pool = map.water.find(w => w.w && w.h
          ? intersectsRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h)
          : intersectsCircle(w.x, w.y, w.r));
        if (pool) return `water ${pool.x},${pool.y}`;
        const exit = map.extractions.find(e => intersectsCircle(e.x, e.y, e.r));
        if (exit) return `extraction ${exit.id}`;
      }
      const solid = solids.find(s => (s.f & F_MOVE) && (s.t === 1
        ? intersectsCircle(s.x, s.y, s.r)
        : intersectsRect(s.x, s.y, s.w, s.h)));
      return solid ? `${solid.kind} solid ${Math.round(solid.x)},${Math.round(solid.y)}` : true;
    };
    let x = prop.x, y = prop.y;
    const at = fits(x, y);
    const blocked = startedOnRoad ? 'road' : at;
    if (blocked !== true) {
      const offsets = reserve ? CARGO_NUDGE_OFFSETS : ASSET_NUDGE_OFFSETS;
      // `near` records why the closest off-road candidate was rejected, which is the
      // actionable hint when the prop itself started on a road and `why` can only say 'road'.
      let near: string | undefined;
      const offset = offsets.find(offset => {
        if (onRail && offset.y !== 0) return false;
        if (onRoad(x + offset.x, y + offset.y)) return false;
        const reason = fits(x + offset.x, y + offset.y);
        if (reason !== true && !near) near = reason;
        return reason === true;
      });
      if (offset) {
        x += offset.x;
        y += offset.y;
        propMoves.push({ kind: prop.kind, from: [prop.x, prop.y], to: [x, y], why: blocked,
          at: at === true ? undefined : at, near });
      } else if (!startedOnRoad || removableRoadProps.has(prop.kind)) {
        propMoves.push({ kind: prop.kind, from: [prop.x, prop.y], to: null, why: blocked,
          at: at === true ? undefined : at, near });
        return [];
      }
    }
    const tallLandmark = ['pyramid_plush', 'sphinx_plush', 'oasis_tent', 'plush_toy_bear', 'plush_ferris', 'toy_train_shelf', 'obelisk_plush'].includes(prop.kind);
    const mask = tallLandmark ? F_MOVE | F_BULLET | F_SIGHT : onRail ? F_MOVE | F_BULLET : F_MOVE;
    addRect(x, y, hw, hh, 'asset', mask);
    return [{ ...prop, x, y }];
  });
  return { ...map, props, solids, propMoves };
}

function clearDoorCover(map: GameMap) {
  const doors = map.floors.flatMap((floor) => floor.doors ?? []);
  const movable = new Set(['tree', 'barrel', 'cargo', 'rack', 'sandbag', 'fence', 'hay']);
  const roomAt = (x: number, y: number) => map.floors.find((f) => f.roofed &&
    x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h);
  const points = [...map.spawns, ...map.extractions, ...map.enemySpots, ...map.reinforce];
  const offsets: { x: number; y: number }[] = [];
  for (let x = -12; x <= 12; x++) {
    for (let y = -12; y <= 12; y++) offsets.push({ x: x * 14, y: y * 14 });
  }
  offsets.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  for (const solid of map.solids) {
    if (!movable.has(solid.kind)) continue;
    const hw = solid.t === 0 ? solid.w / 2 : solid.r;
    const hh = solid.t === 0 ? solid.h / 2 : solid.r;
    const x = solid.x + (solid.t === 0 ? hw : 0), y = solid.y + (solid.t === 0 ? hh : 0);
    if (!overlapsDoor(doors, x, y, hw, hh)) continue;
    const room = roomAt(x, y);
    const offset = offsets.find((d) => {
      const nx = x + d.x, ny = y + d.y;
      if (nx - hw < 4 || ny - hh < 4 || nx + hw > map.w - 4 || ny + hh > map.h - 4 ||
        roomAt(nx, ny) !== room || overlapsDoor(doors, nx, ny, hw + 4, hh + 4)) return false;
      const distance = (px: number, py: number) =>
        Math.hypot(Math.max(0, Math.abs(px - nx) - hw), Math.max(0, Math.abs(py - ny) - hh));
      if (points.some((p) => distance(p.x, p.y) < 42)) return false;
      return !map.solids.some((s) => s !== solid && s.kind !== 'container' && (s.f & F_MOVE) &&
        (s.t === 1 ? distance(s.x, s.y) < s.r + 4 : nx + hw + 4 > s.x &&
          nx - hw - 4 < s.x + s.w && ny + hh + 4 > s.y && ny - hh - 4 < s.y + s.h));
    });
    if (!offset) continue;
    const tree = solid.kind === 'tree' ? map.trees.find((t) => t.x === solid.x && t.y === solid.y) : undefined;
    solid.x += offset.x; solid.y += offset.y;
    if (tree) { tree.x = solid.x; tree.y = solid.y; }
  }
}

export const CARGO_NUDGE_OFFSETS = (() => {
  const offsets: { x: number; y: number; distance: number }[] = [];
  // Dense maps can have cargo boxed in by several road approaches; search far
  // enough to find a genuinely open shoulder while preserving collision and
  // landmark clearances in `clearCoverFromRoads`.
  for (let ring = 1; ring <= 24; ring++) {
    for (let dx = -ring; dx <= ring; dx++) for (let dy = -ring; dy <= ring; dy++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
      offsets.push({ x: dx * 20, y: dy * 20, distance: dx * dx + dy * dy });
    }
  }
  return offsets.sort((a, b) => a.distance - b.distance || a.y - b.y || a.x - b.x);
})();

function segmentIntersectsRect(ax: number, ay: number, bx: number, by: number,
  left: number, top: number, right: number, bottom: number) {
  const dx = bx - ax, dy = by - ay;
  let enter = 0, exit = 1;
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const t = q / p;
    if (p < 0) { if (t > exit) return false; enter = Math.max(enter, t); }
    else { if (t < enter) return false; exit = Math.min(exit, t); }
    return enter <= exit;
  };
  return clip(-dx, ax - left) && clip(dx, right - ax) &&
    clip(-dy, ay - top) && clip(dy, bottom - ay);
}

export const ASSET_NUDGE_OFFSETS = Array.from({ length: 289 }, (_, i) => ({
  x: i % 17 - 8, y: Math.floor(i / 17) - 8,
})).filter(({ x, y }) => x * x + y * y <= 64)
  .sort((a, b) => a.x * a.x + a.y * a.y - b.x * b.x - b.y * b.y)
  .map(({ x, y }) => ({ x: x * 18, y: y * 18 }));

export function overlapsRoad(map: GameMap, x: number, y: number, hw: number, hh: number) {
  if (map.doorPaving?.some(p => x + hw + 12 >= p.x && x - hw - 12 <= p.x + p.w &&
    y + hh + 12 >= p.y && y - hh - 12 <= p.y + p.h)) return true;
  const firstApproach = map.roads.length - (map.doorPaving?.length ?? 0);
  return map.roads.some((road, index) => {
    const margin = (map.roadWidths?.[index] ?? ROAD_EDGE_WIDTH) / 2;
    for (let i = 0; i + 3 < road.length; i += 2) {
      const approachStart = index >= firstApproach && i === 0;
      const mx = 12 + (approachStart && road[i] !== road[i + 2] ? 0 : margin);
      const my = 12 + (approachStart && road[i + 1] !== road[i + 3] ? 0 : margin);
      if (segmentIntersectsRect(road[i], road[i + 1], road[i + 2], road[i + 3],
        x - hw - mx, y - hh - my, x + hw + mx, y + hh + my)) return true;
    }
    return false;
  });
}

function roadObstacle(map: GameMap, solid: Solid) {
  if (solid.dead || !(solid.f & F_MOVE) || (solid.t !== 0 && solid.kind !== 'barrel') ||
    ['castle_wall', 'bound', 'water', 'raid_gate'].includes(solid.kind)) return false;
  if (solid.kind !== 'wall' && solid.kind !== 'rack') return true;
  // Keep actual building walls, partitions and integrated fittings fixed.
  return !map.floors.some(f => {
    const inset = f.wallInset ?? 0;
    return f.roofed && solid.x >= f.x - inset && solid.x + solid.w <= f.x + f.w + inset &&
      solid.y >= f.y - inset && solid.y + solid.h <= f.y + f.h + inset;
  });
}

export function roadObstructions(map: GameMap) {
  return {
    solids: map.solids.filter(s => roadObstacle(map, s) && (s.t === 0
      ? overlapsRoad(map, s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2)
      : overlapsRoad(map, s.x, s.y, s.r, s.r))),
    props: map.props.filter(prop => {
      const collision = collisionPropBox(prop);
      const visual = propBox(prop);
      return collision && overlapsRoad(map, prop.x, prop.y, Math.max(collision.hw, visual.hw), Math.max(collision.hh, visual.hh));
    }),
  };
}

/** Move roadside objects as a unit, including a searchable container and its art. */
function clearCoverFromRoads(map: GameMap) {
  const overlapsBox = (x: number, y: number, hw: number, hh: number, ox: number, oy: number, ow: number, oh: number) =>
    Math.abs(x - ox) < hw + ow && Math.abs(y - oy) < hh + oh;
  const doors = map.floors.flatMap(floor => floor.doors ?? []);
  const available = (x: number, y: number, hw: number, hh: number, ignore?: Solid, container?: ContainerSpot) => {
    if (x - hw < 24 || y - hh < 24 || x + hw > map.w - 24 || y + hh > map.h - 24 ||
      overlapsRoad(map, x, y, hw, hh) || overlapsDoor(doors, x, y, hw, hh)) return false;
    const intersectsCircle = (cx: number, cy: number, r: number) =>
      Math.hypot(Math.max(0, Math.abs(cx - x) - hw), Math.max(0, Math.abs(cy - y) - hh)) < r;
    if (map.floors.some(f => f.roofed && overlapsBox(x, y, hw, hh, f.x + f.w / 2, f.y + f.h / 2,
      f.w / 2 + (f.wallInset ?? 0), f.h / 2 + (f.wallInset ?? 0)))) return false;
    if (map.water.some(w => w.w && w.h ? overlapsBox(x, y, hw, hh, w.x, w.y, w.w / 2, w.h / 2) :
      intersectsCircle(w.x, w.y, w.r))) return false;
    if (map.solids.some(s => s !== ignore && !s.dead && (s.f & F_MOVE) && (s.t === 0
      ? overlapsBox(x, y, hw + 8, hh + 8, s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2)
      : intersectsCircle(s.x, s.y, s.r + 8)))) return false;
    if (map.spawns.some(s => intersectsCircle(s.x, s.y, 62) || intersectsCircle(s.chick[0], s.chick[1], 24)) ||
      map.extractions.some(e => intersectsCircle(e.x, e.y, e.r + 12)) ||
      map.enemySpots.some(s => intersectsCircle(s.x, s.y, 52)) ||
      map.reinforce.some(s => intersectsCircle(s.x, s.y, 36))) return false;
    if (map.props.some(prop => {
      if (container?.type === 'vending' && prop.kind === 'vending_machine' && prop.x === container.x && prop.y === container.y) return false;
      const box = propBox(prop);
      return overlapsBox(x, y, hw + 8, hh + 8, box.x, box.y, box.hw, box.hh);
    })) return false;
    return !map.containers.some(c => {
      const def = CONTAINER_DEFS[c.type];
      return c !== container && def && overlapsBox(x, y, hw + 8, hh + 8, c.x, c.y, def.w / 2, def.h / 2);
    });
  };

  // Container colliders are regenerated from their interaction positions.
  for (const c of map.containers) {
    const def = CONTAINER_DEFS[c.type];
    if (!def || !overlapsRoad(map, c.x, c.y, def.w / 2, def.h / 2)) continue;
    const oldCollider = map.solids.find(s => s.kind === 'container' && s.x + s.w / 2 === c.x && s.y + s.h / 2 === c.y);
    const offset = CARGO_NUDGE_OFFSETS.find(o => available(c.x + o.x, c.y + o.y, def.w / 2, def.h / 2, oldCollider, c));
    if (!offset) continue;
    const prop = c.type === 'vending' && map.props.find(p => p.kind === 'vending_machine' && p.x === c.x && p.y === c.y);
    if (prop) { prop.x += offset.x; prop.y += offset.y; }
    if (oldCollider) { oldCollider.x += offset.x; oldCollider.y += offset.y; }
    c.x += offset.x;
    c.y += offset.y;
  }
  map.solids = map.solids.filter(s => {
    if (!roadObstacle(map, s) || ['container', 'asset'].includes(s.kind)) return true;
    const hw = s.t === 0 ? s.w / 2 : s.r, hh = s.t === 0 ? s.h / 2 : s.r;
    const x = s.x + (s.t === 0 ? hw : 0), y = s.y + (s.t === 0 ? hh : 0);
    if (!overlapsRoad(map, x, y, hw, hh)) return true;
    const offset = CARGO_NUDGE_OFFSETS.find(o => available(x + o.x, y + o.y, hw, hh, s));
    if (!offset) return !removableRoadProps.has(s.kind);
    s.x += offset.x;
    s.y += offset.y;
    return true;
  });
}

/** Nudge searchable containers off drawn props; vending machines are intentionally co-located. */
function separateContainersFromProps(map: GameMap) {
  const pad = 9;
  const doors = map.floors.flatMap((floor) => floor.doors ?? []);
  const boxOverlap = (ax: number, ay: number, hw: number, hh: number, b: ReturnType<typeof propBox>) =>
    Math.abs(ax - b.x) < hw + b.hw + pad && Math.abs(ay - b.y) < hh + b.hh + pad;
  const inWater = (x: number, y: number, hw: number, hh: number) => map.water.some((w) => w.w && w.h
    ? Math.abs(x - w.x) < w.w / 2 + hw && Math.abs(y - w.y) < w.h / 2 + hh
    : Math.hypot(x - w.x, y - w.y) < w.r + Math.max(hw, hh));
  const inSolid = (x: number, y: number, hw: number, hh: number) => map.solids.some((s) => {
    // Containers register their own collider; water colliders are handled separately.
    if (s.kind === 'bound' || s.kind === 'container' || s.kind === 'water' || !(s.f & F_MOVE)) return false;
    if (s.t === 0) return x + hw > s.x - 4 && x - hw < s.x + s.w + 4 && y + hh > s.y - 4 && y - hh < s.y + s.h + 4;
    return Math.hypot(Math.max(0, Math.abs(x - s.x) - hw), Math.max(0, Math.abs(y - s.y) - hh)) < s.r + 4;
  });
  for (const c of map.containers) {
    const def = CONTAINER_DEFS[c.type];
    if (!def) continue;
    // 贩卖机是手工贴墙摆的：通用避让带 4 单位余量，会把贴在墙上的机器重新推回房间中央。
    if (c.type === 'vending') continue;
    const hw = def.w / 2, hh = def.h / 2;
    const hitsDoor = (x: number, y: number) => overlapsDoor(doors, x, y, hw, hh);
    const machine = c.type === 'vending' ? map.props.find((p) => p.kind === 'vending_machine' && p.x === c.x && p.y === c.y) : undefined;
    // Matching vending art follows its searchable container if a doorway requires a move.
    if (machine && !hitsDoor(c.x, c.y)) continue;
    const clashes = (x: number, y: number) => map.containers.some((o) => o !== c && (() => {
      const od = CONTAINER_DEFS[o.type];
      return od && Math.abs(x - o.x) < hw + od.w / 2 + 12 && Math.abs(y - o.y) < hh + od.h / 2 + 12;
    })());
    const hits = (x: number, y: number) => map.props.some((p) => p !== machine &&
      (p.railLoop ? railClearance(p, x, y) < Math.max(hw, hh) + 20 :
        boxOverlap(x, y, hw, hh, propBox(p)) &&
        !(p.kind === 'pyramid_plush' && p.solid === false && belongsToPyramidChamber(p, pyramidChamberAt(map, x, y)))));
    if (!hitsDoor(c.x, c.y) && !hits(c.x, c.y) && !clashes(c.x, c.y) && !inWater(c.x, c.y, hw, hh) && !inSolid(c.x, c.y, hw, hh)) continue;
    const originalFloor = map.floors.find((f) => c.x > f.x && c.x < f.x + f.w && c.y > f.y && c.y < f.y + f.h);
    const best: { x: number; y: number; score: number }[] = [];
    for (let r = 1; r <= 10; r++) {
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = c.x + dx * 26, ny = c.y + dy * 26;
        if (nx < hw + 12 || ny < hh + 12 || nx > map.w - hw - 12 || ny > map.h - hh - 12) continue;
        if (overlapsRoad(map, nx, ny, hw, hh) || hitsDoor(nx, ny) || hits(nx, ny) || clashes(nx, ny) || inWater(nx, ny, hw, hh) || inSolid(nx, ny, hw, hh)) continue;
        const sameFloor = originalFloor && nx > originalFloor.x && nx < originalFloor.x + originalFloor.w
          && ny > originalFloor.y && ny < originalFloor.y + originalFloor.h;
        const score = Math.hypot(dx, dy) + (sameFloor ? 0 : 6);
        if (!best.length || score < best[0].score) best.splice(0, 1, { x: nx, y: ny, score });
      }
      if (best.length) break;
    }
    if (best.length) {
      c.x = best[0].x; c.y = best[0].y;
      if (machine) { machine.x = c.x; machine.y = c.y; }
    }
  }
}

type RoadPoint = { x: number; y: number };
interface DoorPaving { x: number; y: number; w: number; h: number; floor: string }

export function exteriorDoors(floor: Floor) {
  const inset = floor.wallInset ?? 0;
  return (floor.doors ?? []).flatMap(door => {
    const along = door.horizontal ? door.y : door.x;
    const low = (door.horizontal ? floor.y : floor.x) - inset;
    const high = (door.horizontal ? floor.y + floor.h : floor.x + floor.w) + inset;
    const side = Math.abs(along - low) < Math.abs(along - high) ? -1 : 1;
    const face = side < 0 ? low : high;
    return Math.abs(along - face) <= 10 ? [{ door, side, face }] : [];
  });
}

/** Attach one street approach to a usable exterior entrance on each building. */
function connectBuildingRoads(roads: number[][], floors: Floor[], water: GameMap['water']) {
  const buildings = floors.filter(floor => floor.roofed);
  const bounds = buildings.map(floor => {
    const inset = floor.wallInset ?? 0;
    return { x: floor.x - inset, y: floor.y - inset, w: floor.w + inset * 2, h: floor.h + inset * 2 };
  });
  const segments = roads.flatMap(road => Array.from({ length: road.length / 2 - 1 }, (_, i) => {
    const j = i * 2;
    return [{ x: road[j], y: road[j + 1] }, { x: road[j + 2], y: road[j + 3] }] as const;
  }));
  const result = [...roads];
  const roadWidths = roads.map(() => ROAD_EDGE_WIDTH);
  const doorPaving: DoorPaving[] = [];
  for (const [i, floor] of buildings.entries()) {
    let best: { points: RoadPoint[]; score: number; width: number; paving: DoorPaving } | undefined;
    for (const { door, side, face } of exteriorDoors(floor)) {
      const width = door.width + 8, half = width / 2;
      const alongX = !door.horizontal;
      const step = (p: RoadPoint, d: number) => ({ x: p.x + (alongX ? d * side : 0), y: p.y + (alongX ? 0 : d * side) });
      const start = step({ x: alongX ? face : door.x, y: alongX ? door.y : face }, 8);
      const land = (x: number, y: number, w: number, h: number, ignoreOwn = false) => {
        if (bounds.some((b, j) => (!ignoreOwn || j !== i) && x < b.x + b.w && x + w > b.x &&
          y < b.y + b.h && y + h > b.y)) return false;
        return !water.some(pool => pool.w && pool.h
          ? x < pool.x + pool.w / 2 && x + w > pool.x - pool.w / 2 &&
            y < pool.y + pool.h / 2 && y + h > pool.y - pool.h / 2
          : Math.hypot(pool.x - Math.max(x, Math.min(x + w, pool.x)), pool.y - Math.max(y, Math.min(y + h, pool.y))) < pool.r);
      };
      const corridor = (a: RoadPoint, b: RoadPoint, lateral: number, ignoreOwn = false) => {
        const dx = a.x === b.x ? lateral : 0, dy = a.y === b.y ? lateral : 0;
        return land(Math.min(a.x, b.x) - dx, Math.min(a.y, b.y) - dy,
          Math.abs(a.x - b.x) + dx * 2, Math.abs(a.y - b.y) + dy * 2, ignoreOwn);
      };
      const pavingWidth = door.width * 1.6;
      const routeStart = step(start, -6);
      const targets: RoadPoint[] = [];
      for (const [a, b] of segments) {
        const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
        if (!length) continue;
        const samples = Math.ceil(length / 64);
        const projection = ((start.x - a.x) * dx + (start.y - a.y) * dy) / (length * length);
        const axial = alongX ? (start.y - a.y) / dy : (start.x - a.x) / dx;
        for (const t of [projection, axial, ...Array.from({ length: samples + 1 }, (_, j) => j / samples)]) {
          if (t >= 0 && t <= 1) targets.push({ x: a.x + dx * t, y: a.y + dy * t });
        }
      }
      targets.sort((a, b) => Math.abs(a.x - start.x) + Math.abs(a.y - start.y) -
        Math.abs(b.x - start.x) - Math.abs(b.y - start.y));
      const consider = (points: RoadPoint[]) => {
        points = points.filter((p, j, list) => !j || p.x !== list[j - 1].x || p.y !== list[j - 1].y);
        if (points.length < 2) return;
        const first = points[1];
        const depth = Math.hypot(first.x - start.x, first.y - start.y);
        const forward = (alongX ? first.x - start.x : first.y - start.y) * side;
        if (depth < 8 || Math.abs(forward - depth) > .001) return;
        const score = points.slice(1).reduce((sum, p, j) => sum + Math.hypot(p.x - points[j].x, p.y - points[j].y), 0) +
          (points.length - 2) * 12;
        if (best && score >= best.score) return;
        if (!points.slice(1).every((p, j) => corridor(points[j], p, half)) ||
          !points.slice(1, -1).every(p => land(p.x - half, p.y - half, width, width))) return;
        let apron = Math.min(width * 3, depth);
        while (apron > 16 && !corridor(routeStart, step(start, apron), pavingWidth / 2, true)) apron -= 8;
        const end = step(start, Math.max(8, apron));
        const apronHalf = corridor(routeStart, end, pavingWidth / 2) ? pavingWidth / 2 : half;
        if (!corridor(routeStart, end, apronHalf)) return;
        const paving = { x: Math.min(routeStart.x, end.x) - (alongX ? 0 : apronHalf),
          y: Math.min(routeStart.y, end.y) - (alongX ? apronHalf : 0),
          w: alongX ? apron + 6 : apronHalf * 2, h: alongX ? apronHalf * 2 : apron + 6, floor: floor.name };
        best = { points, score, width, paving };
      };
      for (const join of targets) {
        const minLength = Math.abs(join.x - start.x) + Math.abs(join.y - start.y);
        if (best && minLength > best.score) break;
        const corner = alongX ? { x: join.x, y: start.y } : { x: start.x, y: join.y };
        consider([start, corner, join]);
        for (const distance of [half + 5, width, width * 1.5, width * 2, width * 3, width * 5, width * 8]) {
          const first = step(start, distance);
          const turn = alongX ? { x: first.x, y: join.y } : { x: join.x, y: first.y };
          consider([start, first, turn, join]);
        }
      }
    }
    if (best) {
      result.push(best.points.flatMap(p => [p.x, p.y]));
      roadWidths.push(best.width);
      doorPaving.push(best.paving);
    }
  }
  return { roads: result, roadWidths, doorPaving };
}

/** Add a real, traversable south entrance without moving existing objects or
 * bypassing scripted gates. The maps presented to this pass are fully dressed. */
function addSouthHouseDoors(map: GameMap, id: RaidMapId, width: number, widthOfRoad = true): GameMap {
  if (map.gauntlet || id === 'vehicleRange') return map;
  const bounds = map.floors.filter(f=>f.roofed);
  const lane = width + 8, half = lane / 2;
  const oldRoadCount = map.roads.length - (map.doorPaving?.length ?? 0);
  const roads = map.roads.slice(0,oldRoadCount);
  const segments = roads.flatMap(path=>Array.from({length:path.length/2-1},(_,j)=>[path[j*2],path[j*2+1],path[j*2+2],path[j*2+3]] as const));
  if (!segments.length) return map;
  let next = map.solids.reduce((m,s)=>Math.max(m,s.id),0)+1;
  for(const f of bounds){
    if (f.pyramid || exteriorDoors(f).some(({door,side})=>door.horizontal&&side===1) ||
        !exteriorDoors(f).length) continue;
    const inset = f.wallInset ?? 0, face = f.y+f.h+inset;
    const x0=f.x-inset,x1=f.x+f.w+inset;
    // Only cut the room's own non-destructible facade slab, never an arena or gate.
    const walls=map.solids.filter(s=>!s.dead&&s.t===0&&s.kind==='wall'&&s.hp===0&&(s.f&F_MOVE)!==0&&
      Math.abs(s.y+s.h-face)<.01&&s.h>=12&&s.h<=30&&s.x>=x0-.01&&s.x+s.w<=x1+.01);
    if (!walls.length || face+72>=map.h) continue;
    const blockedBoxes=map.solids.filter(s=>!s.dead&&(s.f&F_MOVE)!==0).map(s=>({s,
      x:s.t===0?s.x:s.x-s.r,y:s.t===0?s.y:s.y-s.r,w:s.t===0?s.w:s.r*2,h:s.t===0?s.h:s.r*2}));
    const scenery=map.props.flatMap(p=>{
      if (p.solid===false) return [];
      const c=collisionPropBox(p), v=propBox(p);
      if (!c) return [];
      const w=Math.max(c.hw,v.hw),h=Math.max(c.hh,v.hh);
      return [{x:p.x-w,y:p.y-h,w:w*2,h:h*2}];
    });
    const parked=(map.vehicleSpots??[]).map(v=>({x:v.x-61,y:v.y-61,w:122,h:122}));
    const joinCandidates=(x:number,y:number)=>{
      const found:{x:number;y:number;d:number}[]=[];
      for(const [ax,ay,bx,by] of segments){
        const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
        if(!l) continue;
        const proj=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l));
        const cross=dx ? (x-ax)/dx : NaN;
        for(const t of [cross,proj,0,.25,.5,.75,1]){
          if(!Number.isFinite(t)||t<0||t>1)continue;
          const nx=ax+t*dx,ny=ay+t*dy,d=Math.abs(nx-x)+Math.abs(ny-y);
          if(d<720)found.push({x:nx,y:ny,d});
        }
      }
      found.sort((a,b)=>a.d-b.d);
      return found.filter((p,i,a)=>!i || Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y)>4).slice(0,40);
    };
    let winner:{wall:Solid;x:number;road:number[];cost:number}|undefined;
    for(const wall of walls){
      for(const frac of [.5,.3,.7,.16,.84,.38,.62,.22,.43,.57,.78,...Array.from({length:Math.ceil(wall.w/8)},(_,i)=>(i*8+4)/wall.w)]){
        const x=wall.x+wall.w*frac;
        if(x-width/2<wall.x+7||x+width/2>wall.x+wall.w-7)continue;
        if(winner && winner.cost<35)break;
        const intersects=(ax:number,ay:number,bx:number,by:number,rx:number,ry:number, ignoreWall=false)=>{
          if(Math.min(ax,bx)-rx<11||Math.min(ay,by)-ry<11||Math.max(ax,bx)+rx>map.w-11||Math.max(ay,by)+ry>map.h-11)return true;
          const hits=(box:{x:number;y:number;w:number;h:number})=>segmentIntersectsRect(ax,ay,bx,by,box.x-rx,box.y-ry,box.x+box.w+rx,box.y+box.h+ry);
          return blockedBoxes.some(b=>!(ignoreWall&&b.s===wall)&&hits(b)) || parked.some(hits) || (widthOfRoad && scenery.some(hits));
        };
        if(intersects(x,face-(widthOfRoad?52:41),x,face+(widthOfRoad?55:41),widthOfRoad?Math.min(26,width/2-5):17,15,true))continue;
        if (!widthOfRoad) {
          // Tight sites still get a walking entrance if a player-width route
          // connects the landing to a pre-existing road without crossing obstacles.
          const r=15, step=22, limit=25;
          const queue:[number,number][]=[[0,0]], seen=new Set<number>([0]);
          const nearRoad=(px:number,py:number)=>segments.some(([ax,ay,bx,by])=>{
            const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
            const t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;
            return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))<=18&&!intersects(px,py,ax+dx*t,ay+dy*t,r,r);
          });
          const landing=face+38;
          if(intersects(x,landing,x,landing,r,r))continue;
          let at=0, connected=false;
          while(at<queue.length && at<1800){
            const [ix,iy]=queue[at++],px=x+ix*step,py=landing+iy*step;
            if(nearRoad(px,py)){connected=true;break;}
            for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
              const jx=ix+dx,jy=iy+dy,key=jx*(limit*2+1)+jy;
              if(Math.abs(jx)>limit||Math.abs(jy)>limit||seen.has(key))continue;
              seen.add(key);
              if(!intersects(px,py,x+jx*step,landing+jy*step,r,r))queue.push([jx,jy]);
            }
          }
          if(connected&&(!winner||at<winner.cost))winner={wall,x,road:[],cost:at};
          if(winner)break;
          continue;
        }

        const y=face+8;
        // Keep the old road network intact; add a connected spur only if the
        // entire paved width and both turns remain clear in the settled map.
        for(const join of joinCandidates(x,y)){
          if(winner && join.d>winner.cost)break;
          if(Math.abs(join.x-x)<.005&&join.y>y+8){
            if(!intersects(x,y,x,join.y,half+12,4)){
              winner={wall,x,road:[x,y,x,join.y],cost:join.d};break;
            }
          }
          for(const depth of [32,62,92,130,178,235,302]){
            const ty=y+depth, len=depth+Math.abs(join.x-x)+Math.abs(join.y-ty)+12;
            if(winner&&len>=winner.cost)continue;
            if(Math.abs(join.x-x)<.005 || intersects(x,y,x,ty,half+12,4) ||
              intersects(x,ty,join.x,ty,half+12,half+12) ||
              intersects(join.x,ty,join.x,join.y,half+12,half+12))continue;
            winner={wall,x,road:Math.abs(join.y-ty)<.005?[x,y,x,ty,join.x,join.y]:[x,y,x,ty,join.x,ty,join.x,join.y],cost:len};
          }
        }
      }
    }
    if(!winner)continue;
    const {wall,x,road}=winner;
    const gap0=x-width/2,gap1=x+width/2;
    const index=map.solids.indexOf(wall);
    map.solids.splice(index,1,{...wall,w:gap0-wall.x},{...wall,id:next++,x:gap1,w:wall.x+wall.w-gap1});
    (f.doors??=[]).push(doorPassage(x,wall.y+wall.h/2,width,wall.h,true));
    if(!road.length) {
      map.pads.push({type:'base',x:x-width*.55,y:face+3,w:width*1.1,h:29});
      continue;
    }
    (map.roadWidths??=map.roads.map(()=>ROAD_EDGE_WIDTH)).push(lane);
    map.roads.push(road);
    (map.doorPaving??=[]).push({x:x-lane/2,y:face+8,w:lane,h:Math.min(road[3]-road[1],28),floor:f.name});
  }
  return map;
}


function railClearance(prop: SceneryProp, x: number, y: number): number {
  if (!prop.railLoop) return Infinity;
  const along = Math.max(0, Math.abs(x - prop.x) - prop.railLoop.straight / 2);
  return Math.abs(Math.hypot(along, y - prop.y) - prop.railLoop.radius);
}

/** Add deterministic, non-blocking ground art without covering routes or combat landmarks. */
function withBiomeArt(map: GameMap, biome: BiomeStyle): GameMap {
  clearDoorCover(map);
  Object.assign(map, connectBuildingRoads(map.roads, map.floors, map.water));
  separateContainersFromProps(map);
  const settings: { seed: number; count: number } = {
    harbor: { seed: 31, count: 70 }, foundry: { seed: 47, count: 85 },
    hatchery: { seed: 59, count: 190 }, outpost: { seed: 71, count: 160 }, mausoleum: { seed: 83, count: 180 },
    airbase: { seed: 97, count: 120 }, desert: { seed: 101, count: 142 }, playland: { seed: 103, count: 120 },
  }[biome];
  const rnd = mulberry32(settings.seed * 7919 + 29);
  const decor: Decor[] = [];
  const distToSegment = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length));
    return Math.hypot(x - ax - dx * t, y - ay - dy * t);
  };
  const waterDistance = (x: number, y: number) => Math.min(Infinity, ...map.water.map((water) => {
    if (water.w && water.h) {
      const dx = Math.max(0, Math.abs(x - water.x) - water.w / 2);
      const dy = Math.max(0, Math.abs(y - water.y) - water.h / 2);
      return Math.hypot(dx, dy);
    }
    return Math.max(0, Math.hypot(x - water.x, y - water.y) - water.r);
  }));
  const blocked = (x: number, y: number, pad: number, allowDecorativeSurfaces = false) => {
    if (x < 36 || y < 36 || x > map.w - 36 || y > map.h - 36) return true;
    if (map.floors.some((f) => {
      if (allowDecorativeSurfaces && ['孵化中庭', '冰封中庭东场', '冰封中庭南岸', '冰霜雪原'].includes(f.name)) return false;
      const margin = pad + (allowDecorativeSurfaces ? f.wallInset ?? 0 : 0);
      return x > f.x - margin && x < f.x + f.w + margin && y > f.y - margin && y < f.y + f.h + margin;
    })) return true;
    if (map.pads.some((p) => {
      if ((p.type === 'field' && biome !== 'hatchery') || (allowDecorativeSurfaces && (p.type === 'nest_ground' ||
        (biome === 'outpost' && p.type === 'base' && p.w === 780 && p.h === 340)))) return false;
      return x > p.x - pad && x < p.x + p.w + pad && y > p.y - pad && y < p.y + p.h + pad;
    })) return true;
    if (map.solids.some((s) => {
      if (s.kind === 'bound' || !(s.f & F_MOVE)) return false;
      if (s.t === 0) return x > s.x - pad && x < s.x + s.w + pad && y > s.y - pad && y < s.y + s.h + pad;
      return Math.hypot(x - s.x, y - s.y) < s.r + pad;
    })) return true;
    if (map.roads.some((road) => {
      for (let i = 0; i + 3 < road.length; i += 2) if (distToSegment(x, y, road[i], road[i + 1], road[i + 2], road[i + 3]) < 56 + pad) return true;
      return false;
    })) return true;
    if (map.extractions.some((e) => Math.hypot(x - e.x, y - e.y) < e.r + pad + 16)) return true;
    if (map.spawns.some((s) => Math.hypot(x - s.x, y - s.y) < 65 + pad)) return true;
    if (map.vehicleSpots?.some((v) => Math.hypot(x - v.x, y - v.y) < 85 + pad)) return true;
    if (map.vehicleSpots?.some((v) => v.approach && distToSegment(x, y, v.x, v.y, v.approach.x, v.approach.y) < 60 + pad)) return true;
    if (map.enemySpots.some((e) => Math.hypot(x - e.x, y - e.y) < 72 + pad)) return true;
    if (map.reinforce.some((r) => Math.hypot(x - r.x, y - r.y) < 48 + pad)) return true;
    if (map.containers.some((c) => Math.hypot(x - c.x, y - c.y) < 45 + pad)) return true;
    if (map.props.some((p) => p.railLoop ? railClearance(p, x, y) < 28 + pad :
      Math.hypot(x - p.x, y - p.y) < 72 * p.scale + pad)) return true;
    if (biome === 'mausoleum' && map.trees.some(t => Math.hypot(x - t.x, y - t.y) < t.r * 1.25 + pad + 12)) return true;
    if (map.water.some((w) => {
      if (w.w && w.h) return Math.abs(x - w.x) < w.w / 2 + pad && Math.abs(y - w.y) < w.h / 2 + pad;
      return Math.hypot(x - w.x, y - w.y) < w.r + pad;
    })) return true;
    return false;
  };
  const existing = [...map.decor];
  for (let i = 0, tries = 0; i < settings.count && tries < settings.count * 18; tries++) {
    const roll = rnd();
    let t: number;
    if (biome === 'hatchery') t = roll < 0.48 ? 1 : roll < 0.72 ? 5 : roll < 0.9 ? 3 : 0;
    else if (biome === 'mausoleum') t = roll < 0.46 ? 1 : roll < 0.68 ? 3 : 2;
    else if (biome === 'outpost') t = roll < 0.18 ? 1 : roll < 0.45 ? 2 : 0;
    else if (biome === 'airbase') t = roll < 0.3 ? 2 : 0;
    else if (biome === 'desert') t = roll < 0.34 ? 2 : roll < 0.62 ? 0 : roll < 0.8 ? 4 : 1;
    else if (biome === 'playland') t = roll < 0.4 ? 1 : roll < 0.62 ? 6 : roll < 0.82 ? 4 : 0;
    else if (biome === 'harbor') t = roll < 0.12 ? 1 : roll < 0.23 ? 5 : roll < 0.58 ? 0 : 2;
    else t = roll < 0.58 ? 0 : 2;
    const x = 36 + rnd() * (map.w - 72), y = 36 + rnd() * (map.h - 72);
    const shore = waterDistance(x, y);
    if (t === 5 ? shore < 8 || shore > 135 : shore < 48) continue;
    const size = t === 3 ? 11 + rnd() * 10 : t === 5 ? 8 + rnd() * 7 : 3 + rnd() * 5;
    if (blocked(x, y, size + 5)) continue;
    if (existing.some((d) => Math.hypot(x - d.x, y - d.y) < size + d.s + 6)) continue;
    if (decor.some((d) => Math.hypot(x - d.x, y - d.y) < size + d.s + 7)) continue;
    decor.push({ x, y, t, s: size, c: Math.floor(rnd() * 4), rot: rnd() * TAU_STATIC });
    i++;
  }

  const trees = biome === 'outpost'
    ? [0.04, 0.14, 0.25, 0.75, 0.86, 0.96].flatMap((f, i) => [
        { x: map.w * f, y: 62 + (i % 2) * 18, r: 40 + (i % 3) * 4, v: i % 3, solid: false },
        { x: map.w * f, y: map.h - 62 - (i % 2) * 18, r: 40 + ((i + 1) % 3) * 4, v: (i + 1) % 3, solid: false },
      ]).concat([
        { x: 56, y: map.h * 0.32, r: 42, v: 0, solid: false }, { x: 58, y: map.h * 0.67, r: 44, v: 1, solid: false },
        { x: map.w - 58, y: map.h * 0.3, r: 40, v: 2, solid: false }, { x: map.w - 56, y: map.h * 0.68, r: 43, v: 0, solid: false },
      ])
    : map.trees;
  const dressed = withAssetCollisions({ ...map, decor: [...map.decor, ...decor], trees });
  if (biome === 'harbor' || biome === 'foundry') return dressed;
  const hatchery = biome === 'hatchery';
  const passages = dressed.floors.flatMap((floor) => floor.doors ?? []);
  const featureBoxes = dressed.props.map(propBox);
  const planted: { x: number; y: number; spread: number }[] = [];
  let plantId = dressed.solids.reduce((max, solid) => Math.max(max, solid.id), -1) + 1;
  type PlantArea = (x: number, y: number, spread: number) => boolean;
  const existingTrees = [...dressed.trees];
  const bosses = dressed.enemySpots.filter(spot => ENEMIES[spot.type].boss);
  const placePlants = (count: number, minSize: number, maxSize: number,
    add: (x: number, y: number, size: number, variant: number) => number | void, area?: PlantArea) => {
    const attemptLimit = count * (area ? 380 : 90);
    for (let placed = 0, attempts = 0; placed < count && attempts < attemptLimit; attempts++) {
      const size = minSize + rnd() * (maxSize - minSize);
      const spread = size * 1.25;
      const margin = spread + 20;
      const x = margin + rnd() * (map.w - 2 * margin);
      const y = margin + rnd() * (map.h - 2 * margin);
      if (map.tracks.some((ty) => Math.abs(y - ty) < spread + 44)) continue;
      if (area && (!area(x, y, spread) ||
        bosses.some(b => Math.hypot(x - b.x, y - b.y) < spread + (hatchery ? 165 : 235)) ||
        existingTrees.some(t => Math.hypot(x - t.x, y - t.y) < spread + t.r * 1.2 + 12))) continue;
      if (overlapsRoad(dressed, x, y, spread * 2.1, spread * 2.1) || blocked(x, y, spread, !!area) || overlapsDoor(passages, x, y, spread, spread)) continue;
      if (featureBoxes.some((box) => Math.abs(x - box.x) < box.hw + spread &&
        Math.abs(y - box.y) < box.hh + spread)) continue;
      if (planted.some((plant) => Math.hypot(x - plant.x, y - plant.y) < spread + plant.spread + 24)) continue;
      const radius = add(x, y, size, Math.floor(rnd() * 3));
      planted.push({ x, y, spread });
      if (radius !== undefined) dressed.solids.push({ id: plantId++, t: 1, x, y, r: radius, w: 0, h: 0, f: F_MOVE,
        kind: 'asset', v: 0, stamp: 0, dead: false, hp: 0 });
      placed++;
    }
  };
  if (hatchery || biome === 'mausoleum') {
    placePlants(hatchery ? 38 : 30, 29, 44, (x, y, size, variant) => {
      dressed.trees.push({ x, y, r: size, v: variant, solid: true });
      return size * (hatchery ? .24 : .23);
    });
    placePlants(hatchery ? 42 : 30, 23, 33, (x, y, size, variant) => {
      const kind = hatchery
        ? (variant === 0 ? 'thorn_bush' : 'berry_bush')
        : (variant === 0 ? 'berry_bush' : 'palace_topiary');
      dressed.props.push({ x, y, kind, rot: rnd() * TAU_STATIC, scale: size / 26 });
      return size * .56;
    });
  }
  const perimeter: PlantArea = (x, y) => Math.min(x, y, map.w - x, map.h - y) < 220;
  const addDecorativePlant = (kind: 'mushroom' | 'cedar') => (x: number, y: number, r: number, v: number) => {
    dressed.trees.push({ x, y, r, v, kind, solid: false });
  };
  if (hatchery) {
    const add = addDecorativePlant('mushroom');
    const nest = map.pads.find(p => p.type === 'nest_ground');
    if (nest) placePlants(23, 10, 18, add, (x, y) => {
      const edge = Math.max(Math.abs(x - (nest.x + nest.w / 2)) / (nest.w / 2),
        Math.abs(y - (nest.y + nest.h / 2)) / (nest.h / 2));
      return edge > .82 && edge < 1.53;
    });
    placePlants(46, 8, 17, add, perimeter);
  } else if (biome === 'outpost') {
    const add = addDecorativePlant('cedar');
    placePlants(16, 19, 32, add, (x, y) => waterDistance(x, y) < 200);
    placePlants(23, 23, 38, add, perimeter);
  } else if (biome === 'airbase') {
    const add = addDecorativePlant('cedar');
    const runway = map.pads.find(p => p.type === 'runway');
    if (runway) for (const side of [-1, 1]) {
      placePlants(8, 16, 29, add, (x, y) => {
        const distance = side * (y - (side < 0 ? runway.y : runway.y + runway.h));
        return distance > 47 && distance < 255 && x > runway.x && x < runway.x + runway.w;
      });
    }
    const snow = map.floors.find(f => f.name === '冰霜雪原');
    if (snow) placePlants(12, 22, 36, add, (x, y) =>
      x > snow.x - 55 && x < snow.x + snow.w + 55 && y > snow.y - 100 && y < snow.y + snow.h + 68);
    placePlants(15, 21, 34, add, (x, y, spread) =>
      perimeter(x, y, spread) && (x > map.w / 2 || y < map.h * .70));
  }
  return dressed;
}

interface RoomResult {
  cover: Cover[];
  floors: Floor[];
  containers: ContainerSpot[];
  decor: Decor[];
  pads: Pad[];
}

/**
 * Turn a room definition into enclosing walls with real door gaps, interior
 * partitions, floor, loot and decoration. Shared by harbor & foundry so those
 * maps get the same indoor/outdoor depth as the island.
 */
function buildRooms(rooms: RoomDef[]): RoomResult {
  const cover: Cover[] = [];
  const floors: Floor[] = [];
  const containers: ContainerSpot[] = [];
  const decor: Decor[] = [];
  const pads: Pad[] = [];
  const TH = 18; // wall thickness
  // Bosses reach a 70-unit diameter. Leave room for their collider and the 32-unit nav grid.

  const wallKind = (kind?: string): Cover[0] => {
    if (kind === 'rack' || kind === 'castle_wall') return kind;
    return 'wall';
  };

  for (const room of rooms) {
    const { x, y, w, h } = room;
    const GAP = room.doorWidth ?? 104;
    const roomCoverStart = cover.length;
    const doors: DoorPassage[] = [];
    floors.push({ name: room.name, x: x + TH, y: y + TH, w: w - TH * 2, h: h - TH * 2, type: room.floor, roofed: true, doors, wallInset: TH, theme: room.theme, roofStyle: room.roofStyle });
    pads.push({ type: 'base', x: x + TH, y: y + TH, w: w - TH * 2, h: h - TH * 2 });

    const doorAt = (side: string) => (room.doors ?? []).filter((d) => d[0] === side).map((d) => d[1]);

    const horizontal = (side: 'n' | 's', yy: number) => {
      const gaps = doorAt(side).sort((a, b) => a - b);
      let cursor = x;
      for (const p of gaps) {
        const gx = x + w * p - GAP / 2;
        doors.push(doorPassage(gx + GAP / 2, yy + TH / 2, GAP, TH, true));
        if (gx > cursor) cover.push([wallKind(room.kind), cursor, yy, gx - cursor, TH]);
        cursor = gx + GAP;
      }
      if (x + w > cursor) cover.push([wallKind(room.kind), cursor, yy, x + w - cursor, TH]);
    };
    const vertical = (side: 'e' | 'w', xx: number) => {
      const gaps = doorAt(side).sort((a, b) => a - b);
      let cursor = y;
      for (const p of gaps) {
        const gy = y + h * p - GAP / 2;
        doors.push(doorPassage(xx + TH / 2, gy + GAP / 2, GAP, TH, false));
        if (gy > cursor) cover.push([wallKind(room.kind), xx, cursor, TH, gy - cursor]);
        cursor = gy + GAP;
      }
      if (y + h > cursor) cover.push([wallKind(room.kind), xx, cursor, TH, y + h - cursor]);
    };
    horizontal('n', y);
    horizontal('s', y + h - TH);
    vertical('w', x);
    vertical('e', x + w - TH);

    // Keep partition channels wide enough for the largest boss collider too.
    const CHANNEL = 100;
    for (const [axis, px, py, len, thick] of room.parts ?? []) {
      if (axis === 'h') {
        const roomRight = x + w - TH;
        const maxLen = Math.max(0, roomRight - px - CHANNEL);
        const safeLen = Math.min(len, maxLen);
        if (safeLen >= 40) cover.push([wallKind(room.kind), px, py, safeLen, thick]);
      } else {
        const roomBottom = y + h - TH;
        const maxLen = Math.max(0, roomBottom - py - CHANNEL);
        const safeLen = Math.min(len, maxLen);
        if (safeLen >= 40) cover.push([wallKind(room.kind), px, py, thick, safeLen]);
      }
    }
    for (const r of room.racks ?? []) cover.push(['rack', r[0], r[1], r[2], r[3]]);
    const blockers = cover.slice(roomCoverStart);
    const clear = (px: number, py: number) => !blockers.some((c) =>
      px > c[1] - 26 && px < c[1] + c[3] + 26 && py > c[2] - 26 && py < c[2] + c[4] + 26);
    const spaced = (px: number, py: number, type: string) => {
      const d = CONTAINER_DEFS[type];
      return containers.every((other) => {
        const od = CONTAINER_DEFS[other.type];
        return Math.abs(px - other.x) >= (d.w + od.w) / 2 + 12
          || Math.abs(py - other.y) >= (d.h + od.h) / 2 + 12;
      });
    };
    const placeable = (px: number, py: number, type: string) => {
      const d = CONTAINER_DEFS[type];
      return px >= x + TH + d.w / 2 + 4 && px <= x + w - TH - d.w / 2 - 4
        && py >= y + TH + d.h / 2 + 4 && py <= y + h - TH - d.h / 2 - 4
        && clear(px, py) && spaced(px, py, type);
    };
    for (const [type, fx, fy] of room.loot ?? []) {
      let lx = x + TH + (w - TH * 2) * fx;
      let ly = y + TH + (h - TH * 2) * fy;
      // Search nearby floor tiles and keep every searchable object visibly separate.
      if (!placeable(lx, ly, type)) {
        let found = false;
        for (let r = 1; r <= 6 && !found; r++) {
          for (let dx = -r; dx <= r && !found; dx++) {
            for (let dy = -r; dy <= r && !found; dy++) {
              const nx = lx + dx * 34, ny = ly + dy * 34;
              if (placeable(nx, ny, type)) { lx = nx; ly = ny; found = true; }
            }
          }
        }
        if (!found) {
          const d = CONTAINER_DEFS[type];
          const candidates: { x: number; y: number; distance: number }[] = [];
          for (let py = y + TH + d.h / 2 + 4; py <= y + h - TH - d.h / 2 - 4; py += 24) {
            for (let px = x + TH + d.w / 2 + 4; px <= x + w - TH - d.w / 2 - 4; px += 24) {
              candidates.push({ x: px, y: py, distance: Math.hypot(px - lx, py - ly) });
            }
          }
          candidates.sort((a, b) => a.distance - b.distance);
          const spot = candidates.find((candidate) => placeable(candidate.x, candidate.y, type));
          if (!spot) continue;
          lx = spot.x; ly = spot.y;
        }
      }
      containers.push({ type, x: Math.round(lx), y: Math.round(ly) });
    }
    // A few floor markings for visual texture (t=0 small debris, t=1 crate shadow, t=2 stripe)
    for (let i = 0; i < 4; i++) {
      const dx = x + 30 + ((i * 71) % Math.max(1, w - 60));
      const dy = y + 30 + ((i * 53) % Math.max(1, h - 60));
      decor.push({ x: dx, y: dy, t: i % 3, s: 0.7 + (i % 2) * 0.5, c: i % 2, rot: (i * 1.3) % 3 });
    }
  }
  return { cover, floors, containers, decor, pads };
}

function raidSolids(w: number, h: number, cover: Cover[], water: GameMap['water'], barrels: [number, number][]): Solid[] {
  const wall = F_MOVE | F_BULLET | F_SIGHT;
  const low = F_MOVE | F_BULLET; // props block movement/bullets but not sight
  const solids: Solid[] = [
    ...cover.map(([kind, x, y, width, height], id): Solid => ({
      id, t: 0, x, y, w: width, h: height, r: 0,
      f: kind === 'car' || kind === 'pump' || kind === 'fence' || kind === 'sandbag' ? low : wall,
      kind, v: id % 4, stamp: 0, dead: false, hp: 0,
    })),
  ];
  for (const [x, y, width, height] of [[-32, -32, w + 64, 32], [-32, h, w + 64, 32], [-32, 0, 32, h], [w, 0, 32, h]]) {
    solids.push({ id: solids.length, t: 0, x, y, w: width, h: height, r: 0, f: wall, kind: 'bound', v: 0, stamp: 0, dead: false, hp: 0 });
  }
  for (const pool of water) {
    if (pool.w && pool.h) {
      solids.push({ id: solids.length, t: 0, x: pool.x - pool.w / 2, y: pool.y - pool.h / 2, w: pool.w, h: pool.h, r: 0, f: F_MOVE, kind: 'water', v: 0, stamp: 0, dead: false, hp: 0 });
    } else {
      solids.push({ id: solids.length, t: 1, x: pool.x, y: pool.y, w: 0, h: 0, r: pool.r - 6, f: F_MOVE, kind: 'water', v: 0, stamp: 0, dead: false, hp: 0 });
    }
  }
  for (const [x, y] of barrels) {
    solids.push({ id: solids.length, t: 1, x, y, w: 0, h: 0, r: 14, f: F_MOVE | F_BULLET, kind: 'barrel', v: 0, stamp: 0, dead: false, hp: 20 });
  }
  return solids;
}

/** Move an authored raid layout into a larger world while rebuilding its outer walls. */
function reframeMap(map: GameMap, dx: number, dy: number, w: number, h: number): GameMap {
  const point = <T extends { x: number; y: number }>(item: T): T => ({ ...item, x: item.x + dx, y: item.y + dy });
  const solids = map.solids.filter((solid) => solid.kind !== 'bound').map((solid) => ({ ...solid, x: solid.x + dx, y: solid.y + dy, stamp: 0 }));
  let nextId = solids.reduce((max, solid) => Math.max(max, solid.id), -1) + 1;
  const wall = F_MOVE | F_BULLET | F_SIGHT;
  const bounds: Solid[] = [
    [-32, -32, w + 64, 32], [-32, h, w + 64, 32], [-32, 0, 32, h], [w, 0, 32, h],
  ].map(([x, y, bw, bh]) => ({ id: nextId++, t: 0, x, y, w: bw, h: bh, r: 0, f: wall, kind: 'bound', v: 0, stamp: 0, dead: false, hp: 0 }));
  const shiftPolyline = (line: number[]) => line.map((value, index) => value + (index % 2 ? dy : dx));
  return {
    ...map, w, h, solids: [...solids, ...bounds],
    props: map.props.map(point), floors: map.floors.map((floor) => ({ ...point(floor), doors: floor.doors?.map(point) })), decor: map.decor.map(point),
    trees: map.trees.map(point), water: map.water.map(point), roads: map.roads.map(shiftPolyline),
    pads: map.pads.map(point), containers: map.containers.map(point), extractions: map.extractions.map(point),
    spawns: map.spawns.map((s) => ({ ...s, x: s.x + dx, y: s.y + dy, chick: [s.chick[0] + dx, s.chick[1] + dy] })),
    enemySpots: map.enemySpots.map(point), reinforce: map.reinforce.map(point),
    vehicleSpots: map.vehicleSpots?.map(point),
    zones: map.zones.map(point), tracks: map.tracks.map((y) => y + dy),
  };
}

type YardExpansion = Pick<GameMap, 'props' | 'floors' | 'containers' | 'roads' | 'water' | 'enemySpots' | 'zones'> & { cover: Cover[] };

/** Allocate the new east yard without rebuilding the original yard's props or colliders. */
function extendEastYard(base: GameMap, width: number, yard: YardExpansion): GameMap {
  const map = reframeMap(base,0,0,width,base.h);
  let id = map.solids.reduce((max,s) => Math.max(max,s.id),-1)+1;
  const extra = raidSolids(width,map.h,yard.cover,yard.water,[]).filter(s=>s.kind!=='bound');
  for(const c of yard.containers) {
    const def=CONTAINER_DEFS[c.type];
    extra.push({id:0,t:0,x:c.x-def.w/2,y:c.y-def.h/2,w:def.w,h:def.h,r:0,f:F_MOVE,
      kind:'container',v:0,hp:0,stamp:0,dead:false});
  }
  map.solids.push(...extra.map(s=>({...s,id:id++})));
  map.props.push(...yard.props); map.floors.push(...yard.floors); map.containers.push(...yard.containers);
  map.water.push(...yard.water); map.enemySpots.push(...yard.enemySpots); map.zones.push(...yard.zones);
  // Keep the apron/road indices aligned: main roads precede all door approaches.
  const split = map.roads.length - (map.doorPaving?.length ?? 0);
  const widths = map.roadWidths ??= map.roads.map(() => ROAD_EDGE_WIDTH);
  const access = connectBuildingRoads(yard.roads, yard.floors, map.water);
  map.roads.splice(split, 0, ...yard.roads);
  widths.splice(split, 0, ...yard.roads.map(() => 64));
  map.roads.push(...access.roads.slice(yard.roads.length));
  widths.push(...access.roadWidths.slice(yard.roads.length));
  map.doorPaving = [...(map.doorPaving ?? []), ...access.doorPaving];
  return map;
}

function harborEastYard(map: GameMap) {
  const expanded = extendEastYard(map,2920,{
    water:[{ x:2660,y:80,r:0,w:520,h:192 }],
    roads:[[2270,438,2800,438],[2300,830,2800,830,2800,438]],
    floors:[{name:'东港远洋泊位',x:2415,y:180,w:460,h:493,type:'concrete',roofed:false}],
    props:[
      {kind:'harbor_freighter',x:2655,y:98,rot:0,scale:1},
      {kind:'harbor_beacon',x:2500,y:283,rot:0,scale:1.7},
      {kind:'harbor_gantry',x:2705,y:310,rot:0,scale:1},
      {kind:'bollard',x:2510,y:190,rot:0,scale:1.2},
      {kind:'bollard',x:2810,y:190,rot:0,scale:1.2},
      {kind:'freight_boxcar',x:2632,y:625,rot:0,scale:1},
    ],
    cover:[['sandbag',2530,604,205,42],['cargo',2848,535,54,125],
      ['sandbag',2574,722,118,35],['fence',2880,242,10,104]],
    containers:[{type:'crate',x:2470,y:540},{type:'weaponcase',x:2810,y:377},{type:'duffel',x:2490,y:662}],
    enemySpots:[{type:'bandit',x:2570,y:366,n:1},{type:'lookout',x:2800,y:705,n:1}],
    zones:[{name:'东港远洋泊位',x:2400,y:0,w:520,h:map.h}],
  });
  expanded.solids.push({id:Math.max(...expanded.solids.map(s=>s.id))+1,t:0,x:2447,y:230,w:106,h:106,
    r:0,f:F_MOVE|F_BULLET,kind:'asset',v:0,stamp:0,dead:false,hp:0});
  return expanded;
}

function foundryEastYard(map: GameMap) {
  // Keep the freight apron and its door links at their authored positions.
  // A narrow service lane skirts the shed instead of drawing through two
  // walls. Splice after the cargo is fixed so the lane cannot move the loot.
  map.roads.splice(1,1,
    [100,1525,1045,1525],
    [1045,1525,1045,1668,1076,1699,1484,1699,1515,1668,1515,1600,1529,1575,1529,1525],
    [1529,1525,2460,1525]);
  map.roadWidths!.splice(1,1,ROAD_EDGE_WIDTH,42,ROAD_EDGE_WIDTH);
  const rooms=buildRooms([{name:'发电厂',x:2638,y:245,w:338,h:330,
    floor:'concrete',roofStyle:'flat',doors:[['s',.5],['e',.55]],
    loot:[['pc',.18,.25],['weaponcase',.78,.25],['toolbox',.78,.77]]}]);
  return extendEastYard(map,3080,{
    water:[],roads:[[2440,360,2568,360,2568,760,2780,760,2780,1470],[2440,1525,2780,1525,2780,1470]],
    floors:[...rooms.floors,{name:'发电厂检修区',x:2615,y:605,w:388,h:264,type:'concrete',roofed:false}],
    props:[
      {kind:'plant_stack',x:2700,y:167,rot:0,scale:1.2},
      {kind:'plant_stack',x:2830,y:170,rot:0,scale:1.05},
      {kind:'plant_console',x:2730,y:435,rot:Math.PI/2,scale:1.2},
      {kind:'barrels',x:2960,y:727,rot:0,scale:1},
    ],
    cover:[...rooms.cover,['wall',2678,145,44,44],['wall',2810,149,40,42],
      ['rack',2920,608,98,42],['rack',2824,346,72,32],['sandbag',2910,709,86,37]],
    containers:[...rooms.containers,{type:'medbox',x:2650,y:689},{type:'safe',x:2950,y:835}],
    enemySpots:[{type:'elite',x:2890,y:680,n:1},{type:'bandit',x:2660,y:850,n:1}],
    zones:[{name:'发电厂检修区',x:2560,y:0,w:520,h:map.h}],
  });
}

function buildHarbor(): GameMap {
  const w = 2400, h = 1664;
  // Open harbour water along the north edge. Land piers (gaps between the
  // rectangles) jut into the sea: the main quay and the boarding pier.
  const water = [
    { x: 575, y: 20, r: 0, w: 950, h: 300 },   // western basin (x100..1050)
    { x: 1700, y: 20, r: 0, w: 700, h: 300 },  // eastern basin (x1350..2050)
  ];
  const rooms = buildRooms([
    { name: '北岸补给站', x: 210, y: 570, w: 274, h: 180, floor: 'wood', doors: [['s', 0.5], ['e', 0.6]], loot: [['crate', 0.24, 0.3], ['duffel', 0.7, 0.62], ['toolbox', 0.5, 0.75]] },
    { name: '港区办公室', x: 1180, y: 560, w: 260, h: 190, floor: 'tile', doors: [['s', 0.55], ['w', 0.4]], parts: [['v', 1380, 580, 140, 16]], loot: [['pc', 0.12, 0.2], ['desktop', 0.38, 0.2], ['laptop', 0.35, 0.65], ['safe', 0.86, 0.9], ['medbox', 0.55, 0.9]] },
    { name: '船长仓储', x: 1640, y: 1180, w: 310, h: 210, floor: 'concrete', doors: [['n', 0.4], ['e', 0.5]], racks: [[1690, 1290, 170, 22], [1690, 1350, 170, 22]], loot: [['weaponcase', 0.22, 0.22], ['safe', 0.9, 0.15], ['duffel', 0.58, 0.16]] },
    { name: '码头仓库', x: 1080, y: 200, w: 270, h: 210, floor: 'concrete', doors: [['s', 0.5], ['e', 0.55]], parts: [['h', 1150, 300, 150, 16]], loot: [['toolbox', 0.2, 0.25], ['weaponcase', 0.85, 0.3], ['crate', 0.5, 0.8]] },
  ]);
  const extraCover: Cover[] = [
    ['cargo', 540, 740, 220, 68], ['cargo', 875, 680, 208, 68], ['cargo', 898, 996, 218, 68],
    ['cargo', 1300, 1060, 220, 68], ['cargo', 1660, 650, 210, 68],
    ['cargo', 1600, 1070, 140, 60], ['cargo', 1860, 835, 70, 154], ['cargo', 1980, 440, 200, 68],
    ['sandbag', 560, 1007, 180, 26], ['cargo', 1080, 700, 70, 130], ['cargo', 1500, 1440, 170, 60],
    // quay-side cargo, bollards & crane bases (all on land piers, y>180)
    ['cargo', 300, 260, 180, 56], ['cargo', 700, 240, 150, 50], ['cargo', 1580, 260, 170, 56],
    ['wall', 2140, 240, 20, 120], ['cargo', 2220, 200, 130, 46],
    // southern yard — stacked freight
    ['cargo', 300, 1490, 170, 58], ['cargo', 1420, 1500, 210, 58], ['cargo', 1700, 1480, 200, 58],
    ['wall', 2050, 1480, 18, 130],
    // harbour dressing: dock fencing (no stray cars / fuel pumps)
    ['fence', 200, 1000, 16, 180], ['fence', 2240, 620, 16, 160],
  ];
  const props: SceneryProp[] = [
    // 陆地载具：复用已验证无重叠的旧车辆点位，横放用 PI/2
    { kind: 'delivery_truck', x: 402, y: 803, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'pickup_truck', x: 1325, y: 954, rot: 0, scale: 1.05, americanRig: true },
    { kind: 'dump_truck', x: 2174, y: 1005, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'container_truck', x: 460, y: 1300, rot: Math.PI / 2, scale: 1.0, americanRig: true },
    { kind: 'flatbed', x: 860, y: 1120, rot: Math.PI / 2, scale: 1.0, americanRig: true },
    // 水面小船：两片海域内，正俯视船头朝上
    { kind: 'rowboat', x: 520, y: 92, rot: 0, scale: 1.0 },
    { kind: 'fishing_boat', x: 820, y: 105, rot: 0, scale: 1.05 },
    { kind: 'speedboat', x: 1750, y: 98, rot: 0, scale: 1.0 },
    // 码头设施
    { kind: 'barrels', x: 1580, y: 985, scale: 1.0, rot: 0 },
    { kind: 'bollard', x: 1117, y: 150, scale: 1.0, rot: 0 },
    { kind: 'bollard', x: 2118, y: 192, scale: 1.0, rot: 0 },
    { kind: 'crane', x: 2220, y: 1190, scale: 1.1, rot: 0 },
    { kind: 'vending_machine', x: 420, y: 616, rot: 0, scale: 0.8 },
    { kind: 'billboard', x: 850, y: 470, rot: 0, scale: 0.85 },
    { kind: 'table_field_kit', x: 1320, y: 610, rot: 0, scale: 0.75 },
    // 码头休息角与货场杂物
    { kind: 'wood_table', x: 1516, y: 636, rot: 0, scale: 0.9 },
    { kind: 'bar_stool', x: 1600, y: 590, rot: 0, scale: 0.95 },
    { kind: 'bar_stool', x: 1578, y: 690, rot: 0, scale: 0.95 },
    { kind: 'wood_bench', x: 1520, y: 540, rot: 0, scale: 0.86 },
    { kind: 'crate_stack', x: 762, y: 902, rot: 0, scale: 0.95 },
    { kind: 'wood_steps', x: 1150, y: 516, rot: 0, scale: 0.85 },
    // Quick landmarks in local map coordinates.
    { kind: 'rope_coil', x: 1700, y: 470, rot: 0, scale: 1 },
    { kind: 'rope_coil', x: 470, y: 905, rot: .4, scale: 0.9 },
    { kind: 'buoy', x: 1560, y: 400, rot: 0, scale: 1 },
    { kind: 'buoy', x: 900, y: 390, rot: 0, scale: 0.9 },
    // Quick harbor service props.
    { kind: 'water_bucket', x: 1116, y: 504, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 532, y: 880, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1180, y: 880, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1948, y: 880, rot: 0, scale: 1 },
    // 泊位地标：西岸开阔地上的毛绒锚，串起「泊位 → 装卸场 → 办公室」的动线
    { kind: 'plush_anchor', x: 700, y: 460, rot: 0, scale: 1.15 },
    // 灯串横跨主路与南北干道（无碰撞体，玩家可从下面走过）
    { kind: 'dock_light_string', x: 1400, y: 830, rot: Math.PI / 2, scale: 1 },
    { kind: 'dock_light_string', x: 1700, y: 830, rot: Math.PI / 2, scale: 1 },
    { kind: 'dock_light_string', x: 1056, y: 900, rot: 0, scale: 1 },
  ];
  return harborEastYard(withBiomeArt({
    w, h, water, props,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], water, [[570, 828], [1117, 822], [1480, 714], [1770, 987], [2010, 710]]),
    floors: [
      ...rooms.floors,
      { name: '中央装卸场', type: 'concrete', x: 1180, y: 574, w: 770, h: 600, roofed: false },
      { name: '主码头引道', type: 'concrete', x: 1050, y: 190, w: 300, h: 240, roofed: false },
      { name: '登船码头', type: 'concrete', x: 2050, y: 190, w: 290, h: 220, roofed: false },
      { name: '南侧堆货区', type: 'concrete', x: 1150, y: 1450, w: 800, h: 160, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 90, 3, water)], trees: [], tracks: [],
    roads: [
      [100, 830, 2300, 830],
      [347, 785, 347, 830],
      [100, 1215, 1525, 1215],
      [1056, 1428, 2300, 1428],
      [520, 500, 520, 1215],
      [1056, 470, 1056, 1428],
      [1525, 190, 1525, 1428],
      [2200, 1428, 2200, 210],
    ],
    pads: [
      { type: 'dock', x: 407, y: 610, w: 780, h: 34 },
      // piers reaching north into the harbour water (on the land gaps)
      { type: 'dock', x: 1080, y: 30, w: 250, h: 180 },
      { type: 'dock', x: 2070, y: 30, w: 280, h: 180 },
      ...rooms.pads,
      { type: 'parking', x: 682, y: 1270, w: 338, h: 350 },
      { type: 'platform', x: 2050, y: 1280, w: 288, h: 181 },
    ],
    containers: [
      ...rooms.containers,
      // Preserve the five searchable objects that spawned in the two former rooms.
      { type: 'toolbox', x: 779, y: 1341 }, { type: 'weaponcase', x: 898, y: 1378 },
      { type: 'crate', x: 832, y: 1382 }, { type: 'duffel', x: 766, y: 1492 },
      { type: 'safe', x: 934, y: 1488 },
      { type: 'crate', x: 420, y: 1190 }, { type: 'crate', x: 806, y: 867 },
      { type: 'medbox', x: 1246, y: 1103 }, { type: 'weaponcase', x: 1570, y: 754 }, { type: 'safe', x: 1640, y: 924 },
      { type: 'crate', x: 2090, y: 547 }, { type: 'duffel', x: 2050, y: 1330 }, { type: 'toolbox', x: 1480, y: 1380 },
      { type: 'crate', x: 380, y: 280 }, { type: 'toolbox', x: 1050, y: 240, fixedItem: 'dmr' }, { type: 'duffel', x: 1840, y: 260, fixedItem: 'ak' },
      { type: 'crate', x: 420, y: 1560 }, { type: 'weaponcase', x: 1480, y: 1530, fixedItem: 'sniper' }, { type: 'safe', x: 1880, y: 1550, fixedItem: 'ak' },
      { type: 'vending', x: 420, y: 616 }, { type: 'treasure_chest', x: 1480, y: 1460 }, { type: 'coin_pile', x: 400, y: 1450 },
    ],
    spawns: [
      { x: 144, y: 470, chick: [676, 910] }, { x: 144, y: 1248, chick: [676, 1160] },
      { x: 1200, y: 470, chick: [1280, 560] }, { x: 2140, y: 1540, chick: [1960, 1420] },
    ],
    extractions: [{ id: 'A', name: '北岸登船梯', x: 2200, y: 120, r: 70 }, { id: 'B', name: '南门货运道', x: 2200, y: 1370, r: 78 }],
    enemySpots: [
      { type: 'chicken', x: 676, y: 910, n: 3 }, { type: 'chicken', x: 676, y: 1160, n: 2 },
      { type: 'bandit', x: 950, y: 852, n: 1 }, { type: 'bandit', x: 1100, y: 1240, n: 1 },
      { type: 'bandit', x: 1250, y: 620, n: 1 }, { type: 'armored', x: 1420, y: 1290, n: 1 },
      { type: 'harborBoss', x: 1536, y: 880, n: 1 }, { type: 'armored', x: 1810, y: 786, n: 1 },
      { type: 'bandit', x: 1950, y: 1130, n: 1 }, { type: 'lookout', x: 1960, y: 360, n: 1 },
      { type: 'bandit', x: 480, y: 240, n: 1 }, { type: 'lookout', x: 1540, y: 200, n: 1 },
      { type: 'armored', x: 1320, y: 150, n: 1 }, { type: 'bandit', x: 1400, y: 1530, n: 1 },
      { type: 'lookout', x: 1820, y: 1520, n: 1 },
      { type: 'shield', x: 1660, y: 940, n: 1 }, { type: 'shield', x: 1080, y: 1330, n: 1 },
      { type: 'hen', x: 1480, y: 1080, n: 1 }, { type: 'hen', x: 2050, y: 640, n: 1 },
    ],
    reinforce: [{ x: 1080, y: 1510 }, { x: 1264, y: 432 }, { x: 1900, y: 540 }, { x: 2050, y: 1130 }, { x: 900, y: 200 }, { x: 1600, y: 1520 }],
    zones: [
      { name: '货港入口', x: 0, y: 0, w: 520, h }, { name: '装卸通道', x: 520, y: 0, w: 660, h },
      { name: '中央装卸场', x: 1180, y: 0, w: 770, h }, { name: '外港闸口', x: 1950, y: 0, w: 450, h },
    ],
  }, 'harbor'));
}

function buildFoundry(): GameMap {
  const w = 2560, h = 1728;
  const rooms = buildRooms([
    { name: '分拣车间', x: 470, y: 380, w: 620, h: 980, floor: 'concrete', kind: 'rack',
      roofStyle: 'sawtooth',
      doors: [['n', 0.25], ['s', 0.7], ['e', 0.5]],
      parts: [['h', 500, 700, 220, 18], ['h', 830, 1000, 240, 18], ['v', 720, 420, 200, 18]],
      racks: [[730, 480, 214, 36], [730, 674, 214, 36], [730, 1100, 214, 36], [540, 1300, 210, 34], [758, 1200, 145, 24]],
      loot: [['toolbox', 0.22, 0.14], ['medbox', 0.78, 0.24], ['weaponcase', 0.3, 0.52], ['crate', 0.82, 0.9]] },
    { name: '炉前控制室', x: 1140, y: 540, w: 570, h: 660, floor: 'concrete',
      doors: [['w', 0.5], ['e', 0.35], ['s', 0.5]],
      parts: [['v', 1400, 613, 270, 24], ['h', 1480, 1080, 200, 20]],
      loot: [['pc', 0.16, 0.14], ['desktop', 0.31, 0.14], ['laptop', 0.24, 0.42], ['safe', 0.86, 0.22], ['medbox', 0.22, 0.6], ['weaponcase', 0.7, 0.52]] },
    { name: '主控室', x: 1980, y: 1020, w: 300, h: 250, floor: 'tile',
      roofStyle: 'flat',
      doors: [['w', 0.45], ['n', 0.6]],
      parts: [['v', 2070, 1040, 80, 16]],
      loot: [['pc', 0.12, 0.86], ['pc', 0.62, 0.86], ['laptop', 0.37, 0.52], ['safe', 0.94, 0.62]] },
    { name: '铸模仓库', x: 1944, y: 480, w: 310, h: 240, floor: 'concrete',
      doors: [['s', 0.4], ['w', 0.6]],
      racks: [[2010, 540, 180, 26], [2110, 660, 86, 26]],
      loot: [['weaponcase', 0.1, 0.14], ['crate', 0.9, 0.14], ['toolbox', 0.3, 0.9]] },
    { name: '备件库', x: 350, y: 100, w: 300, h: 210, floor: 'concrete', doors: [['s', 0.5], ['e', 0.5]], racks: [[390, 160, 170, 24], [405, 220, 155, 24]], loot: [['toolbox', 0.1, 0.14], ['weaponcase', 0.9, 0.14], ['crate', 0.5, 0.9]] },
    { name: '机车库', x: 1560, y: 100, w: 330, h: 220, floor: 'concrete', doors: [['s', 0.45], ['w', 0.6]], parts: [['v', 1720, 120, 90, 16]], loot: [['crate', 0.15, 0.3], ['safe', 0.85, 0.85], ['medbox', 0.5, 0.85]] },
    { name: '炉渣堆场', x: 1120, y: 1480, w: 340, h: 190, floor: 'concrete', doors: [['n', 0.5], ['e', 0.5]], racks: [[1175, 1550, 195, 24]], loot: [['crate', 0.2, 0.2], ['duffel', 0.85, 0.25], ['safe', 0.5, 0.85]] },
  ]);
  const extraCover: Cover[] = [
    ['wall', 1140, 570, 28, 180], ['wall', 1140, 985, 28, 180],
    ['wall', 1710, 660, 28, 60], ['wall', 1710, 960, 28, 120],
    ['wall', 1944, 665, 24, 230], ['wall', 1944, 1020, 24, 90],
    ['wall', 2248, 1084, 24, 160],
    ['train', 1600, 1420, 200, 60], ['cargo', 640, 250, 180, 58],
    // northern service road — tanks and barriers
    ['cargo', 900, 120, 190, 56], ['cargo', 1320, 150, 160, 54], ['cargo', 2060, 120, 180, 56],
    ['wall', 240, 350, 20, 110], ['wall', 2280, 360, 20, 120],
    // southern slag yard — machinery & barriers
    ['sandbag', 400, 1536, 190, 26], ['cargo', 1620, 1540, 180, 58], ['cargo', 2140, 1520, 180, 58],
    ['wall', 980, 1520, 18, 120],
    // foundry dressing: safety rails (vehicles/tanks now rendered as scenery props)
    ['fence', 240, 620, 16, 200], ['fence', 2380, 620, 16, 200],
  ];
  const props: SceneryProp[] = [
    // 厂区车辆：复用旧 car 点位，横放 PI/2
    { kind: 'freight_boxcar', x: 430, y: 1398, rot: 0, scale: 1 },
    { kind: 'freight_flatcar', x: 620, y: 1398, rot: 0, scale: 1 },
    { kind: 'freight_boxcar', x: 2010, y: 1450, rot: 0, scale: 1 },
    { kind: 'dump_truck', x: 380, y: 1640, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'flatbed', x: 1848, y: 1452, rot: Math.PI / 2, scale: 1.0, americanRig: true },
    { kind: 'container_truck', x: 2324, y: 950, rot: 0, scale: 1.0, americanRig: true },
    { kind: 'delivery_truck', x: 978, y: 228, rot: Math.PI / 2, scale: 1.0, americanRig: true },
    // 厂区设施：原 pump 点位改为油桶组
    { kind: 'barrels', x: 1022, y: 543, scale: 1.0, rot: 0 },
    { kind: 'barrels', x: 1960, y: 943, scale: 1.0, rot: 0 },
    { kind: 'crane', x: 409, y: 371, scale: 1.1, rot: 0 },
    { kind: 'vending_machine', x: 2062, y: 1066, rot: 0, scale: 0.8 },
    // 车间外的工作台、石阶与料箱堆
    { kind: 'metal_workbench', x: 1004, y: 302, rot: 0, scale: 0.85 },
    { kind: 'stone_steps', x: 1240, y: 1392, rot: 0, scale: 0.9 },
    { kind: 'crate_stack', x: 1782, y: 1180, rot: 0, scale: 0.95 },
    // Quick landmarks in local map coordinates.
    { kind: 'furnace_vent', x: 1000, y: 760, rot: 0, scale: 1 },
    { kind: 'furnace_vent', x: 1880, y: 840, rot: 0, scale: 1 },
    { kind: 'pipe_run', x: 1430, y: 1150, rot: 0, scale: 1.1 },
    { kind: 'pipe_run', x: 2110, y: 820, rot: Math.PI/2, scale: 1 },
    { kind: 'cargo_net', x: 2010, y: 1395, rot: 0, scale: 0.9 },
    { kind: 'ingot_stack', x: 2040, y: 618, rot: 0, scale: 1 },
    { kind: 'ingot_stack', x: 1250, y: 1250, rot: 0, scale: 0.95 },
    { kind: 'fuel_tank', x: 2400, y: 1100, rot: Math.PI/2, scale: 1 },
    // Quick foundry service props.
    { kind: 'water_bucket', x: 1030, y: 440, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1140, y: 430, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 1720, y: 420, rot: 0, scale: 1 },
    // 原料从分拣车间的输送带进入冲压位，炉前车间熔铸，成品送至铸模仓库。
    { kind: 'factory_conveyor', x: 824, y: 580, rot: 0, scale: 1 },
    { kind: 'factory_press', x: 900, y: 895, rot: 0, scale: 1 },
    { kind: 'plush_crucible', x: 1492, y: 725, rot: 0, scale: 1 },
    { kind: 'factory_switchboard', x: 1354, y: 1015, rot: 0, scale: 1 },
    { kind: 'gear_cluster', x: 1620, y: 1300, rot: 0, scale: 1 },
    { kind: 'gear_cluster', x: 1900, y: 740, rot: 0, scale: 1 },
    { kind: 'gear_cluster', x: 2230, y: 930, rot: 0, scale: 1 },
  ];
  return foundryEastYard(withBiomeArt({
    w, h, props,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], [], [[830, 795], [1030, 985], [1245, 840], [1600, 1035], [1820, 845], [2150, 980], [760, 1300], [1880, 1180]]),
    floors: [
      ...rooms.floors,
      { name: '炉前广场', type: 'concrete', x: 1110, y: 530, w: 650, h: 660, roofed: false },
      { name: '北检修道', type: 'concrete', x: 200, y: 120, w: 1000, h: 160, roofed: false },
      { name: '南炉渣区', type: 'concrete', x: 1050, y: 1500, w: 900, h: 160, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 80, 5)], trees: [], water: [],
    roads: [
      [100, 330, 1290, 330, 1290, 360, 2460, 360],
      [100, 1525, 2460, 1525],
      [300, 330, 300, 1525],
      [1290, 360, 1290, 490, 1748, 490, 1748, 1525],
      [2330, 360, 2330, 1525],
    ],
    pads: [{ type: 'base', x: 375, y: 300, w: 1940, h: 1080 }, ...rooms.pads, { type: 'platform', x: 2180, y: 1365, w: 290, h: 145 }],
    tracks: [1398, 1450],
    containers: [
      ...rooms.containers,
      { type: 'medbox', x: 312, y: 515 }, { type: 'crate', x: 379, y: 1197 },
      { type: 'weaponcase', x: 958, y: 1060 }, { type: 'medbox', x: 1250, y: 710 }, { type: 'safe', x: 1560, y: 1040 },
      { type: 'weaponcase', x: 2160, y: 850 }, { type: 'crate', x: 2060, y: 1440 }, { type: 'duffel', x: 1780, y: 1400 },
      { type: 'crate', x: 780, y: 250, fixedItem: 'ak' }, { type: 'toolbox', x: 1400, y: 220, fixedItem: 'dmr' }, { type: 'medbox', x: 2200, y: 230, fixedItem: 'lmg' },
      { type: 'crate', x: 560, y: 1580 }, { type: 'weaponcase', x: 1480, y: 1580, fixedItem: 'sniper' }, { type: 'safe', x: 2050, y: 1590, fixedItem: 'ak' },
      { type: 'vending', x: 2062, y: 1066 }, { type: 'treasure_chest', x: 900, y: 1540 }, { type: 'coin_pile', x: 1870, y: 1570 },
    ],
    spawns: [
      { x: 144, y: 490, chick: [630, 840] }, { x: 144, y: 1260, chick: [650, 1235] },
      { x: 760, y: 120, chick: [840, 250] }, { x: 2340, y: 1560, chick: [2120, 1430] },
    ],
    extractions: [{ id: 'A', name: '冷却塔侧门', x: 2330, y: 310, r: 82 }, { id: 'B', name: '铁路装运口', x: 2330, y: 1420, r: 82 }],
    enemySpots: [
      { type: 'chicken', x: 630, y: 840, n: 2 }, { type: 'bandit', x: 650, y: 1235, n: 1 },
      { type: 'armored', x: 942, y: 560, n: 1 }, { type: 'bandit', x: 1005, y: 1280, n: 1 },
      { type: 'bandit', x: 830, y: 1160, n: 1 }, { type: 'armored', x: 1580, y: 1220, n: 1 },
      { type: 'foundryBoss', x: 1490, y: 875, n: 1 }, { type: 'elite', x: 1520, y: 458, n: 1 },
      { type: 'elite', x: 1845, y: 995, n: 1 }, { type: 'armored', x: 2320, y: 1180, n: 1 },
      { type: 'lookout', x: 2140, y: 383, n: 1 }, { type: 'lookout', x: 2160, y: 1480, n: 1 },
      { type: 'bandit', x: 500, y: 220, n: 1 }, { type: 'armored', x: 1420, y: 200, n: 1 },
      { type: 'elite', x: 1750, y: 210, n: 1 }, { type: 'bandit', x: 1500, y: 1560, n: 1 },
      { type: 'armored', x: 2250, y: 1550, n: 1 },
      { type: 'shield', x: 1580, y: 660, n: 1 }, { type: 'shield', x: 1180, y: 1280, n: 1 },
      { type: 'hen', x: 1700, y: 1250, n: 1 }, { type: 'hen', x: 720, y: 700, n: 1 },
    ],
    reinforce: [{ x: 820, y: 240 }, { x: 995, y: 1560 }, { x: 1760, y: 550 }, { x: 2020, y: 1350 }, { x: 1000, y: 180 }, { x: 1700, y: 1560 }],
    zones: [
      { name: '工厂外门', x: 0, y: 0, w: 530, h }, { name: '分拣车间', x: 530, y: 0, w: 590, h },
      { name: '炉前广场', x: 1120, y: 0, w: 660, h }, { name: '控制室与装运区', x: 1780, y: 0, w: 780, h },
    ],
  }, 'foundry'));
}

/** 腐叶孵化场：四门别墅联通金羽步行街，八间商铺保留搜刮与穿街路线。 */
function buildHatchery(): GameMap {
  const villa = { x: 966, y: 570, w: 540, h: 428 };
  const w = 2300, h = 1600;
  const water = [
    { x: 900, y: 80, r: 0, w: 420, h: 150 },
    { x: 1900, y: 1450, r: 0, w: 380, h: 130 },
  ];
  const rooms = buildRooms([
    // A clear E/W gallery lines up with the original y=760 avenue. Leave both side exits boss-width.
    { name: '鸭后别墅', ...villa, floor: 'tile', doorWidth: 160,
      doors: [['n', .5], ['s', .5], ['w', 190 / villa.h], ['e', 190 / villa.h]] },
    { name: '麦香面包房', x: 300, y: 250, w: 520, h: 360, floor: 'wood', roofStyle: 'rounded', doors: [['s', 0.5], ['e', 0.7]],
      parts: [['h', 340, 420, 240, 16]], loot: [['crate', 0.2, 0.25], ['toolbox', 0.75, 0.3], ['medbox', 0.5, 0.85]] },
    { name: '琥珀钟表店', x: 1060, y: 182, w: 300, h: 240, floor: 'tile', roofStyle: 'flat', doors: [['s', 0.5], ['w', 0.5]],
      loot: [['pc', 0.15, 0.2], ['desktop', 0.4, 0.2], ['laptop', 0.34, 0.64], ['safe', 0.85, 0.25], ['medbox', 0.25, 0.8]] },
    { name: '花芽花铺', x: 1750, y: 280, w: 360, h: 260, floor: 'wood', doors: [['s', 0.45], ['w', 0.6]],
      racks: [[1800, 340, 170, 22], [1800, 400, 170, 22]], loot: [['crate', 0.2, 0.2], ['weaponcase', 0.8, 0.2], ['duffel', 0.5, 0.85]] },
    { name: '可可咖啡馆', x: 330, y: 1120, w: 280, h: 230, floor: 'wood', doors: [['n', 0.5], ['e', 0.5]],
      loot: [['toolbox', 0.2, 0.2], ['medbox', 0.8, 0.8]] },
    { name: '绒线裁缝铺', x: 1150, y: 1180, w: 320, h: 220, floor: 'concrete', doors: [['n', 0.4], ['w', 0.5]],
      loot: [['weaponcase', 0.2, 0.25], ['crate', 0.8, 0.25], ['safe', 0.5, 0.8]] },
    { name: '糖果百货', x: 1830, y: 1030, w: 330, h: 250, floor: 'wood', doors: [['n', 0.5], ['w', 0.5]],
      loot: [['medbox', 0.2, 0.2], ['crate', 0.8, 0.3], ['duffel', 0.5, 0.85]] },
    { name: '薄荷书屋', x: 1430, y: 150, w: 260, h: 220, floor: 'tile', doors: [['s', 0.5], ['w', 0.5]],
      racks: [[1460, 210, 150, 20]], loot: [['pc', 0.2, 0.2], ['medbox', 0.75, 0.3], ['weaponcase', 0.5, 0.8]] },
    { name: '纽扣帽店', x: 620, y: 1400, w: 300, h: 170, floor: 'wood', doors: [['n', 0.5], ['e', 0.5]],
      loot: [['crate', 0.2, 0.25], ['duffel', 0.8, 0.3], ['medbox', 0.5, 0.8]] },
  ]);
  const extraCover: Cover[] = [
    ['sandbag', 1750, 1345, 180, 25],
    ['fence', 240, 650, 16, 180], ['fence', 2160, 650, 16, 180],
    ['fence', 700, 1160, 16, 140],
  ];
  const props: SceneryProp[] = [
    { kind: 'rowboat', x: 960, y: 85, rot: 0, scale: 0.9 },
    { kind: 'barrels', x: 1010, y: 1120, scale: 1.0, rot: 0 },
    { kind: 'bench_park', x: 2040, y: 900, scale: 1, rot: 0 },
    { kind: 'vending_machine', x: 1266, y: 266, rot: 0, scale: 0.8 },
    { kind: 'potted_flower', x: 1020, y: 620, rot: 0, scale: .95 },
    { kind: 'crate_stack', x: 700, y: 500, rot: 0, scale: 0.75 },
    { kind: 'potted_flower', x: 760, y: 420, rot: 0, scale: .78 },
    { kind: 'potted_flower', x: 355, y: 520, rot: 0, scale: 0.75 },
    // 店前路灯、花盆和长椅避开主街中轴。
    { kind: 'berry_bush', x: 770, y: 670, rot: 0, scale: 0.95 },
    { kind: 'berry_bush', x: 1652, y: 1186, rot: 0, scale: 1.0 },
    { kind: 'thorn_bush', x: 986, y: 1180, rot: 0, scale: 1.0 },
    { kind: 'crate_stack', x: 1830, y: 902, rot: 0, scale: 0.95 },
    { kind: 'berry_bush', x: 2040, y: 420, rot: 0, scale: 0.9 },
    { kind: 'wood_steps', x: 760, y: 1480, rot: 0, scale: 0.85 },
    { kind: 'hay_bale', x: 1000, y: 1500, rot: 0, scale: 0.95 },
    // Quick landmarks in local map coordinates.
    { kind: 'cattail', x: 640, y: 60, rot: 0, scale: 1 },
    { kind: 'cattail', x: 1180, y: 40, rot: 0, scale: 0.9 },
    { kind: 'cattail', x: 1720, y: 1500, rot: 0, scale: 1 },
    { kind: 'cattail', x: 2080, y: 1330, rot: 0, scale: 0.9 },
    { kind: 'well', x: 560, y: 1010, rot: 0, scale: 1 },
    { kind: 'laundry_line', x: 440, y: 1220, rot: 0, scale: 1 },
    { kind: 'bus_stop', x: 350, y: 660, rot: 0, scale: 1 },
    // Quick bridge decks and village utilities use local-map coordinates;
    // reframeMap below adds (+350,+250) to every prop.
    { kind: 'wood_bridge', x: 900, y: 80, rot: Math.PI / 2, scale: 1, len: 200, width: 64 },
    { kind: 'wood_bridge', x: 1950, y: 1450, rot: Math.PI / 2, scale: 1, len: 220, width: 64 },
    { kind: 'water_bucket', x: 640, y: 1060, rot: 0, scale: 1 },
    { kind: 'water_bucket', x: 490, y: 1070, rot: 0, scale: 0.9 },
    { kind: 'street_lamp', x: 760, y: 470, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 487, y: 625, rot: 0, scale: .96 },
    { kind: 'street_lamp', x: 1935, y: 880, rot: 0, scale: .96 },
    { kind: 'potted_flower', x: 1095, y: 1030, rot: 0, scale: 1 },
    { kind: 'potted_flower', x: 1375, y: 1030, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 645, y: 886, rot: 0, scale: .94 },
    { kind: 'potted_flower', x: 573, y: 886, rot: 0, scale: 1 },
    { kind: 'potted_flower', x: 711, y: 886, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1540, y: 470, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 760, y: 1130, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1540, y: 1130, rot: 0, scale: 1 },
    { kind: 'mailbox', x: 60, y: 700, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 1400, y: 1355, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 1680, y: 870, rot: 0, scale: 1 },
    // 别墅东厢的眨眼巨蛋避开东西通廊，外围蘑菇小屋保留原孵化场轮廓。
    { kind: 'plush_giant_egg', x: 1390, y: 674, rot: 0, scale: 1 },
    { kind: 'plush_mushroom_house', x: 1410, y: 1610, rot: 0, scale: 1 },
    { kind: 'plush_mushroom_house', x: -35, y: 625, rot: -.42, scale: .78 },
    { kind: 'plush_mushroom_house', x: 2420, y: 400, rot: .55, scale: 1.15 },
    { kind: 'plush_mushroom_house', x: 1570, y: 1670, rot: -.25, scale: .84 },
    { kind: 'windmill_plush', x: 81, y: 1065, rot: .06, scale: .83, paint: '#826952' },
    { kind: 'hatchery_fuel_shop', x: 2350, y: 990, rot: 0, scale: 1 },
    { kind: 'hatchery_fuel_pumps', x: 2350, y: 1155, rot: 0, scale: 1 },
  ];
  const fields: Pad[] = [
    { type: 'field', x: -220, y: 760, w: 205, h: 234 },
    { type: 'field', x: -220, y: 1155, w: 265, h: 208 },
  ];
  const crops: Decor[] = [];
  for (const [index, field] of fields.entries()) {
    for (const y of fieldRows(field)) {
      for (let x = field.x + FIELD_INSET + 6; x < field.x + field.w - FIELD_INSET; x += 21) {
        crops.push({ x, y, t: 4, s: 5.6 + index, c: index * 3, rot: index * .7 });
      }
    }
  }
  const map = withBiomeArt(reframeMap({
    w, h, water, props,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], water, [[1180, 640], [1520, 1080], [820, 1300]]),
    floors: [
      ...rooms.floors,
      { name: '金羽步行街', type: 'concrete', x: 700, y: 600, w: 1200, h: 400, roofed: false },
      { name: '西街花广场', type: 'concrete', x: 110, y: 700, w: 420, h: 370, roofed: false },
    ],
    decor: [...rooms.decor, ...crops, ...scatterDecor(w, h, 85, 7, water)], trees: [], tracks: [],
    roads: [[80, 760, 880, 760], [1600, 760, 2220, 760],
      [880, 1094, 1600, 1094],
      [80, 1460, 540, 1460, 540, 1630, 1035, 1630, 1035, 1440, 1635, 1440, 1635, 1590, 2160, 1590, 2160, 1430, 2220, 1430],
      [880, 200, 880, 1330, 1035, 1330, 1035, 1440],
      [1710, 410, 1710, 650, 1600, 650, 1600, 1440],
      [470, 1085, 470, 1025, 300, 1025, 300, 760]],
    pads: [...rooms.pads, ...fields,
      { type: 'platform', x: 2100, y: 1420, w: 180, h: 110 },
      { type: 'fuel_yard', x: 2210, y: 915, w: 280, h: 305 }],
    containers: [
      ...rooms.containers,
      { type: 'crate', x: 780, y: 900 }, { type: 'medbox', x: 1120, y: 1060 }, { type: 'duffel', x: 1680, y: 1340 },
      { type: 'crate', x: 1000, y: 400, fixedItem: 'lmg' },
      { type: 'crate', x: 1280, y: 1300, fixedItem: 'm79' },
      { type: 'treasure_chest', x: 1420, y: 925 },
      { type: 'vending', x: 1266, y: 266 },       { type: 'treasure_chest', x: 900, y: 1460 }, { type: 'coin_pile', x: 1810, y: 1539 },
      { type: 'weaponcase', x: 1560, y: 330, fixedItem: 'm79' }, { type: 'medbox', x: 760, y: 1500 },
      { type: 'treasure_chest', x: 1040, y: 1520 },
    ],
    spawns: [
      { x: 110, y: 430, chick: [560, 760] }, { x: 560, y: 150, chick: [1200, 600] },
      { x: 2200, y: 520, chick: [1850, 760] }, { x: 200, y: 1500, chick: [700, 1360] },
    ],
    extractions: [{ id: 'A', name: '北岸小径', x: 120, y: 220, r: 72 }, { id: 'B', name: '东侧排水门', x: 2160, y: 1430, r: 72 }],
    enemySpots: [
      // Keep a full-size route through the court. The queen's 60-unit body is
      // wider than the regular enemy navigation margin.
      { type: 'broodQueen', x: 1230, y: 815, n: 1 },
      { type: 'chicken', x: 980, y: 760, n: 4 }, { type: 'chicken', x: 1720, y: 880, n: 3 },
      { type: 'hen', x: 760, y: 900, n: 1 }, { type: 'hen', x: 1600, y: 980, n: 1 },
      { type: 'bandit', x: 700, y: 650, n: 1 }, { type: 'bandit', x: 1550, y: 700, n: 1 },
      { type: 'bandit', x: 1950, y: 880, n: 1 }, { type: 'armored', x: 1080, y: 960, n: 1 },
      { type: 'elite', x: 1750, y: 620, n: 1 }, { type: 'elite', x: 500, y: 1200, n: 1 },
      { type: 'shield', x: 1350, y: 1080, n: 1 }, { type: 'lookout', x: 2000, y: 1250, n: 1 },
      { type: 'bandit', x: 420, y: 500, n: 1 }, { type: 'armored', x: 1900, y: 1200, n: 1 },
      { type: 'elite', x: 1560, y: 300, n: 1 }, { type: 'shield', x: 760, y: 1500, n: 1 },
      { type: 'hen', x: 2000, y: 420, n: 1 }, { type: 'bandit', x: 660, y: 1490, n: 1 },
    ],
    reinforce: [{ x: 150, y: 900 }, { x: 560, y: 150 }, { x: 2000, y: 220 }, { x: 2150, y: 900 }, { x: 400, y: 1480 }, { x: 1700, y: 1500 }, { x: 1150, y: 1400 }, { x: 1560, y: 300 }, { x: 780, y: 1530 }, { x: 2050, y: 420 }],
    zones: [
      // Zone lookup takes the first match. Resolve landmarks before broad districts.
      { name: '鸭后别墅', ...villa },
      { name: '薄荷书屋', x: 1430, y: 150, w: 260, h: 220 },
      { name: '帽店后巷', x: 620, y: 1400, w: 300, h: 170 },
      { name: '北岸商埠', x: -350, y: -250, w: 3000, h: 500 },
      { name: '西街集市', x: -350, y: 250, w: 1200, h: 650 },
      { name: '金羽步行街', x: 850, y: 250, w: 900, h: 650 },
      { name: '糖果百货', x: 1750, y: 250, w: 900, h: 650 },
      { name: '南街商坊', x: -350, y: 900, w: 3000, h: 950 },
    ],
  }, 350, 250, 3000, 2100), 'hatchery');
  return dressHatcheryRoseGarden(dressWetlands(map, overlapsRoad, propBox, mulberry32(84519)));
}

/** 霜锋哨站：两名首领分守冻土广场两端，冰湖把战场切成两条推进路线。 */
function buildOutpost(): GameMap {
  const w = 2600, h = 1700;
  const armor: VehicleSpot[] = [
    { kind: 'tank', x: 340, y: 1025, heading: -Math.PI / 2, hostile: true },
    { kind: 'btr', x: 2050, y: 1005, heading: 3 * Math.PI / 4, hostile: true },
    { kind: 'gunshipHelicopter', x: 2540, y: 902, heading: Math.PI / 2, paint: '#697767' },
  ];
  const armorGuards: EnemySpot[] = [
    { type: 'armored', x: 185, y: 900, n: 1 }, { type: 'shield', x: 345, y: 900, n: 1 },
    { type: 'bandit', x: 445, y: 900, n: 1 }, { type: 'elite', x: 465, y: 1040, n: 1 },
    { type: 'bandit', x: 190, y: 1060, n: 1 }, { type: 'shield', x: 245, y: 1150, n: 1 },
    { type: 'elite', x: 520, y: 1090, n: 1 }, { type: 'armored', x: 175, y: 1190, n: 1 },
    { type: 'armored', x: 1945, y: 975, n: 1 }, { type: 'shield', x: 2055, y: 880, n: 1 },
    { type: 'bandit', x: 2175, y: 875, n: 1 }, { type: 'elite', x: 2130, y: 920, n: 1 },
    { type: 'bandit', x: 2180, y: 985, n: 1 }, { type: 'shield', x: 2155, y: 1085, n: 1 },
    { type: 'elite', x: 2105, y: 1120, n: 1 }, { type: 'armored', x: 2015, y: 1120, n: 1 },
  ];
  const rooms = buildRooms([
    { name: '冰封机库', x: 300, y: 300, w: 560, h: 380, floor: 'concrete', doors: [['s', 0.4], ['e', 0.6], ['n', 0.5]],
      roofStyle: 'rounded',
      racks: [[370, 360, 200, 24], [370, 430, 200, 24]], loot: [['crate', 0.15, 0.2], ['weaponcase', 0.8, 0.2], ['medbox', 0.5, 0.85]] },
    // 夹道仅宽 20；东门正对观测所西门，形成贯通通路（平移后中心 y=530）。
    { name: '雷达站', x: 1100, y: 180, w: 380, h: 300, floor: 'tile', doors: [['s', 0.5], ['w', 0.5], ['e', 1 / 3]],
      loot: [['pc', 0.18, 0.2], ['desktop', 0.38, 0.2], ['laptop', 0.55, 0.62], ['safe', 0.85, 0.25], ['toolbox', 0.3, 0.85]] },
    { name: '北兵营', x: 1750, y: 250, w: 420, h: 300, floor: 'wood', doors: [['s', 0.5], ['w', 0.6]],
      loot: [['duffel', 0.2, 0.25], ['crate', 0.8, 0.3], ['medbox', 0.5, 0.85]] },
    { name: '补给仓', x: 350, y: 1120, w: 380, h: 300, floor: 'concrete', doors: [['n', 0.5], ['e', 0.5]],
      racks: [[400, 1180, 180, 22], [400, 1250, 180, 22]], loot: [['weaponcase', 0.15, 0.2], ['safe', 0.85, 0.25], ['crate', 0.5, 0.85]] },
    { name: '指挥所', x: 1150, y: 1080, w: 440, h: 340, floor: 'concrete', doors: [['n', 0.4], ['w', 0.5], ['e', 0.5]],
      roofStyle: 'flat',
      parts: [['v', 1330, 1140, 160, 20]], loot: [['pc', 0.15, 0.2], ['pc', 0.55, 0.2], ['laptop', 0.36, 0.62], ['safe', 0.85, 0.8]] },
    { name: '南机修库', x: 1900, y: 1150, w: 400, h: 300, floor: 'concrete', doors: [['n', 0.5], ['w', 0.5]],
      loot: [['weaponcase', 0.2, 0.2], ['crate', 0.8, 0.3], ['medbox', 0.5, 0.85]] },
    { name: '冰塔观测所', x: 1500, y: 160, w: 220, h: 240, floor: 'tile', doors: [['s', 0.5], ['w', 0.5]],
      loot: [['pc', 0.2, 0.2], ['toolbox', 0.69, 0.3], ['safe', 0.5, 0.8]] },
    { name: '雪下军械库', x: 780, y: 1460, w: 320, h: 200, floor: 'concrete', doors: [['n', 0.5], ['e', 0.5]],
      racks: [[810, 1610, 160, 20]], loot: [['weaponcase', 0.2, 0.25], ['medbox', 0.8, 0.3], ['crate', 0.5, 0.8]] },
  ]);
  const extraCover: Cover[] = [
    ['cargo', 550, 760, 200, 64], ['cargo', 1250, 760, 220, 64], ['cargo', 1650, 620, 180, 60],
    ['cargo', 2370, 1620, 200, 60], ['sandbag', 450, 966, 190, 26], ['cargo', 1000, 1250, 190, 58],
    ['cargo', 2100, 1350, 180, 58], ['wall', 1450, 720, 20, 140], ['wall', 1450, 960, 20, 140],
    ['wall', 2350, 500, 18, 160], ['fence', 250, 800, 16, 180], ['fence', 2480, 1050, 16, 180],
    ['wall', 1000, 620, 18, 120], ['wall', 1550, 620, 18, 120],
    ['cargo', 830, 1040, 170, 56], ['cargo', 2300, 620, 160, 56],
    ['fence', 1320, 1480, 16, 140], ['fence', 2480, 1400, 16, 140],
  ];
  const props: SceneryProp[] = [
    { kind: 'dump_truck', x: 90, y: 1290, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'container_truck', x: 1710, y: 1760, rot: Math.PI / 2, scale: 1.0, americanRig: true },
    { kind: 'pickup_truck', x: 2010, y: 200, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'barrels', x: 1180, y: 700, scale: 1.0, rot: 0 },
    { kind: 'crane', x: 2350, y: 1350, scale: 1.1, rot: 0 },
    { kind: 'vending_machine', x: 670, y: 346, rot: 0, scale: 0.8 },
    // 冰灯原先落在冰封机库东门洞里被自动挪进雪丘东半，这次直接authored到雪丘东南角（雪人下方）。
    { kind: 'ice_beacon', x: 1100, y: 622, rot: 0, scale: 0.95 },
    // 霜羽元帅雪丘地标：毛绒雪人站在雷达站南墙下、冰晶柱西侧。
    { kind: 'plush_snowman', x: 1115, y: 530, rot: 0, scale: 1 },
    // 铁壁擂台东场的冰灯：原位置压在路上又被 BTR 预留框顶回南场中央，这次直接authored到东场北沿。
    { kind: 'ice_beacon', x: 2020, y: 830, rot: 0, scale: 1.0 },
    { kind: 'bed', x: 730, y: 560, rot: 0, scale: 0.78 },
    // 冻土广场的休整点、石阶与料箱
    { kind: 'stone_steps', x: 1260, y: 1010, rot: 0, scale: 0.9 },
    { kind: 'crate_stack', x: 1660, y: 1304, rot: 0, scale: 0.95 },
    { kind: 'metal_workbench', x: 1660, y: 1410, rot: Math.PI / 2, scale: 0.85 },
    { kind: 'wood_bench', x: 842, y: 1062, rot: 0, scale: 0.86 },
    { kind: 'ice_beacon', x: 1600, y: 280, rot: 0, scale: 1.0 },
    { kind: 'metal_workbench', x: 950, y: 1560, rot: Math.PI / 2, scale: 0.85 },
    { kind: 'crate_stack', x: 2280, y: 1360, rot: 0, scale: 0.95 },
    // 铁壁擂台东场东北角的石阶（原位置一半压进南机修库西墙）。
    { kind: 'stone_steps', x: 2240, y: 830, rot: 0, scale: 0.9 },
    // 铁壁统领擂台地标：冰雕鸭立在南场西北入口、沙袋墙前、元帅西侧。
    { kind: 'ice_duck', x: 1733, y: 942, rot: 0, scale: 1 },
    { kind: 'wood_bench', x: 1080, y: 1500, rot: 0, scale: 0.86 },
    // 双首领战场的程序化氛围道具：冰块、冰晶、停机坪上的战机与熔岩裂隙
    { kind: 'fighter_jet', x: 2240, y: 320, rot: -0.12, scale: 0.95 },
    { kind: 'ice_block', x: 520, y: 1480, rot: 0.18, scale: 1.0 },
    { kind: 'ice_block', x: 240, y: 1320, rot: -0.24, scale: 0.9 },
    { kind: 'ice_crystal', x: 1320, y: 120, rot: 0.1, scale: 1.05 },
    // Quick landmarks in local map coordinates.
    { kind: 'frost_pylon', x: 1440, y: 560, rot: 0, scale: 1 },
    { kind: 'snow_drift', x: 1400, y: 1480, rot: -.16, scale: 1 },
    { kind: 'snow_drift', x: 2440, y: 200, rot: .1, scale: 1 },
    { kind: 'frost_pylon', x: 1950, y: 880, rot: 0, scale: 0.95 },
    { kind: 'frost_pylon', x: 2420, y: 1100, rot: 0, scale: 0.95 },
    { kind: 'radar_station', x: 1290, y: 330, rot: 0, scale: 1 },
    { kind: 'missile_rack', x: 2120, y: 1250, rot: 0, scale: 1 },
    { kind: 'missile_rack', x: 640, y: 1250, rot: 0, scale: 1 },
    { kind: 'sandbag_wall', x: 1698, y: 880, rot: 0, scale: 1 },
    { kind: 'checkpoint_gate', x: 1510, y: 1020, rot: Math.PI / 2, scale: 1 },
    { kind: 'water_barrier', x: 1510, y: 1130, rot: Math.PI / 2, scale: 1 },
    { kind: 'striped_barricade', x: 1810, y: 1060, rot: 0, scale: .9 },
    { kind: 'frost_watchtower', x: 2580, y: 110, rot: 0, scale: 1 },
    { kind: 'frost_bunker', x: 2560, y: 1430, rot: 0, scale: 1 },
  ];
  return withBiomeArt(reframeMap({
    w, h, water: [], props, vehicleSpots: armor,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], [], [[1180, 1000], [1620, 860], [2050, 1080], [600, 1320]]),
    floors: [
      ...rooms.floors,
      { name: '冰封中庭东场', type: 'concrete', x: 1120, y: 700, w: 780, h: 340, roofed: false },
      { name: '冰封中庭南岸', type: 'concrete', x: 900, y: 950, w: 220, h: 90, roofed: false },
      { name: '霜羽元帅雪丘', type: 'concrete', x: 700, y: 430, w: 500, h: 280, roofed: false },
      { name: '铁壁统领擂台东场', type: 'concrete', x: 1950, y: 840, w: 300, h: 440, roofed: false },
      { name: '铁壁统领擂台南场', type: 'concrete', x: 1690, y: 940, w: 260, h: 340, roofed: false },
      { name: '西侧冻土路', type: 'concrete', x: 120, y: 700, w: 400, h: 380, roofed: false },
      { name: '东侧广场', type: 'concrete', x: 1900, y: 960, w: 560, h: 160, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 95, 11)], trees: [], tracks: [],
    roads: [[80, 720, 2520, 720], [80, 1020, 2520, 1020], [925, 120, 925, 1410],
      [1460, 535, 1650, 535, 1650, 1650], [2350, 300, 2350, 1450]],
    pads: [...rooms.pads, { type: 'platform', x: 2320, y: 180, w: 210, h: 130 }, { type: 'base', x: 1120, y: 700, w: 780, h: 340 },
      { type: 'frozen_soil', x: 690, y: 735, w: 420, h: 195 },
      { type: 'platform', x: 2390, y: 754, w: 218, h: 211 },
      { type: 'helipad', x: 2395, y: 756, w: 160, h: 160 },
      { type: 'runway', x: 2632, y: 540, w: 164, h: 1090 }],
    containers: [
      ...rooms.containers,
      { type: 'crate', x: 760, y: 1050 }, { type: 'medbox', x: 1300, y: 1400 }, { type: 'duffel', x: 2200, y: 1000 },
      { type: 'weaponcase', x: 1360, y: 420, fixedItem: 'sniper' },
      { type: 'safe', x: 2100, y: 1270, fixedItem: 'ak' },
      { type: 'crate', x: 500, y: 1200, fixedItem: 'm79' },
      { type: 'vending', x: 670, y: 346 }, { type: 'treasure_chest', x: 1220, y: 1450 }, { type: 'coin_pile', x: 900, y: 1460 },
      { type: 'weaponcase', x: 1600, y: 280, fixedItem: 'm79' }, { type: 'medbox', x: 955, y: 1525 },
      { type: 'treasure_chest', x: 1100, y: 1600 },
    ],
    spawns: [
      { x: 110, y: 520, chick: [600, 960] }, { x: 1200, y: 100, chick: [1300, 600] },
      { x: 2500, y: 380, chick: [2100, 700] }, { x: 180, y: 1570, chick: [700, 1360] },
    ],
    extractions: [{ id: 'A', name: '北岭撤离台', x: 2430, y: 170, r: 76 }, { id: 'B', name: '南岭运输口', x: 2430, y: 1500, r: 76 }],
    enemySpots: [
      ...armorGuards,
      { type: 'frostMarshal', x: 980, y: 600, n: 1 }, { type: 'ironGuard', x: 1800, y: 1010, n: 1 },
      { type: 'chicken', x: 600, y: 960, n: 3 }, { type: 'chicken', x: 1900, y: 700, n: 3 },
      { type: 'bandit', x: 620, y: 700, n: 1 }, { type: 'bandit', x: 1300, y: 620, n: 1 },
      { type: 'bandit', x: 1650, y: 1080, n: 1 }, { type: 'bandit', x: 2200, y: 920, n: 1 },
      { type: 'elite', x: 1520, y: 880, n: 1 }, { type: 'elite', x: 2120, y: 1380, n: 1 },
      { type: 'armored', x: 1180, y: 900, n: 1 }, { type: 'armored', x: 1980, y: 1180, n: 1 },
      { type: 'shield', x: 1080, y: 1180, n: 1 }, { type: 'shield', x: 1720, y: 720, n: 1 },
      { type: 'hen', x: 1450, y: 1300, n: 1 }, { type: 'hen', x: 700, y: 1320, n: 1 },
      { type: 'lookout', x: 2150, y: 150, n: 1 }, { type: 'lookout', x: 2300, y: 1550, n: 1 },
      { type: 'elite', x: 1600, y: 300, n: 1 }, { type: 'shield', x: 900, y: 1560, n: 1 },
      { type: 'armored', x: 2200, y: 600, n: 1 }, { type: 'bandit', x: 1000, y: 1500, n: 1 },
    ],
    reinforce: [{ x: 150, y: 950 }, { x: 780, y: 120 }, { x: 1500, y: 150 }, { x: 2500, y: 700 }, { x: 2450, y: 1180 }, { x: 1000, y: 1580 }, { x: 1900, y: 1600 }, { x: 1600, y: 300 }, { x: 950, y: 1600 }, { x: 2250, y: 600 }],
    zones: [
      { name: '北缘雷达雪坡', x: -300, y: -250, w: 3200, h: 650 },
      { name: '西侧机库与元帅雪丘', x: -300, y: 400, w: 1200, h: 1050 },
      { name: '冻土中央走廊', x: 900, y: 400, w: 900, h: 1050 },
      { name: '铁壁擂台与东哨所', x: 1800, y: 400, w: 1100, h: 1050 },
      { name: '南侧运输坡', x: -300, y: 1450, w: 3200, h: 500 },
      { name: '冰塔观测哨', x: 1400, y: 150, w: 500, h: 500 },
      { name: '雪下军械库', x: 650, y: 1400, w: 650, h: 450 },
    ],
  }, 300, 250, 3200, 2200), 'outpost');
}

/**
 * 冰火空军基地（Quick 附加战区）：北侧机库与塔台、横贯全图的跑道、
 * 南侧熔岩焦土与冰霜雪原。三处候选撤离点当局启用两处，烈焰王牌与
 * 冰霜雷达官分守西南熔岩区和东南雪原，双首领同场、独立交战。
 */
function buildAirbase(): GameMap {
  const w = 2700, h = 1800;
  const rooms = buildRooms([
    { name: '西翼机库', x: 260, y: 260, w: 520, h: 340, floor: 'concrete', doors: [['s', 0.5], ['e', 0.6]],
      racks: [[320, 320, 200, 24]],
      loot: [['weaponcase', 0.2, 0.25], ['crate', 0.8, 0.25], ['medbox', 0.5, 0.85]] },
    { name: '塔台', x: 1180, y: 180, w: 300, h: 260, floor: 'tile', doors: [['s', 0.5], ['w', 0.5]],
      loot: [['pc', 0.2, 0.25], ['desktop', 0.5, 0.25], ['laptop', 0.4, 0.7], ['safe', 0.85, 0.3]] },
    { name: '东翼机库', x: 1900, y: 260, w: 520, h: 340, floor: 'concrete', doors: [['s', 0.5], ['w', 0.6]],
      racks: [[1960, 320, 200, 24]],
      loot: [['weaponcase', 0.2, 0.25], ['crate', 0.8, 0.25], ['medbox', 0.5, 0.85]] },
    { name: '熔岩油库', x: 360, y: 1140, w: 360, h: 260, floor: 'concrete', doors: [['n', 0.5], ['e', 0.5]],
      loot: [['crate', 0.2, 0.25], ['duffel', 0.8, 0.3], ['safe', 0.5, 0.85]] },
    { name: '冰封雷达站', x: 1980, y: 1140, w: 360, h: 260, floor: 'tile', doors: [['n', 0.5], ['w', 0.5]],
      loot: [['pc', 0.2, 0.25], ['toolbox', 0.8, 0.3], ['safe', 0.5, 0.85]] },
    { name: '指挥掩体', x: 1120, y: 1160, w: 440, h: 260, floor: 'concrete', doors: [['n', 0.5], ['w', 0.5], ['e', 0.5]],
      loot: [['safe', 0.15, 0.25], ['weaponcase', 0.85, 0.25], ['laptop', 0.5, 0.7]] },
  ]);
  const extraCover: Cover[] = [
    ['cargo', 880, 700, 200, 64], ['cargo', 1620, 700, 200, 64], ['wall', 1320, 600, 20, 160],
    ['cargo', 600, 900, 180, 58], ['cargo', 1900, 900, 180, 58], ['sandbag', 1200, 1015, 180, 26],
    ['fence', 200, 700, 16, 200], ['fence', 2480, 700, 16, 200],
    ['wall', 880, 1300, 18, 160], ['wall', 1820, 1300, 18, 160],
  ];
  const props: SceneryProp[] = [
    { kind: 'container_truck', x: 1850, y: 985, rot: Math.PI / 2, scale: .86, americanRig: true },
    { kind: 'dump_truck', x: 1885, y: 670, rot: Math.PI / 2, scale: .95, americanRig: true },
    // 停机坪上的战机与滑行道残机
    { kind: 'fighter_jet_parked', x: 415, y: 453, rot: Math.PI, scale: 1.1 },
    { kind: 'fighter_jet_parked', x: 2260, y: 453, rot: Math.PI, scale: 1.1 },
    { kind: 'fighter_jet_parked', x: 635, y: 665, rot: 0, scale: 1.1 },
    { kind: 'fighter_jet_parked', x: 2280, y: 665, rot: 0, scale: 1.1 },
    { kind: 'fighter_jet_parked', x: 1080, y: 630, rot: 0, scale: 1.1 },
    { kind: 'fighter_jet_parked', x: 820, y: 980, rot: Math.PI, scale: 1 },
    { kind: 'fighter_jet_parked', x: 2250, y: 1000, rot: Math.PI, scale: 1 },
    // 西侧停机坪与中央停车场撤离点
    { kind: 'parked_jeep', x: 1790, y: 1060, rot: 0.4, scale: 1 },
    { kind: 'parked_jeep', x: 1930, y: 1350, rot: -0.6, scale: 1 },
    // 熔岩焦土：熔池、裂隙与排气口
    { kind: 'lava_pool', x: 222, y: 1550, rot: -.19, scale: 1.47 },
    { kind: 'lava_pool', x: 760, y: 1640, rot: .23, scale: 1.31 },
    { kind: 'lava_fissure', x: 560, y: 1460, rot: 0.3, scale: 1.1 },
    { kind: 'lava_fissure', x: 875, y: 1673, rot: -.3, scale: .95 },
    { kind: 'basalt_spires', x: 163, y: 1620, rot: .24, scale: 1.12 },
    { kind: 'basalt_spires', x: 555, y: 1660, rot: .63, scale: .98 },
    { kind: 'basalt_spires', x: 818, y: 1560, rot: -.25, scale: 1.13 },
    { kind: 'steam_vent', x: 642, y: 1515, rot: .4, scale: 1 },
    { kind: 'steam_vent', x: 198, y: 1482, rot: -.17, scale: .9 },
    { kind: 'furnace_vent', x: 920, y: 1020, rot: 0, scale: 1 }, // 原 840,1080 压 E-W 路被挪到 760,1020 又压在战机上，重新 author
    // 冰霜雪原：冰块、冰晶与冰柱
    { kind: 'ice_block', x: 2380, y: 1560, rot: 0, scale: 1.1 },
    { kind: 'ice_crystal', x: 1950, y: 1620, rot: 0, scale: 1.2 },
    { kind: 'frost_pylon', x: 2100, y: 1060, rot: 0, scale: 1 },
    { kind: 'snow_drift', x: 2420, y: 1460, rot: 0.1, scale: 1.1 },
    // 场地设施
    { kind: 'crate_stack', x: 960, y: 640, rot: 0, scale: 1 }, // 原 780,640 被挪到 834,586 压住战机与箱子，重新 author
    { kind: 'crate_stack', x: 1920, y: 640, rot: 0, scale: 1 },
    { kind: 'barrels', x: 400, y: 700, rot: 0, scale: 1 },
    { kind: 'barrels', x: 2420, y: 700, rot: 0, scale: 1 }, // 原 2300,700 被挪到 2246,772 压住战机，重新 author
    { kind: 'radar_station', x: 1296, y: 554, rot: .6, scale: 1.1, sweepRate: .19 },
    { kind: 'large_radar_dish', x: 1010, y: 200, rot: 0, scale: 1 },
    { kind: 'large_radar_dish', x: 1655, y: 200, rot: 0, scale: .96 },
    { kind: 'large_radar_dish', x: 2570, y: 1620, rot: 0, scale: 1.05 },
    { kind: 'gunship_helicopter', x: 146, y: 540, rot: -.23, scale: .95, paint: '#717f71' },
    { kind: 'gunship_helicopter', x: 2542, y: 543, rot: .38, scale: .95, paint: '#7e8070' },
    { kind: 'barrels', x: 113, y: 700, rot: .1, scale: 1.05 },
    { kind: 'barrels', x: 1008, y: 370, rot: -.6, scale: 1.05 },
    { kind: 'barrels', x: 2590, y: 1455, rot: .78, scale: 1.05 },
    { kind: 'missile_rack', x: 900, y: 470, rot: 0, scale: 1 },
    { kind: 'missile_rack', x: 1780, y: 470, rot: 0, scale: 1 },
    { kind: 'sandbag_wall', x: 1150, y: 980, rot: 0, scale: 1 },
    { kind: 'sandbag_wall', x: 1550, y: 980, rot: 0, scale: 1 },
    { kind: 'fuel_tank', x: 2520, y: 1200, rot: 0, scale: 1 }, // 原 2277,1253 在冰封雷达站屋顶底下（看不见且压墙带），挪到东侧空地
    { kind: 'antenna_mast', x: 1520, y: 200, rot: 0, scale: 1 }, // 原 1500,250 压塔台房间东墙，往东北挪开
    { kind: 'street_lamp', x: 1350, y: 920, rot: 0, scale: 1 },
    { kind: 'checkpoint_gate', x: 1430, y: 1110, rot: 0, scale: 1 },
    { kind: 'water_barrier', x: 1060, y: 1162, rot: 0, scale: 1 }, // 原 1490,1142 被挪到 1410,982 压住医疗箱与油桶，改成指挥掩体西北角外侧（与东侧那条对称）
    { kind: 'water_barrier', x: 1570, y: 1142, rot: 0, scale: 1 },
    { kind: 'striped_barricade', x: 1120, y: 716, rot: 0, scale: 1 },
    { kind: 'striped_barricade', x: 1580, y: 716, rot: 0, scale: 1 },
    // 跑道中心地标：毛绒塔台（塔台房间东南角外、跑道北沿，与房间一起读成「塔台」）
    { kind: 'plush_tower', x: 1530, y: 600, rot: 0, scale: 1 },
    // 熔岩焦土地标：熔岩毛绒火盆（两处熔池之间、焰帅东侧）
    { kind: 'plush_brazier', x: 520, y: 1550, rot: 0, scale: 1 },
    // 冰霜雪原补三件冰件：原西半边是空的，补齐后与熔岩区密度对称，冰/火一眼可分
    { kind: 'ice_crystal', x: 2080, y: 1560, rot: 0, scale: 1.5 },
    { kind: 'frost_pylon', x: 1790, y: 1520, rot: 0, scale: 1 },
    { kind: 'ice_block', x: 1820, y: 1640, rot: 0, scale: 1 },
  ];
  return withBiomeArt({
    w, h, water: [], props,
    vehicleSpots: [
      { kind: 'fighter', x: 355, y: 1700, heading: 0, unlockBoss: 'flameAce' },
      { kind: 'transport', x: 180, y: 1030, heading: 0 },
      { kind: 'antiair', x: 850, y: 365, heading: Math.PI / 2, hostile: true },
      { kind: 'antiair', x: 1725, y: 397, heading: Math.PI / 2, hostile: true },
      { kind: 'antiair', x: 690, y: 1720, heading: -Math.PI / 2, hostile: true },
      { kind: 'antiair', x: 2330, y: 1700, heading: -Math.PI / 2, hostile: true },
    ],
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], [], [[700, 760], [2000, 760], [1350, 1080], [620, 1500]]),
    floors: [
      ...rooms.floors,
      { name: '熔岩焦土', type: 'concrete', x: 120, y: 1410, w: 1040, h: 300, roofed: false },
      { name: '冰霜雪原', type: 'concrete', x: 1700, y: 1450, w: 860, h: 260, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 90, 17)], trees: [], tracks: [],
    roads: [
      [1330, 475, 1330, 740], [1600, 900, 1600, 1700],
      [200, 1100, 2500, 1100], [310, 900, 310, 1700], [2400, 900, 2400, 1700],
      [520, 635, 520, 740], [2160, 635, 2160, 740],
    ],
    pads: [
      { type: 'runway', x: 200, y: 740, w: 2300, h: 160 },
      ...rooms.pads,
      { type: 'platform', x: 1250, y: 60, w: 200, h: 120 },
      { type: 'helipad', x: 2480, y: 80, w: 150, h: 150 },
      { type: 'platform', x: 54, y: 440, w: 181, h: 203 },
      { type: 'platform', x: 2447, y: 443, w: 190, h: 205 },
    ],
    containers: [
      ...rooms.containers,
      { type: 'weaponcase', x: 1350, y: 640, fixedItem: 'm79' },
      { type: 'safe', x: 460, y: 1660, fixedItem: 'ak' },
      { type: 'safe', x: 2240, y: 1660, fixedItem: 'sniper' },
      { type: 'crate', x: 900, y: 560 }, { type: 'crate', x: 1800, y: 560 },
      { type: 'medbox', x: 1350, y: 980 },
      { type: 'treasure_chest', x: 200, y: 1300 }, { type: 'treasure_chest', x: 2500, y: 1300 },
      { type: 'coin_pile', x: 1350, y: 1500 }, { type: 'vending', x: 2220, y: 306 },
    ],
    spawns: [
      { x: 120, y: 400, chick: [400, 500] }, { x: 2580, y: 900, chick: [2300, 800] },
      { x: 1350, y: 80, chick: [1350, 300] }, { x: 1350, y: 1720, chick: [1350, 1500] },
    ],
    extractions: [
      { id: 'A', name: '塔台直升机坪', x: 2555, y: 155, r: 78 },
      { id: 'B', name: '西侧停机坪', x: 470, y: 1030, r: 82 },
      { id: 'C', name: '中央停车场', x: 1870, y: 1150, r: 76 },
    ],
    enemySpots: [
      { type: 'flameAce', x: 420, y: 1580, n: 1 }, { type: 'radarWarden', x: 2300, y: 1580, n: 1 },
      { type: 'elite', x: 520, y: 600, n: 1 }, { type: 'elite', x: 2160, y: 600, n: 1 },
      { type: 'armored', x: 1350, y: 700, n: 1 },
      { type: 'shield', x: 1000, y: 960, n: 1 }, { type: 'shield', x: 1700, y: 960, n: 1 },
      { type: 'bandit', x: 300, y: 960, n: 1 }, { type: 'bandit', x: 2400, y: 960, n: 1 },
      { type: 'lookout', x: 1330, y: 300, n: 1 },
      { type: 'hen', x: 800, y: 1300, n: 1 }, { type: 'hen', x: 1900, y: 1300, n: 1 },
      { type: 'chicken', x: 1350, y: 1350, n: 4 },
      { type: 'armored', x: 400, y: 1300, n: 1 }, { type: 'armored', x: 2300, y: 1300, n: 1 },
    ],
    reinforce: [{ x: 120, y: 900 }, { x: 2580, y: 900 }, { x: 1350, y: 120 }, { x: 600, y: 1720 }, { x: 2100, y: 1720 }],
    zones: [
      { name: '西翼机库', x: 0, y: 0, w: 900, h: 700 },
      { name: '塔台', x: 900, y: 0, w: 900, h: 700 },
      { name: '东翼机库', x: 1800, y: 0, w: 900, h: 700 },
      { name: '中央跑道', x: 0, y: 700, w: 2700, h: 400 },
      { name: '熔岩焦土', x: 0, y: 1100, w: 1350, h: 700 },
      { name: '冰霜雪原', x: 1350, y: 1100, w: 1350, h: 700 },
    ],
  }, 'airbase');
}

/** 金砂绿洲（沙漠）：毛毡金字塔与狮身人面像镇守绿洲，法老金雕盘踞墓群。 */
export function pyramidChamberAt(map: GameMap, x: number, y: number): Floor | undefined {
  return map.floors.find(f => f.pyramid && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h + (f.wallInset ?? 0));
}

export function belongsToPyramidChamber(prop: SceneryProp, chamber: Floor | undefined): boolean {
  return chamber !== undefined && prop.x === chamber.x + chamber.w / 2 &&
    (prop.kind === 'pyramid_portal' || prop.kind === 'pyramid_plush');
}

export function insidePyramid(map: GameMap, x: number, y: number): boolean {
  return pyramidChamberAt(map, x, y)?.name === '金字塔宝库';
}

function buildDesert(): GameMap {
  const w = 2900, h = 2000;
  // 中央绿洲水塘：毛毡湖心一圈棕榈环抱，把地图切出两条推进路线。
  const water = [{ x: 1200, y: 850, r: 190 }];
  const rooms = buildRooms([
    { name: '绿洲商栈', x: 250, y: 330, w: 460, h: 340, floor: 'wood', doors: [['s', 0.5], ['e', 0.55]],
      loot: [['crate', 0.2, 0.25], ['toolbox', 0.75, 0.3], ['medbox', 0.5, 0.85]] },
    { name: '绿洲医帐', x: 1840, y: 300, w: 420, h: 300, floor: 'wood', doors: [['s', 0.45], ['w', 0.55]],
      loot: [['medbox', 0.2, 0.3], ['crate', 0.8, 0.3], ['duffel', 0.5, 0.85]] },
    { name: '法老墓室', x: 300, y: 1120, w: 480, h: 340, floor: 'tile', doors: [['n', 0.45], ['e', 0.5]],
      racks: [[360, 1180, 190, 24], [360, 1250, 190, 24]],
      loot: [['safe', 0.85, 0.25], ['treasure_chest', 0.3, 0.7], ['weaponcase', 0.2, 0.25]] },
    { name: '沙丘仓库', x: 1620, y: 1120, w: 460, h: 320, floor: 'concrete', doors: [['n', 0.5], ['w', 0.5]],
      loot: [['weaponcase', 0.2, 0.25], ['crate', 0.8, 0.3], ['safe', 0.5, 0.85]] },
    { name: '狮身人面像回廊', x: 1000, y: 1560, w: 520, h: 220, floor: 'concrete', doors: [['n', 0.4], ['n', 0.6]],
      loot: [['duffel', 0.25, 0.4], ['medbox', 0.75, 0.4]] },
  ]);
  const pyramid = buildRooms([
    { name:'金字塔宝库',x:1040,y:66,w:320,h:340,floor:'tile',
      doors:[['s',.5]],doorWidth:114,loot:[['treasure_chest',.2,.22],['treasure_chest',.80,.22],['safe',.78,.72]] },
    { name: '西陪葬室', x: 785, y: 99, w: 150, h: 146, floor: 'tile', doors: [['s', .5]], doorWidth: 74 },
    { name: '东陪葬室', x: 1465, y: 99, w: 150, h: 146, floor: 'tile', doors: [['s', .5]], doorWidth: 74 },
  ]);
  const extraCover: Cover[] = [
    ...pyramid.cover,
    ['sandbag', 760, 640, 190, 26], ['sandbag', 1560, 640, 190, 26],
    ['cargo', 700, 1000, 190, 58], ['cargo', 1560, 1000, 190, 58],
    ['wall', 1200, 520, 20, 130], ['wall', 1200, 1160, 20, 130],
    ['fence', 200, 700, 16, 160], ['fence', 2180, 700, 16, 160],
    ['wall', 900, 1360, 18, 120], ['wall', 1480, 1360, 18, 120],
  ];
  const props: SceneryProp[] = [
    // 绿洲环抱：毛毡棕榈与水桶水井
    { kind: 'palm_plush', x: 990, y: 690, rot: 0, scale: 1.15 },
    { kind: 'palm_plush', x: 1410, y: 690, rot: 0.2, scale: 1.05 },
    { kind: 'palm_plush', x: 990, y: 1010, rot: -0.15, scale: 1.1 },
    { kind: 'palm_plush', x: 1410, y: 1010, rot: 0.1, scale: 1.15 },
    { kind: 'well', x: 980, y: 900, rot: 0, scale: 1 },
    // 帐篷营地留在南侧与东砂补给线。
    { kind: 'oasis_tent', x: 1470, y: 1300, rot: .2, scale: 0.95 },
    { kind: 'oasis_tent', x: 980, y: 1380, rot: -.2, scale: 1.05 },
    // 毛毡金字塔：主景 + 两座陪葬小丘
    { kind: 'pyramid_plush', x: 1200, y: 225, rot: 0, scale: 2.18, solid:false },
    { kind:'pyramid_portal',x:1200,y:426,rot:0,scale:1 },
    { kind: 'pyramid_plush', x: 860, y: 170, rot: 0, scale: 1.12, solid: false },
    { kind: 'pyramid_plush', x: 1540, y: 170, rot: 0, scale: 1.12, solid: false },
    { kind: 'pyramid_portal', x: 860, y: 271, rot: 0, scale: .64 },
    { kind: 'pyramid_portal', x: 1540, y: 271, rot: 0, scale: .64 },
    // Guardians look down the southwest and southeast approaches used by the southern spawns.
    { kind: 'sphinx_plush', x: 891, y: 410, rot: Math.atan2(1300 - 410, 140 - 891), scale: .78 },
    { kind: 'sphinx_plush', x: 1509, y: 410, rot: Math.atan2(1420 - 410, 2715 - 1509), scale: .78 },
    { kind: 'obelisk_plush', x: 365, y: 966, rot: 0, scale: 1 },
    { kind: 'obelisk_plush', x: 635, y: 966, rot: 0, scale: 1 },
    { kind: 'obelisk_plush', x: 2565, y: 363, rot: 0, scale: 1 },
    { kind: 'obelisk_plush', x: 2820, y: 363, rot: 0, scale: 1 },
    { kind: 'desert_market', x: 640, y: 846, rot: 0, scale: .85 },
    { kind: 'desert_market', x: 800, y: 840, rot: 0, scale: .92 },
    { kind: 'desert_market', x: 1790, y: 920, rot: Math.PI, scale: 1 },
    { kind: 'cactus_plush', x: 1075, y: 645, rot: .3, scale: .70 },
    { kind: 'cactus_plush', x: 1580, y: 585, rot: .4, scale: .82 },
    { kind: 'cactus_plush', x: 1830, y: 660, rot: 0, scale: .64 },
    // 毛绒仙人掌：沙漠边角点缀
    { kind: 'cactus_plush', x: 364, y: 864, rot: 0, scale: 1 },
    { kind: 'cactus_plush', x: 2036, y: 864, rot: 0, scale: 1.05 },
    { kind: 'cactus_plush', x: 600, y: 1554, rot: 0, scale: 0.9 },
    { kind: 'cactus_plush', x: 1746, y: 1464, rot: 0, scale: 0.95 },
    { kind: 'cactus_plush', x: 415, y: 150, rot: .15, scale: .76 },
    { kind: 'cactus_plush', x: 700, y: 85, rot: -.3, scale: .82 },
    { kind: 'cactus_plush', x: 1665, y: 92, rot: .32, scale: .9 },
    { kind: 'cactus_plush', x: 2175, y: 510, rot: .05, scale: .72 },
    { kind: 'cactus_plush', x: 2490, y: 420, rot: -.32, scale: 1 },
    { kind: 'cactus_plush', x: 2820, y: 800, rot: .2, scale: .88 },
    { kind: 'cactus_plush', x: 2240, y: 1370, rot: .14, scale: .82 },
    { kind: 'cactus_plush', x: 2480, y: 1470, rot: -.24, scale: 1.05 },
    { kind: 'cactus_plush', x: 2790, y: 1665, rot: .3, scale: .92 },
    { kind: 'cactus_plush', x: 1115, y: 1910, rot: -.13, scale: .78 },
    // Padded dunes sit clear of the caravan roads and have no collision.
    { kind: 'sand_dune_plush', x: 590, y: 135, rot: -.22, scale: .78, solid: false },
    { kind: 'sand_dune_plush', x: 1795, y: 150, rot: .12, scale: 1.05, solid: false },
    { kind: 'sand_dune_plush', x: 2405, y: 475, rot: .25, scale: .88, solid: false },
    { kind: 'sand_dune_plush', x: 240, y: 896, rot: .28, scale: .63, solid: false },
    { kind: 'sand_dune_plush', x: 2230, y: 1250, rot: -.32, scale: 1.09, solid: false },
    { kind: 'sand_dune_plush', x: 2815, y: 1210, rot: .7, scale: .58, solid: false },
    { kind: 'sand_dune_plush', x: 2320, y: 1660, rot: .24, scale: 1.22, solid: false },
    { kind: 'sand_dune_plush', x: 645, y: 1710, rot: .16, scale: 1.1, solid: false },
    { kind: 'sand_dune_plush', x: 885, y: 1865, rot: -.3, scale: .75, solid: false },
    { kind: 'sand_dune_plush', x: 1445, y: 1895, rot: .14, scale: .83, solid: false },
    { kind: 'oasis_tent', x: 2560, y: 820, rot: .15, scale: .9 },
    { kind: 'oasis_tent', x: 1945, y: 1730, rot: -.25, scale: .88 },
    { kind: 'crate_stack', x: 1300, y: 1340, rot: 0, scale: 0.95 },
    { kind: 'vending_machine', x: 500, y: 480, rot: 0, scale: 0.8 },
    // 南缘补给线：骆驼是这条线的主角（站在路北侧、面朝东边的补给站）；营地旁配一罐堆 + 两棵棕榈，
    // 路西口立一对方尖碑当路标。
    { kind: 'plush_camel', x: 2300, y: 1770, rot: 0, scale: 1 },
    { kind: 'pot_stack', x: 1850, y: 1700, rot: 0, scale: .9 },
    { kind: 'palm_plush', x: 2040, y: 1640, rot: .2, scale: 1 },
    { kind: 'palm_plush', x: 2130, y: 1650, rot: -.2, scale: .95 },
    { kind: 'obelisk_plush', x: 1690, y: 1780, rot: 0, scale: 1 },
    { kind: 'obelisk_plush', x: 1690, y: 1920, rot: 0, scale: 1 },
    // 东砂补给站：陶罐堆是补给站的主角，放在站台北沿外侧（站台 220x220 已被帐篷 + 两个容器占满）。
    { kind: 'pot_stack', x: 2570, y: 640, rot: 0, scale: 1 },
  ];
  return withBiomeArt({
    w, h, water, props,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], water, [[1309, 478], [1200, 1230], [760, 900], [1640, 900]]),
    floors: [
      ...rooms.floors,
      ...pyramid.floors.map(floor=>({...floor,roofed:false,pyramid:true})),
      { name: '绿洲广场', type: 'concrete', x: 850, y: 600, w: 700, h: 500, roofed: false },
      { name: '金字塔坡地', type: 'concrete', x: 900, y: 250, w: 600, h: 200, roofed: false },
      { name: '东砂补给站', type: 'wood', x: 2430, y: 680, w: 220, h: 220, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 108, 5, water)], trees: [], tracks: [],
    roads: [
      // North caravan road bends between the pyramid approach and the oasis;
      // both spurs meet their shops' south doors; keep the southern shore dry.
      [80, 760, 870, 760, 1030, 600, 1370, 600, 1530, 760, 2320, 760, 2420, 805],
      [80, 1040, 975, 1040, 1110, 1090, 1290, 1090, 1425, 1040, 2600, 1040],
      [480, 690, 500, 760, 500, 1040], [2029, 620, 2029, 700, 1900, 790, 1900, 1040],
      [1200, 480, 1200, 610], [1200, 1090, 1200, 1560],
      [2600, 1040, 2720, 920, 2720, 600, 2700, 530, 2700, 260],
      [2600, 1040, 2600, 1785, 2535, 1850, 1720, 1850],
    ],
    pads: [...rooms.pads, { type: 'platform', x: 2000, y: 250, w: 240, h: 150 }],
    containers: [
      ...rooms.containers,
      ...pyramid.containers,
      ...[860,1540].flatMap(cx => [
        {type:'crate' as const,x:cx-33,y:145},
        {type:'toolbox' as const,x:cx+33,y:145},
      ]),
      { type: 'crate', x: 700, y: 900 }, { type: 'medbox', x: 1700, y: 900 },
      { type: 'weaponcase', x: 500, y: 1150, fixedItem: 'sniper' },
      { type: 'safe', x: 1900, y: 1150, fixedItem: 'ak' },
      { type: 'vending', x: 500, y: 480 }, { type: 'treasure_chest', x: 1200, y: 1520 },
      { type: 'coin_pile', x: 800, y: 1520 }, { type: 'duffel', x: 1600, y: 1300 },
      { type: 'crate', x: 2578, y: 740 }, { type: 'medbox', x: 2485, y: 850 },
      { type: 'duffel', x: 2025, y: 1740 }, { type: 'coin_pile', x: 1920, y: 1930 },
    ],
    spawns: [
      { x: 140, y: 500, chick: [560, 900] }, { x: 2740, y: 490, chick: [2510, 650] },
      { x: 140, y: 1300, chick: [560, 1120] }, { x: 2715, y: 1420, chick: [2500, 1340] },
    ],
    extractions: [{ id: 'A', name: '西墓门', x: 240, y: 260, r: 74 }, { id: 'B', name: '东墓门', x: 2700, y: 260, r: 74 }],
    enemySpots: [
      { type: 'pharaohFalcon', x: 1100, y: 565, n: 1 },
      { type:'svdSharpshooter', x: 1430, y: 590, n: 1 },
      { type:'svdSharpshooter', x: 885, y: 1110, n: 1 },
      { type:'smokeRunner', x: 1540, y: 1110, n: 1 },
      { type: 'chicken', x: 900, y: 900, n: 3 }, { type: 'chicken', x: 1500, y: 900, n: 3 },
      { type: 'bandit', x: 700, y: 700, n: 1 }, { type: 'bandit', x: 1700, y: 700, n: 1 },
      { type: 'elite', x: 1000, y: 1200, n: 1 }, { type: 'elite', x: 1400, y: 1200, n: 1 },
      { type: 'armored', x: 500, y: 1150, n: 1 }, { type: 'armored', x: 1900, y: 1150, n: 1 },
      { type: 'shield', x: 800, y: 1400, n: 1 }, { type: 'shield', x: 1600, y: 1400, n: 1 },
      { type: 'lookout', x: 420, y: 900, n: 1 }, { type: 'lookout', x: 1980, y: 900, n: 1 },
      { type: 'hen', x: 1200, y: 1100, n: 1 }, { type: 'hen', x: 1020, y: 672, n: 1 },
      { type: 'bandit', x: 600, y: 1500, n: 1 }, { type: 'bandit', x: 1800, y: 1500, n: 1 },
      { type: 'lookout', x: 2470, y: 585, n: 1 }, { type: 'bandit', x: 2500, y: 940, n: 1 },
      { type: 'shield', x: 2460, y: 1530, n: 1 }, { type: 'smokeRunner', x: 2080, y: 1770, n: 1 },
    ],
    reinforce: [{ x: 300, y: 700 }, { x: 2630, y: 560 }, { x: 300, y: 1300 }, { x: 2640, y: 1570 },
      { x: 960, y: 120 }, { x: 1200, y: 1600 }, { x: 600, y: 1040 }, { x: 2060, y: 1910 }],
    zones: [
      { name: '西墓道', x: 0, y: 0, w: 600, h: 1560 },
      { name: '金字塔坡地', x: 600, y: 0, w: 1200, h: 500 },
      { name: '绿洲广场', x: 600, y: 500, w: 1200, h: 1060 },
      { name: '东墓道', x: 1800, y: 0, w: 600, h: 1560 },
      { name: '东砂补给线', x: 2400, y: 0, w: w - 2400, h: 1560 },
      { name: '沙丘南缘', x: 0, y: 1560, w, h: h - 1560 },
    ],
  }, 'desert');
}

/** 绒云乐园（游乐场）：巨型毛绒玩具与糖果摊把乐园铺满，毛绒熊王镇守旋转木马。 */
/** Nine patches of coastal pasture, linked by twelve wooden spans. The
 * water is cut back under each span so minimap and navigation agree. */
// Isolated light patrols; explicit coordinates keep the runway, exits and doors clear.
function openMapPatrols(points: ReadonlyArray<readonly [EnemyType, number, number]>): EnemySpot[] {
  return points.map(([type, x, y]) => ({ type, x, y, n: 1, fixed: true }));
}

function buildSkerries():GameMap{
  const w=3904,h=2400,coast=extendAviationCoast(makeSeascape(w,h));
  const rooms=buildRooms([
    // 双门机库：西门通停机坪，南门通码头；两排货架避开穿堂路线。
    {name:'空邮机库',x:1550,y:978,w:228,h:174,floor:'tile',roofStyle:'rounded',
      doors:[['s',.5],['w',.5]],doorWidth:96,racks:[[1576,1000,57,19],[1690,1000,59,19]],
      loot:[['toolbox',.82,.56]]},
    {name:'海风邮局',x:265,y:900,w:251,h:198,floor:'wood',doors:[['s',.5]],doorWidth:116,
      racks:[[300,930,78,26]],loot:[['duffel',.74,.36]]},
    {name:'灯塔值班室',x:2480,y:1015,w:224,h:180,floor:'tile',roofStyle:'rounded',doors:[['s',.5]],doorWidth:110,
      racks:[[2510,1040,64,24]],loot:[['medbox',.72,.45]]},
    {name:'帆船工坊',x:2165,y:1840,w:264,h:205,floor:'wood',doors:[['s',.5]],doorWidth:126,
      racks:[[2200,1870,91,30]],loot:[['toolbox',.73,.52]]}
  ]);
  const props:SceneryProp[]=[];
  const place=(kind:SceneryProp['kind'],x:number,y:number,scale=1,rot=0)=>props.push({kind,x,y,scale,rot});
  place('plush_tower',1345,944,1.16);
  place('windmill_plush',940,307,1.46);
  place('apiary',1160,412,1.22);
  place('oasis_tent',1980,209,.85);
  place('harbor_beacon',1910,327,1.52);
  place('harbor_beacon',2896,1054,1.55);
  place('coop',590,1030,1.02);
  place('park_snack_stall',211,1215,1.06);
  place('oasis_tent',1625,2130,.95);
  place('windmill_plush',675,1930,1.38);
  place('silo',975,2005,.92);
  place('coop',825,1905,1.04);
  place('hay_bale',806,2020,1.14,.22);
  place('hay_bale',623,2060,1.25,-.1);
  place('park_icecream_cart',2515,1955,.86);
  place('mailbox',546,1130);
  const cover:Cover[]=[...rooms.cover,['sandbag',1490,1375,110,29],['sandbag',1980,480,110,30],
    ['sandbag',2640,1310,105,32],['sandbag',872,463,96,28]];
  const solids=raidSolids(w,h,cover,coast.water,[]);
  for(const p of props)if(p.kind==='harbor_beacon')solids.push({id:solids.length,t:0,x:p.x-47,y:p.y-47,w:94,h:94,r:0,
    f:F_MOVE|F_BULLET|F_SIGHT,kind:'asset',v:0,stamp:0,dead:false,hp:0});
  const paths=connectBuildingRoads(coast.roads,rooms.floors,coast.water);
  paths.roadWidths.splice(0,coast.roads.length,...coast.roadWidths);
  const map=withAssetCollisions({w,h,...coast,...paths,trees:[],props,solids,tracks:[],pads:rooms.pads,floors:rooms.floors,
    vehicleSpots:[{kind:'transport',x:1390,y:1150,heading:-Math.PI/2-.35,paint:'#f07962'}],
    containers:[...rooms.containers,{type:'crate',x:580,y:1220},{type:'medbox',x:773,y:335},
      {type:'crate',x:1090,y:266},{type:'toolbox',x:1170,y:1185},{type:'duffel',x:1530,y:1280},
      {type:'treasure_chest',x:2175,y:380},{type:'treasure_chest',x:2785,y:1210},{type:'crate',x:2510,y:2090},
      {type:'toolbox',x:1540,y:2120},{type:'crate',x:880,y:2110},{type:'duffel',x:542,y:1940}],
    decor:rooms.decor,rescue:{characterId:'pilot',x:2850,y:1150},
    spawns:[{x:420,y:1190,chick:[460,1250]},{x:730,y:2120,chick:[780,2180]}],
    extractions:[{id:'A',name:'北礁码头',x:2120,y:310,r:78},{id:'B',name:'南湾渡口',x:2325,y:2140,r:78}],
    enemySpots:[{type:'blackSail',x:2070,y:410,n:1},{type:'bandit',x:1460,y:1320,n:1},
      {type:'chicken',x:1010,y:458,n:2},{type:'shield',x:2810,y:1350,n:1},{type:'bandit',x:2120,y:2060,n:1}],
    reinforce:[{x:1100,y:345},{x:1610,y:1320}],
  });
  // Cluster the foliage, keeping silhouettes off the lanes, doors and pickups.
  const rnd=mulberry32(43193);
  const free=(x:number,y:number,r:number)=>!overlapsRoad(map,x,y,r,r) &&
    !map.floors.some(f=>x>f.x-r-16&&x<f.x+f.w+r+16&&y>f.y-r&&y<f.y+f.h+r+88) &&
    !map.vehicleSpots!.some(v=>Math.hypot(x-v.x,y-v.y)<r+135) &&
    !map.props.some(p=>Math.hypot(p.x-x,p.y-y)<r+Math.max(propBox(p).hw,propBox(p).hh)+14) &&
    !map.solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r>s.y&&y-r<s.y+s.h) &&
    ![...map.extractions,...map.spawns,...map.enemySpots,map.rescue!].some(p=>Math.hypot(p.x-x,p.y-y)<r+80);
  for(const zone of map.zones)for(let j=0;j<78;j++){
    const x=zone.x+zone.w*rnd(),y=zone.y+zone.h*rnd(),r=20+14*rnd();
    if(!free(x,y,r+14)||map.trees.some(t=>Math.hypot(t.x-x,t.y-y)<r+t.r+52))continue;
    map.trees.push({x,y,r,v:rnd()*7,kind:j%3?'broadleaf':'palm',solid:false});
    for(let k=0;k<2;k++){
      const a=rnd()*2*Math.PI,u=x+Math.cos(a)*53,v=y+Math.sin(a)*53;
      if(free(u,v,19)&&!map.trees.some(t=>Math.hypot(t.x-u,t.y-v)<t.r+14))
        map.trees.push({x:u,y:v,r:13+rnd()*5,v:rnd()*7,kind:'broadleaf',solid:false});
    }
  }
  map.enemySpots.push(...openMapPatrols([
    ['lookout', 1432, 2062], ['chicken', 2608, 760], ['chicken', 382, 634],
    ['bandit', 2692, 1936], ['chicken', 2020, 1222], ['chicken', 1516, 340],
    ['chicken', 592, 1726], ['chicken', 1348, 844], ['lookout', 928, 1180],
    ['chicken', 1012, 1852], ['chicken', 676, 886], ['bandit', 2356, 1768],
    ['chicken', 1180, 130], ['chicken', 382, 2020], ['chicken', 2944, 886],
    ['chicken', 1138, 1474], ['lookout', 634, 382], ['chicken', 1768, 2020],
    ['chicken', 256, 1516], ['bandit', 2482, 1306], ['chicken', 1768, 1432],
    ['chicken', 1810, 592], ['chicken', 1096, 2146], ['chicken', 2608, 1558],
    ['lookout', 2272, 592], ['chicken', 1264, 424], ['chicken', 1810, 340],
    ['bandit', 298, 844], ['chicken', 1978, 1894], ['chicken', 1138, 886],
    ['chicken', 802, 1768], ['chicken', 760, 550], ['lookout', 2566, 1768],
    ['chicken', 2440, 886], ['chicken', 1264, 1306], ['bandit', 2487, 2022],
    ['chicken', 2022, 627], ['chicken', 1557, 844],
    // Tide pools: two solitary scouts at Windmill Cape and the west beach,
    // two pairs on the south bank of Airmail and west of the lighthouse lodge.
    ['tideCrab', 840, 240], ['tideCrab', 1080, 1100],
    ['tideCrab', 1400, 1480], ['tideCrab', 1520, 1500],
    ['tideCrab', 2380, 1020], ['tideCrab', 2400, 1100],
  ]));
  // Hand-placed pairs lean away from one another. Append after the seeded groves
  // and patrols so none of the existing tree rolls or gameplay footprints change.
  const coconuts = [
    [100,1260,25,3.2], [130,1130,23,.9], [290,730,24,2.7], [700,1060,28,.6], // harbour
    [970,180,23,2.1], [1200,530,25,.2], // windmill cape
    [1050,1390,22,3.5], [1820,1110,26,.6], // airfield
    [2050,130,23,4], [2280,380,28,.8], // north beacon
    [2930,1380,31,3.4], [3000,1310,24,.7], // east lighthouse
    [2090,1930,25,2.5], [1110,1910,25,.4], [650,2200,25,3.3], [1640,1940,23,.1], // south coast
  ];
  for (const [x,y,r,v] of coconuts) {
    if (free(x,y,r+5) && !map.containers.some(c=>Math.hypot(c.x-x,c.y-y)<r+64))
      map.trees.push({x,y,r,v,kind:'palm',solid:false});
  }
  return map;
}

function buildSpool(): GameMap {
  const w=2400,h=1800;
  const rooms=buildRooms([
    {name:'红谷仓',x:350,y:245,w:500,h:380,floor:'wood',doors:[['s',.5]],doorWidth:196,
      racks:[[405,290,104,38]],loot:[['crate',.22,.6],['toolbox',.78,.39]]},
    {name:'玻璃温室',x:1570,y:245,w:500,h:380,floor:'tile',roofStyle:'rounded',doors:[['s',.5]],doorWidth:196,
      racks:[[1900,295,108,36]],loot:[['medbox',.22,.4],['duffel',.78,.65]]}
  ]);
  const cover:Cover[]=[...rooms.cover,
    ['fence',280,1060,170,14],['fence',650,1060,180,14],
    ['sandbag',1030,1010,108,32],['sandbag',1300,595,112,30],
    ['rack',1450,1290,35,108],['sandbag',1910,1040,118,36],
    ['fence',980,340,14,165],['fence',1290,1490,158,14],
    ['sandbag',290,1470,112,30],['rack',2190,420,36,105]];
  const props:SceneryProp[]=[];
  function place(kind:SceneryProp['kind'],x:number,y:number,scale=1){
    props.push({kind,x,y,scale,rot:0});
  }
  for(const x of [390,530,670,810,1590,1730,1870,2010,2150])place('berry_bush',x,126,1.25);
  for(const x of [1700,1780,1860])place('potted_flower',x,510);
  for(const x of [580,670])place('hay_bale',x,325);
  place('silo',560,1210,1.3);place('silo',700,1160);
  place('farmCart',840,1160);place('coop',530,1450);place('well',1050,655,1.5);
  for(const [x,y] of [[340,1170],[430,1170],[385,1235],[850,1390],[1090,430]])place('hay_bale',x,y);
  for(const x of [1570,1690,1810])place('apiary',x,1430);
  for(const x of [1580,1750])place('trellis',x,1040);
  place('windmill_plush',1220,305,1.12);
  place('windmill_plush',2080,1440,.96);
  for(const [x,y] of [[1100,285],[1340,375],[1950,1470],[1050,1380],[1170,1460]])place('hay_bale',x,y);
  place('scarecrow_duck',535,973,1.2);
  place('spool_tower',845,710,1.04);
  place('spool_bloom',1724,1341,1.22);
  place('spool_bloom',2076,752,.89);
  place('mailbox',2065,1568);
  for (const [x,y] of [[1636,410],[1665,335],[1912,514],[1955,449]]) place('potted_flower',x,y,1.12);
  for (const [x,y] of [[423,506],[454,428],[780,336]]) place('hay_bale',x,y,.94);

  const {roads,widths,water}=meadowPaths();
  const paths=connectBuildingRoads(roads,rooms.floors,water);
  paths.roadWidths.splice(0,widths.length,...widths);
  const map=withAssetCollisions({
    w,h,solids:raidSolids(w,h,cover,water,[]),water,trees:[],tracks:[],pads:rooms.pads,floors:rooms.floors,
    ...paths,
    decor:[...rooms.decor,...scatterDecor(w,h,380,83,water)],props,
    containers:[...rooms.containers,{type:'crate',x:795,y:1270},{type:'medbox',x:1450,y:1040},
      {type:'duffel',x:245,y:1360},{type:'toolbox',x:2140,y:1150}],
    spawns:[{x:204,y:916,chick:[410,730]},{x:1160,y:1640,chick:[900,1510]}],
    extractions:[{id:'A',name:'西北粮站',x:160,y:165,r:76},{id:'B',name:'东南邮亭',x:2200,y:1620,r:76}],
    enemySpots:[{type:'harvest',x:1220,y:1190,n:1},{type:'bandit',x:1200,y:480,n:1},{type:'chicken',x:1610,y:1120,n:2},{type:'chicken',x:890,y:910,n:1}],
    reinforce:[{x:2150,y:550},{x:690,y:220}],
    zones:[{name:'麦穗道',x:900,y:0,w:600,h},{name:'红谷仓',x:0,y:0,w:900,h},{name:'蜜蜂花丘',x:1500,y:0,w:900,h}],
  });
  const meadow = edgeMeadow(map,overlapsRoad,propBox,mulberry32(8362));
  meadow.enemySpots.push(...openMapPatrols([
    ['lookout', 2314, 88], ['chicken', 88, 1684], ['chicken', 88, 382],
    ['bandit', 2314, 1432], ['chicken', 2188, 760], ['chicken', 760, 1684],
    ['chicken', 1768, 1684], ['chicken', 424, 1306], ['lookout', 1516, 88],
    ['chicken', 886, 88], ['chicken', 466, 676], ['bandit', 1726, 676],
    ['chicken', 466, 172], ['chicken', 2020, 1138], ['chicken', 1936, 172],
    ['chicken', 1348, 844], ['lookout', 886, 1306], ['chicken', 88, 1264],
    ['chicken', 2272, 424], ['bandit', 424, 1642], ['chicken', 1516, 424],
    ['chicken', 592, 1012], ['chicken', 2314, 1054], ['chicken', 1180, 172],
    ['lookout', 1516, 1516], ['chicken', 2020, 1516], ['chicken', 928, 592],
    ['bandit', 1852, 928], ['chicken', 928, 340], ['chicken', 718, 718],
    ['chicken', 1138, 718], ['chicken', 1810, 1264], ['lookout', 214, 1474],
    ['chicken', 298, 508], ['chicken', 1600, 886], ['bandit', 1978, 676],
    ['chicken', 1012, 1096], ['chicken', 1474, 634], ['chicken', 676, 1264],
    ['chicken', 1138, 928], ['lookout', 1348, 298],
  ]));
  return addMendingNook(meadow);
}

// Add personal-scale exploration after the seeded meadow is dressed. Keep
// original world RNG, boxes and road approaches byte-for-byte until this point.
function addMendingNook(map: GameMap): GameMap {
  const wall = map.solids.find(s=>s.kind==='wall' && s.x===350 && s.y===245 && s.w===18 && s.h===380);
  const barn = map.floors.find(f=>f.x===368 && f.y===263);
  if(!wall || !barn || !barn.doors) return map;
  const floorY=368.5, gap=104, top=floorY-gap/2, bottom=floorY+gap/2;
  let id=map.solids.reduce((m,s)=>Math.max(m,s.id),-1)+1;
  const tip={...wall,id:id++,y:bottom,h:wall.y+wall.h-bottom};
  wall.h=top-wall.y;
  map.solids.push(tip);
  barn.doors.push(doorPassage(359,floorY,gap,18,false));
  // Door paving and its approach roads share the same ordered suffix.
  const split=map.roads.length-(map.doorPaving?.length ?? 0);
  const widths=map.roadWidths ??= map.roads.map(() => ROAD_EDGE_WIDTH);
  map.roads.splice(split,0,[160,floorY,342,floorY],[255,floorY,255,462,270,494]);
  widths.splice(split,0,59,40);
  map.pads.push({type:'base',x:218,y:468,w:113,h:147});
  map.props.push(...([
    ['signpost',309,427,.78],['wood_bench',305,553,.67],['potted_flower',247,553,.83],
    ['potted_flower',318,510,.78],['hay_bale',307,594,.62],
  ] as const).map(([kind,x,y,scale]):SceneryProp=>({kind,x,y,scale,rot:0,solid:false})));
  const cache={type:'crate',x:263,y:589,fixedItem:'sock'};
  map.containers.push(cache);
  const def=CONTAINER_DEFS[cache.type];
  map.solids.push({id:id++,t:0,x:cache.x-def.w/2,y:cache.y-def.h/2,w:def.w,h:def.h,r:0,
    f:F_MOVE,kind:'container',v:0,stamp:0,dead:false,hp:0});
  // Only remove decorative vegetation intersecting the newly tailored cloth.
  map.trees=map.trees.filter(t=>t.solid!==false ||
    !(t.x+t.r>213 && t.x-t.r<337 && t.y+t.r>460 && t.y-t.r<620)
      && !overlapsRoad(map,t.x,t.y,t.r,t.r));
  map.decor=map.decor.filter(d=>!(d.x>218 && d.x<331 && d.y>468 && d.y<615));
  return map;
}

function buildPlayland(): GameMap {
  const w = 3600, h = 1800;
  const rooms = buildRooms([
    { name: '玩具箱库房', x: 1620, y: 300, w: 480, h: 320, floor: 'concrete', doors: [['s', 0.45], ['w', 0.55], ['e', .60]],
      loot: [['crate', 0.2, 0.25], ['weaponcase', 0.8, 0.3], ['safe', 0.5, 0.85]] },
    { name: '冰激凌小屋', x: 330, y: 1195, w: 380, h: 235, floor: 'wood', doors: [['n', .5], ['s', .5]] },
    { name: '缝影鬼屋', x: 2500, y: 315, w: 400, h: 250, floor: 'wood', doors: [['s', .5], ['e', .5]] },
    { name: '冰淇淋店', x: 786, y: 368, w: 158, h: 104, floor: 'wood', doors: [['s', .5]], doorWidth: 96 },
    { name: '汉堡店', x: 2360, y: 1114, w: 160, h: 102, floor: 'wood', doors: [['n', .5]], doorWidth: 96 },
    { name: '乐园售票处', x: 2900, y: 1114, w: 160, h: 102, floor: 'wood', doors: [['n', .5]], doorWidth: 96 },
  ]);
  const extraCover: Cover[] = [
    ['sandbag', 760, 640, 190, 26], ['sandbag', 1560, 640, 190, 26],
    // 两道墙原来 author 在两条南北支路的中轴上，被道路净空带顶到 1260；那里正好是气球拱门东侧立柱的正后方，墙顶会把柱脚吃掉。
    ['wall', 1310, 520, 20, 130], ['wall', 1310, 1160, 20, 130],
    ['fence', 200, 700, 16, 160], ['fence', 2180, 700, 16, 160],
  ];
  const train: SceneryProp = {
    kind: 'toy_train_plush', x: 1190, y: 1570, rot: 0, scale: 1.38, solid: false,
    railLoop: { straight: 235, radius: 139 },
  };
  const props: SceneryProp[] = [
    // 巨型毛绒玩具：熊、鱼、旋转木马是乐园的视觉地标
    // 巨熊原来 author 在广场正中，被道路净空带 + 首领点位挤到北侧草地（1400,530）。
    // 广场正中让给充气城堡，巨熊改立南侧草地，和玩具小火车、藏宝箱同区。
    { kind: 'plush_toy_bear', x: 1620, y: 1620, rot: 0, scale: 2.2 },
    { kind: 'plush_toy_fish', x: 850, y: 560, rot: .5, scale: 1.4 },
    // 东侧这条原来被库房西门（1629,476）判成挡门直接丢弃，往西挪 80 让开门洞。
    { kind: 'plush_toy_fish', x: 1470, y: 570, rot: -.5, scale: 1.4 },
    // 旋转木马原来压在 y=760 路面净空带和 1640,900 的油桶上，挪到北侧草地和摩天轮并排成「游乐设施区」。
    { kind: 'plush_carousel', x: 1450, y: 230, rot: 0, scale: 1.38 },
    { kind: 'plush_ferris', x: 971, y: 250, rot: 0, scale: 2.25 },
    train,
    // The two open courts keep their stalls on the park's felt ground.
    { kind: 'park_welcome_sign', x: 397, y: 316, rot: 0, scale: 1.1 },
    { kind: 'park_welcome_sign', x: 2085, y: 1235, rot: 0, scale: 1 },
    { kind: 'park_snack_stall', x: 407, y: 423, rot: -.08, scale: 1.12 },
    { kind: 'park_toy_stall', x: 659, y: 427, rot: .08, scale: 1.08 },
    { kind: 'park_icecream_cart', x: 645, y: 559, rot: .28, scale: 1.16 },
    { kind: 'park_toy_stall', x: 1770, y: 1258, rot: -.09, scale: 1.1 },
    { kind: 'park_snack_stall', x: 2020, y: 1342, rot: .1, scale: 1.06 },
    // 棉花糖摊与糖果摊
    { kind: 'cotton_candy', x: 700, y: 700, rot: 0, scale: 1 },
    { kind: 'cotton_candy', x: 1700, y: 700, rot: 0, scale: 1 },
    { kind: 'candy_stand', x: 1700, y: 1250, rot: 0, scale: 1 },
    // 毛绒箱（可搜刮补给）与散落的软糖堆
    { kind: 'plush_toy_bear', x: 520, y: 800, rot: .3, scale: 0.9 },
    { kind: 'plush_toy_bear', x: 1880, y: 800, rot: -.3, scale: 0.9 },
    { kind: 'vending_machine', x: 520, y: 480, rot: 0, scale: 0.8 },
    // 补给箱原来 author 在南侧支路上（1200,1120），被静默挪到 1100,1140，正好挡住南拱门；
    // 改放到「旋转木马路」西端，离油桶 122px、离精英点位 133px。
    { kind: 'crate_stack', x: 1030, y: 1350, rot: 0, scale: 0.95 },
    // 乐园广场的主角：充气城堡立在两条东西向主路之间的空档正中（净空带 806.5..993.5）。
    { kind: 'plush_bouncy_castle', x: 1200, y: 900, rot: 0, scale: 1 },
    // 南北两座气球拱门立在广场的两个入口上，拱下不挡路（不登记碰撞体）。
    { kind: 'balloon_arch', x: 1200, y: 490, rot: 0, scale: 1 },
    { kind: 'balloon_arch', x: 1200, y: 1120, rot: 0, scale: 1 },
    { kind: 'park_ghost_portal', x: 2700, y: 561, rot: 0, scale: 1, solid: false },
    { kind: 'park_roller_coaster', x: 3235, y: 464, rot: 0, scale: 1 },
    { kind: 'park_snack_stall', x: 2530, y: 1240, rot: 0, scale: 1 },
    { kind: 'plush_toy_bear', x: 2990, y: 1380, rot: .2, scale: .85 },
    { kind: 'royal_lantern', x: 3090, y: 1190, rot: 0, scale: 1, solid: false },
    { kind: 'royal_lantern', x: 3510, y: 1190, rot: 0, scale: 1, solid: false },
    { kind: 'royal_lantern', x: 3090, y: 1570, rot: 0, scale: 1, solid: false },
    { kind: 'royal_lantern', x: 3510, y: 1570, rot: 0, scale: 1, solid: false },
    {kind:'park_wishing_pool',x:810,y:864,rot:0,scale:1},
    {kind:'park_teacup',x:1408,y:900,rot:0,scale:1},
    {kind:'park_ribbon_tree',x:170,y:576,rot:0,scale:1},
    {kind:'park_popcorn',x:870,y:1280,rot:0,scale:1},
    {kind:'park_macaron',x:1460,y:1280,rot:0,scale:1},
    ...([[730,433,.18],[994,471,-.26],[2350,1089,-.1],[2558,1092,.14],[2870,1094,-.08],[3068,1090,.12],
      [2354,1249,.1],[2878,1252,-.12],[2934,701,.12],[3450,692,0]] as const).map(([x,y,rot]) =>
      ({kind:'park_flowerbed' as const,x,y,rot,scale:.86,solid:false as const})),
    ...([[738,469],[979,419],[2317,1152],[2565,1160],[2844,1160],[3076,1160],[2825,1242],[2880,696]] as const)
      .map(([x,y],i)=>({kind:'palace_topiary' as const,x,y,rot:(i%3-1)*.25,scale:.64,solid:false as const})),
    {kind:'park_bell',x:1070,y:540,rot:0,scale:1},
  ];
  const park = furnishHaunt(withBiomeArt({
    w, h, water: [], props,
    solids: raidSolids(w, h, [...rooms.cover, ...extraCover], [], [[1330, 410], [1200, 1350], [760, 900], [1640, 900]]),
    floors: [
      ...rooms.floors,
      { name: '乐园广场', type: 'concrete', x: 850, y: 600, w: 700, h: 500, roofed: false },
      { name: '旋转木马路', type: 'concrete', x: 950, y: 1280, w: 500, h: 140, roofed: false },
      { name: '云轨站台', type: 'concrete', x: 3010, y: 550, w: 470, h: 100, roofed: false },
      // Keep the arena clear of collision bodies until the MoonKeeper encounter is wired.
      { name: '月缝剧场', type: 'wood', x: 3080, y: 1180, w: 440, h: 400, roofed: false },
    ],
    decor: [...rooms.decor, ...scatterDecor(w, h, 90, 17).filter(d => railClearance(train, d.x, d.y) > 30)], trees: [], tracks: [],
    roads: [
      [80, 760, 3500, 760], [80, 1040, 3500, 1040],
      [2700, 655, 2700, 1040], [3240, 635, 3240, 760],
      [3275, 1040, 3275, 1178], [3480, 1040, 3480, 1178],
      [2440, 1040, 2440, 1102], [2980, 1040, 2980, 1102],
      [865, 484, 1002, 484, 1002, 760],
      [500, 460, 500, 1040], [1840, 646, 1840, 710, 1900, 760, 1900, 1040],
      [1200, 480, 1200, 610], [1200, 1090, 1200, 1300],
    ],
    pads: [...rooms.pads, { type: 'parking', x: 90, y: 1510, w: 360, h: 250 }],
    containers: [
      ...rooms.containers,
      { type: 'crate', x: 355, y: 528, fixedItem:'park_lost_ticket' }, { type: 'toolbox', x: 720, y: 360 }, { type: 'medbox', x: 555, y: 602 },
      { type: 'medbox', x: 390, y: 1260 }, { type: 'duffel', x: 650, y: 1280 }, { type: 'crate', x: 420, y: 1370 },
      { type: 'toolbox', x: 1715, y: 1338 }, { type: 'medbox', x: 1995, y: 1226 }, { type: 'duffel', x: 1870, y: 1398 },
      { type: 'crate', x: 700, y: 900 }, { type: 'medbox', x: 1700, y: 900 },
      { type: 'weaponcase', x: 272, y: 1160, fixedItem: 'shotgun' },
      { type: 'safe', x: 1900, y: 1150, fixedItem: 'ak' },
      { type: 'vending', x: 520, y: 480 }, { type: 'treasure_chest', x: 1190, y: 1495 },
      { type: 'coin_pile', x: 800, y: 1560 }, { type: 'duffel', x: 1600, y: 1300 },
      { type: 'crate', x: 2585, y: 392 }, { type: 'duffel', x: 2840, y: 505 },
      { type: 'toolbox', x: 3055, y: 597 },
      { type: 'treasure_chest', x: 3018, y: 1248, fixedItem:'park_souvenir' },
      { type: 'treasure_chest', x: 2748, y: 1253 }, { type: 'crate', x: 3379, y: 678 },
      { type: 'medbox', x: 967, y: 368 }, { type: 'crate', x: 2435, y: 1288 }, { type: 'toolbox', x: 2945, y: 1274 },
    ],
    spawns: [
      { x: 140, y: 500, chick: [560, 900] }, { x: 2260, y: 500, chick: [1840, 900] },
      { x: 140, y: 1300, chick: [560, 1120] }, { x: 2260, y: 1300, chick: [1840, 1120] },
    ],
    extractions: [{ id: 'A', name: '西乐园门', x: 240, y: 260, r: 74 }, { id: 'B', name: '东乐园门', x: 2160, y: 260, r: 74 }],
    enemySpots: [
      { type: 'teddyBear', x: 1200, y: 1140, n: 1 },
      { type: 'bellFinch', x: 1100, y: 421, n: 1 }, { type: 'crumbMouse', x: 1410, y: 515, n: 1 },
      { type: 'springHare', x: 2525, y: 690, n: 1 }, { type: 'crumbMouse', x: 2820, y: 1180, n: 1 },
      { type: 'springHare', x: 3132, y: 928, n: 1 },
      { type:'smokeRunner', x: 946, y: 870, n: 1 },
      { type:'smokeRunner', x: 1500, y: 870, n: 1 },
      { type:'svdSharpshooter', x: 1120, y: 633, n: 1 },
      { type: 'chicken', x: 900, y: 900, n: 4 }, { type: 'chicken', x: 1500, y: 900, n: 4 },
      { type: 'bandit', x: 700, y: 700, n: 1 }, { type: 'bandit', x: 1700, y: 700, n: 1 },
      { type: 'elite', x: 1000, y: 1200, n: 1 }, { type: 'elite', x: 1400, y: 1200, n: 1 },
      { type: 'armored', x: 500, y: 1150, n: 1 }, { type: 'armored', x: 1900, y: 1150, n: 1 },
      { type: 'shield', x: 800, y: 1400, n: 1 }, { type: 'shield', x: 1600, y: 1400, n: 1 },
      { type: 'lookout', x: 420, y: 900, n: 1 }, { type: 'lookout', x: 1980, y: 900, n: 1 },
      { type: 'hen', x: 1200, y: 1100, n: 1 }, { type: 'hen', x: 1200, y: 760, n: 1 },
      { type: 'bandit', x: 600, y: 1500, n: 1 }, { type: 'bandit', x: 1800, y: 1500, n: 1 },
    ],
    reinforce: [{ x: 300, y: 700 }, { x: 2100, y: 700 }, { x: 300, y: 1300 }, { x: 2100, y: 1300 },
      { x: 1280, y: 200 }, { x: 1200, y: 1600 }, { x: 600, y: 1040 }, { x: 1800, y: 1040 }],
    zones: [
      { name: '西乐园道', x: 0, y: 0, w: 600, h }, { name: '乐园广场', x: 600, y: 500, w: 1200, h: 800 },
      { name: '糖果北缘', x: 600, y: 0, w: 1200, h: 500 }, { name: '东乐园道', x: 1800, y: 0, w: 600, h },
      { name: '旋转木马南缘', x: 0, y: 1400, w: 2400, h: 400 },
      { name: '缝影鬼屋', x: 2400, y: 0, w: 565, h: 760 },
      { name: '云轨过山车', x: 2965, y: 0, w: 635, h: 760 },
      { name: '月缝剧场', x: 2980, y: 1020, w: 620, h: 780 },
      { name: '乐园东扩区', x: 2400, y: 760, w: 1200, h: 280 },
      { name: '东侧小食街', x: 2400, y: 1040, w: 580, h: 760 },
    ],
  }, 'playland'), F_MOVE | F_BULLET);
  // Fixed display rides between the promenades. Keep seeded scenery and navigation unchanged.
  park.props.push(
    { kind: 'park_pendulum', x: 2510, y: 906, rot: -Math.PI / 2, scale: .86, solid: false },
    { kind: 'park_flying_swing', x: 2455, y: 1410, rot: 0, scale: 1, solid: false },
    { kind: 'park_sky_tower', x: 2910, y: 900, rot: 0, scale: 1, solid: false },
    { kind: 'park_pirate_ship', x: 3330, y: 904, rot: 0, scale: 1, solid: false },
  );
  // Small ornamental islands frame the sunny promenade; not cover bodies.
  // An island has a canopy anchor, an asymmetrical hedge and two flower skirts.
  const beds = [
    [320,345,-.2,0], [610,284,.2,1], [1120,298,-.18,2], [1470,398,.23,0],
    [1940,370,-.15,1], [2380,324,.22,2], [2975,350,-.16,0], [3420,295,.28,2],
    [600,900,-.14,1], [1025,899,.25,2], [1584,886,-.28,0], [2110,910,.18,1],
    [2782,876,.19,2], [3075,911,-.14,1], [3513,907,-.15,0],
    [274,1060,.23,0], [756,1170,-.26,2], [967,1173,.22,1], [1510,1171,-.15,0],
    [1819,1130,-.28,1], [2080,1510,.13,2], [2260,1545,-.22,0],
    [2637,1400,.15,1], [2852,1490,-.2,0], [3448,1672,.18,2],
  ] as const;
  const treeGreens=['#7fae56','#91b973','#699451'];
  const shrubGreens=['#8bb55c','#a3bd6a','#6d9e60'];
  const petals=['#fff4d1','#f7b4cd','#f5cd62'];
  const portals=park.floors.flatMap(f=>(f.doors??[]));
  const occupies=(x:number,y:number,rx:number,ry:number,ox:number,oy:number,rw:number,rh:number)=>
    Math.abs(x-ox)<rx+rw && Math.abs(y-oy)<ry+rh;
  const garden: SceneryProp[]=[];
  const scatter=(kind:SceneryProp['kind'], x:number,y:number,rot:number,scale:number,paint:string) => {
    const [a,b]=kind==='park_garden_tree'?[32,28]:kind==='park_garden_shrub'?[23,18]:[39,22];
    const rx=(a*Math.abs(Math.cos(rot))+b*Math.abs(Math.sin(rot)))*scale;
    const ry=(a*Math.abs(Math.sin(rot))+b*Math.abs(Math.cos(rot)))*scale;
    if(x-rx<30||y-ry<30||x+rx>w-30||y+ry>h-30||overlapsRoad(park,x,y,rx,ry)||
      overlapsDoor(portals,x,y,rx+6,ry+6)||railClearance(train,x,y)<Math.max(rx,ry)+26) return;
    if(park.floors.some(f=>(f.roofed||f.x===3080&&f.y===1180)&&
      occupies(x,y,rx+10,ry+10,f.x+f.w/2,f.y+f.h/2,f.w/2,f.h/2))) return;
    // Reserve both ghost-house approaches and the landing zones on the new south shop exits.
    if([[2700,622,85,106],[2935,436,104,79],[2440,1251,72,39],[3012,1252,68,40]]
      .some(([ox,oy,rw,rh])=>occupies(x,y,rx,ry,ox,oy,rw,rh))) return;
    if([...park.spawns,...park.extractions,...park.containers,...park.enemySpots]
      .some(q=>occupies(x,y,rx,ry,q.x,q.y,'r' in q?q.r:32,'r' in q?q.r:32))) return;
    if(park.props.some(p=>{const b=propBox(p);return occupies(x,y,rx+7,ry+7,b.x,b.y,b.hw,b.hh);}))return;
    if(park.trees.some(t=>Math.hypot(x-t.x,y-t.y)<Math.max(rx,ry)+26))return;
    if(garden.some(p=>Math.hypot(x-p.x,y-p.y)<32))return;
    garden.push({kind,x,y,rot,scale,paint,solid:false});
  };
  for(const [i,[x,y,rot,tint]] of beds.entries()){
    const side=i%2===0?1:-1;
    scatter('park_garden_tree',x,y,rot,1+(i%3)*.15,treeGreens[tint]);
    scatter('park_garden_shrub',x+side*53,y+18,rot+.28,.76+(i%4)*.14,shrubGreens[tint]);
    scatter('park_flowerbed',x-side*39,y+44,rot-.13,.78+(i%3)*.1,petals[tint]);
    scatter('park_flowerbed',x+side*31,y-41,rot+.08,.66+(i%3)*.1,petals[(tint+1)%3]);
  }
  park.props.push(...garden);

  // Loading wicket: keep the path level with the warehouse aisle.
  park.pads.push({type:'base',x:2101,y:444,w:240,h:94});
  park.props.push(
    {kind:'signpost',x:2163,y:417,rot:.1,scale:.8,solid:false},
    {kind:'park_flowerbed',x:2320,y:553,rot:.1,scale:.65,solid:false},
    {kind:'wood_bench',x:2318,y:416,rot:0,scale:.7,solid:false},
  );
  // Append after biome scatter to keep the old container order stable.
  const parcel={type:'toolbox',x:2298,y:491,fixedItem:'magnet'};
  const def=CONTAINER_DEFS[parcel.type];
  park.containers.push(parcel);
  park.solids.push({id:park.solids.reduce((n,s)=>Math.max(n,s.id+1),0),t:0,
    x:parcel.x-def.w/2,y:parcel.y-def.h/2,w:def.w,h:def.h,r:0,
    f:F_MOVE,kind:'container',v:0,stamp:0,dead:false,hp:0});
  return park;
}

/** 鸭王王宫：双宝库提供顶级装备，鸭王在大厅轮换四种招式。 */
function buildMausoleum(): GameMap {
  const w = 3400, h = 3200, center = w / 2;
  const entry = { x: center, y: 2620 };
  const ambushTanks = ['range_t90', 'range_leopard2', 'range_challenger2', 'range_k2'] as const;
  const approaches = [
    [1290, 2040, 1290, 2390], [1510, 2010, 1470, 2320],
    [1890, 2010, 1930, 2320], [2110, 2040, 2110, 2390],
    [970, 2450, 1265, 2545], [2430, 2450, 2135, 2545],
    [940, 2920, 1290, 2745], [2460, 2920, 2110, 2745],
    [1090, 3000, 1440, 2860], [2310, 3000, 1960, 2860],
  ];
  const vehicleSpots: VehicleSpot[] = [
    { kind: 'range_type99', ...entry, heading: -Math.PI / 2, startsOccupied: true },
    ...approaches.map(([x, y, approachX, approachY], i): VehicleSpot => ({
      kind: ambushTanks[i % ambushTanks.length], x, y,
      heading: Math.atan2(approachY - y, approachX - x), hostile: true, approach: { x: approachX, y: approachY },
    })),
  ];
  const plaza = { x: 940, y: 1350, w: 1520, h: 1060 };
  const plazaMidY = plaza.y + plaza.h / 2;
  // Rounded road caps meet the outer edge of the plaza's border.
  const plazaRoadOffset = (ROAD_EDGE_WIDTH + ROYAL_PLAZA_BORDER_WIDTH) / 2;
  const plazaWestApproach = plaza.x - plazaRoadOffset;
  const plazaEastApproach = plaza.x + plaza.w + plazaRoadOffset;
  const sideDoorWidth = 152;
  const names = ['寒晶议事厅', '铁壁军械厅', '烈焰机库', '雷达指挥厅', '王座大厅'];
  const halls: RoomDef[] = [
    { name: names[0], x: 200, y: 2125, w: 680, h: 530, floor: 'tile', theme: 'frost', doorWidth: sideDoorWidth, doors: [['s', .5], ['e', .38]] },
    { name: names[1], x: 2520, y: 2100, w: 680, h: 540, floor: 'concrete', theme: 'guard', doorWidth: sideDoorWidth, doors: [['s', .5], ['n', .5]] },
    { name: names[2], x: 2550, y: 1320, w: 650, h: 550, floor: 'concrete', theme: 'air', doorWidth: sideDoorWidth, doors: [['s', .5], ['w', .4]] },
    { name: names[3], x: 200, y: 1100, w: 650, h: 520, floor: 'tile', theme: 'radar', doorWidth: sideDoorWidth, doors: [['s', .5], ['e', .44]] },
    { name: names[4], x: 975, y: 560, w: 1450, h: 595, floor: 'tile', theme: 'royal',
      kind: 'castle_wall', doorWidth: 216, doors: [['s', .5], ['n', .5]] },
    { name: '王家西宝库', x: 225, y: 166, w: 650, h: 304, floor: 'tile', theme: 'royal',
      doors: [['e', .55]], loot: [['safe', .18, .2], ['treasure_chest', .4, .72], ['coin_pile', .68, .23]] },
    { name: '王家东宝库', x: 2525, y: 166, w: 650, h: 304, floor: 'tile', theme: 'royal',
      doors: [['w', .55]], loot: [['safe', .8, .2], ['treasure_chest', .58, .73], ['coin_pile', .35, .23]] },
  ];
  const rooms = buildRooms(halls);
  const unit = (type: EnemyType, x: number, y: number): GauntletUnit => ({ type, x, y });
  const encounters: Omit<GauntletStage, 'name' | 'entrance'>[] = [
    { bosses: ['frostMarshal'], direction: '沿蓝雪道向西 · 走南门',
      guards: [unit('armored', 424, 2316), unit('shield', 630, 2394), unit('bandit', 744, 2340)],
      reinforcements: { frostMarshal: [unit('bandit', 425, 2177), unit('bandit', 634, 2177)] } },
    { bosses: ['ironGuard'], direction: '寒晶东门出 · 向东走铜道',
      guards: [unit('armored', 2720, 2392), unit('shield', 2830, 2492), unit('bandit', 3032, 2344)],
      reinforcements: { ironGuard: [unit('bandit', 2632, 2168), unit('bandit', 2976, 2200)] } },
    { bosses: ['flameAce'], bossArena: rooms.floors[2], direction: '走军械厅北门 · 过绯红长廊',
      guards: [unit('armored', 2724, 1632), unit('shield', 2800, 1760), unit('bandit', 3050, 1582)],
      reinforcements: { flameAce: [unit('bandit', 2829, 1410), unit('hen', 3090, 1785)] } },
    { bosses: ['radarWarden'], direction: '烈焰西门出 · 越旗庭向西',
      guards: [unit('armored', 423, 1420), unit('shield', 529, 1490), unit('bandit', 691, 1345)],
      reinforcements: { radarWarden: [unit('bandit', 446, 1172), unit('bandit', 628, 1216)] } },
    { bosses: ['broodQueen', 'duckKing'], direction: '雷达东门出 · 沿金阶入宫',
      guards: [
        unit('shield', 1565, 1038), unit('shield', 1835, 1038), unit('shield', 1700, 856),
        unit('armored', 1355, 962), unit('armored', 2045, 962), unit('armored', 1580, 810), unit('armored', 1820, 810),
        unit('bandit', 1136, 976), unit('bandit', 2264, 976), unit('bandit', 1136, 731), unit('bandit', 2264, 731),
        unit('hen', 1700, 682),
      ],
      reinforcements: {
        broodQueen: [unit('bandit', 1160, 638), unit('hen', 1400, 752), unit('bandit', 1510, 926)],
        duckKing: [unit('bandit', 2240, 638), unit('bandit', 2000, 752), unit('bandit', 1890, 926)],
      } },
  ];
  const southDoors = rooms.floors.slice(0, encounters.length)
    .map(floor => floor.doors!.find(door => door.horizontal && door.y > floor.y + floor.h / 2)!);
  const gauntlet: GauntletStage[] = encounters.map((encounter, i) => {
    const door = southDoors[i];
    return { ...encounter, name: names[i], entrance: { x: door.x, y: door.y + (i === 4 ? 125 : 70) } };
  });
  for (const [guardStage, door] of southDoors.entries()) {
    const palace = guardStage === southDoors.length - 1;
    for (const side of [-1, 1]) {
      vehicleSpots.push({ kind: ambushTanks[(guardStage * 2 + (side === 1 ? 1 : 0)) % ambushTanks.length],
        x: door.x + side * (palace ? 570 : 185), y: door.y + (palace ? 125 : 100),
        heading: Math.PI / 2, hostile: true, guardStage });
    }
  }
  const palaceStage = gauntlet.length - 1;
  vehicleSpots.push(
    { kind: 'howitzer', x: 1345, y: 1355, heading: Math.PI / 2, hostile: true, guardStage: palaceStage },
    { kind: 'howitzer', x: 2055, y: 1355, heading: Math.PI / 2, hostile: true, guardStage: palaceStage },
    { kind: 'howitzer', x: 1950, y: 1500, heading: Math.PI / 2, hostile: true, guardStage: palaceStage },
    { kind: 'antiair', x: 1160, y: 1445, heading: Math.PI / 2, hostile: true, guardStage: palaceStage },
    { kind: 'antiair', x: 2215, y: 1410, heading: Math.PI / 2, hostile: true, guardStage: palaceStage },
  );
  const perimeterLeft = 90, perimeterRight = 3286;
  const breachTop = 1890, breachBottom = 2068;
  const cloisters = [{ x:530, y:925, stage:3, name:'月桂回廊' }, { x:2870, y:1070, stage:2, name:'星火回廊' }];
  const cover: Cover[] = [
    ['wall', perimeterLeft, 92, 3220, 26], ['wall', perimeterLeft, 3080, 3220, 26],
    ...[perimeterLeft, perimeterRight].flatMap((x): Cover[] => [
      ['wall', x, 118, 24, breachTop - 118], ['wall', x, breachBottom, 24, 3080 - breachBottom],
    ]),
    // The north wall stays continuous until both rulers fall. The lateral portcullises then
    // turn the optional side courts into return routes from the two treasuries.
    ['castle_wall', -4, 560, 452, 18], ['castle_wall', 612, 560, 363, 18],
    ['castle_wall', 2425, 560, 363, 18], ['castle_wall', 2952, 560, w - 2948, 18],
    ...cloisters.flatMap(({x,y}):Cover[]=>[
      ['wall',x-212,578,20,y-578],['wall',x+192,578,20,y-578],
      ['wall',x-212,y,130,18],['wall',x+82,y,130,18],
    ]),
    ['wall', 340, 2250, 30, 107], ['wall', 524, 2480, 114, 27],
    ['cargo', 2720, 2230, 96, 45], ['cargo', 2900, 2470, 130, 47],
    ['cargo', 2710, 1440, 105, 44], ['rack', 2915, 1715, 99, 36],
    ['wall', 364, 1250, 30, 110], ['rack', 592, 1440, 94, 30],
    ['castle_wall', 1225, 808, 24, 113], ['castle_wall', 2151, 808, 24, 113],
  ];
  const water = [{ x: center, y: 280, r: 0, w: 440, h: 120 }];
  const solids = raidSolids(w, h, [...rooms.cover, ...cover], water, []);
  const gate = (stage: number, x: number, y: number, width: number, height: number) => {
    solids.push({ id: solids.length, kind: 'raid_gate', t: 0, x, y, w: width, h: height,
      r: 0, f: F_MOVE | F_BULLET | F_SIGHT, v: stage, stamp: 0, dead: false, hp: 0 });
  };
  // Each defeated general opens the next side hall. After the fourth, the castle opens.
  for (let i = 1; i < gauntlet.length; i++) {
    const door = southDoors[i];
    const width = halls[i].doorWidth!;
    const wallDepth = rooms.floors[i].wallInset!;
    gate(i - 1, door.x - width / 2, door.y - wallDepth / 2, width, wallDepth);
  }
  gate(4, center - 108, 560, 216, 18);
  // Side exits only unlock AFTER their own trial. No shortcut can enter a later hall early.
  for (let i=0;i<4;i++) {
    const f=rooms.floors[i], d=f.doors!.find(door=>door!==southDoors[i])!;
    const gw=d.horizontal?d.width:f.wallInset!, gh=d.horizontal?f.wallInset!:d.width;
    gate(i,d.x-gw/2,d.y-gh/2,gw,gh);
  }
  for(const {x,y,stage} of cloisters) {
    gate(stage,x-82,y,164,18);
    gate(4,x-82,560,164,18);
  }

  const props: SceneryProp[] = [];
  const scenic = (kind: SceneryProp['kind'], x: number, y: number, scale = 1, rot = 0) => {
    props.push({ kind, x, y, scale, rot, solid: false });
  };
  scenic('frost_pylon', 320, 2200, 1.25);
  scenic('ice_crystal', 692, 2220, 1.1);
  scenic('ice_block', 712, 2480, 1.15);
  scenic('ice_beacon', 305, 2510, 1.15);
  scenic('metal_workbench', 3085, 2560, 1.12);
  scenic('sandbag_wall', 2880, 2155, 1.1);
  scenic('fighter_jet_parked', 3065, 1475, 1.05, .42);
  scenic('furnace_vent', 2635, 1785, 1.08);
  scenic('fuel_tank', 3095, 1690, 1.07, Math.PI / 2);
  scenic('street_lamp', 2597, 1405, .86);
  scenic('radar_station', 296, 1175, 1.1);
  scenic('ice_beacon', 735, 1213, 1.15);
  scenic('antenna_mast', 715, 1510, .92);
  scenic('missile_rack', 303, 1490, .96);

  // Island-style canopies flank the halls without closing their south approaches.
  const broadleafTrees: Tree[] = [
    [325, 2056, 30], [719, 2055, 31], [328, 2746, 41],
    [2710, 2049, 26], [3062, 2049, 26], [3080, 2731, 41],
    [2602, 860, 39], [3138, 824, 44], [2415, 1277, 38],
    [244, 830, 38], [798, 802, 44], [1002, 1510, 40],
  ].map(([x, y, r], i) => ({ x, y, r, v: i % 3, kind: 'broadleaf', solid: false }));

  for (const side of [-1, 1]) {
    const wallX = side < 0 ? perimeterLeft + 12 : perimeterRight + 12;
    scenic('wall_rubble', wallX, breachTop + 21, .96, Math.PI / 2);
    scenic('wall_rubble', wallX, breachBottom - 21, 1.14, -Math.PI / 2);
    scenic('street_lamp', wallX - side * 65, 1980, .92);
    scenic('stone_lion', center + side * 143, 1190, 1.15);
    scenic('duck_king_statue', center + side * 266, 1210, 1.62);
    scenic('royal_lantern', center + side * 350, 1250, 1.1);
    // Mirror the gardens around the palace axis, clear of the stairs and crosswalk.
    scenic('royal_flowerbed', center + side * 495, 1225, 1.23);
    scenic('royal_flowerbed', center + side * 590, 1460, 1.28);
    scenic('royal_flowerbed', center + side * 215, 380, 1.1);
    scenic('royal_flowerbed', center + side * 530, 263, 1.16);
    for (const [offset, y, r, v] of [
      [475, 1320, 36, 0], [645, 1380, 38, 2],
      [287, 242, 32, 1], [530, 189, 40, 2],
    ]) {
      broadleafTrees.push({ x: center + side * offset, y, r, v, kind: 'broadleaf', solid: false });
    }
    scenic('royal_lantern', center + side * 526, 650, 1.1);
    scenic('fountain', center + side * 374, 316, 1.17);
    scenic('duck_king_statue', center + side * 322, 150, 1.16);
    scenic('palace_topiary', center + side * 329, 431, 1.1);
    scenic('palace_topiary', center + side * 655, 1820, .95);
    scenic('bench_park', center + side * 565, 1960, 1.0);
    // 旗庭南入口的夹道旗：让开中轴（玩家从凯旋门进来）和四辆伏击坦克的进场路线。
    // 凯旋门高约 146，俯视 45° 下高度投影会往北吃掉约 205（2472-205=2267），所以旗杆必须落在 y<=2240，
    // 否则旗杆整根被门楼挡住、只剩旗面露在门楼顶上（第一版放在 2330 就是这样）。
    scenic('royal_flagpole', center + side * 110, plazaMidY + 340, 1.17);
    scenic('palace_fountain', center + side * 350, plazaMidY + 18, 1.42);
    scenic('greek_column', center + side * 215, plazaMidY - 147, 1.15);
    scenic('royal_flowerbed', center + side * 350, plazaMidY - 140, 1.15);
    scenic('royal_flowerbed', center + side * 350, plazaMidY + 176, 1.18);
    scenic('royal_flagpole', center + side * 147, 2860, .96);
  }
  // 旗庭正中是金鸭喷泉（主角）；高旗立在金阶脚下，给中轴收尾。
  scenic('golden_duck_fountain', center, plazaMidY, 1);
  scenic('royal_carriage', center - 570, plazaMidY + 210, 1, .5);
  scenic('royal_flagpole', center, plazaMidY - 440, 1.32);
  scenic('triumphal_arch', center, plaza.y + plaza.h + 100);
  scenic('duck_throne', 1970, 677, 1.4);
  scenic('egg_nest', 1440, 690, 1.4);
  scenic('nest_cluster', 1300, 697, 1.05);
  scenic('nest_cluster', 1550, 687, 1.05);
  props.push({ kind: 'castle_steps', x: center, y: 1202, rot: Math.PI / 2, scale: 1, len: 96, width: 174, paint: '#d4a143', solid: false },
    { kind: 'stone_bridge', x: center, y: 280, rot: Math.PI / 2, scale: 1, len: 163, width: 125 });
  return withBiomeArt({
    w, h, solids, props, floors: rooms.floors, water, tracks: [], gauntlet, vehicleSpots, raidTime: 780,
    trees: broadleafTrees, decor: rooms.decor,
    roads: [
      [730, 2890, 1110, 2890, 1440, 2655, center, 2615, center, plaza.y + plaza.h + plazaRoadOffset],
      [2670, 2890, 2290, 2890, 1960, 2655, center, 2615],
      [540, 2691, 540, 2755, 958, 2755, 1110, 2890],
      [2860, 2676, 2860, 2760, 2445, 2760, 2290, 2890],
      [2875, 1906, 2875, 1979], [525, 1656, 525, 1979],
      [center, 1285, center, plaza.y - plazaRoadOffset],
      [110, 1979, 780, 1979, plazaWestApproach, plazaMidY],
      [3298, 1979, 2555, 1979, plazaEastApproach, 1938, plazaEastApproach, plazaMidY],
      [931, 333, 1080, 333, 1150, 400], [2469, 333, 2320, 333, 2250, 400],
      // Branches skirt the trial walls. These are real paths, not painted lines over obstacles.
      [930,2326,1130,2326,1440,2655],
      [2860,2056,2860,1979],
      [2502,1540,2470,1540,2470,1840,2555,1979],
      [898,1329,919,1329,919,1775,780,1979],
      [919,1329,919,1015,530,1015,530,970],
      [2470,1540,2470,1165,2870,1165,2870,1115],
      [530,885,530,514,915,514,1010,333],
      [2870,1030,2870,514,2485,514,2390,333],
    ],
    pads: [...rooms.pads,
      { type: 'royal_plaza', ...plaza },
      // Keep solid, procedural trees off the stair, the turning circles and the reward galleries.
      { type:'royal_parterre',x:1052,y:2442,w:1296,h:604 },
      ...cloisters.map(({x,y})=>({type:'royal_parterre',x:x-255,y:572,w:510,h:y-498})),
      { type: 'royal_garden', x: 1025, y: 125, w: 1350, h: 393 },
      { type: 'platform', x: 640, y: 2860, w: 182, h: 140 },
      { type: 'platform', x: 2578, y: 2860, w: 182, h: 140 },
    ],
    containers: [
      ...rooms.containers,
      { type: 'weaponcase', x: 674, y: 2943, fixedItem: 'rifle' },
      { type: 'weaponcase', x: 2726, y: 2943, fixedItem: 'rifle' },
      { type: 'medbox', x: 780, y: 2940 }, { type: 'medbox', x: 2620, y: 2940 },
      { type: 'medbox', x: 1190, y: 2205 }, { type: 'medbox', x: 2210, y: 2205 },
      { type: 'medbox', x: 1170, y: 1600 }, { type: 'medbox', x: 2220, y: 1540 },
      { type: 'weaponcase', x: 1700, y: 1560, fixedItem: 'lmg' },
      { type: 'safe', x: 450, y: 285, fixedItem: 'sniper' },
      { type: 'weaponcase', x: 2946, y: 293, fixedItem: 'ak' },
      ...cloisters.flatMap(({x,y}):ContainerSpot[]=>[
        {type:'medbox',x:x-110,y:y-115}, {type:'treasure_chest',x:x+110,y:705},
      ]),
    ],
    spawns: [{ ...entry, chick: [entry.x, entry.y] }],
    extractions: [{ id: 'A', name: '归家星线门', x: center, y: 426, r: 66 }],
    enemySpots: [
      { type: 'frostMarshal', x: 523, y: 2353, n: 1 },
      { type: 'ironGuard', x: 2890, y: 2352, n: 1 },
      { type: 'flameAce', x: 2880, y: 1582, n: 1 },
      { type: 'radarWarden', x: 500, y: 1366, n: 1 },
      { type: 'broodQueen', x: 1451, y: 838, n: 1 },
      { type: 'duckKing', x: 1950, y: 838, n: 1 },
    ],
    reinforce: [],
    zones: [
      ...halls.map(hall => ({ name: hall.name, x: hall.x, y: hall.y, w: hall.w, h: hall.h })),
      ...cloisters.map(({x,y,name})=>({name,x:x-212,y:578,w:424,h:y-578})),
      { name: '御花园', x: 1025, y: 125, w: 1350, h: 393 },
      { name: '中央旗庭', ...plaza },
      { name: '南侧集结营地', x: 0, y: 2810, w, h: 390 },
    ],
  }, 'mausoleum');
}

function buildVehicleRange(): GameMap {
  const w = 2820, h = 2150;
  const water = [{ x: 420, y: 1170, r: 0, w: 400, h: 302 }];
  const cover: Cover[] = [
    ['cargo', 250, 159, 146, 62], ['cargo', 425, 159, 146, 62], ['rack', 2320, 165, 183, 44],
    ['cargo', 670, 1670, 150, 67], ['wall', 245, 1560, 330, 20],
    ['wall', 2420, 780, 270, 18], ['wall', 2670, 880, 18, 405],
    ['sandbag', 1810, 960, 128, 25], ['cargo', 2390, 1180, 115, 48],
  ];
  const solids = raidSolids(w, h, cover, water, []);
  for (const solid of solids) if (solid.kind !== 'water') solid.f |= F_VEHICLE_BANK;
  for (const [x, y] of [[1990, 920], [2150, 920], [2320, 920], [2010, 1080], [2200, 1080], [2540, 1050]]) {
    solids.push({ id: solids.length, t: 1, x, y, w: 0, h: 0, r: 24, f: F_BULLET, kind: 'range_target', v: 0, stamp: 0, dead: false, hp: 0 });
  }
  const pads: Pad[] = [
    { type: 'runway', x: 220, y: 355, w: 2350, h: 248 },
    { type: 'platform', x: 875, y: 648, w: 720, h: 210 },
    { type: 'platform', x: 833, y: 1472, w: 770, h: 247 },
    { type: 'platform', x: 1865, y: 1400, w: 555, h: 202 },
    { type: 'platform', x: 1960, y: 880, w: 465, h: 266 },
    { type: 'platform', x: 100, y: 1760, w: 1050, h: 330 },
  ];
  const roads = [[1210, 1930, 1210, 1755], [720, 1399, 1210, 1399, 1680, 1399, 1800, 1320], [1210, 1399, 1210, 902]];
  const vehicleSpots: VehicleSpot[] = [
    { kind: 'tank', x: 1210, y: 1620, heading: -Math.PI / 2 },
    { kind: 'range_t90', x: 220, y: 1925, heading: -Math.PI / 2, paint: '#526744' },
    { kind: 'range_leopard2', x: 430, y: 1925, heading: -Math.PI / 2, paint: '#b39b63' },
    { kind: 'range_challenger2', x: 640, y: 1925, heading: -Math.PI / 2, paint: '#58654a' },
    { kind: 'range_type99', x: 850, y: 1925, heading: -Math.PI / 2, paint: '#64754d' },
    { kind: 'range_k2', x: 1060, y: 1925, heading: -Math.PI / 2, paint: '#77714f' },
    { kind: 'aav', x: 940, y: 1620, heading: -Math.PI / 2 },
    { kind: 'btr', x: 1480, y: 1620, heading: -Math.PI / 2 },
    { kind: 'fighter', x: 1050, y: 754, heading: -Math.PI / 2 },
    { kind: 'transport', x: 1440, y: 754, heading: -Math.PI / 2 },
    { kind: 'howitzer', x: 1980, y: 1510, heading: -Math.PI / 2 },
    { kind: 'antiair', x: 2300, y: 1510, heading: -Math.PI / 2 },
    { kind: 'pickupF150', x: 760, y: 1280, heading: Math.PI / 2, paint: '#496579' },
    { kind: 'pickupSilverado', x: 1760, y: 1890, heading: Math.PI / 2, paint: '#7c6b50' },
    { kind: 'brambleBeetle', x: 2110, y: 1870, heading: Math.PI / 2, paint: '#dba750' },
    { kind: 'sedanCharger', x: 2450, y: 1870, heading: Math.PI / 2, paint: '#6c4844' },
  ];
  const props: SceneryProp[] = [
    // 飞行区：跑道北侧的补给堆场与引导灯。
    { kind: 'antenna_mast', x: 2530, y: 208, scale: 1.1, rot: 0 },
    { kind: 'antenna_mast', x: 2560, y: 690, scale: 1, rot: 0 },
    { kind: 'fuel_tank', x: 649, y: 195, scale: 1, rot: 0 },
    { kind: 'crate_stack', x: 760, y: 250, scale: 1, rot: 0 },
    { kind: 'crate_stack', x: 880, y: 262, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 1150, y: 330, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 1650, y: 330, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 2150, y: 330, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 700, y: 754, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 1720, y: 754, scale: 1, rot: 0 },
    // 靶区：北侧一排毛绒靶标当背板，南侧两座收尾，射击位补上沙袋。
    { kind: 'plush_target', x: 2040, y: 845, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2200, y: 845, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2360, y: 845, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2575, y: 920, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2040, y: 1235, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2200, y: 1235, scale: 1, rot: 0 },
    { kind: 'sandbag_wall', x: 1830, y: 1060, scale: 1, rot: Math.PI / 2 },
    { kind: 'sandbag_wall', x: 1830, y: 1160, scale: 1, rot: Math.PI / 2 },
    { kind: 'tire_stack_plush', x: 2590, y: 1160, scale: 1, rot: 0 },
    // 火炮阵地：阵位前后各一道沙袋，角落堆弹药箱和落点靶。
    { kind: 'sandbag_wall', x: 2100, y: 1370, scale: 1, rot: 0 },
    { kind: 'sandbag_wall', x: 2150, y: 1650, scale: 1, rot: 0 },
    { kind: 'crate_stack', x: 1880, y: 1650, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2480, y: 1380, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 2480, y: 1620, scale: 1, rot: 0 },
    // 装甲车场：两侧各两摞轮胎，和车场里的载具呼应。
    { kind: 'tire_stack_plush', x: 775, y: 1500, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 775, y: 1590, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 1660, y: 1545, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 1660, y: 1680, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 880, y: 1750, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 1620, y: 1750, scale: 1, rot: 0 },
    // 主战坦克展示区：北缘一道沙袋围栏加两盏灯。
    { kind: 'sandbag_wall', x: 300, y: 1722, scale: 1, rot: 0 },
    { kind: 'sandbag_wall', x: 600, y: 1722, scale: 1, rot: 0 },
    { kind: 'sandbag_wall', x: 1060, y: 1722, scale: 1, rot: 0 },
    { kind: 'street_lamp', x: 150, y: 1740, scale: 1, rot: 0 },
    // 两栖试车池：岸边轮胎当护舷，靶标当试车标桩。
    { kind: 'tire_stack_plush', x: 690, y: 1050, scale: 1, rot: 0 },
    { kind: 'tire_stack_plush', x: 690, y: 1130, scale: 1, rot: 0 },
    { kind: 'sandbag_wall', x: 420, y: 970, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 140, y: 1170, scale: 1, rot: 0 },
    { kind: 'plush_target', x: 420, y: 1370, scale: 1, rot: 0 },
  ];
  // 场区四周的防风林，纯装饰，不参与碰撞。
  const trees: Tree[] = [];
  const plant = (x: number, y: number, r: number) => trees.push({ x, y, r, v: (trees.length * 7) % 3, kind: 'cedar', solid: false });
  for (const x of [760, 950, 1140, 1330, 1520, 1710, 1900, 2090]) plant(x, 95, 36 + ((x / 190) % 3) * 5);
  for (const y of [700, 880, 1060, 1240, 1420, 1600]) plant(80, y, 36 + ((y / 180) % 3) * 5);
  for (const y of [300, 480, 660, 1340, 1520, 1700, 1880, 2050]) plant(2740, y, 36 + ((y / 180) % 3) * 5);
  for (const x of [1300, 1490, 1680, 1870, 2060, 2250, 2440, 2630]) plant(x, 2080, 36 + ((x / 190) % 3) * 5);
  // 裸地上的碎石与草丛，避开一切已摆好的东西，让场区读起来是修整过的。
  const decor: Decor[] = [];
  {
    const rnd = mulberry32(4109);
    const nearRoad = (x: number, y: number) => roads.some((road) => {
      for (let i = 0; i + 3 < road.length; i += 2) {
        if (segmentIntersectsRect(road[i], road[i + 1], road[i + 2], road[i + 3], x - 48, y - 48, x + 48, y + 48)) return true;
      }
      return false;
    });
    const blocked = (x: number, y: number) =>
      nearRoad(x, y) ||
      pads.some(p => x > p.x - 14 && x < p.x + p.w + 14 && y > p.y - 14 && y < p.y + p.h + 14) ||
      solids.some(s => s.t === 0
        ? x > s.x - 18 && x < s.x + s.w + 18 && y > s.y - 18 && y < s.y + s.h + 18
        : Math.hypot(x - s.x, y - s.y) < s.r + 18) ||
      props.some(p => Math.hypot(x - p.x, y - p.y) < 64) ||
      trees.some(t => Math.hypot(x - t.x, y - t.y) < t.r + 16) ||
      vehicleSpots.some(v => Math.hypot(x - v.x, y - v.y) < 100) ||
      Math.hypot(x - 1210, y - 1710) < 96;
    for (let tries = 0; decor.length < 120 && tries < 5000; tries++) {
      const x = 60 + rnd() * (w - 120), y = 60 + rnd() * (h - 120);
      if (blocked(x, y)) continue;
      decor.push({ x, y, t: rnd() < 0.5 ? 2 : 0, s: 3 + rnd() * 5, c: Math.floor(rnd() * 4), rot: rnd() * TAU_STATIC });
    }
  }
  return withAssetCollisions({
    w, h, water, solids, props, pads, vehicleSpots, decor, trees,
    floors: [], tracks: [], containers: [], reinforce: [], extractions: [], enemySpots: [],
    roads,
    spawns: [{ x: 1210, y: 1710, chick: [0, 0] }],
    zones: [
      { name: '装甲车场', x: 825, y: 1435, w: 780, h: 370 },
      { name: '各国主战坦克展示区', x: 100, y: 1760, w: 1050, h: 330 },
      { name: '飞行区', x: 220, y: 355, w: 2350, h: 512 },
      { name: '火炮阵地', x: 1820, y: 1340, w: 680, h: 320 },
      { name: '靶区', x: 1770, y: 828, w: 900, h: 482 },
      { name: '两栖试车池', x: 170, y: 936, w: 500, h: 455 },
    ],
  });
}

export function buildMap(): GameMap {
  const rnd = mulberry32(20251118);
  const R = (a: number, b: number) => a + rnd() * (b - a);
  const solids: Solid[] = [];
  let sid = 0;
  const addRect = (x: number, y: number, w: number, h: number, f: number, kind: string, v = 0) => {
    const s: Solid = { id: sid++, t: 0, x, y, w, h, r: 0, f, kind, v, stamp: 0, dead: false, hp: 0 };
    solids.push(s);
    return s;
  };
  const addCircle = (x: number, y: number, r: number, f: number, kind: string, hp = 0, v = 0) => {
    const s: Solid = { id: sid++, t: 1, x, y, w: 0, h: 0, r, f, kind, v, stamp: 0, dead: false, hp };
    solids.push(s);
    return s;
  };
  const WALL = F_MOVE | F_BULLET | F_SIGHT;
  const LOW = F_MOVE | F_BULLET;

  const floors: Floor[] = [];
  const containers: ContainerSpot[] = [];

  const hWall = (x0: number, x1: number, y: number, gaps: [number, number][], doors: DoorPassage[]) => {
    const cuts = gaps.map(([p, gw]) => [x0 + (x1 - x0) * p - gw / 2, x0 + (x1 - x0) * p + gw / 2]).sort((a, b) => a[0] - b[0]);
    let cx = x0;
    for (const [a, b] of cuts) {
      doors.push(doorPassage((a + b) / 2, y + T / 2, b - a, T, true));
      if (a - cx > 2) addRect(cx, y, a - cx, T, WALL, 'wall');
      cx = b;
    }
    if (x1 - cx > 2) addRect(cx, y, x1 - cx, T, WALL, 'wall');
  };
  const vWall = (y0: number, y1: number, x: number, gaps: [number, number][], doors: DoorPassage[]) => {
    const cuts = gaps.map(([p, gw]) => [y0 + (y1 - y0) * p - gw / 2, y0 + (y1 - y0) * p + gw / 2]).sort((a, b) => a[0] - b[0]);
    let cy = y0;
    for (const [a, b] of cuts) {
      doors.push(doorPassage(x + T / 2, (a + b) / 2, b - a, T, false));
      if (a - cy > 2) addRect(x, cy, T, a - cy, WALL, 'wall');
      cy = b;
    }
    if (y1 - cy > 2) addRect(x, cy, T, y1 - cy, WALL, 'wall');
  };

  for (const b of BUILDINGS) {
    const { x, y, w, h } = b;
    const doors: DoorPassage[] = [];
    floors.push({ x, y, w, h, type: b.floor, name: b.name, roofed: true, doors });
    const g = (side: string) => b.doors.filter((d) => d[0] === side).map((d) => [d[1], d[2]] as [number, number]);
    hWall(x, x + w, y, g('n'), doors);
    hWall(x, x + w, y + h - T, g('s'), doors);
    vWall(y + T, y + h - T, x, g('w'), doors);
    vWall(y + T, y + h - T, x + w - T, g('e'), doors);
    for (const [axis, p, gp, gw] of b.parts || []) {
      if (axis === 'v') vWall(y + T, y + h - T, x + w * p - T / 2, [[gp, gw]], doors);
      else hWall(x + T, x + w - T, y + h * p - T / 2, [[gp, gw]], doors);
    }
    for (const r of b.racks || []) addRect(r[0], r[1], r[2], r[3], WALL, 'rack', Math.floor(rnd() * 3));
    for (const [type, rx, ry] of b.cont || []) {
      const d = CONTAINER_DEFS[type];
      const hw = d.w / 2, hh = d.h / 2;
      const cx = x + T + 6 + hw + rx * (w - 2 * T - 12 - 2 * hw);
      const cy = y + T + 6 + hh + ry * (h - 2 * T - 12 - 2 * hh);
      containers.push({ type, x: cx, y: cy });
    }
    for (const [type, ax, ay] of b.abs || []) containers.push({ type, x: ax, y: ay });
  }
  for (const [type, ax, ay] of OPEN_CONTAINERS) containers.push({ type, x: ax, y: ay });
  containers.push({ type: 'vending', x: 2688, y: 274 });
  for (const c of containers) {
    const d = CONTAINER_DEFS[c.type];
    addRect(c.x - d.w / 2, c.y - d.h / 2, d.w, d.h, F_MOVE, 'container');
  }

  // 原军事基地围栏已拆除：这一块现在是镇中心（市政厅 + 购物中心 + 停车场 + 中心广场），不设围栏。

  // Sandbags（只剩铁路货场两处；原基地内的七处随基地一起拆除）
  for (const s of [[2900, 2120, 80, 22], [260, 2120, 22, 70]]) addRect(s[0], s[1], s[2], s[3], LOW, 'sandbag');
  // 车辆与油桶由 scenery prop 和对应的资产碰撞体组成。
  // Shipping containers & train cars (tall, block sight)
  addRect(2780, 960, 170, 64, WALL, 'cargo', 0);
  addRect(2870, 1080, 64, 170, WALL, 'cargo', 1);
  addRect(2350, 1300, 64, 170, WALL, 'cargo', 2);
  addRect(1960, 1880, 150, 60, WALL, 'cargo', 1);
  addRect(1000, 1780, 64, 150, WALL, 'cargo', 0);
  for (const tc of [[700, 2040, 280, 50], [1060, 2040, 280, 50], [1900, 2120, 300, 50], [2280, 2040, 260, 50]]) addRect(tc[0], tc[1], tc[2], tc[3], WALL, 'train', Math.floor(rnd() * 3));
  // Explosive barrels（原基地内的两处随基地一起拆除）
  for (const b of [[2470, 618], [2800, 640], [2640, 470], [2760, 1272], [2470, 1262], [1180, 1960], [830, 1330], [1990, 470]]) addCircle(b[0], b[1], 14, LOW, 'barrel', 20);
  // Water
  const water = [
    { x: 540, y: 400, r: 150 }, { x: 680, y: 430, r: 120 }, { x: 450, y: 480, r: 105 }, { x: 610, y: 300, r: 95 },
  ];
  for (const wv of water) addCircle(wv.x, wv.y, wv.r - 6, F_MOVE, 'water');
  // Map bounds
  addRect(-200, -200, MAP_W + 400, 200, WALL, 'bound');
  addRect(-200, MAP_H, MAP_W + 400, 200, WALL, 'bound');
  addRect(-200, 0, 200, MAP_H, WALL, 'bound');
  addRect(MAP_W, 0, 200, MAP_H, WALL, 'bound');

  const tracks = [2060, 2140];
  const roadNetwork = connectBuildingRoads([
    [-50, 830, 600, 842, 1150, 830, 2170, 830, 2700, 820, 3250, 832],
    [-50, 1720, 1150, 1720, 2170, 1720, 3250, 1714],
    [1150, -50, 1150, 830, 1150, 1720, 1150, 1990],
    [2170, -50, 2170, 830, 2170, 1720, 2170, 1990],
    // 镇中心主街：东西向 y=1240 横穿整个镇中心，南北向 x=1650 从北主路直通南主路。
    [1150, 1240, 2170, 1240], [1650, 830, 1650, 1720],
    [1610, 1720, 1610, 1795], [2170, 600, 2420, 610],
  ], floors, water);
  const { roads } = roadNetwork;

  const pads: Pad[] = [
    // 镇中心（原军事基地水泥地）：西南角停车场、东南角中心广场
    { type: 'parking', x: 1250, y: 1300, w: 340, h: 230 },
    { type: 'plaza', x: 1710, y: 1300, w: 330, h: 230 },
    { type: 'canopy', x: 2380, y: 490, w: 380, h: 110 },
    { type: 'parking', x: 2290, y: 630, w: 200, h: 100 },
    { type: 'platform', x: 2860, y: 2150, w: 260, h: 120 },
    { type: 'helipad', x: 2990 - 75, y: 190 - 75, w: 150, h: 150 },
    { type: 'dock', x: 150, y: 260, w: 180, h: 34 },
  ];

  const extractions: ExtractDef[] = [
    { id: 'A', name: '湖畔码头', x: 190, y: 200, r: 85 },
    { id: 'B', name: '直升机坪', x: 2990, y: 190, r: 85 },
    { id: 'C', name: '下水道井口', x: 200, y: 2215, r: 85 },
    { id: 'D', name: '火车站台', x: 2990, y: 2210, r: 85 },
  ];

  const spawns: SpawnDef[] = [
    { x: 80, y: 900, chick: [470, 930] },
    { x: 1110, y: 105, chick: [1030, 420] },
    { x: 3120, y: 830, chick: [3060, 1180] },
    { x: 1620, y: 2290, chick: [1300, 2230] },
  ];

  const enemySpots: EnemySpot[] = [
    { type: 'bandit', x: 480, y: 1262, n: 1 }, { type: 'bandit', x: 330, y: 1255, n: 1 }, { type: 'bandit', x: 700, y: 1460, n: 1 },
    { type: 'bandit', x: 930, y: 420, n: 1 }, { type: 'bandit', x: 300, y: 560, n: 1 },
    { type: 'chicken', x: 1590, y: 690, n: 5 }, { type: 'lookout', x: 1440, y: 300, n: 1 }, { type: 'bandit', x: 1840, y: 470, n: 1 },
    { type: 'bandit', x: 2610, y: 470, n: 1 }, { type: 'bandit', x: 2650, y: 330, n: 1 }, { type: 'elite', x: 2900, y: 380, n: 1 },
    // 镇中心：南北主街上的鹅、停车场的装甲兵、购物中心里的精英、主街口的匪徒
    { type: 'goose', x: 1650, y: 1420, n: 1 }, { type: 'armored', x: 1420, y: 1500, n: 1 }, { type: 'elite', x: 1890, y: 1100, n: 1 }, { type: 'bandit', x: 1650, y: 1100, n: 1 },
    { type: 'shield', x: 2350, y: 860, n: 1 }, { type: 'shield', x: 900, y: 1720, n: 1 },
    { type: 'hen', x: 2050, y: 1600, n: 1 }, { type: 'hen', x: 600, y: 2050, n: 1 },
    { type: 'bandit', x: 2480, y: 1071, n: 1 }, { type: 'bandit', x: 2830, y: 1500, n: 1 }, { type: 'elite', x: 2810, y: 1290, n: 1 },
    { type: 'bandit', x: 1200, y: 1950, n: 1 }, { type: 'lookout', x: 2050, y: 2010, n: 1 }, { type: 'chicken', x: 620, y: 2250, n: 4 },
    { type: 'bandit', x: 1600, y: 1910, n: 1 }, { type: 'chicken', x: 2600, y: 1850, n: 4 },
  ];

  const reinforce = [
    { x: 60, y: 420 }, { x: 60, y: 1500 }, { x: 60, y: 1950 }, { x: 760, y: 60 }, { x: 2000, y: 60 }, { x: 2620, y: 60 },
    { x: 3140, y: 560 }, { x: 3140, y: 1500 }, { x: 3140, y: 1900 }, { x: 2450, y: 2350 }, { x: 860, y: 2350 }, { x: 1700, y: 1770 },
  ];

  const zones: Zone[] = [
    { name: '湖畔', x: 0, y: 0, w: 1100, h: 860 },
    { name: '农场', x: 1100, y: 0, w: 1100, h: 860 },
    { name: '加油站', x: 2200, y: 0, w: 1000, h: 860 },
    { name: '村庄', x: 0, y: 860, w: 1150, h: 940 },
    { name: '镇中心', x: 1150, y: 860, w: 1020, h: 940 },
    { name: '仓库区', x: 2170, y: 860, w: 1030, h: 940 },
    { name: '铁路货场', x: 0, y: 1800, w: 3200, h: 600 },
  ];

  // ---------- placement helpers ----------
  const distSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  };
  const nearRoad = (x: number, y: number, pad: number) => {
    for (const r of roads) for (let i = 0; i + 3 < r.length; i += 2) if (distSeg(x, y, r[i], r[i + 1], r[i + 2], r[i + 3]) < 34 + pad) return true;
    return false;
  };
  const isFree = (x: number, y: number, pad: number, roadPad = pad) => {
    if (x < 30 || y < 30 || x > MAP_W - 30 || y > MAP_H - 30) return false;
    for (const ty of tracks) if (Math.abs(y - ty) < 68 + pad) return false;
    for (const f of floors) if (x > f.x - pad && x < f.x + f.w + pad && y > f.y - pad && y < f.y + f.h + pad) return false;
    for (const p of pads) if (p.type !== 'field' && x > p.x - pad && x < p.x + p.w + pad && y > p.y - pad && y < p.y + p.h + pad) return false;
    for (const s of solids) {
      if (s.kind === 'bound') continue;
      if (s.t === 0) { if (x > s.x - pad && x < s.x + s.w + pad && y > s.y - pad && y < s.y + s.h + pad) return false; }
      else if (Math.hypot(x - s.x, y - s.y) < s.r + pad + (s.kind === 'water' ? 24 : 0)) return false;
    }
    for (const e of extractions) if (Math.hypot(x - e.x, y - e.y) < e.r + pad + 10) return false;
    for (const s of spawns) if (Math.hypot(x - s.x, y - s.y) < 70 + pad) return false;
    for (const r of reinforce) if (Math.hypot(x - r.x, y - r.y) < 50 + pad) return false;
    for (const c of containers) if (Math.hypot(x - c.x, y - c.y) < 40 + pad) return false;
    for (const e of enemySpots) if (Math.hypot(x - e.x, y - e.y) < 30 + pad) return false;
    if (nearRoad(x, y, roadPad)) return false;
    return true;
  };

  const trees: Tree[] = [];
  let tries = 0;
  while (trees.length < 125 && tries < 6000) {
    tries++;
    const x = R(40, MAP_W - 40), y = R(40, MAP_H - 40);
    // The open farmyard stays free of randomly placed trees.
    if (x > 1262 && x < 1942 && y > 492 && y < 714) continue;
    if (!isFree(x, y, 30)) continue;
    let ok = true;
    for (const t of trees) if (Math.hypot(t.x - x, t.y - y) < 70) { ok = false; break; }
    if (!ok) continue;
    const r = R(32, 46);
    trees.push({ x, y, r, v: Math.floor(rnd() * 3), solid: true });
    addCircle(x, y, 13, LOW, 'tree');
  }
  // rocks
  tries = 0;
  let rocks = 0;
  while (rocks < 26 && tries < 3000) {
    tries++;
    const x = R(40, MAP_W - 40), y = R(40, MAP_H - 40);
    if (!isFree(x, y, 26)) continue;
    let ok = true;
    for (const t of trees) if (Math.hypot(t.x - x, t.y - y) < 60) { ok = false; break; }
    if (!ok) continue;
    addCircle(x, y, R(13, 21), LOW, 'rock', 0, Math.floor(rnd() * 3));
    rocks++;
  }
  // border trees (decor only, outside play space)
  for (let x = -30; x < MAP_W + 60; x += R(55, 80)) {
    trees.push({ x, y: R(-40, -10), r: R(38, 52), v: Math.floor(rnd() * 3), solid: false });
    trees.push({ x, y: MAP_H + R(10, 40), r: R(38, 52), v: Math.floor(rnd() * 3), solid: false });
  }
  for (let y = 20; y < MAP_H; y += R(55, 80)) {
    if (Math.abs(y - tracks[0]) < 75 || Math.abs(y - tracks[1]) < 75) continue;
    trees.push({ x: R(-40, -10), y, r: R(38, 52), v: Math.floor(rnd() * 3), solid: false });
    trees.push({ x: MAP_W + R(10, 40), y, r: R(38, 52), v: Math.floor(rnd() * 3), solid: false });
  }
  // 铁路两侧的装饰树：留出轨道净空，南北各一排。
  const railTree = (x: number, y: number) => {
    const r = R(30, 42);
    if (y < 80 || y > MAP_H - 80) return;
    if (!isFree(x, y, r + 8)) return;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < r + t.r + 18)) return;
    trees.push({ x, y, r, v: Math.floor(rnd() * 3), solid: true });
    addCircle(x, y, 13, LOW, 'tree');
  };
  for (let x = 90; x < MAP_W - 90; x += R(130, 180)) {
    railTree(x + R(-18, 18), 1950 + R(-12, 12));
    railTree(x + R(-18, 18), 2265 + R(-10, 18));
  }

  const decor: Decor[] = [];
  const addDecor = (n: number, t: number, pad: number, sMin: number, sMax: number) => {
    let k = 0, tr = 0;
    while (k < n && tr < n * 8) {
      tr++;
      const x = R(20, MAP_W - 20), y = R(20, MAP_H - 20);
      if (!isFree(x, y, pad, -18)) continue;
      decor.push({ x, y, t, s: R(sMin, sMax), c: Math.floor(rnd() * 4), rot: R(0, Math.PI * 2) });
      k++;
    }
  };
  addDecor(70, 3, 18, 14, 24); // bushes
  addDecor(1100, 0, -4, 3, 7); // tufts
  addDecor(260, 1, -4, 2, 3.5); // flowers
  addDecor(170, 2, -2, 2, 5); // pebbles

  const props: SceneryProp[] = [
    { kind: 'freight_boxcar', x: 720, y: 2140, rot: 0, scale: 1 },
    { kind: 'freight_flatcar', x: 910, y: 2140, rot: 0, scale: 1 },
    { kind: 'freight_boxcar', x: 2550, y: 2140, rot: 0, scale: 1 },
    // 车位中的美式装饰载具，独立于可驾驶车辆。
    { kind: 'delivery_truck', x: 2390, y: 685, rot: Math.PI / 2, scale: .76, americanRig: true },
    { kind: 'pickup_truck', x: 2870, y: 530, rot: Math.PI / 2, scale: 1.05, americanRig: true },
    { kind: 'barrels', x: 2560, y: 542, scale: 1.0, rot: 0 },
    { kind: 'barrels', x: 2700, y: 542, scale: 1.0, rot: 0 },
    { kind: 'flatbed', x: 1010, y: 1585, rot: Math.PI / 2, scale: .88, americanRig: true },
    { kind: 'dump_truck', x: 3045, y: 1020, rot: Math.PI / 2, scale: 1, americanRig: true },
    { kind: 'container_truck', x: 2845, y: 1860, rot: Math.PI * 1.5, scale: .92, americanRig: true },
    // 农场区：湖畔小木船（水塘边，装饰）
    { kind: 'rowboat', x: 540, y: 400, rot: 0, scale: 0.9 },
    { kind: 'fountain', x: 1080, y: 1150, rot: 0, scale: 0.9 },
    { kind: 'billboard', x: 2265, y: 960, rot: 0, scale: 0.85 },
    { kind: 'vending_machine', x: 2688, y: 274, rot: 0, scale: 0.8 },
    { kind: 'bedside_cabinet', x: 900, y: 300, rot: 0, scale: 0.7 },
    // The farmhouse now uses wall-mounted fittings; keep the path to its medical box open.
    { kind: 'wood_chair', x: 1830, y: 355, rot: 0, scale: 0.75 },
    { kind: 'potted_flower', x: 1070, y: 280, rot: 0, scale: 0.75 },
    // 农舍院子保留家具与浆果丛，草捆随田块放置。
    // 这两件原本被农舍南门的门前铺地挤进「农舍东」田块，会让整块田被跳过；改到农舍西南角。
    { kind: 'wood_table', x: 1272, y: 585, rot: 0, scale: 0.92 },
    { kind: 'wood_bench', x: 1262, y: 680, rot: 0, scale: 0.86 },
    { kind: 'berry_bush', x: 2000, y: 420, rot: 0, scale: 0.95 },
    { kind: 'crate_stack', x: 1250, y: 490, rot: 0, scale: 0.95 },
    { kind: 'nest_cluster', x: 1120, y: 780, rot: 0, scale: 0.9 },
    // 鸭岛道路设施：公交站与指路牌，沿两条主干道分布
    { kind: 'bus_stop', x: 300, y: 782, rot: 0, scale: 0.95 },
    { kind: 'bus_stop', x: 1010, y: 782, rot: 0, scale: 0.95 },
    { kind: 'bus_stop', x: 1800, y: 782, rot: 0, scale: 0.95 },
    { kind: 'bus_stop', x: 2640, y: 782, rot: 0, scale: 0.95 },
    { kind: 'bus_stop', x: 700, y: 1672, rot: 0, scale: 0.95 },
    { kind: 'bus_stop', x: 1850, y: 1672, rot: 0, scale: 0.95 },
    { kind: 'signpost', x: 520, y: 892, rot: 0, scale: 1 },
    { kind: 'signpost', x: 1060, y: 892, rot: Math.PI / 2, scale: 1 },
    { kind: 'signpost', x: 1225, y: 900, rot: 0, scale: 1 },
    { kind: 'signpost', x: 2300, y: 892, rot: Math.PI / 2, scale: 1 },
    { kind: 'signpost', x: 380, y: 1772, rot: 0, scale: 1 },
    { kind: 'signpost', x: 1240, y: 1772, rot: Math.PI / 2, scale: 1 },
    { kind: 'signpost', x: 2100, y: 1772, rot: 0, scale: 1 },
    { kind: 'signpost', x: 2820, y: 1772, rot: Math.PI / 2, scale: 1 },
    // ===== 鸭鸭岛地标与分区主角 =====
    // 农场区主角：毛绒风车。立在「谷仓南」「农舍东」「农舍南」三块农田围出来的空档里，
    // 不压任何一块田（addIslandFields 按视觉框 + 12px 余量判重叠，风车必须落在田外）。
    // 农田之外不再出现第二座风车。
    { kind: 'windmill_plush', x: 1670, y: 525, rot: 0, scale: 1 },
    // 稻草鸭守望者：全部挪到地图外围，守着岛的四个方向。
    { kind: 'scarecrow_duck', x: 260, y: 130, rot: 0, scale: 1 },
    { kind: 'scarecrow_duck', x: 3060, y: 620, rot: 0, scale: 1 },
    { kind: 'scarecrow_duck', x: 112, y: 1560, rot: 0, scale: 1 },
    { kind: 'scarecrow_duck', x: 3060, y: 1800, rot: 0, scale: 1 },
    { kind: 'scarecrow_duck', x: 898, y: 2310, rot: 0, scale: 1 },
    // 农场区补件
    { kind: 'mailbox', x: 1930, y: 430, rot: 0, scale: 1 },
    // 湖畔区：码头栈桥、湖边野餐、沿湖小路的路灯
    { kind: 'wood_steps', x: 350, y: 312, rot: 0, scale: 1 },
    { kind: 'bollard', x: 150, y: 320, rot: 0, scale: 1 },
    { kind: 'rope_coil', x: 244, y: 340, rot: 0, scale: 1 },
    { kind: 'water_bucket', x: 438, y: 252, rot: 0, scale: 1 },
    { kind: 'mailbox', x: 1085, y: 330, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 865, y: 480, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 760, y: 665, rot: 0, scale: 1 },
    { kind: 'wood_table', x: 860, y: 640, rot: 0, scale: 0.92 },
    { kind: 'wood_bench', x: 800, y: 752, rot: 0, scale: 0.86 },
    // 加油站区主角：毛绒油罐 + 便利店周边补件
    { kind: 'fuel_tank', x: 2900, y: 638, rot: 0, scale: 1.15 },
    { kind: 'trash_bin', x: 2460, y: 422, rot: 0, scale: 1 },
    { kind: 'barrels', x: 2800, y: 720, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2380, y: 470, rot: 0, scale: 1 },
    // 村庄区主角：村口水井 + 晾衣绳/信箱/长椅
    { kind: 'well', x: 960, y: 1160, rot: 0, scale: 1 },
    { kind: 'laundry_line', x: 550, y: 1300, rot: 0, scale: 1 },
    { kind: 'mailbox', x: 490, y: 1160, rot: 0, scale: 1 },
    { kind: 'potted_flower', x: 490, y: 1208, rot: 0, scale: 0.8 },
    { kind: 'bench_park', x: 1010, y: 900, rot: 0, scale: 1 },
    { kind: 'water_bucket', x: 880, y: 1290, rot: 0, scale: 1 },
    { kind: 'wood_table', x: 300, y: 1620, rot: 0, scale: 0.9 },
    { kind: 'wood_chair', x: 410, y: 1620, rot: 0, scale: 0.8 },
    { kind: 'wood_chair', x: 190, y: 1620, rot: 0, scale: 0.8 },
    // 镇中心（原军事基地）：市政厅门前、购物中心门前、停车场、中心广场
    // 门前那一排夹在墙根（y=1140）和镇中心主街路面带（y=1193.5 起）之间，只有 53px，
    // 而且市政厅门廊、购物中心雨棚会从墙面探出来，所以只放灯和邮筒这类矮的东西。
    { kind: 'street_lamp', x: 1270, y: 1165, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1556, y: 1165, rot: 0, scale: 1 },
    { kind: 'mailbox', x: 1218, y: 1000, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1745, y: 1165, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2005, y: 1165, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 2046, y: 1165, rot: 0, scale: 1 },
    { kind: 'vending_machine', x: 2075, y: 1010, rot: 0, scale: 0.8 },
    // 停车场：四辆车改用可驾驶载具资源（见 ISLAND_PARKING_VEHICLES），
    // 这里只留两盏路灯；不再用 pickup_truck / delivery_truck / flatbed 这类废弃道具 kind。
    { kind: 'street_lamp', x: 1258, y: 1312, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1580, y: 1320, rot: 0, scale: 1 },
    // 中心广场：喷泉 + 四张长椅 + 灯 + 花盆 + 邮筒
    { kind: 'fountain', x: 1875, y: 1415, rot: 0, scale: 1.05 },
    { kind: 'bench_park', x: 1790, y: 1340, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 1960, y: 1340, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 1790, y: 1490, rot: 0, scale: 1 },
    { kind: 'bench_park', x: 1960, y: 1490, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1735, y: 1315, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2015, y: 1315, rot: 0, scale: 1 },
    { kind: 'potted_flower', x: 1730, y: 1470, rot: 0, scale: 0.7 },
    { kind: 'water_bucket', x: 2010, y: 1505, rot: 0, scale: 1 },
    { kind: 'mailbox', x: 1875, y: 1515, rot: 0, scale: 1 },
    // 仓库区主角：毛绒龙门吊 + 堆场补件
    { kind: 'crane', x: 2906, y: 1290, rot: 0, scale: 1.1 },
    { kind: 'crate_stack', x: 2275, y: 1275, rot: 0, scale: 0.95 },
    { kind: 'sandbag_wall', x: 3060, y: 1500, rot: 0, scale: 1 },
    { kind: 'antenna_mast', x: 2740, y: 910, rot: 0, scale: 1 },
    { kind: 'parked_jeep', x: 2260, y: 1368, rot: 0, scale: 1 },
    { kind: 'barrels', x: 3080, y: 1250, rot: 0, scale: 1 },
    // 铁路货场：站台石阶、货堆、沙袋
    { kind: 'stone_steps', x: 1820, y: 2040, rot: 0, scale: 1 },
    { kind: 'crate_stack', x: 640, y: 1980, rot: 0, scale: 0.95 },
    { kind: 'barrels', x: 2700, y: 1950, rot: 0, scale: 1 },
    { kind: 'sandbag_wall', x: 1300, y: 1900, rot: 0, scale: 1 },
    { kind: 'trash_bin', x: 1850, y: 1850, rot: 0, scale: 1 },
    // 主干道与南路的路灯（原来整条路没有一盏灯）
    { kind: 'street_lamp', x: 480, y: 640, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1040, y: 740, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1222, y: 735, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 1700, y: 752, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2310, y: 756, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2500, y: 756, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2880, y: 740, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 600, y: 1790, rot: 0, scale: 1 },
    { kind: 'street_lamp', x: 2300, y: 1650, rot: 0, scale: 1 },
  ];
  // ===== 鸭鸭岛新增内容 =====
  // 必须放在所有随机生成之后：isFree() 会读容器/掩体/敌人点位/道路，提前加入会
  // 扰动 mulberry32 的接受序列，让全图的树、石头和装饰整体换一批位置。
  // 搜刮点：农田风车旁、湖畔小路尽头、加油站油罐旁、仓库龙门吊下、村口水井边
  for (const [type, x, y] of [['crate', 1900, 720], ['duffel', 540, 700], ['toolbox', 2960, 480],
    ['crate', 3020, 1380], ['duffel', 860, 1100]] as [string, number, number][]) {
    containers.push({ type, x, y });
    const d = CONTAINER_DEFS[type];
    addRect(x - d.w / 2, y - d.h / 2, d.w, d.h, F_MOVE, 'container');
  }
  // 掩体：加油站雨棚下、仓库区堆场、村庄空地（原来这三处都是裸地）
  for (const s of [[2560, 640, 110, 24], [2420, 1222, 90, 20], [700, 1300, 100, 22]]) {
    addRect(s[0], s[1], s[2], s[3], LOW, 'sandbag');
  }
  // 敌人点位：湖畔小路尽头、加油站油罐旁
  enemySpots.push({ type: 'bandit', x: 700, y: 730, n: 1 }, { type: 'bandit', x: 2960, y: 700, n: 1 });
  // 支路：湖畔小路（主路向北到水塘）、村口小路（南北主路向西到民居），
  // 以及市政厅 / 购物中心正门（南门）到镇中心主街的引路——connectBuildingRoads 每栋
  // 只给一个门接路，正门得自己补。全部插在门前引路之前，保持 overlapsRoad() 里
  // firstApproach 的口径一致。
  const approachAt = roads.length - (roadNetwork.doorPaving?.length ?? 0);
  roads.splice(approachAt, 0, [600, 842, 600, 650], [1150, 1000, 830, 1000],
    [1415, 1140, 1415, 1240], [1875, 1140, 1875, 1240]);
  (roadNetwork.roadWidths ??= roads.map(() => ROAD_EDGE_WIDTH))
    .splice(approachAt, 0, ROAD_EDGE_WIDTH, ROAD_EDGE_WIDTH, ROAD_EDGE_WIDTH, ROAD_EDGE_WIDTH);
  const map: GameMap = {
    w: MAP_W, h: MAP_H, solids, floors, decor, trees, water, ...roadNetwork, pads, containers,
    extractions, spawns, enemySpots, reinforce, zones, tracks, props,
  };
  clearDoorCover(map);
  separateContainersFromProps(map);
  const settled = withAssetCollisions(map);
  for (const prop of settled.props) {
    if (!prop.americanRig) continue;
    const { x, y, hw, hh } = propBox(prop);
    clearIslandTrees(settled, { x: x - hw, y: y - hh - 60 * prop.scale, w: 2 * hw, h: 2 * hh + 60 * prop.scale });
  }
  // 新地标不能被随机树冠挡住。相机是 45° 俯视，树冠会向北投影，所以按投影后的范围清树；
  // 这里连非 solid 的装饰树一起清（clearIslandTrees 只清 solid 的）。
  for (const prop of settled.props) {
    if (prop.kind !== 'windmill_plush' && prop.kind !== 'scarecrow_duck') continue;
    const { x, y, hw, hh } = propBox(prop);
    const area = { x: x - hw - 24, y: y - hh - 120 * prop.scale, w: 2 * hw + 48, h: 2 * hh + 120 * prop.scale };
    const hidden = settled.trees.filter(tree =>
      tree.x + tree.r * 1.25 >= area.x && tree.x - tree.r * 1.25 <= area.x + area.w &&
      tree.y + tree.r * .4 >= area.y && tree.y - tree.r * 3.2 <= area.y + area.h);
    if (!hidden.length) continue;
    settled.trees = settled.trees.filter(tree => !hidden.includes(tree));
    settled.solids = settled.solids.filter(solid =>
      !(solid.kind === 'tree' && hidden.some(tree => solid.x === tree.x && solid.y === tree.y)));
  }
  // 风车塔基不能埋着随机石头：塔基是 112 见方的硬铺地，落进去的石头连碰撞体一起清掉。
  for (const prop of settled.props) {
    if (prop.kind !== 'windmill_plush') continue;
    const { x, y, hw, hh } = propBox(prop);
    const rocks = settled.solids.filter(solid => solid.kind === 'rock' &&
      solid.x > x - hw - 10 && solid.x < x + hw + 10 && solid.y > y - hh - 10 && solid.y < y + hh + 10);
    if (!rocks.length) continue;
    settled.solids = settled.solids.filter(solid => !rocks.includes(solid));
  }
  // 停车场和中心广场是硬铺地，不能长树：把落在这两块 pad 里的随机树连同碰撞体一起清掉。
  for (const pad of settled.pads) {
    if (pad.type !== 'parking' && pad.type !== 'plaza') continue;
    const inside = settled.trees.filter(tree =>
      tree.x >= pad.x - 30 && tree.x <= pad.x + pad.w + 30 && tree.y >= pad.y - 30 && tree.y <= pad.y + pad.h + 60);
    if (!inside.length) continue;
    settled.trees = settled.trees.filter(tree => !inside.includes(tree));
    settled.solids = settled.solids.filter(solid =>
      !(solid.kind === 'tree' && inside.some(tree => solid.x === tree.x && solid.y === tree.y)));
  }
  addIslandFields(settled);
  // Fill the quieter roads between districts without placing guards on doors, exits or rescue routes.
  settled.enemySpots.push(
    { type: 'lookout', x: 2220, y: 310, n: 1 }, // northeast farm approach
    { type: 'bandit', x: 2040, y: 730, n: 1 }, // southeast farm approach
    { type: 'bandit', x: 900, y: 910, n: 1 }, // village edge
    { type: 'bandit', x: 480, y: 1690, n: 1 }, // southwest lane
    { type: 'bandit', x: 2400, y: 1510, n: 1 }, // warehouse approach
    { type: 'lookout', x: 2760, y: 2050, n: 1 }, // southeast rail district
  );
  // Open the mall's south entry court after all seeded placement/loot settles.
  // Changing the authored partition earlier would reseed the island's scattered scenery.
  settled.solids = settled.solids.filter(s => !(s.t === 0 && s.kind === 'wall' &&
    s.x === 1867 && s.y === 1045 && s.w === T && s.h === 79));
  return settled;
}

function clearIslandTrees(map: GameMap, area: Pick<Pad, 'x' | 'y' | 'w' | 'h'>) {
  // The camera is 45° from above: a canopy's height moves its screen footprint north.
  const cleared = map.trees.filter(tree => tree.solid &&
    tree.x + tree.r * 1.25 >= area.x && tree.x - tree.r * 1.25 <= area.x + area.w &&
    tree.y + tree.r * .4 >= area.y && tree.y - tree.r * 3.2 <= area.y + area.h);
  map.trees = map.trees.filter(tree => !cleared.includes(tree));
  map.solids = map.solids.filter(solid =>
    !(solid.kind === 'tree' && cleared.some(tree => solid.x === tree.x && solid.y === tree.y)));
}

function addIslandFields(map: GameMap) {
  const fields: Pad[] = [
    { type: 'field', x: 1360, y: 480, w: 165, h: 210 }, // 谷仓南（东移到谷仓南门引路之外，南沿让开市政厅屋顶投影）
    { type: 'field', x: 1935, y: 505, w: 165, h: 100 }, // 农舍东，门前道路外（风车立在它西侧的田间空档里）
    { type: 'field', x: 1655, y: 600, w: 88, h: 90 }, // 农舍南：风车南侧的小田，让风车三面都是农田
    { type: 'field', x: 790, y: 565, w: 275, h: 145 }, // 湖畔东南
    { type: 'field', x: 2240, y: 65, w: 200, h: 115 }, // 加油站北，避开便利店屋顶投影
    { type: 'field', x: 950, y: 1205, w: 145, h: 235 }, // 村东
    { type: 'field', x: 2240, y: 1785, w: 290, h: 165 }, // 铁路以北
  ];
  const clearance = ROAD_EDGE_WIDTH / 2 + 10;
  const rnd = mulberry32(20251119);
  const points = [
    ...map.spawns.map(({ x, y }) => ({ x, y, r: 70 })),
    ...map.spawns.map(({ chick: [x, y] }) => ({ x, y, r: 45 })),
    ...map.extractions.map(({ x, y, r }) => ({ x, y, r: r + 15 })),
    ...map.enemySpots.map(({ x, y }) => ({ x, y, r: 60 })),
    ...map.reinforce.map(({ x, y }) => ({ x, y, r: 50 })),
    ...ISLAND_VEHICLES.map(({ x, y }) => ({ x, y, r: 65 })),
  ];
  let nextId = map.solids.reduce((max, solid) => Math.max(max, solid.id), -1) + 1;

  for (const field of fields) {
    const { x, y, w, h } = field;
    const right = x + w, bottom = y + h;
    const touchesRect = (r: { x: number; y: number; w: number; h: number }, gap: number) =>
      x <= r.x + r.w + gap && right >= r.x - gap && y <= r.y + r.h + gap && bottom >= r.y - gap;
    const touchesCircle = (cx: number, cy: number, radius: number) =>
      Math.hypot(cx - Math.max(x, Math.min(cx, right)), cy - Math.max(y, Math.min(cy, bottom))) <= radius;
    const touchesRoad = map.roads.some(road => {
      for (let i = 0; i + 3 < road.length; i += 2)
        if (segmentIntersectsRect(road[i], road[i + 1], road[i + 2], road[i + 3],
          x - clearance, y - clearance, right + clearance, bottom + clearance)) return true;
      return false;
    });
    if (x < 30 || y < 30 || right > map.w - 30 || bottom > map.h - 30 ||
      touchesRoad || map.tracks.some(track => y <= track + 68 && bottom >= track - 68) ||
      points.some(point => touchesCircle(point.x, point.y, point.r)) ||
      map.floors.some(floor => touchesRect(floor, clearance) ||
        (floor.roofed && touchesRect({ x: floor.x - 30, y: floor.y - 195, w: floor.w + 60, h: floor.h + 221 }, 0))) ||
      map.pads.some(pad => touchesRect(pad, 12)) ||
      map.props.some(prop => {
        const box = propBox(prop);
        return touchesRect({ x: box.x - box.hw, y: box.y - box.hh, w: box.hw * 2, h: box.hh * 2 }, 12);
      }) ||
      map.solids.some(solid => {
        if (solid.kind === 'tree' || solid.kind === 'rock') return false;
        if (solid.t === 0) return touchesRect(solid, solid.kind === 'fence' ? clearance : 14);
        return touchesCircle(solid.x, solid.y, solid.r + (solid.kind === 'water' ? 30 : 14));
      })) continue;

    map.pads.push(field);
    clearIslandTrees(map, field);
    map.solids = map.solids.filter(solid =>
      !(solid.kind === 'rock' && touchesCircle(solid.x, solid.y, solid.r + 8)));
    map.decor = map.decor.filter(decor => !touchesCircle(decor.x, decor.y, decor.s * 1.6));

    const bale: SceneryProp = { kind: 'hay_bale', x: x + 30, y: y + 29, rot: 0, scale: .56 };
    map.props.push(bale);
    const [hw, hh] = PROP_COLLISION_FOOTPRINT.hay_bale!.map(size => size * bale.scale);
    map.solids.push({ id: nextId++, t: 0, x: bale.x - hw, y: bale.y - hh, w: hw * 2, h: hh * 2,
      r: 0, f: F_MOVE | F_BULLET, kind: 'asset', v: 0, stamp: 0, dead: false, hp: 0 });
    const baleBounds = propBox(bale);
    for (const row of fieldRows(field)) {
      for (let px = x + FIELD_INSET + 4; px <= right - FIELD_INSET - 4; px += 19) {
        if (Math.abs(px - bale.x) < baleBounds.hw + 10 && Math.abs(row - bale.y) < baleBounds.hh + 10) continue;
        map.decor.push({ x: px + rnd() * 3 - 1.5, y: row, t: 4, s: 5 + rnd() * 2.5,
          c: Math.floor(rnd() * 4), rot: rnd() * TAU_STATIC });
      }
    }
  }
}
