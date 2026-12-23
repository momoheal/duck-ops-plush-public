// R15 floor finish: stationary, stitched into the existing terrain texture.
// No extra mesh, material, texture, tile or collision is created.
import type { Floor, RaidMapId } from './map';

const cloth: Partial<Record<RaidMapId,readonly [string,string,string]>> = {
  bedroom:['#543b60','#ecccad','#957399'], island:['#786343','#f5dfab','#aa8660'],
  spool:['#846043','#f8df9b','#bc9353'], skerries:['#42686b','#f0d4a4','#83a996'],
  harbor:['#3e5963','#ddcaa4','#7c9697'], foundry:['#58564f','#e8c798','#a2805f'],
  playland:['#9b6577','#fff0c8','#cf9a9e'], hatchery:['#635171','#ebd4aa','#9b838f'],
  desert:['#925f43','#fae1a4','#ca9c50'], outpost:['#527388','#eff4e3','#98b8c4'],
  airbase:['#4c635f','#e2d6a5','#94a08d'], mausoleum:['#795768','#e4c48d','#a98981'],
};
export function paintStitchedFloorEdge(c:CanvasRenderingContext2D,mapId:RaidMapId,f:Floor):boolean {
 const tint=cloth[mapId];
 if(!tint || f.w<105 || f.h<90) return false;
 const [shadow,thread,tape]=tint;
 // Four quiet folded corners, not a new boundary spanning a doorway.
 const inset=Math.min(27,Math.max(14,Math.min(f.w,f.h)*.10));
 const reach=Math.min(f.roofed?72:55,Math.min(f.w,f.h)*.22);
 const step=Math.max(9,reach*.18);
 c.save();
 c.beginPath();c.rect(f.x+1,f.y+1,f.w-2,f.h-2);c.clip();
 c.lineCap='round';c.lineJoin='round';
 for(const sx of [-1,1])for(const sy of [-1,1]){
   const x=sx===1? f.x+inset : f.x+f.w-inset;
   const y=sy===1? f.y+inset : f.y+f.h-inset;
   c.beginPath();c.moveTo(x+sx*reach,y);
   c.arcTo(x,y,x,y+sy*reach,7);
   c.lineTo(x,y+sy*reach);
   c.strokeStyle=shadow;c.globalAlpha=.40;c.lineWidth=f.roofed?8:6;c.stroke();
   c.strokeStyle=tape;c.globalAlpha=.66;c.lineWidth=f.roofed?5:4;c.stroke();
   c.beginPath();
   for(let q=step*1.4;q<reach-2;q+=step) {
     c.moveTo(x+sx*q,y+sy*.5);c.lineTo(x+sx*(q+Math.min(5,reach-q)),y+sy*.5);
     c.moveTo(x+sx*.5,y+sy*q);c.lineTo(x+sx*.5,y+sy*(q+Math.min(5,reach-q)));
   }
   c.globalAlpha=.86;c.strokeStyle=thread;c.lineWidth=1.6;c.stroke();
 }
 c.restore();
 return true;
}