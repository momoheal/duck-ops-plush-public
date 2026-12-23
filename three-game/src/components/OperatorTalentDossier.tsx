import { useState } from 'react';
import { TALENTS, UPGRADE_KEYS, UPGRADE_INFO, characterTraitValue, getCharacter, talentEffects, upgradeValue,
  type CharacterId, type CharacterUpgrades, type TalentStat, type UpgradeKey } from '../game/data';
import { talentEN, upgradeEN, upgradeValueEN } from '../game/operator-en';
import { useLocale } from '../i18n';
import './operator-talent-dossier.css';

const METRICS = [
  ['moveSpeed', '移速', 'Move speed', '%', '+'],
  ['damage', '武器伤害', 'Weapon dmg', '%', '+'],
  ['armor', '护甲', 'Armor', '', '+'],
  ['hp', '生命上限', 'Max HP', '', '+'],
  ['reload', '换弹时间', 'Reload time', '%', '−'],
  ['lootSpeed', '搜索速度', 'Search speed', '%', '+'],
  ['rollCd', '翻滚冷却', 'Roll cooldown', '%', '−'],
  ['capacity', '背包格数', 'Bag slots', '', '+'],
  ['vehicleTurn', '载具转向', 'Steering', '%', '+'],
  ['vehicleAcceleration', '加速响应', 'Throttle', '%', '+'],
] as const satisfies ReadonlyArray<readonly [TalentStat, string, string, string, string]>;

function sharedBonus(key: UpgradeKey, level: number, en: boolean) {
  const value = upgradeValue(key, level);
  const delta = Number.parseFloat(value) - Number.parseFloat(upgradeValue(key, 0));
  if (key === 'capacity') return '+' + delta + (en ? ' slots' : ' 格');
  if (key === 'rollCd') return '−' + (-delta).toFixed(2) + (en ? 's' : ' 秒');
  if (key === 'speed') return '+' + delta + '%';
  return en ? upgradeValueEN(key, level) : value;
}

export default function OperatorTalentDossier({ character, owned, upgrades, locked, bio, onEdit }: {
  character: CharacterId; owned: readonly string[]; upgrades: CharacterUpgrades;
  locked: boolean; bio: string; onEdit: () => void;
}) {
  const en = useLocale() === 'en';
  const [view, setView] = useState<'personal' | 'shared' | 'bio'>('personal');
  const active = locked ? [] : TALENTS[character].filter((node) => owned.includes(node.id));
  const signatures = active.filter((node) => node.requires);
  const effects = talentEffects(character, locked ? [] : owned);
  const shared = UPGRADE_KEYS.filter((key) => upgrades[key] > 0);
  const pilot = character === 'pilot' && !locked && (effects.vehicleTurn > 0 || effects.vehicleAcceleration > 0);
  const turnPercent = Math.round(100 * (characterTraitValue(getCharacter(character), 'vehicleTurn') + effects.vehicleTurn));
  return <section className="ot-dossier" aria-label={en ? 'Applied talents' : '已生效天赋'}>
    <header className="ot-bar">
      <nav aria-label={en ? 'Bonus type' : '加成类型'}>
        <button type="button" aria-pressed={view === 'personal'} onClick={() => setView('personal')} data-talent-view="personal">
          {en ? 'Personal' : '个人'} <b>{active.length}</b>
        </button>
        <button type="button" aria-pressed={view === 'shared'} onClick={() => setView('shared')} data-talent-view="shared">
          {en ? 'Shared' : '通用'} <b>{shared.length}</b>
        </button>
        <button type="button" aria-pressed={view === 'bio'} onClick={() => setView('bio')} data-talent-view="bio"
          aria-label={en ? 'Background' : '角色背景'}>{en ? 'Bio' : '背景'}</button>
      </nav>
      <button type="button" className="lobby-button ot-edit" aria-haspopup="dialog" onClick={onEdit} data-open-talent-tree>
        {locked ? (en ? 'View tree' : '查看天赋') : (en ? 'Edit tree' : '调整天赋')}
      </button>
    </header>
    <section className="ot-content" aria-live="polite" aria-label={view === 'bio' ? (en ? 'Background' : '角色背景')
      : view === 'shared' ? (en ? 'Shared bonuses' : '通用加成') : (en ? 'Personal bonuses' : '个人加成')}>
      {view === 'bio' ? <p className="operator-background">{bio}</p> : view === 'shared' ? shared.length ? <dl className="ot-metrics">
        {shared.map((key) => <div key={key} data-shared-bonus={key}>
          <dt>{(en ? upgradeEN : UPGRADE_INFO)[key].name}</dt>
          <dd>{sharedBonus(key, upgrades[key], en)}</dd>
        </div>)}
      </dl> : <p>{en ? 'No shared upgrades active yet.' : '还没有生效的通用强化。'}</p>
      : <>{active.length ? <dl className="ot-metrics">
        {METRICS.map(([id, zh, english, unit, sign]) => effects[id] > 0 && <div key={id} data-talent-bonus={id}>
          <dt>{en ? english : zh}</dt>
          <dd>{sign}{unit ? Math.round(100 * effects[id]) : effects[id]}{unit}</dd>
        </div>)}
      </dl> : <p>{locked ? (en ? 'Rescue and extract to activate talents.' : '营救并撤离后才可启用天赋。')
        : (en ? 'No personal talent bonuses yet.' : '还没有生效的个人天赋。')}</p>}
        {pilot && <p className="ot-vehicle-note">{en
          ? `Civilian cars & mail plane · Steering +${turnPercent}% with perk.`
          : `仅限民用汽车与邮机 · 含被动共 +${turnPercent}% 转向。`}</p>}
        {!!signatures.length && <ul className="ot-signatures">
          {signatures.map((node) => {
            const { name, desc } = en ? talentEN(node) : node;
            return <li key={node.id} data-talent-signature={node.id}><details>
              <summary onClick={(event) => event.stopPropagation()}>{name}</summary><p>{desc}</p>
            </details></li>;
          })}
        </ul>}
      </>}
    </section>
  </section>;
}
