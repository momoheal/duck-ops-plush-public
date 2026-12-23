import type { Dispatch, SetStateAction } from 'react';
import { THROWABLE_IDS } from '../game/data';
import type { SaveData } from '../game/storage';
import { changeSupply, clampCarryToStock, consumableCost, consumableCount, CONSUMABLE_LIMITS, emptyConsumables, normalizeConsumables, normalizeSupplies, stockOf, supplyDef, type SupplyKey, type ConsumableLoadout, type SupplyStock } from '../game/warehouse';
import { supplyIcon } from '../game/supply-icons';
import { translate, useLocale } from '../i18n';
import './loadout-supply-card.css';

export type SupplyDraft = { mode: 'auto' | 'manual'; budget: number };
export const freshSupplyDraft = (): SupplyDraft => ({ mode: 'auto', budget: 6000 });

const keys: SupplyKey[] = ['bandages','medkits',...THROWABLE_IDS];
function limit(c: ConsumableLoadout, key: SupplyKey) {
  if (key === 'bandages' || key === 'medkits') return CONSUMABLE_LIMITS[key];
  const total = THROWABLE_IDS.reduce((n,k)=>n+stockOf(c,k),0);
  return Math.min(CONSUMABLE_LIMITS.perThrowable,stockOf(c,key)+CONSUMABLE_LIMITS.totalThrowables-total);
}
/** Budget is an inventory valuation cap, not an instruction to spend coins. */
export function recommendSupplies(stock: SupplyStock, budget: number) {
  let carry=emptyConsumables(), left=Math.max(0,budget);
  for(let round=0;round<CONSUMABLE_LIMITS.bandages;round++) {
    for(const key of keys) {
      const current=stockOf(carry,key), price=supplyDef(key).value;
      if(current<Math.min(stockOf(stock,key),limit(carry,key)) && price<=left) {
        carry=changeSupply(carry,key,1);
        left-=price;
      }
    }
  }
  return carry;
}

export default function LoadoutSupplyCard({save,draft,onDraft,onChange,onShop}: {
  save:SaveData;draft:SupplyDraft;onDraft:Dispatch<SetStateAction<SupplyDraft>>;
  onChange:(value:ConsumableLoadout)=>void;onShop:()=>void;
}) {
  const en=useLocale()==='en';
  const l=(zh:string,eng:string)=>en?eng:zh;
  const money=(n:number)=>(en?'':'¥')+n.toLocaleString(en?'en-US':'zh-CN')+(en?' coins':'');
  const stock=normalizeSupplies(save.warehouse.supplies);
  const carry=clampCarryToStock(normalizeConsumables(save.warehouse.selected.consumables),stock);
  const { mode, budget } = draft;
  const setMode = (next: SupplyDraft['mode']) => onDraft(current => ({ ...current, mode: next }));
  const setBudget = (next: number) => onDraft(current => ({ ...current, budget: next }));
  const max=Math.max(1000,Math.ceil(consumableCost(recommendSupplies(stock,Infinity))/500)*500);
  const cap=Math.min(max,budget);
  const recommendation=recommendSupplies(stock,cap);
  const viewed=mode==='auto'?recommendation:carry;
  const matched=keys.every(key=>stockOf(carry,key)===stockOf(recommendation,key));
  return <section className="lc-supply" data-mode={mode} aria-labelledby="loadout-supply-title">
    <header className="lc-supply-head"><div><h3 id="loadout-supply-title">{l('补给','Supplies')}</h3><p>{l('本次已携带','Packed')} <strong>{consumableCount(carry)}</strong></p></div>
      <button type="button" className="lobby-button" data-shop="supply" onClick={onShop}>{l('补给商店','Supply shop')}</button>
    </header>
    <div className="lc-supply-modes" role="group" aria-label={l('补给配置方式','Packing mode')}>
      <button type="button" aria-pressed={mode==='auto'} onClick={()=>setMode('auto')}>{l('预算自动配','By budget')}</button>
      <button type="button" aria-pressed={mode==='manual'} onClick={()=>setMode('manual')}>{l('自定义','Custom')}</button>
    </div>
    {mode==='auto' ? <div className="lc-supply-budget">
      <label htmlFor="loadout-supply-budget">{l('携带估值上限','Carry value cap')} <strong>{money(cap)}</strong></label>
      <input id="loadout-supply-budget" type="range" value={cap} max={max} min={0} step={100} onChange={e=>setBudget(Number(e.target.value))}/>
      <p>{l('只从库存推荐，不会扣款。','From stock only. No charge.')}</p>
    </div> : <p className="lc-supply-hint">{l('带多少就调多少，不超过库存。','Set your loadout within available stock.')}</p>}
    <ul className="lc-supply-list">{keys.map(key=>{
      const item=supplyDef(key),icon=supplyIcon(key), name=translate(item.name);
      const n=stockOf(viewed,key), owned=stockOf(stock,key);
      return <li key={key}>
        {icon&&<img alt="" src={icon}/>}
        <div className="lc-supply-name"><b>{name}</b><small>{l('在库','Stock')} {owned}</small></div>
        {mode==='manual'? <div className="lc-supply-step">
          <button type="button" aria-label={l('减少','Remove one ')+name} disabled={n===0} onClick={()=>onChange(changeSupply(carry,key,-1))}>−</button>
          <span>{n}</span>
          <button type="button" aria-label={l('增加','Add one ')+name} disabled={n>=Math.min(owned,limit(carry,key))} onClick={()=>onChange(changeSupply(carry,key,1))}>+</button>
        </div>:<strong className="lc-supply-count">×{n}</strong>}
      </li>;
    })}</ul>
    <footer className="lc-supply-summary">
      <span aria-live="polite">{mode==='auto'?l('推荐估值','Estimate'):l('携带估值','Packed value')} <strong>{money(consumableCost(viewed))}</strong></span>
      {mode==='auto'&&<button type="button" className="lobby-button" disabled={matched} onClick={()=>onChange(recommendation)}>{matched?l('已应用','Applied'):l('应用推荐','Apply')}</button>}
    </footer>
  </section>;
}
