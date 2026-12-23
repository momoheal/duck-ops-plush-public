import type { DialogueBoss } from './dialogue';
import type { EnemyType } from './data';
import type { Container } from './game';

// A defeated boss leaves a searchable keepsake, not a new item or an extra
// roll. A single model recipe drives the WebGL batches and overhead canvas.
type Shape = 'smooth' | 'block' | 'drum';
type Part = [Shape, number, number, number, number, number, number, string, number, number];
type Place = (x:number, y:number, z:number, w:number, h:number, d:number, color:string, yaw?:number, pitch?:number) => void;
type Sculpt = (round:Place, box:Place, disc:Place) => void;

function form(zh:string, en:string, sculpt:Sculpt) {
  const parts:Part[] = [];
  const brush = (shape:Shape):Place => (x,y,z,w,h,d,color,yaw=0,pitch=0) =>
    parts.push([shape,x,y,z,w,h,d,color,yaw,pitch]);
  sculpt(brush('smooth'),brush('block'),brush('drum'));
  return { title:[zh,en] as [string,string], parts };
}

const gold='#ffca52', glint='#fff3b6', bronze='#ae632f', ink='#293248', ruby='#c73454';
const cream='#fff0d1', jade='#2fa78b', teal='#235e69', silver='#cbdfdf', sky='#7fcef0';
const sides=[-1,1];

// Pieces are authored in camera-facing order; axes are east, south, height.
// Keep distinct silhouettes even with the regular orthographic raid camera.
const keepsakes:Record<DialogueBoss,ReturnType<typeof form>> = {
  cookieCat: form('胖团的礼物包','Chonk’s Gift Bag',(p,b) => {
    // A gathered Christmas parcel, finished with a cat-paw patch and bell.
    p(0,1,15,55,32,44,'#bd2949');
    p(0,0,25,47,30,40,'#dc4155');
    for(const s of sides) {
      p(s*8,-2,40,19,15,22,'#c3334a',s*.22);
      p(s*10,-2,45,18,8,20,cream,s*.24);
    }
    p(0,-1,46,19,9,19,cream);
    p(0,-1,48,20,6,10,'#812642');
    p(0,0,36,32,7,31,teal);
    for(const s of sides) {
      b(s*8,15,32,7,13,4,jade,s*.5,s*.25);
      p(s*10,13,38,18,10,10,jade,s*.3);
      p(s*11,17,39,9,4,4,teal,s*.3);
    }
    p(0,18,37,10,10,9,gold);
    p(-1,22,39,3,3,3,glint);
    p(0,20,20,24,20,7,cream);
    p(0,23,18,12,8,4,'#835087');
    for(const s of sides) {
      p(s*7,22.6,22,4,5,4,'#835087');
      p(s*2.6,22.2,25,4,5,4,'#835087');
    }
  }),
  duckKing: form('鸭王的宝石权杖','Royal Sceptre',(p,b,d) => {
    // The sceptre lies diagonally on a velvet sash, with a ruby in a gold sun.
    const angle=-.68;
    const rod=(t:number,z:number,w:number,h:number,shade:string)=>
      b(t*Math.cos(angle),t*Math.sin(angle),z,w,h,h,shade,angle);
    b(-7,5,3,58,5,13,'#702b51',angle);
    rod(-8,7,62,7,bronze);
    rod(-8,9,60,5,gold);
    rod(-18,10,21,6,'#86254b');
    for(const t of [-36,-29,-8,9,14]) rod(t,9,4,10,gold);
    p(-30,24,9,12,12,12,gold);
    p(-31,25,13,7,6,7,ruby);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      p(19+Math.cos(a)*15,-15+Math.sin(a)*15,9,12,7,8,gold,a);
    }
    d(19,-15,10,32,10,32,bronze);
    d(19,-15,14,31,7,31,gold);
    p(19,-15,18,23,16,23,ruby);
    p(15,-17,25,8,3,5,'#ffb5ae',-.52);
    p(29,-24,18,5,4,5,glint);
  }),
  broodQueen: form('鸭后的孵化蛋','Queen’s Egg',(p) => {
    p(0,0,6,60,12,50,teal);
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      p(23*Math.cos(a),19*Math.sin(a),9,22,10,12,i%2?jade:'#77be88',a+1.2);
    }
    p(0,0,24,42,44,39,cream);
    p(0,0,34,35,36,34,cream);
    for(const s of sides) {
      p(s*14,13,30,9,9,7,gold,s*.55);
      p(s*10,10,42,6,7,6,'#d99644');
      p(s*19,5,21,7,6,6,gold);
    }
    p(0,18,22,12,10,5,gold);
    p(0,16,35,6,7,4,jade);
    p(-3,3,50,10,4,7,gold,-.4);
    p(0,24,12,17,12,9,bronze);
    p(0,26,14,15,10,8,gold);
    p(0,28,16,9,8,7,jade);
  }),
  teddyBear: form('熊王的蜂蜜罐','Teddy’s Honey Pot',(p,b,d) => {
    p(0,0,17,50,38,46,'#98613e');
    p(0,0,21,49,33,46,'#bf8052');
    d(0,0,34,43,9,41,'#7b493e');
    d(0,0,37,44,6,42,'#e3af74');
    d(0,0,40,36,3,34,'#844220');
    p(0,1,41,34,4,31,'#f7a629');
    for(const s of sides) {
      p(s*13,14,39,11,7,10,gold);
      p(s*13,17,35,7,s>0?15:10,7,gold);
      p(s*21,0,30,12,13,12,bronze);
    }
    p(-5,-3,43,14,2,4,glint,-.3);
    b(0,21,19,25,18,6,cream);
    p(0,25,18,11,8,4,'#7c4730');
    for(const x of [-6,0,6]) p(x,25,24-Math.abs(x)*.22,4,4,4,'#7c4730');
  }),
  harvest: form('稻草鸭的麦穗帽','Wheat Hat',(p,b,d) => {
    p(0,0,6,72,11,58,bronze);
    p(0,0,9,70,10,56,'#f3bc68');
    p(0,0,17,43,31,38,'#dc9240');
    d(0,0,16,45,8,39,ruby);
    for(let i=0;i<18;i++) {
      const a=i*Math.PI/9;
      p(30*Math.cos(a),23*Math.sin(a),11,6,2,2,glint,a+Math.PI/2);
    }
    b(19,7,22,4,4,40,'#705e33',.65,-.43);
    for(let i=0;i<4;i++) for(const s of sides)
      p(17+3.8*i+s*3,10-i*5+s*2,21+i*2,7,5,11,gold,.65+s*.56);
  }),
  goose: form('鹅老大的礼帽','Boss Top Hat',(p,b,d) => {
    p(0,0,5,68,10,56,ink);
    d(0,0,19,43,31,39,'#343747');
    d(0,0,15,45,9,41,ruby);
    d(0,0,34,47,5,42,ink);
    p(0,0,36,42,3,37,'#48516a');
    for(const s of sides) p(s*7,21,15,15,13,10,'#dc4651',s*.32);
    p(0,25,16,9,9,7,gold);
    b(-22,4,26,3,26,2,gold);
    for(let i=0;i<5;i++) p(-22-i*1.6,4,29+i*3,11-i,6,5,cream);
  }),
  blackSail: form('船长的黑帆船','Black Sail',(p,b) => {
    p(0,2,10,66,19,29,'#703946');
    p(0,1,14,63,11,27,bronze);
    b(-1,1,30,4,41,4,bronze);
    b(-2,1,43,40,4,4,gold);
    b(-1,2,31,34,24,5,ink,0,-.28);
    b(-1,6,20,37,3,5,gold);
    p(-1,6,34,12,11,6,cream);
    for(const s of sides) p(-1+s*2.5,9,35,3,3,3,ink);
    b(7,1,49,16,7,4,ruby);
    for(let i=-2;i<=2;i++) p(i*10,14-Math.abs(i),11,5,5,5,gold);
  }),
  harborBoss: form('船长的黄铜钩','Brass Hook',(p,b,d) => {
    // Open curve and tapered tip: reads as a hook, not an anchor or coin.
    b(12,0,7,9,12,31,bronze,.3);
    b(12,0,9,7,9,29,gold,.3);
    for(let i=0;i<13;i++) {
      const a=.24+i*.257;
      const w=12-Math.max(0,i-7)*1.5;
      p(-6+16*Math.cos(a),11+16*Math.sin(a),8,w,w,w,bronze);
      p(-6+16*Math.cos(a),11+16*Math.sin(a),11,w*.81,w*.78,w*.92,gold);
    }
    d(17,-17,9,24,15,23,ink);
    d(17,-17,15,25,6,24,gold);
    p(17,-17,18,15,6,15,teal);
    p(15,-19,21,5,2,4,cream);
  }),
  foundryBoss: form('监工的炉心提灯','Core Lantern',(p,b,d) => {
    d(0,0,6,48,11,42,ink);
    d(0,0,10,45,5,40,bronze);
    d(0,0,23,35,26,34,'#f37b38');
    p(0,12,20,20,22,14,gold);
    p(-2,17,19,9,14,6,glint);
    for(const s of sides) {
      b(s*17,5,24,5,32,5,ink);
      b(s*11,0,45,4,15,4,bronze);
    }
    d(0,0,36,45,6,39,ink);
    d(0,0,40,32,4,28,'#956145');
    b(0,0,52,26,5,7,ink);
    for(const x of [-7,0,7]) p(x,4,42,4,3,4,gold);
  }),
  frostMarshal: form('元帅的霜羽勋章','Frost Medal',(p,b,d) => {
    for(const s of sides) {
      b(s*9,-16,4,17,6,36,teal,s*.26);
      b(s*9,-16,7,7,3,36,sky,s*.26);
    }
    d(0,6,10,54,8,54,silver);
    d(0,6,14,48,5,48,'#33537a');
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3, x=Math.cos(a), y=Math.sin(a);
      b(x*11,6+y*11,18,24,4,4,sky,a);
      for(const s of sides) b(x*14+y*s*3,6+y*14-x*s*3,18,10,4,3,cream,a-s*.74);
    }
    p(0,6,20,14,9,14,glint);
    p(0,6,24,9,6,9,sky);
  }),
  ironGuard: form('统领的铁壁盾徽','Guard’s Crest',(p,b) => {
    b(0,-6,8,54,11,39,'#34433d');
    b(0,7,8,38,12,38,'#34433d',Math.PI/4);
    b(0,-6,14,50,6,35,gold);
    b(0,7,14,35,6,35,gold,Math.PI/4);
    b(0,-6,17,42,5,28,'#648573');
    b(0,7,17,29,5,29,'#648573',Math.PI/4);
    for(const s of sides) {
      p(s*18,-14,20,5,5,5,silver);
      p(s*18,4,20,5,5,5,silver);
      b(s*7,-4,21,20,4,6,cream,s*.56);
      b(s*7,6,21,20,4,6,cream,s*.56);
    }
  }),
  flameAce: form('王牌的飞行风镜','Ace Goggles',(p,b,d) => {
    p(0,-6,7,62,12,35,'#763829');
    p(0,-6,10,55,10,31,ruby);
    b(0,9,15,22,8,6,gold);
    for(const s of sides) {
      d(s*17,8,12,32,15,35,ink);
      d(s*17,8,19,31,5,33,gold);
      p(s*17,8,21,26,10,28,'#2c6c84');
      p(s*17-3,5,25,6,3,16,sky,.58);
      p(s*17-8,6,25,3,3,7,cream,.58);
    }
  }),
  radarWarden: form('雷达官的探测仪','Pocket Radar',(p,b,d) => {
    b(0,0,7,51,14,54,ink);
    b(0,0,13,48,7,50,'#47717c');
    d(0,-4,17,42,5,42,silver);
    d(0,-4,20,37,4,37,'#133d46');
    for(const r of [26,23]) d(0,-4,22,r,1,r,r===26?'#4b9d87':'#133d46');
    for(const a of [0,Math.PI/2]) b(0,-4,23,36,1,1.5,'#418771',a);
    b(6,-10,24,18,2,3,'#8be9a1',-.78);
    p(-9,3,24,5,4,5,'#87ffa3');
    p(13,-16,24,5,4,5,gold);
    for(const x of [-12,0,12]) d(x,19,18,7,4,6,x===0?ruby:gold);
  }),
  pharaohFalcon: form('法老的金翼圣甲虫','Winged Scarab',(p,b,d) => {
    for(const s of sides) {
      for(let i=0;i<4;i++) {
        const x=s*(21-i*1.9), y=-12+i*7, a=s*(-.52+i*.19);
        p(x,y,8,42-i*6,10,12,gold,a);
        p(x,y,12,33-i*6,6,7,i%2?teal:jade,a);
      }
      b(s*9,12,11,6,6,18,gold,-s*.31);
    }
    d(0,-22,9,19,8,19,gold);
    p(0,-22,13,13,7,13,ruby);
    p(0,1,13,29,15,43,gold);
    for(const s of sides) p(s*5,4,18,10,11,28,'#237486',-s*.11);
    p(0,-10,19,19,10,14,jade);
    p(-3,-12,23,5,3,4,glint);
  }),
};

export const KEEPSAKE_TEXT = Object.values(keepsakes).map(m=>m.title);

export function bossKeepsake(type:EnemyType | undefined) {
  return type ? (keepsakes as Partial<Record<EnemyType, ReturnType<typeof form>>>)[type] : undefined;
}

export function paintKeepsake(ctx:CanvasRenderingContext2D,c:Container,m:ReturnType<typeof form>) {
  ctx.save();
  ctx.translate(c.x,c.y);
  ctx.fillStyle='#42302f50';
  ctx.beginPath(); ctx.ellipse(1,4,33,21,0,0,Math.PI*2); ctx.fill();
  // Compress height into the northward axis, like a tiny cabinet projection.
  for(const [shape,x,y,z,w,h,d,col,yaw] of m.parts) {
    ctx.save();
    ctx.translate(x,y*.76-z*.57);
    ctx.rotate(yaw);
    ctx.fillStyle=col;
    const height=Math.hypot(.76*d,.57*h);
    if(shape==='block') ctx.fillRect(-w/2,-height/2,w,height);
    else { ctx.beginPath(); ctx.ellipse(0,0,w/2,height/2,0,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

