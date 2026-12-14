/**
 * 缝影鬼屋 · 被偷走的月亮
 * Use a single set of footprints for the collision grid, felt scenery and Canvas.
 * Local coordinates are relative to the centre of the existing monster shell.
 */
import type { Floor, GameMap } from './map';

const fixtures = [
  { piece:'west', x:-67, y:-55, w:22, d:104 },
  { piece:'east', x:66, y:52, w:24, d:110 },
  { piece:'booth', x:5, y:-93, w:122, d:28 },
  { piece:'mirror', x:122, y:-95, w:110, d:24 },
  { piece:'box', x:-151, y:84, w:54, d:46 },
] as const;

export function furnishHaunt(map: GameMap, mask: number): GameMap {
  const floor=map.floors.find(f=>f.name==='缝影鬼屋');
  if(!floor) return map;
  const cx=floor.x+floor.w/2, cy=floor.y+floor.h/2;
  let id=map.solids.reduce((highest,s)=>Math.max(highest,s.id),-1)+1;
  for(const {x,y,w,d} of fixtures){
    map.solids.push({id:id++, t:0, x:cx+x-w/2, y:cy+y-d/2, w,h:d,r:0,
      f:mask,kind:'asset',v:0,stamp:0,dead:false,hp:0});
  }
  return map;
}

type Paint = CanvasRenderingContext2D;
function oval(c:Paint, x:number,y:number,rx:number,ry:number,color:string,turn=0){
  c.beginPath();c.ellipse(x,y,rx,ry,turn,0,2*Math.PI);c.fillStyle=color;c.fill();
}
function star(c:Paint,x:number,y:number,size:number,color:string){
  c.beginPath();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, r=size*(i%2===0?1:.35);
    const u=x+Math.cos(a)*r, v=y+Math.sin(a)*r;
    if(i===0)c.moveTo(u,v);else c.lineTo(u,v);
  }
  c.closePath();c.fillStyle=color;c.fill();
}

/** One baked floor for WebGL and the ordinary Canvas view. No per-pixel noise. */
export function paintHauntFloor(c:Paint, f:Floor){
  c.save();c.translate(f.x+f.w/2,f.y+f.h/2);
  c.beginPath();c.rect(-f.w/2,-f.h/2,f.w,f.h);c.clip();
  c.fillStyle='#514263';c.fillRect(-182,-107,364,214);
  for(let j=-3;j<=3;j++)for(let i=-5;i<=5;i++){
    const x=i*40,y=j*40;
    c.fillStyle=(i+j)%2?'#695074':'#625078';c.fillRect(x-19,y-19,38,38);
    if((i+j)%2===0) star(c,x,y,5,'#967ba0');
  }
  c.lineJoin='round';c.lineCap='round';
  const stitch=(points:number[][],w:number,col:string,dash:number[]=[])=>{
    c.beginPath(); c.setLineDash(dash);
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([]);
  };
  // The orange-edged runner makes the north dog-leg legible from either entrance.
  const path=[[0,116],[0,-43],[110,-43],[110,0],[189,0]];
  stitch(path,57,'#423452');stitch(path,51,'#e7a76f');stitch(path,45,'#9f4762');
  stitch(path,35,'#bb5e70');
  for(const side of [-1,1]){
    const a=side*19;
    stitch([[a,110],[a,-43+a],[110-a,-43+a],[110-a,a],[186,a]],1.6,'#ffe4aa',[5,5]);
  }
  for(const [x,y] of [[0,83],[0,42],[0,0],[0,-43],[44,-43],[85,-43],[110,-14],[158,0]]){
    star(c,x,y,9,'#ffe2a1');
  }
  // A separate thread leads past the jack-in-the-box to the western loot nook.
  stitch([[-19,39],[-65,39],[-104,39],[-138,11],[-138,-16]],7,'#49364d');
  stitch([[-19,39],[-65,39],[-104,39],[-138,11],[-138,-16]],3,'#a8e2cf',[5,6]);
  for(const [x,y] of [[-97,61],[-123,27],[-159,-14]]){
    oval(c,x,y,6,5,'#c2d9c9');oval(c,x-4,y-6,2.2,3,'#c2d9c9');oval(c,x+3,y-6,2.2,3,'#c2d9c9');
  }
  // Flat contact shadows cannot hide small items or flicker over the avatar.
  for (const {x,y,w,d} of fixtures) oval(c,x+1,y+4,w*.69,d*.64,'rgba(25,13,43,.34)');
  c.restore();
}

type Part = 'smooth'|'block'|'plushPanel'|'drum'|'pine'|'round';
type Stamp = (shape:Part,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  yaw:number,opacity:number,pitch:number,roll:number)=>void;

/** The room is visible only when the monster roof cuts away. */
export function showHaunt(cx:number,cy:number,time:number,stamp:Stamp,
  occluded:(x:number,y:number,w:number,d:number,h:number)=>boolean){
  const night='#322849', gold='#ffc575', maroon='#813861', cream='#fff2dc', coral='#e58091';
  for(const {piece,x,y,w,d} of fixtures){
    const X=cx+x,Y=cy+y;
    const alpha=occluded(X,Y,w,d,piece==='booth'?86:63) ? .28 : 1;
    const draw=(s:Part,u:number,v:number,z:number,a:number,b:number,h:number,color:string,roll=0,yaw=0)=>
      stamp(s,X+u,Y+v,z,a,b,h,color,yaw,alpha,0,roll);
    const ball=(u:number,v:number,z:number,a:number,b:number,h:number,color:string,roll=0)=>
      draw('smooth',u,v,z,a,b,h,color,roll);
    const button=(u:number,v:number,z:number,r:number,color:string)=>ball(u,v,z,r,r,r,color);
    const ghost=(u:number,v:number,z:number,fleece:string,scale:number)=>{
      const s=scale;
      ball(u,v,z,33*s,34*s,25*s,fleece);
      for(const k of [-1,0,1]) ball(u+10*k*s,v,z-11*s,13*s,12*s,22*s,fleece);
      for(const k of [-1,1]){
        ball(u+k*16*s,v+2*s,z-2*s,9*s,14*s,10*s,fleece,k*.65);
        ball(u+k*6*s,v+11*s,z+4*s,4.5*s,7*s,4*s,night);
        ball(u+k*10*s,v+10*s,z,4.5*s,2*s,3*s,coral);
      }
      ball(u,v+13*s,z-1*s,8*s,5*s,5*s,gold);
    };
    draw('plushPanel',0,0,6,w,12,d,night);
    if(piece==='booth'){
      // A tiny marionette stage: inky backdrop, two tied curtains and a ghost duck.
      draw('plushPanel',0,-8,37,w-4,64,11,night);
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const u=side*(54-i*6);
          ball(u,0,38,14,65,18,i%2?maroon:'#cf5a78',side*(.04+i*.05));
          ball(u,0,13,17,19,20,i%2?maroon:'#b54c71');
        }
        ball(47*side,2,31,26,6,22,gold);
        button(39*side,10,27,7,gold);
      }
      for(let i=-2;i<=2;i++) ball(22*i,0,68+Math.abs(i)*2,33,19,21,i%2?'#d66077':'#b3456f');
      draw('block',0,-5,77,121,5,9,gold);
      for(const k of [-2,-1,0,1,2]) button(k*21,11,63+Math.abs(k)*2,6,gold);
      ball(0,3,80,25,23,11,gold);ball(5,5,83,19,21,11,maroon);
      ghost(-12,5,36+Math.sin(time*2.1)*3,cream,1);
      ghost(20,5,32+Math.cos(time*2.1)*3,'#acedd9',.67);
      draw('block',0,12,11,119,5,7,gold);
    }else if(piece==='mirror'){
      // Crooked reflecting glass. Silhouettes and reflected eyes differ in each pane.
      for(let i=-1;i<=1;i++){
        const u=34*i, turn=-i*.12, z=i===0?38:31, height=i===0?64:52;
        draw('plushPanel',u,0,z,34,height,14,gold,turn);
        draw('plushPanel',u,7,z,28,height-8,7,'#424269',turn);
        draw('plushPanel',u,10,z,23,height-13,4,i===0?'#7498bc':'#61869e',turn);
        draw('block',u-3,13,z+7,3,14,2,'#b9ebe5',-.55);
        draw('block',u+3,13,z+11,2,7,2,'#e0f7f2',-.55);
        if(i===0){
          ball(u,13,z-8,17,17,4,'#b7e8dc');
          for(const side of [-1,1]) ball(u+4*side,15,z-6,2.8,4,2.8,night);
          button(u,1,z+height/2,8,coral);
        }else for(const k of [-1,1]) ball(u+5*k,13,z-7,4,7,3,gold,k*.17);
      }
    }else if(piece==='box'){
      // A black kitten peeking over the lid, next to the secret pocket.
      draw('plushPanel',0,0,18,w,30,d,'#347680');
      draw('block',0,0,29,w+2,6,d+1,'#89dcd2');
      draw('block',0,0,17,9,30,d+2,gold);
      const z=44+3*Math.sin(time*2.3+.7);
      for(const k of [-1,1])draw('pine',k*13,0,z+13,15,18,13,night,k*.18);
      ball(0,1,z,40,31,31,night);
      for(const k of [-1,1])ball(8*k,14,z+4,6,9,5,gold);
      ball(0,17,z,6,4,4,coral);
    }else{
      // Three padded folding-screen leaves with a candy cap and binding at each joint.
      const cloth=piece==='west'?'#4c8085':'#994364';
      const edge=piece==='west'?'#7acebc':'#ee8a9b';
      const span=d/3;
      for(let i=-1;i<=1;i++){
        const h=i===0?42:36;
        draw('plushPanel',0,i*span,h/2+5,w-3,h,span+2,cloth,0,.09*(i===0?-1:1));
        draw('plushPanel',0,i*span,h+6,w+2,7,span+1,edge);
        for(const k of [-1,1]) draw('block',0,i*span+k*7,h+10,9,2,3,cream);
      }
      for(const k of [-1,1]){
        draw('drum',0,k*(d/2-5),26,15,49,15,night);
        button(0,k*(d/2-5),51,15,gold);
      }
    }
  }
}

export function paintHauntFixtures(c:Paint,f:Floor,time:number){
  c.save();c.translate(f.x+f.w/2,f.y+f.h/2);
  for(const {piece,x,y,w,d} of fixtures){
    c.save();c.translate(x,y);
    c.fillStyle='#372746';c.fillRect(-w/2,-d/2,w,d);
    const color=piece==='mirror'?'#699cbb':piece==='box'||piece==='west'?'#477784':'#9f4669';
    c.fillStyle=color;c.fillRect(-w/2+2,-d/2+2,w-4,d-4);
    if(piece==='booth'||piece==='box'){
      const size=piece==='booth'?12:16;
      const v=2*Math.sin(time*2.1);
      for(const s of [-1,1])oval(c,s*(w/2-9),0,8,d/2,'#dd7490');
      oval(c,0,v,size,size,piece==='booth'?'#fff2dd':'#352a49');
      for(const k of [-1,1])oval(c,k*5,v-1,2,3,piece==='booth'?'#352a49':'#ffce82');
      oval(c,0,v+4,4,2,'#ea9f6a');
    }else if(piece==='mirror'){
      for(const k of [-1,0,1]){
        oval(c,34*k,0,15,10,'#fdd08b');oval(c,34*k,0,12,8,'#6391ac');
        star(c,34*k,0,6,'#d5f2ed');
      }
    }else{
      for(let i=-1;i<=1;i++)star(c,0,i*d/3,7,'#f8cb8a');
    }
    c.restore();
  }
  c.restore();
}
