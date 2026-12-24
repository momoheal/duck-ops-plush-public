import FeltSelect from './FeltSelect';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { WEAPONS, characterArmor, fmtMoney, type CharacterDef, type Loadout } from '../game/data';
import type { SaveData } from '../game/storage';
import { consumableCount, ARMOR_TUNE_DESCS, ARMOR_TUNE_LABELS, ARMOR_TUNE_TYPES, armorModSlots, armorModsOf, armorValue, availableGear, gearDef, gearLabel, gearMods, gunWithMods, modsKey, sameGear, tuningPrice, WAREHOUSE_KIT, type GearItem } from '../game/warehouse';
import { weaponIdentity } from '../game/weapon-identity';
import type { WarehouseAction } from './Armory';
import GearIcon from './GearIcon';
import LobbyDialog from './LobbyDialog';
import GunPreview3D from './GunPreview3D';
import WeaponClass from './WeaponClass';
import { translate, useLocale } from '../i18n';
import { supplyIcon } from '../game/supply-icons';
import './plush-equipment-room.css';
import './loadout-deck.css';


type Slot = 'weapon' | 'armor' | 'supply';

// A short or narrow landscape viewport uses one open pocket at a time.
// Keep the number of cards integral so neither end of the reel gets clipped.
function deckSize() {
  if (typeof window === 'undefined') return 0;
  if (innerWidth <= innerHeight) return innerWidth <= 660 ? Math.max(2, Math.min(6, Math.floor((innerWidth - 114) / 76))) : 0;
  if (innerWidth >= 1100 && innerHeight >= 710) return 0;
  return Math.max(2, Math.min(9, Math.floor((innerWidth - 245) / 98)));
}

type Option = { key: string; id: string; active: boolean; row?: GearItem & {count:number} };
export default function PlushEquipmentRoom({save,kit,character,weaponId,equipped,onTune,onWarehouse,supplyCard,onShop}:{
  save:SaveData; kit:Loadout; character:CharacterDef; weaponId:string; equipped?:GearItem;
  onTune:(v:GearItem)=>void; onWarehouse:(v:WarehouseAction)=>GearItem|undefined;
  supplyCard:ReactNode; onShop:(category:'weapon'|'armor')=>void;
}){
  const locale=useLocale(), en=locale==='en';
  const l=(zh:string,english:string)=>en?english:zh;
  const [slot,setSlot]=useState<Slot>('weapon');
  const [perPage,setPerPage]=useState(deckSize);
  const deck=perPage>0;
  const swipe=useRef<number|null>(null);
  useEffect(()=>{
    const resize=()=>setPerPage(deckSize());
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);
  const actual=availableGear(save.warehouse);
  const custom=kit.id===WAREHOUSE_KIT;
  const options:Option[] = [{key:'issued:pistol',id:'pistol',active:!equipped}];
  for (const row of save.warehouse.items) {
    const id=gearDef(row.id)?.weapon;
    if(id) options.push({key:row.id+'/'+modsKey(gearMods(row)),id,active:custom&&sameGear(equipped,row),row});
  }
  const activeKey=options.find(o=>o.active)?.key;
  const [key,setKey]=useState<string|undefined>(activeKey);
  useEffect(()=>{setKey(activeKey);},[activeKey]);
  const [armorTune,setArmorTune]=useState(false);
  const priorId=key?.split('/')[0];
  const opt=options.find(o=>o.key===key)
    ?? options.find(o=>o.active && o.row?.id===priorId)
    ?? (priorId ? options.find(o=>o.row?.id===priorId) : undefined)
    ?? options.find(o=>o.active) ?? options[0];
  const displayId=opt?.id??weaponId;
  const mods=useMemo(()=>gearMods(opt?.row),[opt?.key]);
  const def=gunWithMods(displayId,mods)??WEAPONS[displayId]??WEAPONS.pistol;
  const identity=weaponIdentity(displayId,locale);
  const strip=useRef<HTMLDivElement>(null);
  const items=useRef<HTMLButtonElement[]>([]);
  const scrollTimer=useRef<number|undefined>(undefined);
  const browseUntil=useRef(0);
  const beginBrowse=()=>{browseUntil.current=performance.now()+1500;};
  useEffect(()=>()=>window.clearTimeout(scrollTimer.current),[]);
  const index=Math.max(0,options.findIndex(o=>o.key===opt?.key));
  function show(i:number) {
    const next=options[Math.min(options.length-1,Math.max(0,i))];
    if(!next)return;
    window.clearTimeout(scrollTimer.current);
    browseUntil.current=0;
    setKey(next.key);
    if(deck)return;
    const el=strip.current, b=items.current[i];
    if(el&&b){
      if(b.offsetLeft<el.scrollLeft) el.scrollLeft=b.offsetLeft-2;
      else if(b.offsetLeft+b.offsetWidth>el.scrollLeft+el.clientWidth) el.scrollLeft=b.offsetLeft+b.offsetWidth-el.clientWidth+2;
    }
  }
  function settle(){
    window.clearTimeout(scrollTimer.current);
    const el=strip.current;
    if(!el || performance.now()>browseUntil.current)return;
    scrollTimer.current=window.setTimeout(()=>{
      const max=el.scrollWidth-el.clientWidth;
      if(max<3)return;
      if(el.scrollLeft>=max-2){setKey(options.at(-1)?.key);return;}
      const center=el.scrollLeft+(items.current[0]?.offsetWidth??62)/2;
      const metric=(b:HTMLButtonElement)=>Math.abs(b.offsetLeft+b.offsetWidth/2-center);
      const candidates=items.current.slice(0,options.length).filter(Boolean);
      const closest=candidates.length ? candidates.reduce((a,b)=>metric(a)<metric(b)?a:b) : undefined;
      if(closest?.dataset.cardKey)setKey(closest.dataset.cardKey);
    },120);
  }
  const armors=save.warehouse.items.filter(item=>gearDef(item.id)?.kind==='armor');
  const armorKey=(row:GearItem)=>row.id+'/'+armorModsOf(row).join('+');
  const activeArmor=actual.armor ? armorKey(actual.armor) : 'none';
  const currentArmor=actual.armor ? gearDef(actual.armor.id) : undefined;
  const effectiveArmor=characterArmor(character,custom&&actual.armor?armorValue(currentArmor?.armor??kit.armor,armorModsOf(actual.armor)):kit.armor);
  const gearChoices=[undefined,...armors];
  const armorPageCount=Math.ceil(gearChoices.length/4);
  const [armorPage,setArmorPage]=useState(()=>Math.floor((armors.findIndex(row=>armorKey(row)===activeArmor)+1)/4));
  const armorIndex=Math.min(armorPage,armorPageCount-1);
  const start=deck?Math.floor(index/perPage)*perPage:0;
  const shown=deck?options.slice(start,start+perPage):options;
  const packed=consumableCount(actual.consumables);
  const armorParts=armorModsOf(actual.armor);
  useEffect(()=>{if(actual.armor)setArmorPage(Math.floor((armors.findIndex(row=>armorKey(row)===activeArmor)+1)/4));},[activeArmor]);
  const armorTuneButton=actual.armor&&<button type="button" className="lc-quiet lc-armor-tune" data-armor-tune onClick={()=>setArmorTune(true)}>{l('改装护甲','Tune armor')} · {armorParts.length}/{armorModSlots(actual.armor.id)}</button>;
  const shop=(kind:'weapon'|'armor')=>onShop(kind);
  const price=(amount:number)=>(en?'':'¥')+fmtMoney(amount);
  return <div className="lc-room" data-deck={deck?slot:undefined} aria-label={l('枪、甲、补给','Weapons, armor and supplies')}>
    {deck&&<nav className="lc-tabs" aria-label={l('选择配装栏','Loadout pockets')}>
      <button type="button" data-slot="weapon" aria-pressed={slot==='weapon'} onClick={()=>setSlot('weapon')}>
        <GearIcon id={weaponId} compact/><b>{l('武器','Weapon')}</b><small>{translate(WEAPONS[weaponId].short)}</small>
      </button>
      <button type="button" data-slot="armor" aria-pressed={slot==='armor'} onClick={()=>setSlot('armor')}>
        <GearIcon id={currentArmor?.id??'armor1'}/><b>{l('护甲','Armor')}</b><small>{currentArmor?translate(currentArmor.name):l('未装备','None')}</small>
      </button>
      <button type="button" data-slot="supply" aria-pressed={slot==='supply'} onClick={()=>setSlot('supply')}>
        <img src={supplyIcon('bandages')} alt=""/><b>{l('补给','Supplies')}</b><small>{l('携带 ','Packed ')}{packed}</small>
      </button>
    </nav>}
    <section className="lc-card lc-weapon" aria-label={l('枪','Weapon')}>
      {!deck&&<header className="lc-heading"><h3>{l('01 · 枪','01 · Weapon')}</h3><button className="lc-quiet" type="button" data-shop="weapon" onClick={()=>shop('weapon')}>{l('买枪','Shop weapons')}</button></header>}
      <div className="lc-model">
        <GearIcon id={displayId} className="lc-fallback"/>
        <GunPreview3D weaponId={displayId} mods={mods} className="lc-preview" visible={!deck||slot==='weapon'} wideFraming/>
        {deck&&<span className="lc-position">{index+1} / {options.length}</span>}
        <span className="lc-equipped-stamp" data-equipped={!!opt?.active}>{opt?.active?l('✓ 已装备','✓ Equipped'):l('预览 · 未装备','Preview · Not equipped')}</span>
        <span className="lc-rotate">{l('拖动旋转模型','Drag to rotate')}</span>
      </div>
      <div className="lc-description" aria-live="polite">
        <div><h4>{translate(def.name)}</h4><WeaponClass id={displayId} /></div>
        {identity&&<p title={identity.description}><b>{identity.name}</b> · {identity.description}</p>}
        <dl><div><dt>{l('伤害','Damage')}</dt><dd>{Math.round(def.dmg)}</dd></div><div><dt>{l('容量','Capacity')}</dt><dd>{def.mag}</dd></div><div><dt>{l('装填','Reload')}</dt><dd>{def.reload.toFixed(1)}s</dd></div></dl>
      </div>
      <div className="lc-picker">
        <button className="lc-arrow" type="button" aria-label={l('上一把','Previous weapon')} disabled={!index} onClick={()=>show(index-1)}>‹</button>
        <div className="lc-strip" ref={strip} onScroll={deck?undefined:settle} onPointerDown={beginBrowse} onWheel={beginBrowse}
          onTouchStart={e=>{swipe.current=e.touches[0]?.clientX??null;}}
          onTouchEnd={e=>{
            if(!deck||swipe.current===null)return;
            const dx=e.changedTouches[0].clientX-swipe.current;
            swipe.current=null;
            if(Math.abs(dx)>34)show(dx<0?Math.min(options.length-1,start+perPage):Math.max(0,start-perPage));
          }} aria-label={l('左右滑动浏览武器','Swipe sideways to browse weapons')}>
          {shown.map((o,i)=><button key={o.key} data-card-key={o.key} type="button" ref={el=>{if(el)items.current[i]=el;}} aria-pressed={o.key===opt?.key} data-equipped={o.active} onClick={()=>show(i+start)} title={translate(WEAPONS[o.id].name)}>
            <GearIcon id={o.id} compact/><span>{translate(WEAPONS[o.id].short)}</span><small>{o.row?(deck?'×':l('在库 ','Owned '))+o.row.count:l('免费配发','Issued')}</small>
          </button>)}
        </div>
        <button className="lc-arrow" type="button" aria-label={l('下一把','Next weapon')} disabled={index>=options.length-1} onClick={()=>show(index+1)}>›</button>
      </div>
      <div className="lc-actions">
        <button className="lc-primary" type="button" disabled={!opt||opt.active} onClick={()=>onWarehouse({type:'select',slot:'weapon',gear:opt?.row})}>{opt?.active?l('已选定','Equipped'):deck?l('装备','Equip'):opt?.row?l('装备此枪','Equip this weapon'):l('使用配发手枪','Use issued sidearm')}</button>
        {opt?.row&&<button className="lc-quiet" type="button" aria-haspopup="dialog" onClick={()=>onTune(opt.row!)}>{deck?l('改装','Tune'):l('改装此枪','Tune weapon')}{gearLabel(opt.row)&&' · '+gearMods(opt.row).length}</button>}
        {deck?<button type="button" className="lc-quiet" data-shop="weapon" onClick={()=>shop('weapon')}>{l('买枪','Shop weapons')}</button>:<small>{opt?.row?l('仓库装备 · 不另扣币','Owned · No purchase') : l('基础手枪 · 免费配发','Basic sidearm · Issued free')}</small>}
      </div>
      <footer className="lc-total"><span>{deck?l('配装费用','Kit cost'):custom?l('仓库配装','Owned loadout'):l('预设套装','Preset kit')} <b>{price(kit.cost)}</b></span><span>{l('余额','Balance')} <b>{price(save.stash)}</b></span></footer>
    </section>
    <section className="lc-card lc-armor" aria-label={l('甲','Armor')}>
      {deck?<>
        <header className="lc-heading">
          <h3>{l('有效护甲','Effective armor')} <b>{effectiveArmor}</b></h3>
          {armorPageCount>1&&<div className="lc-armor-pages">
            <button type="button" className="lc-arrow" disabled={!armorIndex} aria-label={l('上一页护甲','Previous armor page')} onClick={()=>setArmorPage(armorIndex-1)}>‹</button>
            <span>{armorIndex+1} / {armorPageCount}</span>
            <button type="button" className="lc-arrow" disabled={armorIndex===armorPageCount-1} aria-label={l('下一页护甲','Next armor page')} onClick={()=>setArmorPage(armorIndex+1)}>›</button>
          </div>}
          <div className="lc-armor-controls">{armorTuneButton}<button type="button" className="lc-quiet" data-shop="armor" onClick={()=>shop('armor')}>{l('买甲','Shop armor')}</button></div>
        </header>
        <div className="lc-armor-grid">
          {gearChoices.slice(armorIndex*4,armorIndex*4+4).map(row=>{
            const id=row?armorKey(row):'none';
            const item=row&&gearDef(row.id);
            return <button type="button" key={id} data-armor={id} aria-pressed={activeArmor===id}
              onClick={()=>onWarehouse({type:'select',slot:'armor',gear:row})}>
              {row&&item?<><GearIcon id={row.id}/><span><b>{translate(item.name)} ×{row.count}</b>
                <small>{l('护甲','Armor')} +{armorValue(item.armor??0,armorModsOf(row))}{gearLabel(row)&&' · '+translate(gearLabel(row))}</small>
              </span></>:<b>{l('不穿护甲','No armor')}</b>}
            </button>;
          })}
          {armors.length===0&&<p>{l('仓库里还没有护甲。可在护甲商店购买，或不穿护甲出发。','No armor in storage. Visit the armor shop or leave without it.')}</p>}
        </div>
      </>:<>
      <header className="lc-heading"><h3>{l('02 · 甲','02 · Armor')}</h3><div className="lc-armor-controls">{armorTuneButton}<button className="lc-quiet" type="button" data-shop="armor" onClick={()=>shop('armor')}>{l('买甲','Shop armor')}</button></div></header>
      <div className="lc-armor-status">{currentArmor&&<GearIcon id={currentArmor.id} />}<div><b>{currentArmor?translate(currentArmor.name):l('未装备护甲','No armor equipped')}</b><small title={l('包含角色自带护甲','Includes inherent operator armor')}>{l('有效护甲','Effective armor')} · {effectiveArmor}</small></div></div>
      <label><span>{l('从仓库选甲','Choose owned armor')}</span>
        <FeltSelect field="armor" label={l('选择护甲','Choose armor')} value={activeArmor}
          onChange={next=>onWarehouse({type:'select',slot:'armor',gear:armors.find(row=>armorKey(row)===next)})}
          choices={[{value:'none',label:l('未装备护甲','No armor equipped')},
            ...armors.map(row=>({value:armorKey(row),label:translate(gearDef(row.id)?.name??row.id)+' ×'+row.count+
              (gearLabel(row)?' · '+translate(gearLabel(row)):'')}))]}/>
      </label>
      </>}
    </section>
    {supplyCard}
    {armorTune&&actual.armor&&currentArmor&&<LobbyDialog variant="tuning" title={l('护甲改装台','Armor workshop')} onClose={()=>setArmorTune(false)}>
      <div className="lc-armor-workshop">
        <header><GearIcon id={actual.armor.id}/><div><h3>{translate(currentArmor.name)}</h3><p>{l('已装备 · 有效护甲','Equipped · Effective armor')} {effectiveArmor}</p><p>{l('改装槽','Slots')} {armorParts.length}/{armorModSlots(actual.armor.id)} · {l('余额','Balance')} {price(save.stash)}</p></div></header>
        {ARMOR_TUNE_TYPES.map(mod=>{const enabled=armorParts.includes(mod),cost=tuningPrice(currentArmor,mod);return <button key={mod} type="button" data-armor-mod={mod} aria-pressed={enabled} disabled={enabled||armorParts.length>=armorModSlots(actual.armor!.id)||save.stash<cost} className="lobby-button" onClick={()=>onWarehouse({type:'tuneArmor',gear:actual.armor!,mod})}><span><b>{translate(ARMOR_TUNE_LABELS[mod])}</b><small>{translate(ARMOR_TUNE_DESCS[mod])}</small></span><strong>{enabled?l('✓ 已安装','✓ Installed'):price(cost)}</strong></button>;})}
      </div>
    </LobbyDialog>}
  </div>;
}
