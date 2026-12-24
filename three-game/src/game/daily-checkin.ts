import type { SaveData } from './storage';
import { changeStock, changeSupply, stockOf, type SupplyKey } from './warehouse';

export interface CheckinProgress { dates: string[] }

// Local calendar days, not elapsed 24-hour intervals. Missing a day never resets progress.
export function localCheckinDay(now = new Date()): string {
  return String(now.getFullYear()).padStart(4, '0') + '-'
    + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

function validDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readCheckin(raw: unknown): CheckinProgress {
  const dates = raw && typeof raw === 'object' ? (raw as Partial<CheckinProgress>).dates : undefined;
  return { dates: Array.isArray(dates) ? [...new Set(dates.filter(validDay))].sort().slice(0, 7) : [] };
}

type Reward = { kind: 'coins'; quantity: number } | { kind: 'supplies'; key: SupplyKey; quantity: number } | { kind: 'armor'; id: 'armor7' };
export const CHECKIN_REWARDS: readonly Reward[] = [
  { kind: 'coins', quantity: 5000 },
  { kind: 'supplies', key: 'bandages', quantity: 3 },
  { kind: 'coins', quantity: 10000 },
  { kind: 'supplies', key: 'medkits', quantity: 1 },
  { kind: 'coins', quantity: 15000 },
  { kind: 'supplies', key: 'medkits', quantity: 2 },
  { kind: 'armor', id: 'armor7' },
];

export type CheckinState = 'ready' | 'today' | 'complete' | 'stock-full';
export function checkinState(save: SaveData, today = localCheckinDay()): CheckinState {
  const dates = readCheckin(save.checkin).dates;
  const reward = CHECKIN_REWARDS[dates.length];
  if (!reward) return 'complete';
  // A backwards clock cannot reopen an already claimed calendar date.
  if (!validDay(today) || (dates.length && dates[dates.length - 1] >= today)) return 'today';
  if (reward.kind === 'supplies' && stockOf(save.warehouse.supplies, reward.key) + reward.quantity > 9999) return 'stock-full';
  return 'ready';
}

/** Single save transaction: reward and claimed dates always persist together. */
export function claimCheckin(save: SaveData, today = localCheckinDay()): SaveData | undefined {
  if (checkinState(save, today) !== 'ready') return;
  const dates = readCheckin(save.checkin).dates;
  const reward = CHECKIN_REWARDS[dates.length];
  const next = { ...save, checkin: { dates: [...dates, today] } };
  if (reward.kind === 'coins') return { ...next, stash: save.stash + reward.quantity };
  if (reward.kind === 'supplies') return { ...next, warehouse: { ...save.warehouse,
    supplies: changeSupply(save.warehouse.supplies, reward.key, reward.quantity) } };
  return { ...next, warehouse: { ...save.warehouse,
    items: changeStock(save.warehouse.items, {id: reward.id, tuned: false}, 1) } };
}
