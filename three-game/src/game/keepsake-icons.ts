// Tiny felt appliqués for Sunny’s travel album. Shared shapes keep the offline bundle small.
// Each icon is an independent image: the same URL works in an <img> and in the raid canvas.
const cocoa = '#653c38', milk = '#fff2cb', amber = '#ffbc3c', poppy = '#ed6058',
  pink = '#ffa89a', mint = '#71c5b7', lake = '#347e88', plum = '#9466ae', jam = '#9f414c';
const p = (d: string, c = 'none', s = cocoa, w = 2.3) =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const seam = (d: string, c = milk) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.7" stroke-dasharray="2.6 3.2"/>`;
const e = (x: number, y: number, a: number, b: number, c: string, s = cocoa, w = 2.3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const r = (x: number, y: number, a: number, b: number, rad: number, c: string, s = cocoa) =>
  `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${rad}" fill="${c}" stroke="${s}" stroke-width="2.3"/>`;
const dot = (x: number, y: number, rad = 2, c = cocoa) => e(x, y, rad, rad, c, 'none');
const turn = (deg: number, x: number, y: number, art: string) =>
  `<g transform="rotate(${deg} ${x} ${y})">${art}</g>`;
const star = (x: number, y: number, size: number, c = amber) =>
  `<g transform="translate(${x} ${y}) scale(${size})">` +
  p('M-4 -5 Q0 -16 4 -5 Q16 -4 7 3 Q10 15 0 8 Q-10 15 -7 3 Q-16 -4 -4 -5Z', c, cocoa, 1.7) + '</g>';
const sparkle = (x: number, y: number) =>
  p(`M${x} ${y-5}q0 5 4 5q-4 0 -4 5q0 -5 -4 -5q4 0 4 -5`, milk, '#eb9136', 1.5);
const smile = (x: number, y: number) => dot(x-6,y) + dot(x+6,y) +
  p(`M${x-2} ${y+3}q2 3 4 0`, 'none', cocoa, 1.6);
const duck = (x: number, y: number) => `<g transform="translate(${x} ${y})">` +
  e(0,0,13,12,'#ffd65b') + p('M-4 -11q-3 -6 2 -4q3 -5 5 3',amber) +
  dot(-6,-1) + dot(6,-1) + e(0,3,4.6,2.6,'#f98d38',cocoa,1.5) +
  dot(-9,3,2,pink) + dot(9,3,2,pink) + '</g>';
const loop = (x: number, y: number) => e(x,y,6,6,amber) + dot(x,y,2.5,milk);
const carrotTop = p('M29 22Q12 6 27 8L30 12Q32 -5 38 10L37 14Q51 4 45 16L36 23Z',mint);
const ribbon = p('M30 15C8 -9 6 29 30 21L34 21C59 29 54 -7 34 15Z',poppy) +
  p('M20 14L30 18M44 14L34 18','none',jam,2) + e(32,17,5,5,pink);
const designs: Record<string, () => string> = {
  sock: () => turn(-10,32,32,
    p('M19 14H43V33C62 31 62 52 48 55L29 57Q16 56 17 42Z',plum) +
    p('M47 33C60 34 61 51 48 55Q37 45 47 33Z',pink) +
    seam('M21 21L20 43Q19 55 32 53L43 52') + star(32,33,.86) +
    e(19,11,5,7,'none') + r(12,10,36,11,5,milk) + seam('M17 16H42',plum)),
  radio: () => turn(-9,32,32,
    p('M10 9h4q4 7 8 0h6q4 7 8 0h6q4 7 8 0h4v6q-7 4 0 8v6q-7 4 0 8v6q-7 4 0 8v5h-6q-4 -7 -8 0h-5q-4 -7 -8 0h-5q-4 -7 -8 0h-4v-6q7 -4 0 -8v-6q7 -4 0 -8v-6q7 -4 0 -8Z',milk) +
    r(16,15,32,35,4,mint) + duck(32,33) + p('M37 46q4 -3 9 -1t12 0M37 51q4 -3 9 -1t12 0','none',lake,1.8)),
  hdd: () => p('M16 43L22 17H39L44 43Z',milk) + r(10,40,39,16,4,poppy) +
    seam('M14 51H45') + p('M49 48H56V39') + dot(56,38,3,amber) +
    [0,90,180,270].map(d=>turn(d,30,22,p('M30 22L19 9Q21 4 30 4Z',d%180?amber:mint))).join('') +
    loop(30,22) + p('M51 22V10L57 8') + e(48,22,4,3,plum),
  chem: () => r(23,4,18,13,3,'#cf8651') +
    p('M22 15V21C0 33 12 58 22 58H42C55 58 63 32 42 21V15Z','#bfe8d8') +
    p('M25 47L28 29H37L41 47Z',milk) + p('M26 39L38 35L39 40L26 44Z',poppy,'none') +
    r(27,25,11,7,1,amber) + p('M22 26L32 17L43 26Z',poppy) +
    p('M14 46q5 -5 12 0t12 0t12 0Q48 56 41 56H23Q17 56 14 46Z',mint,lake,1.6) +
    r(19,10,26,7,3,milk) + p('M17 38Q18 32 21 31','none','#fff',2.8) + sparkle(48,20),
  chip: () => turn(9,32,32,loop(32,10) + r(11,14,42,43,7,poppy) +
    r(16,19,32,31,6,lake) + dot(39,26,4,amber) + p('M17 43L26 31L33 40L38 35L47 44V48H17Z',mint,'none') +
    p('M32 19V49M17 34H47','none',milk,3) + seam('M17 53H47') + star(14,17,.7)),
  tablet: () => p('M42 7C29 17 30 39 52 44C25 70 -6 26 34 7Q37 6 42 7Z',amber) +
    seam('M29 15C12 32 31 53 44 46') +
    p('M46 16C52 21 51 29 42 28S41 16 46 16Z',milk) +
    p('M45 21Q60 14 55 32T57 53Q51 60 44 55','none',poppy,3) + sparkle(49,9) + sparkle(11,48),
  drone: () => e(32,28,23,23,pink) + e(32,28,17,17,milk) +
    p('M10 28H54M32 6V49M16 12L48 44M16 44L48 12','none',jam,2) +
    p('M16 56L32 24L48 56H40L32 39L24 56Z',mint) + r(12,53,40,6,3,amber) +
    [4,43].map((x,i)=>r(x,20,17,17,6,milk) + r(x,29,17,9,4,i?plum:poppy) + dot(x+8,33,2,milk)).join('') +
    star(32,27,.95),
  statue: () => duck(32,25) + p('M10 30L19 37L26 28L34 37L43 29L49 36L54 31C57 68 7 67 10 30Z',milk) +
    dot(21,43,3,mint) + dot(34,49,4,pink) + dot(44,42,3,plum) + sparkle(11,19) + sparkle(49,11),
  tear: () => loop(32,10) + e(32,52,6,6,'#b77446') +
    p('M13 43C21 39 10 17 32 17S44 39 51 43Q57 51 49 51H15Q7 51 13 43Z',amber) +
    seam('M15 45H49') + smile(32,33) + ribbon,
  laptop: () => e(32,16,13,12,'none') + r(14,20,36,34,8,lake) +
    r(19,24,26,25,5,amber) + star(32,36,.8,milk) + r(11,15,42,8,4,mint) +
    r(12,48,40,9,4,poppy) + seam('M17 53H47') + turn(-23,49,46,r(44,35,10,24,4,poppy) +
    p('M45 42H53M45 51H53','none',milk,2)) + sparkle(9,29),
  heart: () => r(39,4,7,26,3,lake) + e(15,20,9,9,'#d88a52') + e(49,20,9,9,'#d88a52') +
    r(12,16,40,42,12,'#e7a967') + dot(22,28) + dot(42,28) + e(32,34,9,7,milk) +
    e(32,32,3,2,cocoa) + p('M32 34V37M22 46H42M25 51H39') + sparkle(53,8),
  brain: () => star(32,31,2.43) + p('M30 16L26 26L15 28L23 35L21 46L32 41L43 46L41 35L49 28L38 26L34 16','none','#e98b2b',3) +
    seam('M30 16L26 26L15 28L23 35L21 46L32 41L43 46L41 35L49 28L38 26L34 16') +
    smile(32,31) + dot(22,35,2,pink) + dot(42,35,2,pink) + sparkle(11,13) + sparkle(52,12) + sparkle(53,51),
  micro: () => turn(-40,32,32,r(27,39,10,22,4,poppy) + e(32,24,20,20,amber) +
    e(32,24,15,15,'#c2ece6') + p('M23 18Q26 13 33 13','none','#fff',2.2) +
    turn(21,32,24,p('M32 24C17 4 17 26 24 26C19 34 30 37 32 28C35 37 47 34 40 26C49 24 44 7 32 24Z',pink) +
    p('M32 22V29M32 23L29 18M32 23L36 18'))),
  vase: () => p('M33 28Q31 20 24 12M31 22L39 15','none',lake,3) +
    [0,72,144,216,288].map(d=>turn(d,24,13,e(24,8,4,5,pink,jam,1.7))).join('') +
    dot(24,13,3,amber) + p('M31 20Q34 8 44 12Q43 21 31 20Z',mint) +
    p('M24 26H37Q38 33 47 40Q46 30 51 29L55 33L61 31Q63 44 46 47C40 62 2 60 5 42Q7 32 22 31Z',mint) +
    p('M9 47Q23 50 42 46Q34 58 19 54Q12 52 9 47Z',milk,'none') +
    r(20,24,20,6,3,milk) + dot(18,40,2.5) + dot(23,44,2,pink) + seam('M28 35Q33 37 37 42'),
  trophy: () => p('M18 19H6Q6 36 23 36M46 19H58Q58 36 41 36','none',cocoa,8) +
    p('M18 19H6Q6 36 23 36M46 19H58Q58 36 41 36','none',amber,3.5) +
    carrotTop + p('M15 17H49Q49 35 36 41L36 48H28V41Q15 35 15 17Z','#fb9049') +
    r(13,15,38,7,3,amber) + star(32,30,.7,milk) + r(18,47,28,10,3,lake) + seam('M23 52H41'),
  rocket: () => turn(34,32,32,
    p('M21 25Q7 33 13 45L26 39M43 25Q57 33 51 45L38 39',poppy) +
    turn(180,32,31,carrotTop) + p('M32 3Q12 17 22 43H42Q52 17 32 3Z','#fa8b40') +
    p('M23 14H41M21 36H33M33 18H43') + e(32,26,8,8,milk) + dot(32,26,5,lake) + dot(30,24,1.8,milk)),
  gold: () => [0,1,2].map(i=>r(6,44-i*9,34,11,5,amber) + seam('M12 '+(50-i*9)+'h21',jam)).join('') +
    e(23,26,17,6,'#ffda66') + e(42,36,18,19,amber) + e(42,36,13,14,'#8a4733') +
    star(42,36,.96,milk) + sparkle(19,13) + sparkle(51,10),
  watch: () => turn(-10,32,32,
    e(23,16,6,13,milk) + e(41,16,6,13,milk) + e(23,16,2,8,pink,'none') + e(41,16,2,8,pink,'none') +
    e(32,36,23,23,mint) + e(32,36,18,18,milk) + p('M32 24V36L41 40','none',jam,3) +
    dot(32,36,3,poppy) + dot(20,36,1.7) + dot(32,49,1.7) + loop(50,17)),
  camera: () => turn(-7,32,32,r(12,14,12,9,2,amber) + r(5,20,54,35,9,poppy) +
    p('M32 19Q16 21 17 9L30 13Q32 0 36 12Q45 5 51 12L42 17L48 23Q36 26 32 19Z',mint) +
    e(33,37,14,14,milk) + e(33,37,9,9,lake) + dot(30,34,3,milk) +
    r(47,25,8,6,2,amber) + seam('M12 28V48M51 36V47')),
  flight_log: () => p('M5 16L23 9L40 16L58 10V49L40 55L23 48L5 54Z',milk) +
    p('M23 9L40 16V55L23 48Z','#f7d498') + p('M8 43L15 30L21 42Z',mint) +
    seam('M14 46Q37 42 27 33Q22 28 28 25T44 31L50 23',jam) + star(49,24,.87,poppy),
  jet_part: () => p('M29 27L43 58','none',cocoa,7) + p('M29 27L43 58','none',amber,3) +
    [poppy,amber,mint,plum].map((c,i)=>turn(i*90,30,28,
      p('M30 28L8 10Q33 0 36 9Q39 19 30 28Z',c) + seam('M16 11L30 8'))).join('') + loop(30,28),
  ace_helmet: () => p('M17 45L11 55L25 51H42L53 55L49 45Z',poppy) +
    p('M9 36V30C9 -1 56 -1 56 30V36L51 44H13Z','#bc8155') +
    e(32,36,21,17,'#ffdb61') + r(6,27,9,19,4,'#9e553e') + r(49,27,9,19,4,'#9e553e') +
    p('M11 16L54 16','none',cocoa,4) + [22,42].map(x=>e(x,18,10,9,milk) + e(x,18,7,6,lake) +
    p(`M${x-4} 19l5 -5`,'none',milk,2)).join('') +
    dot(24,34,2.5) + dot(40,34,2.5) + e(32,40,7,4,'#f08a37'),
};
const cache = new Map<string, string>();
export function keepsakeIcon(id: string): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(designs, id)) return;
  const cached = cache.get(id);
  if (cached) return cached;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">' +
    designs[id]() + '</svg>';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  cache.set(id, url);
  return url;
}
