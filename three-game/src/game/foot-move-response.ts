/** On-foot velocity response; leaves roll, displacement and collision rules alone. */
export function footMoveBlend(dt: number) {
  // Preserve the exact old update for the common nominal timestep.
  return dt === 1 / 60 ? 1 / 3 : -Math.expm1(Math.log(2 / 3) * 60 * dt);
}
