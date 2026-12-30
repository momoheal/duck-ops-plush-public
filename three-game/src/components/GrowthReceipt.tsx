import { fmtMoney, getCharacter } from '../game/data';
import { operatorEN } from '../game/operator-en';
import { useLocale } from '../i18n';
import type { GameOverData } from './Menus';
import { PlushAvatar } from './plush-avatars';
import './growth-feedback.css';

export function hasGrowthReceipt(data: GameOverData) {
  return data.r.outcome === 'extract' && (!!data.xp || !!data.newCharacters?.length || !!data.squadJustUnlocked || !!data.newAchievements?.length);
}

/** A read-only receipt from the actual settlement; replays never grant rewards. */
export default function GrowthReceipt({ data, opening = false }: { data: GameOverData; opening?: boolean }) {
  const en = useLocale() === 'en';
  if (!hasGrowthReceipt(data)) return null;
  const name = (id: GameOverData['r']['characterId']) => en ? operatorEN(getCharacter(id)).name : getCharacter(id).name;
  const { xp, r } = data;
  const upgraded = !!xp && xp.progress.level > xp.previousLevel;
  const hp = xp ? xp.progress.bonusHp - xp.previousBonusHp : 0;
  return <section className="growth-receipt" data-growth-receipt={opening ? 'opening' : 'report'} aria-label={en ? 'Extraction rewards and unlocks' : '撤离成长与解锁'} role={opening ? 'status' : undefined}>
    <strong className="growth-receipt-title"><span aria-hidden="true">★</span> {en ? 'RAID REWARDS' : '本次成长'}</strong>
    <div className="growth-receipt-items">
      {data.newCharacters?.map(id => <span key={id} className="growth-token growth-unlock" data-new-character={id}><PlushAvatar operator={id} alt="" draggable={false}/><b>{name(id)}</b> {en ? 'Unlocked' : '已解锁'}</span>)}
      {data.squadJustUnlocked && <span className="growth-token growth-unlock" data-squad-unlock={opening ? 'opening' : 'report'}>★ {en ? 'Squad mode unlocked' : '小队模式解锁'}</span>}
      {xp && <span className="growth-token" data-xp-earned={xp.gained}><b>{name(r.characterId)}</b> +{fmtMoney(xp.gained)} XP</span>}
      {upgraded && xp && <span className="growth-token growth-unlock" data-new-level={xp.progress.level}>{en ? 'LEVEL UP' : '角色升级'} <b>Lv.{xp.previousLevel} → {xp.progress.level}</b>{hp > 0 && ' · HP +' + hp}</span>}
      {xp && xp.progress.nextXp > 0 && <span className="growth-token growth-next">{en ? 'Next level' : '距下级'} <b>{fmtMoney(xp.progress.nextXp - xp.progress.currentXp)} XP</b></span>}
      {!!data.newAchievements?.length && <span className="growth-token" data-new-achievements={data.newAchievements.length}>{en ? 'Achievements' : '新成就'} <b>+{data.newAchievements.length}</b></span>}
    </div>
  </section>;
}
