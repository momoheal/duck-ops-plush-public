// "Threadbound" • an original score for Duck Ops. No recordings or network assets.
// Each character is one eighth note; 1 = tonic, 8 = octave, A = tenth.
// A dash is a tie (also across bars), a dot is a breath. Harmony uses the
// same one-based degrees. The different ground bass and phrasing are intentional.
const ionian = [0, 2, 4, 5, 7, 9, 11];
const minor = [0, 2, 3, 5, 7, 8, 10];
const dorian = [0, 2, 3, 5, 7, 9, 10];
const lydian = [0, 2, 4, 6, 7, 9, 11];
const phrygian = [0, 1, 3, 5, 7, 8, 10];
const harmonic = [0, 2, 3, 5, 7, 8, 11];

type Timbre = 'strings' | 'cello' | 'whistle' | 'horn' | 'choir' | 'harp' | 'chime';
export type Seat = Timbre | 'drum' | 'rim' | 'swell';
type Lead = 'whistle' | 'strings' | 'horn' | 'cello';
export interface TrackSpec {
  bpm: number; root: number; mode: number[]; width: number;
  chords: number[]; cantus: string; lead: Lead; pulse: number;
  energy: 0 | 1 | 2; frost: boolean; trim: number;
}

function song(bpm: number, root: number, mode: number[], lead: Lead, pulse: number,
  harmony: string, melody: string, energy: 0 | 1 | 2 = 0, frost = false): TrackSpec {
  const chords = [...harmony].map(c => Number(c) - 1);
  const bars = melody.trim().split(/\s+/);
  const width = bars[0].length;
  if ((width !== 6 && width !== 8) || chords.length !== bars.length ||
      bars.some(bar => bar.length !== width || /[^1-9A-C.\-]/.test(bar))) {
    throw new Error('Bad phrase: ' + melody);
  }
  return { bpm, root, mode, width, chords, cantus: bars.join(''), lead, pulse, energy, frost,
    trim: energy === 0 ? 1 : energy === 1 ? .89 : .84 };
}

// Restate an exploratory theme in short-bow strings and answering brass.
// Its characteristic intervals, meter and downbeats survive a combat cut.
function battle(theme: TrackSpec): TrackSpec {
  return { ...theme, bpm: Math.round(theme.bpm * 1.27), energy: 1, trim: .9,
    lead: theme.lead === 'cello' ? 'horn' : 'strings', pulse: (theme.pulse + 1) % 4 };
}

const island = song(78, 62, ionian, 'whistle', 1, '1645314516432615',
  '3--2-15- 6---3--. 4-56--85 7----2-. 3--.57-9 8--6--45 6--4-3-2 5----... ' +
  '5-89A--9 8---65-3 4--6-8-- 7--5--3. 2--4-6-5 3---21-3 1----.23 2-----..');
const spool = song(99, 60, ionian, 'whistle', 2, '1436514514362145',
  '1--3-5 6--54- 3--5-7 8--65. 5--2-3 1---3- 4-56-8 7---.. ' +
  '5--8-9 A--986 7--5-- 6---.5 4-32-4 3---12 4--62- 5---..');
const harbor = song(81, 57, dorian, 'whistle', 0, '1743154717413657',
  '.35--4 2---.3 4--6-8 7-53-. 1--35- 9--7-5 6---4- 2--.32 ' +
  '1--58- 9---75 6-45-6 8--5-3 3--7-9 8-64-. 5--31- 2---..');
const skerries = song(90, 60, dorian, 'whistle', 3, '1743764154717347',
  '5-.568 7---25 6--4-8 7--53. 2--45- 6---.8 8-46-5 3---.. ' +
  '5-.579 8--64- 7---.2 3-58-A 9--72- 3--5-7 6--8-4 2---..');
const foundry = song(79, 55, minor, 'cello', 3, '1167314511753465',
  '1---..53 5--3-21. 6----.45 7---4-2. 3--5-7-- 8---.6-4 1--34--6 5-----.. ' +
  '8---.985 3---21-3 4--7--9- 7---5--. 3-57--95 6---54-1 3---.612 2----...');
const airbase = song(85, 57, minor, 'horn', 2, '1645714513647645',
  '.1-3-5-- 6----.83 4---3-4- 5-7--95. 4---7--9 8---.5-3 6-54--12 5----... ' +
  '5--38--- A--9-7-. 8---6-3- 4-----.. 7-2--479 8--36--- 6--4-3-2 2-----..');
const hatchery = song(71, 60, phrygian, 'cello', 0, '1246317512624312',
  '1---.23- 4----2-. 4--6-5-4 3----.21 3--.53-7 8----.58 9--7-42. 5------- ' +
  '8--.A985 6---4-2- 3--6--8- 9---64-. 4-68--54 3---75-3 1-----.. 2--4-2..');
// The lone call crests in bar 9; the high answer comes down to the open
// fifth in bar 14. The same small bell accent follows the player into combat.
const outpost = song(68, 62, minor, 'whistle', 2, '1674516713642751',
  '.1--5--. 6---5-31 2--47--9 8-----6- 5---2-35 3---.6-8 9--7--4- 2----... ' +
  '5-8--9-A A---97-5 8--6--3- 4--.68-A 9-----62 7--4--2. 5--32--5 1----...', 0, true);
const playland = song(105, 62, lydian, 'whistle', 1, '1523612513256251',
  '3--5-9 7--52. 4-62-4 5--73. 6--8-5 3---.1 2--46- 7---.. ' +
  '5--8-A 9--75- 6--42- 5--7-. 8--6-3 2-46-9 7--52- 1---..');
const desert = song(73, 57, harmonic, 'whistle', 3, '1451654114536425',
  '.3--52-1 4---6-4- 5-78--7. 8----.53 6--81--3 2---.7-5 6--4--31 1----... ' +
  '5---89-A 8--6-5-4 7--5-2-5 3-----.. 6--8-653 4---16-4 2-46--42 5-----..');
const mausoleum = song(66, 60, harmonic, 'horn', 2, '1645132514674511',
  '1---35-- 6--8--63 4---1-46 5------. 8---35-8 A--9-75. 6--4--2- 7----... ' +
  '8---5-38 6---4-18 8--36--- 7----.24 6--8-415 7---2-7- 8---5-3- 1----...');

// A lights-out toy-piano/harp lullaby, and a spry felt-cat motif that
// answers it in short minor sixths. Original score, no samples or requests.
const bedroom = song(67, 65, ionian, 'whistle', 1, '16345125',
  '3--5-. 8---65 3--21. 4---6- 7--53. 6---48 9--7-4 5---..');
const cookieCat = song(113, 60, dorian, 'cello', 2, '17435145',
  '1-3.58 7-.542 6-4.68 3-.421 5-8.95 1-.358 4-6.8A 5-.21.', 1);
const sceneTexture = {
  bedroom: { seat:'chime', tones:[7,9,7,11], bars:[0,3,5], amp:.046 },
  skerries: { seat:'harp', tones:[4,7,9,7], bars:[0,3,5], amp:.060 },
  playland: { seat:'chime', tones:[11,9,7,9], bars:[1,4,6], amp:.049 },
} satisfies Record<string, { seat:Seat; tones:number[]; bars:number[]; amp:number }>;

export const TRACKS = {
  menu: song(76, 62, dorian, 'whistle', 1, '1473154714743617',
    '.3--5-8- 6---45-6 7---.247 5--3--2. 1---.358 9---7-5- 6--4-1-6 7----... ' +
    '8---5-89 A--86--4 7--9--57 6-----.. 5--37--9 8---6-4- 5-31--3- 2-----..'),
  extract: song(103, 62, ionian, 'horn', 1, '14563151',
    '5-8-9-A- 8---6-46 7--9-75- 8----.65 5-7--9-A 8-3--5-6 7--9--75 8-------', 1),
  island, islandFight: battle(island), harbor, harborFight: battle(harbor),
  foundry, foundryFight: battle(foundry), hatchery, hatcheryFight: battle(hatchery),
  outpost, outpostFight: battle(outpost), mausoleum, mausoleumFight: battle(mausoleum),
  skerries, skerriesFight: battle(skerries), spool, spoolFight: battle(spool),
  playland, playlandFight: battle(playland), desert, desertFight: battle(desert),
  airbase, airbaseFight: battle(airbase),
  bedroom, bedroomFight: battle(bedroom), bossCookieCat: cookieCat,
  bossGoose: song(112, 58, minor, 'horn', 1, '14751645',
    '1--5.358 6--4-6-8 7--42-47 5---.235 8--5.58A 8---6-53 4--816-4 5--2--..', 2),
  bossCaptain: song(109, 60, dorian, 'strings', 3, '1743174517346157',
    '5-385- 7--.24 6-46-8 7--5-3 1--3-8 9--4-2 4-68-6 5---.. ' +
    '8-.53- 2-479- A--75- 6--4-. 8--64- 5-38-5 7--52- 4--72.', 2),
  bossFoundry: song(116, 55, phrygian, 'horn', 0, '12164125',
    '1-.5-1-3 2---42-. 5-.8-5-3 6---8--. 4--681-4 5---3-11 2--4-62. 5----...', 2),
  bossBrood: song(110, 60, phrygian, 'strings', 2, '12431625',
    '3-12--85 6--42--. 4--8-648 7-53--3. 8-5--A-8 6---8-31 2--6-42- 5----...', 2),
  bossFrost: song(99, 62, minor, 'horn', 1, '16745127',
    '1--5.653 6---5-31 7--497-- 8---6-4. 5-25-793 8--6--53 4--6-9-2 7--.42..', 2, true),
  bossIron: song(95, 57, minor, 'horn', 0, '11654751',
    '1--13-5- 8---5-3. 6---8-13 2---5--. 4-46--8- 7---2-47 5-97--52 1----...', 2),
  bossDuckKing: song(105, 60, harmonic, 'horn', 3, '1651462513642475',
    '8--53-.1 6--86-43 7---5-27 8---35-. 4--68-46 3--68-31 2--4-6-9 7----.57 ' +
    '8--5-89A A---9--5 8-36--8- 6--48--6 9----462 8--6--4- 7-97--42 5-----..', 2),
} satisfies Record<string, TrackSpec>;
export type MusicKey = keyof typeof TRACKS;

export function loopSeconds(key: MusicKey) {
  const s = TRACKS[key];
  return s.chords.length * s.width * 30 / s.bpm;
}

export interface Entry { at: number; length: number; seat: Seat; note: number; amp: number; }
// Keep string voicings close across chord changes, not in parallel root position.
const wrap = (n: number, floor: number, range: number) =>
  floor + ((n - floor) % range + range) % range;

export function orchestrate(key: MusicKey): Entry[] {
  const s = TRACKS[key];
  const playful = key === 'spool' || key === 'playland';
  const texture = sceneTexture[key as keyof typeof sceneTexture];
  const unit = 30 / s.bpm, bars = s.chords.length, w = s.width, drive = s.energy;
  const pitch = (d: number) => s.root + s.mode[wrap(d, 0, 7)] + Math.floor(d / 7) * 12;
  const voices: Entry[] = [];
  const cue = (seat: Seat, at: number, d: number, len: number, amp: number) => {
    voices.push({ seat, at: at * unit, note: pitch(d), length: len * unit, amp: amp * s.trim });
  };
  for (let bar = 0; bar < bars; bar++) {
    const root = s.chords[bar], start = bar * w;
    const high = bar >= bars / 2 && bar < bars - 2;
    const final = bar === bars - 1;
    const swell = [.84, .92, 1, .83][bar % 4] + (high ? .17 : 0);
    const strings = [root, root + 2, root + 4].map(n => wrap(n, -4, 7)).sort((a, b) => a - b);
    cue('cello', start, wrap(root, -13, 7), playful ? 1.5 : w - .18, (playful ? .178 : .225) * swell);
    for (const [i, d] of strings.entries()) {
      cue('strings', start + i * .075, d, w - i * .075, (playful ? .078 : .101 + i * .008) * swell);
    }
    if (drive === 2 || high || (s.frost && bar % 4 === 3)) {
      cue('choir', start + .18, strings[1] + (s.frost ? 7 : 0), w - .3, drive === 2 ? .105 : .072);
      cue('strings', start + .35, strings[0] + 7, w - .35, .063 * swell);
    }
    if (bar % 4 === 3 || (drive && bar % 2 === 1)) {
      const reply = s.lead === 'horn' ? 'strings' : 'horn';
      cue(reply, start + w * .47, wrap(root + 4, -5, 7), w * .32, .129 * swell);
      cue(reply, start + w * .8, wrap(root + 2, -5, 7), w * .22, .105 * swell);
    }
    if (drive) {
      // Alternating low strings and broad drums, in 6/8 or 4/4.
      const feet = w === 6 ? ['x..x.x', 'x.xx..', 'x..xx.', 'xx.x..']
        : ['x..x.x..', 'x.xx..x.', 'x...xx.x', 'x.x..x..'];
      const rhythm = feet[(s.pulse + (bar >> 1)) % 4];
      const ost = [0, 4, 0, 2, 4, 0, 2, 4];
      for (let i = 0; i < w; i++) {
        const foot = rhythm[i] === 'x';
        if (foot || (drive === 2 && i % 2 === 0) || (i === w - 1 && !final)) {
          cue('cello', start + i, wrap(root + ost[i], -8, 7), foot ? .74 : .47, foot ? .174 : .09);
        }
        if (foot) cue(i === 0 || (drive === 2 && i === Math.floor(w / 2)) ? 'drum' : 'rim',
          start + i, 0, 1, (i ? .225 : .39) * (1 + .17 * (drive - 1)));
      }
      if (bar % 4 === 3) {
        cue('swell', start + w - 2, 0, 2, .15);
        for (const offset of [1, .5]) cue('rim', start + w - offset, 0, .5, .12);
      }
    } else {
      const broken = [0, 4, 7, 9, 4, 2, 7, 4];
      const fingers = w === 6 ? ['x..x.x', 'x.x.x.', 'x..x..', 'x.xx.x'] :
        ['x..x..x.', 'x.x..x.x', 'x...x..x', 'x.x.x...'];
      const finger = fingers[(s.pulse + (bar % 3 === 2 ? 1 : 0)) % 4];
      for (let i = 0; i < w; i++) if (finger[i] === 'x' && !(final && i > 3)) {
        cue('harp', start + i + .035, wrap(root, -5, 7) + broken[i], 3.6, .139 * swell);
      }
      if (bar % 4 === 0 || (high && bar % 2 === 0)) cue('drum', start, 0, 1, high ? .18 : .12);
      if ((bar + 1) % 8 === 0) cue('swell', start + w - 3, 0, 3, .077);
    }
    if (texture && texture.bars.includes(bar % 8)) {
      // A sparse, tonic-relative room accent; never competes with the lead.
      const degree = wrap(root + texture.tones[bar % 4], 4, 9);
      cue(texture.seat, start + w * .73, degree, Math.min(2.2, w * .26), texture.amp);
    }
    if (key === 'bossCookieCat' && bar % 2 === 0) {
      cue('harp', start + w * .74, wrap(root + 5, 1, 7), .7, .083);
      cue('chime', start + w * .87, wrap(root + 2, 7, 7), .66, .042);
    }
    if (playful) {
      cue('cello', start + 3, wrap(root + 4, -12, 7), .81, .143);
      for (const k of [1, 4]) {
        cue('harp', start + k, strings[1], 1.45, .182);
        cue('harp', start + k + .06, strings[2] + 7, 1.25, .137);
      }
      if (bar % 2 === 0) cue('chime', start + 3, wrap(root + 4, 7, 7), 3, .075);
      if (bar % 4 === 2) cue('rim', start + 5, 0, .62, .098);
    }
    if (s.frost && bar % 2 === 0) {
      cue('chime', start + .1, wrap(root + 4, 5, 7), 4, .084);
      cue('chime', start + w - 1.08, wrap(root, 7, 7), 3, .05);
    }
    for (let i = start; i < start + w; i++) {
      const c = s.cantus[i];
      if (c === '-' || c === '.') continue;
      const d = parseInt(c, 16) - 1;
      let end = i + 1;
      while (s.cantus[end] === '-') end++;
      const line = high && !drive && s.lead !== 'strings' ? 'strings' : s.lead;
      const degree = d - (line === 'horn' || line === 'cello' ? 7 : 0);
      const accent = (.915 + ((i - start) % (w / 2) === 0 ? .12 : 0)) * (high ? 1.06 : 1);
      cue(line, i, degree, end - i - .035, (line === 'whistle' ? .207 : .269) * accent);
      if (high && (end - i >= 2 || i === start)) {
        cue(s.lead === 'strings' ? 'whistle' : 'horn', i + .075,
          s.lead === 'strings' ? d : d - 7, end - i - .17, .093 * accent);
      }
    }
  }
  return voices.sort((a, b) => a.at - b.at);
}
