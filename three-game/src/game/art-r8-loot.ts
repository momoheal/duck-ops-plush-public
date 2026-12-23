// Sewn loot luggage. Appearance only: use the caller's authored dimensions and
// open flag. Keep all highlight rings, search timing, loot and shadows with caller.
const FABRIC = {
  treasure_chest: ['#752e47','#bc4d67','#502c42','#efc886','#4e9296'],
  crate: ['#ad6d4c','#d79b66','#694838','#ffdea0','#ede6ce'],
  toolbox: ['#a74742','#cb6452','#543a47','#efc284','#efddaa'],
  medbox: ['#387e76','#81b6a9','#285957','#f6edcf','#f9f4e4'],
  duffel: ['#426f78','#6e9da6','#2a4659','#eab075','#edd5a6'],
  weaponcase: ['#63714f','#8b9b66','#3e523e','#ebc477','#d7e3a2'],
} as const;
export type FeltLootType = keyof typeof FABRIC;
type Kind = 'block'|'plushBlock'|'plushPanel'|'chestLid'|'distantBlock'|'distantRound';
type Draw = (shape:Kind,x:number,y:number,z:number,w:number,h:number,d:number,
  color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;

export function stampR8Loot(draw:Draw,type:FeltLootType,x:number,y:number,w:number,d:number,height:number,opened:boolean):void {
  const [body,top,trim,tape,thread]=FABRIC[type];
  const chest=type==='treasure_chest', duffel=type==='duffel';
  const h=height*(chest?.79:duffel?.85:.82);
  const tilt=opened?(duffel?1.06:1.22):0;
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const lid:Draw=(k,a,b,z,ww,hh,dd,col,yaw=0)=> draw(k,x+a,y-d*.5+(b+d*.5)*c-z*s,
    h+(b+d*.5)*s+z*c,ww,hh,dd,col,yaw,1,-tilt);
  const front=y+d*.5;
  const face:Draw=(k,a,b,z,ww,hh,dd,col,yaw=0)=>draw(k,x+a,front+b,z,ww,hh,dd,col,yaw);
  const bodyShape=duffel?'plushBlock':'distantBlock';
  draw(bodyShape,x,y,h*.5,w,h,d,body);
  draw('distantBlock',x,y,1.3,w+1,2.6,d+.6,trim);
  draw('distantBlock',x,y,h-.95,w+.8,2.55,d+1,trim);
  // Real-looking bound opening, rather than darkening the whole object.
  if (opened) {
    draw('distantBlock',x,y,h+.32,w-2.8,1.05,d-2.8,tape);
    draw('distantBlock',x,y,h+.83,w-5,1,d-5,'#382c3a');
    draw('distantBlock',x,y+d*.23,h+1,w-8,1,d*.20,body);
  }
  if(chest) {
    const a=Math.min(12,d*.38);
    lid('chestLid',0,0,a*.5,w+1,a,d+1,top);
    // Two bound side panels, with gold seam tucked in rather than a floating band.
    for (const side of [-1,1]) {
      const u=side*w*.30;
      lid('chestLid',u,0,a*.5,7.2,a+1,d+2,trim);
      lid('chestLid',u,0,a*.5,3.6,a+1.45,d+2,tape);
      face('distantBlock',u,.45,h*.51,3.9,h,1.75,tape);
      face('distantRound',u,1.1,h*.43,2.7,2.7,1.35,'#7d4e46');
    }
    lid('distantBlock',0,d*.48,1.35,w+1.7,2.6,2.25,tape);
    lid('distantRound',0,1,a+.3,w*.29,3.2,d*.35,tape);
    lid('distantRound',0,1,a+1.65,w*.19,3.2,d*.232,thread);
    lid('distantRound',-w*.035,0,a+3,w*.053,1.3,d*.064,'#e6fbf0');
    face('distantBlock',0,1,h-2.5,10.5,8,2.4,tape);
    face('distantRound',0,2.4,h-2.9,3.4,3.4,1.05,trim);
    return;
  }
  const crown=duffel?6:4.25;
  lid(duffel?'plushBlock':'distantBlock',0,0,crown*.48,w+1,crown,d+.65,top);
  for(const sign of [-1,1]){
    const strapX=sign*w*(duffel?.275:.348);
    const strap=type==='medbox'?body:trim;
    lid('distantBlock',strapX,0,crown+.15,3.6,1.2,d,strap);
    face('distantBlock',strapX,.25,h*.47,3.6,h*.88,1.5,strap);
    face('distantBlock',strapX,1,h-3.3,4.7,4.9,1.1,tape);
    if(duffel) draw('plushBlock',x+sign*w*.416,y,h*.52,w*.166,h*.83,d*.73,top);
  }
  const frontTag=(ww:number,hh:number)=>{
    face('distantBlock',0,.85,h*.49,ww,hh,1.45,trim);
    face('distantBlock',0,1.65,h*.49,ww*.67,2.05,1.1,tape);
  };
  const patch=(ww:number,dd:number,bg:string)=>lid('distantRound',0,0,crown+.4,ww,1.6,dd,bg);
  switch(type) {
    case 'crate': {
      // Canvas cargo X held down by two small stitches, distinct from service cases.
      const z=crown+1.05, a=Math.atan2(d*.46,w*.46), l=Math.hypot(w*.46,d*.46);
      if (!opened) for(const dir of [-1,1])lid('distantBlock',0,0,z,l,1.4,2.65,tape,a*dir);
      lid('distantBlock',0,d*.366,z,w*.27,1.3,1.4,thread);
      frontTag(w*.31,5);
      break;
    }
    case 'medbox': {
      const r=Math.min(17,w*.54,d*.57);
      patch(r,r,body);
      lid('distantBlock',0,0,crown+1.42,r*.69,1.25,r*.23,thread);
      lid('distantBlock',0,0,crown+1.42,r*.23,1.25,r*.69,thread);
      face('distantBlock',0,1,h*.51,7.1,3.8,1.55,thread);
      break;
    }
    case 'duffel': {
      lid('distantBlock',0,0,crown+.84,w*.53,1.35,1.7,trim);
      for(const sign of [-1,1])
        lid('distantBlock',sign*w*.13,0,crown+2,.9,4.1,3.9,tape);
      lid('distantBlock',0,0,crown+4.45,w*.32,2.5,3.55,trim);
      lid('distantRound',w*.17,-d*.15,crown+1.55,4.7,1.5,3.2,tape);
      frontTag(w*.27,5);
      break;
    }
    case 'toolbox': {
      patch(w*.45,d*.43,trim);
      // Crossed fabric tool swatches, bright enough at game camera distance.
      if (!opened) for(const sign of [-1,1])
        lid('distantBlock',0,0,crown+1.55,w*.27,1.35,2.1,thread,sign*.52);
      frontTag(w*.32,6);
      break;
    }
    case 'weaponcase': {
      // Olive envelope with three compact cargo chevrons, not a loot rarity signal.
      lid('distantBlock',0,0,crown+.55,w*.41,1.7,d*.40,trim);
      for(const a of [-.095,0,.095])
        lid('distantBlock',a*w,0,crown+1.62,1.8,1.3,d*.20,thread,-.38);
      frontTag(w*.27,5);
      break;
    }
  }
}
