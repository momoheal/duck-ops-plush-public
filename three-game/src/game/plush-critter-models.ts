import type { Critter, CritterBeat } from './plush-critters';

type Part = (shape:'round'|'smooth'|'block'|'heroFur', x:number,y:number,z:number,
  width:number,height:number,depth:number,color:string,angle?:number,lift?:number) => void;

// Local coordinates: +x faces forward, z is height. Existing actor transforms handle
// movement, light, hit tint, the death tumble and the common instanced batches.
export function plushCritter(p: Part, id: Critter, walk: number, moving: number, beat?: CritterBeat) {
  const finch = id === 'bellFinch', hare = id === 'springHare';
  const leap = beat?.phase === 'leap' ? .76 * Math.sin(Math.PI * beat.left / .34) : 0;
  const bounced = beat?.phase === 'tuck' ? -.23 : leap;
  const call = beat?.phase === 'call' ? Math.sin(beat.left * 20) : 0;
  const foot = Math.sin(walk) * .19 * moving;
  const fur = finch ? '#62c5bf' : hare ? '#f6bbd4' : '#c98b5a';
  const edge = finch ? '#276679' : hare ? '#c06e9d' : '#78453f';
  const cream = '#fff2ce', dark = '#332331', cheek = '#f38c89';
  const h = (finch ? 1.30 : hare ? 1.37 : 1.05) + bounced;
  const head = finch ? .22 : hare ? .29 : .42;
  for (const s of [-1,1]) {
    p('round',.08 + foot*s,.37*s,.17+leap+Math.max(0,foot*s),hare?.82:.55,.32,.44,finch?'#e6943a':edge);
  }
  p('heroFur',-.16,0,.8+bounced*.75,1.82,1.38,1.59,fur);
  if (finch) {
    for (const s of [-1,1]) {
      p('round',-.79,.2*s,.9,1.04,.33,.39,edge,s*.23,.38);
      p('round',-.23,s*.71,.9+call*.16,1.20,.69,.39,edge,s*.16,.22+call*.39);
      p('smooth',-.5,s*.85,.98+call*.16,.52,.15,.10,'#9ce6d6',s*.15,.16);
    }
  } else if (hare) {
    p('heroFur',-1.03,0,.9+bounced,.73,.76,.73,cream);
    for (const s of [-1,1]) {
      const fold = beat?.phase === 'tuck' ? -.94 : s===1 ? -.38 : -.11;
      p('round',-.1,s*.49,h+.83,.52,1.37,.47,edge,.36*s,fold);
      p('round',.05,s*.51,h+.86,.31,1.15,.33,'#ffdda9',.36*s,fold);
    }
  } else {
    // Ringed thread tail, round velvet ears and a loaf tucked into the back strap.
    for (let i=0;i<6;i++) p('round',-.82-i*.16,.26*Math.sin(i*.71+walk*.4),.56+i*.06,.38,.20,.20,i%2?'#ed9980':'#f9bc98');
    for (const s of [-1,1]) {
      p('round',.08,.61*s,h+.49,.46,.91,.91,edge,.44*s);
      p('round',.25,.69*s,h+.51,.2,.61,.62,'#eea293',.44*s);
    }
    p('round',-.71,0,1.29,.73,.69,1.37,'#ad612b');
    p('smooth',-.72,0,1.5,.65,.45,1.22,'#ffc169');
    for (const s of [-1,0,1]) p('round',-.7,s*.29,1.71,.39,.065,.11,cream,.28);
  }
  for (const s of [-1,1]) if (!finch) p('round',.04,s*.65,.65+bounced*.65,.74,.46,.36,fur,s*.3);
  p('round',.22,0,h-.35,1.34,.35,1.53,finch?'#cf4d52':hare?'#55a496':'#658e86');
  p('heroFur',head,0,h,1.51,1.45,1.64,fur);
  p('round',head+.43,0,h-.14,.86,.79,1.37,cream);
  for (const s of [-1,1]) {
    p('round',head+.62,.405*s,h+.14,.25,.32,.25,dark);
    p('smooth',head+.705,.427*s,h+.215,.092,.089,.092,'#fffbed');
    p('round',head+.60,.54*s,h-.14,.13,.16,.25,cheek,s*.44);
  }
  if (finch) {
    p('round',head+.87,0,h-.05,.55,.27,.49,'#f8ab38');
    p('round',-.06,0,h+.67,.68,.48,.80,edge);
    p('round',-.13,.14*call,h+.98,.57,.62,.57,'#f9be40');
    p('round',-.12,.14*call,h+.82,.75,.21,.72,'#ffdb66');
    p('round',.17,.14*call,h+.93,.12,.14,.14,'#854c27');
    p('round',.27,.14*call,h+.83,.18,.16,.18,'#904823');
  } else {
    p('round',head+.84,0,h-.02,.16,.19,.26,dark);
    for (const s of [-1,1]) p('round',head+.82,s*.13,h-.14,.13,.072,.21,'#6b443a',s*.12);
    if (hare) {
      for(const s of [-1,1]) p('round',.74,s*.25,h-.54,.22,.35,.49,'#55b99d',s*.18);
      p('round',.85,0,h-.53,.25,.26,.24,'#ffe191');
    }
  }
}

// Canvas fallback uses the same shapes from an oblique overhead perspective.
export function paintCritter(ctx:CanvasRenderingContext2D, id:Critter, x:number, y:number, radius:number,
  angle:number, walk:number, beat?:CritterBeat, fallen=false) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(radius,radius);
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const layers:{x:number;y:number;z:number;w:number;d:number;color:string;rot:number}[] = [];
  plushCritter((_,dx,dy,z,w,h,d,color,rot=0) => {
    const xx = ca*dx-sa*dy, yy = sa*dx+ca*dy;
    layers.push({x:xx,y:yy-(fallen?.11:.5)*z,z:z*.9+yy*.21+dx*.17,w:w*.5,
      d:Math.max(d*.48,h*.32),color,rot:angle+rot});
  },id,walk,0,beat);
  layers.sort((a,b)=>a.z-b.z);
  for (const l of layers) {
    ctx.beginPath(); ctx.ellipse(l.x,l.y,l.w,l.d,l.rot,0,Math.PI*2);
    ctx.fillStyle=l.color; ctx.fill();
  }
  ctx.restore();
}
