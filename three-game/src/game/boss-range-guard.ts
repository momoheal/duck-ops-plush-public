import { weaponCategory, type CharacterDef } from './data';

/** Kept in sync with the raid's actual enemy-visibility cutoff. */
export const ENEMY_SIGHT_LIMIT = 1100;
export const RANGE_GUARD_START = 420;
const RANGE_KNEE = 760;

function ramp(low: number, high: number, value: number) {
  const k = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return k * k * (3 - 2 * k);
}

/** Fraction of this hit absorbed BEFORE regular armour. No invulnerability or HP floor.
 *  Hidden is a blend, not a hard switch at the screen edge. Use the firing item's class,
 *  never the weapon held at impact: swapping slots cannot change a shot in flight.
 */
export function bossRangeReduction(distance: number, hidden: number, actor: CharacterDef, firedId?: string) {
  if (distance <= RANGE_GUARD_START) return 0;
  const category = firedId ? weaponCategory(firedId) : '';
  const precise = category === '狙击枪' || category === '精确射手';
  const specialist = precise && actor.specialty.categories.includes(category);
  const mid = specialist ? .34 : precise ? .43 : .56;
  const edge = specialist ? .91 : precise ? .93 : .96;
  const visible = mid * ramp(RANGE_GUARD_START, RANGE_KNEE, distance)
    + (edge - mid) * ramp(RANGE_KNEE, ENEMY_SIGHT_LIMIT, distance);
  return visible + (edge - visible) * hidden * ramp(RANGE_GUARD_START, 650, distance);
}

/** An off-screen foot or a few pixels of camera shake must not penalise a visible boss. */
export function outsideFrame(
  target: { x: number; y: number; r: number },
  topLeft: { x: number; y: number }, bottomRight: { x: number; y: number },
) {
  const beyond = Math.max(topLeft.x - target.x, target.x - bottomRight.x,
    topLeft.y - target.y, target.y - bottomRight.y);
  return ramp(0, 100, beyond - target.r * 1.6);
}
