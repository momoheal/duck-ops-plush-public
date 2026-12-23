// Deterministic check for the plush "character dialogue" system.
// Covers: 8 operators x 11 scenes, 8x8 buddy matrix, 13 bosses, 7 former captors,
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

// Mirror the geometry used by drawHUD below. Deliberately fail if its anchors drift.
for (const literal of [
  'const pw = Math.min(192 * u, span * (narrow ? .45 : .25)), ph = 62 * u;',
  'Math.min(touch ? L.mm : Math.round(166 * u), span * .30, Math.round(H * .26 * g.map.w / g.map.h))',
  'let topY = narrow ? navY + (airbaseGuns ? 51 : 26) * u : top;',
  'const barStep = 51*u;',
  'const laneTop = topY + bossRows * barStep;',
  'const cardWidth = Math.min(412*u, (laneWidth - (cols - 1) * 8*u) / cols);',
  'const msgStep = 24*u;',
  'const msgColBottom = msgTop + shownMsgs.length * msgStep;',
  'dialogueHudBounds(span + 24, u, msgColBottom + 2, narrow)',
  'const raised = touch && freeW < 310*u;',
]) need(renderSrc.includes(literal), 'render.ts: layout probe out of sync: ' + literal);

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
import { CREW_CALLS, CREW_WALKS, radioCheckIn } from './src/game/crew-banter';
import { AIRMAIL, CHARACTERS, ENEMIES } from './src/game/data';
import { hudScale, touchLayout } from './src/game/input';
import { Game } from './src/game/game';
import { CAPTORS } from './src/game/captor-reunion';
import { RAID_MAPS } from './src/game/map';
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

check('crewBanter', () => {
  const walkScenes = new Set();
  const radioScenes = new Set();
  const maps = new Set();
  const show = d => {
    const beats = [];
    for(let frame=0;frame<180;frame++){
      d.update(1/30,false,false);
      if(d.line?.alpha > 0 && d.line.key!==beats.at(-1)?.key) beats.push(d.line);
    }
    return beats;
  };
  // Each extra exchange must occupy a generic gap, never an existing pair beat.
  for(const [a,b,scene] of CREW_WALKS) {
    const id='walk.'+a+'.'+b;
    assert(!walkScenes.has(id), 'duplicate walk '+id);
    walkScenes.add(id);
    assert(buddyBeats(a,b,scene)[1].key==='reply.'+scene, 'hidden dedicated pair '+id);
    for(const [player,partner] of [[a,b],[b,a]]) {
      const d=new RaidDialogue();
      d.update(26,false,false);
      d.buddy(player,partner,scene);
      const beats=show(d);
      assert(beats.length===2 && beats[0].speaker===a && beats[1].speaker===b, 'wrong walking speakers '+id);
      for(let i=0;i<2;i++){assert(beats[i].key===id+'.'+i,'walking cue '+id);pair(beats[i].key);}
      d.update(35,false,false);
      d.buddy(player,partner,scene);
      assert(!show(d).length,'walking exchange repeated '+id);
    }
  }
  for(const [map,caller] of CREW_CALLS) {
    const id='radio.'+map+'.'+caller;
    const player=caller==='duck'?'chick':'duck';
    assert(!radioScenes.has(id),'duplicate radio '+id);
    radioScenes.add(id); maps.add(map);
    assert(!radioCheckIn(map,player,[player],0),'radio to a locked operator');
    assert(!radioCheckIn(map,caller,[caller],0),'self call');
    const d=new RaidDialogue();
    d.setCrewRadio(map,player,[caller],0);
    d.update(12,false,false);d.checkRadio();
    assert(!d.line,'radio during opening');
    d.update(10,false,false); d.checkRadio();
    const beats=show(d);
    assert(beats.length===2 && beats[0].speaker===caller && beats[1].speaker===player, 'wrong radio speakers '+id);
    for(let i=0;i<2;i++){assert(beats[i].key===id+'.'+i,'radio cue '+id);pair(beats[i].key);}
    d.update(33,false,false); d.checkRadio();
    assert(!show(d).length,'repeated radio '+id);
  }
  const d=new RaidDialogue();
  d.setCrewRadio('outpost','duck',['duck','chick'],0);
  d.update(25,false,false); d.checkRadio();d.update(.5,false,false);
  assert(d.line?.speaker==='chick','snow check-in missing');
  d.update(.1,true,true);
  assert(!d.line, 'ambient swallowed a warning');
  d.checkRadio();assert(!show(d).length, 'interrupted joke resumed in isolation');
  assert(walkScenes.size===BUDDY_PAIRS.length, 'not every pair has a new walk');
  assert(maps.size===11, 'radio coverage changed');
  return {walks:walkScenes.size, radio:radioScenes.size, maps:maps.size, lines:2*(walkScenes.size+radioScenes.size)};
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
  assert(combos === OPERATORS.length ** 2 && dedicated === OPERATORS.length * (OPERATORS.length - 1), 'incomplete buddy matrix');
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
  return { exchanges: OPERATORS.length * (OPERATORS.length - 1), beats: count };
});

check('skerriesStory', () => {
  const listen = d => {
    const seen = new Set();
    for (let i=0; i<440; i++) {
      d.update(1/30, false, false);
      if(d.line?.alpha > 0) seen.add(d.line.key);
    }
    return [...seen];
  };
  for (const scene of ['deploy','again','mail','late','key','pearl']) {
    const d = new RaidDialogue();
    d.postScene('duck', scene);
    const expected = 'story.post.' + scene;
    const visible = listen(d);
    assert(visible.length === 1 && visible[0] === expected, 'missing story event: ' + scene);
    pair(expected);
  }
  for (const read of [true,false]) {
    const d=new RaidDialogue();
    d.rescued('duck','pilot',read);
    const expected = ['story.post.rescue.' + (read?'letter':'direct'), 'story.post.rescue.answer', 'story.post.rescue.reply', 'story.post.rescue.home'];
    const visible=listen(d);
    assert(visible.join(',') === expected.join(','), 'missing Skerries rescue branch');
    for(const key of expected) pair(key);
  }
  const g=new Game({play(){},beep(){}},{consume(){return false}});
  g.startRaid('assault',false,'skerries','duck');
  const pilot=g.rescueBuddy;
  assert(pilot?.characterId==='pilot','Skerries rescue missing');
  const ending=(ok,name) => {
    const key='story.post.'+name;
    assert(g.postEnding(ok)?.key===key,'missing Skerries ending: '+name);
    pair(key);
  };
  const carry=def=>{g.player.backpack=[{def}];};
  ending(false,'retry');
  carry(AIRMAIL.mail);ending(true,'mailOnly');
  pilot.rescued=true;ending(true,'wingMail');ending(false,'lost');
  carry(AIRMAIL.key);ending(true,'wing');
  g.rescueBuddy=null;carry(AIRMAIL.mail);ending(true,'mailReturn');
  carry(AIRMAIL.pearl);ending(true,'vault');
  return {scenes:6,rescueBranches:2,endings:7};
});

check('captorReunions', () => {
  const game = new Game({play(){}, beep(){}}, {consume(){return false;}});
  const deploy = (map, player, roster, training = false) =>
    game.startRaid('assault', training, map, player, undefined, undefined, [], roster);
  const expectBeat = (d, speaker, key) => {
    assert(d.line?.speaker === speaker && d.line?.key === key && d.line?.alpha > 0,
      'wanted ' + speaker + ':' + key + ', got ' + JSON.stringify(d.line));
    pair(key);
  };
  const findBoss = type => {
    const enemy = game.enemies.find(e => e.type === type);
    assert(enemy, 'missing ' + type + ' in ' + game.mapId);
    return enemy;
  };
  const rescued = new Set();
  for (const map of RAID_MAPS) {
    const operator = map.build().rescue?.characterId;
    if (!operator) continue;
    assert(!rescued.has(operator) && CAPTORS[operator] === map.boss, 'ambiguous captor on ' + map.id);
    rescued.add(operator);
    deploy(map.id, 'duck', ['duck']);
    assert(game.rescueBuddy?.characterId === operator, 'missing prisoner ' + operator);
    game.outcome = 'extract';
    assert(!game.buildResult().rescuedCharacter, 'left prisoner behind on ' + map.id);
    game.rescueBuddy.rescued = true;
    game.outcome = 'dead';
    assert(!game.buildResult().rescuedCharacter, 'failed rescue unlocked ' + operator);
    game.outcome = 'extract';
    const returned = game.buildResult().rescuedCharacter;
    assert(returned === operator, 'successful rescue missing ' + operator);

    // No new fields: this is the same roster a pre-reunion save supplies.
    deploy(map.id, operator, ['duck', returned]);
    assert(!game.rescueBuddy, 'returning player duplicated as a prisoner on ' + map.id);
    const enemy = findBoss(map.boss);
    const d = game.dialogue;
    d.update(33, false, false);
    d.buddy(operator, 'duck', 'travel');
    d.update(.5, false, false);
    assert(d.line, 'precondition: ambient conversation was not playing');
    game.engageBoss(enemy);
    const prefix = 'reunion.' + map.boss + '.';
    d.update(.5, true, true);
    expectBeat(d, map.boss, prefix + 'intro');
    d.update(2.2, true, true);
    expectBeat(d, operator, prefix + 'reply');
    d.update(1.68, true, false);
    assert(d.introPending(enemy.id), 'shortened boss warning on ' + map.id);
    d.update(.04, true, false);
    assert(!d.introPending(enemy.id), 'longer boss lock on ' + map.id);
    game.engageBoss(enemy);
    d.update(.1, true, false);
    assert(!d.line, 'entrance replayed on ' + map.id);
    enemy.hp = 1;
    game.finishEnemyDamage(enemy, 0, 0);
    d.update(.5, true, true);
    assert(!d.line, 'reunion callback covered a warning on ' + map.id);
    d.update(.5, true, false);
    expectBeat(d, map.boss, prefix + 'phase');
    d.update(2.2, true, false);
    enemy.hp = 0;
    game.finishEnemyDamage(enemy, 0, 0);
    d.update(.5, true, false);
    expectBeat(d, map.boss, prefix + 'death');
  }
  assert(rescued.size === 7 && rescued.size === Object.keys(CAPTORS).length, 'incomplete rescue map coverage');

  let defaults = 0;
  for (const operator of OPERATORS) for (const boss of DIALOGUE_BOSSES) {
    for (const unlocked of [false, true]) {
      if (unlocked && CAPTORS[operator] === boss) continue;
      const d = new RaidDialogue();
      d.rememberRescue(operator, unlocked ? OPERATORS : ['duck']);
      d.bossIntro(operator, boss, 99);
      d.update(.5, true, false);
      expectBeat(d, operator, 'op.' + operator + '.boss.0');
      d.update(2.2, true, false);
      expectBeat(d, boss, 'boss.' + boss + '.intro');
      d.bossEvent(boss, 99, 'phase');
      d.update(2.2, true, false);
      expectBeat(d, boss, 'boss.' + boss + '.phase');
      defaults++;
    }
  }

  // The queen remembers the scout across maps; the king in that same room does not.
  deploy('mausoleum', 'scout', OPERATORS);
  game.gauntletStage = game.map.gauntlet.findIndex(s => s.bosses.includes('broodQueen'));
  game.spawnGauntletStage();
  const queen = findBoss('broodQueen'), king = findBoss('duckKing');
  const d = game.dialogue;
  game.engageBoss(queen);
  game.engageBoss(king);
  d.update(.5, true, true);
  expectBeat(d, 'broodQueen', 'reunion.broodQueen.intro');
  d.update(2.2, true, true);
  expectBeat(d, 'scout', 'reunion.broodQueen.reply');
  d.update(2.2, true, true);
  expectBeat(d, 'scout', 'op.scout.boss.0');
  d.update(2.2, true, false);
  expectBeat(d, 'duckKing', 'boss.duckKing.intro');
  d.bossEvent('duckKing', king.id, 'death');
  d.update(2.2, true, false);
  expectBeat(d, 'duckKing', 'boss.duckKing.death');
  deploy('island', 'chick', OPERATORS, true);
  assert(!game.rescueBuddy && !game.dialogue.reunion, 'tutorial inherited a reunion');
  return { rescued: rescued.size, bilingualLines: rescued.size * 4, defaults, palaceReunion: true };
});

check('hauntRescue', () => {
  const key = 'story.haunt.exit';
  pair('story.haunt.ticketJoke');
  const [zh,en] = pair(key);
  assert(zh === '快被吓死了！' && en === 'That nearly scared the stuffing out of me!', 'haunt line changed');
  let dx = 0, dy = 0, tap = false;
  const control = {
    touchMode: false, mouseX: -999, held: new Set(), layout: touchLayout(1, 1),
    consume(action) { if (action !== 'interact' || !tap) return false; tap = false; return true; },
    moveVec(out) { out.x = dx; out.y = dy; }, firing: () => false, aimActive: () => false,
  };
  const g = new Game({play(){},beep(){}}, control);
  const paths = {};
  for (const side of ['south','east']) {
    g.startRaid('knife', false, 'playland', 'duck');
    g.enemies.length = 0; // isolate the route, not the map, nav mesh or follower
    const a = g.rescueBuddy, p = g.player;
    const room = g.map.floors.find(f => f.name === '缝影鬼屋');
    assert(a?.characterId === 'hamster' && !a.rescued && a.x > room.x && a.x < room.x + room.w &&
      a.y > room.y && a.y < room.y + room.h, 'Chestnut must start locked in the room');
    p.x = 2700; p.y = 690;
    let first, speaking = false, count = 0;
    function step() {
      const x = a.x, y = a.y;
      g.update(1/60);
      assert(Math.hypot(a.x - x, a.y - y) < 9, 'follower teleported on ' + side);
      const line = g.dialogue.line;
      if (line?.key === key) {
        assert(a.rescued && line.speaker === 'hamster', 'wrong speaker or not rescued');
        assert(side === 'east' ? a.x >= 2900 : a.y >= 565, 'haunt line inside or wrong exit');
        if (!speaking) { count++; first ??= [a.x, a.y].map(Math.round); }
      }
      speaking = line?.key === key;
    }
    function walk(x,y) {
      for (let frame = 0; frame < 180; ++frame) {
        const dist = Math.hypot(x-p.x,y-p.y);
        if (dist < 5) break;
        dx = (x-p.x)/dist; dy = (y-p.y)/dist;
        step();
      }
      dx = dy = 0;
      assert(Math.hypot(x-p.x,y-p.y) < 6, 'player blocked on ' + side + ' at ' + [p.x,p.y]);
    }
    const wait = frames => { for (let i=0;i<frames;i++) step(); };
    walk(2700,440); wait(12);
    assert(g.nearRescue, 'no interact prompt');
    tap = true; wait(35); tap = true; wait(10);
    assert(!a.rescued && a.progress === 0 && !count, 'cancel freed captive');
    tap = true; wait(106);
    assert(!a.rescued && !count, 'unlocked too early');
    wait(8);
    assert(a.rescued && !count, 'not freed or premature speech');
    if (side === 'east') { walk(2700,398); walk(2810,398); walk(2810,440); walk(2975,440); }
    else walk(2700,745);
    wait(180);
    assert(count === 1, 'missing dialogue after ' + side + ' crossing, buddy at ' + [a.x,a.y]);
    if (side === 'south') { walk(2700,410); wait(48); walk(2700,745); wait(108); }
    assert(count === 1, 'second exit repeated the line');
    paths[side] = first;
    g.finish(side === 'south' ? 'dead' : 'extract');
    assert(g.buildResult().rescuedCharacter === (side === 'south' ? undefined : 'hamster'), 'rescue settlement');
  }
  g.startRaid('knife', false, 'playland', 'duck', undefined, undefined, [], ['duck','hamster']);
  assert(!g.rescueBuddy && !g.hauntShelter && !g.dialogue.line, 'unlocked companion duplicated');
  g.startRaid('knife', false, 'island', 'duck');
  assert(g.rescueBuddy?.characterId === 'chick' && !g.hauntShelter, 'cross-map rescue leaked');
  return paths;
});

check('parkTicketDialogue', () => {
  for (const step of ['locked','found','claimed']) {
    const d = new RaidDialogue(), key = 'story.park.ticket.' + step;
    pair(key);
    d.parkTicket('duck',step);
    d.update(.25,false,false);
    assert(d.line?.key === key && d.line.speaker === 'duck','wrong ticket bark');
    d.update(10,false,false);
    d.parkTicket('duck',step);
    d.update(.25,false,false);
    assert(!d.line,'repeated ticket bark');
  }
  return { stages:3, oncePerRaid:true };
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
    const expected = [...new Set(enc.phaseCycles?.flat() ?? [enc.skill])];
    assert(labels.length === expected.length && expected.every(skill => labels.includes(skill)), id + ' lost its skill labels');
    skillLabels += labels.length;
  }
  assert(warnings === DIALOGUE_BOSSES.length && phaseWarnings === warnings && skillLabels >= warnings,
    'expected named skills and two warnings per boss');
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
  const L = touchLayout(W, H), span = W - 24;
  const narrow = span < 586 || H > W;
  const pw = Math.min(192*u, span * (narrow ? .45 : .25)), ph = 62*u;
  const aspect = opts.mapAspect ?? .8;
  const mmW = Math.min(touch ? L.mm : Math.round(166*u), span*.30, Math.round(H*.26/aspect));
  const mmH = mmW * aspect, mx = W - 12 - mmW, my = 12;
  const topY = narrow ? my + mmH + 9 + 26*u : 10;
  const bLeft = narrow ? 12 : 24 + pw;
  const bRight = narrow ? W - 12 : (touch ? L.pause.x - L.pause.r : mx - 4) - 12;
  const lane = bRight - bLeft, bosses = opts.bosses ?? 0;
  const cols = Math.min(Math.max(1, bosses), Math.max(1, Math.floor(lane/(218*u))));
  const width = Math.min(412*u, (lane - (cols-1)*8*u)/cols);
  const bw = cols*width + (cols-1)*8*u, bh = Math.ceil(bosses / cols)*51*u;
  const laneTop = topY + bh;
  const reward = opts.killBanner || opts.combat;
  const stack = reward && opts.banner && lane < 402*u;
  const msgTop = narrow ? laneTop + (stack ? 96 : reward || opts.banner ? 50 : 0)*u : 10 + ph + 7*u;
  const shown = Math.min((touch && H < 490 || narrow) ? 1 : 2, (opts.msgs ?? 0) + Number(!!opts.zone && !narrow));
  const bounds = dialogueHudBounds(W, u, msgTop + shown*24*u + 2, narrow);
  const free = touch ? 2*(L.interact.x - L.interact.r) - W - 16 : span;
  const raised = touch && free < 310*u;
  const bottom = H - (raised ? 10 + L.stickR*4.15 : 12);
  const available = raised ? span : free;
  const ammo = Math.min(176*u, available * .50), vital = Math.min(174*u, available - ammo - 8*u);
  return {
    label, W, H, u, narrow, bounds,
    info: { x: 12, y: 10, w: pw, h: ph },
    minimap: { x: mx - 4, y: my - 4, w: mmW + 8, h: mmH + 8 },
    bossBars: { x: (bLeft + bRight - bw) / 2, y: topY, w: bw, h: bh },
    squad: { x: 12, y: bounds.y + bounds.height + 6, w: 146*u, h: 32*u },
    bars: touch ? { x: W/2 - 4*u - vital, y: bottom - 51*u, w: vital, h: 51*u }
      : { x: 12, y: bottom - 79*u, w: 277*u, h: 79*u },
    weapon: touch ? { x: W/2 + 4*u, y: bottom - 51*u, w: ammo, h: 51*u }
      : { x: W - 12 - 247*u, y: bottom - 79*u, w: 247*u, h: 79*u },
    // The player sits at the screen centre; keep the sprite clear of the bubble.
    player: { x: W / 2 - 36 * u, y: H / 2 - 36 * u, w: 72 * u, h: 72 * u },
    maxText: bounds.width - Math.min(44, bounds.height - 14) - 23,
  };
};

const overlap = (a, b) => a.x < b.x + (b.w ?? b.width) && a.x + (a.w ?? a.width) > b.x &&
  a.y < b.y + (b.h ?? b.height) && a.y + (a.h ?? a.height) > b.y;

check('hudPlacement', () => {
  const rows = [];
  const scenarios = [
    { ...WIDE, opts: {} },
    { W: 844, H: 390, touch: true, label: 'phone 844x390', opts: { bosses: 2, msgs: 2, killBanner: true } },
    { W: 1280, H: 720, touch: false, label: 'desktop 1280x720', opts: { bosses: 2, msgs: 2, banner: true } },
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
    // At 844px the 27% phone rail leaves 148.9px; verify the full zh/en text
    // below rather than rounding the rail up into the reserved centre lane.
    assert(L.maxText >= (view.touch && !L.narrow ? 12 * 12 : 150), tag + ': only ' + L.maxText.toFixed(1) + 'px of text width');
    assert(b.y + b.height <= L.H * 0.75, tag + ': dialogue box reaches ' + ((b.y + b.height) / L.H * 100).toFixed(0) + '% of the screen height');
    rows.push({ view: tag, u: +L.u.toFixed(3), narrow: L.narrow, x: +b.x.toFixed(1), y: +b.y.toFixed(1),
      w: +b.width.toFixed(1), h: +b.height.toFixed(1), bottomPct: +((b.y + b.height) / L.H * 100).toFixed(1),
      textWidth: +L.maxText.toFixed(1) });
  }
  return rows;
});

check('hudTextFit', () => {
  const rows = [];
  for (const view of [WIDE, TALL, { W: 844, H: 390, touch: true, label: 'phone 844x390' }]) {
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

