import { LOOT_DAMAGE_CAP, type WeaponDef } from '../game/data';
import { useLocale } from '../i18n';
import { cn } from '../utils/cn';

/** Compact stat grid; values changed by a mod are highlighted. */
export default function WeaponStats({ base, tuned }: { base: WeaponDef; tuned: WeaponDef }) {
  const en = useLocale() === 'en';
  const jamPercent = (chance = 0) => new Intl.NumberFormat(en ? 'en' : 'zh-CN', {maximumFractionDigits:1,style:'percent'}).format(chance);
  const labels: Record<string, string> = {
    伤害: 'Damage', 射速: 'Rate', 弹匣: 'Capacity', 射程: 'Range', 散布: 'Spread',
    装填: 'Reload', 穿透: 'Pierce', 爆炸: 'Blast', 爆炸半径: 'Radius', 卡壳: 'Jam',
  };
  const cells: { label: string; value: string; changed: boolean }[] = [
    { label: '伤害', value: tuned.lootAmmo ? `≤${LOOT_DAMAGE_CAP}` : `${Math.round(tuned.dmg)}`, changed: tuned.dmg !== base.dmg },
    { label: '射速', value: `${Math.round(tuned.rate * 60)} RPM`, changed: tuned.rate !== base.rate },
    { label: '弹匣', value: `${tuned.mag} 发`, changed: tuned.mag !== base.mag },
    { label: '射程', value: `${Math.round(tuned.range)}`, changed: tuned.range !== base.range },
    { label: '散布', value: tuned.spread.toFixed(3), changed: tuned.spread !== base.spread },
    { label: '装填', value: `${tuned.reload.toFixed(1)} 秒`, changed: tuned.reload !== base.reload },
    { label: '穿透', value: `${tuned.pierce}`, changed: tuned.pierce !== base.pierce },
  ];
  if (base.blast && tuned.blast) cells.push(
    { label: '爆炸', value: String(Math.round(tuned.blast.dmg)), changed: tuned.blast.dmg !== base.blast.dmg },
    { label: '爆炸半径', value: String(Math.round(tuned.blast.radius)), changed: tuned.blast.radius !== base.blast.radius },
  );
  if (tuned.jamChance) cells.push({ label: '卡壳', value: jamPercent(tuned.jamChance), changed: tuned.jamChance !== base.jamChance });
  const compare: Record<string,string> = {
    伤害: base.lootAmmo ? `≤${LOOT_DAMAGE_CAP}` : String(Math.round(base.dmg)),
    射速: `${Math.round(base.rate * 60)} RPM`, 弹匣: `${base.mag} 发`, 射程: String(Math.round(base.range)),
    散布: base.spread.toFixed(3), 装填: `${base.reload.toFixed(1)} 秒`, 穿透: String(base.pierce), 卡壳: jamPercent(base.jamChance),
    爆炸: String(Math.round(base.blast?.dmg ?? 0)), 爆炸半径: String(Math.round(base.blast?.radius ?? 0)),
  };
  return (
    <dl className="grid grid-cols-3 gap-1" aria-label={en ? 'Item stats' : '武器属性'}>
      {cells.map((cell) => (
        <div key={cell.label} className="rounded bg-white/5 px-1.5 py-1">
          <dt className="text-[11px] leading-tight text-white/50">{en ? labels[cell.label] ?? cell.label : cell.label}</dt>
          <dd data-changed={cell.changed} className={cn('font-num text-[12px] font-bold leading-tight', cell.changed ? 'text-[#9fe6ff]' : 'text-white/85')}>{cell.changed && compare[cell.label] !== cell.value ? compare[cell.label] + ' → ' : ''}{cell.value}</dd>
        </div>
      ))}
    </dl>
  );
}
