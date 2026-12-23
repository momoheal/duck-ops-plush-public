import FeltSelect from './FeltSelect';
import { useLayoutEffect, useRef, useState } from 'react';
import { translate, useLocale } from '../i18n';
import { weaponIdentity } from '../game/weapon-identity';
import { EN_TUNES } from '../game/weapon-tuning-en';
import './weapon-tuning-feed.css';
import { fmtMoney, RARITY_NAMES, WEAPONS, weaponPassiveLabel, weaponTrait } from '../game/data';
import type { SaveData } from '../game/storage';
import {
  feedTuneConflict, gearDef, gearMods, modSlots, modWeapon, sameGear, TUNE_DESCS, TUNE_LABELS, tuningPrice, tunesForWeapon,
  signatureCombo, weaponCombo, type GearItem, type TuneType, type WeaponTuneAction,
} from '../game/warehouse';
import GearIcon from './GearIcon';
import WeaponClass from './WeaponClass';
import GunPreview3D from './GunPreview3D';
import LobbyDialog from './LobbyDialog';
import WeaponStats from './WeaponStats';

const FEED_PARTS = new Set<TuneType>(['mag', 'quick', 'drum', 'belt']);

export default function WeaponTuning({ gear, save, onEdit, onClose }: {
  gear: GearItem;
  save: SaveData;
  onEdit: (action: WeaponTuneAction) => GearItem | undefined;
  onClose: () => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const lx = (zh: string, english: string) => en ? english : zh;
  const label = (mod: TuneType) => en ? EN_TUNES[mod][0] : TUNE_LABELS[mod];
  const detail = (mod: TuneType) => en ? EN_TUNES[mod][1] : TUNE_DESCS[mod];
  const money = (value: number) => en ? value.toLocaleString('en-US') + ' coins' : '¥' + fmtMoney(value);
  const [focus, setFocus] = useState(gear);
  const [notice, setNotice] = useState('');
  const [partIndex, setPartIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const pendingScroll = useRef<{ node: HTMLElement; top: number }[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const { node, top } of pendingScroll.current) {
      if (node.isConnected) node.scrollTop = top;
    }
    pendingScroll.current = [];
  }, [focus, notice]);
  const active = save.warehouse.items.find((item) => sameGear(focus, item));
  const item = active && gearDef(active.id);
  const base = item?.weapon ? WEAPONS[item.weapon] : undefined;
  const mods = gearMods(active);
  const slots = active ? modSlots(active.id) : 0;
  const combo = weaponCombo(mods, base?.id);
  const signature = base && weaponIdentity(base.id, locale);
  const recipe = base && signatureCombo(base.id);
  const choices = active ? tunesForWeapon(active.id) : [];
  const page = Math.min(partIndex, Math.max(0, choices.length - 1));
  const edit = (action: WeaponTuneAction) => {
    pendingScroll.current = [];
    const dialogBody = stage.current?.closest<HTMLElement>('.lobby-dialog-content');
    for (const node of [dialogBody, stage.current?.querySelector<HTMLElement>('.weapon-tuning-options'),
      stage.current?.querySelector<HTMLElement>('.weapon-tuning-grid')]) {
      if (node) pendingScroll.current.push({ node, top: node.scrollTop });
    }
    const updated = onEdit(action);
    if (!updated) {
      setNotice(lx('未改动。请检查余额或库存。', 'No change. Check your balance or stock.'));
      return;
    }
    setFocus(updated);
    const replaced = action.type === 'tune' ? feedTuneConflict(mods, action.mod) : undefined;
    if (action.type === 'resetTunes') setNotice(lx('所有改装已卸下。', 'All parts removed.'));
    else if (action.type === 'untune') setNotice(lx('已卸下 ', 'Removed ') + label(action.mod));
    else if (replaced) setNotice(lx('已替换为 ', 'Swapped to ') + label(action.mod));
    else setNotice(lx('已安装 ', 'Installed ') + label(action.mod));
  };

  return (
    <LobbyDialog variant="tuning" title={lx("武器改装","Weapon tuning")} onClose={onClose}>
      {active && item && base ? (
        <div className="weapon-tuning" ref={stage} onClick={event => event.stopPropagation()}
          onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); }}>
          <section className="weapon-tuning-preview glass-panel" data-notes={showNotes} aria-label={lx("武器预览","Weapon preview")}>
            <header>
              <h3>{translate(base.name)}</h3>
              <p>{translate(RARITY_NAMES[base.rarity])} · <WeaponClass id={base.id} /></p>
              <button className="tuning-notes-toggle lobby-button" type="button" aria-pressed={showNotes} onClick={() => setShowNotes(v => !v)}>
                {showNotes ? lx('展示', 'Model') : lx('特性', 'Traits')}
              </button>
            </header>
            <div className="weapon-tuning-stage">
              <GearIcon id={active.id} className="weapon-tuning-fallback" />
              <GunPreview3D weaponId={base.id} mods={mods} className="weapon-tuning-gun museum-gun" />
            </div>
            <WeaponStats base={base} tuned={modWeapon(base, mods)} />
            <div className="weapon-tuning-notes">
              {signature
                ? <p className="weapon-tuning-signature"><strong>{signature.name}</strong> {signature.description}</p>
                : <p className="weapon-tuning-trait">{translate(weaponTrait(base.id) || weaponPassiveLabel(base.id) || '')}</p>}
              {combo && <p className="weapon-tuning-trait">{translate(combo.name)} · {translate(combo.desc)}</p>}
              {!combo && recipe && <p className="weapon-tuning-trait">{translate(recipe.combo.name)} · {recipe.needs.map(label).join(' + ')}</p>}
            </div>
          </section>
          <section className="weapon-tuning-options" aria-label={lx("改装列表","Tuning options")}>
            <header className="weapon-tuning-summary">
              <div>
                <strong aria-live="polite">{lx('槽位', 'Slots')} {mods.length}/{slots} · {money(save.stash)}</strong>
                <p>{lx('供弹件限装一件。卸下或替换不退款。', 'One feed part at a time. Removal and replacement are nonrefundable.')}</p>
                <p className="weapon-tuning-feedback" role="status">{notice || lx('可在本页继续安装或卸下。', 'Keep installing or removing parts here.')}</p>
              </div>
              <button className="lobby-button" type="button" aria-disabled={!mods.length}
                onClick={() => { if (mods.length) edit({ type: 'resetTunes', gear: active }); }}>{lx('一键重置', 'Reset all')}</button>
            </header>
            {!!choices.length && (
              <nav className="tuning-pager" aria-label={lx('改装零件翻页', 'Browse tuning parts')}>
                <button type="button" className="lobby-button" aria-label={lx('上一项', 'Previous part')} disabled={!page}
                  onClick={() => setPartIndex(page - 1)}>‹</button>
                <FeltSelect field="tuning-part" label={lx('选择零件','Choose part')} value={page}
                  onChange={setPartIndex} choices={choices.map((part,value)=>({value,label:(value+1)+'/'+choices.length+' · '+label(part)}))}/>
                <button type="button" className="lobby-button" aria-label={lx('下一项', 'Next part')} disabled={page + 1 >= choices.length}
                  onClick={() => setPartIndex(page + 1)}>›</button>
              </nav>
            )}
            <ul className="weapon-tuning-grid">
              {choices.map((mod, index) => {
                const installed = mods.includes(mod);
                const price = tuningPrice(item, mod);
                const replaced = !installed && feedTuneConflict(mods, mod);
                const full = !replaced && mods.length >= slots;
                const swapNote = replaced ? lx('替换 ' + label(replaced), 'Replaces ' + label(replaced)) : '';
                const verb = installed ? lx('卸下', 'Remove') : replaced ? lx('替换', 'Swap') : lx('安装', 'Install');
                const canAfford = save.stash >= price;
                return (
                  <li key={mod} className="weapon-tuning-mod" data-current={index === page} data-mod={mod} data-installed={installed}>
                    <div className="weapon-tuning-mod-heading">
                      <strong>{label(mod)}</strong>
                      {FEED_PARTS.has(mod) && <span>{lx('供弹槽', 'Feed slot')}</span>}
                    </div>
                    <div className="weapon-tuning-mod-copy">
                      <p>{detail(mod)}</p>
                      {(mod === 'drum' || mod === 'overload') && <p className="weapon-tuning-risk">
                        {lx('0.8 秒自动恢复，按换弹可加快，不耗弹。', 'Clears in 0.8 s; reload clears faster. No ammo spent.')}
                        {mods.includes(mod === 'drum' ? 'overload' : 'drum') && ' ' + lx('叠加上限 10%。', 'Combined risk caps at 10%.')}
                      </p>}
                      {swapNote && <p className="weapon-tuning-swap-note">{swapNote}</p>}
                    </div>
                    <button type="button" className="lobby-button" aria-disabled={!installed && (full || !canAfford)}
                      aria-label={[verb, label(mod), !installed && money(price), swapNote].filter(Boolean).join(' · ')}
                      onClick={() => {
                        if (installed || (!full && canAfford)) edit({ type: installed ? 'untune' : 'tune', gear: active, mod });
                      }}>
                      <span>{installed ? lx('已装 · 卸下', 'Fitted · Remove') : full ? lx('槽位已满', 'Slots full') : !canAfford ? lx('余额不足', 'Low funds') : verb}</span>
                      {!installed && <span className="font-num">{money(price)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      ) : <p className="armory-empty">{lx('仓库已没有这件装备', 'This item is no longer in storage.')}</p>}
    </LobbyDialog>
  );
}
