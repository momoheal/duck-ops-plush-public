import type { Game } from './game';
import { EXTRACT_TIME } from './data';

// HUD, minimap and ground route share the same target. "route" is off while aiming.
export enum Drill {
  Move = 1, Case, Aim, Clear, Supply, Board, Drive, Sidearm, Dismount, Defend, Extract,
}
export const START_LINE = { x: 300, y: 380 };
export const PARK_LINE = { x: 1740, y: 380 };

export type GuidePoint = { x: number; y: number };
export type GuideCue = { title: string; hint: string; point?: GuidePoint; label?: string; interact?: boolean; route?: boolean };

export function trainingCue(g: Game, touch: boolean, en: boolean): GuideCue {
  const stage = g.tutorialStage, p = g.player;
  const t = (zh: string, eng: string) => en ? eng : zh;
  const move = touch ? t('拖左摇杆', 'Drag left stick') : 'WASD';
  const aim = touch ? t('拖右摇杆瞄准并开火', 'Drag right stick to aim and fire') : t('移动鼠标瞄准，左键开火', 'Mouse to aim, left click to fire');
  const use = touch ? t('点交互键', 'Tap Interact') : t('按 E', 'Press E');
  const exit = g.extracts[0];
  const truck = g.vehicles.find(v => v.kind === 'pickupF150' && v.hp > 0);

  if (g.activeVehicle && (stage < Drill.Board || stage > Drill.Dismount))
    return { title:t('下车再继续', 'Get out to continue'), hint:use+t(' 下车',' to exit'), interact:true };

  if (stage === Drill.Move)
    return { title:t('走到黄色标记', 'Walk to the yellow marker'), hint:move+t(' 向右走，先找练习箱', ' right to reach the practice case'),
      point:START_LINE, label:t('起步线','Start line'), route:true };

  if (stage === Drill.Aim || stage === Drill.Clear || stage === Drill.Defend) {
    const birds = stage === Drill.Aim;
    const target = g.enemies.find(e => !e.dead && e.type === (birds ? 'chicken' : 'bandit'));
    const name = birds ? t('打中练习目标','Shoot the practice targets') : stage === Drill.Clear ? t('击退来袭鸭匪','Stop the attackers') : t('击退撤离点的鸭匪','Clear the exit');
    const reload = p.weapons[p.cur]?.reloadT;
    const hint = reload ? t('换弹中，等一下再开火','Reloading. Wait, then fire again.')
      : !p.weapons[p.cur]?.ammo && !touch ? t('按 R 换弹，再继续射击','Press R to reload, then fire again')
      : aim;
    return { title:name+' '+g.tutorialKills+'/'+(birds?2:3), hint, point:target, label:birds?t('练习目标','Practice target'):t('鸭匪','Attacker') };
  }
  if (stage === Drill.Case || stage === Drill.Supply) {
    const supply = stage === Drill.Supply;
    const box = g.containers.find(c => c.type === (supply ? 'crate' : 'weaponcase'));
    const label = supply ? t('补给箱','Supply box') : t('武器箱','Weapon case');
    const near = !!box && box === g.nearC;
    const full = box?.items[0]?.at && !box.items[0].taken && p.backpack.length >= p.capacity;
    const hint = full ? t('背包满了，腾一格再搜','Bag full. Free a slot and search again.')
      : box && g.search?.c === box ? t('站在箱旁，搜到的物品会自动捡起','Stay by the box. You will pick up the loot.')
      : near ? use+t(' 开箱，原地等搜索完成',' to open. Stay while it searches.')
      : t('沿箭头走到箱子旁，再搜索','Follow the arrows to the marked box');
    return { title:supply?t('搜补给箱','Search the supply box'):t('搜武器箱','Search the weapon case'), hint, point:box, label, interact:near && !g.search, route:!near };
  }
  if (stage === Drill.Board || ((stage === Drill.Drive || stage === Drill.Sidearm) && !g.activeVehicle)) {
    const near = !!truck && g.nearVehicle === truck;
    return { title:t('上皮卡','Get in the pickup'), hint:near ? use+t(' 上车',' to get in') : t('沿箭头去车库，走到皮卡旁','Follow the arrows to the pickup'),
      point:truck, label:t('皮卡','Pickup'), interact:near, route:!near };
  }
  if (stage === Drill.Drive)
    return { title:t('开到停车线','Drive to the stop line'), hint:move+t(' 向右开，松手减速',' right, then release to slow down'), point:PARK_LINE, label:t('停车线','Stop line'), route:true };
  if (stage === Drill.Sidearm)
    return { point:{x:1940,y:198}, label:t('练习靶','Practice target'), title:t('在车内用手枪开火','Fire the pistol from the pickup'), hint:aim };
  if (stage === Drill.Dismount && g.activeVehicle)
    return { title:t('下车去撤离区','Get out for the exit'), hint:use+t(' 下车，再走进绿圈',' to exit, then walk to the green ring'), interact:true,
      point:exit, label:t('绿圈','Green ring') };
  if (stage === Drill.Dismount)
    return { title:t('走进绿色撤离圈','Walk into the green ring'), hint:t('跟箭头走，进圈后会有鸭匪来袭','Follow the arrows. Expect attackers at the ring.'),
      point:exit, label:t('绿圈','Green ring'), route:true };
  return { title:t('留在绿圈里撤离','Hold the exit'), hint:t('站满 '+EXTRACT_TIME+' 秒，出圈会重计时','Stay for '+EXTRACT_TIME+' seconds. Leaving resets the timer.'),
    point:exit, label:t('撤离圈','Exit ring'), route:true };
}
