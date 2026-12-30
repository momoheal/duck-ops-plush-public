import { WEAPONS } from './data';

type IdentityCopy = readonly [zhName: string, zhDescription: string, enName: string, enDescription: string];

// Player-facing summaries of existing mechanics, not additional passive bonuses.
const IDENTITIES: Readonly<Record<string, IdentityCopy>> = {
  pistol: ['省心副手','低成本、装填快；单发伤害不高。','Quick backup','Cheap and quick to reload, with low damage per shot.'],
  chicago: ['礼帽节拍','鹅老大专属午夜礼帽涂装。连击绵长，换弹稍慢。','Hat trick','Goose Boss’s Midnight Fedora coat. Long combos, slower reload.'],
  smg: ['贴身稳压','近身连射后坐轻，弹匣比 MP9 大；单发伤害较低。','Steady up close','Low recoil and more capacity than the MP9, but lighter hits.'],
  shotgun: ['开门一击','近处九颗弹丸一起爆发；散布宽，两次射击之间等得久。','One big burst','Nine pellets hit hard up close; wide spread and slow follow-ups.'],
  rifle: ['中距万用','中距散布小、回正轻松；不像 AK47 自带穿透。','All-rounder','Easy midrange control, without the AK47’s built-in pierce.'],
  sniper: ['远距重击','红外辅助远距瞄准，自带穿透；六发容量，补枪节奏慢。','Long-range punch','Laser aim and pierce at range; six rounds and slow follow-ups.'],
  lmg: ['长线压制','80 发持续压制；打空后的装填窗口长。','Long suppression','Suppresses over an 80-round run; lengthy reload afterward.'],
  mp9: ['抢节奏','比 MP5 连射和装填更快；射程更短、容量更小。','Quick tempo','Fires and reloads faster than the MP5, with shorter reach and less capacity.'],
  ak: ['硬派穿透','中距重击，自带穿透；比 M4A1 后坐大、连射慢。','Hard hitter','Heavier midrange hits and pierce than the M4A1, with more kick and a slower cadence.'],
  dmr: ['连续点名','红外和穿透兼备，补枪比 SR25 稍快；每发稍轻。','Rapid follow-up','Laser and pierce, with slightly quicker but lighter follow-ups than the SR25.'],
  m4legend: ['稳准穿线','连射散布小，可穿透多个目标；连射节奏不及 HK416。','Thread the line','Tight groups and multiple pierces; less spray speed than the HK416.'],
  awmlegend: ['远距串联','比普通 AWM 更精准、穿透更强；射击间隔更长。','Long-line pierce','More precision and pierce than the standard AWM; longer between shots.'],
  minigun: ['火力长跑','150 发连射提供长时间压制；停火装填慢，散布偏宽。','Marathon fire','150 rounds of sustained pressure; wide spread and a long reload.'],
  rpg: ['大范围爆发','大范围爆炸，容量只有三发；抛射速度低于多数枪械。','Wide blast','Big splash, only three rounds, and a slower projectile than most guns.'],
  frostmp9: ['冰缓截停','连射命中减速，可牵制逼近的敌人；远距离不占优。','Frost control','Rapid hits slow advancing enemies; short reach limits it.'],
  ironbreaker: ['重甲克星','命中压制并无视一半护甲；射速不如 M249。','Armor breaker','Suppresses and ignores half of armor; fires slower than the M249.'],
  aa12: ['近身连拍','十二发、每次九颗弹丸，连射强；离远后仍受散布限制。','Close-range streak','Twelve shots of nine pellets each; spread limits it at range.'],
  hk416: ['中距快压','四十五发、连射快且散布小；单发不及渐变之影。','Midrange rush','45 rounds at a fast, tight cadence; lighter hits than the Shadow M4.'],
  aug: ['紧密点射','散布和后坐都比普通 M4A1 小；装填略慢。','Tight groups','Tighter spread and less kick than the M4A1; slightly slower reload.'],
  famas: ['短时倾泻','三十发能迅速打完；单发较轻，射程短于 AUG。','Fast dump','Empties 30 rounds quickly; lighter hits and less reach than the AUG.'],
  qbz: ['中远连射','射程比 AUG 更长并自带穿透；后坐比 AUG 大。','Reach and pace','More reach and pierce than the AUG, with greater kick.'],
  barrett: ['孤注一击','远射、单发伤害和穿透突出；五发容量，射击间隔很长。','Make it count','Exceptional reach, per-hit damage and pierce; only five rounds and a very slow cadence.'],
  m1911: ['重一点的副手','单发比 M9 重；八发容量，射速略慢。','Heavier backup','Hits harder than the M9, with eight rounds and a slower cadence.'],
  revolver: ['六发精打','单发比 M1911 重、散布更小；六发用尽后装填较慢。','Six deliberate shots','More punch and tighter spread than the M1911, with six rounds and a slower reload.'],
  glock: ['星火追伤','命中附带持续灼烧，十五发容错高；单发不及马格南。','Lingering spark','Hits burn over time and you get 15 rounds; less direct damage than the Magnum.'],
  magnum: ['烈日削弱','命中附带辐射，让目标射击伤害降低；六发且射速慢。','Radiant weakening','Radiation weakens target fire; six rounds at a slow cadence.'],
  blackstar: ['双重余焰','命中兼有灼烧和辐射，连射快；后坐比 Glock 大。','Double afterburn','Fast hits apply burn and radiation; more kick than the Glock.'],
  s12k: ['近身补拍','比 M870 补枪更快、散布更紧；每发少一颗弹丸。','Close follow-up','Faster and tighter than the M870, with one fewer pellet per shot.'],
  mini14: ['轻快精射','比 SVD 射击和装填都快，容量更大；单发和射程较低。','Light marksman','Faster fire and reload and more rounds than the SVD; less reach and damage.'],
  sr25: ['稳健长线','红外辅助，射程和单发伤害高于 SVD；后坐稍大。','Steady reach','Laser aim, more reach and heavier hits than the SVD, with slightly more kick.'],
  m79: ['单发溅射','单发爆炸强于 M32；每打一发就要装填。','Single splash','A stronger single blast than the M32; reload after every shot.'],
  m32: ['轮番覆盖','四发连续溅射、覆盖比 M79 大；整组装填更久。','Rolling coverage','Four blasts with broader splash than the M79; a longer reload.'],
  scraplauncher: ['变废为弹','消耗背包中最便宜的垃圾，价值越高伤害越强；无垃圾就停火。','Trash to ammo','Fires your cheapest junk. Higher value hits harder; no junk, no shot.'],
  dusthowl: ['越打越热','连续射击预热增伤；近距才吃满霰弹，停火或装填清热。','Heating scatter','Sustained fire builds damage; pellets favor close range, and pausing or reloading resets heat.'],
  sphinxshot: ['狮吼蓄势','连射预热让远距穿透更有劲；六发容量，装填清热。','Sphinx buildup','Consecutive shots build damage behind long-range pierce; six rounds, and reload clears heat.'],
  teddy: ['棉花连黏','四十发高速棉花弹可反复减速；范围控制不如游乐炮。','Cotton flurry','Forty rapid cotton shots repeatedly slow targets; less area control than the Funfair Cannon.'],
  carnage: ['一团棉云','直击和溅射都能减速；四发容量，连射并不快。','Cotton cloud','Direct hits and splash both slow; four rounds and a slow cadence.'],
  bubbleWhale: ['泡泡控场','命中扩散泡泡，给周围小怪减速；扩散有冷却。','Bubble control','Hits spread slow bubbles to nearby minor foes, on a cooldown.'],
  mendBunny: ['边打边补','累计四次命中回五点生命；回补后有冷却。','Stitch and mend','Four hits restore five health; healing has a cooldown.'],
  starLoom: ['三针追星','同一目标第三次连中增伤；换目标或间隔太久会断连。','Three stitches','The third consecutive hit on the same target deals bonus damage; switching or pausing breaks the chain.'],
  petalFan: ['五瓣扇面','每发五片绒花瓣，适合贴近，散布宽且射程短。','Five-petal fan','Five soft petals per shot; strong up close, with wide spread and short reach.'],
  moonBeacon: ['一束窄月光','远射，能穿过一个目标；出手慢，每轮五发。','Focused moonlight','Long reach, pierces one foe; slow cadence and only five shots.'],
  mintRay:['薄荷星群','每拍三颗星，留点距离接住整片星光。','Mint constellation','Three stars per shot. Stay close enough for all three to land.'],
  ribbonKoi:['绸线穿梭','轻后坐高速连射，二十针后记得换弹。','Silk shuttle','Low recoil and rapid fire. Reload after twenty needles.'],
  honeyHummer: ['越转越甜','连续射击每发加 2 点伤害，上限 10；停火或换弹重置。','Wind the bee','Sustained shots gain 2 damage each, up to 10. Pause or reload to reset.'],
  cookie_smg: ['焦糖连脆','胖团专属焦糖糖霜涂装；36 发轻快连射，近中距稳定控场。','Caramel flurry','Chonk’s Caramel Frosting coat. Crisp 36-round bursts with easy control.'],
  wheat_revolver: ['麦浪点名','稻草鸭专属麦浪漆金涂装；六发高伤自带穿透，收割节奏利落。','Golden harvest','Scarecrow’s Harvest Gold lacquer. Six heavy piercing shots with crisp cadence.'],
  blacksail_shotgun: ['黑帆轰鸣','黑帆船长专属幽海铜铆涂装；九颗重铅近距爆破，收束更紧。','Broadside blast','Black Sail’s Obsidian & Brass coat. Tight nine-pellet bursts built for boarding.'],
  ironhook_rifle: ['海雾锚定','铁钩船长专属港湾警示纹涂装；中距稳健连射并自带穿透。','Harbor anchor','Ironhook’s Teal & Buoy coat. Steady midrange bursts with built-in pierce.'],
  furnace_rifle: ['炉心余烬','炉心监工专属熔岩黑铁涂装；命中附带持续灼烧并可穿透目标。','Slag ember','Foreman’s Molten Slag coat. Piercing rounds leave a lingering furnace burn.'],
  brood_carbine: ['翠羽连发','孵巢鸭后专属翠玉花瓣鎏金涂装；高速高精度连射并穿透双目标。','Gilded plume','Broodqueen’s Jade & Petal coat. Fast, tight groups that pierce two targets.'],
  ace_vulcan: ['赤焰扫射','烈焰王牌专属鲨鼻赤焰涂装；160 发高速火神倾泻并附带灼烧。','Afterburner sweep','Flame Ace’s Shark-Nose coat. 160-round rotary storm that ignites targets.'],
  radar_sniper: ['极光锁敌','冰霜雷达官专属雪迷彩青光涂装；红外瞄准、极远射程与四重穿透。','Aurora lock','Radar Warden’s Arctic Telemetry coat. Laser sight, extreme reach and quad pierce.'],
  king_scepter: ['御权贯阵','鸭王专属帝王紫金绒纹涂装；高伤高精度，三重穿透压制全场。','Royal decree','Duck King’s Imperial Purple & 24K Gold coat. High-output precision with triple pierce.'],
};

/** Accepts either a weapon id or an inventory item id. */
export function weaponIdentity(id: string, locale: 'zh' | 'en'): { name: string; description: string } | undefined {
  const key = id.startsWith('w_') ? id.slice(2) : id;
  if (!Object.prototype.hasOwnProperty.call(WEAPONS, key)) return;
  const copy = IDENTITIES[key];
  if (!copy) return;
  return locale === 'en'
    ? { name: copy[2], description: copy[3] }
    : { name: copy[0], description: copy[1] };
}

