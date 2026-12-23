/** DuckOps plush wardrobe — original embroidered side-profile badges.
 * The 144×88 viewBox is shared with the Canvas HUD. No font, filter, external
 * image, or runtime DOM is needed. Each design has its own die-cut outline.
 */
const tint = {
  denim:['#637daa','#32465e','#f6c465','#d79245'],
  cherry:['#ba5365','#702f52','#ffbe89','#de774e'],
  fern:['#648b74','#304e4b','#f5be68','#b0744b'],
  plum:['#9575b2','#493b70','#aee5dc','#42b4b0'],
  sand:['#e9a653','#ab563b','#7cdacf','#37898a'],
  tide:['#49a3a4','#22506b','#f6cc70','#dd7b49'],
  ice:['#7fcee1','#3667a7','#f3fbff','#9ee4ea'],
  smoke:['#7c829a','#35364c','#fd8874','#b1364e'],
  dusk:['#6f5da1','#41305b','#fd9b9a','#ee577c'],
  cream:['#f0c993','#bd7853','#7eaca9','#3e657b'],
  candy:['#f48aa2','#b54678','#8df2e7','#37a8c6'],
  ink:['#536280','#292b49','#d1c4f4','#8e75bd'],
} as const;

const p = (d:string, fill='url(#cloth)', width=2.5) =>
  '<path d="'+d+'" fill="'+fill+'" stroke="#30293e" stroke-width="'+width+'"/>';
const line = (d:string, color='#fff1d1', width=2.2) =>
  '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
const patch = (d:string) => p(d, 'url(#trim)', 2);
const seam = (d:string) =>
  '<path d="'+d+'" fill="none" stroke="#ffefd2" stroke-dasharray="3.2 3.4" stroke-width="1.65"/>';
const dot = (x:number,y:number,r:number,c='url(#trim)') =>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#30293e" stroke-width="1.7" fill="'+c+'"/>';
const twinkle = (x:number,y:number,r=1) =>
  '<path transform="translate('+x+' '+y+') scale('+r+')" fill="#fff3bf" d="M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z"/>';
const heart = (x:number,y:number) =>
  '<path transform="translate('+x+' '+y+')" fill="#fff1ca" d="M0 6C-12-1-5-9 0-4C5-9 12-1 0 6"/>';
const stitches = (x:number,y:number,n:number) =>
  Array.from({length:n},(_,i)=>line('M'+(x+i*5)+' '+y+'l-1 5','#fff1d0',1.9)).join('');
const lozenge = (x:number,y:number,w:number,h:number,c='url(#trim)') =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+Math.min(h/2,4)+'" stroke="#30293e" stroke-width="2" fill="'+c+'"/>';
const lens = (x:number,y:number,w:number) =>
  lozenge(x,y+2,w,9,'url(#cloth)')+lozenge(x+w-9,y,10,13)+line('M'+(x+4)+' '+(y+5)+'h'+(w-17),'#e4faff',1.8);
type Badge = [keyof typeof tint, string, string];
const designs:Record<string,Badge> = {
  // The four island scatter badges use uninterrupted, compact outlines. In
  // particular none inherits a competing outline from a different badge.
  shotgun:['denim',
    'M8 38Q8 34 13 34H38L51 30H132Q137 30 137 35V39Q137 42 133 42H118L114 49H76L70 46H53L39 51L16 64Q9 67 8 61Z',
    patch('M9 39Q9 35 14 35H37L51 42L40 49L16 62Q10 65 9 60Z')+
    patch('M73 38H118L115 47Q114 50 108 50H80Q74 50 73 46Z')+
    seam('M14 41H32L40 45L17 56')+stitches(82,41,6)+line('M54 34H132','#c3e3f7')+dot(60,40,3)],
  s12k:['fern',
    'M9 33Q9 30 14 30H31L41 35H48L53 29H102L111 33H130Q135 33 135 38V44H110L105 49H86L84 65Q83 69 78 69H66L65 49H57L50 64H38L41 47H33L15 56Q9 58 9 53Z',
    patch('M10 34H29L43 40L31 45L13 53Q10 54 10 51Z')+
    patch('M77 36H111L105 48H79Q75 47 77 36Z')+stitches(84,39,4)+
    seam('M70 54V64H79')+line('M53 33H95','#d6f4cf')+dot(59,41,4)],
  aa12:['tide',
    'M8 33L14 28H36L46 33L53 28H96L103 31L125 31Q131 31 131 37V44Q131 48 125 48H99L93 51Q96 69 80 72Q65 74 61 56L54 51L48 65H36L40 48H27L14 54Q8 56 8 51Z',
    patch('M9 34L15 30H34L43 36L31 43L12 50Z')+lozenge(93,35,32,12)+
    dot(78,56,14,'url(#cloth)')+dot(78,56,9)+p('M80 48L72 57H77L75 64L84 54H79Z','#fff5ce',1.1)+
    line('M55 33H88','#c3f3f6')+seam('M54 42H86')+stitches(100,38,4)],
  dusthowl:['sand',
    'M11 42Q10 36 16 35L41 36L54 30L63 27H123Q131 27 131 34V41Q131 46 125 46H112L106 51H68Q58 49 54 47L43 52L28 65Q24 68 20 64L11 57Z',
    patch('M12 42Q11 37 17 37L39 38L48 43L37 53L26 63Q23 65 20 62L12 56Z')+
    patch('M74 39L89 35H116L108 48H77Z')+line('M62 32H125','#fff0c3')+
    line('M18 46L27 52L36 44M82 43L89 39L96 43L103 39','#defaf3')+twinkle(60,40,1.1)],

  // Pocket badges
  pistol:['denim','M28 28Q28 23 34 23H96L103 28H114V43H89L83 49H70L60 72H34L41 48L29 44Z',
    patch('M42 46H65L57 68H37Z')+seam('M46 50H59L54 62H43')+line('M36 28H91')+stitches(40,33,3)+dot(84,36,4)],
  m1911:['cream','M23 30L29 24H112Q117 24 117 29V42L111 46H74L67 52L60 72H35L33 67L41 46H28L23 40Z',
    patch('M45 44H66L57 68H37Z')+line('M32 29H107')+stitches(84,34,5)+seam('M48 49H58L54 62H44')+dot(52,55,3)],
  glock:['plum','M29 23Q29 20 34 20H108Q114 20 114 26V44H94L90 48H72L66 70Q65 74 60 74H39L42 48H34L29 43Z',
    lozenge(33,25,25,14)+stitches(40,29,3)+patch('M47 48H67L62 69H44Z')+line('M65 26H106')+twinkle(88,37)+heart(54,58)],
  blackstar:['smoke','M27 30L38 21H108L118 27V42L110 48H79L69 56L65 72H39L35 66L44 47H30L25 41Z',
    patch('M30 31L40 24H69L63 41H29Z')+line('M73 26H105')+stitches(38,29,4)+lozenge(80,33,27,7)+
    patch('M48 46H68L61 68H39Z')+twinkle(54,57,1.3)],
  revolver:['fern','M26 32Q26 26 32 26H41L47 20H67L73 26H113Q118 26 118 31V42H77Q75 51 64 52H54L49 68Q46 74 37 72L22 67L31 49L24 42Z',
    patch('M34 46L53 49L45 68L26 65Z')+dot(56,37,13)+dot(56,37,5,'#81556c')+line('M79 31H111')+seam('M37 51L46 54L42 62')],
  magnum:['cherry','M20 32L27 26L41 25L48 19H67L75 25H121L126 30V44H80L72 52H54L48 69Q45 76 38 73L20 67L27 49L20 45Z',
    patch('M31 46L52 49L43 69L23 65Z')+lozenge(42,23,32,27)+
    dot(58,37,9,'#b4563d')+twinkle(58,37,1.1)+line('M81 30H118')+seam('M84 39H120')],

  // Compact and medium silhouettes
  chicago:['denim','M12 32H39L45 26H87L94 32H129V42H105L108 58L97 61L91 45H87A16 16 0 1 1 57 45H53L47 62H36L40 44L18 55L12 53Z',
    patch('M14 34H39L37 43L19 52H14Z')+seam('M19 39H33')+line('M46 30H85','#f9c55d')+stitches(52,34,6)+
    dot(72,51,14)+dot(72,51,10,'#303054')+twinkle(72,51,1.24)+lozenge(95,34,12,8)],
  smg:['tide','M14 36L21 30H35L41 35H52L57 29H104L110 34H124Q130 34 130 39V43L123 47H96L98 64L87 69L79 49H68L61 65H49L51 48H34L21 55H14Z',
    patch('M16 37L23 32H32L41 39L22 50H16Z')+lozenge(83,34,26,13)+line('M58 34H77')+seam('M55 43H76')+stitches(90,37,3)],
  mp9:['dusk','M24 29H52L58 23H83L89 29H113L119 33V46H103L99 60H90L88 48H68L65 70H49V50H33L24 45Z',
    patch('M27 31H48L44 45H32L27 42Z')+lozenge(79,33,31,12)+stitches(86,36,4)+line('M58 28H80')+seam('M55 53V64H61')+dot(61,39,5)],
  frostmp9:['ice','M19 34L29 27H45L52 23H73L80 28H103L111 32H122V45H106L103 59H91L90 49H66L63 69H45L47 48H29L19 44Z',
    patch('M22 35L30 29H45L40 42H27Z')+lozenge(79,32,32,14)+line('M51 30H72')+
    line('M59 33V47M53 36L65 44M65 36L53 44','#edffff',2.8)+seam('M51 53V64H59')+twinkle(94,39,.85)],
  rifle:['denim','M8 34Q8 30 14 30H32L42 36H48L54 29H93L102 34H133Q137 34 137 38V43H105L99 49H86L89 65L77 69L71 49H57L50 65H38L42 47H29L13 55H8Z',
    patch('M10 35L15 32H31L40 39L15 50H10Z')+lozenge(80,34,27,13)+stitches(87,37,3)+line('M56 33H75')+dot(61,41,4)+seam('M80 53L83 63')],
  ak:['sand','M8 40L14 34L36 36L50 29H95L106 33H132Q136 33 136 39V43H108L103 48H83Q85 59 98 65L89 74Q72 69 68 50H56L50 64H37L41 48L14 60H8Z',
    patch('M10 41L15 36L35 38L42 44L14 57H10Z')+patch('M80 34H107L103 46H81Z')+
    seam('M73 52Q77 63 89 68')+stitches(86,37,4)+line('M52 33H75')+dot(60,41,4)],
  hk416:['fern','M10 32H31L43 36H47L53 28H101L107 33H131Q135 33 135 38V42H111L105 49H85L87 66H73L70 49H56L50 65H36L41 47H31L17 52H10Z',
    patch('M12 34H30L38 39L16 49H12Z')+lozenge(82,33,29,13)+stitches(89,36,4)+lens(50,19,25)+seam('M51 39H73')+dot(77,56,3)],
  m4legend:['plum','M8 34L18 29H34L44 35H50L56 26H85L96 31H124L135 35V44H113L104 49H87L92 66L79 70L71 50H58L51 66H38L43 46L16 55H8Z',
    patch('M11 36L19 32H33L41 39L13 51Z')+patch('M79 33H111L103 47H87Z')+
    line('M51 40Q57 30 66 39T82 39T100 39','#ffe9a9',3)+seam('M78 52L83 64')+twinkle(68,30,.9)],
  aug:['fern','M8 36Q8 30 16 30H43L52 36H84L94 30L112 38H133V45H108Q95 47 89 58L82 68H55L50 57L38 67H27L29 54L14 56Q7 56 8 49Z',
    patch('M13 35H38L48 42L34 49H13Z')+p('M59 47H79L71 60H62Z','#e2ead5',2)+lens(50,23,33)+lozenge(87,36,21,10)+seam('M18 40H35')],
  famas:['ink','M9 34H31L43 18Q45 15 50 15H89L104 33H118L123 38H135V45H110L103 51H74L70 66H57L56 52H43L40 66H26L28 51L10 55Z',
    p('M43 33L52 22H85L94 33Z','#bdb4d8',2)+patch('M11 37H38L33 48L11 52Z')+lozenge(78,37,29,11)+stitches(84,40,4)+seam('M45 42H68')],
  qbz:['tide','M8 37Q11 29 19 30L41 34H48L54 22H73L82 33H104L113 37H134V45H106L99 53H86L75 68H52L47 54H41L38 67H27L28 53H11Z',
    patch('M12 37Q12 31 22 34L43 38L34 49H13Z')+p('M54 34L58 27H71L76 34Z','#ffe7be',1.7)+
    p('M58 51H76L69 61H59Z','#9ecfc7',2)+line('M49 40H79')+lozenge(85,37,21,11)+stitches(91,40,2)],
  // Long-profile badges
  sniper:['fern','M7 39L16 33L38 35L55 29H86L91 34H136V41H101L94 46H75L71 58H59L58 47L46 48L19 62H8Z',
    patch('M10 40L17 35L38 37L46 43L18 58H10Z')+lens(48,18,38)+seam('M19 41H32L38 44')+line('M52 36H87')+dot(66,42,3)],
  awmlegend:['cherry','M6 41Q9 34 17 34H38L49 30H83L94 33H130L137 36V42H97L86 48H77L73 62H61L58 49H44L20 63H8Z',
    patch('M10 42L17 37H37L44 44L18 59H11Z')+lens(46,17,41)+line('M44 42Q55 30 64 40T85 39','#ffdb80',3)+twinkle(29,46)+seam('M95 37H126')],
  dmr:['sand','M8 38L17 34H41L53 29H84L93 34H134V42H99L91 47H81L87 63L76 67L65 48H54L46 63H35L39 47L18 57H8Z',
    patch('M10 39L18 36H35L30 48L13 54H10Z')+lens(45,20,30)+lozenge(80,34,23,10)+stitches(86,36,3)+seam('M54 39H72')],
  mini14:['cream','M8 41Q8 37 14 37H34L54 31H83L90 35H136V41H109L97 46H80L78 58H66L64 48H50L28 57L12 62Q8 62 8 58Z',
    patch('M39 40L55 33H83L91 37H106L97 44H53Z')+line('M13 42H32')+seam('M13 54L32 48')+dot(59,39,3)+line('M69 37H81')],
  sr25:['smoke','M7 31H30L41 35L52 29H93L103 34H136V41H108L100 47H84L81 62H67L66 48H55L48 63H37L41 46H30L15 53H7Z',
    patch('M10 34H28L37 39L15 49H10Z')+lens(45,16,40)+lozenge(84,33,23,12)+stitches(90,36,3)+seam('M50 39H74')+line('M72 52V57')],
  ironbreaker:['smoke','M7 29H35L45 34L54 27H94L104 33H125V28H137V46H105L96 49H83L78 65H60L58 50H49L42 63H31L34 49H23L13 54H7Z',
    patch('M10 33H32L40 39L14 49H10Z')+lens(45,15,41)+lozenge(93,34,23,11)+dot(69,43,11)+twinkle(69,43,1.35)+seam('M50 35H57M79 36H88')],
  barrett:['ink','M6 31H36L45 35L55 26H91L101 33H121L127 28H137V45H109L96 51H84L82 64H66L63 50H52L46 65H35L37 47H25L13 53H6Z',
    patch('M9 34H32L40 40L14 49H9Z')+lens(49,14,39)+lozenge(84,34,24,12)+stitches(90,37,3)+line('M129 33V41')+seam('M51 38H76')+dot(73,56,3)],
  lmg:['fern','M8 35L15 30H35L45 36L54 27H96L106 34H136V44H105L94 48V65Q94 70 89 70H65L60 49H52L46 64H35L37 47H29L13 56H8Z',
    patch('M10 37L17 32H31L39 39L13 52H10Z')+lozenge(63,43,31,25)+seam('M69 49H88V62H69Z')+line('M55 32H94')+stitches(96,37,3)],
  minigun:['denim','M8 34H33L40 26H71L81 32H125L130 27H136V53H89L79 61H64L59 70H39L34 54H14Q8 54 8 49Z',
    lozenge(12,37,23,13)+patch('M39 30H71L78 36V54L68 60H42Z')+dot(57,45,10,'url(#cloth)')+twinkle(57,45)+
    line('M86 38H127M87 46H127','#bde2ff')+lozenge(102,30,9,25)],
  // Festive, oversized, and novelty badges
  m79:['cherry','M12 43L24 35H42L55 29H118Q124 29 124 35V45Q124 50 118 50H64L54 46L36 54L22 65L12 62Z',
    patch('M15 44L25 37H42L48 44L34 51L22 61L15 59Z')+lozenge(63,30,53,19)+line('M70 35H109')+seam('M71 44H108')+dot(54,39,4)],
  m32:['plum','M11 33Q11 29 17 29H36L47 35L53 25H95L105 31H130V49H103L97 54Q95 69 77 70L62 65L57 51L47 66H34L38 48H27L12 52Z',
    patch('M13 33H34L43 40L15 49Z')+dot(78,50,19)+dot(78,50,12,'url(#cloth)')+twinkle(78,50,1.2)+lozenge(101,34,22,12)+line('M56 29H89')],
  rpg:['tide','M9 32L24 35H74L80 29H98L108 23L133 36Q139 40 133 44L109 55L98 49H80L74 45H65L61 63H48L49 46H24L9 49Z',
    patch('M104 29L110 26L134 39L110 52L104 48Z')+lozenge(28,32,43,17)+stitches(35,38,6)+line('M82 34H97')+twinkle(115,39)],
  scraplauncher:['sand','M10 36L18 31H34L41 22H68L78 31H102L122 21H132V59H122L103 51H72L62 56L57 69H43L42 52L12 56Z',
    patch('M94 34L124 24L128 58L98 49Z')+lozenge(120,20,14,41)+lozenge(39,31,42,21)+dot(52,42,6,'url(#cloth)')+seam('M63 37H74V46H63')+line('M17 41H31')],
  sphinxshot:['sand','M8 42L19 36H45L59 27H78L91 34L105 33L118 15L127 13L121 38L135 42L122 46L125 70L115 65L105 49H77L70 60H55L49 49L20 62H9Z',
    patch('M12 43L21 38H42L48 44L19 57H12Z')+patch('M109 35L119 20L117 40L119 60L109 47Z')+dot(69,41,12)+twinkle(69,41,1.4)+line('M85 40H105')],
  teddy:['cream','M15 30Q15 22 25 22H48L54 28H80Q86 17 95 24L101 30H111Q127 32 127 41Q127 52 112 53H85L68 50L62 68Q59 74 51 71L39 65L43 49H24Q15 48 15 40Z',
    dot(87,31,9)+dot(107,31,9)+dot(97,43,17)+dot(91,41,2,'#30293e')+dot(103,41,2,'#30293e')+dot(97,48,5,'#fff2cc')+
    lozenge(21,28,22,15)+stitches(27,32,3)+heart(61,39)+seam('M48 53L46 61L56 65')],
  carnage:['candy','M11 32L24 27H47L59 20H84L93 27H112L122 19H133V58H119L110 52H91Q88 70 73 71H57L47 56L40 67H26L28 50L11 48Z',
    patch('M94 31L115 29L124 23V54L112 48H94Z')+lozenge(119,19,15,40)+dot(69,49,19)+dot(69,49,12,'url(#cloth)')+heart(69,49)+line('M18 35H41')+seam('M56 28H84')+twinkle(104,39,.8)],
};

function gradient(name:string,a:string,b:string) {
  return '<linearGradient id="'+name+'" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="'+a+'"/><stop offset=".48" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
}

const cache = new Map<string,string>();
export function plushBadge(rawId:string):string | undefined {
  const id=rawId.replace(/^(?:gear:)?w_/,'');
  if (!Object.prototype.hasOwnProperty.call(designs,id)) return;
  const existing=cache.get(id);
  if(existing) return existing;
  const [swatch,outline,details]=designs[id];
  const [body,shade,accent,fold]=tint[swatch];
  const icon='<svg xmlns="http://www.w3.org/2000/svg" width="144" height="88" viewBox="0 0 144 88" data-plush="'+id+'">'+
    '<defs>'+gradient('cloth',body,shade)+gradient('trim',accent,fold)+'</defs>'+
    '<g stroke-linecap="round" stroke-linejoin="round" transform="rotate(-7 72 44)">'+
    '<path d="'+outline+'" stroke="#fff4d8" stroke-width="6" fill="#fff4d8"/>'+
    p(outline,'url(#cloth)',3.2)+details+'</g></svg>';
  cache.set(id,icon);
  return icon;
}
