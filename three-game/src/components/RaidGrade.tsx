import type { RaidDifficulty } from '../game/raid-difficulty';
import './RaidGrade.css';

type Props = { value: RaidDifficulty; onChange: (grade: RaidDifficulty) => void; english: boolean };

function Crest({ hero }: { hero: boolean }) {
  return <svg viewBox="0 0 30 32" aria-hidden="true">
    <path d="M4 2h22v15c0 6-5 9-11 13C9 26 4 23 4 17Z" fill={hero ? '#9c403d' : '#367364'} stroke="#ffe5ab" strokeWidth="1.5" />
    <path d="M7 5h16v11q0 5-8 10-8-5-8-10Z" fill="none" stroke="#fff4ce" strokeDasharray="2 2" />
    {hero
      ? <path d="m15 7 2.4 5.2 5.2.8-3.9 3.8.9 5.2-4.6-2.5-4.6 2.5.9-5.2L7.4 13l5.2-.8Z" fill="#ffd071" stroke="#fff2cd" strokeLinejoin="round" />
      : <path d="m10 14 4 4 6-7" fill="none" stroke="#fff2bc" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;
}

export function RaidGrade({ value, onChange, english }: Props) {
  return <div className="raid-grade" role="group" aria-label={english ? 'Raid difficulty' : '行动难度'}>
    {(['normal', 'hero'] as const).map(mode => {
      const hero = mode === 'hero';
      const label = english ? (hero ? 'Heroic' : 'Normal') : (hero ? '英雄' : '普通');
      const note = english ? (hero ? 'Tougher foes · Rarer loot' : 'Standard loot') : (hero ? '敌人更强 · 稀有掉落↑' : '常规敌人 · 标准掉落');
      const detail = hero ? (english ? 'Boss trophy cash +12% on extraction' : '成功撤离时首领奖杯现金加成 12%') : '';
      const description = [label, note, detail].filter(Boolean).join(' · ');
      return <button key={mode} type="button" aria-pressed={mode === value} data-grade={mode}
        title={description} aria-label={description} onClick={() => onChange(mode)}>
        <Crest hero={hero} />
        <span><strong>{label}</strong><small>{note}</small></span>
      </button>;
    })}
  </div>;
}
