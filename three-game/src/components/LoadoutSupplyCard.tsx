import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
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

export default function LoadoutSupplyCard({save,draft,onDraft,onChange,onShop,onBuyAndPack}: {
  save:SaveData;draft:SupplyDraft;onDraft:Dispatch<SetStateAction<SupplyDraft>>;
  onChange:(value:ConsumableLoadout)=>void;onShop:()=>void;
  onBuyAndPack:(value:ConsumableLoadout,maxCost:number)=>void;
}) {
  const en=useLocale()==='en';
  const l=(zh:string,eng:string)=>en?eng:zh;
  const money=(n:number)=>(en?'':'¥')+n.toLocaleString(en?'en-US':'zh-CN')+(en?' coins':'');
  const stock=normalizeSupplies(save.warehouse.supplies);
  const carry=clampCarryToStock(normalizeConsumables(save.warehouse.selected.consumables),stock);
  const { mode, budget } = draft;
  const setMode = (next: SupplyDraft['mode']) => onDraft(current => ({ ...current, mode: next }));
  const setBudget = (next: number) => onDraft(current => ({ ...current, budget: next }));
  const fullStock=normalizeSupplies({bandages:99,medkits:99,throwables:Object.fromEntries(THROWABLE_IDS.map(id=>[id,99]))});
  const max=Math.max(1000,Math.ceil(consumableCost(recommendSupplies(fullStock,Infinity))/500)*500);
  const cap=Math.min(max,budget);
  const recommendation=recommendSupplies(fullStock,cap);
  const missing=keys.reduce((sum,key)=>sum+Math.max(0,stockOf(recommendation,key)-stockOf(stock,key)),0);
  const purchaseCost=keys.reduce((sum,key)=>sum+Math.max(0,stockOf(recommendation,key)-stockOf(stock,key))*supplyDef(key).value,0);
  const stockOnly=clampCarryToStock(recommendation,stock);
  const viewed=mode==='auto'?recommendation:carry;
  const matched=keys.every(key=>stockOf(carry,key)===stockOf(recommendation,key));
  const stockMatched=keys.every(key=>stockOf(carry,key)===stockOf(stockOnly,key));
  const [confirm,setConfirm]=useState(false);

  useEffect(()=>{setConfirm(false);},[mode,cap,purchaseCost]);
  return <section className="lc-supply" data-mode={mode} data-purchase-cost={purchaseCost} data-packed={consumableCount(carry)} aria-labelledby="loadout-supply-title">
    <header className="lc-supply-head"><div><h3 id="loadout-supply-title">{l('补给','Supplies')}</h3><p>{l('本次已携带','Packed')} <strong>{consumableCount(carry)}</strong></p></div>
      <button type="button" className="lobby-button" data-shop="supply" onClick={onShop}>{l('补给商店','Supply shop')}</button>
    </header>
    <div className="lc-supply-modes" role="group" aria-label={l('补给配置方式','Packing mode')}>
      <button type="button" aria-pressed={mode==='auto'} onClick={()=>setMode('auto')}>{l('预算自动配','By budget')}</button>
      <button type="button" aria-pressed={mode==='manual'} onClick={()=>setMode('manual')}>{l('自定义','Custom')}</button>
    </div>
    {mode==='auto' ? <div className="lc-supply-budget" data-supply-preview>
      <label htmlFor="loadout-supply-budget">{l('携带估值上限','Carry value cap')} <strong>{money(cap)}</strong></label>
      <input id="loadout-supply-budget" type="range" value={cap} max={max} min={0} step={100} onChange={e=>setBudget(Number(e.target.value))}/>
      <p>{l('推荐 ','Plan ')}{consumableCount(recommendation)} · {l('已有 ','Owned ')}{consumableCount(stockOnly)} · {l('缺 ','Missing ')}{missing}</p>
      <p data-supply-cost>{missing?l('补齐需 ','Top up ')+money(purchaseCost):l('库存足够，无需花费','All in stock · Free')}</p>
    </div> : <p className="lc-supply-hint">{l('带多少就调多少，不超过库存。','Set your loadout within available stock.')}</p>}
    <ul className="lc-supply-list">{keys.map(key=>{
      const item=supplyDef(key),icon=supplyIcon(key), name=translate(item.name);
      const n=stockOf(viewed,key), owned=stockOf(stock,key);
      return <li key={key}>
        {icon&&<img alt="" src={icon}/>}
        <div className="lc-supply-name"><b>{name}</b><small>{l('在库','Stock')} {owned}{mode==='auto'&&n>owned&&<span className="lc-missing"> · {l('缺','Need')} {n-owned}</span>}</small></div>
        {mode==='manual'? <div className="lc-supply-step">
          <button type="button" aria-label={l('减少','Remove one ')+name} disabled={n===0} onClick={()=>onChange(changeSupply(carry,key,-1))}>−</button>
          <span>{n}</span>
          <button type="button" aria-label={l('增加','Add one ')+name} disabled={n>=Math.min(owned,limit(carry,key))} onClick={()=>onChange(changeSupply(carry,key,1))}>+</button>
        </div>:<strong className="lc-supply-count" data-planned={n}>×{n}</strong>}
      </li>;
    })}</ul>
    <footer className="lc-supply-summary">
      <span aria-live="polite">{mode==='auto'?l('推荐估值','Estimate'):l('携带估值','Packed value')} <strong>{money(consumableCost(viewed))}</strong></span>
      {mode==='auto'&&<div className="lc-pack-actions" data-confirm={confirm}>
        {missing>0&&!confirm&&<button type="button" className="lobby-button lc-stock-only" data-pack-stock disabled={stockMatched} onClick={()=>{onChange(stockOnly);}}>{l('只带库存','Pack stock')}</button>}
        <button type="button" className="lobby-button lc-pack-cta" data-pack-apply data-packed-plan={matched} disabled={matched||purchaseCost>save.stash} onClick={()=>{if(missing>0&&!confirm){setConfirm(true);return;}if(missing>0)onBuyAndPack(recommendation,purchaseCost);else onChange(recommendation);setConfirm(false);}}>{matched?l('✓ 已配齐','✓ Packed'):purchaseCost>save.stash?l('余额不足','Low balance'):missing?confirm?l('确认 ','Confirm ')+purchaseCost.toLocaleString(en?'en-US':'zh-CN'):l('购买并配齐','Buy & pack'):l('应用推荐','Apply')}</button>
      </div>}
      <span className="lc-pack-status" role="status">{matched?l('✓ 全部已携带','✓ All packed'):''} </span>
    </footer>
  </section>;
}
