import { useEffect, useId, useRef, useState } from 'react';
import BossMuseum, { type BossMuseumSelection } from './BossMuseum';
import { BOSS_MUSEUM } from '../game/boss-museum-art';
import type { Sfx } from '../game/audio';
import { ENEMIES, fmtMoney, RARITY_COLORS, RARITY_NAMES, WEAPONS } from '../game/data';
import { bossExclusiveWeaponMeta } from '../game/boss-weapons';
import { gearDef, gearLabel, gearMods, modSlots, modWeapon, modsKey, sameGear, TUNE_DESCS, TUNE_LABELS, tuningPrice, tunesForWeapon, type GearItem, type WeaponTuneAction } from '../game/warehouse';
import WeaponClass from './WeaponClass';
import { GUN_MOD_PARTS } from '../game/gun-models';
import type { SaveData } from '../game/storage';
import WeaponStats from './WeaponStats';
import GunPreview3D from './GunPreview3D';
import GearIcon from './GearIcon';
import LobbyDialog from './LobbyDialog';
import MuseumTrial from './MuseumTrial';
import SelectionReel from './SelectionReel';
import { useLocale } from '../i18n';
import { EN_TUNES } from '../game/weapon-tuning-en';
import type { TuneType } from '../game/warehouse';

const EN_PARTS: Record<TuneType, string> = {
  damage: 'Gold ammo trim', pierce: 'Steel ammo trim', blast: 'Orange tip', cluster: 'Grouped tips',
  trigger: 'Gold trigger', rapid: 'Light cover', bolt: 'Quick handle', overload: 'Red cover',
  auto: 'Auto cover', scope: 'Optic and twin mounts', drum: 'Wide drum', belt: 'Visible belt',
  choke: 'Stepped sleeve', stable: 'Textured foregrip', heavy: 'Thick slotted sleeve',
  mag: 'Larger feed part', match: 'Long barrel with gold ring', quick: 'Quick pull ring',
};

// The lobby owns this in-memory visit record; it is never saved or shared.
export type MuseumVisit = { collection:'weapons' | 'bosses'; boss?:BossMuseumSelection; bossScrollTop?:number };

export default function WeaponMuseum({ visit, save, onEdit, onClose, sfx }: {
  visit: MuseumVisit;
  save: SaveData;
  onEdit: (action: WeaponTuneAction) => GearItem | undefined;
  onClose: () => void;
  sfx: Sfx;
}) {
  const en = useLocale() === 'en';
  const t = (zh: string, english: string) => en ? english : zh;
  const label = (mod: TuneType) => en ? EN_TUNES[mod][0] : TUNE_LABELS[mod];
  const { items, selected } = save.warehouse;
  const [focus, setFocus] = useState(selected.weapon);
  const [view, setView] = useState<'detail' | 'trial'>('detail');
  const [tab, setTab] = useState<'overview' | 'tuning'>('overview');
  const [collection, setCollection] = useState(visit.collection);
  const [boss, setBoss] = useState<BossMuseumSelection>(()=>visit.boss ?? ({
    index:Math.max(0,BOSS_MUSEUM.findIndex(record=>save.defeatedBosses.includes(record.id))),
    angle:'front',
  }));
  const chooseCollection=(next:MuseumVisit['collection'])=>{
    visit.collection=next;
    setCollection(next);
  };
  const chooseBoss=(next:BossMuseumSelection)=>{
    visit.boss=next;
    setBoss(next);
  };
  const catalogueId=useId();
  const backFocus = useRef<HTMLButtonElement>(null);
  const trialEntry = useRef<HTMLButtonElement>(null);
  const lastView = useRef(view);
  const guns = items.filter((item) => gearDef(item.id)?.kind === 'weapon');
  const active = guns.find((item) => sameGear(focus, item)) ?? guns[0];
  const item = active && gearDef(active.id);
  const base = item?.weapon ? WEAPONS[item.weapon] : undefined;
  const mods = gearMods(active);
  const slots = active ? modSlots(active.id) : 0;
  const edit = (action: WeaponTuneAction) => {
    const result = onEdit(action);
    if (result) setFocus(result);
  };
  const scrollArea = useRef<HTMLDivElement | null>(null);
  const onShown = (dialog: HTMLDialogElement) => {
    scrollArea.current = dialog.querySelector<HTMLDivElement>('.lobby-dialog-content');
    if (collection === 'bosses' && scrollArea.current)
      scrollArea.current.scrollTop = visit.bossScrollTop ?? 0;
  };
  const close = () => {
    if (collection === 'bosses' && scrollArea.current) visit.bossScrollTop = scrollArea.current.scrollTop;
    onClose();
  };
  const back = () => {
    if (view === 'trial') setView('detail');
    else close();
  };
  useEffect(() => {
    if (view === lastView.current) return;
    if (view === 'detail' && lastView.current === 'trial') trialEntry.current?.focus();
    else backFocus.current?.focus();
    lastView.current = view;
  }, [view]);

  return (
    <LobbyDialog title={t("博物馆", "Museum")} variant="museum" onClose={close} onCancel={back} onShown={onShown}
      accessory={<>
        {<button ref={backFocus} type="button" className="lobby-button museum-back" onClick={back}>
          {view === 'trial' ? '返回展品' : '返回'}
        </button>}
        {collection==='weapons' && <span className="museum-balance">{t('余额', 'Balance')} <strong>¥{fmtMoney(save.stash)}</strong></span>}
        {view==='detail'&&<div className="museum-collection-tabs" role="tablist" aria-label={t('馆藏类别','Museum collections')}>
          {(['weapons','bosses'] as const).map((id)=><button key={id}
            id={catalogueId+'-'+id} type="button" className="lobby-button"
            role="tab" aria-selected={collection===id} aria-controls={catalogueId+'-panel'} tabIndex={collection===id?0:-1}
            onClick={()=>chooseCollection(id)}
            onKeyDown={event=>{
              if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
              event.preventDefault();
              const next=event.key==='Home'?'weapons':event.key==='End'?'bosses':id==='weapons'?'bosses':'weapons';
              chooseCollection(next);
              document.getElementById(catalogueId+'-'+next)?.focus();
            }}>
            {id==='weapons'?t('武器','Weapons'):t('首领','Bosses')}
          </button>)}
        </div>}
      </>}>
      {view === 'trial' && base ? (
        <MuseumTrial base={base} mods={mods} sfx={sfx} />
      ) : (
        <div id={catalogueId+'-panel'} role="tabpanel" aria-labelledby={catalogueId+'-'+collection}>
        {collection==='bosses' ? <BossMuseum defeated={save.defeatedBosses} value={boss} onPick={chooseBoss} /> : active && item && base ? (
        <div className="museum-browser">
          <SelectionReel label="已收藏武器" activeIndex={guns.indexOf(active)}
            onPick={(index) => setFocus(guns[index])}
            items={guns.map((gear) => {
              const def = gearDef(gear.id)!;
              return { id: `${gear.id}|${modsKey(gearMods(gear))}`, content: <>
                <GearIcon id={gear.id} compact />
                <span title={def.name}><strong>{def.name}</strong><small><WeaponClass id={def.weapon!} /> · ×{gear.count}{sameGear(selected.weapon, gear) && ' · 已配装'}</small>
                {gearLabel(gear) && <small>{en ? gearMods(gear).map(label).join(' · ') : gearLabel(gear)}</small>}</span>
              </> };
            })} />
          <div className="museum-tabs" role="tablist" aria-label={t("武器展品", "Exhibit tabs")}>
            {(['overview', 'tuning'] as const).map((id) => (
              <button key={id} id={'museum-tab-' + id} type="button" className="lobby-button"
                role="tab" aria-selected={tab === id} aria-controls="museum-tab-panel" tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)}
                onKeyDown={(event) => {
                  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === 'Home' ? 'overview' : event.key === 'End' ? 'tuning'
                    : id === 'overview' ? 'tuning' : 'overview';
                  setTab(next);
                  document.getElementById('museum-tab-' + next)?.focus();
                }}>
                {id === 'overview' ? t('概览', 'Overview') : t('改装', 'Tuning')}
              </button>
            ))}
          </div>
          <div className="museum-layout museum-tab-layout" id="museum-tab-panel" role="tabpanel" aria-labelledby={'museum-tab-' + tab}>
            {tab === 'overview' ? (
              <section className="museum-exhibit" aria-label="展品预览">
                <header>
                  <h3>{base.name}</h3>
                  <p style={{ color: RARITY_COLORS[base.rarity] }}>{RARITY_NAMES[base.rarity]} · <WeaponClass id={base.id} />{sameGear(selected.weapon, active) && ' · 已配装'}</p>
                  {(() => {
                    const coat = bossExclusiveWeaponMeta(base.id);
                    if (!coat) return null;
                    return (
                      <p className="flex items-center gap-1.5 text-xs text-[#ffe396]">
                        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                          {coat.coatingPalette.map((hex) => <span key={hex} className="inline-block size-2.5 rounded-full border border-white/30" style={{ backgroundColor: hex }} />)}
                        </span>
                        <span>{en ? `Boss Exclusive · ${coat.coatingEn}` : `${ENEMIES[coat.bossId]?.name ?? '首领'}专属 · ${coat.coatingZh}`}</span>
                      </p>
                    );
                  })()}
                </header>
                <div className="museum-stage">
                  <GunPreview3D weaponId={base.id} mods={mods} className="museum-gun" wideFraming />
                  <GearIcon id={base.id} label={base.name} className="exhibit-badge" />
                  <button ref={trialEntry} className="museum-trial-entry" type="button" onClick={() => setView('trial')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
                    </svg>
                    试射
                  </button>
                </div>
                <WeaponStats base={base} tuned={modWeapon(base, mods)} />
              </section>
            ) : (
              <section className="museum-tuning" aria-label="改装台">
                <header>
                  <div className="museum-tune-heading">
                    <h3>改装台</h3>
                    <button className="museum-reset" type="button" disabled={!mods.length}
                      onClick={() => edit({ type: 'resetTunes', gear: active })}>一键重置</button>
                  </div>
                  <p aria-live="polite">槽位 {mods.length}/{slots} · 余额 ¥{fmtMoney(save.stash)}</p>
                  <p>卸下或重置不退款，重新安装需付费。</p>
                </header>
                <div className="museum-tune-list scroll-y">
                  {tunesForWeapon(active.id).map((mod) => {
                    const installed = mods.includes(mod);
                    const price = tuningPrice(item, mod);
                    return (
                      <div className="museum-tune-option" key={mod}>
                    <button type="button" className="museum-tune"
                      disabled={!installed && (mods.length >= slots || save.stash < price)}
                      aria-label={(installed ? t('卸下', 'Remove ') : t('安装', 'Install ')) + label(mod)}
                      aria-describedby={'museum-mod-' + mod}
                      onClick={() => edit({ type: installed ? 'untune' : 'tune', gear: active, mod })}>
                      <strong>{label(mod)}</strong>
                      <span className="museum-tune-state">{installed ? '卸下' : mods.length >= slots ? '槽位已满' : save.stash < price ? '余额不足' : '安装'} · ¥{fmtMoney(price)}</span>
                    </button>
                    <p id={'museum-mod-' + mod} className="museum-tune-note">
                      {en ? EN_TUNES[mod][1] : TUNE_DESCS[mod]}{GUN_MOD_PARTS[mod] && <span className="museum-part"> · {t('外观', 'Appearance')} · {en ? EN_PARTS[mod] : GUN_MOD_PARTS[mod]}</span>}
                    </p>
                  </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="museum-empty">
          <h3>{t('展柜还是空的','No weapons collected')}</h3>
          <p>{t('从行动中带回一把武器，或在仓库的商店购买，武器就会出现在这里。','Extract with a weapon or buy one in the shop to add it here.')}</p>
        </div>
        )}
        </div>
      )}
    </LobbyDialog>
  );
}
