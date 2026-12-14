import type { GameMap } from './map';

type Ctx = CanvasRenderingContext2D;
type Rect = { x:number; y:number; w:number; h:number };
const tau = Math.PI * 2;

/** One baked layer for both renderers. All relief on open ground is fabric, not cover. */
export function paintWinterGround(c: Ctx, map: GameMap, airbase: boolean) {
  const patch = airbase ? map.floors.find(f => f.name === '冰霜雪原') : {x:0, y:0, w:map.w, h:map.h};
  if (!patch) return;
  let seed = 24317;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const oval = (x:number,y:number,w:number,h:number,fill:string|CanvasGradient,rot=0) => {
    c.beginPath(); c.ellipse(x,y,w,h,rot,0,tau); c.fillStyle=fill; c.fill();
  };
  const {x,y,w,h} = patch;
  c.save();
  // Wind curls the airfield snow over the edge of the tarmac. No blue rectangular mat.
  if (airbase) {
    const hem = new Path2D();
    hem.roundRect(x,y,w,h,58);
    for (let i=0; i<=12; i++) for (const sign of [0,1]) {
      const px=x+(i+.5)*w/13, py=y+sign*h;
      hem.moveTo(px+65,py); hem.ellipse(px,py,65,12+rnd()*28,0,0,tau);
    }
    for (const px of [x,x+w]) for (let i=1;i<=3;i++) {
      const py=y+i*h/4;
      hem.moveTo(px+32,py); hem.ellipse(px,py,32,59,0,0,tau);
    }
    c.lineWidth=22; c.strokeStyle='#93abb9'; c.stroke(hem);
    c.lineWidth=12; c.strokeStyle='#effbff'; c.stroke(hem);
    c.clip(hem);
  }
  const base = c.createLinearGradient(x,y,x+w*.24,y+h);
  base.addColorStop(0,'#bad6ea'); base.addColorStop(.4,'#e4f4fc'); base.addColorStop(.73,'#d6edf9'); base.addColorStop(1,'#b6d4ec');
  c.fillStyle=base; c.fillRect(x-70,y-70,w+140,h+140);
  c.lineCap='round'; c.lineJoin='round';
  // Broad low folds in the fleece, with small pockets of fresh powder on their lee side.
  for (let i=0;i<(airbase?14:116);i++) {
    const u=x+rnd()*w, v=y+rnd()*h, rw=airbase?75+rnd()*65:90+rnd()*225, rh=rw*(.17+rnd()*.23);
    c.save(); c.translate(u,v); c.rotate(-.22+rnd()*.18);
    const g=c.createLinearGradient(0,-rh,0,rh);
    g.addColorStop(0,'rgba(240,252,255,0)'); g.addColorStop(.65,'rgba(248,254,255,.55)'); g.addColorStop(1,'rgba(164,196,224,.34)');
    oval(0,0,rw,rh,g);
    c.beginPath(); c.ellipse(0,-4,rw-5,rh,0,.28,2.2);
    c.strokeStyle='rgba(255,255,255,.66)'; c.lineWidth=3; c.stroke();
    c.restore();
  }
  // Embroidered six-spoke stars. Flat, pale blue, never the orange/red of a danger marker.
  const stitchStar = (u:number,v:number,r:number) => {
    c.save(); c.translate(u,v); c.scale(r,r); c.rotate(.28);
    c.beginPath();
    for(let j=0;j<6;j++) {
      c.moveTo(0,0); c.lineTo(1,0);
      c.moveTo(.8,-.22); c.lineTo(.59,0); c.lineTo(.8,.22);
      c.rotate(tau/6);
    }
    c.strokeStyle='#90bbd577'; c.lineWidth=.14; c.stroke();
    c.translate(-.05,-.06); c.strokeStyle='#ffffffed'; c.lineWidth=.11; c.stroke();
    c.restore();
  };
  for (let i=0; i<(airbase?13:93);i++) {
    const px=x+rnd()*w,py=y+rnd()*h,sz=9+rnd()*16;
    stitchStar(px,py,sz);
    oval(px+sz*1.6,py+5,4,4,'#f7fcff'); oval(px+sz*1.7+5,py-6,2,2,'#fff');
  }
  for (const t of map.trees) {
    const {x:px,y:py,r} = t;
    oval(px+9,py+3,r*1.8,r*.94,'#8eafce75',-.2);
    oval(px,py-1,r*1.64,r*.93,'#eef9fc',-.2);
    oval(px-r*1.3,py+1,r*.5,r*.47,'#ffffff',-.2);
  }
  if (!airbase) {
    // Threads of tiny webbed tracks lead through the otherwise bare peripheral snow.
    for (const [px,py,ang,n] of [[176,665,-.68,15],[598,244,.32,18],[2100,355,-.31,13],
      [194,1672,.58,18],[892,1925,-.76,9],[2332,1950,-.28,14],[2820,623,.35,6]]) {
      for (let i=0;i<n;i++) {
        const dy=12*Math.sin(i*.45)+(i%2?6:-6);
        c.save(); c.translate(px,py); c.rotate(ang);
        c.translate(i*25,dy); c.rotate(.18*Math.cos(i*.42)+(i%2?.12:-.12));
        c.fillStyle='#85adc581'; c.beginPath(); c.moveTo(-6,0);
        c.lineTo(5,-7); c.lineTo(4,-2); c.lineTo(8,0); c.lineTo(4,2); c.lineTo(5,7);
        c.closePath(); c.fill(); c.restore();
      }
    }
    // Unified quilt pieces underneath the road fabric. Doors are paved later by map.doorPaving.
    const apron = ({x:ax,y:ay,w:aw,h:ah}: Rect) => {
      c.save(); c.beginPath(); c.roundRect(ax,ay,aw,ah,Math.min(38,ah*.36,aw*.36));
      c.fillStyle='#9cb9cb'; c.fill(); c.clip();
      c.lineWidth=18; c.strokeStyle='#7495ad'; c.stroke();
      c.lineWidth=8; c.strokeStyle='#deedf4'; c.setLineDash([8,8]); c.stroke(); c.setLineDash([]);
      c.strokeStyle='rgba(70,111,143,.23)'; c.lineWidth=2; c.beginPath();
      for(let i=ay+56;i<ay+ah;i+=56){c.moveTo(ax,i);c.lineTo(ax+aw,i);}
      for(let i=ax+56;i<ax+aw;i+=56){c.moveTo(i,ay);c.lineTo(i,ay+ah);}
      c.stroke();
      for(let i=0;i<aw*ah/6400;i++) oval(ax+rnd()*aw,ay+rnd()*ah,12+rnd()*36,3+rnd()*5,'#dbedf62c',-.12);
      c.restore();
    };
    for(const f of map.floors) if(!f.roofed) apron(f);
    for(const p of map.pads) if (p.type==='platform') apron(p);
    else if(p.type==='frozen_soil') {
      oval(p.x+p.w/2,p.y+p.h/2,p.w*.5,p.h*.5,'#aed0e4');
      oval(p.x+p.w/2,p.y+p.h/2,p.w*.47,p.h*.44,'#c3e1ee');
    }
  }
  c.restore();
}
