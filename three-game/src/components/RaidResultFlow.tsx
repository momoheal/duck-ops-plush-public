import { useEffect, useState } from 'react';
import { useLocale } from '../i18n';
import type { ScoreEntry } from '../game/storage';
import { GameOverScreen, type GameOverData } from './Menus';
import StoryOverlay, { CampaignOverlay } from './StoryOverlay';
import type { RaidMapId } from '../game/map';
import { rescuedIds } from '../game/rescue';
import { qualifiedStoryObjectives } from '../game/origin-progress';
import type { CampaignResultProps } from './CampaignResult';
import { tacticalClick } from './TacticalLobby';
import victory from '../assets/h-victory.webp';
import defeat from '../assets/h-defeat.webp';
import './raid-result-opening.css';

interface Props extends CampaignResultProps {
  data: GameOverData;
  scores: ScoreEntry[];
  completed: readonly RaidMapId[];
  onRetry: () => void;
  onMenu: () => void;
  canRetryKit: boolean;
  onEpilogue?: (chapter: RaidMapId) => void;
}

export default function RaidResultFlow(props: Props) {
  const { data } = props;
  const { r } = data;
  const en = useLocale() === 'en';
  const won = r.outcome === 'extract';
  const [revealed, setRevealed] = useState(false);
  const [storyDone, setStoryDone] = useState(false);
  const opening = r.mode === 'raid' && !r.training && !revealed;
  useEffect(() => {
    if (!opening) return;
    const id = window.setTimeout(() => setRevealed(true), 2700);
    return () => window.clearTimeout(id);
  }, [opening]);

  if (!opening) return <>
    {data.storyBeats?.length
      ? !storyDone && <CampaignOverlay beats={data.storyBeats} completed={props.completed} rescued={{ [r.mapId]: rescuedIds(r.rescuedCharacter)[0] }} nextMission={props.nextCampaignMap} onEpilogue={props.onEpilogue} onFinish={() => setStoryDone(true)} />
      : !data.debugMode && !props.campaignObjectives && (r.training || (r.mode === 'raid' && qualifiedStoryObjectives(r).cleared)) && <StoryOverlay result={r} />}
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
      {won && data.squadJustUnlocked && <strong className="raid-squad-unlock" role="status" data-squad-unlock="opening">
        <span aria-hidden="true">★ </span>{en ? 'Squad mode unlocked' : '小队模式已解锁'}
      </strong>}
      <button data-show-report type="button" onClick={() => setRevealed(true)}>
        {data.storyBeats?.length ? (en ? 'Continue' : '继续故事') : (en ? 'View report' : '查看战报')} <span aria-hidden="true">›</span>
      </button>
    </div>
  </section>;
}
