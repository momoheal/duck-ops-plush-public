import { upgradeValue, type CharacterDef, type CharacterId, type TalentNode, type TalentStat, type UpgradeKey } from './data';

// Compose English from gameplay IDs and values, not Chinese word fragments.
// Keep these short: each biography shares a card with the three starter perks.
const profiles: Record<CharacterId, {
  name: string; role: string; bio: string;
  specialty: (bonus: string, radius: string) => string;
  trait: (first: number, second: number) => string;
}> = {
  duck: {
    name: 'Sunny', role: 'Balanced',
    bio: 'Sunny covers the front line. Before one foot lands, the next hiding spot is already picked out.',
    specialty: bonus => 'AR and SMG damage +' + bonus,
    trait: (a,b) => 'Reload time −' + pct(a) + ' · First shot after reload +' + pct(b) + ' damage',
  },
  pilot: {
    name: 'Wing', role: 'Pilot',
    bio: 'Our youngest pilot, Wing saved the last mailbag after a crash. Captain Black Sail caught Wing at the East Lighthouse.',
    specialty: bonus => 'Pistol and SMG damage +' + bonus,
    trait: (a,b) => 'Civilian car & mail plane steering +' + pct(a) + ' · Search speed +' + pct(b),
  },
  tank: {
    name: 'Ironhead', role: 'Heavy',
    bio: 'Ironhead takes the lead. The dents in that armor mark every time the squad got out safely.',
    specialty: (bonus,radius) => 'Close-range shotgun damage +' + bonus + ' · Launcher radius +' + radius,
    trait: (a,b) => 'Blast damage taken −' + pct(a) + ' · Damage taken in armor −' + pct(b),
  },
  scout: {
    name: 'Swiftwing', role: 'Scout',
    bio: 'Swiftwing scouts ahead, marks distant threats, then slips around to help from the flank.',
    specialty: bonus => 'Pistol and sniper damage +' + bonus,
    trait: (a,b) => 'Move speed +' + pct(a) + ' · Gunshot noise radius −' + pct(b),
  },
  hamster: {
    name: 'Chestnut', role: 'Scavenger',
    bio: 'Chestnut looks after supplies. That crate everyone ran past? It still has something inside.',
    specialty: bonus => 'SMG and launcher damage +' + bonus,
    trait: (a,b) => 'Search speed +' + pct(a) + ' · +' + b + ' common item per container',
  },
  rabbit: {
    name: 'Hopper', role: 'Dodger',
    bio: 'Hopper knows every back alley and can dodge right under a guard’s beak.',
    specialty: bonus => 'Pistol and close-range shotgun damage +' + bonus,
    trait: a => 'Roll distance +' + pct(a),
  },
  gull: {
    name: 'Ripple', role: 'Vanguard',
    bio: 'Ripple covers the retreat from afar and finds treasures in “empty” crates and old packs.',
    specialty: bonus => 'Sniper and marksman damage +' + bonus,
    trait: a => 'Loot luck +' + pct(a) + ' · ' + pct(a) + ' chance to raise treasure by one tier',
  },
  chick: {
    name: 'Peep', role: 'Assault',
    bio: 'Peep leads the charge and keeps up the pressure until the squad can move forward.',
    specialty: bonus => 'MG and AR damage +' + bonus,
    trait: (a,b) => 'Max HP +' + a + ' · Move speed +' + pct(b) + ' at 35% HP or less',
  },
};

function pct(value: number) {
  return Math.round(value * 100) + '%';
}

export function operatorEN(hero: CharacterDef) {
  const { name, role, bio, specialty, trait } = profiles[hero.id];
  return {
    name, role, bio,
    specialty: specialty(pct(hero.specialty.damageBonus), pct(hero.specialty.blastRadiusBonus ?? 0)),
    trait: trait(hero.trait.value, hero.secondaryTrait?.value ?? 0),
  };
}

const names: Record<string, string> = {
  duck_field: 'Field Sense', duck_bags: 'Kit Bag', duck_stock: 'Full Pack',
  duck_sight: 'Keen Sight', duck_gun: 'Target Drill', duck_ace: 'Ace Shot',
  duck_roll: 'Sidestep', duck_legs: 'Spring Legs', duck_ghost: 'Ghost Step',
  tank_plate: 'Steel Plate', tank_ribs: 'Rib Guard', tank_bulwark: 'Bulwark',
  tank_cal: 'Heavy Hit', tank_heavy: 'Iron Core', tank_siege: 'Siege Expert',
  tank_steady: 'Sure Step', tank_supply: 'Supply Run', tank_logistics: 'Heavy Haul',
  scout_lung: 'Deep Breath', scout_heart: 'Heart Boost', scout_vital: 'Field Fitness',
  scout_eye: 'Eagle Eye', scout_range: 'Spyglass', scout_marks: 'Sharpshooter',
  scout_wind: 'Wind Step', scout_dash: 'Side Dash', scout_phantom: 'Phantom',
  hamster_pouch: 'Full Cheeks', hamster_cache: 'Pantry', hamster_vault: 'Nut Vault',
  hamster_fury: 'Sharp Teeth', hamster_grind: 'Grindstone', hamster_snipe: 'Barn Burst',
  hamster_wheel: 'Wheel Run', hamster_mile: 'Grain Run', hamster_blitz: 'Barn Blitz',
  rabbit_hop: 'Bunny Hop', rabbit_bounce: 'Bounce Pad', rabbit_zephyr: 'Breeze Step',
  rabbit_dodge: 'Instinct', rabbit_nerve: 'Reflexes', rabbit_survivor: 'Veteran',
  rabbit_ears: 'Keen Ears', rabbit_scent: 'Scent Trail', rabbit_tracker: 'Tracker',
  gull_skin: 'Tough Hide', gull_scale: 'Scale Coat', gull_cliff: 'Cliff Guard',
  gull_bolt: 'Beak Strike', gull_storm: 'Storm Strike', gull_harpoon: 'Sea Trident',
  gull_glide: 'Glide', gull_tailwind: 'Slipstream', gull_jetstream: 'Jetstream',
  pilot_mail: 'Mailbag', pilot_scan: 'Air Recon', pilot_cargo: 'Air Express',
  pilot_pad: 'Soft Lining', pilot_belt: 'Safety Belt', pilot_shell: 'Wind Jacket',
  pilot_wind: 'Tailwind', pilot_dive: 'Light Throttle', pilot_return: 'Smooth Return',
  chick_peck: 'Peck & Find', chick_crumb: 'Crumb Radar', chick_feast: 'Feast Time',
  chick_peckfire: 'Rapid Peck', chick_barrage: 'Barrage', chick_ranger: 'Chick Rush',
  chick_sprint: 'Wing Sprint', chick_flock: 'Flock Run', chick_squad: 'Chick Squad',
};

// Signature names match their in-raid notices. These mechanics have no
// numeric TalentStat effect, so they need their own descriptions.
const signatures: Record<string, { name: string; desc: string }> = {
  duck_decoy: { name: 'Smoke Step', desc: 'Roll to leave smoke for 2s. 10s cooldown.' },
  duck_field_reload: { name: 'Combat Ready', desc: 'Finishing a heal refills your current magazine.' },
  tank_counter: { name: 'Iron Counter', desc: 'Armor stuns close attackers, except bosses. 5s cooldown.' },
  tank_shove: { name: 'Armored Shove', desc: 'Roll in armor to push back nearby enemies, except bosses.' },
  scout_first_round: { name: 'Cold Open', desc: 'First shot from a full pistol, sniper or DMR mag stuns non-boss foes.' },
  scout_quickdraw: { name: 'Rapid Draw', desc: 'Fire instantly on switching to a pistol. 5s cooldown.' },
  hamster_hidden: { name: 'Hidden Pocket', desc: 'Find one extra item in each crate, toolbox or duffel.' },
  hamster_sort: { name: 'First Pick', desc: 'Reveal the first item as soon as you search. 8s cooldown.' },
  rabbit_reset: { name: 'Second Roll', desc: 'Dodging a hit resets your roll. 6s cooldown.' },
  rabbit_buckshot: { name: 'Rolling Buckshot', desc: 'Your first shotgun blast within 2s of a roll stuns non-boss enemies.' },
  gull_cover: { name: 'Long Cover', desc: 'Long-range precision hits suppress non-boss enemies near the target.' },
  gull_rechamber: { name: 'Fast Chamber', desc: 'Fire again instantly after a long-range precision kill. 6s cooldown.' },
  chick_pin: { name: 'Fire Lane', desc: 'Every sixth AR/MG burst shot suppresses nearby non-boss foes.' },
  chick_reserve: { name: 'Reserve Belt', desc: 'A kill at 25% ammo or less refills your MG. 12s cooldown.' },
};

const stats: Record<TalentStat, (value: number) => string> = {
  moveSpeed: v => 'Move speed +' + pct(v),
  damage: v => 'Weapon damage +' + pct(v),
  armor: v => 'Armor +' + v,
  hp: v => 'Max HP +' + v,
  reload: v => 'Reload time −' + pct(v),
  lootSpeed: v => 'Search speed +' + pct(v),
  rollCd: v => 'Roll cooldown −' + pct(v),
  capacity: v => 'Bag slots +' + v,
  vehicleTurn: v => 'Civilian car & mail plane steering +' + pct(v),
  vehicleAcceleration: v => 'Civilian car & mail plane throttle response +' + pct(v),
};

export function talentEN(node: TalentNode) {
  if (signatures[node.id]) return signatures[node.id];
  const effects = Object.entries(node.effects) as [TalentStat, number][];
  const desc = effects.map(([key, value]) => stats[key](value)).join(' · ');
  return { name: names[node.id] ?? node.name, desc: desc || node.desc };
}

export const upgradeEN: Record<UpgradeKey, { name: string; desc: string }> = {
  capacity: { name: 'Bigger Bag', desc: '+4 bag slots per level.' },
  rollCd: { name: 'Roll Drills', desc: 'Roll cooldown −0.07s per level.' },
  speed: { name: 'Light Feet', desc: 'Move speed +6% per level.' },
  breakRush: { name: 'Break Rush', desc: 'Fire faster for 3s after breaking enemy armor.' },
  insurance: { name: 'Insurance', desc: 'Recover part of your bag’s value if extraction fails.' },
  fieldAid: { name: 'Field Aid', desc: 'Recover HP on the first lethal hit each raid.' },
};

export function upgradeValueEN(key: UpgradeKey, level: number) {
  // Keep all numbers and rounding in data.ts, including cooldown limits.
  const value = upgradeValue(key, level);
  if (key === 'capacity') return value.replace(/ 格$/, ' slots');
  if (key === 'rollCd') return value.replace(/ 秒$/, 's');
  return value;
}
