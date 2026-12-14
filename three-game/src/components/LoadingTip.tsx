import { useEffect, useState } from 'react';
import { useLocale } from '../i18n';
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

// Change between raids, and cycle during slow starts. Never prolong loading for a tip.
export default function LoadingTip({ raid, deploy = false }: { raid: number; deploy?: boolean }) {
  const en = useLocale() === 'en';
  // Match the game's initial input mode. Touch-capable desktops can still have
  // a mouse as their primary pointer; maxTouchPoints alone is not sufficient.
  const touchFirst = ('ontouchstart' in window || navigator.maxTouchPoints > 0) && !matchMedia('(pointer: fine)').matches;
  const tips = touchFirst ? touch : desktop;
  const [index, setIndex] = useState(() => (raid + Number(deploy)) % tips.length);
  useEffect(() => {
    const id = window.setInterval(() => setIndex(n => (n + 1) % tips.length), 3700);
    return () => window.clearInterval(id);
  }, [tips.length]);
  return <p className="loading-tip" data-tip={index}>
    <b>{en ? 'Tip' : '小技巧'}</b> {tips[index][en ? 1 : 0]}
  </p>;
}
