import type { Game } from './game';
import { blackSailMotion, BLACK_SAIL_DEBRIS, type BlackSailSection } from './plush-black-sail-sink';

type HullPiece = 'block' | 'plushPanel' | 'round' | 'drum';
type Place = (shape: HullPiece, x: number, y: number, z: number, w: number, h: number, d: number, color: string,
  yaw?: number, pitch?: number, roll?: number, section?: BlackSailSection) => void;

const night='#211e39', indigo='#343051',
  brass='#df913c', honey='#ffd674', ivory='#ffefcb', tan='#e9bc7b',
  red='#db414a', cherry='#9f3549', brown='#6a3543', coral='#e76b5a', jade='#227885';

function loom(place:Place, id:BlackSailSection) {
  const pad=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0,p=0)=>
    place('plushPanel',x,y,z,w,h,d,color,0,p,r,id);
  const board=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0)=>
    place('block',x,y,z,w,h,d,color,0,0,r,id);
  const dot=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0,p=0)=>
    place('round',x,y,z,w,h,d,color,0,p,r,id);
  const line=(x:number,z:number,a:number,b:number,y:number,size:number,color:string)=>
    pad((x+a)/2,y,(z+b)/2,Math.hypot(a-x,b-z)+1,size,size,color,Math.atan2(b-z,a-x));
  return {pad,board,dot,line};
}
type Tools=ReturnType<typeof loom>;

/** Separate half-keels all the way up to the deck lip. No single piece of
 * hull joins the halves after they part. The stem and transom rise in steps. */
function halfDeck({board,pad,dot,line}:Tools,side:-1|1,close:boolean) {
  const aft=side<0;
  board(side*30,0,9,63,25,54,brown);
  board(side*30,0,20,63,23,64,cherry);
  board(side*30,0,27,64,16,65,indigo);
  board(side*30,0,34,64,5,68,brass);
  board(side*30,0,36,64,5,63,tan);
  pad(side*62,0,25,37,36,58,cherry,.42*side);
  pad(side*67,0,34,36,20,54,indigo,.44*side);
  pad(side*65,0,42,40,6,56,honey,.39*side);
  pad(side*65,0,44,36,4,51,tan,.4*side);
  pad(side*31,32,19,63,2.8,4,brass);
  pad(side*30,31,36,63,3.8,4,honey);
  for (const i of [0,1,2]) {
    const x=side*(10+i*19);
    pad(x,32,26,14.5,14,5,brass);
    pad(x,34,26.5,11.5,10.5,3,night);
    if(close)dot(x-1,35.7,27,6,5,2,'#548596');
    if(close)dot(x-2.3,36.7,28.5,3,2,1,ivory);
  }
  // Fine guardrail, stanchions and hand-sewn deck seams.
  for (const i of [0,1,2,3])pad(side*(3+i*14),24,42,2.5,13,3,brown);
  pad(side*25,24,48,48,3,4,honey);
  if(close)for (const y of [8,15])pad(side*24,y,39,45,.8,1.3,brass);
  line(46*side,36,78*side,49,26,4,honey);
  if(aft) {
    // Tall stern gallery with casement windows and a double terrace.
    board(-63,-1,55,40,26,45,brown);
    pad(-64,-2,68,46,7,51,brass);
    pad(-64,-2,71,48,6,52,jade);
    for(const x of [-76,-64,-52]){
      pad(x,22,56,10,17,5,night);
      pad(x,24,57,7,13,4,honey);
      if(close)pad(x,26,58,8,2,1.2,'#a45339');
    }
    pad(-65,24,48,43,4,4,brass);
    for (const x of [-84,-44]) {
      pad(x,21,65,3.5,22,4,brown);
      dot(x,21,76,7,8,7,honey);
    }
    pad(-64,21,72,42,4,4,red);
    if(close)for(const x of [-76,-67,-58,-49])pad(x,21,84-6,3,7,3,brass);
    pad(-65,21,81,42,3.4,3,honey);
  } else {
    // Raked bowsprit and gold toy duck in a tiny tricorn.
    line(55,41,107,73,0,5,brown);
    line(72,28,106,72,0,2.5,brass);
    dot(107,0,73,7,7,7,honey);
    pad(74,9,54,19,11,17,red,.22);
    dot(79,9,65,24,25,23,'#ffd34d');
    dot(89,15,62,16,8,11,'#ff8d38');
    dot(83,19.6,68,4.4,5,3.6,night);
    dot(77,20,64,5,3,2,'#f78966');
    dot(77,9,75,24,6,24,night);
    pad(77,9,78,16,9,15,indigo);
    for(const s of [-1,1])pad(77+s*8,16,77,12,4,5,brass,s*.42);
    dot(77,17,79,5,5,3,ivory);
  }
}

/** Upholstered vertical cloth gores: the middle billows, outer corners turn
 * down. All trim, the cord and the appliqué ride their own mast. */
function sail(t:Tools,x:number,y:number,z:number,w:number,h:number,cloth:string,edge:string,
              gust:number,close:boolean,main=false) {
  const angle=-.47, c=Math.cos(angle),s=Math.sin(angle);
  const depth=main?11:7;
  const clothTop=z+h*.5*c, yardY=y+h*.5*s;
  const belly=main?4+gust:3+gust*.7;
  const k=main?7:5, span=w/k;
  t.pad(x,y, z,w*.96,h*.9,depth*.75,cloth,0,angle);
  for(let i=0;i<k;i++) {
    const a=2*i/(k-1)-1, u=x+(i-(k-1)/2)*span;
    const offset=belly*(1-a*a);
    const drop=2.5*a*a;
    t.pad(u,y+c*offset,z-s*offset-drop,span*1.34,h+drop,depth,
      main&&Math.abs(a)>.8?indigo:cloth,a*.085,angle);
    if(close || main){
      const v=-h*.48-drop;
      t.pad(u,y+s*v+c*(offset+depth*.45),z+c*v-s*(offset+depth*.45),span*1.22,3.2,3,edge,-a*.15,angle);
    }
  }
  t.pad(x,yardY,clothTop+1.6,w+8,4.4,5,brown);
  for(const dir of [-1,1]){
    t.dot(x+dir*(w*.5+3),yardY,clothTop+1.6,5.5,5.5,5.5,honey);
    if(close&&main)for(const v of [-15,-6,3,12,21]) {
      t.pad(x+dir*w*.429,y+s*v+c*5.75,z+c*v-s*5.75,1.7,4,1.7,ivory,0,angle);
    }
  }
  if(!main)return;
  const motif = (round:boolean,u:number,v:number,n:number,ww:number,hh:number,dd:number,tint:string,r=0)=>{
    const dep=n+belly;
    (round?t.dot:t.pad)(x+u,y+s*v+c*dep,z+c*v-s*dep,ww,hh,dd,tint,r,angle);
  };
  // Soft pirate's face; cross stitches under the beak read like crossed bones.
  for(const dir of [-1,1])motif(false,0,-16,6,36,3.2,2,tan,dir*.27);
  motif(true,0,1,6,38,33,9,ivory);
  motif(true,-8,1,10.6,4.8,6,2,night);
  motif(true,-9,2.4,11.8,1.7,1.7,1,ivory);
  motif(true,-12,-4,10,5,3,1.5,'#ff9690');
  motif(false,8,4,10,21,3.4,2,night,.48);
  motif(true,8,0,11.2,12,12,4,night);
  motif(true,0,-6,10.7,16,8,5,'#f18636');
  motif(true,0,-5,12.1,16.7,6,3,'#ffb343');
  motif(true,-1,12,8.9,34,14,7,red,.12);
  motif(false,-1,9,12,35,4.3,3,cherry,.12);
  motif(true,16,12,10,9,9,5,coral);
  motif(false,20,16,10,11,4.5,3,red,.66);
  if(close)for(const [u,v] of [[-10,13],[0,15],[8,16]])motif(true,u,v,12.6,3,3,1.6,ivory);
}

export function stampBlackSail(place: Place,time:number,zoom:number) {
  const stern=loom(place,'stern'),bow=loom(place,'bow'),rig=loom(place,'rig'),wake=loom(place,'wake');
  const gust=Math.sin(time*2.2),wave=Math.sin(time*3.5),close=zoom>=.78;
  halfDeck(stern,-1,close);
  halfDeck(bow,1,close);

  // Three independent spars, raised fore and mizzen sails, and fore stays.
  stern.line(-52,41,-60,145,-16,5,brown);
  stern.line(-60,139,-88,72,-16,2.6,brass);
  bow.line(52,36,44,137,-12,5,brown);
  bow.line(44,131,106,73,-12,2.9,brown);
  bow.line(43,121,76,42,-17,2.2,brass);
  rig.line(3,35,-4,177,-15,6,brown);
  rig.line(-3,166,-37,43,-16,2.5,brown);
  rig.line(-3,166,39,41,-16,2.5,brown);
  // Little striped pennants; the stays leave the hull with their own mast.
  for(const part of [stern,bow]) {
    const aft=part===stern;
    const x=aft?-57:47,top=aft?137:132;
    sail(part,x,-8,aft?104:85,aft?39:43,aft?34:40,ivory,red,gust,close);
    sail(part,x-2,-12,aft?132:117,aft?28:31,aft?17:21,aft?red:jade,honey,-gust,close);
    part.dot(x-3,-14,top+(aft?8:5),7,7,7,honey);
    part.pad(x-12,-14,top+(aft?2:0),17,6,3,red,.13+wave*.06);
  }
  sail(rig,-1,0,91,63,53,night,honey,gust,close,true);
  sail(rig,-2,-11,137,45,27,ivory,cherry,-gust,close);
  // Lovingly patched black swallowtail over the mainmast.
  rig.dot(-4,-15,178,7,7,7,honey);
  rig.pad(-15,-15,167,22,14,4,night,.05);
  for(const s of [-1,1])rig.pad(-30,-15,168+s*4+wave*2,15,6,4,night,-s*.26-wave*.07);
  rig.dot(-14,-12.5,169,8.5,8,2.5,ivory);
  if(close) for(const s of [-1,1])rig.dot(-14+2*s,-11,170,1.8,2,1,night);
  for(const s of [-1,1])rig.pad(-14,-12,164,12,2,2,ivory,.29*s);
  for(const s of [-1,1])for(let i=0;i<4;i++) {
    const x=s*(69+i*5),y=18-i*6,k=1+Math.sin(time*2.6+i)*.15;
    wake.dot(x,y,1.8,15*k,4,11*k,i%2?'#bde2db':'#e3f6de');
  }
}

/** No WebGL: flat paper-theatre interpretation with the same breakup clock. */
export function paintBlackSail(ctx:CanvasRenderingContext2D,ship:NonNullable<Game['pirateShip']>,time:number) {
  if(ship.sunk>=1)return;
  const part=(section:BlackSailSection,paint:()=>void)=>{
    const q=blackSailMotion(section,ship.sunk,time);
    if(q.alpha<=.04)return;
    const hinge=section==='rig'?31:14;
    ctx.save();
    const sign=Math.cos(ship.heading)<0?-1:1;
    ctx.translate(ship.x+q.x*sign,ship.y+q.y-q.z-hinge);
    ctx.scale(sign,1);ctx.rotate(-q.roll+q.yaw*.45);
    ctx.translate(0,hinge);ctx.globalAlpha*=q.alpha;
    paint();ctx.restore();
  };
  const pad=(x:number,y:number,w:number,h:number,col:string)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x-w*.5,y-h*.5,w,h,Math.min(5,w*.45,h*.45));ctx.fill();
  };
  const dot=(x:number,y:number,w:number,h:number,col:string)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,w*.5,h*.5,0,0,Math.PI*2);ctx.fill();
  };
  const thread=(x:number,y:number,a:number,b:number,col:string,n:number)=>{
    ctx.strokeStyle=col;ctx.lineWidth=n;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  };
  const sheet=(x:number,y:number,w:number,h:number,col:string,hem:string)=>{
    ctx.beginPath();ctx.moveTo(x-w/2,y-h/2);
    ctx.quadraticCurveTo(x,y-h/2-3,x+w/2,y-h/2);
    ctx.quadraticCurveTo(x+w*.37,y,x+w*.55,y+h*.5);
    ctx.quadraticCurveTo(x,y+h*.32,x-w*.55,y+h*.5);
    ctx.quadraticCurveTo(x-w*.37,y,x-w/2,y-h*.5);ctx.fillStyle=col;ctx.fill();
    ctx.strokeStyle=hem;ctx.lineWidth=2.3;ctx.stroke();
    thread(x-w*.58,y-h*.5,x+w*.58,y-h*.5,brown,3);
  };
  part('wake',()=>{
    for(const s of [-1,1])for(let i=0;i<4;i++)dot(s*(71+i*5),10-i*4,16,6,ivory);
  });
  for(const side of [-1,1])part(side===-1?'stern':'bow',()=>{
    ctx.save();ctx.scale(side,1);
    ctx.beginPath();ctx.moveTo(-.5,-18);ctx.lineTo(48,-18);ctx.lineTo(82,-29);
    ctx.quadraticCurveTo(82,20,49,23);ctx.lineTo(-.5,23);ctx.fillStyle=cherry;ctx.fill();
    ctx.beginPath();ctx.moveTo(-.5,-13);ctx.lineTo(47,-13);ctx.lineTo(79,-21);
    ctx.lineTo(65,8);ctx.lineTo(-.5,8);ctx.fillStyle=indigo;ctx.fill();
    thread(-.5,-13,48,-13,honey,3);thread(48,-13,80,-22,honey,3);
    for(const x of [11,31,51]){pad(x,-2,13,13,brass);pad(x,-2,9,9,night);}
    ctx.restore();
    const aft=side<0, m=aft?-54:48;
    thread(m,-17,m-5,aft?-113:-103,brown,5);
    if(aft){
      pad(-61,-34,41,28,brown);pad(-61,-47,46,6,jade);
      for(const x of [-74,-61,-48])pad(x,-33,8,13,honey);
      thread(-59,-110,-84,-49,brass,2);
    }else{
      thread(44,-102,105,-51,brown,2);
      thread(59,-17,106,-51,brown,4);
      dot(78,-39,24,25,honey);dot(88,-37,16,7,coral);
      dot(82,-42,4,5,night);pad(77,-49,25,5,indigo);pad(77,-53,15,7,indigo);
    }
    sheet(m,aft?-69:-57,37,32,ivory,red);
    sheet(m-3,aft?-98:-86,29,18,aft?red:jade,honey);
  });
  part('rig',()=>{
    thread(3,-18,-4,-142,brown,5);
    sheet(-1,-66,61,53,night,honey);sheet(-2,-110,42,23,ivory,cherry);
    dot(0,-66,35,29,ivory);dot(-8,-67,5,6,night);dot(7,-67,12,12,night);
    thread(1,-61,17,-74,night,2);
    dot(0,-60,15,7,'#ff9946');pad(-1,-77,34,9,red);dot(17,-76,8,8,coral);
    pad(-18,-133,28,13,night);dot(-17,-133,8,8,ivory);dot(-4,-142,5,5,honey);
  });
  if(ship.sunk>0){
    const p=ship.sunk,span=Math.sin(p*Math.PI);
    ctx.save();ctx.translate(ship.x,ship.y);ctx.globalAlpha*=span;
    for(const bit of BLACK_SAIL_DEBRIS){
      const x=Math.cos(bit.a)*bit.d*p, y=Math.sin(bit.a)*bit.d*p*.65;
      dot(x,y,bit.w*1.4,6,'#dcfcf4');pad(x,y-bit.h*span,bit.w,7,bit.c);
    }
    ctx.restore();
  }
  if(ship.hp>0){
    ctx.save();ctx.translate(ship.x,ship.y);
    ctx.fillStyle=ivory;ctx.fillRect(-60,34,120,12);
    ctx.fillStyle=night;ctx.fillRect(-58,36,116,8);
    ctx.fillStyle='#ff876b';ctx.fillRect(-56,38,112*ship.hp/ship.maxHp,4);ctx.restore();
  }
  if(ship.puff&&ship.puff.duration>0){
    const p=ship.puff;
    ctx.save();ctx.fillStyle='rgba(254,113,69,.25)';ctx.strokeStyle='#ff813f';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(p.x,p.y,54,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#fff3c2';ctx.beginPath();ctx.arc(p.x,p.y,54,0,Math.PI*2*(1-p.left/p.duration));ctx.stroke();ctx.restore();
  }
}
