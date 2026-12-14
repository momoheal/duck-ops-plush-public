import type { CharacterId, EnemyType } from '../game/data';
import { operatorArt } from './operator-art';
import { animalPortraits } from './animal-portraits';

const portraits: Partial<Record<CharacterId | EnemyType, string>> = {
  ...operatorArt,
  ...animalPortraits,
};

export function portraitArt(id: CharacterId | EnemyType) {
  const url = portraits[id];
  if (url) return { url, columns: 1, rows: 1, column: 0, row: 0 };
}
