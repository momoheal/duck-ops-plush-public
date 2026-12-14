import type { Game } from './game';
import { EXTRACT_TIME } from './data';

// The checklist, world marker and prompts all follow the same live stage.
export enum Drill {
  Move = 1, Aim, Case, Clear, Supply, Board, Drive, Sidearm, Dismount, Defend, Extract,
}
export const START_LINE = { x: 300, y: 380 };
export const PARK_LINE = { x: 1740, y: 380 };

type Point = { x: number; y: number };
type Cue = { title: string; hint: string; point?: Point; label?: string; interact?: boolean };

export function trainingCue(g: Game, touch: boolean, en: boolean): Cue {
  const stage = g.tutorialStage;
  const p = g.player;
  const t = (zh: string, eng: string) => en ? eng : zh;
  const move = touch ? t('左半屏拖动', 'Drag left stick') : 'WASD';
  const aim = touch ? t('右半屏拖远自动开火', 'Drag right stick to fire') : t('鼠标瞄准，按左键射击', 'Aim with mouse, left click to fire');
  const use = touch ? t('点右侧亮键', 'Tap lit button') : t('按 E', 'Press E');
  const exit = g.extracts[0];
  const truck = g.vehicles.find(v => v.kind === 'pickupF150' && v.hp > 0);

  if (g.activeVehicle && (stage < Drill.Board || stage > Drill.Dismount))
    return {title:t('返回练习区', 'Back to the course'),hint:use + t(' 下车', ' to get out'),interact:true};

  if (stage === Drill.Move)
    return {title:t('先走两步', 'First steps'),hint:move + t('，向右走到标记处', ' · Go right to the marker'),
      point:START_LINE,label:t('起步线','Start line')};

  if (stage === Drill.Aim || stage === Drill.Clear || stage === Drill.Defend) {
    const birds = stage === Drill.Aim;
    const target = g.enemies.find(e => !e.dead && e.type === (birds ? 'chicken' : 'bandit'));
    const name = birds ? t('练习鸡靶','Practice targets') : stage === Drill.Clear ? t('守住枪盒','Guard the case') : t('清理出口','Clear the exit');
    const reload = p.weapons[p.cur]?.reloadT;
    const dodge = touch ? t('点翻滚躲开','Tap Roll to dodge') : t('空格翻滚','Space to roll');
    const hint = reload ? t('正在换弹，稍等一下','Reloading · Wait a moment')
      : birds ? aim : g.tutorialMoves.has('roll') ? aim : dodge + t('，再瞄准射击', ' · Aim and fire');
    return {title:name+'  '+g.tutorialKills+'/'+(birds?2:3),hint,point:target,label:birds?t('瞄准','Aim'):t('鸭匪','Bandit')};
  }

  if (stage === Drill.Case || stage === Drill.Supply) {
    const supply = stage === Drill.Supply;
    const box = g.containers.find(c => c.type === (supply ? 'crate' : 'weaponcase'));
    const label = supply ? t('补给箱','Supplies') : t('枪盒','Gear case');
    const title = supply ? t('装包带走电池','Pack the battery') : t('搜出主武器','Find your primary');
    const near = !!box && box === g.nearC;
    const full = box?.items[0]?.at && !box.items[0].taken && p.backpack.length >= p.capacity;
    const hint = full ? t('打开背包，腾出一格再搜','Free one bag slot and search again')
      : box && g.search?.c === box ? t('别走远，搜完自动拾取','Stay close for auto-pickup')
      : near ? use+t(' 搜索，等读条结束',' · Wait for the search')
      : t('走近标记的箱子','Walk up to the marked case');
    return {title,hint,point:box,label,interact:near && !g.search};
  }

  if (stage === Drill.Board || ((stage === Drill.Drive || stage === Drill.Sidearm) && !g.activeVehicle)) {
    const near = !!truck && g.nearVehicle === truck;
    return {title:t('驾驶皮卡','Board the pickup'),
      hint:near ? use+t(' 上车',' to board') : t('到车库，走近皮卡','Approach the pickup in the garage'),
      point:truck,label:t('皮卡','Pickup'),interact:near};
  }
  if (stage === Drill.Drive)
    return {title:t('驶出车库 · 车内可用手枪','Drive · Pistol ready'),hint:move+t(' 向右开，松开减速',' · Go right, release to slow'),
      point:PARK_LINE,label:t('停车线','Stop line')};
  if (stage === Drill.Sidearm)
    return {point:{x:1940,y:198},label:t('试射靶','Target'),title:t('车内可用手枪','In-car pistol'),hint:touch ? t('不必下车，右半屏拖远试射','Stay in · Drag right stick to fire')
      : t('不必下车，按鼠标左键试射','Stay in · Left click to fire')};
  if (stage === Drill.Dismount && g.activeVehicle)
    return {title:t('下车集合','Get out'),hint:use+t(' 下车，在绿圈集合',' · Get out by the green ring'),interact:true,
      point:exit,label:t('集合点','Rally point')};
  if (stage === Drill.Dismount)
    return {title:t('前往出口','Rally at the exit'),hint:t('步行进入绿圈，准备迎敌','Enter on foot · Expect company'),
      point:exit,label:t('集合点','Rally point')};
  return {title:t('安全撤离','Extract'),hint:t('留在绿圈内 '+EXTRACT_TIME+' 秒，离开会重置','Stay in the ring for '+EXTRACT_TIME+'s · Don’t leave'),
    point:exit,label:t('撤离区','Exit')};
}
