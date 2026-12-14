/**
 * Felt toy livery pass. These are local mesh stamps, not map props or game
 * entities: the owner's pose, altitude, visibility and material tint apply.
 */
import type { EnemyType } from './data';

type Patch = (shape:'block'|'smooth'|'round'|'drum', x:number,y:number,z:number,
  w:number,h:number,d:number,color:string) => void;
type Stitch = (shape:'block'|'smooth'|'round'|'drum', x:number,y:number,z:number,
  w:number,h:number,d:number,color:string,yaw?:number,lift?:number) => void;
const cream='#fff1c8', yolk='#ffc442', coral='#f06852', ink='#332637';
const sides=[-1,1] as const;
type Motif='duck'|'berry'|'paw'|'flower';
type Palette={base:string; border:string; trim:string; motif:Motif};
const lagoon:Palette={base:'#359caa',border:'#26577b',trim:'#ffb642',motif:'duck'};
const berry:Palette={base:'#d95562',border:'#813952',trim:'#ffa68a',motif:'berry'};
const orchard:Palette={base:'#6ca865',border:'#2c665c',trim:'#f8b643',motif:'flower'};
const honey:Palette={base:'#eba84c',border:'#a9553f',trim:'#71bac3',motif:'paw'};
const ocean:Palette={base:'#5386c6',border:'#324f81',trim:'#ff8b64',motif:'paw'};

// Armoured toys use a small tonal range rather than the high-contrast collectible badges.
// Their swatches are independent: tuning the plum felt must not repaint the road cars.
const marl = (base:string, border:string, trim:string) => ({base,border,trim});
export const TOY_COATS={
  outpost_tank:      marl('#905d64','#68454e','#b98e85'),
  range_t90:         marl('#47767a','#36575a','#72918c'),
  range_leopard2:    marl('#aa9064','#796341','#b79e72'),
  range_challenger2: marl('#746e81','#514e61','#928d98'),
  range_type99:      marl('#77845d','#566347','#929c75'),
  range_k2:          marl('#5f7289','#415568','#83919f'),
  outpost_aav:       marl('#739280','#536e60','#94ac95'),
  outpost_btr:       marl('#a37b5f','#755943','#bea181'),
  drive_f150:lagoon, drive_silverado:honey, drive_crown_vic:ocean, drive_charger:berry,
};
type ToyBody=keyof typeof TOY_COATS;
type RoadBody=Extract<ToyBody,`drive_${string}`>;

// The icon sits on a slightly raised pair of felt discs. Keep the silhouettes
// bold: on the normal game camera the smallest of these patches is only 14px.
function badge(p:Patch, x:number,y:number,z:number,s:number,pal:Palette) {
  const unit=(dx:number,dy:number,dw:number,dd:number,c:string,h=0) =>
    p('smooth',x+dx*s,y+dy*s,z+1.48+h,dw*s,.76,dd*s,c);
  p('drum',x,y,z+.2,s,1.12,s,pal.border);
  p('drum',x,y,z+.77,s*.89,.85,s*.89,cream);
  switch (pal.motif) {
    case 'duck':
      unit(0,0,.685,.71,yolk);
      for(const side of sides)unit(side*.145,-.07,.088,.129,ink,.47);
      unit(0,.13,.396,.165,'#ed7336',.49);
      break;
    case 'berry':
      unit(0,.05,.57,.58,'#e34752');
      for(const side of sides){
        unit(side*.10,-.205,.31,.162,'#39845c',.43);
        unit(side*.11,.042,.059,.093,cream,.46);
      }
      unit(0,.18,.06,.095,cream,.46);
      break;
    case 'paw':
      unit(0,.122,.42,.325,pal.border);
      for(const k of [-1,0,1])unit(k*.22,-.203+Math.abs(k)*.078,.169,.20,pal.border);
      break;
    case 'flower':
      for(const side of sides){
        unit(.18*side,0,.33,.30,coral);
        unit(0,.18*side,.30,.33,coral);
      }
      unit(0,0,.26,.26,yolk,.48);
  }
}
const cargoPalettes=[lagoon,berry,orchard,honey] as const;
export function cargoPatch(p:Patch,length:number,depth:number,z:number,variant:number) {
  const c=cargoPalettes[Math.abs(variant)%4];
  const size=Math.min(depth*.78,length*.39,51);
  if(size<13)return;
  badge(p,0,0,z+.25,size,c);
  if(depth<29||length<73)return;
  for(const side of sides){
    const x=side*length*.33;
    p('block',x,0,z+.38,7,1.33,depth-7,cream);
    p('block',x+side*6,0,z+.38,3,1.33,depth-7,c.trim);
    for(const k of [-1,0,1])p('smooth',x,k*depth*.21,z+1.06,1.5,.8,depth*.107,c.border);
  }
}

export function paintFlatPatch(ctx:CanvasRenderingContext2D, kind:'cargo'|'car',
  x:number,y:number,w:number,h:number,variant:number) {
  const size=Math.min(w,h)*.58;
  if(size<12)return;
  ctx.save();
  ctx.translate(x+w*.5,y+h*.5);
  if(h>w)ctx.rotate(Math.PI/2);
  // Same silhouette and drawing order as the raised fabric version.
  badge((_shape,x,y,_z,w,_h,d,color)=>{
    ctx.fillStyle=color;
    ctx.beginPath();ctx.ellipse(x,y,w/2,d/2,0,0,Math.PI*2);ctx.fill();
  },0,0,0,size,kind==='car'?honey:cargoPalettes[Math.abs(variant)%4]);
  ctx.restore();
}

export function drivePatch(p:Patch,kind:RoadBody) {
  const c=TOY_COATS[kind];
  const pickup=kind==='drive_f150'||kind==='drive_silverado';
  const z=pickup?33:kind==='drive_charger'?32.3:31;
  badge(p,pickup?-37:-34,0,z,pickup?19:22,c);
  for(const side of sides){
    p('block',-35,side*13,z+.25,19,1.08,3.25,cream);
    p('block',0,side*21.95,22,38,4.5,1.44,cream);
    p('block',0,side*22.13,18.9,38,1.7,1.33,c.trim);
    if(kind!=='drive_crown_vic')
      p('block',pickup?-8:1,side*10,pickup?43.6:42.8,26,1.05,4,c.trim);
    else p('block',33,side*10,29.62,18,1.1,5,c.trim);
  }
  if(pickup) {
    // Flat folded picnic blanket tucked below the sides of the open bed.
    p('block',31,0,31.85,23,2.5,27,c.border);
    for(const i of [-1,0,1])p('block',31+i*8,0,33.08,3,.86,25,cream);
    p('block',31,0,33.39,23,.85,4,c.trim);
  }
}

export function coverCarPatch(p:Patch){
  // parkedCover uses normalized width and length, but absolute height.
  p('smooth',0,-.07,32.52,.54,1.25,.29,cream);
  for(const side of sides) {
    p('smooth',side*.145,-.118,33.15,.093,.76,.069,'#814034');
    p('block',side*.29,.268,21.63,.097,1.2,.27,cream);
  }
  p('smooth',0,-.15,33.15,.094,.76,.076,'#814034');
  p('smooth',0,-.024,33.16,.265,.8,.125,'#814034');
}

export function fleetPatch(p:Patch,kind:Exclude<ToyBody,RoadBody>){
  // One short folded fabric tab with two stitches, leaving the main panels unprinted.
  const c=TOY_COATS[kind];
  const aqua=kind==='outpost_aav', bus=kind==='outpost_btr', plum=kind==='outpost_tank';
  const x=aqua?24:bus?26:plum?38:36;
  const z=aqua?44.8:bus?35.2:plum?33.72:36.04;
  const width=aqua||bus?15:11;
  p('block',x,0,z+.32,width,1.02,7.4,c.border);
  p('block',x,0,z+.86,width-2,1.02,5.2,c.trim);
  for(const side of sides)p('smooth',x+side*width*.22,0,z+1.48,1.28,.58,2.9,'#d4c7a9');
}

export function planePatch(p:Patch,parked:boolean,transport:boolean) {
  const c=transport?berry:lagoon;
  for(const side of sides){
    const x=transport?47:33,y=transport?-7:parked?11.4:14.2,z=transport?39.5:16.5;
    const s=transport?20:parked?10.9:13;
    badge(p,side*x,y,z,s,c);
    for (const k of [0,1]){
      const tx=transport?66+k*6:42+k*5;
      const ty=transport?-8:(k===1?20:18)*(parked?.81:1);
      p('block',side*tx,ty,z+.27,3.3,1.17,transport?16:parked?6.2:8.1,k===1?c.trim:cream);
    }
  }
}

export function enemyThreads(p:Stitch,id:EnemyType,pirate:boolean,raptor:boolean) {
  // Shared actor-space transform keeps cloth attached during rolls and turns.
  const scarf=(c:string) => {
    p('smooth',.18,0,1.11,1.56,.295,1.59,c);
    p('smooth',.67,.56,1.07,.49,.27,.37,c,.55);
    p('smooth',.34,.69,.91,.66,.18,.25,c,.24,.39);
  };
  if(pirate){
    p('smooth',.44,0,2.18,1.06,.31,1.26,'#cf3940');
    for(const k of [-1,0,1])p('smooth',.854,k*.26,2.23,.149,.158,.15,cream);
    p('smooth',-.42,.62,1.85,.69,.25,.32,'#d03b3e',-.46,.35);
    scarf('#ffc54c');
    return;
  }
  if(raptor){
    scarf(id==='svdSharpshooter'?'#26999e':coral);
    p('smooth',.09,-.31,2.146,.79,.16,.225,'#33bdb3',.31,.13);
    p('smooth',-.23,-.43,2.19,.48,.15,.213,cream,.31,.13);
    return;
  }
  switch(id){
    case 'bandit':
      scarf('#dd4243');
      p('smooth',.11,0,2.17,1.32,.45,1.28,'#26815e');
      p('smooth',.12,0,2.35,.51,.14,.36,'#195a53');
      for(const side of sides)p('smooth',.1,side*.196,2.454,.27,.151,.55,side<0?'#adcf50':'#76be45',side*.43,.16);
      p('round',.86,-.29,2.107,.19,.178,.18,yolk);
      break;
    case 'elite':
      scarf('#d53948');
      p('smooth',.15,0,2.21,1.19,.53,1.24,'#242a3b');
      for(const k of [-1,0,1]) p('smooth',.21+k*.265,0,2.56,.52,.645-.15*Math.abs(k),.212,k?coral:'#cf3543',0,.3);
      for(const side of sides)p('smooth',.34,side*.527,2.21,.53,.19,.23,yolk);
      break;
    case 'armored':
      p('smooth',.26,0,2.218,1.32,.52,1.38,'#614863');
      for(const side of sides){
        p('smooth',.29,side*.561,2.39,.39,.47,.39,'#694a66');
        p('smooth',.43,side*.582,2.39,.19,.32,.23,'#e69889');
        p('block',.29,side*.697,1.09,.55,.175,.244,'#e0a375');
      }
      p('smooth',.63,0,2.27,.49,.19,.65,'#d8996e');
      break;
    case 'lookout':
      scarf('#245458');
      p('smooth',.2,0,2.2,1.14,.53,1.32,'#cf9344');
      for(const side of sides){
        p('round',.64,side*.263,2.322,.424,.447,.475,'#4b393c');
        p('round',.791,side*.263,2.346,.167,.33,.354,'#57bdce');
        p('round',.859,side*.226,2.41,.066,.096,.107,cream);
      }
      break;
    case 'smokeRunner':
      scarf('#f18c49');
      for(const side of sides){
        p('smooth',-.109,side*.404,2.19,1.05,.222,.288,'#ecf6f1',side*.29,-.22);
        p('smooth',-.119,side*.507,2.115,.80,.192,.236,'#79cede',side*.25,-.20);
      }
      p('smooth',.71,0,2.012,.607,.289,1.264,'#285368');
      p('smooth',.888,0,2.046,.33,.16,.974,'#87dde5');
      break;
    case 'shield': case 'aegisDuck': {
      const bright=id==='aegisDuck';
      const rim=bright?'#7de3ff':yolk;
      p('smooth',.22,0,2.16,1.32,.56,1.38,bright?'#204594':'#35475e');
      p('smooth',.25,0,2.378,1.13,.205,.245,rim);
      for(const side of sides){
        p('smooth',.24,side*.567,2.047,.474,.465,.291,rim);
        if(bright)p('smooth',.128,side*.594,2.292,.43,.51,.259,'#83e0fd',side*.58,-.5);
      }
      break;
    }
    case 'fuseDuck':
      scarf('#ffd049');
      for(const side of sides)p('smooth',.02,side*.628,1.78,.65,.58,.332,'#ffc33a');
      p('drum',0,0,2.405,1.03,.235,1.03,'#713146');
      break;
    case 'gelDuck':
      for(const side of sides){
        p('round',.42,side*.542,1.898,.447,.607,.444,'#b9f146');
        p('round',.57,side*.55,2.054,.14,.184,.144,cream);
      }
      scarf('#328580');
      break;
    case 'hen':
      for(const side of sides){
        p('smooth',.19,side*.47,1.17,.545,.375,.75,'#b93d38',side*.46);
        p('round',.365,side*.536,1.216,.131,.124,.133,cream);
      }
      p('round',.51,0,1.198,.25,.26,.25,coral);
      break;
    case 'chicken':
      p('smooth',.99,0,1.103,.202,.36,.23,'#cf3c42');
      for(const side of sides)p('smooth',-.83,side*.201,1.28,.678,.299,.264,cream,side*.352,-.41);
      break;
  }
}
