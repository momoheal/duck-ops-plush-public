import type { DialogueLine, DialogueSpeaker } from './dialogue';

export const RADIO_PORTRAIT_URL = new URL('../assets/radio-portraits.webp', import.meta.url).href;
const cells: Record<Exclude<DialogueSpeaker, 'duck'>, number> = {
  pilot: 5, hamster: 6, rabbit: 7, gull: 8, chick: 9, tank: 10, scout: 11,
  blackSail: 12, harvest: 13, goose: 14, harborBoss: 15, foundryBoss: 16,
  broodQueen: 17, frostMarshal: 18, ironGuard: 19, duckKing: 20, flameAce: 21,
  radarWarden: 22, pharaohFalcon: 23, cookieCat: 24, teddyBear: 25,
};
const calm = 0, worried = 1, delighted = 2, determined = 3;

export function sunnyExpression(key: string): number {
  if (/(?:^|\.)(?:lowHealth|failed|retry|lost|outscreamed)(?:\.|$)/i.test(key)) return worried;
  if (/(?:^|\.)(?:boss|reunion|phase)(?:\.|$)/i.test(key)) return determined;
  if (/(?:^|\.)(?:keepsake|loot|extract|rescued|rescue|rescuePlayer|home|wingMail)(?:\.|$)/i.test(key)) return delighted;
  return calm;
}

export function radioPortrait(line: DialogueLine) {
  const cell = line.chat?.toy ? 4 : line.speaker === 'duck' ? sunnyExpression(line.key) : cells[line.speaker];
  return { url: RADIO_PORTRAIT_URL, columns: 7, rows: 4, column: cell % 7, row: Math.floor(cell / 7) };
}
