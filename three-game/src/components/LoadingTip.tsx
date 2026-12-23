import { useEffect, useState } from 'react';
import { useLocale } from '../i18n';
import type { RaidMapId } from '../game/map';
import './loading-tips.css';

const desktop = [
  ['WASD 移动，空格翻滚。', 'Move with WASD. Press Space to roll.'],
  ['靠近容器按 E 搜索。', 'Stand by a container and press E to search.'],
  ['按 B 查看背包。', 'Press B to check your backpack.'],
  ['受伤后按 H 治疗。', 'Press H to heal when hurt.'],
  ['按 Esc 暂停行动。', 'Press Esc to pause the raid.'],
] as const;
const touch = [
  ['拖动左半屏移动，点右下角翻滚。', 'Drag on the left to move. Tap Roll to dodge.'],
  ['靠近容器，点「搜索」查看物资。', 'Get close to a container, then tap Search.'],
  ['点右下角的背包查看物资。', 'Tap the backpack to check your loot.'],
  ['受伤后点「治疗」恢复生命。', 'Tap Heal to recover health.'],
  ['点背包里带绿点的装备即可换装。', 'In your bag, tap gear with a green dot to equip it.'],
] as const;

type Tip=readonly [string,string];
const counters: Record<string, Tip> = {
  bedroom:['饼干猫飞扑时，往侧面让开。','Step sideways to dodge the cat’s pounce.'],
  spool:['回垄风刮起时，换到刚割过的麦垄。','When the wind turns, move to a freshly cut row.'],
  island:['大鹅震地后，绕开它留下的脚印。','Avoid the goose’s footprints after each stomp.'],
  harbor:['铁钩收缆前，横移避开身后的拖索。','Sidestep the line behind you before it snaps tight.'],
  hatchery:['踩断绿线，幼崽就穿不上护甲。','Step on the green threads to stop the hatchlings gaining armor.'],
  desert:['等日斑熄灭，再回到圆心。','Wait for the sunspots to fade, then move to the center.'],
  outpost:['破冰脱困。铁卫换防时，抢占一枚绿扣。','Break the ice to escape. Take a green button to stop the guard swap.'],
  airbase:['避开两翼余焰。雷达锁定时，躲到墙后。','Dodge both flame trails. Break radar lock behind a wall.'],
  mausoleum:['鸭王召集近卫时，站进绿印。','Stand in the green seal to block the king’s reinforcements.'],
  skerries:['退潮时横滚穿过拖索，就能扯断它。','Roll across the towline at low tide to snap it.'],
  foundry:['热圈亮起时，站稳泄压钮。没看到按钮就退到圈外。','Hold the vent button. No button? Leave the heat ring.'],
  playland:['裂口张开时，踩住一颗纽扣就能缝上它。','Stand on a button to stitch the rift closed.'],
} satisfies Record<Exclude<RaidMapId, 'vehicleRange'>, Tip>;
const toys:Record<string,Tip>={
  w_mintRay:['薄荷鳐一次射出三颗星。靠近些，三颗都能打中。','Move closer so all three Mint Ray stars can land.'],
  w_ribbonKoi:['绸带锦鲤每匣二十针。转到掩体后再换弹。','Ribbon Koi fires twenty needles. Reload behind cover.'],
};

export function fieldTips(zone: string, weapon?: string) {
  return [toys[weapon ?? ''], counters[zone]].filter(Boolean);
}

// Change between raids, and cycle during slow starts. Never prolong loading for a tip.
export default function LoadingTip({ raid, deploy = false, briefing }: { raid: number; deploy?: boolean; briefing?: {zone:string;weapon?:string} }) {
  const en = useLocale() === 'en';
  // Match the game's initial input mode. Touch-capable desktops can still have
  // a mouse as their primary pointer; maxTouchPoints alone is not sufficient.
  const touchFirst = ('ontouchstart' in window || navigator.maxTouchPoints > 0) && !matchMedia('(pointer: fine)').matches;
  const generic = touchFirst ? touch : desktop;
  const specific = briefing ? fieldTips(briefing.zone, briefing.weapon) : [];
  const tips = specific.length ? [...specific,...generic] : generic;
  const [index, setIndex] = useState(() => specific.length ? 0 : (raid + Number(deploy)) % tips.length);
  useEffect(() => {
    const id = window.setInterval(() => setIndex(n => (n + 1) % tips.length), 3700);
    return () => window.clearInterval(id);
  }, [tips.length]);
  return <p className="loading-tip" data-tip={index} lang={en?'en':'zh-CN'}
    aria-live={deploy?'polite':'off'} aria-atomic="true" >
    <b>{en ? 'Tip' : '小技巧'}</b> {tips[index % tips.length][en ? 1 : 0]}
  </p>;
}
