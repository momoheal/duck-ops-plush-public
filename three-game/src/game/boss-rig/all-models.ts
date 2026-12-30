import { registerBossModel } from './registry';
import { PHARAOH_FALCON_MODEL } from './models/pharaoh-falcon';
import { DUCK_KING_MODEL } from './models/duck-king';
import { TEDDY_BEAR_MODEL } from './models/teddy-bear';
import { BROOD_QUEEN_MODEL } from './models/brood-queen';
import { FROST_MARSHAL_MODEL } from './models/frost-marshal';
import { IRON_GUARD_MODEL } from './models/iron-guard';
import { FLAME_ACE_MODEL } from './models/flame-ace';
import { RADAR_WARDEN_MODEL } from './models/radar-warden';
import { HARVEST_MODEL } from './models/harvest';
import { GOOSE_MODEL } from './models/goose';
import { HARBOR_BOSS_MODEL } from './models/harbor-boss';
import { FOUNDRY_BOSS_MODEL } from './models/foundry-boss';
import { BLACK_SAIL_MODEL } from './models/black-sail';

let registered = false;

/**
 * Registers all 13 articulated BossRig models without creating a circular
 * import cycle with `registry.ts`.
 */
export function ensureBossModelsRegistered(): void {
  if (registered) return;
  registered = true;
  registerBossModel(PHARAOH_FALCON_MODEL);
  registerBossModel(DUCK_KING_MODEL);
  registerBossModel(TEDDY_BEAR_MODEL);
  registerBossModel(BROOD_QUEEN_MODEL);
  registerBossModel(FROST_MARSHAL_MODEL);
  registerBossModel(IRON_GUARD_MODEL);
  registerBossModel(FLAME_ACE_MODEL);
  registerBossModel(RADAR_WARDEN_MODEL);
  registerBossModel(HARVEST_MODEL);
  registerBossModel(GOOSE_MODEL);
  registerBossModel(HARBOR_BOSS_MODEL);
  registerBossModel(FOUNDRY_BOSS_MODEL);
  registerBossModel(BLACK_SAIL_MODEL);
}
