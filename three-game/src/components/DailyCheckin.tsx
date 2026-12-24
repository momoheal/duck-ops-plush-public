import { useEffect, useState } from 'react';
import { CHECKIN_REWARDS, checkinState, localCheckinDay } from '../game/daily-checkin';
import type { SaveData } from '../game/storage';
import { supplyIcon } from '../game/supply-icons';
import { useLocale } from '../i18n';
import GearIcon from './GearIcon';
import LobbyDialog from './LobbyDialog';
import './daily-checkin.css';

function useCalendarDay() {
  const [day, setDay] = useState(localCheckinDay);
  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      clearTimeout(timer);
      const now = new Date();
      setDay(localCheckinDay(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(refresh, Math.max(500, midnight.getTime() - now.getTime() + 100));
    };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return day;
}

function CoinMark() {
  return <svg className="checkin-coin" viewBox="0 0 42 42" aria-hidden="true">
    <circle cx="21" cy="22" r="17" fill="#a65a2c" />
    <circle cx="21" cy="19" r="17" fill="#efb849" stroke="#a96a28" strokeWidth="1.5" />
    <circle cx="21" cy="19" r="13.5" fill="none" stroke="#ffe4a0" strokeDasharray="2 2" strokeWidth="1.5" />
    <path d="m21 9 2.8 6 6.5 1-4.7 4.5 1.1 6.6-5.7-3-5.7 3 1.1-6.6-4.7-4.5 6.5-1Z" fill="#fff1bb" stroke="#c48734" strokeWidth=".9" />
  </svg>;
}

export function DailyCheckinEntry({save, onOpen}: {save: SaveData; onOpen: () => void}) {
  const english = useLocale() === 'en';
  const day = useCalendarDay();
  const state = checkinState(save, day);
  return <button type="button" className="lobby-button checkin-entry" data-daily-checkin aria-haspopup="dialog"
    data-ready={state === 'ready'} onClick={onOpen}>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-12 4 2.5 2.5L16 12"/>
    </svg>
    <span>{english ? '7-day gifts' : '七日签到'}</span>
    <small>{save.checkin.dates.length}/7</small>
  </button>;
}

export default function DailyCheckin({save, onClaim, onClose}: {save: SaveData; onClaim: () => boolean; onClose: () => void}) {
  const english = useLocale() === 'en';
  const l = (zh: string, en: string) => english ? en : zh;
  const today = useCalendarDay();
  const count = save.checkin.dates.length;
  const state = checkinState(save, today);
  const [claimedHere, setClaimedHere] = useState(false);
  const [claimFailed, setClaimFailed] = useState(false);
  const cardState = (index: number) => index < count ? 'received' : index === count && state === 'ready' ? 'ready' : 'pending';
  const label = (index: number) => index < count ? l('已领取','Claimed') : index === count && state === 'ready' ? l('可领取','Ready') : l('待领取','Upcoming');
  const rewardName = (reward: typeof CHECKIN_REWARDS[number]) => reward.kind === 'coins'
    ? l('金币','Coins') : reward.kind === 'supplies'
      ? reward.key === 'bandages' ? l('绷带','Bandages') : l('急救针','Medkits') : l('赤绒至臻护甲','Crimson Felt Armor');

  return <LobbyDialog title={l('七日签到礼','Seven-day gifts')} onClose={onClose}>
    <section className="checkin-board">
      <div className="checkin-intro">
        <div><b>{l('一针一线，七日相伴','Seven little gifts, one grand reward')}</b>
          <small>{l('每天领取一次 · 漏签不清零','Claim once per day · No streak reset')}</small></div>
        <div className="checkin-progress" aria-label={l('签到进度','Check-in progress')}>
          <b>{count}<span>/7</span></b>
          <div className="checkin-stitches" aria-hidden="true">{CHECKIN_REWARDS.map((_, i) => <i key={i} data-done={i < count}/>)}</div>
        </div>
      </div>

      <div className="checkin-gifts">
        <div className="checkin-grid">
          {CHECKIN_REWARDS.slice(0, 6).map((reward, index) => <article key={index} className="checkin-card" data-checkin-day={index + 1} data-state={cardState(index)}>
            <header><b>{l('第 '+(index+1)+' 天','Day '+(index+1))}</b><span>{label(index)}</span></header>
            <div className="checkin-item">
              {reward.kind === 'coins' ? <CoinMark/> : reward.kind === 'supplies' ? <img src={supplyIcon(reward.key)} alt="" draggable={false}/> : null}
              <div><strong>{reward.kind === 'armor' ? '×1' : reward.kind === 'coins' ? reward.quantity.toLocaleString(english?'en-US':'zh-CN') : '×'+reward.quantity}</strong><small>{rewardName(reward)}</small></div>
            </div>
          </article>)}
        </div>
        <article className="checkin-grand" data-checkin-day="7" data-state={cardState(6)}>
          <header><b>{l('第 7 天 · 终极礼','Day 7 · Grand gift')}</b><span>{label(6)}</span></header>
          <GearIcon id="armor7" className="checkin-armor-art" />
          <div className="checkin-armor-text">
            <span className="checkin-rarity">{l('至臻 · 红色','Mythic · Red')}</span>
            <strong>{l('赤绒至臻护甲','Crimson Felt Armor')}</strong>
            <small>{l('护甲 180 · 专属奖励','180 armor · Check-in exclusive')}</small>
          </div>
        </article>
      </div>

      <footer className="checkin-footer">
        <p role="status" aria-live="polite" data-checkin-status={state}>
          {claimFailed ? l('签到状态已变化，请稍后重试','Check-in changed. Please try again.') :
           claimedHere ? l('签到成功！奖励已存入仓库。','Claimed! Your reward is in the stash.') :
           state === 'complete' ? l('七份奖励已全部领取！','All seven gifts collected!') :
           state === 'today' ? l('今日已签到，下次可用日期继续。','Already claimed today. Continue on a later day.') :
           state === 'stock-full' ? l('该补给库存已满，请先整理仓库。','Supply stock is full. Make room in the stash.') :
           l('领取后自动存入仓库，无需手动购买。','Rewards go straight to your stash.')}
        </p>
        <button type="button" className="lobby-button lobby-primary checkin-claim" data-checkin-claim disabled={state !== 'ready'}
          onClick={() => { const ok = onClaim(); setClaimedHere(ok); setClaimFailed(!ok); }}>
          {state === 'ready' ? l('领取第 '+(count+1)+' 天奖励','Claim day '+(count+1)) :
           state === 'complete' ? l('已全部领取','All claimed') :
           state === 'stock-full' ? l('库存已满','Stock full') : l('今日已签到','Claimed today')}
        </button>
      </footer>
    </section>
  </LobbyDialog>;
}
