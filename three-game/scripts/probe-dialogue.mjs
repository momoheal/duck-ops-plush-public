// Deterministic check for the plush "character dialogue" system.
// Covers: 7 operators x 11 scenes, 7x7 buddy matrix, 11 bosses x 3 beats,
// bilingual completeness, combat-warning preservation, and HUD placement
// for both the landscape (944x361) and portrait (390x844) layouts.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => readFile(join(root, p), 'utf8');

// ---------------------------------------------------------------------------
// 1. Source-text contract: the probe hard-codes the HUD geometry below, so it
//    first asserts render.ts / dialogue.ts still contain those exact literals.
//    If the layout changes, this fails loudly instead of silently passing.
// ---------------------------------------------------------------------------
const [renderSrc, dialogueSrc, render3dSrc, gameViewSrc, minigameSrc, gameSrc, i18nSrc] = await Promise.all([
  read('src/game/render.ts'), read('src/game/dialogue.ts'), read('src/game/render3d.ts'),
  read('src/components/GameView.tsx'), read('src/minigame/main.ts'), read('src/game/game.ts'),
  read('src/i18n.ts'),
]);

const sourceProblems = [];
const need = (ok, label) => { if (!ok) sourceProblems.push(label); };

// dialogue.ts geometry literals used by the layout maths below.
need(/width: Math\.min\(viewWidth - 24, narrow \? 304 : 248, narrow \? viewWidth - 24 : viewWidth \* \.27 - 12\)/.test(dialogueSrc),
  'dialogue.ts: dialogueHudBounds width literal changed');
need(/height: Math\.max\(59, 64 \* scale\)/.test(dialogueSrc),
  'dialogue.ts: dialogueHudBounds height literal changed');
need(/const BUDDY_COOLDOWN = 32;/.test(dialogueSrc), 'dialogue.ts: BUDDY_COOLDOWN changed');
need(/private nextBuddyAt = 25;/.test(dialogueSrc), 'dialogue.ts: initial buddy delay changed');

// render.ts HUD geometry literals.
need(/const pw = 214 \* u, ph = \(touch \? \(g\.activeVehicle\?\.tank \? 124 : 118\) : 86\) \* u;/.test(renderSrc),
  'render.ts: top-left info panel size changed');
need(/const mmW = touch \? L\.mm : Math\.round\(176 \* u\), mmH = mmW \* g\.map\.h \/ g\.map\.w;/.test(renderSrc),
  'render.ts: minimap size changed');
need(/let topY = narrow \? 12 \+ ph \+ 30 \* u : 14;/.test(renderSrc), 'render.ts: topY changed');
need(/const barStep = \(narrow \? 40 : 46\) \* u;/.test(renderSrc), 'render.ts: boss barStep changed');
need(/const msgLeft = 12, msgTop = 12 \+ ph \+ 8 \* u, msgStep = 21 \* u;/.test(renderSrc), 'render.ts: message column changed');
need(/const bw = Math\.min\(420 \* u, W \* \(narrow \? 0\.8 : 0\.5\)\)/.test(renderSrc), 'render.ts: boss bar width changed');
need(/const laneTop = Math\.max\(centerMsgBottom \+ 6 \* u, ringBottom, narrow \? 0 : 14\);/.test(renderSrc),
  'render.ts: laneTop changed');
need(/const dialogueTop = narrow/.test(renderSrc) &&
  /Math\.max\(12 \+ ph \+ 25\*u, my \+ mmH \+ 8, laneTop \+ \(g\.banner \? 72\*u : g\.killBanner \? 40\*u : 6\)\)/.test(renderSrc) &&
  /: Math\.max\(12 \+ ph \+ \(g\.zoneT > 0 \? 27\*u : 8\), msgColBottom \+ 6\) \+ \(combat \? 28\*u : 0\);/.test(renderSrc),
  'render.ts: dialogueTop safe-area expression changed');

// The probe re-implements the dialogue line wrapper, so pin the renderer's copy.
need(/const NO_LINE_START = '。，、！？；：）」』】》〉”’％…·～!\?,\.:;\)\]\}';/.test(renderSrc),
  'render.ts: NO_LINE_START changed');
need(/const NO_LINE_END = '（「『【《〈“‘\(\[\{';/.test(renderSrc),
  'render.ts: NO_LINE_END changed');
need(/if \(chars\.length >= 2 && NO_LINE_START\.includes\(token\[0\]\)\) cut -= 1;/.test(renderSrc),
  'render.ts: hanging punctuation rule changed');
need(/while \(cut > 1 && NO_LINE_END\.includes\(chars\[cut - 1\]\)\) cut -= 1;/.test(renderSrc),
  'render.ts: opening bracket rule changed');

// Both render paths must reach the dialogue HUD; the 3D renderer must not draw its own.
need(/private drawDialogueHUD\(line: DialogueLine/.test(renderSrc), 'render.ts: drawDialogueHUD missing');
need(/this\.drawDialogueHUD\(dialogue, dialogueBounds\);/.test(renderSrc), 'render.ts: drawDialogueHUD not called from drawHUD');
need(/if \(mode !== 'menu'\) this\.drawHUD\(g, inp, mode\);/.test(renderSrc), 'render.ts: 2D path no longer calls drawHUD');
need(/this\.drawHUD\(g, inp, mode, project\);/.test(renderSrc), 'render.ts: renderOverlay no longer calls drawHUD');
need(/world\.render\(game\);\s*\n\s*renderer\.renderOverlay\(game, input, scr, dt, project\);/.test(gameViewSrc),
  'GameView.tsx: 3D world + 2D HUD overlay pairing changed');
need(/const renderer = new Renderer\(hudCanvas, true\);/.test(minigameSrc) && /renderer\.renderOverlay\(/.test(minigameSrc),
  'minigame/main.ts: HUD overlay renderer missing');
need(!/drawDialogueHUD/.test(render3dSrc), 'render3d.ts must not draw a second dialogue HUD');
need(/paintPortrait\(ctx, portraitArt\(line\.speaker\)/.test(renderSrc) &&
  /paintOperatorPortrait\(ctx, line\.speaker,/.test(renderSrc) &&
  /paintPortrait\(ctx, \{ url: operatorArt\[id\]/.test(renderSrc),
  'render.ts: dialogue portraits (boss atlas + operator art) missing');
need(/paintOperatorPortrait\(ctx,\s*buddy\.characterId,/.test(renderSrc),
  'render.ts: the squad HUD must use the operator selection portraits');

// Combat-phase warnings must survive the dialogue system: kill banner, boss warning,
// armour-break and extraction hints all still live in game.ts / i18n.ts.
const warningSrc = gameSrc + '\n' + i18nSrc;
for (const literal of ['破甲!', '护甲已损坏！', '护甲碎裂', '撤离中断！', '⚠ 撤离点遭伏击！', '剩余 60 秒', ' 出现了！', '注意首领技能预警']) {
  need(warningSrc.includes(literal), 'game.ts / i18n.ts: combat warning literal removed: ' + literal);
}
need(/private showKillBanner\(/.test(gameSrc) && /private showCombatBanner\(/.test(gameSrc),
  'game.ts: kill / combat banner systems were removed');

// ---------------------------------------------------------------------------
// 2. Bundled behavioural + data checks.
// ---------------------------------------------------------------------------
const { outputFiles } = await build({
  stdin: {
    resolveDir: root,
    sourcefile: 'dialogue-probe.ts',
    contents: `
import { DIALOGUE_TEXT } from './src/i18n';
import { CHARACTERS, ENEMIES } from './src/game/data';
import { hudScale, touchLayout } from './src/game/input';
import { Game } from './src/game/game';
import {
  BUDDY_PAIRS, DIALOGUE_BOSSES, OPERATOR_SCENES, RaidDialogue,
  buddyBeats, dialogueHudBounds, isDialogueBoss, operatorBeats, rescueBeats,
} from './src/game/dialogue';

const problems = [];
const results = {};
const check = (name, run) => {
  try { results[name] = run(); } catch (error) { problems.push(name + ': ' + error.message); }
};
const assert = (ok, label) => { if (!ok) throw new Error(label); };
const hasCJK = (s) => /[\\u3400-\\u9fff]/.test(s);
const OPERATORS = CHARACTERS.map(c => c.id);
const BUDDY_SCENES = ['travel','zone','loot','lowHealth','exit','idle'];
const BOSS_SCENES = ['intro','phase','death'];

// --- every key is a complete, distinct bilingual pair -----------------------
const reachable = new Set();
const pair = (key) => {
  reachable.add(key);
  const entry = DIALOGUE_TEXT[key];
  assert(Array.isArray(entry) && entry.length === 2, key + ' is not a [zh, en] pair');
  const [zh, en] = entry;
  assert(typeof zh === 'string' && zh.trim().length > 0, key + ' has an empty zh string');
  assert(typeof en === 'string' && en.trim().length > 0, key + ' has an empty en string');
  assert(hasCJK(zh), key + ' zh string has no Chinese');
  assert(!hasCJK(en), key + ' en string still contains Chinese');
  assert(zh !== en, key + ' zh and en are identical');
  return entry;
};

check('operatorLines', () => {
  let count = 0;
  for (const id of OPERATORS) {
    for (const scene of OPERATOR_SCENES) {
      const beats = operatorBeats(id, scene);
      assert(beats.length === 2, id + '/' + scene + ' must expose 2 variants');
      assert(beats[0].speaker === id && beats[1].speaker === id, id + '/' + scene + ' speaker mismatch');
      assert(beats[0].key === 'op.' + id + '.' + scene + '.0', 'unexpected key ' + beats[0].key);
      assert(beats[1].key === 'op.' + id + '.' + scene + '.1', 'unexpected key ' + beats[1].key);
      const [a, b] = [pair(beats[0].key), pair(beats[1].key)];
      assert(a[0] !== b[0] && a[1] !== b[1], id + '/' + scene + ' variants are duplicated');
      count += 2;
    }
  }
  return { operators: OPERATORS.length, scenes: OPERATOR_SCENES.length, lines: count };
});

check('buddyPairs', () => {
  let count = 0;
  for (const [a, b, scene] of BUDDY_PAIRS) {
    assert(a !== b, 'buddy pair cannot be a character with itself');
    assert(OPERATORS.includes(a) && OPERATORS.includes(b), 'unknown operator in pair ' + a + '/' + b);
    assert(BUDDY_SCENES.includes(scene), 'pair ' + a + '/' + b + ' uses a non-buddy scene ' + scene);
    pair('pair.' + a + '.' + b + '.0');
    pair('pair.' + a + '.' + b + '.1');
    count += 2;
  }
  return { pairs: BUDDY_PAIRS.length, lines: count };
});

check('buddyMatrix', () => {
  let dedicated = 0, fallback = 0, combos = 0;
  const missing = [];
  for (const player of OPERATORS) {
    for (const buddy of OPERATORS) {
      combos++;
      if (player === buddy) {
        for (const scene of BUDDY_SCENES) {
          const beats = buddyBeats(player, buddy, scene);
          assert(beats.length === 2 && beats.every(beat => beat.speaker === player),
            player + '/' + scene + ' mirror match lost its fallback');
          assert(beats[0].key !== beats[1].key && beats[1].key === 'reply.' + scene,
            player + '/' + scene + ' mirror match has no reply');
          for (const beat of beats) pair(beat.key);
          fallback++;
        }
        continue;
      }
      let dedicatedScenes = 0;
      for (const scene of BUDDY_SCENES) {
        const beats = buddyBeats(player, buddy, scene);
        assert(beats.length === 2, 'buddyBeats must return 2 beats');
        assert(beats[0].speaker === player || beats[0].speaker === buddy, 'beat 0 speaker is neither party');
        assert(beats[1].speaker === player || beats[1].speaker === buddy, 'beat 1 speaker is neither party');
        assert(beats[0].speaker !== beats[1].speaker, 'a buddy exchange needs two different speakers');
        for (const beat of beats) {
          if (!DIALOGUE_TEXT[beat.key]) missing.push(beat.key);
          pair(beat.key);
        }
        const isDedicated = beats[0].key.startsWith('pair.') && beats[1].key.startsWith('pair.');
        if (isDedicated) { dedicated++; dedicatedScenes++; }
        else {
          fallback++;
          assert(beats[1].key === 'reply.' + scene, 'fallback reply key should be reply.' + scene);
          assert(beats[0].key === 'op.' + player + '.' + scene + '.0', 'fallback lead-in should be the player line');
        }
      }
      assert(dedicatedScenes === 1, player + 'x' + buddy + ' must have exactly 1 dedicated scene, got ' + dedicatedScenes);
    }
  }
  assert(missing.length === 0, 'missing buddy keys: ' + missing.join(', '));
  assert(combos === 49 && dedicated === 42, 'incomplete buddy matrix');
  return { combos, dedicated, fallback };
});

check('bossLines', () => {
  let count = 0;
  for (const boss of DIALOGUE_BOSSES) {
    assert(ENEMIES[boss]?.boss === true, boss + ' is not a boss in ENEMIES');
    assert(isDialogueBoss(boss), boss + ' is not recognised by isDialogueBoss');
    for (const scene of BOSS_SCENES) {
      const key = 'boss.' + boss + '.' + scene;
      pair(key);
      count++;
    }
  }
  for (const id of Object.keys(ENEMIES)) {
    if (ENEMIES[id].boss) assert(DIALOGUE_BOSSES.includes(id), 'boss ' + id + ' has no dialogue beats');
  }
  return { bosses: DIALOGUE_BOSSES.length, lines: count };
});

check('rescueLines', () => {
  pair('reply.rescueBuddy');
  pair('reply.rescuePlayer');
  let count = 0;
  for (const player of OPERATORS) {
    for (const buddy of OPERATORS) {
      if (player === buddy) continue;
      const beats = rescueBeats(player, buddy);
      assert(beats.length === 4, 'a rescue exchange needs 4 beats');
      assert(beats[0].speaker === buddy && beats[1].speaker === player, 'rescue must alternate buddy then player');
      assert(beats[2].speaker === buddy && beats[3].speaker === player, 'rescue must alternate buddy then player');
      for (const beat of beats) { pair(beat.key); count++; }
    }
  }
  return { exchanges: 42, beats: count };
});

check('textTable', () => {
  const keys = Object.keys(DIALOGUE_TEXT);
  const orphans = keys.filter(k => !reachable.has(k));
  assert(orphans.length === 0, 'unreachable DIALOGUE_TEXT keys: ' + orphans.join(', '));
  const zh = keys.map(k => DIALOGUE_TEXT[k][0]);
  const en = keys.map(k => DIALOGUE_TEXT[k][1]);
  const dup = (list) => list.filter((v, i) => list.indexOf(v) !== i);
  assert(dup(zh).length === 0, 'duplicate zh lines: ' + dup(zh).join(' | '));
  assert(dup(en).length === 0, 'duplicate en lines: ' + dup(en).join(' | '));
  const longestZh = keys.reduce((a, k) => DIALOGUE_TEXT[k][0].length > DIALOGUE_TEXT[a][0].length ? k : a, keys[0]);
  const longestEn = keys.reduce((a, k) => DIALOGUE_TEXT[k][1].length > DIALOGUE_TEXT[a][1].length ? k : a, keys[0]);
  return {
    keys: keys.length, reachable: reachable.size,
    longestZh: [longestZh, DIALOGUE_TEXT[longestZh][0].length],
    longestEn: [longestEn, DIALOGUE_TEXT[longestEn][1].length],
  };
});

// --- queue behaviour --------------------------------------------------------
const drain = (d, seconds, combat = false, warning = false, step = 1 / 60) => {
  const seen = [];
  for (let t = 0; t < seconds; t += step) {
    d.update(step, combat, warning);
    const line = d.line;
    if (line && line.alpha > 0 && seen.at(-1)?.key !== line.key) seen.push({ key: line.key, speaker: line.speaker });
  }
  return seen;
};

check('queueSerial', () => {
  const d = new RaidDialogue();
  d.speak('duck', 'deploy');
  d.speak('tank', 'zone');   // suppressed by the deploy cooldown, must not stack
  d.speak('duck', 'idle');
  const first = d.line;
  assert(first === undefined, 'nothing should be visible before the first update');
  const seen = drain(d, 6);
  assert(seen.length >= 1, 'the deploy line never appeared');
  assert(seen[0].key.startsWith('op.duck.deploy.'), 'the opening line must be the deploy line, got ' + seen[0].key);
  for (let i = 1; i < seen.length; i++) assert(seen[i].key !== seen[i - 1].key, 'two lines overlapped');
  // Only one line is ever exposed by the getter.
  const d2 = new RaidDialogue();
  d2.speak('duck', 'deploy');
  d2.bossIntro('duck', 'goose', 1);
  d2.bossEvent('goose', 1, 'phase');
  for (let t = 0; t < 20; t += 1 / 60) {
    d2.update(1 / 60, false, false);
    const line = d2.line;
    assert(line === undefined || typeof line.key === 'string', 'the line getter must expose at most one beat');
  }
  return { deployFirst: seen[0].key, beats: seen.length };
});

check('buddyCooldown', () => {
  // Each (player, partner, scene) plays at most once per raid, so rotate the
  // scene to observe several exchanges and measure the shared cooldown.
  const d = new RaidDialogue();
  const timeline = [];
  let last = '';
  for (let t = 0, i = 0; t < 300; t += 1 / 60) {
    d.buddy('duck', 'tank', BUDDY_SCENES[i++ % BUDDY_SCENES.length]);
    d.update(1 / 60, false, false);
    const key = d.line?.key ?? '';
    if (key !== last) { if (key) timeline.push({ t, key }); last = key; }
  }
  // Every buddy exchange is exactly 2 beats, so even indices are the starts.
  assert(timeline.length >= 8 && timeline.length % 2 === 0,
    'expected whole 2-beat exchanges, got ' + timeline.length + ' beats');
  const starts = timeline.filter((_, i) => i % 2 === 0).map(e => e.t);
  assert(starts.length >= 4, 'expected repeated buddy exchanges, got ' + starts.length);
  assert(starts[0] >= 25 - 0.05 && starts[0] <= 40, 'first buddy exchange at ' + starts[0].toFixed(2) + 's, want 25-40s');
  const gaps = starts.slice(1).map((t, i) => t - starts[i]);
  for (const gap of gaps) assert(gap >= 25 && gap <= 40, 'buddy gap ' + gap.toFixed(2) + 's is outside 25-40s');
  // A different pair must respect the same shared cooldown.
  const d2 = new RaidDialogue();
  for (let t = 0; t < 24; t += 1 / 60) { d2.buddy('duck', 'tank', 'travel'); d2.update(1 / 60, false, false); }
  assert(d2.line === undefined, 'buddy exchange started before the cooldown');
  // And the same pair + scene must never replay.
  const d3 = new RaidDialogue();
  const seen3 = [];
  for (let t = 0; t < 200; t += 1 / 60) {
    d3.buddy('duck', 'tank', 'travel');
    d3.update(1 / 60, false, false);
    const key = d3.line?.key;
    if (key && seen3.at(-1) !== key) seen3.push(key);
  }
  assert(new Set(seen3).size === seen3.length, 'a buddy exchange replayed: ' + seen3.join(', '));
  return { starts: starts.map(t => +t.toFixed(2)), gaps: gaps.map(g => +g.toFixed(2)) };
});

check('combatSuppression', () => {
  // Ambient (non-combat) lines are dropped while fighting.
  const d = new RaidDialogue();
  d.speak('duck', 'zone');
  d.update(0.1, true, false);
  assert(d.line === undefined, 'ambient line must not show during combat');
  // Combat lines are hidden while a boss warning banner is up, but not lost.
  const d2 = new RaidDialogue();
  d2.bossEvent('goose', 7, 'phase');
  d2.update(0.1, true, true);
  assert(d2.line === undefined, 'combat line must be hidden while a warning banner is active');
  d2.update(0.1, true, false);
  assert(d2.line?.key === 'boss.goose.phase', 'combat line must resume once the warning clears');
  return { ambientDropped: true, warningHides: true, resumes: true };
});

check('bossBeats', () => {
  const d = new RaidDialogue();
  d.bossIntro('scout', 'duckKing', 42);
  const seen = drain(d, 8);
  assert(seen.length === 2, 'boss entrance must be exactly 2 beats, got ' + seen.length);
  assert(seen[0].speaker === 'scout' && seen[1].speaker === 'duckKing', 'boss entrance must be operator then boss');
  const d2 = new RaidDialogue();
  d2.bossEvent('duckKing', 42, 'death');
  const death = drain(d2, 4);
  assert(death.length === 1 && death[0].key === 'boss.duckKing.death', 'boss death must be a single beat');
  // A repeated entrance for the same enemy must not replay.
  const d3 = new RaidDialogue();
  d3.bossIntro('scout', 'duckKing', 42);
  drain(d3, 8);
  d3.bossIntro('scout', 'duckKing', 42);
  assert(drain(d3, 4).length === 0, 'boss entrance replayed for the same enemy');
  return { intro: seen.map(s => s.key), death: death.map(s => s.key) };
});

check('rescueBeats', () => {
  const d = new RaidDialogue();
  d.rescued('duck', 'hamster');
  const seen = drain(d, 14);
  assert(seen.length === 4, 'rescue exchange must be 4 beats, got ' + seen.length);
  assert(seen[0].speaker === 'hamster' && seen[1].speaker === 'duck', 'rescue must open with the rescued buddy');
  assert(seen[2].speaker === 'hamster' && seen[3].speaker === 'duck', 'rescue must close with the buddy');
  d.rescued('duck', 'hamster');
  assert(drain(d, 4).length === 0, 'rescue exchange replayed');
  return { beats: seen.map(s => s.key) };
});

check('resultBeats', () => {
  const win = new RaidDialogue();
  win.result('duck', true);
  const won = drain(win, 4);
  assert(won.length === 1 && won[0].key.startsWith('op.duck.extract.'), 'extract result line missing');
  const lose = new RaidDialogue();
  lose.result('duck', false);
  const lost = drain(lose, 4);
  assert(lost.length === 1 && lost[0].key.startsWith('op.duck.failed.'), 'failed result line missing');
  return { won: won[0].key, lost: lost[0].key };
});

check('lineTiming', () => {
  // 2.2s for intro/result beats, 2.65s otherwise; alpha fades in 0.2s and out 0.3s.
  const beatDurations = (setup, seconds, warmup = 0) => {
    const d = new RaidDialogue();
    if (warmup) d.update(warmup, false, false);
    setup(d);
    const spans = [];
    let key = '', since = 0;
    for (let t = 0; t < seconds; t += 1 / 120) {
      d.update(1 / 120, false, false);
      const now = d.line?.key ?? '';
      if (now !== key) { if (key) spans.push([key, t - since]); key = now; since = t; }
    }
    if (key) spans.push([key, seconds - since]);
    return spans;
  };
  const intro = beatDurations(d => d.bossIntro('duck', 'goose', 1), 6);
  assert(intro.length === 2, 'boss entrance should expose 2 beats, got ' + intro.length);
  for (const [key, dur] of intro) {
    assert(dur > 1.9 && dur < 2.4, 'intro beat ' + key + ' visible for ' + dur.toFixed(2) + 's, want ~2.2s');
  }
  // Ambient lines are gated by the solo cooldown, so warm the clock up first.
  const ambient = beatDurations(d => d.speak('duck', 'zone'), 4, 8);
  assert(ambient.length === 1, 'expected one ambient beat, got ' + ambient.length);
  assert(ambient[0][1] > 2.3 && ambient[0][1] < 2.9, 'ambient beat visible for ' + ambient[0][1].toFixed(2) + 's, want ~2.65s');
  const result = beatDurations(d => d.result('duck', true), 4);
  assert(result.length === 1 && result[0][1] > 1.9 && result[0][1] < 2.4,
    'result beat visible for ' + result[0]?.[1].toFixed(2) + 's, want ~2.2s');
  return { intro: intro.map(([k, s]) => [k, +s.toFixed(2)]), ambient: +ambient[0][1].toFixed(2), result: +result[0][1].toFixed(2) };
});

// --- live game integration --------------------------------------------------
const input = { touchMode: false, mouseX: -999, held: new Set(), consume: () => false,
  moveVec(out) { out.x = 0; out.y = 0; }, firing: () => false, aimActive: () => false,
  aimVec(out) { out.x = 1; out.y = 0; }, layout: touchLayout(1, 1) };
const sfx = { play() {}, beep() {} };

check('gameDeployLine', () => {
  const g = new Game(sfx, input);
  g.startRaid('knife', false, 'island', 'duck');
  g.enemies.length = 0;
  assert(g.mode === 'raid' && !g.training, 'expected a real raid');
  for (let t = 0; t < 1; t += 1 / 60) g.update(1 / 60);
  const line = g.dialogue.line;
  assert(line?.key.startsWith('op.duck.deploy.'), 'no opening dialogue line, got ' + (line?.key ?? 'undefined'));
  return { key: line.key, speaker: line.speaker };
});

check('gameBossWarningPreserved', () => {
  const g = new Game(sfx, input);
  g.startRaid('knife', false, 'island', 'duck');
  g.enemies.length = 0;
  for (let t = 0; t < 4; t += 1 / 60) g.update(1 / 60);
  const boss = g.spawnEnemy('goose', g.player.x + 420, g.player.y);
  g.engageBoss(boss);
  const banner = g.banner;
  assert(banner && banner.text.includes('出现了'), 'the boss warning banner was replaced, got ' + JSON.stringify(banner?.text));
  assert(banner.sub === ENEMIES.goose.encounter?.warning, 'the boss warning subtitle was replaced');
  assert(g.dialogue.introPending(boss.id), 'the boss entrance dialogue was not queued');
  // The entrance banner and the entrance dialogue are separate HUD slots: both survive.
  const intro = [];
  for (let t = 0; t < 5; t += 1 / 60) {
    g.update(1 / 60);
    const line = g.dialogue.line;
    if (line && line.alpha > 0 && intro.at(-1)?.key !== line.key) intro.push({ key: line.key, speaker: line.speaker });
  }
  assert(intro.length === 2, 'boss entrance dialogue must be 2 beats, got ' + intro.length);
  assert(intro[0].speaker === 'duck' && intro[1].speaker === 'goose', 'boss entrance must be operator then boss');
  // Phase transition: the phase line must stay hidden while the warning banner is up,
  // and appear afterwards. The banner itself must never be replaced by dialogue.
  g.banner = { text: '鹅 · 第二阶段', sub: ENEMIES.goose.encounter?.phaseWarning, color: '#ff8a5c', t: 0, dur: 2.4 };
  g.dialogueWarning = g.banner;
  g.dialogue.bossEvent('goose', boss.id, 'phase');
  g.dialogue.update(0.5, true, true);
  assert(g.dialogue.line === undefined, 'a combat line stole the screen from a boss phase warning');
  assert(g.banner !== null, 'the banner was cleared by the dialogue system');
  g.dialogue.update(0.5, true, false);
  assert(g.dialogue.line?.key === 'boss.goose.phase', 'the phase line never resumed after the warning');
  // Kill / streak banners must still exist as separate systems.
  assert(typeof g.showKillBanner === 'function' && typeof g.showCombatBanner === 'function',
    'kill / combat banner systems were removed');
  g.showKillBanner('boss', '击败', '鹅', 5000);
  assert(g.killBanner?.kind === 'boss', 'kill banner no longer records a boss kill');
  return { banner: banner.text, sub: banner.sub, intro: intro.map(i => i.key), killBanner: g.killBanner.text };
});

check('gameRescueExchange', () => {
  const g = new Game(sfx, input);
  g.startRaid('knife', false, 'island', 'duck');
  g.enemies.length = 0;
  const ally = g.rescueBuddy;
  assert(ally && !ally.rescued, 'this map has no rescue target');
  // Let the opening deploy line finish first, exactly like a real raid.
  for (let t = 0; t < 4; t += 1 / 60) g.update(1 / 60);
  ally.rescued = true;
  g.dialogue.rescued(g.player.character.id, ally.characterId);
  const seen = [];
  for (let t = 0; t < 12; t += 1 / 60) {
    g.update(1 / 60);
    const line = g.dialogue.line;
    if (line && line.alpha > 0 && seen.at(-1)?.key !== line.key) seen.push({ key: line.key, speaker: line.speaker });
  }
  assert(seen.length === 4, 'rescue exchange in-game must be 4 beats, got ' + seen.length);
  assert(seen[0].speaker === ally.characterId && seen[1].speaker === 'duck', 'rescue must open buddy then player');
  assert(seen[2].speaker === ally.characterId && seen[3].speaker === 'duck', 'rescue must close buddy then player');
  return { buddy: ally.characterId, beats: seen.map(s => s.key) };
});

check('combatWarningInventory', () => {
  // Requirement: boss warnings / armour-break / extraction hints are untouched.
  let warnings = 0, phaseWarnings = 0, skillLabels = 0;
  for (const id of DIALOGUE_BOSSES) {
    const enc = ENEMIES[id].encounter;
    assert(enc, id + ' has no encounter profile');
    assert(typeof enc.warning === 'string' && enc.warning.length > 0, id + ' lost its entrance warning');
    warnings++;
    assert(typeof enc.phaseWarning === 'string' && enc.phaseWarning.length > 0, id + ' lost its phase warning');
    phaseWarnings++;
    const labels = Object.keys(enc.skillLabels ?? {});
    assert(labels.length > 0, id + ' lost its skill labels');
    skillLabels += labels.length;
  }
  assert(warnings === 11 && phaseWarnings === 11 && skillLabels >= 46,
    'combat warning inventory fell below the pre-dialogue baseline');
  return { warnings, phaseWarnings, skillLabels };
});

// --- HUD placement ----------------------------------------------------------
// Mirrors drawHUD in render.ts. The literals are pinned by the source contract
// above, so this stays in sync or fails loudly.
const WIDE = { W: 944, H: 361, touch: false, label: 'landscape 944x361' };
const TALL = { W: 390, H: 844, touch: true, label: 'portrait 390x844' };

const em = (ch) => {
  if (/[\\u3400-\\u9fff\\u3000-\\u303f\\uff00-\\uffef]/.test(ch)) return 1;
  if (ch === ' ') return 0.28;
  if (/[iljI.,:;'!|]/.test(ch)) return 0.3;
  if ('mwMW@%'.includes(ch)) return 0.86;
  if (/[A-Z]/.test(ch)) return 0.68;
  if (/[0-9]/.test(ch)) return 0.57;
  return 0.56;
};
const measure = (s, size) => [...s].reduce((w, ch) => w + em(ch) * size, 0);

const NO_LINE_START = '。，、！？；：）」』】》〉”’％…·～!?,.:;)]}';
const NO_LINE_END = '（「『【《〈“‘([{';

const wrapRows = (text, max, size) => {
  const tokens = text.match(/[\\u3400-\\u9fff]|[^\\u3400-\\u9fff\\s]+|\\s+/gu) ?? [];
  const rows = [];
  let row = '';
  for (const token of tokens) {
    if (row && measure(row + token, size) > max) {
      const chars = [...row];
      let cut = chars.length;
      if (chars.length >= 2 && NO_LINE_START.includes(token[0])) cut -= 1;
      while (cut > 1 && NO_LINE_END.includes(chars[cut - 1])) cut -= 1;
      rows.push(chars.slice(0, cut).join('').trimEnd());
      row = chars.slice(cut).join('');
    }
    if (row || token.trim()) row += token;
  }
  if (row) rows.push(row.trimEnd());
  return rows;
};

const layoutFor = ({ W, H, touch, label }, opts = {}) => {
  const u = hudScale(W, H, touch);
  const narrow = W < 640 || H > W;
  const pw = 214 * u, ph = (touch ? (opts.tank ? 124 : 118) : 86) * u;
  const mmW = touch ? Math.round(132 * u) : Math.round(176 * u);
  const mmH = mmW * (opts.mapAspect ?? 0.8);
  const mx = W - 12 - mmW, my = 12;
  const topY = narrow ? 12 + ph + 30 * u : 14;
  const barStep = (narrow ? 40 : 46) * u;
  const bosses = opts.bosses ?? 0;
  const msgSide = !narrow;
  const shownMsgs = opts.msgs ?? 0;
  const msgTop = 12 + ph + 8 * u, msgStep = 21 * u;
  const msgY = bosses ? topY + 4 + bosses * barStep + 4 * u : topY;
  const msgColBottom = msgSide ? msgTop + shownMsgs * msgStep : 12 + ph;
  const centerMsgBottom = msgSide ? msgY : msgY + shownMsgs * msgStep;
  const laneTop = Math.max(centerMsgBottom + 6 * u, 0, narrow ? 0 : 14);
  const dialogueTop = narrow
    ? Math.max(12 + ph + 25 * u, my + mmH + 8, laneTop + (opts.banner ? 72 * u : opts.killBanner ? 40 * u : 6))
    : Math.max(12 + ph + (opts.zone ? 27 * u : 8), msgColBottom + 6) + (opts.combat ? 28 * u : 0);
  const bounds = dialogueHudBounds(W, u, dialogueTop, narrow);
  const bw = Math.min(420 * u, W * (narrow ? 0.8 : 0.5));
  const wpw = 254 * u, wph = 83 * u;
  return {
    label, W, H, u, narrow, bounds,
    info: { x: 12, y: 12, w: pw, h: ph },
    minimap: { x: mx - 4, y: my - 4, w: mmW + 8, h: mmH + 8 },
    bossBars: { x: W / 2 - bw / 2 - 27 * u, y: topY + 4, w: bw + 27 * u, h: bosses * barStep },
    squad: { x: 12 * u, y: Math.max(H * .47, bounds.y + bounds.height + 7), w: 133 * u, h: 32 * u },
    // Non-touch bottom HUD: drawBars(20, H - 66u, 292u) and drawWeapon(W - 20, H - 20).
    bars: touch ? { x: 24, y: 12 + 82 * u, w: pw - 24, h: 22 * u } : { x: 12, y: H - 66 * u - 30 * u, w: 292 * u + 16, h: 82 * u + 30 * u },
    weapon: touch
      ? { x: W / 2 - Math.min(200 * u, W * .41) / 2, y: H - 14 - 42 * u, w: Math.min(200 * u, W * .41), h: 40 * u }
      : { x: W - 20 - wpw, y: H - 20 - wph, w: wpw, h: wph },
    // The player sits at the screen centre; keep the sprite clear of the bubble.
    player: { x: W / 2 - 36 * u, y: H / 2 - 36 * u, w: 72 * u, h: 72 * u },
    maxText: bounds.width - Math.min(44, bounds.height - 14) - 23,
  };
};

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

check('hudPlacement', () => {
  const rows = [];
  const scenarios = [
    { ...WIDE, opts: {} },
    { ...WIDE, opts: { msgs: 4, combat: true } },
    { ...WIDE, opts: { bosses: 2, msgs: 2, zone: true } },
    { ...WIDE, opts: { banner: true, killBanner: true, msgs: 2 } },
    { ...TALL, opts: {} },
    { ...TALL, opts: { msgs: 2, killBanner: true } },
    { ...TALL, opts: { bosses: 2, msgs: 2, banner: true } },
    { ...TALL, opts: { bosses: 3, msgs: 2, tank: true } },
  ];
  for (const { opts, ...view } of scenarios) {
    const L = layoutFor(view, opts);
    const b = L.bounds;
    const tag = L.label + (opts.bosses ? ' +' + opts.bosses + 'boss' : '') + (opts.msgs ? ' +' + opts.msgs + 'msg' : '') +
      (opts.banner ? ' +banner' : '') + (opts.combat ? ' +combat' : '') + (opts.tank ? ' +tank' : '');
    assert(b.x >= 0 && b.x + b.width <= L.W, tag + ': dialogue box leaves the screen horizontally');
    assert(b.y >= 0 && b.y + b.height <= L.H, tag + ': dialogue box leaves the screen vertically');
    assert(!overlap(b, L.info), tag + ': dialogue box covers the time / loot panel');
    assert(!overlap(b, L.minimap), tag + ': dialogue box covers the minimap');
    if (opts.bosses) assert(!overlap(b, L.bossBars), tag + ': dialogue box covers the boss bar');
    assert(!overlap(b, L.squad), tag + ': dialogue box covers the squad panel');
    assert(!overlap(b, L.bars), tag + ': dialogue box covers the health / armour bars');
    assert(!overlap(b, L.weapon), tag + ': dialogue box covers the weapon panel');
    assert(!overlap(b, L.player), tag + ': dialogue box covers the player');
    assert(L.maxText >= 150, tag + ': only ' + L.maxText.toFixed(1) + 'px of text width');
    assert(b.y + b.height <= L.H * 0.75, tag + ': dialogue box reaches ' + ((b.y + b.height) / L.H * 100).toFixed(0) + '% of the screen height');
    rows.push({ view: tag, u: +L.u.toFixed(3), narrow: L.narrow, x: +b.x.toFixed(1), y: +b.y.toFixed(1),
      w: +b.width.toFixed(1), h: +b.height.toFixed(1), bottomPct: +((b.y + b.height) / L.H * 100).toFixed(1),
      textWidth: +L.maxText.toFixed(1) });
  }
  return rows;
});

check('hudTextFit', () => {
  const rows = [];
  for (const view of [WIDE, TALL]) {
    const L = layoutFor(view, {});
    for (const key of Object.keys(DIALOGUE_TEXT)) {
      const [zh, en] = DIALOGUE_TEXT[key];
      for (const [lang, text] of [['zh', zh], ['en', en]]) {
        const wrapped = wrapRows(text, L.maxText, 12);
        assert(wrapped.length <= 3, view.label + ': ' + lang + ' ' + key + ' needs ' + wrapped.length + ' rows (max 3)');
        // Nothing may be dropped or reordered by the wrapper (break whitespace aside).
        const strip = (s) => s.replace(/\\s+/g, '');
        assert(strip(wrapped.join('')) === strip(text), view.label + ': ' + lang + ' ' + key + ' lost text while wrapping');
        // 避头尾: no row may open with closing punctuation or close with an opening bracket.
        for (const [index, row] of wrapped.entries()) {
          assert(!NO_LINE_START.includes(row[0]), view.label + ': ' + lang + ' ' + key + ' row ' + index + ' opens with "' + row[0] + '"');
          assert(!NO_LINE_END.includes(row[row.length - 1]), view.label + ': ' + lang + ' ' + key + ' row ' + index + ' ends with "' + row[row.length - 1] + '"');
          assert(measure(row, 12) <= L.maxText + 0.5, view.label + ': ' + lang + ' ' + key + ' row ' + index + ' is ' + measure(row, 12).toFixed(1) + 'px wide, over ' + L.maxText.toFixed(1));
        }
        rows.push({ view: view.label, lang, key, rows: wrapped.length });
      }
    }
  }
  const worst = rows.reduce((a, r) => r.rows > a.rows ? r : a, rows[0]);
  const atLimit = rows.filter(r => r.rows >= 3);
  return { lines: rows.length, worst, atLimit: atLimit.length };
});

export { results, problems };
` },
  platform: 'node', format: 'esm', bundle: true, write: false, logLevel: 'error',
  define: { 'import.meta.env.MODE': '"probe"' },
});

const { results, problems } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
);
const all = [...sourceProblems, ...problems];
console.log(JSON.stringify({ results, sourceProblems, problems, problemsAll: all.length ? all : [] }, null, 2));
assert.deepEqual(all, []);
