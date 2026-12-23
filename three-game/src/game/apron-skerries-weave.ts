import type { GameMap } from './map';

// Paint only the offshore east apron. All playable texels and map data remain owned
// by the unmodified terrain painter. Matching scale/seed lets clipped stitches continue.
const fract=(i:number)=>{
  const v=Math.imul(i^(i>>>16),0x45d9f3b);
  return ((Math.imul(v^(v>>>16),0x45d9f3b)>>>0)%65536)/65536;
};
const band=240,unitHeight=600,pxW=121,pxH=315,g=8,slots=4;
const ds=pxW/band,dt=pxH/unitHeight,stride=pxW+2*g;
const wx=g/ds,wy=g/dt;
type Wave=[number,number,number,number,number];
type Fiber=[number,number,number,number];
export function packEastWeave(atlas:HTMLCanvasElement,map:GameMap,apron:number) {
  if(!map.seascape || map.w!==3904 || map.h!==2400 || atlas.width!==832 || atlas.height!==608) return;
  const {w,h}=map, W=atlas.width,H=atlas.height,ow=w+apron*2,oh=h+apron*2;
  const u0=Math.ceil(apron/ow*W)+14,v0=Math.ceil(apron/oh*H)+12;
  if(u0+slots*stride+12>(w+apron)/ow*W || v0+pxH+2*g+12>(h+apron)/oh*H) return;
  const into=atlas.getContext('2d')!;
  const temp=document.createElement('canvas');temp.width=stride;temp.height=pxH+2*g;
  const c=temp.getContext('2d')!;
  const banks=new Path2D();
  for(const bank of map.seascape.banks){
    banks.moveTo(...bank[0]);for(const p of bank)banks.lineTo(...p);banks.closePath();
  }
  const wet=new Path2D(banks);wet.rect(w-wx,-wy,band+2*wx,h+2*wy);
  let seed=105;
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<22*map.trees.length;i++)rng(); // native tree blossom stream
  const waves:Wave[]=[];
  for(let i=0;i<4400;i++){
    const x=rng()*w,y=rng()*h,r=3+rng()*13,line=1+rng()*2;
    if(x+r+2>=w-wx)waves.push([x,y,r,line,i]);
  }
  for(let i=0;i<Math.round(4400*(band+wx)/w);i++){
    const x=w+rng()*(band+wx),y=rng()*(h+2*wy)-wy,r=3+rng()*13;
    // New strokes cannot be clipped at the join; the playable strokes already seed it.
    const line=1+rng()*2;
    if(x-r-line/2>w)waves.push([x,y,r,line,i+4400]);
  }
  const fibers:[Fiber[],Fiber[]]=[[],[]];
  function fiber(i:number,x:number,y:number){
    const a=.74+.7*Math.sin(y*.042+x*.021)+(fract(i*4+3)-.5)*1.95;
    const length=1.6+fract(i*4+4)*3.4;
    fibers[i%2].push([x,y,Math.cos(a)*length,Math.sin(a)*length]);
  }
  for(let i=0;i<94000;i++){
    const x=fract(i*4+1)*w;
    if(x>=w-wx-6)fiber(i,x,fract(i*4+2)*h);
  }
  for(let i=94000;i<94000+Math.round(94000*(band+wx)/w);i++){
    const x=w+fract(i*4+1)*(band+wx);
    if(x>w+5.9)fiber(i,x,-wy+fract(i*4+2)*(h+2*wy));
  }
  const overlay=document.createElement('canvas');overlay.width=temp.width;overlay.height=temp.height;
  const p=overlay.getContext('2d')!;
  for(let s=0;s<slots;s++){
    const z=s*unitHeight;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,temp.width,temp.height);
    c.setTransform(ds,0,0,dt,g-w*ds,g-z*dt);
    c.save();
    // Existing painted ring in its native world coordinates, retained at far edge.
    c.drawImage(atlas,(w-wx+apron)*W/ow,(z-wy+apron)*H/oh,(band+2*wx)*W/ow,(unitHeight+2*wy)*H/oh,
      w-wx,z-wy,band+2*wx,unitHeight+2*wy);
    c.restore();
    // Build a wet-only overlay; outside near-strip use the stock apron.
    // Rendering factors never scale the density of the original wet artwork.
    p.setTransform(1,0,0,1,0,0);
    p.globalCompositeOperation='source-over';
    p.clearRect(0,0,overlay.width,overlay.height);
    p.setTransform(ds,0,0,dt,g-w*ds,g-z*dt);
    p.save();p.clip(wet,'evenodd');p.lineJoin=p.lineCap='round';
    const dye=p.createLinearGradient(0,0,w,h);
    dye.addColorStop(0,'#26597e');dye.addColorStop(.48,'#21758b');dye.addColorStop(1,'#496887');
    const fill=()=>p.fillRect(w-wx,z-wy,band+2*wx,unitHeight+2*wy);
    p.fillStyle=dye;fill();
    for(const [width,color] of [[319,'#2e889b'],[226,'#3aa1aa'],[139,'#55bdbc'],[72,'#82d5c7'],[33,'#afe3cb'],[14,'#fff5d4']] as const){
      p.lineWidth=width;p.strokeStyle=color;p.stroke(banks);
    }
    p.setLineDash([12,9,4,6]);p.lineWidth=24;p.strokeStyle='#fffae59c';p.stroke(banks);p.setLineDash([]);
    const dusk=p.createLinearGradient(0,0,w,0);
    dusk.addColorStop(0,'#7a51b53b');dusk.addColorStop(.58,'#ffda9000');dusk.addColorStop(1,'#ff946e69');
    p.fillStyle=dusk;fill();
    for(const [x,y,r,line,i] of waves){
      if(y<z-wy-6 || y>z+unitHeight+wy+6)continue;
      p.beginPath();p.moveTo(x-r,y);p.quadraticCurveTo(x,y+4,x+r,y-1);
      p.lineWidth=line;p.strokeStyle=i%6?'#c5fff641':'#ffedbbab';p.stroke();
      if(i%13===0){p.fillStyle='#fff7ce';p.fillRect(x-1,y-4,2,10);}
    }
    for(let pass=0;pass<2;pass++){
      p.strokeStyle=pass?'rgba(22,47,62,.17)':'rgba(255,253,212,.23)';
      p.lineWidth=pass?.92:1.2;p.beginPath();
      for(const [x,y,dx,dy] of fibers[pass]){
        if(y<z-wy-6 || y>z+unitHeight+wy+6)continue;
        p.moveTo(x,y);p.quadraticCurveTo(x+dx*.55-dy*.42,y+dy*.55+dx*.42,x+dx,y+dy);
      }
      p.stroke();
    }
    p.restore();
    const blend=p.createLinearGradient(w,0,w+band,0);
    blend.addColorStop(0,'#fff');blend.addColorStop(.71,'#fff');blend.addColorStop(.87,'#ffffff9f');blend.addColorStop(1,'#fff0');
    p.globalCompositeOperation='destination-in';p.fillStyle=blend;fill();
    c.setTransform(1,0,0,1,0,0);c.drawImage(overlay,0,0);
    into.save();into.setTransform(1,0,0,1,0,0);
    into.drawImage(temp,u0+s*stride,v0);into.restore();
  }
  // Derive vertical GPU filter gutters from the authoritative neighboring slab
  // at the same world position. This removes fractional-AA phase differences
  // between independent rasterizations; no live sampled texel is changed.
  into.save();into.setTransform(1,0,0,1,0,0);
  for(let s=0;s<slots-1;s++){
    const a=u0+s*stride,b=a+stride;
    into.drawImage(atlas,a,v0+pxH,stride,g,b,v0,stride,g);
    into.drawImage(atlas,b,v0+g,stride,g,a,v0+pxH+g,stride,g);
  }
  into.restore();
  return {band,slots,unitHeight,uv:(s:number,j:number,k:number)=>[
    (u0+s*stride+g+j*pxW)/W,1-(v0+g+k*pxH)/H
  ] as const};
}
