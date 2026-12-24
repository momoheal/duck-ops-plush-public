import { keepsakes } from './home-keepsakes';
import { WEAPONS, WEAPON_MASTERY_RANKS, type WeaponMasteries, STARTING_STASH, UPGRADE_MAX, UPGRADE_KEYS, NO_UPGRADES, CHARACTERS, getCharacter, type CharacterId, type CharacterUpgrades, TALENTS, talentUnlocked, type TalentMap } from './data';
import { newOrigin, readOrigin, type OriginProgress } from './origin-progress';
import type { RaidMapId } from './map';
import { normalizeAchievements, readAchievementMaps, recognizeVerifiedAchievements, type AchievementUnlocks } from './achievements';
import { readWarehouse, starterSupplies, type Warehouse } from './warehouse';
import { squadRoster } from './squad';
import { readCharacterXp, type CharacterXp } from './character-xp';
import { readCheckin, type CheckinProgress } from './daily-checkin';

export interface ScoreEntry {
  score: number;
  outcome: 'extract' | 'dead' | 'mia';
  value: number;
  kills: number;
  time: number;
  date: number;
  kit: string;
  mapId?: RaidMapId;
  characterId?: CharacterId;
  best?: string;
  bestIcon?: string;
  bestR?: number;
}

// Previous score rows store display names, not stable item ids. Resolve only
// the retired collectible icons, leaving earned values, ranks and dates intact.
const previousLoot: Readonly<Record<string, string>> = {
  '🧦':'sock', '📻':'radio', '💽':'hdd', '⌚':'watch', '🧪':'chem', '📱':'tablet',
  '🚁':'drone', '📷':'camera', '💾':'chip', '🔬':'micro', '🏺':'vase', '💰':'gold',
  '💻':'laptop', '🗿':'statue', '💎':'heart', '🔮':'tear', '🧠':'brain', '🏆':'trophy',
  '🚀':'rocket', '📔':'flight_log', '⚙️':'jet_part', '🪖':'ace_helmet',
};
function updateScoreKeepsake(row: ScoreEntry): ScoreEntry {
  if (!row.bestIcon || !row.best) return row;
  const id = previousLoot[row.bestIcon];
  const item = id && keepsakes.find(k => k.id === id);
  return item ? { ...row, best: item.name.zh, bestIcon: 'snug:' + item.id } : row;
}

export interface SaveData extends OriginProgress {
  stash: number;
  scores: ScoreEntry[];
  kit: string;
  characterId: CharacterId;
  unlockedCharacters: CharacterId[];
  squadIds?: CharacterId[];
  muted: boolean;
  volume: number;
  showFps: boolean;
  raids: number;
  extracts: number;
  bestValue: number;
  firstRun: boolean;
  trainingCompleted: boolean;
  trainingSkipped?: boolean;
  defeatedBosses: string[];
  debugMode: boolean;
  warehouse: Warehouse;
  upgrades: CharacterUpgrades;
  talents: TalentMap;
  weaponMasteries: WeaponMasteries;
  characterXp: CharacterXp;
  lastXpRaid: number;
  achievements: AchievementUnlocks;
  achievementMaps?: readonly RaidMapId[];
  checkin: CheckinProgress;
}

const KEY = 'duckops3d.save.v1';

function readUpgrades(value: unknown): CharacterUpgrades {
  const raw = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const out = { ...NO_UPGRADES };
  for (const key of UPGRADE_KEYS) {
    const n = raw[key];
    if (typeof n === 'number' && Number.isFinite(n)) out[key] = Math.max(0, Math.min(UPGRADE_MAX, Math.floor(n)));
  }
  return out;
}

function readTalents(value: unknown): TalentMap {
  const raw = value && typeof value === 'object' ? value as TalentMap : {};
  const talents: TalentMap = {};
  for (const id of Object.keys(TALENTS) as CharacterId[]) {
    const saved = raw[id];
    if (!Array.isArray(saved)) continue;
    const owned: string[] = [];
    for (const node of TALENTS[id]) {
      if (saved.includes(node.id) && talentUnlocked(id, owned, node)) owned.push(node.id);
    }
    talents[id] = owned;
  }
  return talents;
}

function readWeaponMasteries(value: unknown): WeaponMasteries {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const raw = value as Record<string, unknown>;
  const out: WeaponMasteries = {};
  for (const id of Object.keys(WEAPONS)) {
    const rank = raw[id];
    if (typeof rank === 'number' && Number.isInteger(rank) && rank > 0 && rank < WEAPON_MASTERY_RANKS.length) out[id] = rank;
  }
  return out;
}

export function defaultSave(): SaveData {
  return { ...newOrigin(), stash: STARTING_STASH, scores: [], kit: 'assault', characterId: 'duck', unlockedCharacters: ['duck'], squadIds: [], muted: false, volume: 100, showFps: false, raids: 0, extracts: 0, bestValue: 0, firstRun: true, trainingCompleted: false, defeatedBosses: [], debugMode: false, talents: {}, weaponMasteries: {}, characterXp: {}, lastXpRaid: 0, warehouse: { items: [], supplies: starterSupplies(), selected: {} }, upgrades: { ...NO_UPGRADES }, achievements: {}, checkin: { dates: [] } };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<SaveData>;
      const base = defaultSave();
      const unlockedCharacters = CHARACTERS
        .filter(({id}) => id === 'duck' || (Array.isArray(d.unlockedCharacters) && d.unlockedCharacters.includes(id)))
        .map(({id}) => id);
      const selected = getCharacter(d.characterId).id;
      const raids = typeof d.raids === 'number' && Number.isSafeInteger(d.raids) && d.raids >= 0 ? d.raids : 0;
      const save: SaveData = {
        ...base,
        ...d,
        ...readOrigin(d),
        extracts: typeof d.extracts === 'number' && Number.isSafeInteger(d.extracts) && d.extracts >= 0 ? d.extracts : 0,
        characterId: unlockedCharacters.includes(selected) ? selected : 'duck',
        unlockedCharacters,
        // A stored companion can temporarily be captain; the lobby and raid omit that captain.
        squadIds: squadRoster(d.squadIds, undefined, unlockedCharacters),
        debugMode: d.debugMode === true,
        trainingSkipped: d.trainingSkipped === true,
        muted: d.muted === true,
        volume: typeof d.volume === 'number' && Number.isFinite(d.volume)
          ? Math.max(0, Math.min(100, Math.round(d.volume))) : base.volume,
        defeatedBosses: Array.isArray(d.defeatedBosses) ? [...new Set(d.defeatedBosses.filter((id) => typeof id === 'string'))] : [],
        showFps: d.showFps === true,
        warehouse: readWarehouse(d.warehouse),
        checkin: readCheckin(d.checkin),
        talents: readTalents(d.talents),
        weaponMasteries: readWeaponMasteries(d.weaponMasteries),
        raids,
        characterXp: readCharacterXp(d.characterXp),
        lastXpRaid: typeof d.lastXpRaid === 'number' && Number.isSafeInteger(d.lastXpRaid)
          ? Math.max(0, Math.min(raids, d.lastXpRaid)) : 0,
        upgrades: readUpgrades(d.upgrades),
        achievements: normalizeAchievements(d.achievements),
        achievementMaps: readAchievementMaps(d.achievementMaps),
        scores: Array.isArray(d.scores) ? d.scores.filter((s) => s && typeof s.score === 'number').slice(0, 10).map(updateScoreKeepsake) : [],
        stash: typeof d.stash === 'number' && isFinite(d.stash) ? Math.max(0, d.stash) : base.stash,
      };
      if (!save.debugMode) {
        const recognized = recognizeVerifiedAchievements(save.achievements,save,Date.now());
        if (recognized !== save.achievements) {
          save.achievements = recognized;
          // Save the recognition date once, rather than re-dating old progress on every load.
          writeSave(save);
        }
      }
      return save;
    }
  } catch {
    /* ignore corrupted save */
  }
  return defaultSave();
}

export function writeSave(d: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage unavailable */
  }
}

export function insertScore(list: ScoreEntry[], entry: ScoreEntry): { list: ScoreEntry[]; rank: number } {
  const all = [...list, entry].sort((a, b) => b.score - a.score || a.date - b.date);
  const rank = all.indexOf(entry);
  return { list: all.slice(0, 10), rank: rank < 10 ? rank : -1 };
}
