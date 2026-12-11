import type { TalentGlyph } from '../game/data';

const shapes: Record<TalentGlyph, string> = {
  pack: 'M10 11V9a6 6 0 0 1 12 0v2m-13 0h14q3 0 3 4v10q0 3-3 3H9q-3 0-3-3V15q0-4 3-4Zm1 8h12v5H10zm6-8v5',
  ripple: 'M4 17q4-2 7 0t7 0 8 0m-20 5q4-2 7 0t7 0 7 0M16 4q6 6 6 9a6 6 0 0 1-12 0q0-3 6-9Z',
  sight: 'M3 16q5-7 13-7t13 7q-5 7-13 7T3 16Zm13-4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM16 3v3m0 20v3',
  wing: 'M5 25q0-10 7-16 5-4 15-4-3 6-9 9l6-1q-1 5-8 8l4 0q-5 6-15 4Zm1-2q5-2 9-8',
  paw: 'M8 23q0-4 4-6 4-4 8 0 4 2 4 6 0 5-8 3-8 2-8-3Zm1-13a3 4 0 1 1-6 0 3 4 0 1 1 6 0Zm10-3a3 4 0 1 1-6 0 3 4 0 1 1 6 0Zm10 3a3 4 0 1 1-6 0 3 4 0 1 1 6 0Z',
  cross: 'M11 5h10v6h6v10h-6v6H11v-6H5V11h6z',
  shield: 'M16 4 26 8v7q0 8-10 13C6 23 6 18 6 15V8l10-4Zm-5 11 3 3 7-7',
  crest: 'M7 24q-4-4-2-11 4 0 7 3-3-8 1-11 5 0 6 9 3-6 7-7 4 8-2 15-7 6-17 2Z',
  feather: 'M5 27q7-7 10-12m-6 9q-4-8 4-16 5-5 14-5 0 10-5 16-6 7-13 5Zm7-10 6-3m-3 5-1-5',
  seed: 'M16 24C5 23 4 14 5 8q10 1 11 10C16 8 24 5 28 6q0 13-12 18Zm0-1v5',
  burrow: 'M4 26h24M6 25v-6Q6 8 16 7q9 1 10 12v6m-14-1v-5q0-5 4-5t4 5v5m-15-9h3m15 0h3',
  tooth: 'M7 8q2-4 9-1 7-3 9 1 4 5-1 12-1 7-4 7-2-1-2-6 0-3-2-3t-2 3q0 5-2 6-3 0-4-7Q3 13 7 8Z',
  wheel: 'M16 5a11 11 0 1 1 0 22 11 11 0 0 1 0-22Zm0 4v14m-7-7h14m-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  ear: 'M11 26q-6-4-6-12 0-9 4-10 4 0 5 14 1-2 4-1 0-12 4-13 4 0 4 9 0 9-5 13-6 3-10 0Zm-1-9L8 9m14 8 1-8',
  cliff: 'M2 26 11 10l4 6 5-11 10 21H2Zm8-13 3 4 2-1m3-7 3 4 2-2',
  egg: 'M16 4c7 0 11 12 11 16 0 5-5 8-11 8S5 25 5 20C5 16 9 4 16 4Zm-8 13 5 3 3-5 4 5 4-4',
};

export default function TalentIcon({ glyph, signature = false }: { glyph: TalentGlyph; signature?: boolean }) {
  return (
    <svg className="talent-icon" data-signature={signature} viewBox="0 0 36 36" aria-hidden="true">
      <rect className="talent-icon-field" x="1" y="1" width="34" height="34" rx="10" />
      <rect className="talent-icon-stitch" x="3.5" y="3.5" width="29" height="29" rx="8" />
      <path className="talent-icon-glyph" transform="translate(4 4) scale(.875)" d={shapes[glyph]} />
    </svg>
  );
}
