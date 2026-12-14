// Soft luggage family. One palette and one lid state for both views; no rarity inferred from the contents.
const fabrics = {
  treasure_chest: ['#782f3d','#bd4052','#5b3040','#ffbd43'],
  crate: ['#af6840','#de9255','#6d4235','#ffdb88'],
  toolbox: ['#9e4035','#e66944','#3c4b5c','#efcf93'],
  medbox: ['#36958f','#f9f3dc','#246570','#f2dd9a'],
  duffel: ['#33767b','#4a9c98','#244859','#ffba66'],
  weaponcase: ['#5e7047','#85985f','#364938','#efc765'],
} as const;
type BagType = keyof typeof fabrics;
type Stamp = (shape:'block'|'chestLid'|'distantBlock'|'distantRound'|'round',
  x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;

export function stitchLoot(draw:Stamp,type:BagType,x:number,y:number,w:number,d:number,height:number,open:boolean) {
  const [body,top,trim,tape]=fabrics[type];
  const chest=type==='treasure_chest', sack=type==='duffel';
  const h=height*(chest?.79:sack?.85:.82);
  // Hinge frame: the bindings and patches rotate with the lid, right down to the rear seam.
  const tilt=open?(sack?1.06:1.22):0, sin=Math.sin(tilt), cos=Math.cos(tilt);
  const lid=(shape:Parameters<Stamp>[0],u:number,v:number,z:number,width:number,tall:number,depth:number,color:string,yaw=0) =>
    draw(shape,x+u,y-d*.5+(v+d*.5)*cos-z*sin,h+(v+d*.5)*sin+z*cos,width,tall,depth,color,yaw,1,-tilt);
  const front=y+d*.5;
  draw(sack?'block':'distantBlock',x,y,h*.5,w,h,d,body);
  draw('distantBlock',x,y,1.3,w+1,2.6,d+.6,trim);
  draw('distantBlock',x,y,h-1,w+.8,2.7,d+1,trim);
  if (open) {
    draw('distantBlock',x,y,h+.45,w-4,1,d-4,body);
    draw('distantBlock',x,y,h+.9,w-7,1,d-7,'#342e37');
  }
  if(chest) {
    // Barrel lid, double wrap, brass corner pads and an enamel cabochon.
    const arch=Math.min(12,d*.38);
    lid('chestLid',0,0,arch*.50,w+1,arch,d+1,top);
    for(const side of [-1,1]) {
      const u=side*w*.305;
      lid('chestLid',u,0,arch*.5,6.6,arch+1,d+2,trim);
      lid('chestLid',u,0,arch*.5,4.4,arch+2,d+2.7,tape);
      draw('distantBlock',x+u,front,h*.51,4.5,h,2,tape);
      draw('distantBlock',x+side*(w*.5-2),front-2,3,5,6,6,tape);
      draw('distantRound',x+u,front+1,h*.43,2.4,2.4,1.5,'#86532a');
    }
    lid('distantBlock',0,d*.49,1,w+2,3.5,2.4,tape);
    lid('distantRound',0,1,arch,17,4,16,tape);
    lid('distantRound',0,1,arch+1.5,11,4,10,'#399ba4');
    lid('distantRound',-1.8,0,arch+3.4,3,1.3,3,'#e3fffb');
    draw('distantBlock',x,front+1,h-3,11,9,3,tape);
    draw('distantRound',x,front+2.6,h-3,3.5,3.5,1.2,trim);
    draw('distantBlock',x,front+2.6,h-4.4,1.8,3,1,trim);
    return;
  }
  const crown=sack?6:4;
  lid(sack?'block':'distantBlock',0,0,crown*.47,w+1,crown,d+.5,top);
  const med=type==='medbox', kit=type==='toolbox';
  for (const side of [-1,1]) {
    const u=side*w*(sack?.265:.34);
    const strap=kit?'#ecbd79':med?body:trim;
    draw('distantBlock',x+u,front,h*.5,3.5,h-.2,1.5,strap);
    lid('distantBlock',u,0,crown+.2,3.6,1.4,d+1,strap);
    lid('distantBlock',u,d*.48,crown*.46,3.6,crown+1,2,strap);
    draw('distantBlock',x+u,front+1,h-3.5,4.6,5,1.6,tape);
    if(sack) draw('block',x+side*w*.45,y,h*.56,w*.19,h*.88,d*.77,top);
  }
  if(type==='crate') {
    for(const u of [-1,1]) lid('distantBlock',u*w*.118,0,crown,.9,1,d-2,body);
    // Crossed strips live on the closed lid only. Rotated opened lids expose the lining instead.
    if (!open) for(const side of [-1,1]) {
      lid('distantBlock',0,0,crown+1,Math.hypot(w*.59,d*.68),1.5,3.3,'#ffd18a',side*Math.atan2(d*.68,w*.59));
    }
    draw('distantBlock',x,front+.9,h*.57,w*.31,5,1.5,trim);
    draw('distantBlock',x,front+1.7,h*.55,w*.19,2.6,1.3,tape);
  } else if(med) {
    lid('distantRound',0,0,crown+.3,17,1.7,17,body);
    lid('distantBlock',0,0,crown+1.2,11,1.3,3.6,'#fff7df');
    lid('distantBlock',0,0,crown+1.2,3.6,1.3,11,'#fff7df');
    draw('distantBlock',x,front+1,h*.51,8,4,1.5,'#fff7df');
  } else {
    lid('distantBlock',0,0,crown+.25,w*.48,1.3,1.7,sack?tape:trim);
    for (const side of [-1,1]) lid('distantBlock',side*w*.16,0,crown+2,3.4,5.5,4,tape);
    lid('distantBlock',0,0,crown+5,w*.4,3.2,4.6,trim);
    draw('distantBlock',x,front+.6,h*.55,w*.34,kit?6:4,1.6,trim);
    draw('distantBlock',x,front+1.6,h*.55,w*.22,2,1,tape);
  }
}

export function paintLoot(ctx:CanvasRenderingContext2D,type:BagType,x:number,y:number,w:number,d:number,open:boolean) {
  const [body,top,trim,tape]=fabrics[type];
  const chest=type==='treasure_chest',sack=type==='duffel';
  const panel=(u:number,v:number,a:number,b:number,color:string,r=1.6)=>{
    ctx.fillStyle=color; ctx.beginPath(); ctx.roundRect(u,v,a,b,r); ctx.fill();
  };
  const pad=(u:number,v:number,r:number,color:string)=>{
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc(u,v,r,0,Math.PI*2);ctx.fill();
  };
  ctx.save(); ctx.translate(x,y);
  panel(0,0,w,d,trim,sack?7:4); panel(1.5,1.5,w-3,d-3,body,sack?6:3);
  const h=open?d*.3:d*.77;
  if (open) panel(3,3,w-6,d*.77,'#342e37',3);
  panel(1.5,1.5,w-3,h,top,sack?6:3);
  for (const s of [-1,1]) {
    const u=w*(.5+s*(chest?.305:.34));
    panel(u-1.7,1,3.4,h,chest?tape:type==='medbox'?body:trim);
    panel(u-2,d-7,4,6,tape);
    pad(u,d-4,1,trim);
  }
  panel(1,h-1,w-2,2,chest?tape:trim);
  if(chest) {
    pad(w/2,h*.5,h*.34,tape); pad(w/2,h*.5,h*.22,'#31949b');
    pad(w/2-h*.06,h*.43,h*.07,'#e3fffb');
    panel(w*.5-4,d-8,8,7,tape); pad(w*.5,d-5,1.5,trim);
  } else if(type==='medbox') {
    pad(w*.5,h*.5,h*.41,body);
    panel(w*.5-h*.28,h*.41,h*.56,h*.19,'#fff7df');
    panel(w*.5-h*.095,h*.22,h*.19,h*.56,'#fff7df');
  } else if(type==='crate') {
    ctx.lineWidth=2.5; ctx.strokeStyle=tape; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(.25*w,.2*h);ctx.lineTo(.75*w,.8*h);
    ctx.moveTo(.75*w,.2*h);ctx.lineTo(.25*w,.8*h);ctx.stroke();
    panel(w*.4,d-6,w*.2,3,tape);
  } else {
    panel(.28*w,h*.32,w*.44,h*.3,tape);
    panel(.34*w,h*.32,w*.32,h*.3,trim);
    panel(.36*w,d-6,w*.28,3,tape);
  }
  ctx.restore();
}
