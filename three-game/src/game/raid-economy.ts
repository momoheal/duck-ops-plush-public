import { THROWABLE_IDS } from './data';
import type { RaidResult } from './game';
import { changeStock, changeSupply, normalizeSupplies, stockOf, supplySellPrice,
  type SupplyKey, type Warehouse } from './warehouse';

const STOCK_LIMIT = 9999;
/** Atomic extraction credit; never silently truncate items when a warehouse is full. */
export function settleRaidEconomy(warehouse: Warehouse, result: RaidResult) {
  if (result.outcome !== 'extract') return { warehouse, cashValue: result.insuranceValue ?? 0, overflowCash: 0 };
  const found = normalizeSupplies(result.foundSupplies);
  let supplies = normalizeSupplies(warehouse.supplies);
  let overflowCash = 0;
  for (const key of ['bandages', 'medkits', ...THROWABLE_IDS] as SupplyKey[]) {
    const current = stockOf(supplies, key);
    const room = key === 'bandages' || key === 'medkits' ? STOCK_LIMIT - current :
      Math.min(STOCK_LIMIT-current, STOCK_LIMIT-THROWABLE_IDS.reduce((n,id)=>n+stockOf(supplies,id),0));
    const count = stockOf(found,key);
    const kept = Math.max(0,Math.min(room,count));
    if (kept) supplies = changeSupply(supplies,key,kept);
    overflowCash += (count-kept)*supplySellPrice(key);
  }
  const items = result.foundGear.reduce((stock,item)=>changeStock(stock,item,1),warehouse.items);
  return { warehouse: {...warehouse,items,supplies}, cashValue: result.cashValue+overflowCash, overflowCash };
}
