import type { Floor } from './map';

type Stamp = (shape:'distantRound'|'distantCanopy'|'distantBlock'|'plushPanel'|'drum'|'hangarRoof'|'block'|'round',
  x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw?:number,opacity?:number,pitch?:number,roll?:number)=>void;

const blue = { roof:'#3874a0', rib:'#4885ab', ridge:'#b8ddec' };
const red = { roof:'#c75443', rib:'#b44a41', ridge:'#ffd69f' };
const teal = { roof:'#348490', rib:'#4f9eaa', ridge:'#b9e5e8' };
export function winterLivery(floor:Floor) {
  if (floor.name==='北兵营' || floor.name==='补给仓') return red;
  if (floor.name==='冰塔观测所' || floor.name==='南机修库' || floor.name==='冰封机库') return teal;
  return blue;
}

/** Low-poly tufts share the existing instanced batches. The trunk remains at the authored center. */
export function snowFir(draw: Stamp,x:number,y:number,r:number,v:number,clear:boolean,cedar:boolean) {
  const tall = cedar ? 1 + v*.063 : .87;
  const green = cedar ? '#205965' : '#457b8c';
  draw('distantRound',x,y,1,r*1.83,3,r*1.54,'#9eb8d0');
  draw('drum',x,y,r*.47,r*.38,r*.94,r*.38,'#795448',0,clear?.18:1);
  if (clear) return;
  for(let i=0;i<3;i++) {
    const z=r*(.93+i*.65)*tall, width=r*(1.95-i*.43);
    const offset=(i-1)*r*.06*(v-1);
    draw('distantCanopy',x+offset,y,z,width,r*1.15*tall,width,green,v+.43*i);
    draw('distantCanopy',x+offset,y,z+r*.21*tall,width*.98,r*(i===2?1.37:1.06)*tall,width*.97,i===0?'#c0ddf3':i===1?'#ddf3fc':'#f1fcff',v+.43*i);
    const side=(i+v)%2===0?-1:1;
    draw('distantRound',x+offset+side*width*.24,y+width*.28,z-r*.005,width*.39,r*.34,width*.36,'#def3ff');
  }
}

/** All coordinates relative to the existing roof. No freestanding props at thresholds. */
export function winterRoof(draw:Stamp,floor:Floor,w:number,d:number,eaves:number,rise:number) {
  const top=eaves+rise, span=w/2, snow='#c9e9ff', shade='#a1cfeb', cream='#ffdfa2';
  const cap = (x:number,y:number,z:number,diameter:number) => {
    draw('drum',x,y,z,diameter,17,diameter,'#34536d');
    draw('drum',x,y,z+10,diameter*.95,8,diameter*.95,'#ffb253');
    draw('drum',x,y,z+15,diameter*.98,7,diameter*.98,'#324d64');
  };
  // The soft pilot-duck badge sits on a stitched navy patch. Its goggles are sewn on, not a loot marker.
  const pilot = (z:number) => {
    draw('drum',0,0,z,128,11,128,'#ffb35e');
    draw('drum',0,0,z+5,117,10,117,'#285074');
    for (const s of [-1,1]) {
      draw('distantBlock',s*86,0,z-4,64,12,16,cream);
      draw('distantBlock',s*77,21,z-3,48,12,11,cream);
    }
    draw('round',0,3,z+13,80,30,74,'#ffce64');
    draw('round',0,-20,z+18,81,29,48,'#cc5345');
    draw('round',0,-41,z+24,24,23,24,snow);
    draw('block',0,-6,z+29,86,9,13,'#742f33');
    for (const s of [-1,1]) {
      draw('round',s*18,6,z+27,39,12,37,cream);
      draw('round',s*18,6,z+31,30,10,29,'#23445e');
      draw('distantRound',s*18-3,3,z+36,11,4,8,'#cbf8ff');
    }
    draw('round',0,31,z+25,36,14,20,'#ff863f');
  };
  if(floor.roofStyle==='rounded') {
    for(const s of [-1,1]) {
      draw('hangarRoof',0,s*d*.372,eaves+rise*.5+8,w+5,rise+2,d*.229,snow);
      draw('hangarRoof',0,s*d*.245,eaves+rise*.5+5,w+3,rise,d*.033,'#f39a4c');
      for(let i=-4;i<=4;i++){
        const dx=i*.101*w;
        draw('distantRound',dx,s*(d*.255+5*Math.sin(i*6.5)),eaves+rise*Math.cos(dx/w*Math.PI)+6,w*.125,17,38+16*Math.cos(i*1.7),snow);
      }
    }
    pilot(top+6);
    return;
  }
  if(floor.roofStyle==='flat') {
    for(const side of [-1,1]) {
      draw('plushPanel',side*(span-36),0,eaves+17,70,21,d-10,shade);
      draw('plushPanel',0,side*(d*.5-20),eaves+19,w-5,22,38,snow);
      draw('plushPanel',side*(span-24),0,eaves+24,52,16,d-24,snow);
    }
    pilot(eaves+16);
    return;
  }
  // Snow settles along the ridge and rolls onto each sloped rib, leaving the livery exposed at the eaves.
  const slope=Math.atan2(rise,span), length=Math.hypot(span,rise);
  const count=Math.max(5,Math.round(d/42)),step=d/count;
  const phase=floor.x*.137;
  for(const side of [-1,1]) {
    const a=-side*slope;
    draw('plushPanel',side*span*.19,0,top-rise*.19+13,length*.43,15,d+4,snow,0,1,0,a);
    for(let i=0;i<count;i++) {
      const py=(i+.5)*step-d*.5;
      const drift=.36+.14*Math.cos(i*.85+phase+side*.84)+.10*Math.sin(i*2.75+side+phase);
      draw('distantRound',side*span*drift,py,top-rise*drift+13,length*.53,19,step*1.51,snow,0,1,0,a);
    }
    draw('plushPanel',side*span*.93,0,eaves+rise*.07+12,17,9,d+3,shade,0,1,0,a);
    draw('plushPanel',side*span*.51,d*.5+2,eaves+rise*.49+6,length*1.02,12,13,'#f9ddab',0,1,0,a);
  }
  draw('plushPanel',0,0,top+18,32,14,d+8,'#dbf2ff');
  for(const s of [-1,1]) draw('distantRound',0,s*(d*.5-3),top+9,63,29,33,snow);
  if (floor.name==='雷达站'||floor.name==='冰塔观测所') {
    const radar=floor.name==='雷达站', diam=radar?115:74;
    const cy=radar?28:-12;
    cap(0,cy,top+24,diam);
    draw('round',0,cy,top+50,diam*.94,diam*.82,diam*.94,radar?'#d0eafa':'#5a8eb1');
    draw('round',0,cy,top+51,diam*.99,diam*.83,diam*.085,'#81b2cc');
    draw('round',0,cy,top+51,diam*.085,diam*.83,diam*.99,'#81b2cc');
    draw('drum',0,cy,top+50+diam*.4,19,9,19,'#323e59');
    draw('round',0,cy,top+59+diam*.4,14,13,14,'#ff9346');
  } else if(floor.type==='wood'||floor.name==='补给仓') {
    const cx=-span*.48,cy=-d*.12,cz=top-rise*.48;
    draw('block',cx,cy,cz+28,47,64,42,'#9e473d');
    draw('block',cx,cy,cz+50,57,13,53,'#7b3736');
    draw('round',cx,cy,cz+60,66,22,60,snow);
    draw('block',cx,cy,cz+68,27,10,26,'#5f4740');
    draw('block',cx,cy,cz+72,19,4,18,'#3c3540');
  }
}
