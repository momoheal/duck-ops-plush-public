export type TrailScreenPoint = {x:number;y:number};
export type TrailScreenRect = {left:number;top:number;right:number;bottom:number};

/** The plaque stays on the fork. Only its label can avoid the foreground duck. */
export function trailPlaquePlacement(
  anchor:TrailScreenPoint, actor:TrailScreenRect, safe:TrailScreenRect, w:number, h:number,
):TrailScreenPoint | undefined {
  const x=Math.round(anchor.x), y=Math.round(anchor.y), hw=w/2, hh=h/2;
  const fits=(u:number,v:number)=>u-hw>=safe.left && u+hw<=safe.right && v-hh>=safe.top && v+hh<=safe.bottom;
  // As before, never move an offscreen fork onto the HUD.
  if(!fits(x,y)) return;
  const verticalNear=y+hh>actor.top && y-hh<actor.bottom;
  const overlap=(u:number,v:number)=>u+hw>actor.left && u-hw<actor.right &&
    v+hh>actor.top && v-hh<actor.bottom;
  if(!verticalNear) return {x,y};
  const nearestX=Math.max(actor.left-x-hw,x-hw-actor.right);
  if(nearestX>20) return {x,y};
  const awayY=Math.floor(actor.top-3-hh), lift=y-awayY;
  if(lift>0 && lift<=112 && fits(x,awayY)){
    // Begin lifting just before overlap. The lift decays smoothly after the
    // player passes, without choosing a different side at the centre line.
    const edge=Math.max(0,Math.min(1,1-nearestX/20));
    const v=Math.round(y-lift*edge*edge*(3-2*edge));
    if(!overlap(x,v)) return {x,y:v};
  }
  if(!overlap(x,y)) return {x,y};
  // Short landscape can lack vertical room. Pick the side from the
  // fork's available screen width, not from which side of the actor the
  // fork happens to be on in this frame. Suppress an excessive displacement
  // instead of flipping the badge over the player.
  const roomOnRight=safe.right-x-hw;
  const roomOnLeft=x-hw-safe.left;
  const preferRight=roomOnRight>=Math.min(roomOnLeft,100);
  const shift=preferRight ? Math.ceil(actor.right+6+hw) : Math.floor(actor.left-6-hw);
  if(Math.abs(shift-x)<=113 && fits(shift,y) && !overlap(shift,y))return {x:shift,y};
}

/** Terminate the leader short of the actor if the real fork is behind them. */
export function trailLeaderEnd(
  start:TrailScreenPoint,end:TrailScreenPoint,actor:TrailScreenRect,
):TrailScreenPoint | undefined {
  const dx=end.x-start.x,dy=end.y-start.y;
  let enter=0,leave=1;
  for(const [origin,delta,min,max] of [
    [start.x,dx,actor.left,actor.right],[start.y,dy,actor.top,actor.bottom],
  ]){
    if(Math.abs(delta)<1e-5){if(origin<min||origin>max)return end;continue;}
    const a=(min-origin)/delta,b=(max-origin)/delta;
    enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));
    if(enter>leave)return end;
  }
  const t=enter-3/Math.max(1,Math.hypot(dx,dy));
  if(t>.035)return {x:start.x+dx*t,y:start.y+dy*t};
}
