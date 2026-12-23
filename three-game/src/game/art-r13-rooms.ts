import { getPlushRoomPlan } from './plush-room-interiors';
import type { Floor } from './map';

type Shape = 'block' | 'plushBlock' | 'smooth' | 'drum' | 'plushPanel';
type Row = [Shape, number, number, number, number, number, number, string, number];
type Stamp = (...row: Row) => void;

// Only the visual plate changes. Anchors, yaw, scale and all doorway checks
// come from the R5 room plan; the original renderer owns visibility/cutaway.
const roomArt = new WeakMap<Floor, readonly Row[]>();
const palette: Record<string, readonly [string,string,string]> = {
  island:['#91aaa2','#d5a070','#758c69'], spool:['#9eb29a','#ca8d63','#6f916a'],
  skerries:['#8cb5b4','#d28c71','#5e8e80'], harbor:['#92b3b0','#c89669','#6d9190'],
  foundry:['#849d9a','#d49b68','#839476'], hatchery:['#a7b8aa','#ce8f8f','#749d77'],
  playland:['#b4aaca','#d491a5','#78a798'], outpost:['#a4bdcc','#ca9ba9','#7d9baf'],
  airbase:['#99adba','#d4ac76','#829b92'], desert:['#bba4a0','#d6aa76','#779780'],
  mausoleum:['#a7a9ca','#d1a66f','#6c909d'], vehicleRange:['#8ea9a3','#cfb085','#768e78'],
};
const fallback=palette.island;
export function stampR13RoomFixtures(floor: Floor, mapId: string, stamp: Stamp) {
  let rows=roomArt.get(floor);
  if(!rows){
    const plan=getPlushRoomPlan(floor,mapId);
    if(!plan) { roomArt.set(floor, []); return; }
    const art: Row[]=[];
    const {style:s}=plan,[glass,tab,leaf]=palette[mapId]??fallback;
    for (const a of plan.anchors) {
      const {x,y,yaw,scale:k,kind}=a, accent=a.tint??s.accent;
      const ca=Math.cos(yaw),sa=Math.sin(yaw);
      const p=(sh:Shape,u:number,v:number,z:number,w:number,h:number,d:number,col:string) => art.push([
        sh,x+(u*ca-v*sa)*k,y+(u*sa+v*ca)*k,z*k,w*k,h*k,d*k,col,yaw,
      ]);
      switch(kind) {
      case 'window':
        p('plushBlock',0,1,37,32,28,5,s.dark);
        p('plushPanel',0,4.5,37,26,22,3.2,glass);
        for(const side of [-1,1]) {
          p('plushPanel',side*10.5,6.2,37,5.7,20.5,2.4,accent);
          p('block',side*10.5,7.6,34,5,1.25,.8,s.light);
        }
        p('block',0,6.5,37,1.7,20.5,1.8,s.light);
        p('plushBlock',0,8,23,35,4,10,tab);
        break;
      case 'banner':
        p('plushBlock',0,3,49,30,4,7,s.dark);
        p('plushPanel',0,6,34,23,25,4,accent);
        p('plushBlock',0,8,24,21,2.8,2.1,s.light);
        p('smooth',0,8.3,35,11,12.5,2,tab);
        for(const side of [-1,1])p('smooth',side*3.5,9.1,36.2,3.4,5.5,1.2,s.light);
        break;
      case 'plant':
        p('drum',0,2,16,12.5,12,10.5,accent);
        p('drum',0,2,21,13,2,11,s.light);
        p('smooth',-3,2,28,9,17,8,leaf);
        p('smooth',4,3,26,8,11,7,'#719478');
        break;
      case 'console':
        p('plushBlock',0,2,25,33,12,12,s.dark);
        p('plushPanel',0,5,38,28,21,7,accent);
        p('plushPanel',0,8,39,22,14,3,s.dark);
        p('plushPanel',-1,9.8,40,16,8,1.7,glass);
        for(const u of [-5,0,5])p('block',u,10,34,2.5,1.55,1.3,u===0?tab:s.light);
        break;
      case 'locker':case 'cabinet':
        p('plushBlock',0,2,24,31,26,11,s.dark);
        for(const side of [-1,1]){
          p('plushPanel',side*6.8,7,26,12.6,23,5,accent);
          p('block',side*6.8,9.5,33,6.9,1.45,1.1,tab);
          p('smooth',side*3.6,10.5,25,2.6,3.3,2.1,s.light);
        }
        break;
      case 'crate':
        p('plushBlock',0,3,15,27,15,12,accent);
        p('plushPanel',0,7,15,22,12,3,s.dark);
        p('block',0,8,16,3,16,3,s.light);
        p('block',0,8,16,25,3,3,s.light);
        break;
      case 'banquet':
        p('plushBlock',0,2,20,37,8,12,s.dark);
        p('plushPanel',0,3,23,36,3.5,11,accent);
        for(const u of [-8.5,9]) {
          p('smooth',u,2,26.5,10,2.4,8.5,s.light);
          p('smooth',u-.4,2,27.6,5,2.5,5,tab);
        }
        p('drum',1,2,32,4,10,4,glass);
        break;
      default:
        p('plushBlock',0,2,17,28,7,8,s.dark);
        p('plushPanel',0,3,23,34,7,14,accent);
        p('block',0,9.2,24,31,1.35,1.1,tab);
        if(kind==='shelf'){
          p('plushBlock',-8,5,30,7,8,6,s.light);
          p('plushBlock',2,5,29,9,6,7,tab);
          p('plushBlock',10,5,29,6,7,7,glass);
        }
      }
    }
    roomArt.set(floor,rows=art);
  }
  for(const row of rows) stamp(...row);
}
