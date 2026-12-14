import type { Floor, GameMap, HallTheme } from './map';

type Ctx=CanvasRenderingContext2D;
type Stamp=(shape:'distantBlock'|'distantRound'|'drum'|'plushPanel',x:number,y:number,z:number,w:number,h:number,d:number,
  color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;
const tau=Math.PI*2;
const cloth=['#3c88af','#99733a','#b7493e','#38696e','#793650'];
const bright=['#c4f3ff','#ffdd8d','#ffb675','#9ce4c2','#ffcd72'];
const crestIndex:Record<HallTheme,number>={frost:0,guard:1,air:2,radar:3,royal:4};
const gilt='#e5b964';

function ribbon(c:Ctx,p:number[],width:number,col:string,thread=false) {
  c.beginPath(); c.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.lineWidth=width; c.strokeStyle=col; c.stroke();
  if(thread) {c.lineWidth=2.4; c.setLineDash([7,6]); c.strokeStyle='#fbe6bc'; c.stroke(); c.setLineDash([]);}
}
function patch(c:Ctx,x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string,border=4){
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=fill; c.fill();
  if(stroke){c.strokeStyle=stroke; c.lineWidth=border; c.stroke();}
}
function medallion(c:Ctx,x:number,y:number,r:number,k:number) {
  c.save(); c.translate(x,y); c.scale(r/48,r/48);
  for(const [radius,color] of [[48,'#664647'],[45,gilt],[41,cloth[k]]] as const) {
    c.fillStyle=color; c.beginPath(); c.arc(0,0,radius,0,tau); c.fill();
  }
  c.setLineDash([3,5]); c.beginPath();c.arc(0,0,36,0,tau); c.strokeStyle=bright[k]; c.lineWidth=1.5; c.stroke();c.setLineDash([]);
  const ink=bright[k];
  if (k===0) {
    for(let i=0;i<6;i++) {
      c.rotate(tau/6); ribbon(c,[0,0,0,25],4,ink); ribbon(c,[-7,21,0,14,7,21],3,ink);
    }
  } else if(k===1) {
    ribbon(c,[-18,-17,18,-17,16,6,0,22,-16,6,-18,-17],5,ink);
    ribbon(c,[-8,-1,0,7,8,-1],4,ink);
  } else if(k===2) {
    for(const s of [-1,1])for(let i=0;i<3;i++)ribbon(c,[s*4,14-i*10,s*(15+i*5),8-i*11],6,ink);
  } else if(k===3) {
    for(const radius of [9,17,25]){
      c.beginPath(); c.arc(0,6,radius,-2.6,-.54);c.lineWidth=4;c.strokeStyle=ink;c.stroke();
    }
    ribbon(c,[0,6,0,20],5,ink);
  } else {
    ribbon(c,[-18,9,-23,-12,-10,-2,0,-19,10,-2,23,-12,18,9,-18,9],5,ink);
    ribbon(c,[-16,17,16,17],4,ink);
  }
  c.restore();
}

/** Terrain only: no fake collision outlines. The new wing roads and gates live in map.ts. */
export function paintRoyalWings(c:Ctx) {
  c.save(); c.lineJoin='round';c.lineCap='round';
  // Different materials at the four approaches. Layered, scalloped strips sit beneath the roads.
  for(const [x,y,w,h,k,outer,inner] of [
    [143,2078,831,971,0,'#7395a6','#bcd5e1'],
    [2426,2078,834,971,1,'#9e7c57','#c5ae74'],
    [2407,1127,846,793,2,'#975751','#bf8066'],
    [147,976,840,944,3,'#446d6a','#78a397'],
  ] as const) {
    patch(c,x,y,w,h,134,outer);
    patch(c,x+16,y+17,w-32,h-34,120,inner,'#f1d499',3);
    c.save(); c.clip();
    for(let i=0;i<8;i++) {
      const cy=y+h-44-i*45;
      c.beginPath(); c.moveTo(x,cy);
      for(let n=0;n<6;n++)c.quadraticCurveTo(x+(n+.5)*w/6,cy-66,x+(n+1)*w/6,cy);
      c.lineWidth=8; c.strokeStyle=i%2?'#fff6d232':'#47656921';c.stroke();
    }
    for(const s of [-1,1]) {
      const edge=x+w/2+s*(w*.5-50);
      ribbon(c,[edge,y+101,edge,y+h-98],13,outer,true);
      for(let a=y+136;a<y+h-119;a+=133) {
        c.save(); c.translate(edge,a);c.rotate(Math.PI/4);patch(c,-12,-12,24,24,4,cloth[k],bright[k],3);c.restore();
      }
    }
    c.restore();
  }
  // Discrete terraces and braided approach at the southern assembly camp.
  patch(c,966,2418,1468,661,180,'#76855e','#65724f',8);
  patch(c,1000,2446,1400,608,167,'#90a372','#ebcf8a',5);
  for(let i=0;i<5;i++)patch(c,1436+i*14,2793+i*40,528-i*28,40,9,i%2?'#c5ac80':'#debf8a','#a99068',3);
  patch(c,1628,2422,144,602,22,'#873c53',gilt,8);
  for(const s of [-1,1]) {
    const x=1700+s*476;
    patch(c,x-127,2712,254,276,115,'#60784b','#c6bd7d',8);
    patch(c,x-95,2743,190,213,96,'#7f9755','#b7c886',7);
    medallion(c,x,2834,60,s<0?0:1);
    // Distinct side courts under the palace wall; the two gates unlock separately.
    const u=1700+s*1170, end=s<0?925:1070, k=s<0?3:2;
    patch(c,u-323,609,646,end-495,124,s<0?'#608579':'#976761','#c99e6b',7);
    patch(c,u-209,573,418,end-570,8,s<0?'#4b6971':'#793e49',gilt,6);
    for(const t of [-1,1]) {
      const v=u+t*111;
      patch(c,v-51,616,102,end-663,42,s<0?'#74a1a1':'#ae705b','#f6d285',4);
      medallion(c,v,t>0?end-110:705,42,k);
    }
  }
  medallion(c,1700,2890,59,4);
  c.restore();
}

export function paintTrialRoom(c:Ctx,f:Floor){
  if(!f.theme) return;
  const k=crestIndex[f.theme],x=f.x+f.w/2,y=f.y+f.h/2;
  c.save(); c.lineCap='round'; c.lineJoin='round';
  if(k===4) {
    if(f.name==='王座大厅') {
      for(const s of [-1,1]) {
        ribbon(c,[x+s*59,f.y+42,x+s*59,f.y+f.h-41],5,'#f7d991',true);
        ribbon(c,[x+s*77,y,x+s*493,y],5,'#f6d99f',true);
        for(let i=0;i<2;i++) medallion(c,x+s*(219+i*153),y,34,s<0?i:3-i);
      }
      medallion(c,x,y,69,k);
    }
  } else {
    c.globalAlpha=.77;
    for(const s of [-1,1]) {
      for(const t of [-1,1]) {
        const px=x+s*(f.w*.5-34),py=y+t*(f.h*.5-34);
        const corner=[px-97*s,py,px,py,px,py-107*t];
        ribbon(c,corner,26,cloth[k]); ribbon(c,corner,3,bright[k],true);
      }
    }
    const d=f.doors!.find(d=>!d.horizontal || d.y<y)!;
    // Bend around the frost hall's low divider instead of drawing a trail through it.
    const mx=k===0?454:x, my=d.horizontal?y:d.y;
    const p=k===0?[x,f.y+f.h-6,x,2590,mx,2554,mx,my,d.x,my]
      :[x,f.y+f.h-6,x,my,d.x,my,d.x,d.y];
    ribbon(c,p,88,cloth[k]); ribbon(c,p,78,bright[k]); ribbon(c,p,70,cloth[k]);
    c.globalAlpha=.92; medallion(c,mx,my,67,k);
  }
  c.restore();
}

let flatCloth:HTMLCanvasElement|undefined;
export function paintFlatWings(c:Ctx,m:GameMap) {
  if(!flatCloth) {
    flatCloth=document.createElement('canvas');
    flatCloth.width=m.w*.5;flatCloth.height=m.h*.5;
    const ctx=flatCloth.getContext('2d')!;
    ctx.scale(.5,.5);paintRoyalWings(ctx);
  }
  c.drawImage(flatCloth,0,0,m.w,m.h);
}

// Entry path for the active seal. Only the current stage has gold chevrons. Small paired
// violet ribbons lead to the optional detours; the victory state instead shows the way out.
const mainTracks=[
  [1680,2619,1440,2655,1110,2890,958,2755,540,2755,540,2716],
  [862,2326,1130,2326,1440,2655,1700,2615,1960,2655,2290,2890,2445,2760,2860,2760,2860,2701],
  [2860,2110,2875,1931],
  [2559,1540,2470,1540,2470,1810,2305,2010,2035,2148,1345,2148,1080,2000,780,1979,525,1979,525,1682],
  [841,1329,932,1329,978,1509,1420,1554,1660,1430,1700,1290],
];
const diversions=[[2470,1530,2470,1165,2870,1165,2870,1050],[919,1329,919,1015,530,1015,530,905]];
const homeward=[
  [1700,601,1700,452,1275,452,1080,333,932,333],
  [1700,452,2130,452,2320,333,2469,333],
  [914,415,915,514,530,514,530,1015,919,1015,919,1775,780,1979,150,1979],
  [2486,415,2485,514,2870,514,2870,1165,2470,1165,2470,1840,2555,1979,3250,1979],
];
function waymarks(stage:number,emit:(x:number,y:number,yaw:number,alt:boolean)=>void){
  function walk(points:number[],alt=false) {
    let next=50;
    for(let i=0;i+3<points.length;i+=2) {
      const x=points[i],y=points[i+1],dx=points[i+2]-x,dy=points[i+3]-y;
      const len=Math.hypot(dx,dy),yaw=Math.atan2(dy,dx);
      while(next<len) {
        emit(x+dx*next/len,y+dy*next/len,yaw,alt);
        next+=alt?126:106;
      }
      next-=len;
    }
  }
  if (stage>=mainTracks.length) for(const route of homeward)walk(route);
  else {
    walk(mainTracks[stage]);
    if(stage===3 || stage===4) walk(diversions[stage-3],true);
  }
}

export function drawFlatMarks(c:Ctx,stage:number){
  c.save(); c.lineJoin='round'; c.lineCap='round';
  waymarks(stage,(x,y,yaw,alt)=>{
    c.save();c.translate(x,y);c.rotate(yaw);
    const v=[-6,-9,5,0,-6,9];
    ribbon(c,v,8,alt?'#705279':'#735341');
    ribbon(c,v,4,alt?'#f8c8ff':stage>=5?'#95ffe4':'#ffe384');
    c.restore();
  });
  c.restore();
}

export function stampTrialRoof(draw:Stamp,theme:HallTheme) {
  const k=crestIndex[theme];
  if(k===4)return;
  const z=[189,96,184,142][k],dx=[0,0,0,-91][k],dy=[10,0,0,5][k];
  // Seals sewn to the cloth roof, with a different silhouette for each trial.
  const line=(u:number,v:number,w:number,angle:number)=>
    draw('distantBlock',dx+u,dy+v,z+13,w,5,8,bright[k],angle);
  for(const side of [-1,1]) {
    for(let n=0;n<3;n++)draw('distantBlock',dx+side*(91-n*7),dy+n*14-15,z-3,61-n*12,9,9,gilt);
  }
  draw('drum',dx,dy,z-6,136,21,136,'#584044');
  draw('drum',dx,dy,z+5,137,9,137,gilt);
  draw('drum',dx,dy,z+9,118,7,118,cloth[k]);
  if(k===0) {
    for (let i=0;i<3;i++)line(0,0,91,tau*i/6);
    for (let i=0;i<6;i++)draw('distantRound',dx+Math.cos(i*tau/6)*40,dy+Math.sin(i*tau/6)*40,z+16,14,10,14,bright[k]);
  } else if(k===1) {
    line(0,-29,64,0);
    for(const s of [-1,1]) {
      line(s*29,-6,49,Math.PI/2);line(s*15,26,39,-s*.64);line(s*8,0,24,-s*.68);
    }
  } else if(k===2) {
    for(const s of [-1,1])for(let n=0;n<3;n++) line(s*(21-n*3),n*16-15,39-n*6,-s*.45);
  } else {
    for(const s of [-1,1])for(let n=0;n<3;n++) line(s*(20-n*5),n*14-22,40-n*10,s*.46);
    line(0,25,21,Math.PI/2);
    draw('distantRound',dx,dy+14,z+16,15,11,15,bright[k]);
  }
}

export function stampTrialWay(draw:Stamp,stage:number,visible:(x:number,y:number,r:number)=>boolean,zoom:number) {
  if (zoom>.46) waymarks(stage,(x,y,yaw,alt)=>{
    if(!visible(x,y,26))return;
    for(const s of [-1,1]) {
      const a=yaw-s*.69;
      const cx=x-s*Math.sin(yaw)*4.5,cy=y+s*Math.cos(yaw)*4.5;
      draw('distantBlock',cx,cy,.75,20,1.3,8,alt?'#71467c':'#775341',a);
      draw('distantBlock',cx,cy,1.6,17,1.2,5,alt?'#efbbff':stage>=5?'#8bf9da':'#ffdf6a',a);
    }
  });
  for(const side of [-1,1]) {
    const cx=1700+side*1170,cy=side<0?925:1070;
    if(!visible(cx,820,415))continue;
    const col=side<0?'#41667d':'#a14752';
    for(const s of [-1,1]) {
      const x=cx+s*169;
      const count=side<0?3:4;
      for(let i=0;i<count;i++) {
        const y=646+i*(cy-150-578)/(count-1);
        draw('distantBlock',x,y,7,37,14,37,'#b39372');
        draw('drum',x,y,39,21,63,21,'#edd7a9');
        draw('distantBlock',x,y,70,32,10,32,'#c29961');
      }
      draw('plushPanel',x,(cy+570)*.5,79,52,16,cy-580,col);
      for(const v of [-1,1]) draw('distantBlock',x+v*22,(cy+570)*.5,88,5,6,cy-580,gilt);
      for(const y of [622,cy-22]) draw('distantRound',x,y,94,24,25,24,'#ffd47f');
      const px=cx+s*96;
      draw('distantBlock',px,cy+9,33,21,65,22,col);
      draw('distantBlock',px,cy+9,63,25,7,26,gilt);
      draw('distantRound',px,cy+9,76,22,24,22,stage>=(side<0?4:3)?'#66edc9':'#a89576');
    }
  }
  // Four embroidered squares of the audience stair fill only when each general falls.
  if (visible(1700,1344,334)) for(let i=0;i<4;i++) {
    const x=1700+(i<2?-1:1)*(105+(i%2)*65);
    draw('distantBlock',x,1324,1,40,2,40,'#765548',Math.PI/4);
    draw('distantBlock',x,1324,3,33,3,33,stage>i?gilt:'#a8a08c',Math.PI/4);
    draw('distantBlock',x,1324,5,24,3,24,stage>i?cloth[i]:'#796e67',Math.PI/4);
    for(let j=0;j<=i;j++)draw('distantRound',x+(j-i*.5)*6,1324,7,4,3,7,stage>i?bright[i]:'#cac1ac');
  }
}
