import type { Game } from './game';

type Shape = 'round' | 'ring' | 'smooth';
type Emit = (shape: Shape, x: number, y: number, z: number, width: number, height: number,
  depth: number, color: string, angle: number, alpha: number, lit?: boolean) => void;
type Visible = (x: number, y: number, margin: number) => boolean;
const motion = typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-reduced-motion: reduce)');
const tau = Math.PI * 2;
const unit = (v: number) => Math.min(1, Math.max(0, v));

/** Cosmetic only. Shared deterministic stamps go through ordinary world depth/fog, never the HUD.
 *  In particular, no random draws, colliders or consumption of gameplay particle slots. */
export function plushFieldFx(g: Game, visible: Visible, stamp: Emit) {
  const still = motion?.matches ?? false;
  const small = still || g.maxParticles <= 450;
  const countLimit = small ? 2 : 4;
  let bursts = 0, clouds = 0;
  for (let n=g.plushBursts.length-1; n>=0 && bursts<countLimit; n--) {
    const b=g.plushBursts[n], t=g.t-b.born;
    if(t<0 || t>=.60 || !visible(b.x,b.y,b.r+45)) continue;
    bursts++;
    const k=t/.60, swell=still ? .5 : 1-(1-k)**3, fade=unit((1-k)*1.65);
    const radius=b.r*(.10+.83*swell);
    // Tufted shock front and a short, warm stitched centre. Never flash the whole screen.
    stamp('ring',b.x,b.y,3,radius*2,3,radius*2,'#ffca85',0,fade*.80,true);
    stamp('round',b.x,b.y,12,b.r*.76,31,b.r*.72,'#ffac63',0,unit(1-k*2)*.67,true);
    const total=small?7:13;
    for(let i=0;i<total;i++){
      const a=i*tau/total+Math.sin(i*24)*.1, c=Math.cos(a), s=Math.sin(a);
      const d=radius*(.64+.09*(i%4)), z=7+(still?15:Math.sin(k*Math.PI)*(19+i%4*7));
      const puff=b.r*(.11+.055*(i%3))*(.65+swell*.55);
      stamp('round',b.x+c*d,b.y+s*d,z,puff,puff*.84,puff*.94,i%3?'#ffe2ad':'#d19a76',a,fade*.80);
      if(!small && i%2===0) stamp('round',b.x+c*(d+6),b.y+s*(d+6),z+6,puff*.68,puff*.56,puff*.58,'#fff6dd',a,fade*.65);
      stamp('smooth',b.x+c*d*.78,b.y+s*d*.78,z+6,12+11*(1-k),4,4,'#ffe581',a,fade*.83,true);
    }
  }
  for (const s of g.smokes) {
    if (clouds>=countLimit) break;
    if (!visible(s.x,s.y,s.r+60)) continue;
    clouds++;
    // Overlapping low cool shadows and smaller light crowns. Footprints stay within s.r.
    const fade=unit((s.dur-s.t)/.75)*unit(.15+s.t*2.4), t=still?0:s.t;
    const spread=still?1:.5+.5*unit(t/.55), count=small?7:12;
    for(let i=0;i<count;i++){
      const a=i*2.4+s.x*.003+t*.14, phase=t*1.35+i*2.16;
      const d=s.r*(.08+.53*Math.sqrt(i/count))*spread;
      const x=s.x+Math.cos(a)*d,y=s.y+Math.sin(a)*d;
      const size=s.r*(.53+.075*Math.cos(phase))*(i%3===0?1.16:1)*spread;
      const z=size*(.20+.05*Math.sin(phase));
      stamp('round',x,y,z,size,size*.58,size*.94,i%2?'#879cae':'#b1bdc9',a,fade*.49);
      stamp('round',x-size*.08,y+size*.05,z+size*.18,size*.80,size*.55,size*.74,'#e0e6e8',a,fade*.51);
      if(!small && i%2===0) stamp('round',x+size*.18,y,z+size*.30,size*.45,size*.38,size*.47,'#fff7e7',a,fade*.4);
    }
  }
}

/** The 2D fallback receives the same local coordinates beneath walls, actors and fog. */
export function paintPlushFieldFx(ctx: CanvasRenderingContext2D, g: Game, visible: Visible) {
  ctx.save();
  plushFieldFx(g,visible,(shape,x,y,z,w,_h,d,color,a,opacity)=>{
    ctx.globalAlpha=opacity;
    ctx.fillStyle=ctx.strokeStyle=color;
    ctx.beginPath();
    if(shape==='ring'){
      ctx.lineWidth=3; ctx.arc(x,y,w*.5,0,tau); ctx.stroke();
    }else{
      ctx.ellipse(x,y-z*.7,w*.5,d*.49,a,0,tau); ctx.fill();
    }
  });
  ctx.restore();
}
