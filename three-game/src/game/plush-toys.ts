import type { WeaponDef } from './data';
import type { ProjectileShape } from './projectiles';

// Bundle each toy's display strings, game data and projectile colour in one place.
export const TOYS = {
  bubbleWhale: {
    id: 'bubbleWhale', name: '泡泡鲸', short: '泡泡鲸', english: 'Bubble Whale',
    trait: '命中冒出一圈泡泡，减速周围小怪 1.6 秒。冷却 2 秒',
    enTrait: 'Bubble ring slows nearby minions for 1.6s. 2s cooldown.',
    shape: 'sphere', color: '#60d7db', tier: 2, rarity: 2, value: 36500,
    dmg: 28, rate: 6, mag: 18, reload: 1.55, spread: .047, pellets: 1,
    speed: 900, range: 740, shake: .04, kick: 1.6, noise: 410, sound: 'tick', len: 19, pierce: 0,
  },
  mendBunny: {
    id: 'mendBunny', name: '缝补兔', short: '缝补兔', english: 'Mending Bunny',
    trait: '每命中 4 次，缝回 5 点生命。冷却 4 秒',
    enTrait: 'Every 4 hits mend 5 HP. 4s cooldown.',
    shape: 'oval', color: '#fc99af', tier: 3, rarity: 3, value: 64000,
    dmg: 23, rate: 7.8, mag: 16, reload: 1.65, spread: .04, pellets: 1,
    speed: 1030, range: 800, shake: .03, kick: 1.2, noise: 420, sound: 'ui', len: 18, pierce: 0,
  },
  starLoom: {
    id: 'starLoom', name: '星线梭', short: '星线梭', english: 'Star Shuttle',
    trait: '同一目标连中 3 次，第 3 下伤害 +60%。间隔超过 1.5 秒重计',
    enTrait: 'Hit one foe 3 times for +60% on hit 3. A 1.5s gap resets it.',
    shape: 'star', color: '#ffce62', tier: 4, rarity: 4, value: 128000,
    dmg: 39, rate: 5.5, mag: 15, reload: 1.95, spread: .027, pellets: 1,
    speed: 1150, range: 1020, shake: .06, kick: 2.7, noise: 500, sound: 'tick', len: 21, pierce: 0,
  },
  petalFan: {
    id: 'petalFan', name: '花瓣团扇', short: '花瓣团扇', english: 'Petal Fan',
    trait: '近处扇出五片绒花瓣，散布较宽、射程短',
    enTrait: 'Fans out five soft petals. Wide spread, short reach.',
    shape: 'oval', color: '#f69fbd', tier: 1, rarity: 1, value: 23000,
    dmg: 13, rate: 2.9, mag: 9, reload: 1.45, spread: .28, pellets: 5,
    speed: 770, range: 390, shake: .07, kick: 2.5, noise: 445, sound: 'ui', len: 17, pierce: 0,
  },
  moonBeacon: {
    id: 'moonBeacon', name: '月芽提灯', short: '月芽提灯', english: 'Moonbud Lantern',
    trait: '长程窄月光，能穿过一个目标；出手慢、每轮五发',
    enTrait: 'Focused moonlight passes through one foe. Slow; five shots.',
    shape: 'spindle', color: '#a7cafa', tier: 3, rarity: 3, value: 76000,
    dmg: 72, rate: 1.65, mag: 5, reload: 1.9, spread: .012, pellets: 1,
    speed: 1410, range: 1130, shake: .095, kick: 3.7, noise: 475, sound: 'tick', len: 20, pierce: 1,
  },
  honeyHummer: {
    id: 'honeyHummer', name: '蜜糖发条蜂', short: '蜜糖蜂', english: 'Clockwork Honeybee',
    trait: '连续每发加 2 点伤害，最多加 10；停火或换弹重置',
    enTrait: 'Continuous shots gain 2 damage each, up to 10. Pause or reload to reset.',
    shape: 'sphere', color: '#ffb855', tier: 2, rarity: 2, value: 48000,
    dmg: 15, rate: 10, mag: 23, reload: 1.62, spread: .085, pellets: 1,
    speed: 965, range: 615, shake: .045, kick: 1.35, noise: 490, sound: 'tick', len: 16, pierce: 0,
    warmup: { gain: 2, max: 10 },
  },
  mintRay: {
    id:'mintRay', name:'薄荷鳐', short:'薄荷鳐', english:'Mint Ray',
    trait:'每拍送出三颗薄荷星，中距离散射，十二拍换弹',
    enTrait:'Three mint stars per beat. Mid-range spread, twelve shots.',
    shape:'star', color:'#74efd3', tier:2, rarity:2, value:42000,
    dmg:15, rate:4, mag:12, reload:1.65, spread:.124, pellets:3,
    speed:850, range:555, shake:.055, kick:2.25, noise:430, sound:'rayFire', len:18, pierce:0,
  },
  ribbonKoi: {
    id:'ribbonKoi', name:'绸带锦鲤', short:'绸带锦鲤', english:'Ribbon Koi',
    trait:'细针快射，后坐轻，弹匣很快打空',
    enTrait:'Rapid needles with a light kick. The magazine runs dry quickly.',
    shape:'needle', color:'#ff816c', tier:2, rarity:2, value:44500,
    dmg:14, rate:13, mag:20, reload:1.12, spread:.054, pellets:1,
    speed:1240, range:715, shake:.024, kick:.82, noise:395, sound:'koiFire', len:19, pierce:0,
  },
} as const satisfies Record<string, WeaponDef & {
  trait: string; english: string; enTrait: string; shape: ProjectileShape;
}>;

export type ToyId = keyof typeof TOYS;
export const isToy = (id: string): id is ToyId => Object.prototype.hasOwnProperty.call(TOYS, id);
export const TOY_TRANSLATIONS: [string, string][] = [
  ['毛绒玩具', 'Plush Toys'], ['缝补 +5', 'Mend +5'], ['星线连击', 'Star combo'],
  ...Object.values(TOYS).flatMap((toy): [string, string][] => [[toy.name, toy.english], [toy.trait, toy.enTrait], ...(toy.short !== toy.name ? [[toy.short, toy.english] as [string,string]] : [])]),
];

/** One counter set per raid, shared by all copies so re-equipping can't skip cooldowns. */
export class ToyRhythm {
  private nextBubble = 0;
  private nextMend = 0;
  private stitches = 0;
  private stars = 0;
  private previous = -1;
  private lastStar = -Infinity;

  proc(id: string, target: number, time: number): ToyId | undefined {
    if (id === 'starLoom') {
      if (target !== this.previous || time - this.lastStar > 1.5) this.stars = 0;
      this.previous = target;
      this.lastStar = time;
      if (++this.stars === 3) {
        this.stars = 0;
        return id;
      }
    } else {
      this.stars = 0;
      if (id === 'bubbleWhale' && time >= this.nextBubble) {
        this.nextBubble = time + 2;
        return id;
      }
      if (id === 'mendBunny' && time >= this.nextMend && ++this.stitches === 4) {
        this.stitches = 0;
        this.nextMend = time + 4;
        return id;
      }
    }
  }
}
