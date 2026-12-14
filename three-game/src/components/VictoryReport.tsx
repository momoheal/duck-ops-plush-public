import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ENEMIES, RARITY_COLORS, RARITY_NAMES, fmtMoney, fmtTime, getCharacter, findLoadout, type EnemyType } from '../game/data';
import { ACHIEVEMENTS } from '../game/achievements';
import { getRaidMap } from '../game/map';
import { WAREHOUSE_KIT } from '../game/warehouse';
import type { ScoreEntry } from '../game/storage';
import type { GameOverData } from './Menus';
import { tacticalClick } from './TacticalLobby';
import Portrait from './Portrait';
import { useLocale } from '../i18n';
import './victory.css';

const money = (v:number) => '¥' + fmtMoney(v);
type Row = [ReactNode, ReactNode, ReactNode];

function Medal() {
  return <svg viewBox="0 0 820 284" role="img" aria-label="撤离成功">
    <defs><text style={{fontFamily:"Arial Black, Arial, sans-serif",fontSize:139,fontWeight:1000,letterSpacing:4,strokeLinejoin:"round",paintOrder:"stroke fill"}} id="word" x="410" y="155" textAnchor="middle" textLength="689" lengthAdjust="spacingAndGlyphs">VICTORY</text></defs>
    <use href="#word" fill="var(--shade)" stroke="var(--shade)" strokeWidth="32" y="11"/>
    <use href="#word" fill="var(--rim)" stroke="var(--rim)" strokeWidth="22" y="6"/>
    <use href="#word" fill="var(--gold)" stroke="#fff3d7" strokeWidth="17"/>
    <use href="#word" fill="none" stroke="var(--rim)" strokeWidth="2.4" strokeDasharray="5 4"/>
    <path fill="var(--gold)" d="M385 21l25 -17 25 17 -25 15zM272 23l88 -3v6zM548 23l-88 -3v6z"/>
    <path d="M163 214h494l-22 27 22 27H163l22-27z" fill="var(--rim)"/>
    <rect x="212" y="192" width="396" height="83" rx="24" fill="var(--shade)" stroke="#ffedbb" strokeWidth="5"/>
    <rect x="221" y="201" width="378" height="65" rx="17" fill="none" stroke="#fff4ce" strokeWidth="2" strokeDasharray="6 5"/>
    <text x="410" y="251" fill="#fff6d7" fontSize="51" letterSpacing="6" textAnchor="middle">撤离成功</text>
  </svg>;
}

export default function VictoryReport({returning,data,scores,onRetry,onMenu,onScores,canRetryKit}:{
  returning:boolean; data:GameOverData; scores:ScoreEntry[]; onRetry:()=>void; onMenu:()=>void; onScores:()=>void; canRetryKit:boolean;
}) {
  const {r,rank}=data;
  const english=useLocale()==='en';
  const [tab,setTab]=useState(-1);
  const [page,setPage]=useState(0);
  const [play,setPlay]=useState(0);
  const [done,setDone]=useState(()=>returning || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const gifts=r.items.slice(0,12);
  const book=tab>=0;
  useEffect(()=>{
    if(done)return;
    const timer=setTimeout(()=>setDone(true), 3800+205*gifts.length);
    return ()=>clearTimeout(timer);
  },[done,play,gifts.length]);
  useEffect(()=>{
    if(!book)return;
    const back=(e:KeyboardEvent)=>{
      if(e.code==='Escape'){e.preventDefault();setTab(-1);}
      if(e.code==='KeyR' || (['Space','Enter'].includes(e.code) && !(e.target instanceof HTMLElement && e.target.closest('button'))))e.preventDefault();
    };
    window.addEventListener('keydown',back,true);
    return ()=>window.removeEventListener('keydown',back,true);
  },[book]);
  const enemies=Object.entries(r.killsBy).filter(([,n])=>n>0).map(([id,n])=>({id:id as EnemyType,n,def:ENEMIES[id as EnemyType]}))
    .sort((a,b)=>Number(!!b.def?.boss)-Number(!!a.def?.boss));
  const awards=ACHIEVEMENTS.filter(a=>data.newAchievements?.includes(a.id));
  const kit=r.startedWithoutGear?'零装备':r.kit===WAREHOUSE_KIT?'仓库配装':findLoadout(r.kit)?.name ?? '跑刀';
  const history=[...scores].sort((a,b)=>b.date-a.date);
  const sets:Row[][]=[
    r.items.map(it=>[<><i className="tag" style={{background:RARITY_COLORS[it.rarity]}}/>{it.name}</>,RARITY_NAMES[it.rarity],money(it.value)]),
    enemies.map(({id,n,def})=>[<>{def?.boss && <Portrait id={id} className="size-7" />}{def?.name??id}</>,def?.boss?'首领':'敌人','× '+n]),
    [
      ['本局得分',rank===0?'新纪录':rank>0?'第 '+(rank+1)+' 名':'',fmtMoney(r.score)],
      ['战斗得分','全部计入','+'+fmtMoney(r.killScore)],
      ['物资折现',r.foundGear.length+' 件入库',money(r.cashValue)],
      ['仓库余额','结算后',money(data.stashAfter)],
      [getRaidMap(r.mapId).name,getCharacter(r.characterId).name,fmtTime(r.time)],
      ['装备',kit,'已带回'],
    ],
    history.map(s=>[s.mapId?getRaidMap(s.mapId).name:'行动',new Date(s.date).toLocaleDateString()+' · '+({extract:'撤离',dead:'阵亡',mia:'失踪'})[s.outcome],money(s.value)]),
  ];
  if(data.unlocked)sets[2].push(['营救成功','已解锁',getCharacter(data.unlocked).name]);
  for(const a of awards)sets[2].push([english?a.enName:a.name,'成就','已解锁']);
  const rows=sets[tab]??[];
  const pages=Math.ceil(rows.length/4);
  const choose=(index:number)=>{setPage(0);setTab(index);};
  const delay=(ms:number):CSSProperties=>({animationDelay:ms+'ms'});
  return <div className="victory-view" onClickCapture={tacticalClick}>
    <main className={book?'':'playing'}>
      <div id="scene"/>
      {!book ? <section id="stage" key={play} className={done?'complete':''}>
        <div id="focus" className="float"><Medal/></div>
        <div id="scores">
          <div className="float" style={delay(890)}>带出价值<b>{money(r.value)}</b></div>
          <div className="float" style={delay(1690)}>战斗得分<b>+{fmtMoney(r.killScore)}</b></div>
          <div className="float" style={delay(2490)}>击杀数<b>{r.kills}</b></div>
        </div>
        <div id="gifts" aria-label="本局物资">
          {gifts.map((it,i)=><div key={i} className="gift float" style={{...delay(3290+i*205),'--tier':RARITY_COLORS[it.rarity]} as CSSProperties}>
            <span title={it.name}>{it.name}</span><b>{money(it.value)}</b>
          </div>)}
          {!gifts.length && <span className="empty-gifts">背包空空如也</span>}
        </div>
        {done ? <div id="end">
          <button onClick={onMenu}>返回大厅</button>
          <button id="report" onClick={()=>choose(0)}>查看完整战报 ›</button>
          <button className="primary" onClick={onRetry}>{canRetryKit?'再次部署':'再次部署（跑刀）'}</button>
          <button onClick={()=>{setPlay(play+1);setDone(matchMedia('(prefers-reduced-motion: reduce)').matches);}}>重新播放</button>
        </div> : <button className="skip" onClick={()=>setDone(true)}>跳过动画 ›</button>}
        {done && <div className="victory-notes">
          {r.items.length>12 && <button onClick={()=>choose(0)}>全部物资 ×{r.items.length}</button>}
          {data.unlocked && <button onClick={()=>choose(2)}>营救成功 · {getCharacter(data.unlocked).name}</button>}
          {!!awards.length && <button onClick={()=>choose(2)}>解锁成就 ×{awards.length}</button>}
        </div>}
      </section> : <section className="pad" id="book">
        <header className="line"><h2>{tab===3?'本地计分记录':'行动战报'}</h2><button onClick={()=>choose(-1)}>‹ 返回结算</button></header>
        <nav aria-label="战报分类">{['物资','击杀','评分','历史'].map((name,i)=><button key={name} className={tab===i?'on':''} aria-pressed={tab===i} onClick={()=>choose(i)}>{name}</button>)}</nav>
        <ul aria-live="polite">
          {rows.slice(page*4,page*4+4).map(([a,b,c],i)=><li key={i}><span>{a}</span><small>{b}</small><b>{c}</b></li>)}
          {!rows.length && <li>{['背包空空如也','本局无击杀','','暂无记录'][tab]}</li>}
        </ul>
        <div className="line"><span id="caption">{tab===3?<button onClick={onScores}>本地排行榜</button>:
          [money(r.value)+' · '+r.items.length+' 件','共击杀 '+r.kills+' 名','本局 '+fmtMoney(r.score)+' 分'][tab]}</span>
          {pages>1 && <div id="pager"><button aria-label="上一页" disabled={!page} onClick={()=>setPage(page-1)}>‹</button>
            {page+1}/{pages}<button aria-label="下一页" disabled={page+1>=pages} onClick={()=>setPage(page+1)}>›</button></div>}
        </div>
      </section>}
    </main>
  </div>;
}
