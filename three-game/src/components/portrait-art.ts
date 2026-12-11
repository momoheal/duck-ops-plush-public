import type { CharacterId, EnemyType } from '../game/data';
import { animalPortraits } from './animal-portraits';

const atlas = new URL('../assets/portraits.webp', import.meta.url).href;
const bossAtlas = new URL('../assets/boss-portraits.webp', import.meta.url).href;
const flameAce = new URL('../assets/flameace.webp', import.meta.url).href;
const radarWarden = new URL('../assets/radarwarden.webp', import.meta.url).href;
const positions: Partial<Record<CharacterId | EnemyType, string>> = {
  duck: '0% 0%', tank: '50% 0%', scout: '100% 0%',
  goose: '0% 100%', harborBoss: '50% 100%', foundryBoss: '100% 100%',
};
const bossPositions: Partial<Record<EnemyType, string>> = {
  broodQueen: '0% 0%', frostMarshal: '100% 0%', ironGuard: '0% 100%', duckKing: '100% 100%',
};
// 空军基地双首领使用与其他首领同画风的独立头像。
const singleImages: Partial<Record<EnemyType, string>> = {
  flameAce, radarWarden,
};

export function portraitArt(id: CharacterId | EnemyType) {
  const bossPos = bossPositions[id as EnemyType];
  const position = positions[id] ?? bossPos;
  const single = animalPortraits[id as keyof typeof animalPortraits] ?? singleImages[id as EnemyType];
  if (single) return { url: single, columns: 1, rows: 1, column: 0, row: 0 };
  if (!position) return;
  const [x, y] = position.split(' ').map(parseFloat);
  const columns = bossPos ? 2 : 3;
  return { url: bossPos ? bossAtlas : atlas, columns, rows: 2, column: x / 100 * (columns - 1), row: y / 100 };
}
