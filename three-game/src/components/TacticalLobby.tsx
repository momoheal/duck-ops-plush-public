import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { CHARACTERS, characterArmor, characterMoveSpeed, fmtMoney, type CharacterDef, type CharacterId, type CharacterUpgrades, type TalentMap } from '../game/data';
import { operatorEN } from '../game/operator-en';
import { useLocale } from '../i18n';
import { motionReduced } from '../utils/motion';
import ThermalKnob from './ThermalKnob';
import FlipCard from './FlipCard';
import OperatorTalentDossier from './OperatorTalentDossier';
import GrowthProgress from './GrowthProgress';
import type { CharacterXp } from '../game/character-xp';

import { PlushAvatar } from './plush-avatars';

const operatorBackground: Record<CharacterId, string> = {
  pilot:'空邮队最年轻的飞行员。运输机迫降后，小翼抱着最后一袋信跑到东灯塔，被黑帆船长抓住了。',
  duck: '小黄在撤离小队负责前线支援，习惯边移动边找下一处掩体。',
  tank: '铁头常走在队伍最前面，用重甲撑住交火，让队友转移。',
  scout: '快羽先一步探路，标记远处威胁，再从侧翼支援。',
  hamster: '栗栗负责补给，总能从别人匆忙略过的箱柜里找到物资。',
  rabbit: '跳跳熟悉狭窄巷道，擅长靠闪身拉近距离再出手。',
  gull: '浪条擅长远程掩护撤离，也总能从空箱夹层和旧背包里翻出好东西。',
  chick: '叽叽是小队的突击手，靠火力和体力争取推进时间。',
};

function vibrate(ms: number) {
  if (!navigator.userActivation || navigator.userActivation.hasBeenActive) navigator.vibrate?.(ms);
}

export function tacticalClick(event: MouseEvent<HTMLElement>) {
  const target = (event.target as Element).closest<HTMLButtonElement>('button');
  if (!target || target.disabled || target.matches('[data-operator], [data-deploy]')) return;
  vibrate(8);
  if (motionReduced()) return;
  const bounds = target.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'fx-ripple';
  ripple.style.left = `${event.detail ? event.clientX - bounds.left : bounds.width / 2}px`;
  ripple.style.top = `${event.detail ? event.clientY - bounds.top : bounds.height / 2}px`;
  target.querySelector('.fx-ripple')?.remove();
  target.append(ripple);
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  if (typeof target.animate === 'function') {
    target.animate([{ scale: '.97' }, { scale: '1' }], { duration: 180, easing: 'ease-out' });
  }
}

export function OperatorCarousel({ character, unlocked, talents, upgrades, xpValues, balance, onSelect, onTalents }: {
  character: CharacterDef; unlocked: readonly CharacterId[];
  talents: TalentMap; upgrades: CharacterUpgrades; xpValues: CharacterXp; balance: number;
  onSelect: (id: CharacterId) => void; onTalents: (id: CharacterId) => void;
}) {
  const en = useLocale() === 'en';
  const [preview, setPreview] = useState(character.id);
  const index = CHARACTERS.findIndex(candidate => candidate.id === preview);
  const viewed = CHARACTERS[index];
  const profile = en ? operatorEN(viewed) : {
    name: viewed.name, role: viewed.role, bio: operatorBackground[viewed.id],
    specialty: viewed.specialty.description, trait: viewed.trait.description,
  };
  const lockedLabel = en ? 'Locked' : '未营救';
  const canSelect = (id: CharacterId) => id === 'duck' || unlocked.includes(id);
  const locked = !canSelect(viewed.id);
  const hint = !locked ? (en ? 'Armor shown with Lv. 2 gear' : '护甲按二级甲计算')
    : viewed.id === 'pilot' ? (en ? 'Sunset Isles: rescue Wing at the East Lighthouse and extract.' : '晚霞群岛 · 东灯塔营救后撤离')
    : viewed.id === 'rabbit' ? (en ? 'Golden Oasis: rescue Hopper and extract together.' : '金砂绿洲 · 救出跳跳后一起撤离')
    : en ? 'Rescue and extract to unlock' : '营救并成功撤离后可选';
  const speed = Math.round(characterMoveSpeed(viewed) / CHARACTERS[0].speed * 100);
  const armor = characterArmor(viewed, 60);
  const track = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const keyboardCycle = useRef(false);

  useLayoutEffect(() => {
    if (!keyboardCycle.current) return;
    keyboardCycle.current = false;
    track.current?.querySelector<HTMLButtonElement>('[data-position="0"]')?.focus({ preventScroll: true });
  }, [preview]);

  function select(next: CharacterDef) {
    if (next.id === preview) return;
    setPreview(next.id);
    vibrate(18);
    if (!motionReduced()) {
      track.current?.animate(
        [{ translate: '0' }, { translate: '-4px 0' }, { translate: '3px 0' }, { translate: '0' }],
        { duration: 240, easing: 'ease-out' },
      );
    }
    if (canSelect(next.id)) onSelect(next.id);
  }

  function cycle(direction: number) {
    select(CHARACTERS[(index + direction + CHARACTERS.length) % CHARACTERS.length]);
  }

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === 'touch' || motionReduced()) return;
    const card = event.currentTarget;
    if (card.dataset.position !== '0') return;
    const bounds = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
    card.style.setProperty('--tilt-x', `${(0.5 - y) * 10}deg`);
    card.style.setProperty('--tilt-y', `${(x - 0.5) * 14}deg`);
  }

  function clearTilt(card: HTMLButtonElement) {
    for (const prop of ['--mx', '--my', '--tilt-x', '--tilt-y']) card.style.removeProperty(prop);
  }

  return (
    <div className="operator-layout">
      <div className="carousel-shell stagger-in" role="group" aria-label={en ? 'Select operator' : '选择角色'}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          keyboardCycle.current = true;
          cycle(event.key === 'ArrowLeft' ? -1 : 1);
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          pointer.current = { x: event.clientX, y: event.clientY };
          swiped.current = false;
        }}
        onPointerCancel={() => { pointer.current = null; }}
        onPointerUp={(event) => {
          const start = pointer.current;
          pointer.current = null;
          if (!start || Math.abs(event.clientX - start.x) < Math.max(34, Math.abs(event.clientY - start.y))) return;
          swiped.current = true;
          cycle(event.clientX < start.x ? 1 : -1);
        }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail) { event.stopPropagation(); swiped.current = false; }
        }}>
        <div ref={track} className="carousel-track">
          {CHARACTERS.map((candidate, i) => {
            const count = CHARACTERS.length;
            const position = (i - index + count + 2) % count - 2;
            if (position > 2) return null;
            const unavailable = !canSelect(candidate.id);
            const active = candidate.id === character.id;
            return (
              <button type="button" className="tactical-char" key={candidate.id} data-operator
                data-position={position} data-character={candidate.id} data-locked={unavailable} aria-pressed={active} onClick={() => select(candidate)}
                onPointerMove={tilt} onPointerLeave={(event) => clearTilt(event.currentTarget)}>
                <PlushAvatar operator={candidate.id} alt="" draggable={false} />
                <span className="char-holo-glare" aria-hidden="true" />
                {unavailable && <span className="operator-lock"><span aria-hidden="true">🔒</span>{lockedLabel}</span>}
                <span className="tactical-char-copy"><strong>{en ? operatorEN(candidate).name : candidate.name}</strong></span>
              </button>
            );
          })}
        </div>
      </div>
      <FlipCard key={viewed.id} className="operator-dossier stagger-in" mode="fade" frontLabel={en ? 'Overview' : '返回概览'} backLabel={en ? 'Bio & Talents' : '背景与天赋'}
        front={<>
          <header className="operator-dossier-heading"><h3>{profile.name}</h3><span>{locked ? lockedLabel : profile.role}</span></header>
          <GrowthProgress id={viewed.id} values={xpValues} owned={talents[viewed.id] ?? []} balance={balance} locked={locked} compact onEdit={() => onTalents(viewed.id)} />
          <dl className="operator-dossier-grid">
            <div><dt>{en ? 'Speed' : '移速'}</dt><dd>{speed}%</dd></div>
            <div><dt>{en ? 'Armor' : '护甲'}</dt><dd>{armor}</dd></div>
            <div><dt>{en ? 'Specialty' : '武器专精'}</dt><dd>{profile.specialty}</dd></div>
            <div><dt>{viewed.id === 'pilot' ? (en ? 'Driver perk' : '驾驶专精') : (en ? 'Trait' : '人物特性')}</dt><dd>{profile.trait}</dd></div>
          </dl>
          <small>{hint}</small>
        </>}
        back={<>
          <header className="operator-dossier-heading"><h3>{profile.name}</h3></header>
          <OperatorTalentDossier key={viewed.id} character={viewed.id} owned={talents[viewed.id] ?? []}
            upgrades={upgrades} locked={locked} bio={profile.bio} onEdit={() => onTalents(viewed.id)} />
        </>} />
    </div>
  );
}

export function BudgetCrown({ amount, max, balance, onChange, onDetent }: {
  amount: number; max: number; balance: number; onChange: (amount: number) => void; onDetent?: () => void;
}) {
  const en = useLocale() === 'en';
  const [displayed, setDisplayed] = useState(amount);
  const number = useRef(amount);
  const detent = useRef<number | null>(null);

  useEffect(() => {
    if (motionReduced()) { number.current = amount; setDisplayed(amount); return; }
    const start = performance.now(), from = number.current;
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - start) / 155);
      number.current = Math.round(from + (amount - from) * (1 - (1 - t) ** 3));
      setDisplayed(number.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  function update(value: number) {
    const band = Math.floor(value / 10000);
    if (detent.current !== null && band !== detent.current) vibrate(6);
    detent.current = band;
    onChange(value);
  }

  return (
    <div className="kit-budget">
      <ThermalKnob amount={amount} max={max} onChange={update} onDetent={onDetent} />
      <div className="budget-readout">
        <div className="budget-heading">
          <label htmlFor="raid-budget">{en ? 'Raid budget' : '出击预算'}</label>
          <output htmlFor="raid-budget" aria-live="off">{(en ? 'Coins ' : '¥') + fmtMoney(displayed)}</output>
        </div>
        <div className="budget-heat" data-hot={max > 0 && amount / max >= .75}
          style={{ '--budget-fill': `${max ? amount / max * 100 : 0}%` } as CSSProperties}>
          <div className="budget-heat-track" aria-hidden="true">
            <span className="budget-heat-fill" />
            <span className="budget-heat-sparks"><i /><i /><i /></span>
          </div>
          <input id="raid-budget" type="range" min={0} max={max} step={500} disabled={!max}
            value={amount} onChange={(event) => update(Number(event.currentTarget.value))} />
        </div>
        <div className="budget-notes">
          <span>{(en ? 'Balance: ' : '可用余额 ¥') + fmtMoney(balance)}</span>
          <span>{(en ? 'Limit: ' : '预算上限 ¥') + fmtMoney(max)}</span>
        </div>
      </div>
    </div>
  );
}
