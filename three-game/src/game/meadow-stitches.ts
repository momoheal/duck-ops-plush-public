import type { SceneryProp } from './map';

type Part=(shape:'plushPanel'|'block'|'smooth'|'drum'|'bud'|'squarePyramid',
  x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  pitch?:number,opacity?:number,roll?:number)=>void;

const vanilla='#ffe5af', oak='#995538', peach='#fa9966', gold='#ffbf39';
const flowers=['#f4717a','#ffbf55','#ae8de1','#fff0bd'];
const tau=Math.PI*2;

function duck(part:Part,x:number,y:number,z:number) {
  part('smooth',x,y,z,46,38,34,vanilla);
  part('smooth',x-4,y+3,z+22,32,31,29,'#fff1ca');
  part('smooth',x-6,y+17,z+17,22,9,16,'#f49a39');
  for(const side of [-1,1]){
    part('smooth',x-4+side*8,y+15,z+26,5,6,5,'#4d3635');
    part('smooth',x+side*17,y+9,z,16,20,16,gold,0,1,side*.5);
  }
}

// Attach to the same roof and fade with it, never decompose the playable wall
// or close a door. Ribs on the conservatory meet the eight original arch segments.
export function meadowRoof(part:Part,barn:boolean,w:number,d:number,eaves:number,rise:number,t:number) {
  const top=eaves+rise, front=d/2+4, edge=w/2;
  const jade='#388b7c',mint='#d9fff0';
  if (barn) {
    const red='#af342b';
    // A weathercock duck on the slatted cupola.
    part('block',0,-16,top+17,87,73,76,vanilla);
    part('block',0,-16,top+6,98,17,80,oak);
    for(const side of [-1,1]) {
      part('block',side*34,22,top+31,9,43,9,'#fff4d3');
      part('block',side*43,-16,top+30,5,28,45,red);
    }
    part('block',0,23,top+31,51,34,5,red);
    for(let i=0;i<3;i++)part('block',0,28,top+20+i*11,50,5,7,peach);
    part('block',0,-16,top+55,108,12,98,'#f98953');
    part('squarePyramid',0,-16,top+80,113,51,104,red);
    part('drum',0,-16,top+105,9,24,9,oak);
    duck(part,0,-16,top+130);

    // Cross-braced loft windows and cream purlins around the central clock.
    for(const side of [-1,1]){
      const dx=side*116;
      part('block',dx,front,eaves+24,70,46,9,red);
      for(const s of [-1,1]){
        part('block',dx+s*31,front+4,eaves+24,7,43,7,vanilla);
        part('block',dx,front+6,eaves+24,62,6,6,vanilla,0,1,s*.5);
        part('block',dx,front+5,eaves+24+s*20,64,6,6,vanilla);
      }
    }
    const z=eaves+rise*.49;
    part('drum',0,front,z,85,16,85,oak,Math.PI/2);
    part('drum',0,front+7,z,75,15,75,gold,Math.PI/2);
    part('drum',0,front+15,z,63,8,63,'#ffefd0',Math.PI/2);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      part('bud',26*Math.cos(a),front+20,z+26*Math.sin(a),4,4,4,oak);
    }
    part('block',-7,front+21,z+5,20,5,4,oak,0,1,-.6);
    part('block',6,front+21,z+9,22,5,4,oak,0,1,.99);
    part('smooth',0,front+24,z,7,7,6,red);
    part('block',0,front,eaves+1,w-20,10,10,vanilla);
  } else {
    // Fabric greenhouse: turquoise glazing, framed vents and a scalloped ridge.
    const arch=(i:number)=>eaves+rise*Math.sin(i*Math.PI/8);
    for(let i=0;i<=8;i++){
      const x=w*(i/8-.5), z=arch(i), h=z-eaves;
      part('block',x,0,z+3,i===4?19:8,i===4?13:8,d+10,i===4?jade:mint);
      if(i===0||i===8) continue;
      part('block',x,front,eaves+h*.5,8,h+5,8,jade);
      part('block',x+1,front+4,eaves+h*.5,3,h,4,mint);
    }
    for(let i=0;i<8;i++){
      const dx=w*((i+.5)/8-.5),dh=arch(i+1)-arch(i),z=(arch(i)+arch(i+1))*.5;
      const roll=Math.atan2(dh,w/8), span=Math.hypot(dh,w/8);
      part('block',dx,front,z+3,span+3,10,9,mint,0,1,roll);
      for(let row=-2;row<=2;row++){
        if((i+row)%3!==0)continue;
        part('plushPanel',dx,row*d*.158,z+2,span-11,4,50,(row+i)%2?'#90ded2':'#65c3b9',0,1,roll);
        part('block',dx,-15+row*d*.158,z+6,span*.58,4,5,mint,0,1,roll);
      }
    }
    part('block',0,front,eaves+1,w-12,11,12,jade);
    part('block',0,front+3,eaves+33,w*.8,7,6,mint);
    // Two clumps of button flowers at the feet of the arch.
    for(const s of [-1,1]){
      for(let i=0;i<10;i++) {
        const dx=s*(edge-17-18*i), y=front+4, z=eaves+12+Math.sin(.88*i)*7;
        part('smooth',dx,y,z,33,26,25,i%2?'#54985c':'#86bb52');
        if(i%2===1) {
          part('smooth',dx,y+10,z+8,21,21,18,i%3?'#f890a2':'#ffe496');
          part('bud',dx,y+18,z+11,9,9,7,'#fff2bd');
        }
      }
    }
    const z=eaves+rise*.54;
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      part('smooth',26*Math.cos(a),front+10,z+26*Math.sin(a),38,21,23,i%2?'#ffebc5':'#ffcf6a',0,1,a);
    }
    part('drum',0,front+22,z,40,14,40,'#e79038',Math.PI/2);
    for(const dx of [-6,6])for(const dz of [-6,6])
      part('bud',dx,front+29,z+dz,6,6,4,'#974b31');
    // Vents sit on the apex, not floating above it.
    for(const side of [-1,1]) {
      const y=side*95;
      part('block',0,y,top,62,30,58,jade);
      for(const dx of [-18,0,18])part('block',dx,y+30,top+6,9,12,5,mint);
      part('smooth',0,y,top+20,75,20,70,mint);
      part('smooth',0,y,top+28,27,19,27,gold);
    }
  }
  // Drooping pennants leave the middle of the doorway open.
  for (const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(104+i*27),z=eaves-3-Math.sin(i*Math.PI/5)*13;
    part('block',x,front+4,z,30,4,4,oak,0,1,-s*Math.cos(i*Math.PI/5)*.25);
    part('block',x,front+5,z-7,17,14,6,[vanilla,peach,jade][i%3],Math.sin(t*1.7+i)*.14);
  }
}

export function meadowProp(part:Part,shadow:(w:number,d:number)=>void,
  kind:'cropBed'|'spool_tower'|'spool_bloom',x:number,y:number,t:number) {
  if(kind==='cropBed'){
    // A single wind wave travels across adjacent tufts, not across their origins.
    const flowering=x>1450;
    if(y>245 && y<625 && ((x>350&&x<850)||(x>1570&&x<2070))){
      part('block',0,0,9,181,18,94,oak);
      part('block',0,0,17,186,9,99,peach);
      part('block',0,0,20,173,8,88,'#705439');
    }
    for(let j=-1;j<=1;j++)for(let i=-3;i<=3;i++){
      const u=i*22+j*4,v=j*25+4*Math.sin(x+i*2.6),phase=.026*(x+u)+.018*(y+v);
      const lean=4*Math.sin(t*2.4+phase),z=19+5*Math.sin(phase*5)+(y>245 && y<625 && (x<850 || x>1570)?19:0);
      if(flowering){
        part('bud',u,v,z-11,29,24,26,i%2?'#49824a':'#76a84b');
        const color=flowers[Math.floor(Math.abs(phase*1.1+j))%4];
        for(let n=0;n<4;n++)part('bud',u+lean+6*Math.cos(n*tau/4),v+6*Math.sin(n*tau/4),z-2,13,10,13,color);
        part('bud',u+lean,v,z+2,10,9,10,'#ffdf69');
      }else{
        part('bud',u,v,z-10,20,23,21,i%2?'#d59236':'#eeb348');
        part('bud',u+lean*.5,v,z,11,23,12,'#fed267',0,1,-lean*.065);
        for(const side of [-1,1])
          part('bud',u+lean+side*4,v,z+5,7,17,10,side===1?'#ffe788':'#fbc455',0,1,-side*.5);
      }
    }
    return;
  }
  if(kind==='spool_tower'){
    // The farm stand has scalloped canvas and three trays of produce.
    shadow(124,110);
    part('block',0,0,7,114,14,102,oak);
    for(const dx of [-49,49])for(const dy of [-38,38])part('block',dx,dy,59,8,103,8,vanilla);
    part('block',0,0,23,104,28,86,'#ce8043');
    part('block',0,0,38,115,9,91,vanilla);
    part('block',0,44,22,61,21,5,'#928438');
    for(const dx of [-16,0,16])part('smooth',dx,47,23,12,12,6,'#fed773');
    for(let i=-3;i<=3;i++){
      const color=i%2?'#da5946':'#fff1be';
      part('block',i*18,0,110,19,12,120,color,.2);
      part('smooth',i*18,56,95,21,21,19,color);
    }
    for(let i=-1;i<=1;i++){
      part('block',i*33,3,45,30,9,56,oak);
      for(let j=-1;j<=1;j++)for(const s of [-1,1]){
        part('bud',i*33+s*7,j*15+3,53,16,17,16,['#e45236','#b2c851',gold][i+1]);
        part('bud',i*33+s*7,j*15+3,61,6,5,7,'#488453');
      }
    }
    duck(part,0,-4,132);
    return;
  }
  // A felt sunflower and a small bumblebee that loops in for pollen.
  shadow(78,75);
  part('drum',0,0,13,66,27,66,'#b7533f');
  part('drum',0,0,25,76,12,76,peach);
  part('drum',0,0,32,63,5,63,oak);
  part('drum',0,0,64,14,67,14,'#5f9047');
  for(const side of [-1,1])part('smooth',side*18,0,53+side*7,49,21,28,side===1?'#99b944':'#6c9c40',0,1,side*.56);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    part('smooth',30*Math.cos(a),-10*Math.sin(a),99+27*Math.sin(a),39,24,24,i%2?'#ffbd32':'#ffe865',0,1,a);
  }
  part('smooth',0,7,104,50,46,31,'#ae5c32',-.3);
  for(const s of [-1,1]) {
    part('bud',s*9,20,109,6,7,6,'#442a2c');
    part('bud',s*14,19,102,8,5,6,'#ff977f');
  }
  const u=34*Math.cos(t*1.63+x),v=24+15*Math.sin(t*1.63+x),z=135+9*Math.cos(t*2.55+y);
  part('smooth',u,v,z,30,21,21,gold);
  for(const s of [-1,1]){
    part('smooth',u+5*s,v,z,6,21,21,'#694139');
    part('smooth',u+6*s,v-2,z+11,12,16,7,'#fff4d9',0,1,-s*(.65+.28*Math.sin(17*t)));
  }
  part('bud',u+11,v+7,z+2,4,4,4,'#3b2e35');
}

// The original Canvas path doesn't know the three bespoke prop kinds.
export function drawMeadowProp(c:CanvasRenderingContext2D,p:SceneryProp,time:number) {
  if (p.kind!=='spool_bloom' && p.kind!=='spool_tower' && p.kind!=='cropBed') return false;
  const dot=(x:number,y:number,r:number,color:string)=>{
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  };
  c.save(); c.translate(p.x,p.y); c.rotate(p.rot); c.scale(p.scale,p.scale);
  if(p.kind==='spool_bloom'){
    dot(0,6,37,oak);
    for(let i=0;i<10;i++)dot(29*Math.cos(i*tau/10),29*Math.sin(i*tau/10)-10,14,i%2?gold:vanilla);
    dot(0,-10,23,oak);
    for(const s of [-1,1])dot(s*8,-13,3,vanilla);
    dot(Math.sin(time)*37,-31,9,gold);
  }else if(p.kind==='spool_tower'){
    c.fillStyle=oak; c.fillRect(-56,-51,112,105);
    for(let i=-3;i<=3;i++){
      c.fillStyle=i%2?'#de6756':vanilla;c.fillRect(i*17-9,-60,18,64); dot(i*17,4,9,c.fillStyle);
      dot(i*15,29,8,flowers[(i+3)%4]);
    }
  }else{
    for(let j=-1;j<=1;j++)for(let i=-3;i<=3;i++)
      dot(22*i+3*Math.sin(time*2+i*.6),j*24,7,p.x>1450?flowers[(i+3)%4]:gold);
  }
  c.restore();
  return true;
}
