import { useEffect, useRef, useState } from 'react';
import { KIT_STYLES, LOOT_DAMAGE_CAP, RARITY_NAMES, THROWABLE_IDS, THROWABLES, WEAPONS, budgetLoadout, characterArmor, characterWeaponBonus, fmtMoney, getCharacter, weaponCategory, weaponPassiveLabel, weaponTrait, type CharacterDef, type Loadout } from '../game/data';
import type { SaveData } from '../game/storage';
import { availableGear, gearDef, gearLabel, gearMods, gunWithMods, sameGear, WAREHOUSE_KIT, type GearItem } from '../game/warehouse';
import { supplyIcon } from '../game/supply-icons';
import type { WarehouseAction } from './Armory';
import { BudgetCrown } from './TacticalLobby';
import DoctrinePack from './DoctrinePack';
import GearIcon from './GearIcon';
import GunPreview3D from './GunPreview3D';
import { operatorArt } from './operator-art';
import { translate, useLocale } from '../i18n';
import './plush-equipment-room.css';

type Style = typeof KIT_STYLES[number];
type KitGroup = 'plan' | 'guns' | 'armor' | 'supply';
type Option = { key:string; item?:string; icon:React.ReactNode; label:string; value:string; selected?:boolean; action:()=>void };

export default function PlushEquipmentRoom({save, kit, character, weaponId, previewWeaponId, equipped, tunable, styles, style, budget, budgetMax, onBudget, onStyle, onUseSaved, onVault, onTune, onWarehouse, onDetent, onCharacter}:{
  save:SaveData; kit:Loadout; character:CharacterDef; weaponId:string; previewWeaponId:string; equipped?:GearItem; tunable?:GearItem;
  styles:Style[]; style:Style; budget:number; budgetMax:number;
  onBudget:(n:number)=>void; onStyle:(id:string)=>void; onUseSaved?:()=>void; onVault:(tab?:'owned'|'supplies'|'shop')=>void; onTune:(v:GearItem)=>void;
  onWarehouse:(v:WarehouseAction)=>GearItem|undefined; onDetent:()=>void; onCharacter:(id:CharacterDef['id'])=>void;
}){
  const [gunGroup,setGunGroup]=useState('all');
  const [kitGroup,setKitGroup]=useState<KitGroup>('plan');
  const [page,setPage]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const flipBtn=useRef<HTMLButtonElement>(null);
  const backBtn=useRef<HTMLButtonElement>(null);
  const english=useLocale()==='en';
  const l=(zh:string,en:string)=>english?en:zh;
  const presetLabels:Record<string,[string,string]> = {
    armor:['Light','M9 · 1 bandage'],balanced:['Balanced','All-round kit'],breach:['Assault','Extra supplies'],
  };
  const itemKey=(row:GearItem,i:number)=>row.id+':'+i;
  const actual=availableGear(save.warehouse);
  const isCustom=kit.id===WAREHOUSE_KIT;
  const base=WEAPONS[weaponId];
  const gun=equipped?(gunWithMods(weaponId,gearMods(equipped))??base):base;
  const category=weaponCategory(weaponId);
  const specialty=character.specialty.categories.includes(category);
  const data=[{label:l('伤害','Damage'),value:base.lootAmmo?'≤'+LOOT_DAMAGE_CAP:Math.round(gun.dmg*characterWeaponBonus(character,weaponId).damage)},
    {label:l('射速 / 分','Rate / min'),value:Math.round(gun.rate*60)},{label:l('弹匣','Capacity'),value:gun.mag},{label:l('装填 / 秒','Reload / s'),value:gun.reload}];
  const groups = [
    {id:'plan',label:l('方案','Presets')},{id:'guns',label:l('选枪','Weapons')},
    {id:'armor',label:l('护甲','Armor')},{id:'supply',label:l('补给','Supplies')},
  ] as const;
  useEffect(()=>{if(flipped) backBtn.current?.focus({preventScroll:true});},[flipped]);
  function changeGroup(id:KitGroup){
    setKitGroup(id); setPage(0); setFlipped(false);
  }
  function closeDetails(){setFlipped(false);requestAnimationFrame(()=>flipBtn.current?.focus({preventScroll:true}));}

  const ownedCategories = new Set<string>();
  let options:Option[]=[];
  if(kitGroup==='guns'){
    // Keep a stable row for every owned variant. Selecting one uses the same
    // inventory action as the full editor, never a preview-only assignment.
    options=save.warehouse.items.flatMap((row,i)=>{
      const def=gearDef(row.id);
      if(!def?.weapon)return [];
      const group=weaponCategory(def.weapon);
      ownedCategories.add(group);
      if(gunGroup!=='all'&&gunGroup!==group)return [];
      const selected=isCustom&&sameGear(equipped,row);
      const mods=gearLabel(row);
      return [{key:itemKey(row,i),item:row.id,icon:<GearIcon id={row.id}/>,label:def.name,
        value:mods || (selected?l('已装备','Equipped'):l('库存 ','Stock ')+row.count),selected,
        action:()=>onWarehouse({type:'select',slot:'weapon',gear:row})}];
    });
    // Fresh saves have no stock. Offer actual affordable kits, not dummy rows.
    if(!ownedCategories.size){
      const seen=new Set<string>();
      for(const s of styles){
        const preset=budgetLoadout(s.id,budget);
        if(seen.has(preset.id))continue;
        seen.add(preset.id);
        const id=preset.primary??'pistol';
        options.push({key:s.id,icon:<GearIcon id={id}/>,label:WEAPONS[id].name,
          value:(english?presetLabels[s.id]?.[0]??translate(preset.name):preset.name)+' · '+(english?'':'¥')+fmtMoney(preset.cost),selected:kit.id===preset.id,action:()=>onStyle(s.id)});
      }
    }
  }else if(kitGroup==='plan'){
    options=styles.map(s=>({key:s.id,icon:<DoctrinePack level={s.pack}/>,label:english?presetLabels[s.id]?.[0]??translate(s.name):s.name,
      value:english?presetLabels[s.id]?.[1]??translate(s.note):s.note,
      selected:!isCustom&&s.id===style.id,action:()=>onStyle(s.id)}));
    if(onUseSaved)options.push({key:'custom',icon:<DoctrinePack level={2}/>,label:l('仓库套装','Saved kit'),
      value:actual.weapon?gearDef(actual.weapon.id)?.name??'':l('已保存','Saved'),selected:isCustom,action:onUseSaved});
  }else if(kitGroup==='armor'){
    options=[{key:'unarmored',icon:<span aria-hidden="true">○</span>,label:l('无护甲','No armor'),value:!kit.armor?l('已选','Selected'):l('轻装','Light'),selected:!kit.armor,
      action:()=>onWarehouse({type:'select',slot:'armor'})},...save.warehouse.items.flatMap((row,i)=>{
      const def=gearDef(row.id);if(def?.kind!=='armor')return [];
      const selected=isCustom&&sameGear(actual.armor,row);
      return [{key:itemKey(row,i),item:row.id,icon:<GearIcon id={row.id}/>,label:def.name,value:selected?l('已装备','Equipped'):l('在库','In stock')+' '+row.count,selected,
        action:()=>onWarehouse({type:'select',slot:'armor',gear:row})}];
    })];
  }else{
    options=[{key:'bandages',label:l('绷带','Bandages'),count:kit.bandages},{key:'medkits',label:l('急救针','Medkits'),count:kit.medkits},
      ...THROWABLE_IDS.map(key=>({key,label:THROWABLES[key].name,count:kit.throwables[key]??0}))].map(x=>({key:x.key,icon:<img src={supplyIcon(x.key)} alt=""/>,label:x.label,value:'×'+x.count,action:()=>onVault('supplies')}));
  }
  const cap=4, maxPage=Math.max(0,Math.ceil(options.length/cap)-1), actualPage=Math.min(page,maxPage);
  return <div className="kit-g-room" data-locale={english?'en':'zh'} aria-label={l('绒绒装备室','Plush equipment room')} onKeyDown={e=>{if(e.key==='Escape'&&flipped){e.stopPropagation();closeDetails();}}}>
    <div className="kit-g-main">
      <section className="kit-g-stagebox" aria-label={l('武器展台','Weapon exhibit')}>
        <div className="kit-g-turn" data-flipped={flipped}>
          <div className="kit-g-face kit-g-front" inert={flipped} aria-hidden={flipped}>
            <header><h4 title={translate(base.name)}>{translate(base.name)}</h4><span>{RARITY_NAMES[base.rarity]}</span><small>{l('拖动旋转','Drag to rotate')}</small></header>
            <div className="kit-g-model"><GearIcon id={weaponId} className="kit-g-fallback"/><GunPreview3D weaponId={previewWeaponId} mods={previewWeaponId===weaponId&&equipped?gearMods(equipped):undefined} className="kit-g-preview" visible={!flipped} wideFraming/></div>
            <div className="kit-g-ribbon">
              <label title={l('切换已解锁角色','Switch unlocked operator')}><img src={operatorArt[character.id]} alt=""/>
                <select aria-label={l('切换角色','Switch operator')} value={character.id} onChange={e=>onCharacter(e.currentTarget.value as CharacterDef['id'])}>
                  {Array.from(new Set(['duck' as const,...save.unlockedCharacters])).map(id=><option key={id} value={id}>{id===character.id?character.name:getCharacter(id).name}</option>)}
                </select></label>
              <strong className={specialty?'kit-g-specialty':''} title={specialty?character.specialty.description:character.trait.description}>{translate(category)} · {specialty?l('匹配专精','Matched'):l('未匹配专精','No match')}</strong>
              <button ref={flipBtn} type="button" className="kit-g-inspect" data-inspect onClick={()=>setFlipped(true)}>{l('详情 ↻','Details ↻')}</button>
            </div>
            <dl className="kit-g-stat">{data.slice(0,3).map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
          </div>
          <div className="kit-g-face kit-g-back" inert={!flipped} aria-hidden={!flipped}>
            <header><h4>{base.name}</h4><button ref={backBtn} className="lobby-button" onClick={closeDetails}>{l('返回概览 ↻','Overview ↻')}</button></header>
            <p>{specialty?character.specialty.description:character.trait.description}</p>
            <dl>{[...data,{label:l('护甲','Armor'),value:characterArmor(character,kit.armor)},{label:l('估值','Value'),value:fmtMoney(base.value)}].map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
            <p className="kit-g-trait">{weaponTrait(weaponId)}{weaponPassiveLabel(weaponId)&&' · '+weaponPassiveLabel(weaponId)}</p>
            <button type="button" className="lobby-button" aria-haspopup="dialog" onClick={()=>tunable?onTune(tunable):onVault()}>{tunable?l('武器改装','Weapon tuning'):l('打开军械库','Open armory')}</button>
          </div>
        </div>
      </section>
      <aside className="kit-g-side">
        <div className="kit-g-tabs" role="group" aria-label={l('装备分类','Equipment category')}>
          {groups.map(t=><button type="button" key={t.id} aria-pressed={kitGroup===t.id} onClick={()=>changeGroup(t.id)}>{t.label}</button>)}
        </div>
        <div className="kit-g-list" aria-live="polite" data-mode={kitGroup} style={{gridTemplateRows:'repeat('+Math.max(1,Math.min(cap,options.length))+',minmax(0,1fr))'}}>
          {options.slice(actualPage*cap,(actualPage+1)*cap).map(row=>
            <button type="button" className="kit-g-option" data-item={row.item} key={row.key}
              aria-pressed={row.selected} onClick={()=>{setFlipped(false);row.action();}}>
              <span className="kit-g-icon">{row.icon}</span>
              <span className="kit-g-option-name" title={translate(row.label)}>{translate(row.label)}</span>
              <span className="kit-g-option-info" title={translate(row.value)}>{translate(row.value)}</span>
            </button>)}
          {!options.length&&<button type="button" className="kit-g-option" onClick={()=>{setGunGroup('all');setPage(0)}}>
            {l('此分类已空 · 查看全部','Empty · View all')}
          </button>}
        </div>
        {(kitGroup==='guns'||maxPage>0)&&<div className="kit-g-pager">
          {kitGroup==='guns'&&<>
            {ownedCategories.size?<select aria-label={l('在库分类','Stock category')} value={gunGroup}
              onChange={e=>{setGunGroup(e.target.value);setPage(0);}}>
              <option value="all">{l('全部在库','All owned')}</option>
              {Array.from(ownedCategories,c=><option key={c} value={c}>{c}</option>)}
            </select>:<span>{l('暂无库存，按方案出击','No stock · use a kit')}</span>}
            <button type="button" className="kit-g-shop" aria-haspopup="dialog" onClick={()=>onVault('shop')}>{l('去商店','Shop')}</button>
          </>}
          {maxPage>0&&<div className="kit-g-pagination" aria-label={l('装备分页','Equipment pages')}>
            <button type="button" aria-label={l('上一页','Previous page')} disabled={actualPage===0} onClick={()=>setPage(actualPage-1)}>‹</button>
            <span>{actualPage+1} / {maxPage+1}</span>
            <button type="button" aria-label={l('下一页','Next page')} disabled={actualPage===maxPage} onClick={()=>setPage(actualPage+1)}>›</button>
          </div>}
        </div>}
      </aside>
    </div>
    <footer className="kit-g-footer">
      <span>{isCustom?l('仓库套装','Saved kit'):l('本次配装','Kit cost')} <strong>{l('¥','')}{fmtMoney(kit.cost)}</strong></span>
      {kitGroup==='plan'?<div className="kit-g-budget">
        <BudgetCrown amount={budget} max={budgetMax} balance={save.stash} onDetent={onDetent} onChange={onBudget}/>
      </div>:<button type="button" className="kit-g-reset" onClick={()=>{onStyle('balanced');changeGroup('plan')}}>{l('恢复均衡方案','Reset preset')}</button>}
      <span className="kit-g-money">{l('余额','Coins')} <strong>{l('¥','')}{fmtMoney(save.stash)}</strong></span>
    </footer>
  </div>;
}
