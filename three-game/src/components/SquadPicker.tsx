import { useState } from 'react';
import { CHARACTERS, getCharacter, type CharacterId } from '../game/data';
import { operatorEN } from '../game/operator-en';
import { RAID_MAPS, type RaidMapId } from '../game/map';
import type { SaveData } from '../game/storage';
import { squadEligible, squadRescueCount, squadRoster, squadUnlocked, SUPPORT, SQUAD_LIMIT, SQUAD_RESCUE_TOTAL } from '../game/squad';
import { translate, useLocale } from '../i18n';
import LobbyDialog from './LobbyDialog';
import { PlushAvatar } from './plush-avatars';
import './squad.css';

const zones = RAID_MAPS.filter(m => squadEligible(m.id));

export default function SquadPicker({ save, mapId, onConfirm }: {
  save: SaveData; mapId?: RaidMapId; onConfirm: (ids: CharacterId[]) => void;
}) {
  const en = useLocale() === 'en';
  const leader = save.characterId;
  const saved = squadRoster(save.squadIds, leader, save.unlockedCharacters);
  const [draft, setDraft] = useState<CharacterId[]>();
  const unlocked = squadUnlocked(save.unlockedCharacters);
  const available = !mapId || squadEligible(mapId);
  const full = draft?.length === SQUAD_LIMIT;
  const close = () => setDraft(undefined);
  const title = !available ? (en ? 'Solo only' : '仅限单人')
    : mapId && !saved.length ? (en ? 'Solo' : '单人出击') : (en ? 'Squad' : '小队模式');
  const name = (id: CharacterId) => {
    const hero = getCharacter(id);
    return en ? operatorEN(hero).name : hero.name;
  };
  if (!unlocked) {
    const rescueCount = squadRescueCount(save.unlockedCharacters);
    const need = en ? 'Rescue and extract every companion to unlock squads' : '所有伙伴均需营救并安全撤离，才能解锁小队模式';
    return <button type="button" className="squad-trigger" data-squad-locked data-allowed={false} disabled
      title={need} aria-label={need + ` · ${rescueCount}/${SQUAD_RESCUE_TOTAL}`}>
      <strong>{en ? 'Squad locked' : '小队未解锁'} · {rescueCount}/{SQUAD_RESCUE_TOTAL}</strong>
    </button>;
  }
  return <>
    <button type="button" className="squad-trigger" aria-haspopup="dialog" data-allowed={available}
      aria-label={title + (saved.length ? ' · ' + saved.map(name).join(' / ') : '')} onClick={() => setDraft(saved)}>
      <strong>{title}</strong>
      {available && [0,1].map(i => saved[i]
        ? <PlushAvatar key={i} alt={name(saved[i])} operator={saved[i]} />
        : <span key={i} aria-hidden="true">+</span>)}
      {!available && !!saved.length && <small>{en ? 'Standby' : '战友待命'}</small>}
    </button>
    {unlocked && draft && <LobbyDialog title={en ? 'Field squad' : '小队编成'} onClose={close}
      accessory={<strong className="squad-count" aria-live="polite">{draft.length} / {SQUAD_LIMIT}</strong>}>
      <div className="squad-roster">
        <p className="squad-zones">{!available && <b>{en ? 'This zone is solo. ' : '本图仅限单人。'}</b>}
          {en ? 'Multi-boss zones: ' : '多首领战区：'}
          {zones.map(m => translate(m.name)).join(' · ')}
        </p>
        <div className="squad-cards">
          {CHARACTERS.map(({id}) => {
            const captain = id === leader;
            const locked = id !== 'duck' && !save.unlockedCharacters.includes(id);
            const selected = draft.indexOf(id);
            const { link, guard } = SUPPORT[id];
            const state = captain ? (en ? 'Leader' : '队长') : locked ? (en ? 'Locked' : '待营救') :
              selected !== -1 ? '✓ ' + (selected+1) : '+';
            return <button type="button" key={id} data-mate={id} data-leader={captain}
              disabled={locked || captain || (full && selected === -1)} aria-pressed={selected !== -1}
              onClick={() => setDraft(selected === -1 ? [...draft, id] : draft.filter(c => c !== id))}>
              <PlushAvatar operator={id} alt="" draggable={false} />
              <strong>{name(id)}</strong>
              <small>{state}</small>
              <span>{!captain && !locked ? (en ? 'Link +' + link + '% · Cover ' + guard + '%' : '联击 +' + link + '% · 分担 ' + guard + '%') : null}</span>
            </button>;
          })}
        </div>
        <p className="squad-note">{en
          ? 'Nearby teammates boost direct hits and share damage until they withdraw. Only the leader earns XP.'
          : 'AI 战友近身随行，联击增强你的直接命中，分担伤害直至退场。仅队长获得经验。'}</p>
        <div className="squad-buttons">
          <button type="button" className="lobby-button" disabled={!draft.length} onClick={() => setDraft([])}>
            {en ? 'Clear' : '清空战友'}
          </button>
          <button type="button" className="lobby-button lobby-primary" data-confirm-squad
            onClick={() => { if (unlocked) onConfirm(draft); close(); }}>
            {draft.length ? (en ? 'Save squad' : '确认编队') : (en ? 'Play solo' : '确认单人')}
          </button>
        </div>
      </div>
    </LobbyDialog>}
  </>;
}
