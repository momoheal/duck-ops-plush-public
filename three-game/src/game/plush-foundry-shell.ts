import type { Floor } from './map';

type Stamp = (shape:'block'|'drum'|'smooth'|'hangarRoof',x:number,y:number,z:number,w:number,h:number,d:number,
  color:string,pitch?:number,yaw?:number,roll?:number,alpha?:number)=>void;

// All coordinates relative to the existing room centre. Only the upper envelope
// is new: the walkable plan, real openings, loot, machinery and cutaway stay put.
export function foundryShell(stamp:Stamp,floor:Floor,w:number,d:number,t:number,link:boolean) {
  const sorting=floor.name==='分拣车间', furnace=floor.name==='炉前控制室';
  const west=-w*.5, east=w*.5, back=-d*.5, front=d*.5;
  const steel='#476471', slate='#34434d', teal='#557b79', copper='#ad523e',
    red='#854135', brass='#d99761', ivory='#ecd3ad', glass='#87aa9c';
  const rustPanels=['#ba6852','#a95c47','#bd705b'];
  const tealPanels=['#567c7b','#527673','#608482'];
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,pitch=0,yaw=0,roll=0)=>
    stamp('block',x,y,z,w,h,d,c,pitch,yaw,roll);
  const disc=(x:number,y:number,z:number,w:number,h:number,c:string)=>
    stamp('drum',x,y,z,w,h,w,c);
  // Felt edging: broad seam plus just a few stitches at the corners. The
  // existing blocks/drums already share the scene's felt shader and batches.
  const binding=(x:number,y:number,z:number,width:number,c:string,marked=false)=>{
    box(x,y,z,width,9,11,c);
    if(!marked)return;
    for(const n of [-.44,-.39,.39,.44])box(x+width*n,y+5,z+1,9,4,5,ivory,0,0,-.18);
  };
  const panes=(x:number,y:number,z:number,width:number,h:number,n:number)=>{
    box(x,y,z,width,h,8,slate);
    const cell=width/n;
    for(let j=0;j<n;j++) {
      const u=x-width*.5+cell*(j+.5);
      // The light fabric sits inset in a dark frame, with the brighter top
      // corner sewn in instead of painting the entire panel bright cyan.
      box(u,y+4,z,cell-7,h-7,6,j%3===1?'#78988e':glass);
      box(u-cell*.12,y+7,z+h*.20,cell*.42,4,4,'#c2c69e');
    }
    binding(x,y+4,z+h*.5,width+7,brass);
    box(x,y+4,z-h*.5,width+7,6,12,steel);
  };
  // Pressed seams across a padded section keep big sheets rectangular. A single
  // skinny rounded slab leaves four open corners at the original bay dimensions.
  const shed=(x:number,y:number,z:number,width:number,depth:number,rise:number,c:string)=>{
    const pitch=-Math.atan2(rise,depth),len=Math.hypot(rise,depth);
    const cols=Math.round(width/55);
    // Broad individual quilt panels replace the thin rib strips one-for-one.
    // Put the continuous backing under them to avoid holes/z-fighting.
    box(x,y,z+rise*.5-2,width,10,len,c,pitch);
    const quilts=Math.max(3,Math.ceil(cols*.60)), cell=width/quilts;
    for(let j=0;j<quilts;j++) {
      const u=x-width*.5+cell*(j+.5);
      box(u,y,z+rise*.5+2,cell-3,17,len-2,rustPanels[j%3],pitch);
    }
    for(const s of [-1,1])box(x+s*(width*.5-4),y,z+rise*.5+4,8,12,len+2,red,pitch);
    binding(x,y+depth*.5,z+rise+4,width+9,brass,true);
    binding(x,y-depth*.5,z,width+7,red);
    // Stepped infill under the two rakes closes the ends to the lower deck.
    for(const s of [-1,1])for(let k=1;k<=6;k++) {
      const h=rise*(k-.5)/6;
      box(x+s*(width*.5-6),y+depth*((k-.5)/6-.5),z+h*.5-2,12,h+2,depth/6+1,steel);
    }
    panes(x,y+depth*.5-3,z+rise*.49,width-16,rise-8,cols);
  };
  const fan=(x:number,y:number,z:number,r:number)=>{
    box(x,y,z+6,r*2.25,15,r*2.25,slate);
    disc(x,y,z+17,r*2,12,'#ad875f'); disc(x,y,z+24,r*1.76,6,slate);
    for(let i=0;i<3;i++)box(x,y,z+28,r*1.48,5,r*.22,'#739992',0,t*.57+i*Math.PI/3);
    disc(x,y,z+31,r*.47,9,brass);
    // A recessed embroidery cross makes each rotating hub read as a button.
    box(x,y,z+35,r*.25,2,3,'#8b533e',0,t*.57+.32);
    box(x,y,z+35,r*.25,2,3,'#8b533e',0,t*.57+Math.PI/2+.32);
  };
  const flue=(x:number,y:number,z:number,h:number)=>{
    disc(x,y,z+9,77,19,slate);
    disc(x,y,z+h*.5,54,h,red);
    for(const band of [.22,.54,.82]){
      disc(x,y,z+h*band,57,h*.118,'#c99f7a');
      disc(x,y,z+h*(band+.045),58,4,'#e3bd8c');
    }
    disc(x,y,z+h,64,13,slate);
    disc(x,y,z+h+8,48,5,'#402f2c');
    for(let i=0;i<3;i++){
      const a=(t*.34+i/3+x*.01)%1;
      const q=a<0?a+1:a;
      stamp('smooth',x+q*32,y+Math.cos(q*4)*5,z+h+20+80*q,30+41*q,21+41*q,30+38*q,
        '#ead4b9',0,0,0,.62*(1-q));
    }
  };
  const rim=(x:number,y:number,z:number,width:number,depth:number,c:string)=>{
    for(const s of [-1,1]){
      box(x+s*(width*.5-6),y,z,12,13,depth,c);
      box(x,y+s*(depth*.5-6),z,width,13,12,c);
    }
  };
  const vent=(x:number,y:number,z:number,width:number,depth:number)=>{
    box(x,y,z+8,width,15,depth,slate);
    box(x,y,z+16,width-14,7,depth-12,glass);
    for(const a of [-.3,0,.3])box(x+width*a,y,z+20,5,6,depth,ivory);
  };

  const base=sorting?74:furnace?86:67;
  // The rack walls in the sorting hall are shorter than the others. The skirt
  // drops to their exact top at the front, with an opening over the south door.
  box(0,0,base-11,w,22,d,steel);
  rim(0,0,base,w,d,brass);
  const skirtStart=sorting?25:47;
  const south=(floor.doors??[]).find(p=>p.horizontal && p.y>floor.y+floor.h*.75);
  const door=south?south.x-floor.x-floor.w/2:0;
  const edge=south?south.width/2:0;
  const fascia=(a:number,b:number)=>{
    if(b-a<6)return;
    box((a+b)*.5,front-6,(base+skirtStart)*.5,b-a,base-skirtStart,13,sorting?teal:steel);
    if(b-a>100)panes((a+b)*.5,front-1,(base+skirtStart)*.5,b-a-23,Math.min(base-skirtStart-5,31),Math.ceil((b-a)/58));
  };
  if(south) {
    fascia(west,door-edge); fascia(door+edge,east);
    const depth=sorting?24:34;
    box(door,front+depth*.35,base-6,south.width+30,9,depth+12,slate,.12);
    box(door,front+depth*.85+5,base-8,south.width+33,11,9,brass);
    for(let i=-2;i<=2;i++)box(door+i*23,front+depth*.85+10,base-8,11,9,3,ivory,0,0,.25);
    for(const s of [-1,1])box(door+s*(edge+6),front,31,10,62,12,brass);
  }else fascia(west,east);

  if(sorting) {
    // Three north-light bays, a lower service spine, and a covered rail dock.
    const spine=114, dock=129, cx=spine*.5, bay=(d-dock-25)/3, width=w-spine-21;
    for(let j=0;j<3;j++){
      const v=back+13+bay*(j+.5);
      shed(cx,v,base+3,width,bay-3,68,copper);
    }
    const spineX=west+spine*.5+5;
    box(spineX,0,base+3,spine-14,11,d-19,teal);
    for(const k of [-.325,-.03,.265])vent(spineX,d*k,base+10,65,104);
    for(const k of [-.18,.116])fan(spineX,k*d,base+10,34);
    for(const s of [-1,1])box(spineX+s*44,0,base+11,7,8,d-23,ivory);
    const apron=front-dock*.5-6;
    box(cx,apron,base+6,width,12,dock-5,teal);
    for(const u of [-.28,0,.28])vent(cx+u*width,apron,base+11,94,47);
    // The covered duct bridges just the space between the two existing walls.
    // There are no support posts in the alley and the span fades at either end.
    if(link){
      for(const v of [105,136]) {
        box(east+24,v,base-2,64,24,24,slate);
        box(east+24,v,base+11,64,9,24,brass);
        for(const off of [5,43])box(east+off,v,base+5,7,28,28,ivory);
      }
    }
    return;
  }
  if(furnace){
    // A taller glazed monitor stands over the original crucible. Each side
    // drops to its own service roof; the flues sit on a shared brick plinth.
    const core=w*.54, length=d-78, top=base+71;
    box(0,-21,base+34,core,70,length,red);
    box(0,-21,top-2,core+12,12,length+14,red);
    rim(0,-21,top+9,core+12,length+14,brass);
    for(let i=0;i<6;i++){
      const pad=core/6;
      box(-core*.5+pad*(i+.5),-21,top+4,pad-3,16,length-7,rustPanels[i%3]);
    }
    panes(0,-21+length*.5,base+32,core-8,51,6);
    for(const v of [-.05,.21])vent(0,d*v,top+10,core*.66,65);
    for(const s of [-1,1]){
      const x=s*(core+w)*.25;
      const sideW=(w-core)*.5-9;
      box(x,0,base+1,sideW,10,d-22,steel);
      const bank=(d-26)/4;
      for(let b=0;b<4;b++)box(x,bank*(b-1.5),base+5,sideW-6,12,bank-3,tealPanels[(b+1)%3]);
      for(const f of [-.27,.04])fan(x,d*f,base+5,39);
      box(x,d*.305,base+14,64,20,121,steel);
      for(let j=0;j<6;j++)box(x,d*.305-40+j*16,base+27,47,6,6,ivory);
      box(x+s*51,0,base+11,8,9,d-24,brass);
    }
    box(0,-d*.318,top+18,212,25,101,red);
    for(const side of [-1,1])flue(side*59,-d*.32,top+27,side<0?119:88);
    return;
  }
  if(floor.name==='机车库'){
    stamp('hangarRoof',0,0,base+35,w-10,70,d-12,steel);
    for(let i=-2;i<=2;i++)stamp('hangarRoof',0,i*(d-20)/4,base+37,w-7,72,9,brass);
    panes(0,front-4,base+24,w*.62,32,5);
  }else if(floor.name==='主控室'){
    box(0,0,base+22,w*.81,42,d*.71,steel);
    panes(0,d*.355,base+22,w*.78,37,5);
    box(0,0,base+48,w*.87,13,d*.76,teal);
    rim(0,0,base+55,w*.87,d*.76,ivory);
    fan(-w*.215,-d*.033,base+56,31);
    vent(w*.15,0,base+56,83,54);
  }else if(floor.name==='炉渣堆场'){
    box(0,0,base,w-20,7,d-20,slate);
    for(const s of [-1,1]) {
      const x=s*w*.23;
      box(x,0,base+11,w*.42,19,d*.72,steel);
      for(let i=-2;i<=2;i++)box(x,i*d*.125,base+22,w*.35,6,10,teal);
    }
  }else if(floor.name==='南侧运转仓'||floor.name==='南侧包装库'){
    // Rail-side stores use a low quilted roof, rather than the tall monitor
    // used elsewhere in the plant. Keep the actual walls and door fascia.
    // Top z=84.5 (the generic shed reached about 125.5) and north inset=8.
    box(0,0,base+6,w-12,10,d-16,copper);
    const cell=(w-20)/3;
    for(let j=0;j<3;j++)box((j-1)*cell,0,base+12,cell-3,7,d-24,rustPanels[j]);
    rim(0,0,base+11,w-12,d-16,brass);
    for(const v of [-.19,.19])box(0,v*(d-16),base+15,w-20,3,4,'#dca06e');
  }else{
    const dock=54;
    shed(0,-dock*.5+3,base+2,w-25,d-dock-18,48,copper);
    for(const s of [-1,1])box(w*.27*s,front-27,base+6,w*.31,10,26,teal);
  }
}
