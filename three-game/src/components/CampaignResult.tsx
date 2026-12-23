import { useLocale } from '../i18n';
import type { RaidMapId } from '../game/map';

import type { CampaignObjectives } from '../game/origin-progress';

export interface CampaignResultProps {
  campaignObjectives?: CampaignObjectives;
  nextCampaignMap?: RaidMapId;
  onNextCampaign?: () => void;
}

export default function CampaignResult({ state, extracted, squadJustUnlocked }: { state?: CampaignObjectives; extracted: boolean; squadJustUnlocked?: boolean }) {
  const en = useLocale() === 'en';
  const cleared = !!state?.cleared && extracted;
  const title = cleared ? (en ? 'Mission complete' : '主线任务完成') : (en ? 'Mission incomplete' : '主线任务未完成');
  const objectives = [
    ['boss', state?.boss, en ? 'Defeat boss' : '击败首领'],
    ['rescue', state?.rescue, en ? 'Rescue companion' : '救出伙伴'],
    ['extract', extracted, en ? 'Extraction' : '成功撤离'],
  ] as const;
  return <section className="h-campaign" data-campaign-result={state ? (cleared ? 'cleared' : 'incomplete') : undefined}
    aria-label={state ? (en ? 'Mission objectives' : '主线目标') : undefined}>
    {state && <><p>{title}</p>
    <ul>
      {objectives.filter(([key]) => key !== 'rescue' || state.rescueRequired).map(([key, done, label]) => <li key={key} data-objective={key} data-done={done}>
        <span aria-hidden="true">{done ? '✓' : '○'}</span> {label}
        <span className="h-campaign-reader">{done ? (en ? ': complete' : '：已完成') : (en ? ': not complete' : '：未完成')}</span>
      </li>)}
    </ul></>}
    {squadJustUnlocked && <strong className="h-squad-unlock" role="status" data-squad-unlock="report">
      <span aria-hidden="true">★ </span>{en ? 'Squad mode unlocked' : '小队模式已解锁'}
    </strong>}
  </section>;
}
