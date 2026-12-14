/** 金羽步行街: felt paving, eight signed shopfronts and an open-air royal atrium. */
import type { Floor, GameMap } from './map';

const ivory='#fff1ca', navy='#363449', gilt='#f0af53', plum='#844365', jade='#447b78';
const shops: Record<string,[string,string,string]> = {
  '麦香面包房':['#b65a3e','#f4c786','loaf'], '琥珀钟表店':['#4d7180','#f2d6a8','clock'],
  '花芽花铺':['#468778','#ffc3af','bloom'], '可可咖啡馆':['#815048','#eab078','mug'],
  '绒线裁缝铺':['#91628c','#ffdca1','button'], '糖果百货':['#d2657c','#b6eee0','candy'],
  '薄荷书屋':['#367a7e','#acd8ba','book'], '纽扣帽店':['#9b5549','#f1c085','hat'],
};
type Ctx=CanvasRenderingContext2D;
function oval(c:Ctx,x:number,y:number,a:number,b:number,col:string,turn=0){
  c.beginPath();c.ellipse(x,y,a,b,turn,0,Math.PI*2);c.fillStyle=col;c.fill();
}
function path(c:Ctx,pts:number[],w:number,col:string,dash:number[]=[]){
  c.beginPath();c.setLineDash(dash);c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();c.setLineDash([]);
}
function rosette(c:Ctx,x:number,y:number,r:number,base:string){
  oval(c,x,y,r,r,base);oval(c,x,y,r-6,r-6,ivory);oval(c,x,y,r-10,r-10,base);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    oval(c,x+Math.cos(a)*r*.51,y+Math.sin(a)*r*.51,r*.21,r*.114,i%2?'#f3b774':ivory,a);
  }
  oval(c,x,y,r*.21,r*.21,gilt);
}
export function paintPromenade(c:Ctx,map:GameMap){
  c.save();c.lineCap='round';c.lineJoin='round';
  // Paving uses author coordinates; the roads themselves come from the final navigation map.
  c.translate(350,250);
  for(const [x,y,w,h] of [[273,550,1895,495],[756,425,984,795],[340,1020,1620,225]]){
    c.fillStyle='#deb18d';c.fillRect(x,y,w,h);
    for(let j=0;j<h/46;j++)for(let i=0;i<w/46;i++){
      c.fillStyle=(i+j)%2?'#f0d1ab':'#ebc49f';
      c.fillRect(x+i*46,y+j*46,Math.min(w-i*46,44),Math.min(h-j*46,44));
    }
  }
  // Garden path along the north facade and a second south arcade.
  path(c,[880,505,880,526,1600,526,1600,680],70,'#9c695d');
  path(c,[880,505,880,526,1600,526,1600,680],59,'#edcaa0');
  path(c,[880,505,880,526,1600,526,1600,680],5,'#ae7160',[8,13]);
  c.translate(-350,-250);
  for(const [i,points] of map.roads.entries()){
    const main=i===0||i===1, w=main?142:i===2?100:Math.min(76,map.roadWidths?.[i]??66);
    path(c,points,w+7,'#865954');path(c,points,w,main?'#5e8c83':'#ae7263');
    path(c,points,w-12,ivory);path(c,points,w-18,main?'#d89672':'#da9d7f');
    if(w>34)path(c,points,w-31,main?'#f0c693':'#eec4a1');
    if(main||i===2)path(c,points,5,'#ae6c60',[7,12]);
  }
  for(const [x0,x1] of [[664,1178],[2010,2430]]){
    for(const k of [-1,1]){
      path(c,[x0,1010+k*90,x1,1010+k*90],9,'#a36355',[30,8]);
      path(c,[x0,1010+k*90,x1,1010+k*90],4,'#fff1c9',[25,13]);
    }
  }
  for(const [x,y,r] of [[910,1010,53],[1230,1010,58],[1950,1010,58],[2262,1010,53],[1586,1344,39]]){
    rosette(c,x,y,r,jade);
  }
  for(const f of map.floors){
    if(!f.roofed)continue;
    for(const d of f.doors??[]){
      const {x,y,width}=d;
      if(d.horizontal)path(c,[x-width*.41,y,x+width*.41,y],12,ivory);
      else path(c,[x,y-width*.41,x,y+width*.41],12,ivory);
    }
  }
  c.restore();
}
export function paintQueenCourt(c:Ctx,f:Floor){
  c.save();c.translate(f.x+f.w/2,f.y+f.h/2);
  const x=f.w/2,y=f.h/2;
  c.beginPath();c.rect(-x,-y,f.w,f.h);c.clip();
  c.fillStyle='#b07b68';c.fillRect(-x,-y,f.w,f.h);
  for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
    c.fillStyle=(i+j)%2?'#f3d5b3':'#ebc397';c.fillRect(i*52-25,j*52-25,50,50);
  }
  c.lineJoin='round';c.lineCap='butt';
  for(const pts of [[-x,-24,x,-24],[0,-y,0,y]]){
    path(c,pts,116,plum);path(c,pts,106,gilt);path(c,pts,99,'#a54669');
    path(c,pts,81,'#bd5672');path(c,pts,4,'#ffe7a7',[6,11]);
  }
  for(const k of [-1,1])for(const m of [-1,1])rosette(c,k*162,m*122,44,'#6c9a8e');
  rosette(c,0,-24,84,plum);
  c.restore();
}
export function paintShop(c:Ctx,f:Floor){
  const palette=shops[f.name];if(!palette)return;
  const [a,b]=palette;
  c.save();
  for(let i=0;i<16;i++){
    c.fillStyle=i%2?a:b;c.fillRect(f.x+f.w*i/16,f.y,f.w/16,14);
  }
  c.restore();
}

// The eye looks through a split seam. A short eyelid close every 5.6 seconds, no flash.
export function peek(time:number){
  const dt=(time+.55)%5.6;
  return {eye:Math.min(1,.06+Math.abs(dt-.26)*5.6),look:1.1*Math.sin(time*.95)};
}
type Shape='smooth'|'round'|'plushPanel'|'drum'|'block'|'pine';
type EggPart=(s:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,pitch?:number,opacity?:number,roll?:number)=>void;
export function showEggEye(time:number,part:EggPart){
  const {eye,look}=peek(time);
  // Keep a fine embroidered split on the shell, not a wide black mask.
  for(const side of [-1,1]){
    for(const [x,y,z,a] of [[23,20,86,.47],[17,25,84,-.46],[12,28,85,.32]])
      part('block',side*x,y,z,9,2.7,3,navy,0,1,side*a);
    for(let i=0;i<3;i++)part('block',side*(14+i*4),27-i*2,84+i,2,5,2.5,ivory,0,1,side*.49);
  }
  part('smooth',0,29,84,25,3+15*eye,8,navy);
  if(eye>.16){
    part('smooth',0,31,84,21,14*eye,7,'#fff6e0');
    part('smooth',look,34,85,12.5,13*eye,6,'#229c99');
    part('smooth',look,36,85,8.5,10*eye,5,'#22243a');
    part('smooth',look-2,38,85+2.5*eye,3.4,3.4*eye,2,'#fffefa');
    part('smooth',look+2,38.5,85-1.6*eye,1.8,1.8*eye,1.7,'#b3f2dc');
  }
}
export function paintEggEye(c:Ctx,time:number){
  const {eye,look}=peek(time);
  path(c,[-24,-18,-18,-22,-12,-18,11,-19,16,-17,23,-21],2,navy);
  oval(c,0,-19,10.5,1.3+6*eye,navy);
  if(eye>.16){
    oval(c,0,-19,8.7,5.7*eye,ivory);
    oval(c,look,-19,5.3,5.5*eye,'#22828a');
    oval(c,look,-19,3.7,4.2*eye,navy);
    oval(c,look-1.5,-19-1.9*eye,1.4,1.4*eye,ivory);
  }
}

type Stamp=(s:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  angle:number,alpha:number,pitch:number,roll:number)=>void;
export function showQueenHouse(f:Floor,open:boolean,stamp:Stamp){
  const royal=f.name==='鸭后别墅', palette=shops[f.name];
  if(!royal&&!palette)return false;
  const cx=f.x+f.w/2,cy=f.y+f.h/2,w=f.w+36,d=f.h+36;
  const draw=(s:Shape,x:number,y:number,z:number,a:number,b:number,depth:number,c:string,roll=0,pitch=0)=>
    stamp(s,cx+x,cy+y,z,a,b,depth,c,0,1,pitch,roll);
  const panel=(x:number,y:number,z:number,a:number,b:number,depth:number,c:string,roll=0)=>
    draw('plushPanel',x,y,z,a,b,depth,c,roll);
  const round=(x:number,y:number,z:number,a:number,b:number,depth:number,c:string,roll=0)=>
    draw('smooth',x,y,z,a,b,depth,c,roll);
  const pearl=(x:number,y:number,z:number,r:number,c:string)=>round(x,y,z,r,r,r,c);
  const pane=(x:number,y:number,z:number,span:number,col:string)=>{
    panel(x,y,z,span,51,10,col);
    panel(x,y+5,z,span-10,42,10,'#8bc6c4');
    panel(x,y+10,z,5,43,5,ivory);
    panel(x,y+10,z+4,span-11,4,5,ivory);
    panel(x,y+9,z-24,span+7,7,13,gilt);
  };
  if(royal){
    // Four full doors and a visible atrium: the roof never covers the queen or her egg.
    const north=-d/2+7;
    if(open){
      for(const side of [-1,1]){
        const x=side*172;
        panel(x,north,38,180,76,18,plum);
        panel(x,north+1,78,183,10,27,gilt);
        for(let j=-1;j<=1;j++){
          pane(x+49*j,north+9,40,39,'#cc745d');
          pearl(x+49*j,north+8,78,9,ivory);
        }
        for(const k of [-1,1]){
          round(x+79*k,north+13,43,17,86,22,'#be5267',.12*k);
          round(x+79*k,north+16,27,22,10,24,gilt);
        }
      }
      return true;
    }
    const rose='#c87470',cream='#ffdeb2',roof='#376e79',dark='#38555c';
    const tower=(u:number,v:number,height:number)=>{
      draw('drum',u,v,height/2,72,height,66,cream);
      draw('drum',u,v,12,79,21,72,rose);
      draw('drum',u,v,height,86,13,83,gilt);
      round(u,v,height+24,82,40,82,roof);
      draw('pine',u,v,height+42,64,53,59,dark);
      pearl(u,v,height+66,18,gilt);
      round(u,v+32,height*.57,28,42,14,dark);
      round(u,v+38,height*.57,18,32,11,'#ffca77');
    };
    for(const side of [-1,1]){
      const u=side*170;
      panel(u,north,53,180,104,53,cream);
      panel(u,north,104,196,16,78,rose);
      panel(u,north,119,195,24,69,roof);
      panel(u,north,136,170,17,46,dark);
      round(u,north+20,131,54,44,22,cream);
      round(u,north+28,131,37,32,15,dark);
      round(u,north+35,131,25,23,10,'#ffca76');
      panel(u,north+39,131,4,25,5,ivory);
      panel(u,north+39,131,24,4,5,ivory);
      for(let k=-1;k<=1;k++)pane(u+48*k,north+28,54,39,rose);
      tower(side*236,north+8,120);
      panel(side*262,-134,42,21,84,113,cream);
      panel(side*262,106,42,21,84,172,cream);
      panel(side*262,-134,88,35,14,116,roof);
      panel(side*262,106,88,35,14,176,roof);
      const y=d/2-8;
      panel(u,y,35,179,70,24,cream);
      panel(u,y,73,190,17,39,roof);
      for(const k of [-1,1])pane(u+k*31,y+14,37,43,rose);
      tower(side*238,y-6,74);
      draw('drum',side*89,y,45,22,90,24,rose);
      pearl(side*89,y,98,23,gilt);
      draw('drum',side*90,north,64,23,128,24,rose);
      for(const k of [-1,1]){
        panel(side*89,north,115+k*8,30,6,29,gilt);
      }
    }
    // Arched lintel and a stitched gold crown, leaving the north passage physically free.
    panel(0,north,119,192,27,49,rose);
    panel(0,north,139,202,17,60,roof);
    round(0,north+7,157,146,75,46,dark);
    round(0,north+18,157,126,67,37,plum);
    panel(0,north+38,151,72,16,13,gilt);
    for(const k of [-1,0,1]){
      draw('pine',k*24,north+38,166,29,k===0?43:34,12,gilt,-k*.18);
      pearl(26*k,north+38,k===0?188:182,11,ivory);
    }
    pearl(0,north+46,153,13,'#6cdad0');
    return true;
  }
  if(open)return true;
  const [accent,cream,motif]=palette;
  // A narrow front parapet carries a unique shop emblem; felt ribs and scallops read at map scale.
  const front=d/2-5;
  panel(0,0,48,w+2,37,d+4,cream);
  panel(0,0,68,w+16,17,d+17,accent);
  panel(0,-7,81,w-23,20,d-34,cream);
  panel(0,-7,93,w-41,10,d-54,accent);
  for(let i=-2;i<=2;i++)panel(w*i*.15,-7,98,6,6,d-63,cream);
  const count=Math.max(9,Math.floor(w/26)|1),stripe=w/count;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*stripe,col=i%2?ivory:accent;
    draw('plushPanel',x,front+8,76,stripe+1,13,54,col,0,.35);
    round(x,front+30,65,stripe+1,20,11,col);
  }
  for(const side of [-1,1]){
    pane(side*(w/2-46),front,31,64,accent);
    panel(side*(w/2-9),front,36,12,72,13,accent);
  }
  const y=front-9,z=115;
  round(0,y,z,122,88,28,accent);round(0,y+7,z,108,75,26,ivory);
  const icon=(x:number,h:number,a:number,b:number,col:string,roll=0)=>round(x,y+23,z+h,a,b,12,col,roll);
  if(motif==='loaf'){
    icon(0,0,77,37,'#cd773c',.12);
    for(let i=-1;i<=1;i++)round(i*16,y+29,z+5+i*2,7,20,5,ivory,-.44);
  }else if(motif==='bloom'){
    for(let i=0;i<6;i++)icon(Math.cos(i*1.047)*18,Math.sin(i*1.047)*18,24,24,'#ec8397');
    pearl(0,y+31,z,21,gilt);
  }else if(motif==='button'||motif==='clock'){
    icon(0,0,60,60,accent);
    if(motif==='clock'){
      panel(0,y+31,z+9,5,20,6,ivory);panel(8,y+31,z-3,20,5,6,ivory,-.3);
      pearl(0,y+35,z,9,gilt);
    }else for(const a of [-1,1])for(const b of [-1,1])pearl(a*8,y+31,z+b*8,10,ivory);
  }else if(motif==='mug'){
    icon(20,0,27,21,accent);panel(-3,y+29,z,43,30,11,accent);panel(0,y+25,z-19,66,7,11,gilt);
    for(const k of [-1,1])round(k*8,y+26,z+22,5,12,6,gilt,.26);
  }else if(motif==='book'){
    for(const side of [-1,1]){
      panel(side*16,y+23,z,32,41,12,accent,side*.16);
      for(let j=-1;j<=1;j++)panel(side*16,y+31,z+j*8,20,3,4,ivory,side*.16);
    }
  }else if(motif==='candy'){
    for(const k of [-1,1])icon(k*26,0,22,32,'#7fcdbb',k*.25);
    pearl(0,y+24,z,44,accent);pearl(-7,y+43,z+7,11,ivory);
  }else{
    icon(0,5,46,38,accent);panel(0,y+28,z-7,48,9,13,gilt);icon(0,-12,79,13,accent);
  }
  return true;
}
