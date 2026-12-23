/** Project actual cast geometry into the two renderers' shared HUD canvas.
 * No path buffers, render targets, status timers or per-frame world objects. */
import type { Enemy, Game } from './game';
import { F_MOVE } from './map';
import { WAVE_HALF_WIDTH } from './boss-tempo';

type Pt={x:number;y:number};
type Project=(x:number,y:number,height?:number)=>Pt;
type Ctx=CanvasRenderingContext2D;
const TAU=Math.PI*2;
const sat=(x:number)=>Math.max(0,Math.min(1,x));
const soot='#402939';
const silk='#fff5cf';

/** Work on the projected floor, not in screen-aligned rectangles. The tilt
 * matters for a diagonal volley and for the 44-unit interruptible silk. */
function floor(ctx:Ctx, project:Project, p:Pt) {
  const o=project(p.x,p.y), x=project(p.x+1,p.y), y=project(p.x,p.y+1);
  ctx.save();
  ctx.transform(x.x-o.x,x.y-o.y,y.x-o.x,y.y-o.y,o.x,o.y);
  ctx.lineJoin='round'; ctx.lineCap='round'; ctx.setLineDash([]);
}

function stroke(ctx:Ctx, color:string, width:number, opacity=1) {
  const prev=ctx.globalAlpha;ctx.globalAlpha*=opacity;
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.globalAlpha=prev;
}
function disk(ctx:Ctx, x:number, y:number, r:number, ink:string) {
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=ink;ctx.fill();
}
function pill(ctx:Ctx, start:number, end:number, r:number) {
  ctx.beginPath();
  ctx.arc(start,0,r,Math.PI/2,Math.PI*1.5);
  ctx.arc(end,0,r,-Math.PI/2,Math.PI/2);
  ctx.closePath();
}
function dart(ctx:Ctx,x:number,size:number,ink:string) {
  ctx.beginPath();ctx.moveTo(x-size,-size);ctx.lineTo(x,0);ctx.lineTo(x-size,size);
  stroke(ctx,soot,size*.46,.52);stroke(ctx,ink,size*.28);
}

/** A velvet strip with a darker raised binding, a light travelling edge and
 * sparse embroidered direction cues. No arrows on stationary fields. */
export function castLane(ctx:Ctx, project:Project, a:Pt,b:Pt,width:number,ink:string,t:number,
                         style:'rush'|'seam'|'crack'|'harvest'='rush') {
  const len=Math.hypot(b.x-a.x,b.y-a.y);
  if(len<1||width<1)return;
  floor(ctx,project,a);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  const r=width/2,narrow=width<31;
  const wash=ctx.createLinearGradient(0,-r,0,r);
  wash.addColorStop(0,ink+'9b');wash.addColorStop(.22,ink+'57');
  wash.addColorStop(.5,ink+'20');wash.addColorStop(.78,ink+'57');wash.addColorStop(1,ink+'9b');
  pill(ctx,0,len,r);
  ctx.fillStyle=wash;ctx.fill();
  stroke(ctx,soot,narrow?3:4,.6);
  stroke(ctx,ink,narrow?1.6:2.5);
  ctx.save();ctx.clip();
  const end=sat(t)*(len+r*2)-r;
  ctx.fillStyle=ink+'2b';ctx.fillRect(-r,-r,end+r,width);
  const light=ctx.createLinearGradient(end-46,0,end,0);
  light.addColorStop(0,silk+'00');light.addColorStop(1,silk+'72');
  ctx.fillStyle=light;ctx.fillRect(end-46,-r,46,width);
  if(!narrow){
    pill(ctx,0,len,r-5);
    ctx.setLineDash([5,6]);stroke(ctx,silk,1.6,.9);ctx.setLineDash([]);
  }
  const n=Math.max(1,Math.min(8,Math.floor(len/134)));
  if(style==='crack'){
    // Broken seam, with a small knot at each pulled stitch, not a line of fire.
    ctx.beginPath();ctx.moveTo(0,0);
    for(let i=1;i<=n*4;i++)ctx.lineTo(len*i/(n*4),i%2===0?0:((i%4===1)?-1:1)*r*.32);
    stroke(ctx,soot,4,.58);stroke(ctx,silk,1.8,.91);
  } else {
    for(let i=0;i<n;i++){
      const x=(i+.4+.24*t)*len/n;
      if(style==='rush'){
        const size=Math.min(12,r*.58,len*.15);
        dart(ctx,x+size*.5,size,silk);
        if(!narrow)dart(ctx,x-size*.45,size,silk);
      }else if(style==='harvest'){
        // A short wheat ear on each strip.
        ctx.beginPath();ctx.moveTo(x-15,0);ctx.lineTo(x+16,0);
        for(let k=-1;k<2;k++)for(const d of [-1,1]){
          ctx.moveTo(x+k*8-4,d*8);ctx.lineTo(x+k*8+3,0);
        }
        stroke(ctx,soot,4,.74);stroke(ctx,silk,2.2);
      }else{
        // Cross stitches tell a delayed seam from a fresh trajectory.
        ctx.beginPath();ctx.moveTo(x-6,-6);ctx.lineTo(x+6,6);ctx.moveTo(x-6,6);ctx.lineTo(x+6,-6);
        stroke(ctx,soot,5,.52);stroke(ctx,silk,2.7);
      }
    }
  }
  ctx.restore();ctx.restore();
}

/** Stitch stays on the outer boundary. Progress winds clockwise on its inside,
 * so a player never has to guess which of two growing rings is authoritative. */
export function castPatch(ctx:Ctx,project:Project,p:Pt,r:number,ink:string,t:number) {
  floor(ctx,project,p);
  const wash=ctx.createRadialGradient(0,0,0,0,0,r);
  wash.addColorStop(0,ink+'0e');wash.addColorStop(.68,ink+'36');wash.addColorStop(1,ink+'72');
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=wash;ctx.fill();
  stroke(ctx,soot,5,.77);stroke(ctx,ink,2.8);
  ctx.beginPath();ctx.arc(0,0,r-5,0,TAU);
  ctx.setLineDash([5,6]);stroke(ctx,silk,1.8,.85);ctx.setLineDash([]);
  const end=TAU*sat(t)-Math.PI/2;
  ctx.beginPath();ctx.arc(0,0,r-5,-Math.PI/2,end);stroke(ctx,silk,3.4);
  const x=(r-5)*Math.cos(end),y=(r-5)*Math.sin(end);
  disk(ctx,x,y,4.9,soot);disk(ctx,x,y,3.7,silk);
  ctx.restore();return project(p.x,p.y);
}

function sprig(ctx:Ctx,x:number,y:number,d:number,side:number){
  ctx.save();ctx.translate(x,y);ctx.scale(d,d*side);
  ctx.beginPath();ctx.moveTo(-.25,0);ctx.bezierCurveTo(.07,-.82,.56,-.74,1,-.84);
  ctx.bezierCurveTo(.75,-.13,.4,.1,-.25,0);ctx.closePath();
  ctx.fillStyle='#c0f093';ctx.fill();stroke(ctx,'#375844',.14,.96);
  ctx.beginPath();ctx.moveTo(-.1,-.02);ctx.lineTo(.61,-.51);stroke(ctx,'#fff9cc',.11);
  ctx.restore();
}

/** The Queen's threads can be severed on foot. Keep them *mint*, not warning
 * red. Expose the true capsule of the interaction, trim the woven centre cord
 * to the actors' feet and finish each strand with a two-leaf, golden clasp. */
export function queenThread(ctx:Ctx,project:Project,queen:Enemy,unit:Enemy,age:number,t:number){
  const dx=unit.x-queen.x,dy=unit.y-queen.y,len=Math.hypot(dx,dy);
  if(len<1)return;
  // Tuck strings behind the silhouette when the receiver stands below its
  // emitter, or behind the Queen's crown when the strand runs north.
  const start=Math.min(len*.38,queen.r*(1.21+1.35*Math.max(0,-dy/len)));
  const stop=Math.max(len*.64,len-unit.r*(1.06+1.6*Math.max(0,dy/len)));
  floor(ctx,project,queen);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.globalAlpha*=Math.min(1,.55+age*5);
  const mint=ctx.createLinearGradient(0,-22,0,22);
  mint.addColorStop(0,'#4ad8aa0a');mint.addColorStop(.5,'#55efbb3d');mint.addColorStop(1,'#4ad8aa0a');
  ctx.save();ctx.beginPath();ctx.rect(start-2,-22,stop-start+4,44);ctx.clip();
  pill(ctx,0,len,22);ctx.fillStyle=mint;ctx.fill();ctx.restore();
  const amount=stop-start, k=Math.min(1,amount/68);
  if(amount>4){
    const bend=Math.sin(age*4.4+unit.id*1.7)*6*k;
    // One gentle curve in the middle stays inside the 22-unit half-width.
    ctx.beginPath();ctx.moveTo(start,0);
    ctx.bezierCurveTo(start+amount*.38,bend*2,start+amount*.66,-bend*2,stop,0);
    stroke(ctx,'#1c493e',8.5,.76);stroke(ctx,'#57c594',6.8);
    ctx.setLineDash([4,5]);ctx.lineDashOffset=-age*13;
    stroke(ctx,'#e5ffd1',3.4);ctx.setLineDash([]);ctx.lineDashOffset=0;
    const f=.5+.22*Math.sin(age*3+unit.id*.6);
    const x=start+amount*(3*(1-f)**2*f*.38+3*(1-f)*f**2*.66+f**3);
    const y=6*bend*f*(1-f)*(1-2*f);
    if(k>.45){
      sprig(ctx,x,y,k*12,-1);sprig(ctx,x,y,k*12,1);
      disk(ctx,x,y,5.8*k,'#584237');disk(ctx,x,y,4.2*k,'#f4b24f');disk(ctx,x-1.2*k,y-1.2*k,1.75*k,silk);
    }
  }
  // Leave the upper half of the character unobstructed; countdown unwinds
  // under its front foot instead of drawing a targeting reticle on its face.
  const rad=unit.r+6;
  ctx.beginPath();ctx.arc(len,0,rad,.14-Math.atan2(dy,dx),Math.PI-.14-Math.atan2(dy,dx));
  stroke(ctx,'#1c493e',5,.71);stroke(ctx,'#69dba8',3.2);
  ctx.beginPath();ctx.arc(len,0,rad,.14-Math.atan2(dy,dx),.14+(Math.PI-.28)*(1-t)-Math.atan2(dy,dx));
  stroke(ctx,t>.8?'#ffdd81':silk,3);
  ctx.restore();
}

function surf(ctx:Ctx,project:Project,e:Enemy,range:number,t:number){
  floor(ctx,project,e);ctx.rotate(Math.atan2(e.cdy,e.cdx));
  const tint=ctx.createRadialGradient(0,0,0,0,0,range);
  tint.addColorStop(0,'#18527208');tint.addColorStop(.7,'#209ec859');tint.addColorStop(1,'#459ac58d');
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,range,-.82,.82);ctx.closePath();
  ctx.fillStyle=tint;ctx.fill();stroke(ctx,'#154462',5,.71);stroke(ctx,'#8aebfa',2.6);
  ctx.save();ctx.clip();
  ctx.beginPath();ctx.arc(0,0,range-7,-.82,.82);
  ctx.setLineDash([6,6]);stroke(ctx,silk,2);ctx.setLineDash([]);
  const front=(.14+.86*t)*range;
  ctx.beginPath();
  for(let i=0;i<=84;i++){
    const a=-.82+1.64*i/84, d=front+(i%7===0?0:Math.sin((i%7)/7*Math.PI))*7;
    ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);
  }
  stroke(ctx,'#2575a2',10,.68);stroke(ctx,'#88e8ee',7);stroke(ctx,'#fff5cf',3.2);
  for(let j=-1;j<=1;j++){
    ctx.save();ctx.rotate(j*.5);dart(ctx,front-22,10,silk);ctx.restore();
  }
  ctx.restore();ctx.restore();
}

function band(ctx:Ctx,project:Project,p:Pt,r:number,half:number,t:number,ink:string) {
  floor(ctx,project,p);
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);stroke(ctx,ink,2*half,.26);
  for(const radius of [Math.max(1,r-half),r+half]){
    ctx.beginPath();ctx.arc(0,0,radius,0,TAU);stroke(ctx,soot,4,.7);stroke(ctx,ink,2.2);
  }
  ctx.beginPath();ctx.arc(0,0,Math.max(1,r+half*(2*t-1)),0,TAU);
  ctx.setLineDash([9,6]);stroke(ctx,silk,3.2);ctx.restore();
}

export function castGround(ctx:Ctx,project:Project,e:Enemy,g:Game) {
  const phase=e.def.encounter?.phases[e.skillPhase];
  if(!phase)return;
  const t=sat(1-e.specialT/Math.max(.01,phase.windup));
  if(e.special==='chargeWind'){
    // Match the actor's swept footprint rather than painting through props.
    // Only the temporary point is resolved; this is not a movement command.
    const stop={x:e.x,y:e.y}, probe={x:0,y:0};
    const steps=Math.ceil(phase.range/Math.max(e.r*.5,8));
    for(let i=1;i<=steps;i++){
      probe.x=e.x+phase.range*e.cdx*i/steps;probe.y=e.y+phase.range*e.cdy*i/steps;
      if(g.grid.resolve(probe,e.r,F_MOVE))break;
      stop.x=probe.x;stop.y=probe.y;
    }
    castLane(ctx,project,e,stop,2*(e.r+6),'#fd8a64',t);
  } else if(e.type==='blackSail' && e.tideTarget && e.special==='honkWind'){
    if(e.castSkill==='surf')surf(ctx,project,e,phase.range,t);
    if(e.castSkill==='highTide'){
      const step=e.echo??0;
      band(ctx,project,e,130*(step+1),51,step?sat(1-e.specialT/.58):t,'#61dfea');
    }
  } else if(e.special==='summonWind' && e.type==='broodQueen'){
    // The eggs are a count, not invented spawn locations.
    floor(ctx,project,e);
    const count=e.def.encounter?.summon?.counts[e.skillPhase]??4;
    for(let i=0;i<count;i++){
      const a=-Math.PI/2+(i+.5)*TAU/count+(t-.5)*.17, d=119+8*t;
      ctx.save();ctx.rotate(a);ctx.translate(d,0);
      ctx.rotate(-a+.16*Math.sin(i+t*5));
      ctx.beginPath();ctx.ellipse(0,0,9,13,0,0,TAU);
      ctx.fillStyle='#f8ecbb';ctx.fill();stroke(ctx,'#59422e',2.5);
      disk(ctx,-2,-4,3,'#fffde9');disk(ctx,3,4,2.5,'#9cbf68');
      sprig(ctx,0,9,10,-1);ctx.restore();
    }
    ctx.restore();
  }
  const jump=e.teddyPounce;
  if(jump && jump.stage!=='recover'){
    const u=sat(jump.t/Math.max(.01,jump.duration)),k=jump.stage==='wind'?u*.68:.68+.32*u;
    castPatch(ctx,project,jump,jump.r,'#eb587c',k);
    floor(ctx,project,jump);
    const s=Math.min(1,jump.r/60);
    ctx.scale(s,s);
    ctx.rotate(Math.atan2(jump.y-jump.sy,jump.x-jump.sx)+Math.PI/2);
    ctx.globalAlpha*=.73;
    for(const [x,y,r] of [[0,7,12],[-17,-5,5.5],[-6,-14,6],[6,-14,6],[17,-5,5.5]]){
      disk(ctx,x,y,r,'#672d44');disk(ctx,x,y,r-1.7,silk);
    }
    ctx.restore();
  }
  const wave=e.heatWave;
  if(wave && wave.r>0){
    ctx.save();if(wave.hit)ctx.globalAlpha*=.53;
    band(ctx,project,wave,wave.r,WAVE_HALF_WIDTH,.5,'#ff9a52');ctx.restore();
  }
}

