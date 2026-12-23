import { WORLD_ACTION, WORLD_REACTION_DURATION, type WorldInteractions } from './world-interactions';
import { quietMotion } from './plush-combat-hud';

type Reaction = NonNullable<WorldInteractions['reaction']>;
const TAU = 2*Math.PI;

export function worldInteractionHeight(point: { z?: number }) { return point.z ?? 38; }

/** Local overlay drawn only on a successful, player-initiated interaction. */
export function paintWorldReaction(ctx: CanvasRenderingContext2D, reaction: Reaction, at: number, x: number, y: number) {
  const { point } = reaction, cfg = WORLD_ACTION[point.kind];
  const fraction = (at-reaction.at)/WORLD_REACTION_DURATION;
  if (fraction < 0 || fraction > 1) return;
  const f = quietMotion() ? .42 : fraction;
  ctx.save();
  ctx.globalAlpha = Math.min(1,(1-fraction)*3);
  ctx.fillStyle = cfg.color;
  ctx.strokeStyle = cfg.color;
  ctx.lineWidth = 2.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (point.kind === 'water' || point.kind === 'signal' || point.kind === 'ring') {
    if (point.kind==='signal') {
      const on = f<.11 || (f>=.17&&f<.29) || (f>=.36&&f<.71);
      ctx.beginPath();ctx.arc(x,y+2,on?6:3,0,TAU);ctx.fill();
    }
    for (let i=0;i<3;i++) {
      const r=7+i*7+12*f;
      ctx.beginPath();
      if (point.kind==='water') ctx.ellipse(x,y+2,r,r*.32,0,0,TAU);
      else if (point.kind==='signal') ctx.arc(x,y+3,r,-.20,.48);
      else ctx.arc(x,y+1,r,-2.52,-.62);
      ctx.stroke();
    }
  } else if (point.kind==='warm') {
    for (let i=-1;i<=1;i++) {
      const dx=i*12, yy=y-14*f-(i+1)*2;
      ctx.beginPath(); ctx.moveTo(x+dx,yy);
      ctx.bezierCurveTo(x+dx+13,yy-13,x+dx-12,yy-15,x+dx,yy-28);
      ctx.stroke();
    }
  } else if (point.kind==='rustle') {
    for (let i=-1;i<=1;i++) {
      const dx=i*(10+14*f);
      ctx.beginPath();
      ctx.ellipse(x+dx,y-12*f+i*5,9,4,(i+f)*.71,0,TAU);
      ctx.fill();
      ctx.strokeStyle=cfg.ink;
      ctx.stroke();
    }
  } else if (point.kind === 'radio') {
    ctx.beginPath();ctx.moveTo(x-19,y);
    for (let i=-3;i<=3;i++) ctx.lineTo(x+4*i,y+Math.sin((i*1.6+f*8))*7*(1-Math.abs(i)*.17));
    ctx.lineTo(x+19,y);ctx.stroke();
  } else if (point.kind==='listen') {
    for(let i=0;i<3;i++) {
      ctx.globalAlpha=Math.max(0,(1-i*.23)*(1-fraction));
      ctx.beginPath();ctx.ellipse(x+i*3,y-6-i*6,6+i*4,3+i*2,0,-2.5,-.6);ctx.stroke();
    }
  } else if (point.kind === 'play') {
    for (let i=-1;i<=1;i++) {
      const px=x+i*(12+13*f), py=y-7-19*f+i*6;
      ctx.beginPath();ctx.ellipse(px,py,4.5,3,-.28,0,TAU);ctx.fill();
      ctx.beginPath();ctx.moveTo(px+4,py);ctx.lineTo(px+4,py-13);ctx.lineTo(px+9,py-10);ctx.stroke();
    }
  } else {
    const yy=y-13*f;
    ctx.beginPath();
    if (point.kind==='crank') {
      ctx.arc(x,yy,11,0,TAU);ctx.stroke();
      const a=f*TAU;
      ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+Math.cos(a)*10,yy+Math.sin(a)*10);ctx.stroke();
      ctx.beginPath();ctx.arc(x+Math.cos(a)*10,yy+Math.sin(a)*10,4,0,TAU);ctx.fill();
    } else if (point.kind==='stamp') {
      ctx.fillStyle=cfg.ink;
      ctx.roundRect(x-12,yy-8,24,18,4);ctx.fill();ctx.stroke();
      ctx.setLineDash([2,2]);ctx.beginPath();ctx.roundRect(x-8,yy-4,16,10,2);ctx.stroke();
    } else {
      ctx.arc(x-3,yy-3,9,0,TAU);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+3,yy+4);ctx.lineTo(x+12,yy+13);ctx.stroke();
    }
  }
  ctx.restore();
}
