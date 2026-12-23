// Presentation-only: the game already owns score, streak timing and armour rules.
// Time uses realT, so hit stop/slow motion cannot leave a marker hanging.
export type ImpactKind = 'hit' | 'crit' | 'armor' | 'kill';
export interface HudImpact { x: number; y: number; visible: boolean; kind: ImpactKind; at: number }
export interface HudReward {
  at: number; points: number; title: string; detail: string;
  rank: 'normal' | 'combo' | 'source' | 'boss' | 'vehicle';
}

export function appendReward(previous: HudReward | undefined, next: HudReward): HudReward {
  if (!previous || next.at - previous.at > .95) return next;
  // One running subtotal for a burst. A late source bonus must not replace a boss trophy.
  const keep = previous.rank === 'boss' || (previous.rank === 'source' && next.rank === 'normal');
  return { ...(keep ? previous : next), at: next.at, points: previous.points + next.points };
}

const media = typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-reduced-motion: reduce)');
export const quietMotion = () => media?.matches ?? false;

export function paintImpact(ctx: CanvasRenderingContext2D, impact: HudImpact, age: number, x: number, y: number, scale: number) {
  const kill = impact.kind === 'kill', crit = impact.kind === 'crit', armor = impact.kind === 'armor';
  const life = kill ? .36 : crit ? .31 : .255;
  if (age < 0 || age >= life) return;
  const accent = kill ? '#ff8766' : crit ? '#ffda48' : armor ? '#7be8ff' : '#fffdf0';
  const quiet = quietMotion();
  // The arms compress against the target, then recover. A tiny seam pulse
  // sits outside them; no whole-screen kick or additional hit-stop.
  const contact = quiet ? 0 : Math.min(1, Math.max(0, age / .038));
  const recovery = quiet ? 0 : Math.max(0, 1 - (age - .038) / .095);
  const snap = quiet ? 0 : contact * recovery * (2 - recovery);
  const gap = 9 - snap * 2.5, outer = gap + (crit || kill ? 11 : 7);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = Math.min(1, (life - age) / .115);
  // Leave a transparent centre. Different silhouettes remain legible without colour.
  ctx.beginPath();
  for (let i = 0; i < 4; ++i) {
    if (armor) {
      ctx.moveTo(gap - 3, outer - 2); ctx.lineTo(outer - 2, outer - 2); ctx.lineTo(outer - 2, gap - 3);
    } else {
      ctx.moveTo(gap, gap); ctx.lineTo(outer, outer);
      if (kill) { ctx.moveTo(outer - 6, outer); ctx.lineTo(outer, outer); ctx.lineTo(outer, outer - 6); }
      if (crit) { ctx.moveTo(0, 15); ctx.lineTo(0, 20); }
    }
    ctx.rotate(Math.PI / 2);
  }
  ctx.strokeStyle = '#392433'; ctx.lineWidth = kill || crit ? 6 : 5; ctx.stroke();
  ctx.strokeStyle = accent; ctx.lineWidth = kill || crit ? 3 : 2.5; ctx.stroke();
  if (impact.kind==='hit') {
    // Cross-ties stay on the four arms. No extra flash over the target.
    const mid=(gap+outer)/2;
    ctx.beginPath();
    for(let i=0;i<4;i++){
      ctx.moveTo(mid-2.4,mid+2.4);ctx.lineTo(mid+2.4,mid-2.4);
      ctx.rotate(Math.PI/2);
    }
    ctx.strokeStyle='#392433';ctx.lineWidth=3.7;ctx.stroke();
    ctx.strokeStyle='#ffe4a5';ctx.lineWidth=1.8;ctx.stroke();
  }
  if (!quiet && age < .16) {
    const bloom = Math.min(1, age / .16);
    const edge = 22 + bloom * (kill ? 9 : 5);
    ctx.globalAlpha *= (1 - bloom) * .88;
    ctx.beginPath();
    for (let i = 0; i < 4; ++i) {
      // Two short, rounded, thread-like dashes per quadrant.
      const a = armor ? 0 : 3;
      ctx.moveTo(edge, a); ctx.lineTo(edge + (kill || crit ? 4 : 2.6), a + 1);
      ctx.moveTo(edge - 2, a - 4); ctx.lineTo(edge, a - 4.8);
      ctx.rotate(Math.PI / 2);
    }
    ctx.strokeStyle = '#392433'; ctx.lineWidth = 4.1; ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 1.9; ctx.stroke();
  }
  ctx.restore();
}

export function paintReward(ctx: CanvasRenderingContext2D, r: HudReward, age: number,
    x: number, y: number, width: number, scale: number, font: string, num: string) {
  const boss = r.rank === 'boss', combo = r.rank === 'combo';
  const life = boss ? 2.2 : r.rank === 'normal' ? 1.28 : 1.75;
  if (age < 0 || age > life) return;
  const accent = r.rank === 'source' || r.rank === 'vehicle' ? '#8af3ef' : combo ? '#ffb575' : '#ffdf72';
  const pop = quietMotion() ? 0 : Math.sin(Math.PI * Math.min(1, age / .23));
  const h = width / scale / 2, tall = Boolean(r.detail), dy = tall ? 20 : 17;
  ctx.save();
  ctx.translate(x, y + 20 * scale);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.min(1, (life - age) / .29);
  // Fishtail ribbons and a sewn, inset seam behind the enamel star.
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1); ctx.beginPath();
    ctx.moveTo(h - 22, -9); ctx.lineTo(h, -12); ctx.lineTo(h - 7, 1);
    ctx.lineTo(h, 14); ctx.lineTo(h - 22, 12); ctx.closePath();
    ctx.fillStyle = boss ? '#b85262' : '#b5613a'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = accent; ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = boss ? '#642e45' : '#432739';
  ctx.strokeStyle = accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-h + 13, -dy, h * 2 - 26, dy * 2, 14); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,230,190,.52)';
  ctx.beginPath(); ctx.roundRect(-h + 17, -dy + 4, h * 2 - 34, dy * 2 - 8, 11); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(-h + 24, 0); ctx.scale(1 + pop * .21, 1 + pop * .21);
  ctx.rotate(pop * .25 - .17); ctx.beginPath();
  for (let i = 0; i < 10; ++i) {
    const theta = i * Math.PI / 5, radius = i % 2 ? 8 : 15;
    ctx.lineTo(radius * Math.sin(theta), -radius * Math.cos(theta));
  }
  ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#703f32'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#fff6cf'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = accent; ctx.fill(); ctx.restore();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const titleWidth = (h * 2 - 68) * .53;
  ctx.fillStyle = '#fff7df'; ctx.font = '900 ' + (tall ? 15 : 16) + 'px ' + font;
  ctx.fillText(r.title, -h + 46, tall ? -6 : 1, titleWidth);
  if (tall) {
    ctx.font = '700 10px ' + font; ctx.fillStyle = '#f5dcb7';
    ctx.fillText(r.detail, -h + 46, 8, titleWidth);
  }
  ctx.textAlign = 'right'; ctx.fillStyle = accent;
  ctx.font = '900 ' + (22 + pop * 4) + 'px ' + num;
  ctx.fillText('+' + r.points.toLocaleString('en-US'), h - 26, 1, (h * 2 - 68) * .45);
  ctx.restore();
}
