import type { Floor } from './map';

type Shape = 'block'|'plushBlock'|'plushPanel'|'smooth'|'drum'|'plushRound';
type Row = [Shape, number, number, number, number, number, number, string, number];
type Light = [number,number,number,number,number,string];
const byRoom = new WeakMap<Floor,{rows:Row[]; lights:Light[]}>();
/** Open-door interiors only. Props replace generic dressing; nothing is registered
 * to collision, map lighting or navigation. Large visual fixtures stay on walls. */
export function stampThemedRoom(f:Floor, map:string, stamp:(...r:Row)=>void,
  glow:(...r:Light)=>void): boolean {
  const post=map==='skerries' && f.x===283 && f.y===918;
  const parlor=map==='playland' && f.x===348 && f.y===1213;
  const loft=map==='skerries' && f.x===2183 && f.y===1858;
  if(!post && !parlor && !loft) return false;
  let plate=byRoom.get(f);
  if(!plate){
    const rows:Row[]=[], lights:Light[]=[];
    const cx=f.w*.5,cy=f.h*.5;
    const p=(s:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,yaw=0)=>
      rows.push([s,f.x+x,f.y+y,z,w,h,d,c,yaw]);
    const lamp=(x:number,y:number,shade:string,flame:string)=>{
      p('plushBlock',x,y-3,34,11,8,12,'#403c51');
      p('drum',x,y,38,10,5,10,shade); p('drum',x,y+1,33,17,7,17,shade);
      p('smooth',x,y+1,30,11,6,11,flame); lights.push([f.x+x,f.y+y+1,30,11,7,flame]);
    };
    const inlay=(w:number,d:number,edge:string,cloth:string,thread:string)=>{
      p('drum',cx,cy,.51,w,1,d,edge); p('drum',cx,cy,1.04,w-8,.64,d-8,cloth);
      for(let i=0;i<20;i++){const a=i*Math.PI/10;
        p('smooth',cx+Math.cos(a)*(w*.5-8),cy+Math.sin(a)*(d*.5-7),1.58,8,.88,2,thread,
          Math.atan2(Math.cos(a)*(d*.5-7),-Math.sin(a)*(w*.5-8)));}
    };
    if(loft){
      // Sail loft: a stitched compass lies flush underfoot. The half-model
      // and rolled bolts stay above the existing north-wall storage.
      const blue='#254661', lagoon='#357f88', flax='#ffdfa5', red='#d45843';
      inlay(123,112,blue,lagoon,'#88c9ba');
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, len=i%2?21:36;
        for(const side of [-1,1]){
          p('smooth',cx+Math.cos(a)*len*.55-Math.sin(a)*side*2,
            cy+Math.sin(a)*len*.55+Math.cos(a)*side*2,2.1,len,.68,4,
            side<0?blue:i===6?red:flax,a-side*.11);
        }
      }
      p('drum',cx,cy,2.7,10,1,10,flax);
      const ship=cx+53; // Keep clear of the original central pendant.
      p('plushPanel',ship,8,48,88,56,5,blue);
      p('plushBlock',ship,12,32,62,7,6,red);
      p('block',ship,13,53,3,40,3,flax);
      // Stepped fabric panels form two triangular sails.
      for(let i=0;i<6;i++){
        const w=5+3*i;
        p('plushBlock',ship-3-w/2,14,68-i*5,w,5.4,3,flax);
        if(i<5)p('plushBlock',ship+3+w/2,14,63-i*5,w,5.4,3,'#92dcd5');
      }
      for(const [i,color] of [red,flax,lagoon].entries()){
        const x=30+i*19;
        p('drum',x,21,42,16,24,16,color);
        p('drum',x,21,55,17,2,17,flax);
        p('drum',x,21,56,7,3,7,blue);
      }
      lamp(17,62,red,'#ffb450'); lamp(f.w-12,55,blue,'#81f4f8');
    }else if(post){
      const navy='#2b5269', salt='#80abae', cream='#eddec1', russet='#be725c';
      inlay(151,92,navy,'#507e8a','#adced0');
      // Envelope emblem is flat embroidery; the central walk line stays open.
      p('plushPanel',cx,cy,1.82,48,1.4,32,cream);
      for(const q of [-1,1])p('smooth',cx+q*10,cy+1,2.53,28,1,2,navy,q*.52);
      p('drum',cx,cy-4,2.77,8,1.7,8,russet);
      // Cropped wall-mounted pigeonholes, built over the existing north wall/rack band.
      p('plushBlock',cx+20,12,33,111,48,16,navy);
      p('plushPanel',cx+20,20,52,105,4,5,salt);
      for(const u of [-1,1])for(const v of [-1,1])for(let i=-1;i<=1;i++){
        const x=cx+20+i*29+u*.025,z=32+v*11;
        if(u===-1){p('plushPanel',x,20.6,z,26,19,3,'#3a6578');continue;}
        p('plushPanel',x,22.3,z-1.9,17,11,2.5,i===1?russet:cream);
        for(const slope of [-1,1])p('smooth',x+slope*3.2,23.9,z-1.8,8,1.3,1.1,salt,slope*.52);
      }
      p('plushBlock',f.w-22,29,18,20,31,22,russet);
      p('plushPanel',f.w-22,41,22,14,11,3,cream);
      lamp(24,20,'#577a9b','#a4def0'); lamp(f.w-24,22,'#526a85','#f5ba73');
      p('plushRound',19,65,13,13,20,13,salt); p('plushRound',18,62,25,8,14,9,'#dda889');
    } else {
      const pink='#ce7995', cream='#f8d9ad', mint='#6ba99b', berry='#8d5277';
      inlay(179,100,berry,'#cf8da6','#f5d2bc');
      for(const [i,x] of [-34,0,34].entries()){
        const col=[cream,mint,'#f4b6c1'][i];
        p('smooth',cx+x,cy+5,1.95,16,1.2,20,'#b27e6c',.08);
        p('smooth',cx+x,cy-8,2.18,27,1.55,22,col);
        p('smooth',cx+x-4,cy-12,2.54,7,1.22,5,'#fff2c8');
      }
      // A shallow stitched flavor board and striped awning on either side of
      // the existing north door, outside the center north/south passage.
      for(const side of [-1,1]){
        const x=cx+side*115;
        p('plushBlock',x,16,35,106,48,16,berry);
        p('plushPanel',x,24,37,91,34,4,'#f1a7b1');
        p('plushPanel',x,27,37,83,27,3,'#72476a');
        for(let i=-2;i<=2;i++)p('plushRound',x+i*17,31,58,16,10,23,i%2?pink:cream);
        for(const [i,u] of [-23,0,23].entries()){
          p('smooth',x+u,29,33,7,11,2,'#d49b71');
          p('plushRound',x+u,30,41,14,11,4,[cream,mint,'#f1a7b1'][i]);
        }
      }
      lamp(26,23,berry,'#ffce8d');lamp(f.w-26,23,pink,'#ffd8a2');
    }
    plate={rows,lights};byRoom.set(f,plate);
  }
  for(const r of plate.rows) stamp(...r);
  for(const r of plate.lights) glow(...r);
  return true;
}
