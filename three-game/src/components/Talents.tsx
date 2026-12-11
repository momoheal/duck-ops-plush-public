import { useState } from 'react';
import {
  CHARACTERS, TALENTS, TALENT_ROUTES, UPGRADE_INFO, UPGRADE_KEYS, UPGRADE_MAX, WEAPONS, WEAPON_MASTERY_RANKS, fmtMoney, getCharacter,
  talentById, talentUnlocked, upgradePrice, upgradeValue, weaponCategory,
  type TalentGlyph, type UpgradeKey, type WeaponDef,
} from '../game/data';
import { weaponIconDataUrl } from '../game/gear-icons';
import type { SaveData } from '../game/storage';
import type { TalentPurchase } from '../game/talent-purchases';
import LobbyDialog from './LobbyDialog';
import { operatorArt } from './operator-art';
import TalentIcon from './TalentIcon';
import SelectionReel from './SelectionReel';

const sharedGlyphs: Record<UpgradeKey, TalentGlyph> = {
  capacity: 'pack', rollCd: 'paw', speed: 'wing', breakRush: 'shield', insurance: 'seed', fieldAid: 'cross',
};

const weaponGroups = new Map<string, WeaponDef[]>();
for (const gun of Object.values(WEAPONS)) {
  const category = weaponCategory(gun.id);
  const group = weaponGroups.get(category);
  if (group) group.push(gun);
  else weaponGroups.set(category, [gun]);
}

function WeaponMastery({ save, onAction }: { save: SaveData; onAction: (action: TalentPurchase) => void }) {
  const [id, setId] = useState('rifle');
  const gun = WEAPONS[id];
  const rank = save.weaponMasteries[id] ?? 0;
  const next = WEAPON_MASTERY_RANKS[rank + 1];

  return (
    <section className="talent-mastery" aria-labelledby="weapon-mastery">
      <header>
        <h3 id="weapon-mastery">枪械专精</h3>
        <select aria-label="选择专精枪械" value={id} onChange={event => setId(event.currentTarget.value)}>
          {[...weaponGroups].map(([category, guns]) => (
            <optgroup label={category} key={category}>
              {guns.map(gun => <option key={gun.id} value={gun.id}>{gun.name}</option>)}
            </optgroup>
          ))}
        </select>
      </header>
      <div className="mastery-weapon">
        <img src={weaponIconDataUrl(id)} alt="" draggable={false} />
        <div>
          <strong>{gun.name}</strong>
          <small>该枪加成 · 全角色</small>
        </div>
      </div>
      <ol className="mastery-ranks">
        {WEAPON_MASTERY_RANKS.slice(1).map((stage, i) => (
          <li key={i} data-earned={rank > i}>
            <strong>{['熟练', '老练', '精通'][i]}</strong>
            <span>装填 −{Math.round(stage.reload * 100)}%</span>
            {stage.spread > 0 && <span>散布 −{Math.round(stage.spread * 100)}%</span>}
          </li>
        ))}
      </ol>
      <button type="button" className="lobby-button mastery-buy" disabled={!next || save.stash < next.price}
        data-mastery-id={id} onClick={() => onAction({ type: 'weaponMastery', id })}>
        {next ? <>升级专精 <b>¥{fmtMoney(next.price)}</b></> : '已满级'}
      </button>
    </section>
  );
}

export default function Talents({ save, onAction, onClose }: {
  save: SaveData;
  onAction: (action: TalentPurchase) => void;
  onClose: () => void;
}) {
  const [character, setCharacter] = useState(save.characterId);
  const [tab, setTab] = useState<'shared' | 'personal'>('personal');
  const operator = getCharacter(character);
  const owned = save.talents[character] ?? [];
  const canTrain = save.unlockedCharacters.includes(character);


  return (
    <LobbyDialog title="天赋改造" variant="talents" onClose={onClose}
      accessory={<span className="talents-stash">¥{fmtMoney(save.stash)}</span>}
      toolbar={<>
        <div className="plan-f-talent-crew">
          <SelectionReel label="养成角色" activeIndex={CHARACTERS.indexOf(operator)}
            onPick={index => setCharacter(CHARACTERS[index].id)}
            items={CHARACTERS.map(candidate => ({
              id: candidate.id,
              content: <>
                <img src={operatorArt[candidate.id]} alt="" draggable={false} />
                <span>{candidate.name}</span>
                {!save.unlockedCharacters.includes(candidate.id) && <small>未营救</small>}
              </>,
            }))} />
          <div className="plan-f-talent-spec">
            <strong>{operator.name} <small>{operator.role}{!canTrain && ' · 未营救'}</small></strong>
            <span>{operator.specialty.description}</span>
            <span>{operator.trait.description}</span>
          </div>
        </div>
        <nav className="plan-f-talent-tabs" aria-label="天赋分区">
          <button type="button" className="armory-filter" aria-pressed={tab === 'shared'} onClick={() => setTab('shared')}>通用天赋</button>
          <button type="button" className="armory-filter" aria-pressed={tab === 'personal'} onClick={() => setTab('personal')}>个人天赋</button>
        </nav>
      </>}>
      <div className="talent-workbench plan-f-talents" data-tab={tab}>
        <section className="plan-f-talent-shared" aria-labelledby="shared-talents">
          <h3 id="shared-talents">通用天赋</h3>
          <div className="talent-shared">
            {UPGRADE_KEYS.map(key => {
              const { name, desc } = UPGRADE_INFO[key];
              const level = save.upgrades[key];
              const maxed = level >= UPGRADE_MAX;
              const price = upgradePrice(key, level);
              return (
                <button key={key} className="talent-choice" type="button" data-upgrade-id={key}
                  disabled={maxed || save.stash < price} onClick={() => onAction({ type: 'upgrade', key })}>
                  <TalentIcon glyph={sharedGlyphs[key]} />
                  <strong>{name}
                    <span className="plan-f-talent-levels" aria-hidden="true">
                      {Array.from({ length: UPGRADE_MAX }, (_, i) => <i key={i} data-filled={i < level} />)}
                    </span>
                    <small>{level}/{UPGRADE_MAX}</small>
                  </strong>
                  <span>{desc}</span>
                  <small className="talent-terms">{upgradeValue(key, level)}{!maxed && <> → {upgradeValue(key, level + 1)}</>}
                    <b>{maxed ? '已满级' : '¥' + fmtMoney(price)}</b>
                  </small>
                </button>
              );
            })}
          </div>
          <WeaponMastery save={save} onAction={onAction} />
        </section>
        <section className="plan-f-talent-personal" aria-labelledby="personal-talents">
          <h3 id="personal-talents">个人天赋</h3>
          <div className="plan-f-branches">
            {TALENT_ROUTES[character].map((route, branch) => {
              const nodes = TALENTS[character].filter(node => node.branch === branch);
              return (
                <section className="talent-personal" key={route} aria-label={route}>
                  <h4>{route}</h4>
                  {nodes.map((node, index) => {
                    const active = owned.includes(node.id);
                    const ready = talentUnlocked(character, owned, node);
                    const previous = node.requires ? talentById(character, node.requires) : nodes[index - 1];
                    return (
                      <button key={node.id} type="button" className="talent-choice" data-talent-id={node.id} aria-pressed={active}
                        disabled={active || !canTrain || !ready || save.stash < node.cost}
                        onClick={() => onAction({ type: 'talent', character, id: node.id })}>
                        <TalentIcon glyph={node.icon} signature={!!node.requires} />
                        <strong>{node.name}{node.requires && <small>专属</small>}</strong>
                        <span>{node.desc}</span>
                        <small className="talent-terms">
                          {active ? '已生效' : !canTrain ? '未营救' : !ready ? '前置 · ' + previous?.name : '¥' + fmtMoney(node.cost)}
                        </small>
                      </button>
                    );
                  })}
                </section>
              );
            })}
          </div>
        </section>
      </div>
    </LobbyDialog>
  );
}
