import type { ToyId } from './plush-toys';

// Same toy silhouettes in the loadout, shop, museum and stash.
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

const fan = `
  <path d="M66 38Q39 23 42 44Q30 63 49 67L86 62" fill="#8f5969"/>
  <path d="M68 44Q43 28 62 19Q69 12 81 27Q81 5 98 10Q111 12 104 30Q125 19 129 34Q134 45 114 47Q129 59 117 67Q102 75 97 57Q86 79 75 66Q67 58 76 52Z" fill="#f695b5"/>
  <circle cx="92" cy="43" r="13" fill="#f6cf6d"/>
  <path d="M86 43h1m8 0h1m-8 5q3 3 6 0M72 20l4 6m21-10v6m22 11l-5 2m5 23l-5-2m-31 8l3-4" stroke="#fff4d2" stroke-width="3"/>
`;
const lantern = `
  <path d="M19 39Q12 44 19 57L61 58L83 51L68 36Z" fill="#7776a5"/>
  <path d="M64 28Q64 11 81 11T99 29" stroke="#886297" stroke-width="6"/>
  <path d="M59 28Q48 35 54 57Q61 73 91 71Q110 69 120 52Q121 36 106 27Z" fill="#a6c8f1"/>
  <path d="M82 34Q69 49 89 60Q68 61 67 48Q65 37 82 34Z" fill="#ffe59a"/>
  <path d="M93 35l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff4c8"/>
  <path d="M59 60q23 15 48 1M58 33q13-8 41-6" stroke="#ebf8ff" stroke-dasharray="3 4"/>
  <ellipse cx="116" cy="49" rx="7" ry="10" fill="#fff1ce"/>
`;
const bee = `
  <path d="M62 35Q44 10 65 10Q83 12 82 36Q86 8 103 14Q115 25 92 41" fill="#ccf1e6"/>
  <path d="M36 49l-13-8 2 10-6 7 18-3" fill="#9681ab"/>
  <path d="M39 48Q40 30 75 35Q111 26 121 44Q125 61 103 67Q75 75 51 62Q42 58 39 48Z" fill="#f9bc59"/>
  <path d="M57 37Q49 52 57 63m14-27q-5 17 2 32m12-33q-4 14 0 31" stroke="#876080" stroke-width="6"/>
  <path d="M104 45h1m-4 13q3 3 6-1" stroke="#543e5b"/>
  <path d="M102 52h7" stroke="#f78b84" stroke-width="3"/>
  <path d="M52 32v-9m-6 0h13" stroke="#a97468" stroke-width="4"/>
`;
const ray = `<path d="M19 69Q51 65 65 52" stroke="#338891" stroke-width="7"/>
<path d="M60 33L93 10L99 33Q119 44 110 54L83 73L46 53L20 33Z" fill="#74efd3"/>
<path d="M44 44L77 59L101 53L85 72Z" fill="#399c9d"/>
<path d="M70 37h1M96 38h1" stroke-width="7"/><path d="M80 45q3 5 7 0"/>`;
const koi = `<path d="M48 42Q27 16 12 21L23 46L11 68Q24 74 48 55" fill="#ff816c"/>
<ellipse cx="81" cy="45" rx="43" ry="25" fill="#fff1ce"/>
<path d="M90 22Q113 21 122 43Q105 52 90 40ZM64 22Q41 26 47 48L67 42Z" fill="#ff816c"/>
<path d="M78 45Q44 45 54 62Q72 64 78 45Z" fill="#f6ba4e"/>
<circle cx="104" cy="40" r="4" fill="#53374a"/><path d="M110 52q5 4 8-1"/>`;
const art: Record<ToyId, string> = { bubbleWhale: whale, mendBunny: bunny, starLoom: star,
  petalFan: fan, moonBeacon: lantern, honeyHummer: bee, mintRay: ray, ribbonKoi: koi };
export function toyBadge(id: ToyId) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 88" fill="none"><ellipse cx="71" cy="75" rx="46" ry="5" fill="#493545" opacity=".18"/><g stroke="#53374a" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">${art[id]}</g></svg>`;
}
