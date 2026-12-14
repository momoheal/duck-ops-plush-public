import type { Game } from './game';
import { SUPPORT } from './squad';

// A short traveling stitch converges on the leader's hit. Cover stitches instead
// return to the leader and open a crescent. Both renderers project the same art.
export function drawSquadLinks(ctx: CanvasRenderingContext2D, g: Game, project: (x: number, y: number) => { x: number; y: number }) {
  if (!g.squad || g.player.dead || g.activeVehicle || g.ended) return;
  ctx.save();
  for (const m of g.squad.members) {
    if (m.hp <= 0) continue;
    const a = project(m.x, m.y);
    const cover = m.flash > 0;
    const life = cover ? m.flash : (m.linkedUntil - g.t) / .24;
    if (life > 0) {
      const b = cover ? project(g.player.x, g.player.y) : project(m.linkX, m.linkY);
      ctx.save();
      ctx.globalAlpha = Math.min(.85, life * 2);
      ctx.strokeStyle = m.tint;
      ctx.lineWidth = cover ? 3 : 2;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = life * 20;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      const s = 1 - life * life;
      ctx.beginPath(); ctx.arc(a.x + (b.x-a.x)*s, a.y + (b.y-a.y)*s, 3.5, 0, Math.PI*2);
      ctx.fillStyle = '#fff8c7'; ctx.fill();
      const angle = Math.atan2(a.y-b.y,a.x-b.x);
      ctx.beginPath(); ctx.arc(b.x, b.y, (cover ? 26 : 10) + s*8, angle-1.23, angle+1.23); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#283336';
    ctx.fillRect(a.x-14,a.y-29,28,5);
    ctx.fillStyle = cover ? '#ffd899' : m.tint;
    ctx.fillRect(a.x-13,a.y-28,26*m.hp/SUPPORT[m.id].hp,3);
  }
  ctx.restore();
}
