import FeltSelect from './FeltSelect';
import { useId } from 'react';
import { useLocale } from '../i18n';
import { ENEMIES } from '../game/data';
import { BOSS_MUSEUM, BOSS_VIEWS, type BossView } from '../game/boss-museum-art';
import './boss-museum.css';

export type BossMuseumSelection = { index:number; angle:BossView };
const zhAngles = ['正面','左前 45°','右前 45°'] as const;
const enAngles = ['Front','Left 45°','Right 45°'] as const;
const number = (index:number) => String(index+1).padStart(2,'0');

export default function BossMuseum({ defeated, value, onPick }: {
  defeated:readonly string[];
  value:BossMuseumSelection;
  onPick:(next:BossMuseumSelection)=>void;
}) {
  const en=useLocale()==='en';
  const t=(zh:string,english:string)=>en?english:zh;
  const field=useId();
  const record=BOSS_MUSEUM[value.index];
  const shown=defeated.includes(record.id);
  const angleIndex=BOSS_VIEWS.indexOf(value.angle);
  const earned=BOSS_MUSEUM.filter(x=>defeated.includes(x.id)).length;
  const fileName=(index:number)=>{
    const item=BOSS_MUSEUM[index];
    return defeated.includes(item.id)?t(ENEMIES[item.id].name,item.en)
      :t('未解锁档案 '+number(index),'Locked file '+number(index));
  };
  const name=fileName(value.index);
  const pick=(index:number)=>onPick({...value,index});
  return (
    <section className="boss-museum" aria-label={t('首领档案','Boss archive')}>
      <figure className="boss-museum-portrait" data-locked={!shown}>
        {shown ? <img width={272} height={272} draggable={false} src={record.images[angleIndex]}
          alt={name+' · '+(en?enAngles:zhAngles)[angleIndex]} />
          : <div className="boss-museum-seal" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="8" y="17" width="24" height="17" rx="4"/>
              <path d="M13 17v-5a7 7 0 0 1 14 0v5M20 24v4"/>
            </svg>
            <span>{number(value.index)}</span>
          </div>}
      </figure>
      <div className="boss-museum-file">
        <div className="boss-museum-index">
          <label htmlFor={field}>{t('选择档案','Choose file')}</label>
          <span>{t('已记录','Recorded')} {earned}/{BOSS_MUSEUM.length}</span>
        </div>
        <div className="boss-museum-picker">
          <button type="button" className="lobby-button" disabled={value.index===0}
            aria-label={t('上一份档案','Previous file')} onClick={()=>pick(value.index-1)}>
            <span aria-hidden="true">‹</span>
          </button>
          <FeltSelect field="boss-file" id={field} label={t('选择档案','Choose file')}
            value={value.index} onChange={pick} choices={BOSS_MUSEUM.map((_,value)=>({value,label:fileName(value)}))}/>
          <button type="button" className="lobby-button" disabled={value.index===BOSS_MUSEUM.length-1}
            aria-label={t('下一份档案','Next file')} onClick={()=>pick(value.index+1)}>
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="boss-museum-heading" aria-live="polite">
          <span>{t('档案','FILE')} {number(value.index)}</span>
          <h3>{name}</h3>
        </div>
        <p className="boss-museum-caption">{shown?record.detail[en?1:0]
          :t('击败这位首领后解锁三个视角。','Defeat this boss to unlock its three views.')}</p>
        {shown&&<div className="boss-museum-angles" role="group" aria-label={t('肖像视角','Portrait angle')}>
          {BOSS_VIEWS.map((angle,i)=><button key={angle} type="button" className="lobby-button"
            aria-pressed={value.angle===angle} onClick={()=>onPick({...value,angle})}>
            {(en?enAngles:zhAngles)[i]}
          </button>)}
        </div>}
      </div>
    </section>
  );
}
