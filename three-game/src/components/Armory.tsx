import FeltSelect from './FeltSelect';
import { useEffect, useRef, useState } from 'react';
import {
  ARMORS, ITEM_BANDAGE, ITEM_MEDKIT, RARITY_COLORS, RARITY_NAMES, THROWABLE_IDS, THROWABLES,
  WEAPONS, characterArmor, fmtMoney, getCharacter,
  weaponCategory, weaponItem, weaponPassiveLabel, weaponTrait,
  type ItemDef,
} from '../game/data';
import type { SaveData } from '../game/storage';
import {
  ARMOR_TUNE_DESCS, ARMOR_TUNE_LABELS, ARMOR_TUNE_TAGS, ARMOR_TUNE_TYPES, CONSUMABLE_LIMITS,
  armorModsOf, armorModSlots, armorValue, consumableCount,
  gearDef, gearLabel, gearMods, gearSellPrice, gunWithMods, modSlots, modsKey, normalizeConsumables,
  normalizeSupplies, sameGear, supplySellPrice, tuningPrice, weaponCombo,
  type ArmorTuneType, type ConsumableLoadout, type GearItem, type SupplyKey, type WeaponTuneAction,
} from '../game/warehouse';
import LobbyDialog from './LobbyDialog';
import PageControls from './PageControls';
import { translate, useLocale } from '../i18n';
import { cn } from '../utils/cn';
import GearIcon from './GearIcon';
import WeaponClass from './WeaponClass';
import GunPreview3D from './GunPreview3D';
import ArmorPreview3D from './ArmorPreview3D';
import WeaponStats from './WeaponStats';
import WeaponTuning from './WeaponTuning';
import './armory-purchase.css';
import { weaponIdentity } from '../game/weapon-identity';
import { bossExclusiveWeaponMeta, isBossExclusiveWeapon } from '../game/boss-weapons';
import { ENEMIES } from '../game/data';
import { supplyIcon } from '../game/supply-icons';

import type { TalentPurchase } from '../game/talent-purchases';

export type WarehouseAction =
  | TalentPurchase
  | { type: 'select'; slot: 'weapon' | 'armor'; gear?: GearItem }
  | { type: 'setConsumables'; value: ConsumableLoadout }
  | { type: 'consumable'; key: SupplyKey; delta: number }
  | { type: 'buy'; id: string; quantity?: number; equip?: boolean }
  | { type: 'buyAndPack'; value: ConsumableLoadout; maxCost: number }
  | { type: 'sell'; target: { kind: 'gear'; gear: GearItem } | { kind: 'supply'; key: SupplyKey } }
  | WeaponTuneAction
  | { type: 'tuneArmor'; gear: GearItem; mod: ArmorTuneType };

// Newly added guns surface first so players can spot them on the first shop page.
const NEW_GUN_IDS = new Set(['w_petalFan', 'w_moonBeacon', 'w_mintRay', 'w_ribbonKoi', 'w_honeyHummer', 'w_bubbleWhale', 'w_mendBunny', 'w_starLoom', 'w_glock', 'w_magnum', 'w_aug', 'w_famas', 'w_qbz']);
// Boss-exclusive and red-tier guns are boss trophies and never appear in the shop.
const shopCatalog: ItemDef[] = [
  ...Object.keys(WEAPONS).filter((id) => WEAPONS[id].rarity < 5 && !isBossExclusiveWeapon(id)).map(weaponItem),
  ...ARMORS.filter(item=>item.rarity<5),
].sort((a, b) => {
  const an = NEW_GUN_IDS.has(a.id) ? 0 : 1;
  const bn = NEW_GUN_IDS.has(b.id) ? 0 : 1;
  return an - bn || a.value - b.value;
});
type Tab = 'owned' | 'supplies' | 'shop';
type SortBy = 'value' | 'rarity' | 'name';
const CATEGORIES = ['全部', '手枪', '冲锋枪', '霰弹枪', '突击步枪', '精确射手', '狙击枪', '机枪', '发射器', '毛绒玩具', '护甲'];
const CATEGORY_EN = ['All gear','Pistols','SMGs','Shotguns','Assault rifles','Marksman rifles','Sniper rifles','Machine guns','Launchers','Plush toys','Armor'];
const SHOP_FILTERS = ['全部', '武器', '护甲'] as const;
type ShopFilter = typeof SHOP_FILTERS[number];

// Keep the same item selected as the drawer changes shape on rotation.
function counterLayout() {
  if (!matchMedia('(orientation: landscape) and (min-width: 540px)').matches) return 'stacked';
  return matchMedia('(max-height: 650px), (max-width: 800px)').matches ? 'compact' : 'wide';
}

function PurchaseLine({id, name, price, stock, stash, onBuy, english, equip, equipped, onEquipExisting, supplyPack}: {
  id: string; name: string; price: number; stock: number; stash: number;
  english: boolean; onBuy: (action: WarehouseAction) => GearItem | undefined;
  equip?: boolean; equipped?: boolean; onEquipExisting?: () => void;
  supplyPack?: {carried:number; room:number};
}) {
  const [quantity, setQuantity] = useState(1);
  const [receipt, setReceipt] = useState<{quantity:number; total:number; equipped:boolean}>();
  const pending = useRef<{stock:number;stash:number;quantity:number; equipped:boolean}|undefined>(undefined);
  const max = Math.min(99,Math.floor(stash/Math.max(1,price)));
  const count = Math.min(quantity,Math.max(1,max));
  const total = price*count;
  const packCount=supplyPack?Math.min(count,supplyPack.room):0;
  const attach=!!equip || packCount>0;
  const canBuy = max >= count;
  const l = (zh:string,en:string) => english ? en : zh;
  const money = (value:number) => english ? value.toLocaleString('en-US')+' coins' : '¥'+value.toLocaleString('zh-CN');
  useEffect(()=>{
    const previous=pending.current;
    if (!previous || stock <= previous.stock || stash >= previous.stash) return;
    pending.current=undefined;
    setReceipt({quantity:Math.min(previous.quantity,stock-previous.stock),total:previous.stash-stash,equipped:previous.equipped});
  },[stock,stash]);
  return <div className="armory-purchase-v2" data-purchase-id={id} data-buy-equip={!!equip} data-equipped={!!equipped}>
    <dl className="armory-purchase-metrics">
      <div><dt>{l('当前在库','In stock')}</dt><dd data-stock={stock}>{stock}</dd></div>
      <div><dt>{l('本次购买','Buying')}</dt><dd data-quantity={count}>{canBuy ? count : 0}</dd></div>
      <div><dt>{l('购买后在库','After purchase')}</dt><dd>{stock+(canBuy?count:0)}</dd></div>
    </dl>
    <div className="armory-purchase-controls">
      <div className="armory-buy-stepper" role="group" aria-label={l('购买数量','Purchase quantity')}>
        <button className="armory-step" type="button" aria-label={l('减少购买数量','Decrease quantity')} disabled={count<=1} onClick={()=>setQuantity(count-1)}>−</button>
        <button className="armory-step" type="button" aria-label={l('增加购买数量','Increase quantity')} disabled={count>=max} onClick={()=>setQuantity(count+1)}>+</button>
      </div>
      <button type="button" className="armory-primary" disabled={!canBuy}
        aria-label={l('购买 '+name,'Buy '+name)+' ×'+count}
        onClick={()=>{pending.current={stock,stash,quantity:count,equipped:attach};onBuy({type:'buy',id,quantity:count,equip:attach});}}>
        {canBuy ? (equip?l('买入并装备 ×','Buy & equip ×'):packCount?l('买入并携带 ×','Buy & pack ×'):l('买入 ×','Buy ×'))+count+' · '+money(total) : l('余额不足','Not enough coins')}
      </button>
    </div>
    {supplyPack&&<small className="armory-supply-pack-note">{l('购买后携带','Packed after purchase')} {supplyPack.carried+(canBuy?packCount:0)} · {l('多余存仓库','Extra goes to warehouse')}</small>}
    {equip && onEquipExisting && <button type="button" className="armory-quiet armory-equip-stock" disabled={equipped} onClick={onEquipExisting}>{equipped?l('✓ 已装备本次出击','✓ Equipped for raid'):l('装备已有库存 · 免费','Equip owned · Free')}</button>}
    <p className="armory-purchase-receipt" data-purchase-receipt={!!receipt} role="status">
      {receipt ? l('刚买入 ×','Just bought ×')+receipt.quantity+' · '+(receipt.equipped?(supplyPack?l('✓ 已携带 · ','✓ Packed · '):l('✓ 已装备 · ','✓ Equipped · ')):'')+l('已付 ','Paid ')+money(receipt.total) : l('单价 ','Each ')+money(price)}
    </p>
  </div>;
}

export default function Armory({ save, onAction, onClose, mode, initialTab = 'owned', initialCategory }: {
  save: SaveData;
  onAction: (action: WarehouseAction) => GearItem | undefined;
  onClose: () => void;
  initialTab?: Tab;
  initialCategory?: ShopFilter | '补给';
  mode: 'inventory' | 'loadout';
}) {
  const [tab, setTab] = useState<Tab>(initialCategory === '补给' ? 'supplies' : initialTab);
  const [category, setCategory] = useState('全部');
  const [inspectArmor3D, setInspectArmor3D] = useState(false);
  const [shopFilter, setShopFilter] = useState<ShopFilter>(initialCategory === '补给' ? '全部' : initialCategory ?? (initialTab === 'shop' ? '武器' : '全部'));
  const [sort, setSort] = useState<SortBy>('value');
  const [shopSelection, setShopSelection] = useState<string | null>(null);
  const [inspected, setInspected] = useState<GearItem>();
  const [ownedPage, setOwnedPage] = useState(0);
  const [supplyIndex, setSupplyIndex] = useState(0);
  const [layout, setLayout] = useState(counterLayout);
  const compact = layout === 'compact';
  const shelf = layout !== 'stacked';
  useEffect(() => {
    const resize = () => setLayout(counterLayout());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const [tuning, setTuning] = useState<GearItem>();
  const tunedReturn = useRef<GearItem | undefined>(undefined);
  const editing = mode === 'loadout';
  const english = useLocale() === 'en';
  const body = useRef<HTMLDivElement>(null);
  const { items, selected } = save.warehouse;
  const supplies = normalizeSupplies(save.warehouse.supplies);
  const character = getCharacter(save.characterId);
  const gun = items.find((item) => sameGear(selected.weapon, item));
  const armor = items.find((item) => sameGear(selected.armor, item));
  const equippedSlots = [{ slot: 'weapon' as const, item: gun }, { slot: 'armor' as const, item: armor }];
  const carrying = normalizeConsumables(selected.consumables);
  const throwableTotal = THROWABLE_IDS.reduce((sum, id) => sum + (carrying.throwables[id] ?? 0), 0);
  const supplyRows: { key: SupplyKey; name: string; count: number; carried: number; max: number; price: number; desc: string }[] = [
    { key: 'bandages', name: '绷带', count: supplies.bandages, carried: carrying.bandages, max: CONSUMABLE_LIMITS.bandages, price: ITEM_BANDAGE.value, desc: '治疗 40 点生命' },
    { key: 'medkits', name: '急救针', count: supplies.medkits, carried: carrying.medkits, max: CONSUMABLE_LIMITS.medkits, price: ITEM_MEDKIT.value, desc: '治疗 90 点生命' },
    ...THROWABLE_IDS.map((id) => ({
      key: id as SupplyKey, name: THROWABLES[id].name,
      count: supplies.throwables[id] ?? 0, carried: carrying.throwables[id] ?? 0,
      max: CONSUMABLE_LIMITS.perThrowable, price: THROWABLES[id].value, desc: THROWABLES[id].desc,
    })),
  ];
  const tabs: { id: Tab; label: string }[] = [
    { id: 'owned', label: '装备' },
    { id: 'supplies', label: '药品与投掷物' },
    { id: 'shop', label: '商店' },
  ];

  const ownedRows = items.filter((item) => {
    const def = gearDef(item.id);
    if (!def) return false;
    const c = def.kind === 'armor' ? '护甲' : weaponCategory(def.weapon ?? '');
    return category === '全部' || c === category;
  }).sort((a, b) => {
    const da = gearDef(a.id)!, db = gearDef(b.id)!;
    if (sort === 'name') return da.name.localeCompare(db.name, 'zh');
    if (sort === 'rarity') return db.rarity - da.rarity || db.value - da.value;
    return db.value - da.value;
  });
  const visibleCount = compact && editing ? 3 : 4;
  const ownedPages = Math.ceil(ownedRows.length / visibleCount);
  const displayedPage = Math.min(ownedPage, Math.max(0, ownedPages - 1));
  const visibleOwned = ownedRows.slice(displayedPage * visibleCount, (displayedPage + 1) * visibleCount);

  const inspectedGear = visibleOwned.find((item) => sameGear(inspected, item)) ?? visibleOwned[0];
  const shopRows = shopCatalog.filter((def) => {
    if (shopFilter === '全部') return true;
    return shopFilter === '护甲' ? def.kind === 'armor' : def.kind !== 'armor';
  });
  const shopPageSize = 4;
  const supplyPage = Math.floor(supplyIndex / shopPageSize);
  const shopIndex = Math.max(0, shopRows.findIndex((row) => row.id === shopSelection));
  const shopPage = Math.floor(shopIndex / shopPageSize);
  const shopItem = shopRows[shopIndex];
  const shopWeapon = shopItem?.weapon ? WEAPONS[shopItem.weapon] : undefined;
  const shopSlot = shopItem?.kind==='armor'?'armor':'weapon';
  const shopOwned = items.find(item=>item.id===shopItem?.id);
  const shopEquipped = selected[shopSlot]?.id===shopItem?.id;
  const ownedCount = (id: string) => items.reduce((count, item) => count + (item.id === id ? item.count : 0), 0);


  function openTab(next: Tab) {
    if (next === tab) return;
    setTab(next);
    body.current?.parentElement?.scrollTo(0, 0);
  }

  function openWeaponShop() {
    setShopFilter('武器');
    openTab('shop');
  }

  if (tuning) return <WeaponTuning gear={tuning} save={save} onEdit={action => {
    const updated = onAction(action);
    if (updated) tunedReturn.current = updated;
    return updated;
  }} onClose={() => {
    const updated = tunedReturn.current;
    tunedReturn.current = undefined;
    if (updated) {
      // A tuned copy may sort onto another page, while the old copy can still exist.
      const index = ownedRows.findIndex(item => sameGear(item, updated));
      if (index >= 0) { setInspected(updated); setOwnedPage(Math.floor(index / visibleCount)); }
    }
    setTuning(undefined);
  }} />;

  const gearFilters = (
    <div className="armory-filters" aria-label="装备筛选" role="group">
      {editing || compact ? (
        <FeltSelect field="wardrobe-category" label={english?'Item category':'装备分类'} value={category}
          onChange={next=>{setCategory(next);setOwnedPage(0);}}
          choices={CATEGORIES.map((value,i)=>({value,label:english?CATEGORY_EN[i]??value:i===0?'全部装备':value}))}/>
      ) : CATEGORIES.map((c) => (
        <button key={c} type="button" aria-pressed={category === c} className="armory-filter" onClick={() => { setCategory(c); setOwnedPage(0); }}>{c}</button>
      ))}
      <FeltSelect field="wardrobe-sort" className="ml-auto" label={english?'Sort by':'排序方式'}
        value={sort} onChange={next=>{setSort(next);setOwnedPage(0);}}
        choices={[
          {value:'value',label:english?'By value':'按价值'},
          {value:'rarity',label:english?'By rarity':'按稀有度'},
          {value:'name',label:english?'By name':'按名称'},
        ] as const}/>
    </div>
  );

  return (
    <LobbyDialog variant="armory" title={editing ? (english?'Loadout shop':'配装商店') : (english?'Warehouse':'仓库')} onClose={onClose}
      accessory={<span className="armory-balance" aria-live="polite"><span>可用余额</span><strong className="font-num">¥{fmtMoney(save.stash)}</strong></span>}
      toolbar={
        <div className="armory-toolbar" data-counter={layout}>
          <nav className="armory-tabs" aria-label={editing ? (english?'Loadout sections':'配装分区') : (english?'Warehouse sections':'仓库分区')}>
            {tabs.map((t) => (
              <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => openTab(t.id)}
                aria-label={compact && t.id === 'supplies' ? translate(t.label) : undefined}>
                {compact && t.id === 'supplies' ? (english ? 'Supplies' : '补给') : t.label}
              </button>
            ))}
          </nav>
          {compact && tab === 'owned' && !!items.length && gearFilters}
          {tab === 'shop' && (
            <div className="armory-shop-filters" aria-label="商店筛选" role="group">
              {SHOP_FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={shopFilter === f} className="armory-filter" onClick={() => setShopFilter(f)}>{f}</button>
              ))}
            </div>
          )}
        </div>
      }>
      <div className="armory-body" data-tab={tab} data-counter={layout} data-editing={editing} data-empty={tab === 'owned' && !items.length} ref={body}>
        {editing && tab === 'owned' && (
          <details className="armory-loadout" aria-label="本次配装">
            <summary className="armory-loadout-heading">
              <h3>本次配装</h3>
              <span>携带药品/投掷物 ×{consumableCount(carrying)}</span>
            </summary>
            <ul className="armory-slots">
              {equippedSlots.map(({ slot, item }) => (
                <li className="armory-slot" key={slot}>
                  {item && <GearIcon id={item.id} className="size-10 shrink-0" />}
                  <div className="min-w-0">
                    <div className="armory-slot-label">{slot === 'weapon' && item
                      ? <WeaponClass id={gearDef(item.id)!.weapon!} /> : slot === 'weapon' ? '武器' : '护甲'}</div>
                    <div className="armory-slot-value truncate">{item ? gearDef(item.id)?.name : '未配装'}</div>
                    {item && gearLabel(item) && <span className="block truncate text-[11px] text-[#a9d5cf]">{gearLabel(item)}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )}
        {tab === 'supplies' ? (
          <div className={shelf ? 'shop-browser supply-counter' : 'space-y-2'}>
            {shelf && <section className="shop-list-panel" aria-label={english ? 'Supplies' : '补给'}>
              <h3 className="shop-list-heading">{english ? 'Choose an item' : '选择商品'}</h3>
              <ul className="shop-product-list">
                {supplyRows.slice(supplyPage * shopPageSize, (supplyPage + 1) * shopPageSize).map((row, i) => {
                  const index = supplyPage * shopPageSize + i;
                  return <li key={row.key}>
                    <button type="button" className="lobby-button shop-product"
                      aria-pressed={supplyIndex === index} onClick={() => setSupplyIndex(index)}>
                      <img className="size-9 shrink-0" src={supplyIcon(row.key)} alt="" />
                      <span>
                        <strong>{row.name}</strong>
                        <small className="gear-meta">
                          <span>{english ? 'Coins ' : '¥'}{fmtMoney(row.price)}</span>
                          <span>{english ? 'Stock' : '在库'} ×{row.count}</span>
                          <span className="supply-carried">{english ? 'Carrying' : '携带'} {row.carried}</span>
                        </small>
                      </span>
                    </button>
                  </li>;
                })}
              </ul>
              <PageControls page={supplyPage} pages={Math.ceil(supplyRows.length / shopPageSize)}
                onPage={page => setSupplyIndex(page * shopPageSize)} />
            </section>}
            {editing && !shelf && <p className="text-xs leading-relaxed text-white/65">{english
              ? `Selected supplies are deducted on deployment. Supplies you extract turn into coins, not stock. Carry up to ${CONSUMABLE_LIMITS.totalThrowables} throwables; warehouse stock is unlimited.`
              : `出击时扣除所选库存。成功撤离后，带回的补给折成金币，不补回库存。投掷物最多携带 ${CONSUMABLE_LIMITS.totalThrowables} 个，库存无上限。`}</p>}
            <ul className="armory-supply-grid grid gap-2 sm:grid-cols-2">
              {(shelf ? [supplyRows[supplyIndex]] : supplyRows).map((row) => {
                const noStock = row.count <= row.carried;
                const atMax = row.carried >= row.max || (row.key !== 'bandages' && row.key !== 'medkits' && throwableTotal >= CONSUMABLE_LIMITS.totalThrowables);
                return (
                  <li key={row.key} className="space-y-2 rounded-lg border border-white/10 bg-black/15 p-2.5">
                    <div className="supply-intro flex items-center gap-2">
                      <img className="size-11 shrink-0" src={supplyIcon(row.key)} alt="" />
                      <span className="min-w-0 flex-1">
                        <span className="armory-supply-caption text-sm font-bold text-[#ffe183]">
                          <span>{row.name}</span>
                          <span className="font-num text-xs text-white/60">{english ? 'Carrying' : '携带'} {row.carried}</span>
                        </span>
                        <span className="block text-xs text-white/60">{row.desc}</span>
                        {editing && shelf && <span className="supply-hint">{english
                          ? `Supplies cash out on extraction. Up to ${CONSUMABLE_LIMITS.totalThrowables} throwables.`
                          : `撤离后补给折现。投掷物最多 ${CONSUMABLE_LIMITS.totalThrowables} 个。`}</span>}
                      </span>
                    </div>
                    <PurchaseLine id={row.key} name={row.name} price={row.price} stock={row.count} stash={save.stash} onBuy={onAction} english={english} supplyPack={editing?{carried:row.carried,room:Math.max(0,Math.min(row.max-row.carried,row.key==='bandages'||row.key==='medkits'?Infinity:CONSUMABLE_LIMITS.totalThrowables-throwableTotal))}:undefined} />
                    <div className="supply-actions flex flex-wrap items-center gap-1.5">
                      <button type="button" className="armory-quiet armory-sell" disabled={row.count <= 0} onClick={() => onAction({ type: 'sell', target: { kind: 'supply', key: row.key } })}>卖出 ¥{fmtMoney(supplySellPrice(row.key))}</button>
                      {editing && <span className="ml-auto flex items-center gap-1">
                        {shelf && <span>{english ? 'Carry' : '携带'}</span>}
                        <button type="button" aria-label={english ? `Carry fewer: ${translate(row.name)}` : `减少携带${row.name}`} className="armory-step" disabled={row.carried <= 0} onClick={() => onAction({ type: 'consumable', key: row.key, delta: -1 })}>−</button>
                        <span className="font-num min-w-5 text-center text-sm tabular-nums">{row.carried}</span>
                        <button type="button" aria-label={english ? `Carry more: ${translate(row.name)}` : `增加携带${row.name}`} className="armory-step" disabled={noStock || atMax} onClick={() => onAction({ type: 'consumable', key: row.key, delta: 1 })}>+</button>
                      </span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : tab === 'shop' ? (
          <div className="shop-browser">
            {shopItem && <section className="shop-detail glass-panel" aria-label={english ? 'Item details' : '商品详情'}>
              <div className="shop-exhibit">
                {shopWeapon
                  ? <GunPreview3D weaponId={shopWeapon.id} className="museum-gun" wideFraming />
                  : inspectArmor3D ? <ArmorPreview3D armorId={shopItem.id} className="museum-gun" />
                  : <GearIcon id={shopItem.id} label={shopItem.name} className="shop-armor-render" />}
                {!shopWeapon && <button className="armory-quiet armor-view-toggle" type="button" aria-pressed={inspectArmor3D}
                  aria-label={english ? '3D preview' : '3D 预览'} onClick={() => setInspectArmor3D(!inspectArmor3D)}>3D</button>}
              </div>
              <div className="shop-intel">
                <h3 title={shopItem.name}>{shopItem.name}</h3>
                <p style={{ color: RARITY_COLORS[shopItem.rarity] }}>
                  {shopWeapon && <><WeaponClass id={shopWeapon.id} /> · </>}
                  {RARITY_NAMES[shopItem.rarity]}
                </p>
                {shopWeapon ? <WeaponStats base={shopWeapon} tuned={shopWeapon} /> : <p>护甲 {shopItem.armor}</p>}
              </div>
              <PurchaseLine key={shopItem.id} id={shopItem.id} name={shopItem.name} price={shopItem.value} stock={ownedCount(shopItem.id)} stash={save.stash} onBuy={onAction} english={english} equip={editing} equipped={shopEquipped} onEquipExisting={shopOwned?()=>onAction({type:'select',slot:shopSlot,gear:shopOwned}):undefined} />
            </section>}
            <section className="shop-list-panel" aria-label={english ? 'Shop items' : '商店商品'}>
              <h3 className="shop-list-heading">{english ? 'Choose an item' : '选择商品'}</h3>
              <ul className="shop-product-list">
                {shopRows.slice(shopPage * shopPageSize, (shopPage + 1) * shopPageSize).map((def) => (
                  <li key={def.id}>
                    <button type="button" className="lobby-button shop-product"
                      aria-pressed={def.id === shopItem?.id} onClick={() => setShopSelection(def.id)}>
                      <GearIcon id={def.id} compact className="size-8 shrink-0" />
                      <span title={def.name}>
                        <strong>{def.name}{NEW_GUN_IDS.has(def.id) && <em className="shop-new-tag">{english ? 'New' : '新'}</em>}</strong>
                        <small className="gear-meta">
                          {def.weapon && <WeaponClass id={def.weapon} />}
                          <span>{english ? 'Coins ' : '¥'}{fmtMoney(def.value)}</span>
                          <span title={english ? 'In stock' : '在库'}>{english?'Stock':'在库'} ×{ownedCount(def.id)}</span>
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <PageControls page={shopPage} pages={Math.ceil(shopRows.length / shopPageSize)}
                onPage={(page) => setShopSelection(shopRows[page * shopPageSize].id)} />
            </section>
          </div>
        ) : items.length ? (
          <div className="owned-counter space-y-3">
            {!compact && gearFilters}
            {visibleOwned.length ? (
              <>
                <div className="owned-browser">
                  <section className="shop-list-panel owned-list">
                    <h3 className="shop-list-heading">{english ? 'My equipment' : '我的装备'}</h3>
                    <ul className="shop-product-list">
                      {visibleOwned.map((item) => {
                        const def = gearDef(item.id)!;
                        const equipped = sameGear(selected[def.kind === 'armor' ? 'armor' : 'weapon'], item);
                        return <li key={[item.id, modsKey(gearMods(item)), ...armorModsOf(item)].join(':')}>
                          <button type="button" className="lobby-button shop-product" aria-pressed={sameGear(inspectedGear, item)} onClick={() => setInspected(item)}>
                            <GearIcon id={item.id} compact className="size-9" />
                            <span title={[def.name,gearLabel(item)].filter(Boolean).join(" · ")}>
                              <strong>{def.name}</strong>
                              <small className="gear-meta">
                                {def.weapon && <WeaponClass id={def.weapon} />}
                                <span>×{item.count}</span>
                                {equipped && <span>{english ? 'Equipped' : '已配装'}</span>}
                                {!compact && gearLabel(item) && <span className="truncate">{gearLabel(item)}</span>}
                              </small>
                            </span>
                          </button>
                        </li>;
                      })}
                    </ul>
                    <PageControls page={displayedPage} pages={ownedPages} onPage={setOwnedPage} />
                  </section>
                  <ul className="armory-owned-page">
                  {[inspectedGear].map((item) => {
                    const def = gearDef(item.id)!;
                    const slot: 'weapon' | 'armor' = def.kind === 'armor' ? 'armor' : 'weapon';
                    const equipped = sameGear(selected[slot], item);
                    const mods = gearMods(item);
                    const aMods = armorModsOf(item);
                    const slots = slot === 'weapon' ? modSlots(item.id) : armorModSlots(item.id);
                    const activeCount = mods.length + aMods.length;
                    const full = activeCount >= slots;
                    const base = slot === 'weapon' ? WEAPONS[def.weapon!] : undefined;
                    const trait = base && weaponTrait(base.id);
                    const identity = base && weaponIdentity(base.id, english ? 'en' : 'zh');
                    const passive = base && weaponPassiveLabel(base.id);
                    const sell = gearSellPrice(item);
                    const combo = weaponCombo(mods, base?.id);
                    const bossCoat = base && bossExclusiveWeaponMeta(base.id);
                    const descriptions = <>
                      {bossCoat && <span className="flex items-center gap-1.5 text-xs font-medium text-[#ffe396]">
                        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                          {bossCoat.coatingPalette.map((hex) => <span key={hex} className="inline-block size-2.5 rounded-full border border-white/30" style={{ backgroundColor: hex }} />)}
                        </span>
                        <span>{english
                          ? `Boss Exclusive · ${bossCoat.coatingEn}`
                          : `${ENEMIES[bossCoat.bossId]?.name ?? '首领'}专属 · ${bossCoat.coatingZh}`}</span>
                      </span>}
                      {combo && <span className="block text-xs">{english ? 'Combo' : '组合'} · {combo.name} · {combo.desc}</span>}
                      {identity ? <span className="block break-words text-xs"><strong>{identity.name}</strong> · {identity.description}</span> : trait && <span className="block text-xs">{trait}</span>}
                      {passive && passive !== trait && <span className="block text-xs">{english ? 'Passive' : '先天'} · {passive}</span>}
                    </>;
                    return (
                      <li key="inspected-gear" className="armory-gear-card" data-equipped={equipped}>
                        <div className="owned-exhibit">
                          <GearIcon id={item.id} className="owned-preview-icon" />
                          {base
                            ? <GunPreview3D weaponId={base.id} mods={mods} className="museum-gun" wideFraming transparentBg />
                            : <ArmorPreview3D armorId={item.id} className="museum-gun" />}
                        </div>
                        <div className="armory-gear-line">
                          <span className="flex min-w-0 items-center gap-2">
                            <GearIcon id={def.id} className="size-10" />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-black" style={{ color: RARITY_COLORS[def.rarity] }}>
                                {def.name} <span className="font-num text-xs text-white/80">×{item.count}</span>
                              </span>
                              {gearLabel(item) && <span className="block truncate text-[11px] font-bold text-[#9fe6ff]">{gearLabel(item)}</span>}
                              <span className="block truncate text-xs text-white/65">
                                {RARITY_NAMES[def.rarity]}{slot === 'armor'
                                  ? ` · 护甲 ${characterArmor(character, armorValue(def.armor ?? 0, aMods))}`
                                  : <> · <WeaponClass id={def.weapon!} /></>}
                              </span>
                              {slot === 'weapon' && character.specialty.categories.includes(weaponCategory(def.weapon ?? '')) && (
                                <span className="block truncate text-xs text-[#f5b82e]">武器专精</span>
                              )}
                              {!editing && !compact && descriptions}
                            </span>
                          </span>
                          {equipped && <span className="armory-equipped">已配装</span>}
                          <div className="armory-gear-actions">
                            <button type="button" className={equipped ? 'armory-quiet' : 'armory-primary'} onClick={() => onAction({ type: 'select', slot, gear: equipped ? undefined : item })}>{equipped ? '卸下' : '配装'}</button>
                          <button type="button" className="armory-quiet armory-sell" disabled={equipped} title={equipped ? '已配装的物品无法卖出' : '卖出一件'} onClick={() => onAction({ type: 'sell', target: { kind: 'gear', gear: item } })}>卖出 ¥{fmtMoney(sell)}</button>
                          </div>
                        </div>
                        <details className="armory-details" name="armory-gear-detail">
                          <summary>
                            <span className="armory-detail-label">{slot === 'weapon' ? '属性与改造' : '护甲改装'}</span>
                            <span className="armory-detail-return">{english ? 'Back to Gear List' : '返回装备列表'}</span>
                            <span className="font-num">{activeCount}/{slots}</span>
                          </summary>
                          <div className="armory-detail-body" data-weapon={!!base}>
                            <div className="armory-detail-stats">
                              {(editing || compact) && <div className="armory-prose">{descriptions}</div>}
                              {base && <WeaponStats base={base} tuned={gunWithMods(def.weapon!, mods) ?? base} />}
                              {base && <button type="button" className="armory-primary" aria-haspopup="dialog"
                                onClick={() => setTuning(item)}>{english ? 'Weapon tuning' : '武器改装'}</button>}
                              <div className="flex items-center gap-1 text-[11px] text-white/55">
                                <span>{slot === 'weapon' ? '改造槽' : '护甲改装'}</span>
                                {Array.from({ length: slots }, (_, i) => (
                                  <span key={i} className={cn('size-2 rounded-full', i < activeCount ? 'bg-[#9fe6ff]' : 'bg-white/20')} />
                                ))}
                                {full && <span className="text-[#ffd376]">已满 · 同类改造不可重复</span>}
                              </div>
                            </div>
                            <div className="armory-detail-mods flex flex-wrap gap-1.5">
                              {slot === 'armor' && ARMOR_TUNE_TYPES.map((t) => {
                                const price = tuningPrice(def, t);
                                const active = aMods.includes(t);
                                const disabled = active || full || save.stash < price;
                                return (
                                  <button key={t} type="button" title={ARMOR_TUNE_DESCS[t]} aria-pressed={active} disabled={disabled}
                                    className="armory-mod"
                                    onClick={() => onAction({ type: 'tuneArmor', gear: item, mod: t })}>
                                    {ARMOR_TUNE_LABELS[t]} <span className="font-num text-white/50">{ARMOR_TUNE_TAGS[t]}</span> ¥{fmtMoney(price)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ul>
                </div>
              </>
            ) : <div className="armory-empty"><p>这个分类还没有装备。</p><button type="button" className="armory-primary" onClick={openWeaponShop}>去商店买一把武器</button></div>}
          </div>
        ) : (
          <div className="armory-empty">
            <p>{english?'No gear in the warehouse.':'仓库没有装备。'}</p>
            <button type="button" className="armory-primary" onClick={openWeaponShop}>去商店买一把武器</button>
          </div>
        )}
      </div>
    </LobbyDialog>
  );
}
