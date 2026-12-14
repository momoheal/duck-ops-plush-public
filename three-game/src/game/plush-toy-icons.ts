import type { ToyId } from './plush-toys';

// Same three toy silhouettes in the loadout, shop, museum and stash.
const whale = `
  <path fill="#3cabae" d="M44 56Q16 70 12 48Q22 42 32 46Q16 37 25 24Q42 30 44 56Z"/>
  <path fill="#70dce0" d="M106 52Q103 73 67 71Q44 71 31 55Q41 54 44 40Q50 17 79 21Q109 24 106 52Z"/>
  <path fill="#fff3d6" d="M46 65Q66 63 70 57Q80 52 104 54Q98 72 70 72Q55 72 46 65Z"/>
  <path fill="#359ca6" d="M67 51Q48 54 51 63Q67 67 72 53"/>
  <path d="M87 49Q93 55 100 48"/>
  <path d="M47 43Q58 17 87 27" stroke="#d6ffff" stroke-dasharray="3 5"/>
  <circle cx="80" cy="40" r="4" fill="#483343"/><circle cx="79" cy="39" r="1" stroke="white"/>
  <path d="M74 48h6" stroke="#fb999d" stroke-width="4"/>
  <g fill="#bdffff" fill-opacity=".62" stroke="#468e9d"><circle cx="115" cy="29" r="9"/><circle cx="130" cy="49" r="5"/><circle cx="99" cy="13" r="4"/></g>
  <path stroke="#fff" d="M111 26l2-2M128 48l1-1"/>
`;

const bunny = `
  <path d="M69 40Q39 12 53 7Q66 1 77 35Q75 3 89 5Q106 8 87 41" fill="#fcaac1"/>
  <path d="M60 15L69 30M89 13l-4 16" stroke="#ffe9dd" stroke-width="6"/>
  <circle cx="31" cy="51" r="12" fill="#fff7d9"/>
  <path fill="#f699b0" d="M33 51Q35 31 56 31L83 29Q115 27 115 49Q115 66 95 68L48 70Q27 69 33 51Z"/>
  <path d="M60 37Q47 50 61 66" stroke-dasharray="3 4" stroke="#af5577"/>
  <path d="M79 58Q71 53 75 46Q80 42 86 46Q96 43 99 49Q102 58 88 59Z" stroke="none" fill="#fff3d6"/>
  <path d="M82 52Q86 57 87 50Q88 57 92 52M86 49h2"/>
  <g fill="#493747"><circle cx="74" cy="44" r="3"/><circle cx="100" cy="43" r="3"/></g>
  <rect x="36" y="40" width="20" height="20" rx="5" fill="#fdf4e4"/>
  <path stroke="#cf648c" d="M41 50h10m-5-5v10" stroke-width="4"/>
  <path stroke="#55b4b2" d="M109 60Q128 45 117 37Q105 30 111 49Q124 70 132 53"/>
`;

const star = `
  <path fill="#8171bc" d="M20 46Q26 20 53 26L95 31Q120 33 126 45Q118 63 94 65L60 67Q30 69 20 46Z"/>
  <path fill="#d0c7ff" d="M22 46L43 35L68 43L126 45L101 56L61 59Z"/>
  <path d="M35 31Q43 44 35 60M47 29Q58 45 46 65M101 32Q91 43 102 62" fill="none" stroke="#ffdda0" stroke-width="4"/>
  <path fill="#ffc455" d="M74 12L84 31L105 34L91 50L94 72L73 62L53 72L57 49L41 34L63 31Z"/>
  <path d="M74 22L81 36L95 38L85 49L87 62L73 55L60 62L63 48L53 38L67 36Z" stroke="#fff2bd" stroke-dasharray="3 4"/>
  <path d="M66 42v3m15-3v3m-11 5q4 5 8 0"/>
  <path fill="#fff4a0" d="M113 12l3 6l6 3l-6 3l-3 6l-3-6l-6-3l6-3Z"/>
  <path d="M12 29Q3 17 21 21Q35 21 39 37" stroke="#9572cd"/>
`;

const art: Record<ToyId, string> = { bubbleWhale: whale, mendBunny: bunny, starLoom: star };
export function toyBadge(id: ToyId) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 88" fill="none"><ellipse cx="71" cy="75" rx="46" ry="5" fill="#493545" opacity=".18"/><g stroke="#53374a" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">${art[id]}</g></svg>`;
}
