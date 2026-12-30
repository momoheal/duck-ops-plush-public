import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ACHIEVEMENTS } from '../game/achievements';
import { ENEMIES, RARITY_COLORS, RARITY_NAMES, findLoadout, fmtMoney, fmtTime, getCharacter, type EnemyType } from '../game/data';
import { getRaidMap } from '../game/map';
import { rescuedIds } from '../game/rescue';
import type { ScoreEntry } from '../game/storage';
import { WAREHOUSE_KIT, consumableCount } from '../game/warehouse';
import { translate, useLocale } from '../i18n';
import type { GameOverData } from './Menus';
import CampaignResult, { type CampaignResultProps } from './CampaignResult';
import Portrait from './Portrait';
import { PlushAvatar } from './plush-avatars';
import { tacticalClick } from './TacticalLobby';
import './victory-h.css';
import GrowthReceipt, { hasGrowthReceipt } from './GrowthReceipt';

interface Props extends CampaignResultProps {
  data: GameOverData;
  scores: ScoreEntry[];
  onRetry: () => void;
  onMenu: () => void;
  onScores: () => void;
  initiallyReady: boolean;
}
interface Line { title: string; note?: string; value: string; color?: string; portrait?: ReactNode }
type Tab = 0 | 1 | 2 | 3;

// The original proposal's outlined, embroidered wordmark. The ribbon is localized.
function VictoryBadge({ label }: { label: string }) {
  return <svg viewBox="0 0 820 284" role="img" aria-label={label}>
    <defs><text id="h-victory-word" x="410" y="155" textAnchor="middle" textLength="689" lengthAdjust="spacingAndGlyphs">VICTORY</text></defs>
    <use href="#h-victory-word" fill="#12483f" stroke="#12483f" strokeWidth="32" y="11" />
    <use href="#h-victory-word" fill="#825223" stroke="#825223" strokeWidth="22" y="6" />
    <use href="#h-victory-word" fill="#ffda6a" stroke="#fff3d7" strokeWidth="17" />
    <use href="#h-victory-word" fill="none" stroke="#825223" strokeWidth="2.4" strokeDasharray="5 4" />
    <path fill="#ffda6a" d="M385 21l25 -17 25 17 -25 15zM272 23l88 -3v6zM548 23l-88 -3v6z" />
    <path d="M163 214h494l-22 27 22 27H163l22-27z" fill="#825223" />
    <rect x="212" y="192" width="396" height="83" rx="24" fill="#12483f" stroke="#ffedbb" strokeWidth="5" />
    <rect x="221" y="201" width="378" height="65" rx="17" fill="none" stroke="#fff4ce" strokeWidth="2" strokeDasharray="6 5" />
    <text x="410" y="251" fill="#fff6d7" className="h-ribbon" textAnchor="middle">{label}</text>
  </svg>;
}

function pageRows({ data, scores }: Props, en: boolean): Line[][] {
  const { r, rank, xp } = data;
  const t = (zh: string, eng: string) => en ? eng : zh;
  const cash = (v: number) => t('¥', '') + fmtMoney(v);
  const kit = r.startedWithoutGear ? t('零装备', 'No gear') : r.kit === WAREHOUSE_KIT
    ? t('仓库套装', 'Saved kit') : findLoadout(r.kit)?.name ?? t('跑刀', 'Light');
  const kills: Line[] = Object.entries(r.killsBy).flatMap(([id, count]) => {
    if (!count) return [];
    const foe = ENEMIES[id as EnemyType];
    return [{ title: foe?.name ?? id, note: foe?.boss ? t('首领', 'Boss') : '', value: '× ' + count,
      portrait: foe?.boss ? <Portrait id={id as EnemyType} className="h-portrait" /> : undefined }];
  });
  const records: Line[] = [
    { title: t('本局得分','Total score'), note: rank < 0 ? '' : rank ? '#' + (rank + 1) : t('新纪录','New record'), value: fmtMoney(r.score) },
    { title: t('战斗得分','Combat'), note: t('全部计入','Full credit'), value: '+' + fmtMoney(r.killScore) },
    { title: t('物资折现','Cash earned'), value: cash(r.cashValue) },
    { title: t('仓库余额','Balance'), note: t('结算后','After raid'), value: cash(data.stashAfter) },
  ];
  if (consumableCount(r.foundSupplies)) records.push({ title: t('补给入库','Supplies stored'), value: '× ' + consumableCount(r.foundSupplies) });
  if (xp) {
    const p = xp.progress;
    records.push({ title: getCharacter(r.characterId).name, note: 'Lv.' + xp.previousLevel + ' → ' + p.level, value: '+' + fmtMoney(xp.gained) + ' XP' });
    records.push({ title: t('角色经验','Level progress'), value: p.nextXp ? fmtMoney(p.currentXp) + ' / ' + fmtMoney(p.nextXp) : t('已满级','Max level') });
    if (p.bonusHp > xp.previousBonusHp) records.push({ title: t('生命上限','Max HP'), value: '+' + (p.bonusHp - xp.previousBonusHp) });
  } else if (data.debugMode) records.push({ title: t('调试行动','Debug raid'), value: t('不计经验','No XP') });
  records.push({ title: getRaidMap(r.mapId).name, note: getCharacter(r.characterId).name, value: fmtTime(r.time) });
  records.push({ title: kit, note: t('入库装备','Gear stored'), value: '× ' + r.foundGear.length });
  for (const id of rescuedIds(r.rescuedCharacter)) {
    records.push({ title: getCharacter(id).name, value: r.rescueUnlock === true ? t('已加入名册','Joined roster') : t('已安全护送','Escorted to safety'), portrait: <PlushAvatar operator={id} alt="" className="h-portrait" /> });
  }
  for (const a of ACHIEVEMENTS) if (data.newAchievements?.includes(a.id)) {
    records.push({ title: en ? a.enName : a.name, value: t('新成就','Unlocked') });
  }
  // Saved runs are a score-sorted top ten; never infer chronology from rank.
  const history: Line[] = scores.map((s, i) => ({
    title: '#' + (i + 1) + '  ' + (s.mapId ? getRaidMap(s.mapId).name : t('历史行动','Past raid')),
    note: i === rank ? t('本局','This raid') : s.outcome === 'extract' ? t('撤离','Extracted') : s.outcome === 'mia' ? t('失踪','MIA') : t('阵亡','KIA'),
    value: fmtMoney(s.score),
  }));
  return [
    r.items.map(item => ({ title: item.name, note: RARITY_NAMES[item.rarity], value: cash(item.value), color: RARITY_COLORS[item.rarity] })),
    kills, records, history,
  ];
}

function Book({ onClose, start, ...props }: Props & { onClose: () => void; start: Tab }) {
  const en = useLocale() === 'en';
  const { data: { r }, onScores } = props;
  const [tab, setTab] = useState<Tab>(start);
  const [page, setPage] = useState(0);
  const close = useRef<HTMLButtonElement>(null);
  const rows = pageRows(props, en)[tab];
  const pages = Math.ceil(rows.length / 4);
  const categories = en ? ['Loot', 'Kills', 'Score', 'History'] : ['物资', '击杀', '评分', '历史'];
  const caption = [
    (en ? 'Loot ' : '带出 ¥') + fmtMoney(r.value),
    (en ? 'Kills ' : '击杀 ') + r.kills,
    (en ? 'Score ' : '本局得分 ') + fmtMoney(r.score),
  ];
  useEffect(() => {
    close.current?.focus({preventScroll: true});
    function key(e: KeyboardEvent) {
      // The global result shortcuts must not deploy from a report page.
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
      if (['KeyR', 'Space', 'Enter'].includes(e.code)) e.stopPropagation();
    }
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);
  return <section className="h-book" aria-label={en ? 'Raid report' : '行动战报'}>
    <header><h2>{en ? 'Raid report' : '行动战报'}</h2><button ref={close} onClick={onClose}>‹ {en ? 'Back' : '返回结算'}</button></header>
    <nav aria-label={en ? 'Report tabs' : '战报分类'}>{categories.map((name, i) =>
      <button key={i} aria-pressed={tab === i} onClick={() => { setPage(0); setTab(i as Tab); }}>{name}</button>)}</nav>
    <ul aria-live="polite" key={tab + ':' + page}>
      {rows.length === 0 && <li>{en ? 'No entries this time' : '本次没有记录'}</li>}
      {rows.slice(page * 4, page * 4 + 4).map((row, i) =>
        <li key={i}>
          <span title={translate(row.title)}>{row.portrait}{row.color && <i style={{backgroundColor:row.color}} />}{row.title}</span>
          {row.note && <small title={translate(row.note)}>{row.note}</small>}
          <b>{row.value}</b>
        </li>)}
    </ul>
    <footer>
      {tab === 3 ? <button onClick={onScores}>{en ? 'Leaderboard' : '本地排行榜'}</button> : <span>{caption[tab]}</span>}
      {pages > 1 && <div>
        <button aria-label={en ? 'Previous page' : '上一页'} disabled={!page} onClick={() => setPage(page - 1)}>‹</button>
        {page + 1} / {pages}
        <button aria-label={en ? 'Next page' : '下一页'} disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>›</button>
      </div>}
    </footer>
  </section>;
}

export default function VictoryReport(props: Props) {
  const {
    data: { r, xp, newAchievements, debugMode }, onRetry, onMenu, campaignObjectives, nextCampaignMap, onNextCampaign, initiallyReady,
  } = props;
  const en = useLocale() === 'en';
  const [tab, setTab] = useState<Tab | null>(null);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(() => initiallyReady || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const report = useRef<HTMLButtonElement>(null);
  const count = Math.min(12, r.items.length);
  const delay = (ms: number): CSSProperties => ({animationDelay: ms + 'ms'});
  const stats = [[en ? 'Loot' : '带出价值', (en ? '' : '¥') + fmtMoney(r.value)], [en ? 'Combat' : '战斗得分', '+' + fmtMoney(r.killScore)], [en ? 'Kills' : '击杀数', String(r.kills)]];
  const rescued = rescuedIds(r.rescuedCharacter);
  const newCount = newAchievements?.length ?? 0;
  useEffect(() => {
    if (ready) return;
    const id = window.setTimeout(() => setReady(true), 3970 + Math.max(count - 1, 0) * 205);
    return () => window.clearTimeout(id);
  }, [run, count, ready]);
  function back() {
    setTab(null);
    requestAnimationFrame(() => report.current?.focus({preventScroll:true}));
  }
  const next = nextCampaignMap && onNextCampaign && (!campaignObjectives || campaignObjectives.cleared);
  const again = campaignObjectives && !campaignObjectives.cleared;
  const home = campaignObjectives?.cleared && !nextCampaignMap;
  const missionAction = Boolean(next || again || home);
  const growth = hasGrowthReceipt(props.data);
  const primary = <button type="button" className="h-again" data-raid-primary
    data-raid-next={next ? nextCampaignMap : undefined}
    title={next && nextCampaignMap ? translate(getRaidMap(nextCampaignMap).name) : undefined}
    onClick={next ? onNextCampaign : home ? onMenu : onRetry}>
    {next ? (en ? 'Prepare Next Mission' : '准备下一关') : again ? (en ? 'Retry Mission' : '再试本关') : home ? (en ? 'Back to Lobby' : '回到大厅') : (en ? 'Redeploy' : '再次部署')}
  </button>;
  return <div className="h-victory" data-book={tab !== null} onClickCapture={tacticalClick}>
    {tab !== null ? <Book {...props} start={tab} onClose={back} /> :
    <section className="h-stage" key={run} data-ready={ready} data-campaign={!!campaignObjectives} data-growth={growth} aria-label={en ? 'Victory' : '撤离成功'}>
      <div className="h-badge h-arrive"><VictoryBadge label={en ? 'EXTRACTED' : '撤离成功'} /></div>
      <div className="h-scores">
        {stats.map(([label, value], i) => <div key={i} className="h-arrive" style={delay(890 + 800 * i)}>
          <span>{label}</span><b data-digits={value.length > 9 ? 'many' : undefined}>{value}</b>
        </div>)}
      </div>
      <div className="h-gifts" aria-label={en ? 'Extracted items' : '本局物资'}>
        {!count && <p className="h-arrive" style={delay(3290)}>{en ? 'No loot carried out' : '本次未带出物资'}</p>}
        {r.items.slice(0, count).map((item, i) => {
          const more = i === 11 && r.items.length > 12;
          const name = more ? (en ? 'More in report' : '更多物资见战报') : translate(item.name);
          return <div className="h-gift h-arrive" key={i} style={{...delay(3290 + i * 205), '--tier': RARITY_COLORS[item.rarity]} as CSSProperties}>
            <span title={name}>{name}</span>
            <b>{more ? '+' + (r.items.length - i) : (en ? '' : '¥') + fmtMoney(item.value)}</b>
          </div>;
        })}
      </div>
      <button className="h-receipt h-arrive" style={delay(3290)} onClick={() => setTab(2)} disabled={!ready}>
        <span>{en ? 'Total' : '本局得分'} {fmtMoney(r.score)}</span>
        {xp && <span>Lv.{xp.progress.level} +{fmtMoney(xp.gained)} XP</span>}
        {debugMode && <span>{en ? 'Debug · No XP' : '调试行动不计经验'}</span>}
        {!!rescued.length && <span>{en ? 'Rescued' : '救出'} ×{rescued.length}</span>}
        {!!newCount && <span>{en ? 'Achievements' : '新成就'} ×{newCount}</span>}
        <span aria-hidden="true">›</span>
      </button>
      <GrowthReceipt data={props.data} />
      {campaignObjectives && <CampaignResult state={campaignObjectives} extracted />}
      {ready ? <footer className="h-end" data-mission-action={missionAction} data-campaign-final={!!home}>
        {missionAction && primary}
        {!home && <button onClick={onMenu}>{en ? 'Lobby' : '返回大厅'}</button>}
        <button ref={report} className="h-report" onClick={() => setTab(0)}>{en ? 'Full report' : '查看完整战报'} ›</button>
        {!missionAction && primary}
        <button onClick={() => { setRun(run + 1); setReady(matchMedia('(prefers-reduced-motion: reduce)').matches); }}>{en ? 'Replay' : '重新播放'}</button>
      </footer> : <button className="h-skip" onClick={() => setReady(true)}>{en ? 'Skip animation' : '跳过动画'} ›</button>}
    </section>}
  </div>;
}
