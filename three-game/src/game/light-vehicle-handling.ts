import { characterTraitValue, type CharacterDef, type TalentStat } from './data';
import type { VehicleKind } from './vehicles';

export interface VehicleHandling {
  readonly turn: number;
  readonly acceleration: number;
  readonly speed: number;
}

const BASE_HANDLING: VehicleHandling = { turn: 1, acceleration: 1, speed: 1 } as const;

/**
 * Xiao Yi (pilot) driving skill & vehicle handling talents apply to ALL driveable/flyable
 * vehicles (tanks, armored cars, civilian vehicles, boats/amphibious, planes, Apache helicopter).
 */
export function lightVehicleHandling(
  character: CharacterDef,
  talents: Pick<Record<TalentStat, number>, 'vehicleTurn' | 'vehicleAcceleration'>,
  kind: VehicleKind,
  _mailPlane: boolean,
): VehicleHandling {
  const profile = kind === 'buttonlineBus' ? { turn: .82, acceleration: .78, speed: 1 }
    : kind === 'thimblePostVan' ? { turn: 1, acceleration: .93, speed: 1 }
    : kind === 'brambleBeetle' ? { turn: 1.19, acceleration: 1.16, speed: 1 }
    : BASE_HANDLING;

  const isPilot = character.id === 'pilot';
  const traitTurn = characterTraitValue(character, 'vehicleTurn');
  const turnBonus = traitTurn + talents.vehicleTurn;
  // Xiao Yi grants a built-in acceleration & top-speed boost on every vehicle type,
  // stacking cleanly with vehicleAcceleration talents.
  const accelBonus = (isPilot ? 0.25 : 0) + talents.vehicleAcceleration;
  const speedBonus = (isPilot ? 0.18 : 0) + talents.vehicleAcceleration * 0.6;

  if (profile === BASE_HANDLING && !turnBonus && !accelBonus && !speedBonus) {
    return BASE_HANDLING;
  }
  return {
    turn: profile.turn * (1 + turnBonus),
    acceleration: profile.acceleration * (1 + accelBonus),
    speed: profile.speed * (1 + speedBonus),
  };
}
