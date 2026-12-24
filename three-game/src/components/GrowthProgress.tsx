import { TALENTS, fmtMoney, talentUnlocked, type CharacterId } from '../game/data';
import { progressFromXp, type CharacterXp } from '../game/character-xp';
import { useLocale } from '../i18n';
import './growth-feedback.css';

export function talentAvailability(id: CharacterId, owned: readonly string[], balance: number, locked: boolean) {
  const nodes = TALENTS[id];
  const learned = nodes.filter(node => owned.includes(node.id)).length;
  const available = locked ? [] : nodes.filter(node => !owned.includes(node.id) && talentUnlocked(id, owned, node));
  return { learned, total: nodes.length, ready: available.length, affordable: available.filter(node => node.cost <= balance).length };
}

export default function GrowthProgress({ id, values, owned, balance, locked, compact = false, onEdit }: {
  id: CharacterId; values: CharacterXp; owned: readonly string[]; balance: number; locked: boolean; compact?: boolean; onEdit?: () => void;
}) {
  const en = useLocale() === 'en';
  const xp = progressFromXp(values[id]);
  const talents = talentAvailability(id, owned, balance, locked);
  const nextLevel = xp.nextXp ? ('Lv.' + (xp.level + 1)) : (en ? 'MAX' : '满级');
  const left = xp.nextXp - xp.currentXp;
  const label = xp.nextXp ? fmtMoney(xp.currentXp) + ' / ' + fmtMoney(xp.nextXp) + ' XP' : (en ? 'MAX LEVEL' : '已满级');
  return <section className="growth-progress" data-growth-progress data-compact={compact} aria-label={en ? 'Operator growth' : '角色成长'}>
    {locked ? <p className="growth-locked">{en ? 'Rescue and extract to begin progression.' : '营救并撤离后开启成长。'}</p> : <>
      <header><strong>Lv.{xp.level}</strong><span>{label}</span><b>{nextLevel}</b></header>
      <progress aria-label={en ? 'Level experience' : '等级经验'} max={xp.nextXp || 1} value={xp.nextXp ? xp.currentXp : 1} />
      <p>{xp.nextXp ? (en ? fmtMoney(left) + ' XP to next level' : '距下级 ' + fmtMoney(left) + ' 经验') : (en ? 'Maximum level reached' : '已达到最高等级')} <b>HP +{xp.bonusHp}</b></p>
      <p className="growth-talents"><span>{en ? 'Talents' : '天赋'} <b>{talents.learned}/{talents.total}</b></span><span>{en ? 'Affordable now' : '当前可购买'} <b>{talents.affordable}/{talents.ready}</b></span>{onEdit && <button type="button" className="growth-edit" onClick={onEdit} data-growth-edit>{en ? 'Tree' : '加点'} ›</button>}</p>
      {!compact && <p className="growth-explainer">{en ? 'Extract score grants XP; gains taper above 40k. Coins unlock talents.' : '撤离得分换经验，超过 4 万后递减。金币解锁天赋。'}</p>}
    </>}
  </section>;
}
