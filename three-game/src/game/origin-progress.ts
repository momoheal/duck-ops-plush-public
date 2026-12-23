import { getRaidMap, type RaidMapDef, type RaidMapId } from './map';
import type { SaveData, ScoreEntry } from './storage';
import type { RaidResult } from './game';
import { RESCUE_KITS, rescuedIds, type RescueId } from './rescue';
import { requiresCampaignRescue } from './campaign-rescue';

// The order is authored, not inferred from the old repeat-extraction thresholds.
// Those thresholds remain on map definitions only for loot/economy tuning.
export const CAMPAIGN_MAPS: readonly RaidMapId[] = [
  'bedroom', 'spool', 'island', 'skerries', 'harbor', 'foundry',
  'playland', 'hatchery', 'desert', 'outpost', 'airbase', 'mausoleum',
];
export const CAMPAIGN_ZONES = CAMPAIGN_MAPS.map(id => getRaidMap(id));
const all: readonly RaidMapId[] = CAMPAIGN_MAPS;

export type OriginProgress = {
  originPending: boolean;
  originWake: boolean;
  originClears: RaidMapId[];   // Preserved story-album history, including legacy clears.
  originEnding: boolean;
  linearClears: RaidMapId[];   // Qualified boss + extraction, and rescue where required.
  storyRescues?: Partial<Record<RaidMapId, RescueId>>; // Actual rescues in first-clear CGs.
};

export const newOrigin = (): OriginProgress => ({
  originPending: true, originWake: false, originClears: [], originEnding: false, linearClears: [], storyRescues: {},
});

export function campaignCount(clears: readonly RaidMapId[]) {
  return all.filter(id => clears.includes(id)).length;
}

export function campaignComplete(clears: readonly RaidMapId[]) {
  return all.every(id => clears.includes(id));
}

const validStoryRescue = (id: unknown): id is RescueId =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(RESCUE_KITS, id);

function orderedVerifiedClears(receipts: readonly RaidMapId[]): RaidMapId[] {
  const verified = new Set(receipts);
  const ordered: RaidMapId[] = [];
  for (const id of all) {
    if (!verified.has(id)) {
      // Previously Duck Town came before Wheatfield Hills. Keep a verified
      // Duck Town receipt from the old path without inventing a farm clear.
      if (id === 'spool' && ordered.includes('bedroom') && verified.has('island')) {
        ordered.push('island');
      }
      break;
    }
    ordered.push(id);
  }
  return ordered;
}

export function readOrigin(data: Partial<SaveData>): OriginProgress {
  // Preserve legacy history for the album. Old score rows do not prove that
  // both mission objectives were completed in one successful deployment.
  const entries = Array.isArray(data.scores) && !data.debugMode ? data.scores : [];
  const ids = Array.isArray(data.originClears) ? data.originClears :
    entries.filter((e: ScoreEntry) => e?.outcome === 'extract').map(e => e?.mapId);
  const originClears = Array.from(new Set(ids.filter((id): id is RaidMapId => !!id && all.includes(id))));
  const linearClears = orderedVerifiedClears(Array.isArray(data.linearClears) ? data.linearClears : []);
  for (const id of linearClears) if (!originClears.includes(id)) originClears.push(id);
  const storyRescues: NonNullable<OriginProgress['storyRescues']> = {};
  const receipts = data.storyRescues;
  if (receipts && typeof receipts === 'object' && !Array.isArray(receipts)) {
    for (const id of originClears) {
      const rescued = receipts[id];
      if (requiresCampaignRescue(id) && validStoryRescue(rescued)) storyRescues[id] = rescued;
    }
  }
  const crossed = originClears.includes('bedroom');
  return {
    originClears,
    linearClears,
    storyRescues,
    originPending: data.originPending === true && !crossed,
    originWake: data.originWake === true || crossed,
    originEnding: data.originEnding === true && campaignComplete(originClears),
  };
}

type Access = Pick<SaveData, 'linearClears' | 'debugMode'>;

export function zoneLocked(level: RaidMapDef, save: Access) {
  const i = all.indexOf(level.id);
  if (i < 0) return true;
  return !save.debugMode && !save.linearClears.includes(level.id) &&
    all.slice(0, i).some(id => !save.linearClears.includes(id));
}

export function suggestedZone(save: Access) {
  return all.find(id => !save.linearClears.includes(id)) ?? 'mausoleum';
}

export function nextCampaignZone(id: RaidMapId): RaidMapId | undefined {
  const index = all.indexOf(id);
  return index < 0 ? undefined : all[index + 1];
}

export const OPENING_BEATS = ['sleep', 'wake'] as const;
export type StoryBeat = typeof OPENING_BEATS[number] | RaidMapId | 'home';
export type CampaignObjectives = { boss: boolean; rescue: boolean; cleared: boolean; rescueRequired: boolean };

/** Shared by progression and result CGs so a partial extraction never advances either. */
export function qualifiedStoryObjectives(raid: RaidResult): CampaignObjectives {
  const level = getRaidMap(raid.mapId);
  const requiredBosses = level.bosses?.length ? level.bosses : [level.boss];
  const boss = requiredBosses.every(id => (raid.killsBy?.[id] ?? 0) > 0);
  const rescue = rescuedIds(raid.rescuedCharacter).some(validStoryRescue);
  const rescueRequired = requiresCampaignRescue(raid.mapId);
  return { boss, rescue, rescueRequired,
    cleared: boss && (!rescueRequired || rescue) && raid.outcome === 'extract' && !!raid.extraction };
}

export function settleOrigin(save: SaveData, raid: RaidResult): {
  progress: Partial<OriginProgress>;
  scenes: StoryBeat[];
  objectives?: CampaignObjectives;
  next?: RaidMapId;
} {
  if (raid.mode !== 'raid' || raid.training || save.debugMode || raid.deployment?.debugMode ||
    !all.includes(raid.mapId) || save.linearClears.includes(raid.mapId) || suggestedZone(save) !== raid.mapId) {
    return { progress: {}, scenes: [] };
  }
  const objectives = qualifiedStoryObjectives(raid);
  if (!objectives.cleared) return { progress: {}, scenes: [], objectives };

  const linearClears = orderedVerifiedClears([...save.linearClears, raid.mapId]);
  const originClears = [...new Set([...save.originClears, raid.mapId])];
  const last = raid.mapId === 'mausoleum';
  const scenes: StoryBeat[] = last ? [raid.mapId, 'home'] : [raid.mapId];
  const rescued = objectives.rescueRequired ? rescuedIds(raid.rescuedCharacter).find(validStoryRescue) : undefined;
  const storyRescues = rescued ? { ...save.storyRescues, [raid.mapId]: rescued } : save.storyRescues;
  return {
    progress: { linearClears, originClears, storyRescues, originPending: save.originPending && raid.mapId !== 'bedroom', originEnding: save.originEnding || last },
    scenes,
    objectives,
    next: all.find(id => !linearClears.includes(id)),
  };
}

