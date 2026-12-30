import FeltSelect from './FeltSelect';
import type { PauseStats } from './GameView';
import { frameLimit, setFrameLimit } from '../game/frameBudget';
import { rescuedIds } from '../game/rescue';
import Talents from './Talents';
import { ENEMIES, type EnemyType } from '../game/data';
import Portrait from './Portrait';
import { PlushAvatar } from './plush-avatars';
import { version } from '../../package.json';
import { supplyIcon } from '../game/supply-icons';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../utils/cn';
import { findLoadout, RARITY_COLORS, RARITY_NAMES, fmtMoney, fmtTime, getCharacter, type CharacterId, type Loadout } from '../game/data';
import { getRaidMap, type RaidMapId } from '../game/map';
import { availableGear, consumableCount, gearDef, WAREHOUSE_KIT, type GearItem } from '../game/warehouse';
import type { XpReceipt } from '../game/character-xp';
import type { ScoreEntry, SaveData } from '../game/storage';
import type { RaidResult } from '../game/game';
import type { AchievementId } from '../game/achievements';
import type { Sfx } from '../game/audio';
import Armory, { type WarehouseAction } from './Armory';
import WeaponMuseum, { type MuseumVisit } from './WeaponMuseum';
import SquadPicker from './SquadPicker';
import LevelPicker from './LevelPicker';
import { CampaignOverlay } from './StoryOverlay';
import { CAMPAIGN_MAPS, OPENING_BEATS, type StoryBeat } from '../game/origin-progress';
import { RaidGrade } from './RaidGrade';
import type { RaidDifficulty } from '../game/raid-difficulty';
import VictoryReport from './VictoryReport';
import CampaignResult, { type CampaignResultProps } from './CampaignResult';
import PlushEquipmentRoom from './PlushEquipmentRoom';
import LoadoutSupplyCard, { freshSupplyDraft } from './LoadoutSupplyCard';
import settingsGear from '../assets/settings-gear-plush.webp';
import LobbyDialog from './LobbyDialog';
import DailyCheckin, { DailyCheckinEntry } from './DailyCheckin';
import PageControls from './PageControls';
import { AchievementPanel, NewAchievements } from './Achievements';
import GearIcon from './GearIcon';
import WeaponTuning from './WeaponTuning';
import { OperatorCarousel, tacticalClick } from './TacticalLobby';
import { translate, useLocale } from '../i18n';
import { operatorEN } from '../game/operator-en';
import { DebugOptions, LanguagePicker } from './SettingsTools';
import privacyPolicy from '../../../docs/release/taptap-privacy/index.html?raw';

const gamePrivacyPolicy = privacyPolicy
  .replace(/鸭鸭鸭行动\s*3D/g, '鸭鸭快撤！')
  .replace('</style>', `
    @media (min-width: 760px) {
      main { max-width: none; columns: 2; column-gap: 1.25rem; padding: .65rem 1.1rem; }
      header { column-span: all; display: flex; flex-wrap: wrap; gap: .2rem 1rem; padding-bottom: .5rem; }
      h1 { width: 100%; margin: 0; font-size: 1.6rem; }
      main :is(p, h2) { margin: .2rem 0; line-height: 1.36; }
      section { break-inside: avoid; padding-top: .15rem; }
    }
    </style>`);

function PrivacyPolicyReader() {
  const [page, setPage] = useState(0);
  const [pages] = useState(() => {
    const policy = new DOMParser().parseFromString(gamePrivacyPolicy, 'text/html');
    const sections = Array.from(policy.querySelectorAll('main > section'));
    if (sections.length < 3) return [gamePrivacyPolicy];
    const otherPage = policy.cloneNode(true) as Document;
    for (const section of sections.slice(2)) section.remove();
    Array.from(otherPage.querySelectorAll('main > section')).slice(0, 2).forEach((section) => section.remove());
    return [policy, otherPage].map((doc) => '<!doctype html>' + doc.documentElement.outerHTML);
  });
  return (
    <>
      <iframe title="隐私政策" srcDoc={pages[page]} sandbox="allow-top-navigation-to-custom-protocols"
        className="block h-[min(69dvh,540px)] w-full border-0 bg-[#fafaf7]" />
      <PageControls page={page} pages={pages.length} onPage={setPage} />
    </>
  );
}

const OUTCOME: Record<string, { label: string; cls: string }> = {
  extract: { label: '撤离', cls: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30' },
  dead: { label: '阵亡', cls: 'bg-red-500/15 text-red-300 ring-red-400/30' },
  mia: { label: '失踪', cls: 'bg-zinc-400/15 text-zinc-300 ring-zinc-400/30' },
};

const DEBUG_PASSWORD = 'DUCKOPS';

function useCountUp(target: number, dur = 1.2, delay = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / (dur * 1000)));
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round(target * e));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, dur, delay]);
  return v;
}

function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="pl-key">{children}</kbd>;
}

function LobbyGlyph({ kind }: { kind: 'bag' | 'sound' | 'muted' }) {
  const paths = {
    bag: 'M9 6V4h6v2 M7 6h10l2 5v9H5v-9z M8 13h8v4H8z',
    sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
    muted: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  };
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d={paths[kind]} /></svg>;
}

function MuteButton({ muted, onMute }: { muted: boolean; onMute: () => void }) {
  const english = useLocale() === 'en';
  const label = english ? 'Mute sound' : '静音';
  const state = english ? muted ? 'Sound off' : 'Sound on' : muted ? '已静音' : '声音开';
  return (
    <button type="button" onClick={onMute} className="lobby-button shrink-0 whitespace-nowrap" aria-label={label} aria-pressed={muted}>
      <span aria-hidden="true"><LobbyGlyph kind={muted ? 'muted' : 'sound'} /></span><span>{state}</span>
    </button>
  );
}

export function ScoreTable({ scores, highlight = -1, compact = false }: { scores: ScoreEntry[]; highlight?: number; compact?: boolean }) {
  const en = useLocale() === 'en';
  if (!scores.length) return <div className="pl-empty">{en ? 'No records yet' : '还没有记录'}<br />{en ? 'Extract once to set your first score.' : '完成一次撤离就能登上排行榜！'}</div>;
  const list = compact ? scores.slice(0, 5) : scores;
  return (
    <ol className="pl-list">
      {list.map((s, i) => (
        <li key={`${s.date}-${i}`} data-highlight={i === highlight || undefined} className={i === highlight ? 'anim-glow' : undefined}>
          <span className="pl-rank">{i + 1}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-num text-[19px] font-bold leading-tight">{fmtMoney(s.score)}</span>
              {(s.mapId || s.characterId) && <span className="block text-xs font-bold opacity-75">
                {s.mapId && getRaidMap(s.mapId).name}{s.mapId && s.characterId && ' · '}{s.characterId && getCharacter(s.characterId).name}
              </span>}
            <span className="block truncate text-[11px] opacity-70">
              {s.best ? <span style={{ color: RARITY_COLORS[s.bestR ?? 0] }}>{s.bestIcon?.startsWith('gear:') ? <GearIcon id={s.bestIcon.slice(5)} className="mr-1 inline-block size-4 align-middle" /> : supplyIcon(s.bestIcon) ? <img className="inline-block size-5 align-middle" src={supplyIcon(s.bestIcon)} alt="" /> : null} {s.best}</span> : '—'}
              <span className="ml-2">{s.kills}{en ? ' kills' : '杀'} · {fmtTime(s.time)}</span>
            </span>
          </span>
          <span className="pl-pill" data-outcome={s.outcome}>{OUTCOME[s.outcome]?.label}</span>
        </li>
      ))}
    </ol>
  );
}

function RarityChips() {
  return (
    <div className="flex flex-wrap gap-1">
      {RARITY_NAMES.map((n, i) => (
        <span key={n} className="pl-chip" style={{ color: RARITY_COLORS[i] }}>{n}</span>
      ))}
    </div>
  );
}

function Help() {
  const en = useLocale() === 'en';
  const rows: [React.ReactNode, string][] = [
    [<><Key>W</Key><Key>A</Key><Key>S</Key><Key>D</Key></>, '移动'],
    [<Key>鼠标</Key>, '瞄准 · 左键射击'],
    [<><Key>空格</Key><Key>右键</Key></>, '翻滚（无敌闪避）'],
    [<><Key>E</Key></>, '搜索容器 / 尸体'],
    [<><Key>R</Key><Key>G</Key><Key>T</Key><Key>H</Key></>, '换弹 · 投掷 · 切雷 · 治疗'],
    [<><Key>Q</Key><Key>1</Key><Key>2</Key></>, '切换武器'],
    [<Key>C</Key>, '轮换背包武器'],
    [<><Key>B</Key><Key>V</Key></>, '背包 · 丢弃最低价值'],
    [<Key>L</Key>, '切换红外瞄具'],
    [<><Key>Esc</Key><Key>M</Key></>, '暂停 · 静音'],
  ];
  return (
    <div className="pl-help">
      <section>
        <h3>键鼠操作</h3>
        <div className="pl-help-rows">
          {rows.map(([k, d], i) => (<div key={i} className="contents"><div className="flex gap-1">{k}</div><div>{d}</div></div>))}
        </div>
      </section>
      <section>
        <h3>触屏操作</h3>
        <p>左半屏拖动移动；右半屏拖动瞄准并<b>自动开火</b>（带吸附、预判和子弹微调）；右下按钮翻滚 / 换弹 / 投掷 / 切雷 / 背包 / 治疗；靠近容器点击「搜索」。点另一把武器的名称切换已装备武器。点「切枪」轮换背包武器。</p>
      </section>
      <section>
        <h3>规则</h3>
        <ul>
          <li>搜刮物资放入背包（默认 20 格，可在仓库强化扩容）。更好的枪械/护甲可自动装备；点背包中的装备即可换装，点药品治疗、点投掷物选择，其他物品可丢弃。快捷补给和背包补给均可直接使用。</li>
          <li>进入<b>绿色撤离点</b>停留 6 秒即可撤离。带出的枪械、护甲入库，其余物资折现。</li>
          <li>{en ? 'On death or when the raid timer expires: backpack loot and raid gear are ' : '阵亡或行动时限用尽：背包物资与出击装备'}<b>{en ? 'lost' : '全部丢失'}</b>{en ? '.' : '。'}</li>
          <li>鹅老大镇守军事基地，击败它可获得顶级物资。</li>
          <li>驾驶民用车、装甲车或坦克撞击敌人分别造成 20、30、40 点生命伤害，同一目标有短暂冷却。</li>
          <li>民用车可用随身手枪射击。鼠标左键或右摇杆开火，按 R 或点「换弹」装填。其他载具仅使用自身武器。</li>
        </ul>
        <div className="mt-2"><RarityChips /></div>
      </section>
    </div>
  );
}

export function StartScreen({ redeploy, save, account, kit: sel, mapId, onMap, difficulty, onDifficulty, onWarehouse, onUseWarehouse, onCharacter, onSquad, onDeploy, onTraining, onRange, onDebugMode, onAddStash, muted, onMute, onVolume, onShowFps, onEpilogue, onCheckin, sfx }: {
  save: SaveData; kit: Loadout; mapId: RaidMapId; onMap: (id: RaidMapId) => void;
  difficulty: RaidDifficulty; onDifficulty: (mode: RaidDifficulty) => void;
  account?: ReactNode;
  onWarehouse: (action: WarehouseAction) => GearItem | undefined; onUseWarehouse: () => void;
  onSquad: (ids: CharacterId[]) => void;
  onCharacter: (id: CharacterId) => void;
  onDeploy: (withoutGear: boolean) => void; onTraining: () => void; onRange: () => void; onDebugMode: (enabled: boolean) => void; onAddStash: (amount: number) => void; muted: boolean; onMute: () => void;
  onVolume: (volume: number) => void; onShowFps: (showFps: boolean) => void;
  onEpilogue?: (chapter: RaidMapId) => void;
  onCheckin: () => boolean;
  redeploy?: { withoutGear: boolean; campaignNext?: RaidMapId; prepareKit?: boolean } | null;
  sfx: Sfx;
}) {
  const mustPrepare = !!(redeploy?.campaignNext || redeploy?.prepareKit);
  const [step, setStep] = useState<'home' | 'character' | 'equipment' | 'map'>(mustPrepare ? 'character' : redeploy ? 'map' : 'home');
  const [equipmentVisited, setEquipmentVisited] = useState(!mustPrepare);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const steps = ['home', 'character', 'equipment', 'map'] as const;
  const goToStep = (next: typeof step) => {
    if (next === 'map' && !equipmentVisited) return;
    if (next === 'equipment') setEquipmentVisited(true);
    if (next === 'equipment' || (next === 'map' && step === 'character')) onUseWarehouse();
    setDirection(steps.indexOf(next) < steps.indexOf(step) ? 'back' : 'forward');
    setStep(next);
  };
  const [panel, setPanel] = useState<'warehouse' | 'loadout' | 'museum' | 'talents' | 'settings' | 'rank' | 'achievements' | 'help' | 'debug' | 'privacy' | 'checkin' | null>(null);
  const [tuning, setTuning] = useState<GearItem>();
  const [debugError, setDebugError] = useState(false);
  const [stashInput, setStashInput] = useState('');
  const [training, setTraining] = useState(false);
  const [withoutGear, setWithoutGear] = useState(redeploy?.withoutGear ?? false);
  const [confirmDeploy, setConfirmDeploy] = useState(false);
  const prepAction = (action: WarehouseAction) => {
    const result=onWarehouse(action);
    if((action.type==='buy'&&action.equip)||(action.type==='select'&&action.gear)||action.type==='setConsumables'||action.type==='buyAndPack')setWithoutGear(false);
    return result;
  };
  // A supply draft follows this preparation, not the currently mounted substep.
  const [supplyDraft, setSupplyDraft] = useState(freshSupplyDraft);
  const english = useLocale() === 'en';
  const museumVisit = useRef<MuseumVisit>({ collection:'weapons' });
  const titleTaps = useRef({ count: 0, lastAt: 0 });
  const stepBody = useRef<HTMLDivElement>(null);
  const openDebug = useCallback(() => { setDebugError(false); setPanel('debug'); }, []);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('debug') || window.location.hash === '#debug') openDebug();
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || !event.shiftKey || !(event.ctrlKey || event.metaKey) || event.code !== 'KeyD') return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [data-felt-select], [contenteditable]')) return;
      event.preventDefault();
      openDebug();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openDebug]);
  useEffect(() => {
    stepBody.current?.scrollTo(0, 0);
    if (step !== 'home') stepBody.current?.focus({ preventScroll: true });
  }, [step]);
  const onTitleTap = () => {
    const now = performance.now(), taps = titleTaps.current;
    if (now - taps.lastAt > 2000) taps.count = 0;
    taps.lastAt = now;
    if (++taps.count === 5) { taps.count = 0; openDebug(); }
  };
  const [shopCategory, setShopCategory] = useState<'武器' | '护甲' | '补给'>('武器');
  const openLoadoutShop = (category: typeof shopCategory) => {
    setShopCategory(category);
    setPanel('loadout');
  };
  const [talentCharacter, setTalentCharacter] = useState<CharacterId>();
  const openTalents = (id?: CharacterId) => { setTalentCharacter(id); setPanel('talents'); };
  const closePanel = () => setPanel(null);
  const settingsReturn = useRef<'help' | 'rank' | 'privacy' | null>(null);
  const returningFrom = settingsReturn.current;
  const backToSettings = (link: 'help' | 'rank' | 'privacy') => {
    settingsReturn.current = link;
    setPanel('settings');
  };
  const restoreSettingsLink = (dialog: HTMLDialogElement) => {
    if (!returningFrom) return;
    settingsReturn.current = null;
    const target = dialog.querySelector<HTMLButtonElement>('[data-settings-link="' + returningFrom + '"]');
    if (!target) return;
    target.focus({ preventScroll: true });
    const rect = target.getBoundingClientRect();
    const frame = target.closest('.lobby-dialog-content')?.getBoundingClientRect();
    if (frame && (rect.top < Math.max(0, frame.top) || rect.bottom > Math.min(innerHeight, frame.bottom))) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    }
  };
  const [album, setAlbum] = useState<StoryBeat[]>([]);
  const firstChapter = save.originPending && !save.debugMode;
  const character = getCharacter(save.unlockedCharacters.includes(save.characterId) ? save.characterId : 'duck');
  const equippedWeapon = sel.id === WAREHOUSE_KIT ? availableGear(save.warehouse).weapon : undefined;
  const weaponId = (equippedWeapon && gearDef(equippedWeapon.id)?.weapon) || sel.primary || 'pistol';
  const startPreparation = (isTraining: boolean) => {
    setTraining(isTraining);
    setWithoutGear(false);
    setSupplyDraft(freshSupplyDraft());
    goToStep('character');
  };
  const stepTitle = { character: '选择角色', equipment: '选择装备', map: '选择战区' } as const;

  return (
    <main className="lobby tactical-lobby" data-stage={step} data-campaign-next={redeploy?.campaignNext} onClickCapture={tacticalClick}>
      <div className="lobby-layout">
        <header className="lobby-header">
          {step === 'map' && <RaidGrade value={difficulty} onChange={onDifficulty} english={english} />}
          {step === 'home' && <h1 onClick={onTitleTap} className="title-font lobby-wordmark">鸭鸭快撤！</h1>}
          <nav className="lobby-tools" aria-label="大厅功能">
            {step !== 'home' && !training && (
              <ol className="stepper" aria-label="出击准备">
                <li className="stepper-glider" aria-hidden="true" style={{ translate: `${(steps.indexOf(step) - 1) * 100}% 0` }} />
                {(['character', 'equipment', 'map'] as const).map((stage, i) => (
                  <li key={stage}><button type="button" aria-label={stepTitle[stage]} aria-current={step === stage ? 'step' : undefined} disabled={stage === 'map' && !equipmentVisited} onClick={() => goToStep(stage)}>
                    {i + 1} <span>{['角色', '装备', '战区'][i]}</span>
                  </button></li>
                ))}
              </ol>
            )}
            <button type="button" className="lobby-button" aria-haspopup="dialog" onClick={() => setPanel('warehouse')}><LobbyGlyph kind="bag" />{english?'Warehouse':'仓库'}</button>
            <button type="button" className="lobby-button lobby-settings-trigger" aria-label={english ? 'Settings' : '设置'} title={english ? 'Settings' : '设置'}
              aria-haspopup="dialog" onClick={() => setPanel('settings')}>
              {step === 'home' ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <path d="M5 7h14M5 12h14M5 17h14" /><circle cx="9" cy="7" r="2" fill="#ffe5bc" /><circle cx="15" cy="12" r="2" fill="#ffe5bc" /><circle cx="10" cy="17" r="2" fill="#ffe5bc" />
                </svg>
              ) : <img src={settingsGear} alt="" width={26} height={26} draggable={false} />}
            </button>
          </nav>
        </header>

        {step === 'home' ? (
          <div className="lobby-home scroll-y">
            {!panel && account}
            <div className="lobby-home-actions">
              <button type="button" className="lobby-button lobby-primary" onClick={() => startPreparation(false)}>
                {firstChapter ? (english ? 'Chapter 1' : '第一关 · 圣诞卧室') : (english ? 'Prepare' : '准备出击')}
              </button>
              <button type="button" className="lobby-button" data-training-entry
                title={english ? 'Practice moving, aiming, searching and extraction. Equipment is provided.' : '练习移动、瞄准、搜箱和撤离，免费提供装备'}
                onClick={save.trainingCompleted ? () => startPreparation(true) : onTraining}>
                {save.trainingCompleted || save.trainingSkipped ? (english ? 'Replay training' : '重玩新手行动') : (english ? 'Free training' : '新手行动 · 免费')}
              </button>
              <button type="button" className="lobby-button" onClick={onRange}>靶场</button>
              <button type="button" className="lobby-button" aria-haspopup="dialog" onClick={() => setPanel('achievements')}>{english ? 'Achievements' : '成就'}</button>
              <button type="button" className="lobby-button" aria-haspopup="dialog" onClick={() => setPanel('museum')}>{english ? 'Museum' : '武器博物馆'}</button>
              <button type="button" className="lobby-button" aria-haspopup="dialog" onClick={() => openTalents()}>{english ? 'Talents' : '天赋改造'}</button>
              <DailyCheckinEntry save={save} onOpen={() => setPanel('checkin')} />
            </div>
          </div>
        ) : (
          <section className="lobby-preparation" aria-label={stepTitle[step]}>
            <div key={step} ref={stepBody} tabIndex={-1} className="lobby-step-body step-view scroll-y" data-direction={direction}>
              {step === 'character' && <OperatorCarousel character={character} unlocked={save.unlockedCharacters} talents={save.talents}
                upgrades={save.upgrades} xpValues={save.characterXp} balance={save.stash} onSelect={onCharacter} onTalents={openTalents} />}

              {step === 'equipment' && (
                <PlushEquipmentRoom save={save} kit={sel} character={character} weaponId={weaponId}
                  equipped={equippedWeapon} onWarehouse={prepAction} onTune={setTuning}
                  onShop={(kind)=>openLoadoutShop(kind==='weapon'?'武器':'护甲')}
                  supplyCard={<LoadoutSupplyCard save={save} draft={supplyDraft} onDraft={setSupplyDraft}
                    onChange={(value)=>prepAction({type:'setConsumables',value})}
                    onBuyAndPack={(value,maxCost)=>prepAction({type:'buyAndPack',value,maxCost})}
                    onShop={()=>openLoadoutShop('补给')} />} />
              )}

              {step === 'map' && (
                <LevelPicker selected={mapId} gentle={firstChapter && difficulty === 'normal'} difficulty={difficulty} save={save} onPick={onMap} />
              )}
            </div>
            <footer className="lobby-step-actions">
              <button type="button" className="lobby-button" onClick={() => goToStep(step === 'map' ? 'equipment' : step === 'equipment' ? 'character' : 'home')}>返回</button>
              {!training && step === 'character' && <SquadPicker save={save} onConfirm={onSquad} />}
              {step === 'equipment' && (
                <div className="kit-custom glass-panel">
                  <div className="kit-price-row">
                    <label className="pl-switch kit-empty-toggle">
                      <input type="checkbox" role="switch" checked={withoutGear}
                        onChange={(event) => setWithoutGear(event.currentTarget.checked)} />
                      <span>零装备出击</span>
                    </label>
                  </div>
                </div>
              )}
              {step==='map'&&<div className="lc-map-footer"><button type="button" className="lobby-button lc-deploy-summary" data-loadout-summary data-empty={withoutGear} onClick={()=>goToStep('equipment')} title={english?'Review loadout':'检查配装'}>{!withoutGear&&<GearIcon id={weaponId} compact/>}<span>{withoutGear?(english?'No gear':'零装备'):<>{equippedWeapon?translate(gearDef(equippedWeapon.id)?.name??weaponId):sel.primary?translate(gearDef('w_'+sel.primary)?.name??sel.primary):english?'Issued sidearm':'配发手枪'}<small>{english?'Armor':'护甲'} {(sel.id===WAREHOUSE_KIT?!!availableGear(save.warehouse).armor:sel.armor>0)?'✓':'—'} · {english?'Supplies':'补给'} {consumableCount(sel.id===WAREHOUSE_KIT?availableGear(save.warehouse).consumables:sel)}</small></>}</span></button>{!training&&<SquadPicker save={save} mapId={mapId} onConfirm={onSquad}/>}</div>}
              <button type="button" className="lobby-button lobby-primary" data-deploy={step === 'map' || (step === 'character' && training) || undefined} onClick={
                step === 'map' ? () => {if(withoutGear||(!equippedWeapon&&sel.id===WAREHOUSE_KIT))setConfirmDeploy(true);else onDeploy(false);}
                  : step === 'equipment' ? () => goToStep('map')
                    : training ? onTraining : () => goToStep('equipment')
              }>
                {step === 'map' ? difficulty === 'hero' ? (english ? 'Deploy · Heroic' : '开始行动 · 英雄') : '开始行动' : step === 'equipment' ? '下一步：选择战区' : training ? '进入新手行动' : '下一步：选择装备'}
              </button>
            </footer>
          </section>
        )}
      </div>
      {(panel === 'warehouse' || panel === 'loadout') && (
        <Armory key={panel === 'loadout' ? shopCategory : panel} initialTab={panel === 'loadout' ? 'shop' : 'owned'}
          initialCategory={panel === 'loadout' ? shopCategory : undefined}
          mode={panel === 'loadout' ? 'loadout' : 'inventory'} save={save} onAction={prepAction} onClose={closePanel} />
      )}
      {confirmDeploy&&<LobbyDialog title={withoutGear?(english?'No gear challenge?':'确认零装备挑战？'):(english?'Deploy with issued sidearm?':'仅携带配发手枪出发？')} onClose={()=>setConfirmDeploy(false)}>
        <div className="lc-confirm-deploy" data-deploy-confirm><p>{withoutGear?(english?'You will have no weapons, armor or supplies. This is an intentional challenge.':'本次不会携带武器、护甲或补给。只有主动挑战才建议这样做。'):(english?'No owned weapon is equipped. You can use the free issued sidearm or return to pick a weapon.':'未装备仓库武器。你仍可使用免费的配发手枪，或返回选枪。')}</p><button type="button" className="lobby-button" onClick={()=>{setConfirmDeploy(false);setWithoutGear(false);goToStep('equipment');}}>{english?'Review equipment':'返回配装'}</button><button type="button" className="lobby-button lobby-primary" data-deploy-confirm-accept onClick={()=>{setConfirmDeploy(false);onDeploy(withoutGear);}}>{withoutGear?(english?'Confirm no gear':'确认零装备挑战'):(english?'Use issued sidearm':'使用配发手枪出发')}</button></div>
      </LobbyDialog>}
      {tuning && <WeaponTuning gear={tuning} save={save} onEdit={onWarehouse} onClose={() => setTuning(undefined)} />}
      {panel === 'talents' && <Talents save={save} initialCharacter={talentCharacter} onAction={onWarehouse} onClose={closePanel} />}
      {panel === 'museum' && <WeaponMuseum visit={museumVisit.current} save={save} onClose={closePanel} onEdit={onWarehouse} sfx={sfx} />}
      {panel === 'achievements' && <AchievementPanel unlocks={save.achievements} onClose={closePanel} />}
      {panel === 'checkin' && <DailyCheckin save={save} onClaim={onCheckin} onClose={closePanel} />}
      {album.length > 0 && <CampaignOverlay beats={album} completed={CAMPAIGN_MAPS.filter(id => save.originClears.includes(id))} rescued={save.storyRescues} onEpilogue={onEpilogue} replay
        onFinish={() => { setAlbum([]); setPanel('settings'); }} />}
      {panel === 'settings' && (
        <LobbyDialog title="设置" onClose={closePanel} onShown={restoreSettingsLink}>
          <div className="lobby-settings">
            <div className="settings-controls glass-panel">
              <details style={{maxHeight:'25dvh',overflow:'auto',fontSize:14}}>
                <summary>{english ? 'Field guide · Special squads' : '敌人图鉴 · 特殊小队'}</summary>
                <p>{english ? 'Straw Duck · Stand between the lit strips before the harvest sweep. Drops a Golden Ear.' : '麦穗稻草鸭 · 隔垄收割前，站进两条亮线框之间。击败可得丰收金麦穗。'}</p>
                <p>{english ? 'Pop Duck · Leave the red ring when it flashes. A quick defeat interrupts the burst.' : '自爆鸭 · 红灯闪烁时离开红圈，提前击倒可打断。'}</p>
                <p>{english ? 'Shield Duck · The blue shield covers the front. Circle around or break it.' : '护盾鸭 · 正面格挡，绕后或打碎蓝盾。'}</p>
                <p>{english ? 'Slime Duck · Avoid the splash and sticky puddles.' : '粘液鸭 · 避开落点和持续减速的粘液。'}</p>
              </details>
              <div className="settings-volume">
                <label htmlFor="master-volume">总音量</label>
                <output htmlFor="master-volume">{save.volume}%</output>
                <input id="master-volume" type="range" min={0} max={100} value={save.volume}
                  aria-valuetext={save.volume + '%'}
                  style={{ '--pl-volume': save.volume + '%' } as React.CSSProperties}
                  onChange={(event) => onVolume(event.currentTarget.valueAsNumber)} />
              </div>
              <div className="settings-switches">
                <label className="pl-switch">
                  <input type="checkbox" role="switch" checked={muted} onChange={onMute} />
                  <span>静音</span>
                </label>
                <label className="pl-switch">
                  <input type="checkbox" role="switch" checked={save.showFps}
                    onChange={(event) => onShowFps(event.currentTarget.checked)} />
                  <span>显示 FPS</span>
                </label>
              </div>
            </div>
            <div className="settings-links glass-panel">
              <label className="lobby-setting">{english ? 'Frame cap' : '对局帧率'}
                <FrameLimitSelect english={english}/>
              </label>
              <LanguagePicker />
              {(save.originWake || save.originClears.length > 0) && <button type="button" className="lobby-button" onClick={() => {
                setPanel(null);
                setAlbum([...(save.originWake ? OPENING_BEATS : []), ...CAMPAIGN_MAPS.filter(id => save.originClears.includes(id)), ...(save.originEnding ? ['home' as const] : [])]);
              }}>{english ? 'Story album' : '故事相册'} · {save.originClears.length}/{CAMPAIGN_MAPS.length}</button>}
              <button type="button" className="lobby-button" data-settings-link="help" onClick={() => setPanel('help')}>{english ? 'Controls' : '操作与规则'}</button>
              <button type="button" className="lobby-button" data-settings-link="rank" onClick={() => setPanel('rank')}>{english ? 'Leaderboard' : '本地排行榜'}</button>
              <button type="button" className="lobby-button" data-settings-link="privacy" onClick={() => setPanel('privacy')}>{english ? 'Privacy' : '隐私政策'}</button>
              <button type="button" className="lobby-button settings-debug" aria-haspopup="dialog" onClick={openDebug}>{english ? 'Diagnostics' : '调试选项'}</button>
              <small className="settings-build">{english ? 'Version' : '版本'} {version}</small>
            </div>
          </div>
        </LobbyDialog>
      )}
      {panel === 'privacy' && (
        <LobbyDialog title="隐私政策" onClose={() => backToSettings('privacy')}>
          <PrivacyPolicyReader />
        </LobbyDialog>
      )}
      {panel === 'debug' && (
        <LobbyDialog title={english ? 'Diagnostics' : '调试模式'} onClose={() => setPanel(null)}>
          {save.debugMode ? (
            <div className="pl-form debug-panel">
              <DebugOptions />
              <p className="pl-title pl-title-good" style={{ fontSize: '1.35rem' }}>{english ? 'Debug mode on' : '调试模式已开启'}</p>
              <p className="pl-sub" style={{ margin: 0 }}>{english ? 'All zones unlocked locally.' : '全部正式战区可以进入。调试状态保存在本机。'}</p>
              <details className="debug-wallet">
                <summary>{english ? 'Balance tools' : '余额调整'} · <b>¥{fmtMoney(save.stash)}</b></summary>
                <div className="grid grid-cols-3 gap-2">
                  {[100000, 1000000, 10000000].map((amount) => (
                    <button key={amount} type="button" className="lobby-button"
                      onClick={() => { onAddStash(amount); sfx.play('ui'); }}>
                      +{english ? fmtMoney(amount) : amount >= 10000000 ? '1000万' : amount >= 1000000 ? '100万' : '10万'}
                    </button>
                  ))}
                </div>
                <form className="flex gap-2" onSubmit={(event) => {
                  event.preventDefault();
                  const amount = Number.parseInt(stashInput.trim(), 10);
                  if (!Number.isFinite(amount) || amount <= 0) return;
                  onAddStash(Math.min(amount, 999_999_999));
                  sfx.play('ui');
                  setStashInput('');
                }}>
                  <input
                    value={stashInput}
                    onChange={(event) => setStashInput(event.target.value.replace(/[^\d]/g, ''))}
                    inputMode="numeric"
                    maxLength={9}
                    placeholder={english ? 'Amount' : '自定义金额'}
                    aria-label={english ? 'Amount' : '自定义金额'}
                    className="pl-field"
                  />
                  <button type="submit" className="lobby-button lobby-primary shrink-0">{english ? 'Add' : '增加'}</button>
                  <button type="button" onClick={() => { onAddStash(-save.stash); sfx.play('ui'); }}
                    className="lobby-button pl-btn-danger shrink-0">{english ? 'Reset' : '清零'}</button>
                </form>
                <p className="pl-note" style={{ margin: 0 }}>{english ? 'Balance only. Records and inventory are unchanged.' : '仅调整余额，不影响战绩与库存。'}</p>
              </details>
              <button type="button" onClick={() => { onDebugMode(false); setPanel(null); }} className="lobby-button">{english ? 'Turn off debug mode' : '关闭调试模式'}</button>
            </div>
          ) : (
            <form className="pl-form" onSubmit={(event) => {
              event.preventDefault();
              const password = new FormData(event.currentTarget).get('password');
              if (typeof password !== 'string' || password.trim().normalize('NFKC').toUpperCase() !== DEBUG_PASSWORD) {
                setDebugError(true);
                return;
              }
              setDebugError(false);
              onDebugMode(true);
            }}>
              <label htmlFor="debug-password">{english ? 'Debug password' : '输入调试密码'}</label>
              <input id="debug-password" name="password" type="password" autoComplete="off" maxLength={64} onChange={() => setDebugError(false)} className="pl-field" />
              {debugError && <p role="alert" className="pl-sub" style={{ margin: 0, color: 'var(--pl-red-dark)' }}>{english ? 'Incorrect password. Try again.' : '密码不正确，请重试。'}</p>}
              <button type="submit" className="lobby-button lobby-primary">{english ? 'Enable debug mode' : '进入调试模式'}</button>
            </form>
          )}
        </LobbyDialog>
      )}
      {(panel === 'rank' || panel === 'help') && (
        <LobbyDialog title={panel === 'rank' ? '本地排行榜' : '操作与规则'} onClose={() => backToSettings(panel)}>
          {panel === 'rank' ? <ScoreTable scores={save.scores} /> : <Help />}
        </LobbyDialog>
      )}
    </main>
  );
}

import { fieldTips } from './LoadingTip';

export function PauseMenu({ training, range, stats, onResume, onRestart, onQuit, onSkipTraining, muted, onMute }: {
  training: boolean; range: boolean; stats: PauseStats; onResume: () => void; onRestart: () => void; onQuit: () => void; onSkipTraining?: () => void; muted: boolean; onMute: () => void;
}) {
  const en = useLocale() === 'en';
  const t = (zh: string, english: string) => en ? english : zh;
  // Rolling and standing on switches require leaving the vehicle first.
  function contextTips(): ReturnType<typeof fieldTips> {
    if (training || range || !stats.zone) return [];
    if (!stats.controls || stats.controls === 'foot') return fieldTips(stats.zone, stats.weapon);
    if (stats.controls === 'ground') {
      const tips: ReturnType<typeof fieldTips> = [
        ['车门被挡住时，把车挪到空地再下车。', 'Exit blocked? Drive to open ground and try again.'],
      ];
      if (stats.cabin === 'pistol') tips.push(['车内用手枪射击，下车后可换回主武器。', 'Use your pistol inside. Exit to use your main weapon.']);
      if (stats.cabin === 'no-pistol') tips.push(['没带手枪，得先下车才能开火。', 'No pistol equipped. Step out to fire.']);
      return tips;
    }
    if (stats.cabin === 'postal') return [
      ['在空地降落，避开屋顶、撤离圈和救援点。', 'Land clear of roofs, exits and the rescue point.'],
      ['救援机没有武装。落地后下机才能开火。', 'The rescue plane is unarmed. Exit to fire.'],
    ];
    return [['找一块空地降落，落稳后再下机。', 'Land in a clearing. Wait for touchdown to exit.']];
  }
  const notes = contextTips();
  function controlHint() {
    switch (stats.controls) {
      case 'airborne':
        return stats.touch ? t('点「降落」，等飞机落稳。', 'Tap Land and wait for touchdown.')
          : <><kbd>Space</kbd> {t('降落', 'Land')}</>;
      case 'descending':
        return t('正在下降，落稳后才能下机。', 'Wait for touchdown before exiting.');
      case 'landed':
        return stats.touch ? t('点「起飞」升空，点黄色键下机。', 'Tap Take off or use yellow to exit.')
          : <><kbd>Space</kbd> {t('起飞', 'Take off')} <kbd>E</kbd> {t('下机', 'Exit')}</>;
      case 'ground':
        return stats.touch ? t('点黄色交互键下车。', 'Tap the yellow button to exit.')
          : <><kbd>WASD</kbd> {t('驾驶', 'Drive')} <kbd>E</kbd> {t('下车', 'Exit')}</>;
      case 'foot':
        return stats.touch ? t('点武器面板切枪，点「换弹」装填。', 'Tap the weapon panel to swap. Tap Reload to refill.')
          : <><kbd>Q</kbd> {t('切枪', 'Swap')} <kbd>R</kbd> {t('换弹', 'Reload')} <kbd>H</kbd> {t('治疗', 'Heal')}</>;
    }
  }
  const heading = t('行动暂停', 'Raid paused');
  const pauseDialog = useRef<HTMLDialogElement>(null);
  const resumeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = pauseDialog.current;
    if (!node) return;
    node.showModal();
    resumeButton.current?.focus({ preventScroll: true });
    return () => node.close();
  }, []);
  const [confirm, setConfirm] = useState<'restart' | 'quit' | null>(null);
  const closeConfirm = () => setConfirm(null);
  const requestRestart = () => range || training ? onRestart() : setConfirm('restart');
  const requestQuit = () => training && onSkipTraining ? onSkipTraining() : range || training ? onQuit() : setConfirm('quit');
  return (
    <dialog ref={pauseDialog} className="pl-overlay scroll-y pl-pause-dialog" aria-label={heading} aria-modal="true"
      onClickCapture={tacticalClick}
      onCancel={(event) => { event.preventDefault(); if (!confirm) onResume(); }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLElement && event.target.closest('dialog') !== event.currentTarget) return;
        if (event.code === 'KeyP' && !event.repeat && !confirm) { event.preventDefault(); onResume(); }
      }}>
      <section className="pl-board anim-pop">
        <div className="flex items-center justify-between gap-3">
          <h2 className="pl-title">{heading}</h2>
          <MuteButton muted={muted} onMute={onMute} />
        </div>
        <div className="pl-stats">
          {[[t('剩余时间', 'Time left'), range ? t('不限时', 'Unlimited') : fmtTime(stats.time)], [t('背包价值', 'Bag value'), `${t('¥', 'Coins ')}${fmtMoney(stats.value)}`], [t('击杀', 'Kills'), String(stats.kills)]].map(([k, v]) => (
            <div key={k} className="pl-stat"><small>{k}</small><b>{v}</b></div>
          ))}
        </div>
        <div className="pl-actions pl-actions-col">
          <button ref={resumeButton} type="button" onClick={onResume} className="lobby-button lobby-primary">{t('继续行动', 'Resume')} <Key>Esc</Key></button>
          <button type="button" onClick={requestRestart} className="lobby-button">{range ? t('重置靶场', 'Reset range') : training ? t('重开训练', 'Restart training') : t('重新部署', 'Redeploy')}</button>
          <button type="button" onClick={requestQuit} className="lobby-button pl-btn-danger">{training ? t('跳过训练 · 返回大厅', 'Skip training · Lobby') : t('放弃行动 · 返回大厅', 'Quit to lobby')}</button>
        </div>
        <p className="pl-note">{range ? t('靶场练习免费，可以随时重置', 'Range practice is free. Reset anytime.') : training ? t('跳过不扣装备，随时可在大厅重玩', 'Skip without losing gear. Replay in the lobby.') : t('放弃或重新部署将损失本局背包物资与出击装备', 'Quitting or redeploying forfeits this raid’s loot and equipment.')}</p>
        {notes.length > 0 && <details className="raid-notes" onToggle={e => {
          if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: 'nearest' });
        }}>
          <summary>{t('行动提示', 'Field tips')}</summary>
          <ul>{notes.map(([zh, english]) => <li key={zh}>{t(zh, english)}</li>)}</ul>
          {stats.controls && <div className="raid-keys">{controlHint()}</div>}
        </details>}
      </section>
      {confirm && (
        <LobbyDialog title={confirm === 'restart' ? t('重新部署', 'Redeploy') : t('放弃行动', 'Quit raid')} onClose={closeConfirm}>
          <div className="pl-pause-confirm">
            <p>{confirm === 'restart' ? t('重新部署会放弃本局，并扣除下一局的装备费（如有）。确定重开？', 'Leave this raid and pay any equipment cost for the next one?')
              : t('返回大厅会放弃本局物资和出击装备。确定放弃？', 'Return to the lobby and forfeit this raid’s loot and equipment?')}</p>
            <div className="pl-actions">
              <button type="button" className="lobby-button" onClick={closeConfirm}>{t('取消', 'Cancel')}</button>
              <button type="button" className="lobby-button pl-btn-danger" onClick={confirm === 'restart' ? onRestart : onQuit}>
                {confirm === 'restart' ? t('确认重新部署', 'Confirm redeploy') : t('确认放弃', 'Confirm quit')}
              </button>
            </div>
          </div>
        </LobbyDialog>
      )}
    </dialog>
  );
}

export interface GameOverData { storyBeats?: StoryBeat[]; squadJustUnlocked?: boolean; newCharacters?: CharacterId[]; r: RaidResult; rank: number; stashBefore: number; stashAfter: number; newAchievements?: AchievementId[]; xp?: XpReceipt; debugMode?: boolean; }

function ResultXp({ receipt, id, english }: { receipt: XpReceipt; id: CharacterId; english: boolean }) {
  const { progress: p, previousLevel, previousBonusHp, gained } = receipt;
  const hp = p.bonusHp - previousBonusHp;
  const detail = p.nextXp ? `${fmtMoney(p.currentXp)} / ${fmtMoney(p.nextXp)} XP` : english ? 'Max level' : '已满级';
  return (
    <div className="pl-sub settlement-stock character-xp" title={detail}>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <strong>{getCharacter(id).name} +{fmtMoney(gained)} XP</strong>
        <b>Lv.{previousLevel < p.level && <>{previousLevel} → </>}{p.level}{hp > 0 && ` · ${english ? 'Max HP' : '生命上限'} +${hp}`}</b>
      </div>
      <div role="progressbar" aria-label={english ? 'Character XP' : '角色经验'} aria-valuenow={p.nextXp ? p.currentXp : 1}
        aria-valuemax={p.nextXp || 1} aria-valuetext={detail} className="mt-0.5 h-1 overflow-hidden rounded-full bg-[#69502c26]">
        <div className="h-full rounded-full bg-[#538750]" style={{ width: p.nextXp ? `${100 * p.currentXp / p.nextXp}%` : '100%' }} />
      </div>
    </div>
  );
}

function ResultActions({ primary, onPrimary, onMenu }: { primary: ReactNode; onPrimary: () => void; onMenu: () => void }) {
  const en = useLocale() === 'en';
  return (
    <div className="pl-actions">
      <button type="button" onClick={onPrimary} className="lobby-button lobby-primary">{primary} <Key>Enter</Key></button>
      <button type="button" onClick={onMenu} className="lobby-button">{en ? 'Back to lobby' : '返回大厅'} <Key>Esc</Key></button>
    </div>
  );
}

export function GameOverScreen({ data, scores, onRetry, onMenu, canRetryKit, campaignObjectives, nextCampaignMap, onNextCampaign }: {
  data: GameOverData; scores: ScoreEntry[]; onRetry: () => void; onMenu: () => void; canRetryKit: boolean;
} & CampaignResultProps) {
  const { r, rank } = data;
  const [scoresView, setScoresView] = useState<"results" | "scores" | "returned">("results");
  const [lootPage, setLootPage] = useState(0);
  const lootPageSize = 10;
  const english = useLocale() === 'en';
  const t = (zh: string, en: string) => english ? en : zh;
  const cash = (n: number) => t('¥', 'Coins ') + fmtMoney(n);
  const ok = r.outcome === 'extract';
  const score = useCountUp(r.score, 1.3, 0.35);
  const value = useCountUp(r.value, 1.0, 0.2);
  if (r.mode === 'range') {
    return (
      <div onClickCapture={tacticalClick} className="pl-overlay scroll-y">
        <section className="pl-board anim-pop">
          <span className="pl-tag">RANGE</span>
          <h2 className="pl-title">{t('靶场练习结束', 'Range practice complete')}</h2>
          <p className="pl-sub">{t('练习', 'Practice')} {fmtTime(r.time)} · {t('击杀', 'Kills')} {r.kills} · {t('未计入战绩', 'Unranked')}</p>
          <ResultActions primary={t('重新进入靶场', 'Practice again')} onPrimary={onRetry} onMenu={onMenu} />
        </section>
      </div>
    );
  }
  if (r.training) {
    const reward = data.stashAfter - data.stashBefore;
    return (
      <div onClickCapture={tacticalClick} className="pl-overlay scroll-y">
        <section className="pl-board anim-pop">
          <span className="pl-tag">TRAINING</span>
          <h2 className={cn('pl-title', ok && 'pl-title-good')}>{ok ? t('新手行动完成', 'Training complete') : t('新手行动结束', 'Training ended')}</h2>
          <p className="pl-sub">
            {ok ? (reward ? t(`成功带回${r.best?.name ?? '训练物资'}，仓库增加 ¥${fmtMoney(reward)}。`, `Extracted ${translate(r.best?.name ?? 'training supplies')}. Earned ${cash(reward)}.`)
              : t('成功带回训练物资。首通奖励已领取。', 'Training supplies extracted. First-clear reward already claimed.'))
              : r.outcome === 'mia' ? t('训练时间结束，可以免费再试一次。', 'Time is up. Try again for free.') : t('可以免费再试一次。', 'Try again for free.')}
          </p>
          <ResultActions primary={ok ? (canRetryKit ? t('开始正式行动', 'Start a raid') : t('开始正式行动（跑刀）', 'Start a raid · No gear')) : t('再练一次', 'Practice again')} onPrimary={onRetry} onMenu={onMenu} />
        </section>
      </div>
    );
  }
  if (scoresView === "scores") {
    return (
      <div className="pl-overlay scroll-y" onClickCapture={tacticalClick}>
        <section className="pl-board pl-board-wide pl-result-scores anim-pop" data-raid-result-scores>
          <h2 className="pl-title">本地排行榜</h2>
          <ScoreTable scores={scores} highlight={rank} compact />
          <div className="pl-actions">
            <button type="button" className="lobby-button" data-raid-scores-back onClick={() => setScoresView("returned")}>{english ? 'Back to Results' : '返回结算'}</button>
          </div>
        </section>
      </div>
    );
  }
  if (ok) {
    return <VictoryReport data={data} scores={scores} onMenu={onMenu} onRetry={onRetry} onScores={() => setScoresView("scores")} initiallyReady={scoresView === "returned"}
      campaignObjectives={campaignObjectives} nextCampaignMap={nextCampaignMap} onNextCampaign={onNextCampaign} />;
  }
  const rescued = ok ? rescuedIds(r.rescuedCharacter) : [];
  const title = r.outcome === 'dead' ? t('行动失败 · 阵亡', 'Raid failed · Killed') : t('行动失败 · 失踪', 'Raid failed · Missing');
  const kitName = r.startedWithoutGear ? t('零装备', 'No gear') : r.kit === WAREHOUSE_KIT ? t('仓库配装', 'Saved kit') : translate(findLoadout(r.kit)?.name ?? t('跑刀', 'No gear'));
  const counts = [0, 0, 0, 0, 0, 0];
  for (const it of r.items) counts[it.rarity]++;
  return (
    <div onClickCapture={tacticalClick} className="pl-overlay scroll-y">
      <div className="w-full max-w-4xl">
        <section className="pl-board pl-board-wide pl-result-board anim-pop">
          <div className="pl-result-summary">
            <div className="pl-result-heading flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="pl-tag">{ok ? 'EXTRACTED' : r.outcome === 'dead' ? 'KILLED IN ACTION' : 'MISSING IN ACTION'}</span>
                <h2 className={cn('pl-title', ok ? 'pl-title-good' : 'pl-title-bad')}>{title}</h2>
                <p className="pl-sub">{r.difficulty === 'hero' ? t('英雄行动 · ', 'Heroic · ') : ''}{translate(getRaidMap(r.mapId).name)} · {translate(getCharacter(r.characterId).name)} · {t('存活', 'Survived')} {fmtTime(r.time)} · {t('击杀', 'Kills')} {r.kills} · {t('装备', 'Kit')}: {kitName}{(r.kitCost || r.usedGear.length) ? t('（已丢失）', ' (lost)') : ''}</p>
              </div>
              <div className="pl-score">
                <small>{t('本局得分', 'Raid score')}</small>
                <b>{fmtMoney(score)}</b>
                {rank === 0 && r.score > 0 ? <span className="pl-badge anim-glow">★ {t('新纪录！', 'New record!')}</span>
                  : rank > 0 ? <span className="pl-badge">{t(`排行榜第 ${rank + 1} 名`, `Rank #${rank + 1}`)}</span> : null}
              </div>
            </div>

            {data.xp && <ResultXp receipt={data.xp} id={r.characterId} english={english} />}
            {ok && data.debugMode && <p className="pl-sub">{english ? 'Debug run · No XP' : '调试行动不计角色经验'}</p>}
            {campaignObjectives && <CampaignResult state={campaignObjectives} extracted={false} />}
            <NewAchievements ids={data.newAchievements} />
            {ok && r.foundGear.length > 0 && <p className="pl-sub settlement-stock">{r.foundGear.length} 件装备已入库 · 物资折现 ¥{fmtMoney(r.cashValue)}</p>}
            {!ok && !!r.insuranceValue && <p className="pl-sub settlement-stock">{t('撤离保险', 'Extraction insurance')} +{cash(r.insuranceValue)}</p>}

            <div className="pl-stats">
              <div className={cn('pl-stat', ok && 'pl-stat-good')}><small>{t('带出物资', 'Loot extracted')}</small><b>{cash(ok ? value : 0)}</b></div>
              <div className="pl-stat"><small>{t('战斗得分', 'Combat score')}</small><b>{`+${fmtMoney(ok ? r.killScore : Math.floor(r.killScore * 0.3))}`}</b></div>
              <div className={cn('pl-stat', !ok && 'pl-stat-bad')}><small>{t('损失物资', 'Loot lost')}</small><b>{cash(ok ? 0 : r.value)}</b></div>
              <div className="pl-stat pl-stat-good"><small>{t('仓库余额', 'Balance')}</small><b>{cash(data.stashAfter)}</b></div>
            </div>

          </div>

          <div className="pl-result-inventory">
            {Object.keys(r.killsBy).some(id => ENEMIES[id as EnemyType]?.boss) && (
              <ul className="result-boss-portraits" aria-label={english ? 'Defeated bosses' : '已击败首领'}>
                {Object.keys(r.killsBy).filter(id => ENEMIES[id as EnemyType]?.boss).map(id => (
                  <li key={id} title={ENEMIES[id as EnemyType].name}>
                    <Portrait id={id as EnemyType} className="size-9" />
                  </li>
                ))}
              </ul>
            )}
            <div className="mb-2 mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="tracking-widest">{t(ok ? '带出物资' : '丢失物资', ok ? 'Extracted loot' : 'Lost loot')} · {r.items.length}{t(' 件', ' items')}</span>
              {counts.map((n, i) => n > 0 && i >= 2 ? <span key={i} className="pl-chip" style={{ color: RARITY_COLORS[i] }}>{RARITY_NAMES[i]}×{n}</span> : null)}
            </div>
            {r.items.length ? (
              <div className="pl-loot">
                {r.items.slice(lootPage * lootPageSize, (lootPage + 1) * lootPageSize).map((it, i) => (
                  <div key={i} className="pl-loot-item anim-pop" data-lost={!ok || undefined} data-lost-label={!ok ? t('已丢失', 'Lost') : undefined} style={{ animationDelay: `${300 + i * 45}ms`, borderColor: RARITY_COLORS[it.rarity] }}>
                    {supplyIcon(it.icon) ? <img className="size-12" src={supplyIcon(it.icon)} alt="" /> : it.icon.startsWith('gear:') ? <GearIcon id={it.icon.slice(5)} className="size-12" /> : <span className="text-2xl leading-none">{it.icon === 'GUN' ? '🔫' : it.icon}</span>}
                    <span>{it.name}</span>
                    <b>{!english && it.value >= 10000 ? `${(it.value / 10000).toFixed(1)}万` : fmtMoney(it.value)}</b>
                  </div>
                ))}
              </div>
            ) : <div className="pl-empty">{t('背包空空如也', 'Your backpack was empty')}</div>}
            <PageControls page={lootPage} pages={Math.ceil(r.items.length / lootPageSize)} onPage={setLootPage} />
          </div>

          {rescued.length > 0 && (
            <section className="pl-rescue-unlock" aria-label={english ? 'Rescued' : '本局救出'}>
              <h3>{english ? 'Rescued' : '本局救出'}</h3>
              {rescued.map(id => {
                const hero = getCharacter(id);
                return <div className="rescue-member" key={id} title={english ? operatorEN(hero).specialty : hero.specialty.description}>
                  <PlushAvatar operator={id} alt="" className="pl-rescue-avatar" draggable={false} />
                  <div><strong>{hero.name}</strong> <span>{english ? 'Joined' : '已入队'}</span>
                    <small>{hero.specialty.categories.join(' · ')}</small>
                  </div>
                </div>;
              })}
            </section>
          )}
          <div className="pl-actions">
            <button type="button" onClick={onRetry} className="lobby-button lobby-primary" data-raid-primary>
              {campaignObjectives ? t('再试本关', 'Retry Mission') : canRetryKit ? t('再次部署', 'Redeploy') : t('再次部署（跑刀）', 'Redeploy · No gear')} <span className="flex gap-1"><Key>Enter</Key><Key>R</Key></span>
            </button>
            <button type="button" onClick={onMenu} className="lobby-button">返回大厅 <Key>Esc</Key></button>
            <button type="button" className="lobby-button" onClick={() => setScoresView("scores")}>本地排行榜</button>
          </div>
        </section>
      </div>
    </div>
  );
}

function FrameLimitSelect({english}:{english:boolean}) {
  const [value,setValue]=useState(frameLimit);
  return <FeltSelect field="frame-cap" label={english?'Frame cap':'对局帧率'}
    value={value} onChange={next=>{setValue(next);setFrameLimit(next);}}
    choices={[
      {value:30,label:english?'30 · Eco':'30 · 省电'},
      {value:45,label:english?'45 · Balanced':'45 · 均衡'},
      {value:60,label:english?'60 · Smooth':'60 · 流畅'},
    ]}/>;
}
