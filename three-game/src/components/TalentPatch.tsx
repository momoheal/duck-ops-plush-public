import type { TalentNode, UpgradeKey } from '../game/data';

// Authored patches live in a single offline WebP. Bind by save ID, not the
// position of the node in a particular tree. The last eight cells are spare.
const cells = {
  duck_field: 0, duck_bags: 1, duck_stock: 2, duck_sight: 3,
  duck_gun: 4, duck_ace: 5, duck_roll: 6, duck_legs: 7,
  duck_ghost: 8, duck_decoy: 9, duck_field_reload: 10,

  tank_plate: 11, tank_ribs: 12, tank_bulwark: 13, tank_cal: 14,
  tank_heavy: 15, tank_siege: 16, tank_steady: 17, tank_supply: 18,
  tank_logistics: 19, tank_counter: 20, tank_shove: 21,

  scout_lung: 22, scout_heart: 23, scout_vital: 24, scout_eye: 25,
  scout_range: 26, scout_marks: 27, scout_wind: 28, scout_dash: 29,
  scout_phantom: 30, scout_first_round: 31, scout_quickdraw: 32,

  hamster_pouch: 33, hamster_cache: 34, hamster_vault: 35, hamster_fury: 36,
  hamster_grind: 37, hamster_snipe: 38, hamster_wheel: 39, hamster_mile: 40,
  hamster_blitz: 41, hamster_hidden: 42, hamster_sort: 43,

  rabbit_hop: 44, rabbit_bounce: 45, rabbit_zephyr: 46, rabbit_dodge: 47,
  rabbit_nerve: 48, rabbit_survivor: 49, rabbit_ears: 50, rabbit_scent: 51,
  rabbit_tracker: 52, rabbit_reset: 53, rabbit_buckshot: 54,

  gull_skin: 55, gull_scale: 56, gull_cliff: 57, gull_bolt: 58,
  gull_storm: 59, gull_harpoon: 60, gull_glide: 61, gull_tailwind: 62,
  gull_jetstream: 63, gull_cover: 64, gull_rechamber: 65,

  pilot_mail: 66, pilot_scan: 67, pilot_cargo: 68, pilot_pad: 69,
  pilot_belt: 70, pilot_shell: 71, pilot_wind: 72, pilot_dive: 73,
  pilot_return: 74,

  chick_peck: 75, chick_crumb: 76, chick_feast: 77, chick_peckfire: 78,
  chick_barrage: 79, chick_ranger: 80, chick_sprint: 81, chick_flock: 82,
  chick_squad: 83, chick_pin: 84, chick_reserve: 85,

  capacity: 86, rollCd: 87, speed: 88, breakRush: 89,
  insurance: 90, fieldAid: 91,
} as const satisfies Record<UpgradeKey | `${string}_${string}`, number>;

type Patch = keyof typeof cells;
export function talentPatch(node: TalentNode): Patch {
  return Object.prototype.hasOwnProperty.call(cells, node.id) ? node.id as Patch : 'duck_field';
}

// The stitched discs share a common cream backdrop.
// Individual row heights account for the optical spacing of the lower rows.
const centersX = [65, 192, 317, 442, 567, 692, 817, 942, 1067, 1192];
const rows = [
  [65, 116], [195, 116], [325, 116], [455, 116], [585, 116],
  [715, 116], [844, 111], [965, 103], [1078, 101], [1193, 104],
];
const sheetSize = 1254;
const cellWidth = 116;
const position = (center: number, size: number) => 100 * (center - size / 2) / (sheetSize - size) + '%';
const patches = Array.from({length: rows.length * centersX.length}, (_, tile) => {
  const [y, height] = rows[Math.floor(tile / centersX.length)];
  return {
    backgroundSize: `${100 * sheetSize / cellWidth}% ${100 * sheetSize / height}%`,
    backgroundPosition: position(centersX[tile % centersX.length], cellWidth) + ' ' + position(y, height),
  };
});

export default function TalentPatch({ icon }: { icon: Patch }) {
  const tile = cells[icon];
  return <span className="loom-emblem" data-talent-tile={tile} aria-hidden="true" style={patches[tile]}/>;
}
