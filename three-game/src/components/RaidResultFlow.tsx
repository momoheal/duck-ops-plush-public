import { useEffect, useState } from 'react';
import { useLocale } from '../i18n';
import type { ScoreEntry } from '../game/storage';
import { GameOverScreen, type GameOverData } from './Menus';
import StoryOverlay from './StoryOverlay';
import { tacticalClick } from './TacticalLobby';
import victory from '../assets/h-victory.webp';
import defeat from '../assets/h-defeat.webp';
import './raid-result-opening.css';

interface Props {
  data: GameOverData;
  scores: ScoreEntry[];
  onRetry: () => void;
  onMenu: () => void;
  canRetryKit: boolean;
}

export default function RaidResultFlow(props: Props) {
  const { data } = props;
  const { r } = data;
  const en = useLocale() === 'en';
  const won = r.outcome === 'extract';
  const [revealed, setRevealed] = useState(false);
  const opening = r.mode === 'raid' && !r.training && !revealed;
  useEffect(() => {
    if (!opening) return;
    const id = window.setTimeout(() => setRevealed(true), 2700);
    return () => window.clearTimeout(id);
  }, [opening]);

  if (!opening) return <>
    {!data.debugMode && <StoryOverlay result={r} />}
    <GameOverScreen {...props} />
  </>;

  const note = won ? (en ? 'Extraction complete' : '撤离成功') :
    r.outcome === 'mia' ? (en ? 'Missing in action' : '行动失败 · 失踪') : (en ? 'Killed in action' : '行动失败 · 阵亡');
  return <section className="raid-result-opening" data-outcome={won ? 'victory' : 'defeat'}
    aria-labelledby="raid-opening-title" aria-describedby="raid-opening-note" onClickCapture={tacticalClick}>
    <img className="raid-opening-art" src={won ? victory : defeat} alt="" decoding="sync" draggable={false} />
    <div className="raid-opening-ticket">
      <span className="raid-opening-seal" aria-hidden="true">{won ? '★' : '✦'}</span>
      <h1 id="raid-opening-title">{won ? 'VICTORY' : 'DEFEAT'}</h1>
      <p id="raid-opening-note">{note}</p>
      <button data-show-report type="button" onClick={() => setRevealed(true)}>
        {en ? 'View report' : '查看战报'} <span aria-hidden="true">›</span>
      </button>
    </div>
  </section>;
}
