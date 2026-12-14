import { useState, type ReactNode } from 'react';
import { THROWABLE_IDS, THROWABLES } from '../game/data';
import { supplyIcon } from '../game/supply-icons';
import { availableGear, CONSUMABLE_LIMITS, gearDef, gearLabel, normalizeConsumables, normalizeSupplies, sameGear, type Warehouse } from '../game/warehouse';
import type { WarehouseAction } from './Armory';
import GearIcon from './GearIcon';
import './equipment-rack.css';

const tabs = ['快捷方案', '选枪', '护甲', '补给'];
export default function EquipmentRack({ warehouse, custom, edit, presets, budget, open }: {
  warehouse: Warehouse; custom: boolean; edit: (action: WarehouseAction) => void;
  presets: ReactNode; budget: ReactNode; open: () => void;
}) {
  const [tab, setTab] = useState(custom ? 1 : 0);
  const [page, setPage] = useState(0);
  const slot = tab === 1 ? 'weapon' : 'armor';
  const selected = availableGear(warehouse);
  const stock = normalizeSupplies(warehouse.supplies);
  const carried = normalizeConsumables(selected.consumables);
  const thrown = THROWABLE_IDS.reduce((n, k) => n + (carried.throwables[k] ?? 0), 0);
  const rows = tab === 3 ? (['bandages', 'medkits', ...THROWABLE_IDS] as const).map(key => {
    const basic = key === 'bandages' || key === 'medkits';
    const count = basic ? carried[key] : carried.throwables[key] ?? 0;
    const total = basic ? stock[key] : stock.throwables[key] ?? 0;
    const name = key === 'bandages' ? '绷带' : key === 'medkits' ? '急救针' : THROWABLES[key].name;
    const limit = basic ? CONSUMABLE_LIMITS[key] : CONSUMABLE_LIMITS.perThrowable;
    return <div className="rack-row" key={key}>
      <img src={supplyIcon(key)} alt="" /><span>{name} · 在库 {total}</span>
      <button aria-label={'减少'+name} disabled={!count} onClick={() => edit({ type:'consumable', key, delta:-1 })}>−</button>
      <strong>{count}</strong>
      <button aria-label={'增加'+name} disabled={count >= Math.min(limit,total) || (!basic && thrown >= CONSUMABLE_LIMITS.totalThrowables)}
        onClick={() => edit({ type:'consumable', key, delta:1 })}>＋</button>
    </div>;
  }) : warehouse.items.filter(item => gearDef(item.id)?.kind === slot).map((item,index) => {
    const active = custom && sameGear(selected[slot], item);
    const label = gearLabel(item);
    return <button key={index} className="rack-row" aria-pressed={active}
      onClick={() => edit({ type:'select', slot, gear:active ? undefined : item })}>
      <GearIcon id={item.id}/><span>{gearDef(item.id)?.name}{label && <small title={label}>{label}</small>}</span>
      <strong>{active ? '✓ 已装备' : '在库 '+item.count}</strong>
    </button>;
  });
  const pageSize = tab === 3 ? 3 : 4;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  return <section className="equipment-rack" aria-label="选择配装">
    <nav>{tabs.map((text,i) => <button key={text} aria-pressed={tab===i} onClick={() => {setTab(i);setPage(0);}}>{text}</button>)}</nav>
    <div className="rack-stack" data-presets={!tab || tab===3}>
      {!tab ? presets : rows.length ? rows.slice(current*pageSize,(current+1)*pageSize) : <button className="rack-row" onClick={open}>暂无库存 · 打开军械库 ›</button>}
    </div>
    {!tab ? budget : <div className="rack-pages">
      <button onClick={open}>军械库</button>
      <span>{custom ? '仓库配装' : '当前为快捷方案'}</span>
      {pages>1 && <><button aria-label="上一页" disabled={!current} onClick={()=>setPage(current-1)}>‹</button>{current+1}/{pages}<button aria-label="下一页" disabled={current+1>=pages} onClick={()=>setPage(current+1)}>›</button></>}
    </div>}
  </section>;
}
