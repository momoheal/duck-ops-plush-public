import type { EnemyType } from './data';

type CuePart = (shape: 'block' | 'smooth' | 'crown' | 'drum', x: number, y: number, z: number, w: number, h: number, d: number, color: string, yaw: number, alpha: number) => void;
type Stitch = readonly [Parameters<CuePart>[0], number, number, number, number, number, string, string];
const SEAM: Partial<Record<EnemyType, Stitch>> = {
  frostMarshal: ['crown', 16, 9, 8, 7, 1.10, '#a6e5f4', '#e9feff'],
  duckKing: ['drum', 16, 9, 4, 9, 0, '#c78c45', '#ffe3a5'],
  foundryBoss: ['smooth', 14, 12, 5, 5, .45, '#e35632', '#ffc175'],
  broodQueen: ['smooth', 12, 15, 4, 9, .55, '#8cad65', '#d7ec9c'],
  harborBoss: ['block', 14, 13, 3, 4, .32, '#7ea2ad', '#caf2ef'],
  blackSail: ['smooth', 16, 12, 5, 5, .62, '#48b0c8', '#acf1ef'],
  ironGuard: ['block', 12, 12, 3, 7, 0, '#cb7649', '#fbb495'],
  harvest: ['crown', 14, 9, 6, 9, .8, '#cea858', '#ffdda1'],
  goose: ['block', 12, 13, 4, 5, .36, '#a6a376', '#e5dbab'],
  teddyBear: ['smooth', 12, 13, 4, 8, .58, '#d37c88', '#ffc9ca'],
  flameAce: ['crown', 14, 9, 7, 7, .75, '#f26e48', '#ffbf79'],
  radarWarden: ['block', 16, 15, 3, 3, .22, '#66aecb', '#bbf2f6'],
  pharaohFalcon: ['block', 12, 11, 4, 8, .85, '#ca965a', '#ffdea6'],
};
const FALLBACK: Stitch = ['smooth', 12, 12, 4, 6, .48, '#afadc1', '#e1d9e8'];

/** Decorative stitches inside the exact, separately rendered danger boundary. */
export function stampWarningSeam(
  stamp: CuePart, type: EnemyType, x: number, y: number, radius: number,
  progress: number, alpha: number, variation = 0,
): void {
  if (!(radius > 0 && alpha > 0)) return;
  const [shape, n, w, h, d, slant, mid, tip] = SEAM[type] ?? FALLBACK;
  const capScale = Math.min(1, radius / 74);
  const r = radius - Math.min(radius*.14, 10);
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n;
    const emphasis = i % 4 === (variation % 4);
    const local = Math.max(0, Math.min(1, progress));
    stamp(shape, x+Math.cos(a)*r, y+Math.sin(a)*r, 4+h*capScale*.5,
      w*capScale*(emphasis ? 1.14 : 1), h*capScale, d*capScale,
      emphasis ? tip : mid, a+Math.PI/2 + (i%2 ? -slant : slant),
      alpha*(emphasis ? .76+.22*local : .48+.28*local));
  }
}


/** A small, opaque embroidered gesture at the caster (not an area boundary).
 * Coordinates are intentionally data-only: they do not touch combat state. */
type StitchLine = readonly [number, number, number, number];
type Mark = readonly [string, string, readonly StitchLine[]];
const MARKS = {
  harvest: ['#49352c','#ffe1a6',[[0,-9,0,9],[-7,-6,0,-2],[7,-6,0,-2],[-6,0,0,4],[6,0,0,4]]],
  goose: ['#243932','#ffebbe',[[-9,-6,0,1],[0,1,9,-6],[-9,2,0,9],[0,9,9,2]]],
  blackSail: ['#18364c','#fff0c3',[[0,-8,0,7],[-5,-3,5,-3],[-9,1,-5,7],[-5,7,5,7],[5,7,9,1]]],
  harborBoss: ['#183a4a','#caf5ee',[[-10,-4,-5,-8],[-5,-8,4,-2],[4,-2,10,-6],[-10,4,-5,0],[-5,0,4,6],[4,6,10,2]]],
  foundryBoss: ['#4b2929','#ffcc97',[[-8,-7,8,-7],[-8,0,8,0],[-8,7,8,7],[-7,6,-7,-6],[7,6,7,-6]]],
  broodQueen: ['#304227','#f4f0a0',[[0,9,-6,3],[-6,3,-6,-3],[-6,-3,0,-9],[0,-9,6,-3],[6,-3,6,3],[6,3,0,9]]],
  frostMarshal: ['#21475c','#e9fdff',[[0,-10,0,10],[-8,-5,8,5],[-8,5,8,-5],[-7,-8,0,-4],[7,8,0,4]]],
  ironGuard: ['#502e39','#ffd5a3',[[-7,-7,7,-7],[-7,-7,-6,3],[7,-7,6,3],[-6,3,0,8],[6,3,0,8],[0,-4,0,3]]],
  flameAce: ['#552e36','#ffd5a1',[[3,-9,-5,1],[-5,1,3,1],[3,1,-2,10],[-2,10,8,-2],[8,-2,0,-2]]],
  radarWarden: ['#223849','#d1fbff',[[-9,4,9,4],[-6,1,-1,-6],[-1,-6,5,-1],[0,-1,0,9],[-4,9,4,9]]],
  pharaohFalcon: ['#463350','#ffdda8',[[0,-9,-9,0],[-9,0,0,9],[0,9,9,0],[9,0,0,-9],[-4,0,4,0]]],
  teddyBear: ['#563040','#ffd5d6',[[-9,-4,-5,-8],[-5,-8,0,-4],[0,-4,5,-8],[5,-8,9,-4],[9,-4,0,8],[0,8,-9,-4]]],
  duckKing: ['#413357','#fff0ac',[[-9,-5,-7,6],[-7,6,7,6],[7,6,9,-5],[9,-5,3,-1],[3,-1,0,-8],[0,-8,-3,-1],[-3,-1,-9,-5]]],
  cookieCat: ['#593738','#ffdda9',[[-8,-7,-5,-3],[-1,-9,0,-4],[6,-8,5,-3],[-6,5,-3,1],[-3,1,3,1],[3,1,6,5],[6,5,0,8],[0,8,-6,5]]],
} as const satisfies Partial<Record<EnemyType,Mark>>;

export const SKILL_STITCH_MARKS: Readonly<Partial<Record<EnemyType,Mark>>> = MARKS;
export function stampSkillStitch(stamp:CuePart,type:EnemyType,x:number,y:number,z:number,progress:number,release:boolean,quiet:boolean) {
  const mark=SKILL_STITCH_MARKS[type];
  if(!mark) return;
  const p=quiet?.68:Math.max(0,Math.min(1,progress));
  // Near-caster badges stay visibly off the floor. No pulsing or sweep in reduced motion.
  const k=release&&!quiet?1.07:1, face=z+3;
  stamp('smooth',x,y,z,27*k,4,24*k,mark[0],0,.94);
  for(const [ax,ay,bx,by] of mark[2]){
    const dx=bx-ax,dy=by-ay;
    stamp('smooth',x+(ax+bx)*.5*k,y+(ay+by)*.5*k,face,(Math.hypot(dx,dy)+1.8)*k,1.45,2.65*k,mark[1],Math.atan2(dy,dx),.68+.29*p);
  }
  // Three short stitches finish from left to right, distinguishing windup from release.
  for(let i=0;i<3;i++) if(release||quiet||p>=(i+1)*.24)
    stamp('smooth',x+(i-1)*5*k,y+10*k,face,3,1.3,1.35,mark[1],0,.80);
}


/** Five short, opaque fiber fragments: a release accent, never a hit marker or hazard. */
export function stampReleaseFiber(stamp:CuePart,type:EnemyType,x:number,y:number,z:number,age:number,aim:number,quiet:boolean) {
  const mark=SKILL_STITCH_MARKS[type];
  if(quiet||!mark||age<0||age>=.24) return;
  const p=age/.24;
  for(let i=0;i<5;i++){
    const a=aim+(i-2)*.48, r=8+11*p;
    stamp('smooth',x+Math.cos(a)*r,y+Math.sin(a)*r,z+5+Math.sin(p*Math.PI)*7,
      4.8-.8*p,1.3,1.7,mark[1],a+.3*(i%2),.84*(1-p));
  }
}

import type { Enemy } from './game';
import { QUAKE_STEPS } from './data';

// Sparse accents within existing telegraphs. No extra simulation or RNG.
const yarn:Partial<Record<EnemyType,readonly [string,string]>>={
  harvest:['#ed9c35','#fff1ac'], goose:['#db6948','#ffedd1'],
  blackSail:['#4ab6cc','#dcfcff'], harborBoss:['#3ba6d4','#ffe49e'],
  foundryBoss:['#f66432','#ffdf81'], broodQueen:['#8fd458','#f2ffba'],
  frostMarshal:['#6ed8f5','#ebffff'], ironGuard:['#e8524a','#ffdfa6'],
  flameAce:['#f66335','#ffe082'], radarWarden:['#46daf5','#e8ffff'],
  pharaohFalcon:['#f0a828','#fff5be'], teddyBear:['#ef4d7a','#ffe6ee'],
  duckKing:['#c97eff','#ffe482'], cookieCat:['#f59f54','#fff4c8'],
};
export function stampCastThreads(stamp:CuePart,e:Enemy,range:number,progress:number){
  const dye=yarn[e.type];
  if(!dye)return;
  const echo=e.echo??0;
  const p=Math.max(0,Math.min(1,e.type==='goose'&&echo?1-e.specialT/.45:progress));
  if(p<=0)return;
  if(e.castSkill==='reap'){
    // Follow the two edges of each authored furrow.
    for(const line of e.lines??[])for(const side of [-1,1])for(let i=0;i<3;i++){
      const f=(p*.9+i/3)%1;
      stamp('smooth',line.x0+side*(line.w/2-5),line.y0+(line.y1-line.y0)*f,4+6*f,
        10,2,4,dye[i%2],side*.9,.8*Math.sin(Math.PI*f));
    }
    return;
  }
  const anchor=e.castSkill==='dropAnchor'?e.tideTarget:null;
  if(!anchor && e.castSkill!=='pulse' && e.castSkill!=='quake')return;
  const center=anchor??e, rad=anchor?89:range*(e.castSkill==='quake'?QUAKE_STEPS[echo]??1:1);
  for(let i=0;i<8;i++){
    const f=(p+(i%2)*.5)%1, a=i*Math.PI/4+(anchor?.8*p:.15*echo);
    const r=rad*(anchor?.92-.36*f:e.type==='goose'?.76+.19*f:.93-.09*f);
    stamp('smooth',center.x+r*Math.cos(a),center.y+r*Math.sin(a),4+(e.type==='foundryBoss'?24*f:7*Math.sin(f*Math.PI)),
      anchor?8:12,2,4,dye[i%2],a+(anchor?1.57:0),.8*Math.sin(f*Math.PI));
  }
}

// Successful damage only. Hold the centre clear and trail off in two beats.
export function stampHitThreads(stamp:CuePart,type:EnemyType,x:number,y:number,angle:number,p:number){
  const dye=yarn[type];
  if(!dye || p<0 || p>=1)return;
  for(let i=0;i<7;i++){
    const t=(p-.13*(i%2))/.87;
    if(t<0||t>=1)continue;
    const a=angle+(i-3)*.42,r=25+29*t;
    stamp('smooth',x+Math.cos(a)*r,y+Math.sin(a)*r,16+Math.sin(Math.PI*t)*17,
      12-6*t,2.5,3.5,dye[i%2],a+(type==='blackSail'?1.57:0),.95*(1-t));
  }
}
