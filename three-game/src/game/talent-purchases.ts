import { talentById, talentUnlocked, UPGRADE_MAX, upgradePrice, WEAPONS, WEAPON_MASTERY_RANKS, type CharacterId, type UpgradeKey } from './data';
import type { SaveData } from './storage';

export type TalentPurchase =
  | { type: 'talent'; character: CharacterId; id: string }
  | { type: 'upgrade'; key: UpgradeKey }
  | { type: 'weaponMastery'; id: string };

export function purchaseTalent(save: SaveData, action: TalentPurchase): SaveData | undefined {
  if (action.type === 'talent') {
    if (!save.unlockedCharacters.includes(action.character)) return;
    const node = talentById(action.character, action.id);
    const owned = save.talents[action.character] ?? [];
    if (!node || owned.includes(node.id) || !talentUnlocked(action.character, owned, node) || save.stash < node.cost) return;
    return { ...save, stash: save.stash - node.cost, talents: { ...save.talents, [action.character]: [...owned, node.id] } };
  }
  if (action.type === 'weaponMastery') {
    if (!Object.prototype.hasOwnProperty.call(WEAPONS, action.id)) return;
    const rank = (save.weaponMasteries[action.id] ?? 0) + 1;
    const next = WEAPON_MASTERY_RANKS[rank];
    if (!next || save.stash < next.price) return;
    return { ...save, stash: save.stash - next.price, weaponMasteries: { ...save.weaponMasteries, [action.id]: rank } };
  }
  const level = save.upgrades[action.key];
  const price = upgradePrice(action.key, level);
  if (level >= UPGRADE_MAX || save.stash < price) return;
  return {
    ...save, stash: save.stash - price,
    upgrades: { ...save.upgrades, [action.key]: level + 1 },
  };
}
