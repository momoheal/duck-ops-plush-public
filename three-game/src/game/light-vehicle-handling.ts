import { characterTraitValue, type CharacterDef, type TalentStat } from './data';
import { isCivilianVehicle, type VehicleKind } from './vehicles';

const BASE_HANDLING = { turn: 1, acceleration: 1 } as const;

/** Only the player-controlled toy cars and non-combat air-mail carrier. No top-speed or armament changes. */
export function lightVehicleHandling(
  character: CharacterDef,
  talents: Pick<Record<TalentStat, number>, 'vehicleTurn' | 'vehicleAcceleration'>,
  kind: VehicleKind,
  mailPlane: boolean,
) {
  if (!isCivilianVehicle(kind) && !(kind === 'transport' && mailPlane)) return BASE_HANDLING;
  const turn = characterTraitValue(character, 'vehicleTurn') + talents.vehicleTurn;
  const acceleration = talents.vehicleAcceleration;
  return turn || acceleration ? { turn: 1 + turn, acceleration: 1 + acceleration } : BASE_HANDLING;
}
