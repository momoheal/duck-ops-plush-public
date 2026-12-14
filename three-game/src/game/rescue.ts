import type { CharacterId } from './data';

export type RescueId = Exclude<CharacterId, 'duck'>;
export interface RescueSpot { characterId: RescueId; x: number; y: number }
export interface RescueBuddy extends RescueSpot {
  rescued: boolean; progress: number; angle: number; aimAngle: number; walk: number; cooldown: number; ammo: number;
  reload: number; kick: number; stuck: number;
}

export const RESCUE_SECONDS = 1.85;
export const RESCUE_RANGE = 72;
export const RESCUE_KITS: Record<RescueId, { weapon: string; title?: string; buckshot?: boolean }> = {
  pilot: { weapon:'mp9' },
  tank: { weapon:'s12k' },
  scout: { weapon:'revolver' },
  hamster: { weapon:'mp9' },
  rabbit: { weapon:'magnum', title:'霰弹左轮', buckshot:true },
  gull: { weapon:'sniper' },
  chick: { weapon:'lmg' },
};

// The live map supplies one buddy. Normalize completed results without a second roster.
export function rescuedIds(record?: RescueId | RescueId[]): RescueId[] {
  return Array.isArray(record) ? [...new Set(record)] : record ? [record] : [];
}
