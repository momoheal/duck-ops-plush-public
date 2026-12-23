import { QUAKE_STEPS } from './data';
import { CAT_VERBS } from './cookie-cat-fight';
import type { Enemy } from './game';
import type { RaidMapId } from './map';

type Beat = 'wind' | 'soon' | 'active' | 'counter';
interface Cue { beat: Beat; label: string; short: string; fill: number; split: number }

// Read the game clock, not wall time. Cast selection alone does not mean a move
// has started: prepareBossSkill can assign castSkill during cooldown.
export function bossReadCue(map: RaidMapId, e: Enemy, en: boolean, driving = false): Cue | undefined {
  const goose = map === 'island' && e.type === 'goose';
  if ((!goose && !(map === 'bedroom' && e.type === 'cookieCat')) || e.dead || e.hp <= 0) return;
  const name = goose ? (en ? 'Goose Boss' : '鹅老大') : (en ? 'Chonk' : '胖团');
  const cue = (beat: Beat, short: string, fill: number, split = 0): Cue =>
    ({beat, label: name + '  ·  ' + short, short, fill: Math.min(1, Math.max(0, fill)), split});
  // Only real damage-vulnerable stun counts. A completed pounce, a normal
  // cooldown, or even a successful earthquake do not open a counter window.
  if (e.special === 'stun' && e.specialT > 0) {
    const time = (Math.ceil(e.specialT * 10) / 10).toFixed(1) + 's';
    return cue('counter', (en ? 'Stunned! Counter ' : '硬直！反击 ') + time, e.specialT / (goose ? .7 : 1.5));
  }
  if (e.stunT > 0) return;
  const wind = (remaining: number, duration: number, move: string, hint: string) => {
    if (!(duration > 0 && remaining > 0)) return;
    const last = Math.min(.35, duration * .56);
    const soon = remaining <= last;
    return cue(soon ? 'soon' : 'wind',
      move + (en ? (soon ? ' NOW! ' : ' · ') : (soon ? '  立即' : '  准备')) + hint,
      1 - remaining / duration, 1 - last / duration);
  };
  if(!goose) {
    const s=e.catFight;
    if(!s) return;
    const move=CAT_VERBS[s.move][en?1:0], left=Math.max(0,s.duration-s.elapsed);
    if(s.step==='counter') return cue('counter', (en?'Eating! Counter ':'胖团偷吃！反击 ') + left.toFixed(1)+'s',left/s.duration);
    if(s.step==='lure') return wind(left,s.duration,move, driving ? (en ? 'Exit car, step on plate' : '下车踩亮盘') : (en ? 'Touch glowing plate' : '走进亮饼盘'));
    if(s.step==='approach') return cue('active',en?'He smelled it!':'胖团闻到香味了！',1);
    if(s.move==='volley') return s.step==='act'?cue('active',en?'Cookie Volley · Slip through':'饼干齐射！钻空隙',left/s.duration):undefined;
    if(s.move==='pounce'||s.move==='swipe'){
      if(s.step==='wind') return wind(left,s.duration,move,s.move==='pounce'?(en?'Sidestep':'横移'):(en?'Roll':'翻滚'));
      if(s.step==='act') return cue('active',move,1);
      return;
    }
    if(s.step==='wind') return wind(left,s.duration,move,s.move==='box'?(en?'Move behind tail':'认尾巴，绕到盒后'):(en?'Leave lane':'离开礼物滑道'));
    if(s.step==='act') return cue('active',s.move==='box'?(en?'Claw swipe':'出盒挥爪'):(en?'Gift sliding':'礼物正在滑动'),1);
    return;
  }
  if (goose && e.link?.id === 'goose') {
    return wind(e.link.duration - e.link.age, e.link.duration,
      en ? 'Echo' : '脚印回响', en ? 'Avoid prints' : '避开脚印');
  }
  const phase = e.def.encounter?.phases[e.skillPhase];
  if (!phase || e.specialT <= 0) return;
  if (goose) {
    if (e.special !== 'honkWind' || e.castSkill !== 'quake') return;
    const echo = e.echo ?? 0;
    // updateSpecial restarts each successive beat at .45, not phase.windup.
    return wind(e.specialT, echo ? .45 : phase.windup,
      (en ? 'Quake ' : '震地 ') + (echo + 1) + '/' + QUAKE_STEPS.length, en ? 'Dodge' : '闪避');
  }

}

// Reuse the boss card's title and lower hem. A single chevron becomes
// a double chevron on release, then a star on a real stun. No flashing.
export function paintBossRead(ctx: CanvasRenderingContext2D, cue: Cue, x: number, y: number,
  w: number, titleW: number, u: number, font: string) {
  const {beat, split, fill} = cue;
  const ink = beat === 'counter' ? '#99f6df' : beat === 'wind' ? '#ffe199' : '#ffaf91';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  const width = w / u, room = titleW / u - 21;
  ctx.strokeStyle = ctx.fillStyle = ink;
  ctx.lineWidth = 2.35;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath();
  if (beat === 'counter') {
    ctx.moveTo(8, 6); ctx.lineTo(10, 12); ctx.lineTo(16, 14); ctx.lineTo(10, 16);
    ctx.lineTo(8, 22); ctx.lineTo(6, 16); ctx.lineTo(0, 14); ctx.lineTo(6, 12);
    ctx.closePath(); ctx.fill();
  } else {
    const first = beat === 'wind' ? 4 : 1;
    for (let dx = first; dx <= 8; dx += 7) {
      ctx.moveTo(dx, 9); ctx.lineTo(dx + 5, 14); ctx.lineTo(dx, 19);
    }
    ctx.stroke();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '800 ' + (room < 215 ? 13 : 15) + 'px ' + font;
  if (room > 0) ctx.fillText(ctx.measureText(cue.label).width <= room ? cue.label : cue.short, 20, 14, room);
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.fillRect(0, 37, width, 4);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 37, width * fill, 4);
  if (split) {
    ctx.fillStyle = '#352830';
    ctx.fillRect(width * split - 2, 36, 4, 6);
    ctx.fillStyle = '#fff1d7';
    ctx.fillRect(width * split - 1, 36, 2, 6);
  }
  ctx.restore();
}

