import FeltSelect from './FeltSelect';
import { useRef, useState, type KeyboardEvent } from 'react';
import {
  WEAPONS, WEAPON_MASTERY_RANKS, CHARACTERS, TALENTS, UPGRADE_INFO, UPGRADE_KEYS, UPGRADE_MAX, fmtMoney,
  getCharacter, talentById, talentUnlocked, upgradePrice, upgradeValue,
  type CharacterId, type TalentNode, type UpgradeKey,
} from '../game/data';
import { characterProgress } from '../game/character-xp';
import type { SaveData } from '../game/storage';
import type { TalentPurchase } from '../game/talent-purchases';
import { operatorEN, talentEN, upgradeEN, upgradeValueEN } from '../game/operator-en';
import { translate, useLocale } from '../i18n';
import { weaponIconDataUrl } from '../game/gear-icons';
import LobbyDialog from './LobbyDialog';
import { operatorArt } from './operator-art';
import TalentPatch, { talentPatch } from './TalentPatch';
import './talent-loom.css';

// A signature may share tier 2 with its prerequisite. Derive the actual edges
// from the same data as talentUnlocked rather than drawing a decorative grid.
function parentOf(character: CharacterId, node: TalentNode) {
  if (node.requires) return talentById(character, node.requires);
  return TALENTS[character].find(p => p.branch === node.branch && p.tier === node.tier - 1);
}

function layout(character: CharacterId) {
  const nodes = TALENTS[character];
  const hasCapstone = nodes.some(n => n.requires);
  const columns = hasCapstone ? [27, 47, 67, 87] : [30, 56, 82];
  const rows = [[15, 12, 15, 12], [46, 46, 46, 46], [77, 80, 77, 80]];
  const place = (node: TalentNode) => {
    const column = node.requires ? 3 : node.tier;
    return { column, x:columns[column], y:rows[node.branch][column] };
  };
  const points = nodes.map(node => {
    const prev = parentOf(character, node);
    const { x, y, column } = place(node);
    const start = prev ? place(prev) : { x:9, y:46 };
    const mid = (start.x + x) * 5;
    const path = 'M' + start.x*10 + ' ' + start.y*5 + ' C' + mid + ' ' + start.y*5 +
      ' ' + mid + ' ' + y*5 + ' ' + x*10 + ' ' + y*5;
    return { node, column, x, y, path, prev };
  });
  return { columns, points };
}

function StateStitch({ state }: { state: 'lit' | 'locked' | 'cost' | 'open' }) {
  return <span className="loom-stitch" aria-hidden="true">
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
      {state==='lit' ? <path d="M4 10l4 4 8-9"/> : state==='cost' ? <path d="M5 3l5 6 5-6M5 9h10M5 13h10M10 9v8"/> : state==='locked' ? <>
        <path d="M6 9V7a4 4 0 0 1 8 0v2"/><rect x="4" y="9" width="12" height="8" rx="2" fill="currentColor"/>
      </> : <path d="M4 10h12M10 4v12"/>}
    </svg>
  </span>;
}

export default function Talents({ save, initialCharacter, onAction, onClose }: {
  save: SaveData;
  initialCharacter?: CharacterId;
  onAction: (action: TalentPurchase) => void;
  onClose: () => void;
}) {
  const english = useLocale() === 'en';
  const l = (zh:string, en:string) => english ? en : zh;
  const [character, setCharacter] = useState(initialCharacter ?? save.characterId);
  const [section, setSection] = useState<'personal' | 'shared' | 'mastery'>('personal');
  const shared = section === 'shared';
  const [gun, setGun] = useState('rifle');
  const rank = save.weaponMasteries[gun] ?? 0;
  const next = WEAPON_MASTERY_RANKS[rank+1];
  const [focusId, setFocusId] = useState('');
  const [upgrade, setUpgrade] = useState<UpgradeKey>(UPGRADE_KEYS[0]);
  const board = useRef<HTMLDivElement>(null);
  const owned = save.talents[character] ?? [];
  const rescued = save.unlockedCharacters.includes(character);
  const operator = getCharacter(character);
  const operatorName = english ? operatorEN(operator).name : operator.name;
  const talent = (n: TalentNode) => english ? talentEN(n) : n;
  const sharedInfo = english ? upgradeEN : UPGRADE_INFO;
  const levelValue = english ? upgradeValueEN : upgradeValue;
  const weaponName = translate(WEAPONS[gun].name);
  const xp = characterProgress(save, character);
  const { columns, points } = layout(character);
  const selected = points.find(p => p.node.id === focusId)
    ?? points.find(p => !owned.includes(p.node.id) && talentUnlocked(character, owned, p.node))
    ?? points[0];
  const node = selected.node;
  const active = owned.includes(node.id);
  const level = save.upgrades[upgrade];
  const maxed = level >= UPGRADE_MAX;
  const cost = shared ? upgradePrice(upgrade, level) : node.cost;
  const affordable = save.stash >= cost;
  const ready = talentUnlocked(character, owned, node);
  const price = (n:number) => (english ? '' : '¥') + fmtMoney(n);
  const unlocked = shared ? !maxed : !active && rescued && ready;
  const labels = english ? ['Tier I','Tier II','Tier III','Signature'] : ['一阶','二阶','三阶','专属'];
  const info = shared ? sharedInfo[upgrade] : talent(node);
  const prevName = selected.prev ? talent(selected.prev).name : '';
  const reason = !shared && !rescued ? l('营救该角色并成功撤离后解锁','Rescue and extract to unlock')
    : !shared && !ready ? l('需先点亮：','Requires: ') + prevName
    : !shared && active ? l('已点亮，出战时生效','Active when deployed')
    : shared && maxed ? l('已达到最高等级','Fully upgraded')
    : !affordable ? l('余额不足，还差 ','Short by ') + price(cost-save.stash)
    : shared ? l('所有角色共享','Applies to all operators')
    : selected.prev ? l('前置已满足：','Unlocked by: ') + prevName
    : l('起始节点，无需前置','No prerequisite');
  const cta = shared && maxed ? l('已满级','Max level')
    : !shared && active ? l('已生效','Active')
    : !unlocked ? l('未解锁','Locked') : shared ? l('升级','Upgrade') : l('点亮','Unlock');

  function purchase() {
    if (!unlocked || !affordable) return;
    // The button can become disabled after buying. Keep keyboard focus in
    // the selected branch and leave the resulting state visible.
    board.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({preventScroll:true});
    if (shared) onAction({type:'upgrade', key:upgrade});
    else {
      setFocusId(node.id);
      onAction({type:'talent', character, id:node.id});
    }
  }

  function navigate(e:KeyboardEvent<HTMLButtonElement>, point:typeof selected) {
    const { key } = e;
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) return;
    e.preventDefault();
    e.stopPropagation();
    const branch = point.node.branch + (key==='ArrowUp' ? -1 : key==='ArrowDown' ? 1 : 0);
    const column = point.column + (key==='ArrowLeft' ? -1 : key==='ArrowRight' ? 1 : 0);
    const next = points.find(p => p.column===column && p.node.branch===branch)
      ?? (column===3 ? points.find(p => p.column===2 && p.node.branch===branch) : undefined);
    if (!next) return;
    setFocusId(next.node.id);
    board.current?.querySelector<HTMLButtonElement>('[data-talent-id="'+next.node.id+'"]')?.focus({preventScroll:true});
  }

  return <LobbyDialog title={l('天赋改造','Talent Workshop')} variant="talents" onClose={onClose} accessory={<>
    <div className="loom-tabs" role="group" aria-label={l('天赋分类','Talent category')}>
      <button type="button" aria-pressed={section==='personal'} onClick={()=>setSection('personal')}>{l('角色天赋树','Talent tree')}</button>
      <button type="button" aria-pressed={shared} onClick={()=>setSection('shared')}>{l('通用天赋','Shared')}</button>
      <button type="button" aria-pressed={section==='mastery'} onClick={()=>setSection('mastery')}>{l('枪械专精','Mastery')}</button>
    </div>
    <span className="loom-stash" aria-label={l('可用余额 ','Balance ')+price(save.stash)}>
      <b aria-hidden="true">{l('¥','C')}</b>{fmtMoney(save.stash)}
    </span>
  </>}>
    {section==='mastery' ? <div className="loom-workshop loom-mastery">
      <section className="loom-felt">
        <FeltSelect field="mastery-gun" label={l('选择专精枪械','Select weapon')} value={gun} onChange={setGun}
          choices={Object.values(WEAPONS).map(w=>({value:w.id,label:translate(w.name)}))}/>
        <img src={weaponIconDataUrl(gun)} alt={weaponName}/>
      </section>
      <aside className="loom-side">
        <section className="loom-profile"><b>{weaponName} · {rank}/3</b><p>{l('该枪加成 · 全角色共享','Weapon bonus for all operators')}</p></section>
        <section className="loom-levels">
          {WEAPON_MASTERY_RANKS.slice(1).map((bonus,i)=><p key={i} data-earned={rank>i}>
            <b>{rank>i?'✓ ':''}Lv.{i+1}</b> {l('装填','Reload')} −{Math.round(bonus.reload*100)}% {bonus.spread>0 && <>{l('散布','Spread')} −{Math.round(bonus.spread*100)}%</>}
          </p>)}
        </section>
        <button type="button" className="lobby-button lobby-primary loom-buy" disabled={!next || save.stash<next.price}
          data-mastery-id={gun} onClick={()=>onAction({type:'weaponMastery',id:gun})}>
          {next ? l('升级专精 ','Upgrade ')+price(next.price) : l('已满级','Max level')}
        </button>
      </aside>
    </div> : <div className="loom-workshop" data-shared={shared}>
      <div ref={board} className="loom-felt">
        {!shared ? <section className="loom-tree" aria-label={operatorName+l('的天赋树',' talent tree')}>
          <div className="loom-stages" aria-hidden="true">
            {columns.map((x,i)=><b key={i} style={{left:x+'%'}}>{labels[i]}</b>)}
          </div>
          <div className="loom-canopy">
            <svg className="loom-stems" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
              {points.map(({node:n,path})=><g key={n.id} data-lit={owned.includes(n.id)}
                data-open={rescued && talentUnlocked(character,owned,n)}>
                <path d={path} className="loom-stem-base"/>
                <path d={path} className="loom-stem-yarn"/>
                <path d={path} className="loom-stem-thread"/>
              </g>)}
            </svg>
            <label className="loom-root" htmlFor="loom-character">
              <img alt="" src={operatorArt[character]}/>
              <span>{rescued ? 'Lv.'+xp.level : l('未营救','Locked')}</span>
              <b>{operatorName}</b>
            </label>
            {points.map(point => {
              const {node:n,x,y,prev} = point;
              const { name } = talent(n);
              const lit = owned.includes(n.id);
              const locked = !rescued || !talentUnlocked(character,owned,n);
              const state = lit ? 'lit' : locked ? 'locked' : save.stash<n.cost ? 'cost' : 'open';
              const status = lit ? l('已生效','Active') : !rescued ? l('未营救','Not rescued')
                : locked && prev ? l('需要 ','Requires ')+talent(prev).name : save.stash<n.cost ? l('余额不足','Not enough coins') : price(n.cost);
              return <button type="button" key={n.id} data-talent-id={n.id} className="loom-node"
                style={{left:x+'%',top:y+'%'}} data-state={state} data-route={n.branch} data-tier={point.column}
                aria-pressed={n.id===node.id} aria-controls="loom-inspector" aria-label={name+' · '+labels[point.column]+' · '+status}
                onClick={()=>setFocusId(n.id)} onKeyDown={e=>navigate(e,point)}>
                <span className="loom-disc"><TalentPatch icon={talentPatch(n)}/><StateStitch state={state}/></span>
                <span className="loom-caption">{name}</span>
              </button>;
            })}
          </div>
        </section> : <section className="loom-shared" aria-label={l('通用天赋','Shared talents')}>
          {UPGRADE_KEYS.map(key=>{
            const rank = save.upgrades[key];
            return <button key={key} type="button" data-upgrade-id={key} aria-pressed={upgrade===key}
              aria-controls="loom-inspector" onClick={()=>setUpgrade(key)}>
              <span className="loom-disc"><TalentPatch icon={key}/></span>
              <strong>{sharedInfo[key].name}</strong>
              <span className="loom-ranks" aria-hidden="true">
                {Array.from({length:UPGRADE_MAX},(_,i)=><i key={i} data-filled={i<rank}/>)}
              </span>
              <small>{rank}/{UPGRADE_MAX}</small>
            </button>;
          })}
        </section>}
      </div>
      <aside className="loom-side" id="loom-inspector">
        {!shared ? <section className="loom-profile" aria-label={l('角色经验','Operator XP')}>
          <div className="loom-picker">
            <FeltSelect field="talent-operator" id="loom-character" label={l('养成角色','Operator')}
              value={character} onChange={next=>{setCharacter(next);setFocusId('');}}
              choices={CHARACTERS.map(c=>({value:c.id,label:(english?operatorEN(c).name:c.name)+
                (save.unlockedCharacters.includes(c.id)?'':l(' · 未营救',' · Locked'))}))}/>
            <strong>Lv.{xp.level}</strong>
          </div>
          <div className="loom-xp-line">
            <b>XP</b>
            <span>{xp.nextXp ? fmtMoney(xp.currentXp)+' / '+fmtMoney(xp.nextXp) : l('已满级','Max level')}</span>
          </div>
          <progress max={xp.nextXp||1} value={xp.nextXp ? xp.currentXp : 1} aria-label={l('当前等级经验','Level progress')}/>
          <p>{l('正式撤离积分 1:1 转为该角色经验','Extract score = XP (1:1)')}</p>
          <p>{l('每升 2 级生命上限 +1','+1 HP every 2 levels')} · <strong>HP +{xp.bonusHp}</strong></p>
        </section> : <section className="loom-profile loom-global">
          <h3>{l('全员训练','Team training')}</h3>
          <p>{l('升级一次，所有角色永久受益。','A permanent upgrade for every operator.')}</p>
        </section>}
        <section className="loom-detail" aria-live="polite" aria-atomic="true">
          <div className="loom-title">
            <h3>{info.name}</h3>
            <span>{shared ? level+'/'+UPGRADE_MAX : labels[selected.column]}</span>
          </div>
          <p>{info.desc}</p>
          {shared && <strong>{levelValue(upgrade,level)}{!maxed&&' → '+levelValue(upgrade,level+1)}</strong>}
          <p className="loom-reason" id="loom-reason">{reason}</p>
        </section>
        <button type="button" className="lobby-button lobby-primary loom-buy" aria-describedby="loom-reason"
          onClick={purchase} disabled={!unlocked||!affordable}>
          {cta}{(shared?!maxed:!active)&&<span>{price(cost)}</span>}
        </button>
      </aside>
    </div>}
  </LobbyDialog>;
}
