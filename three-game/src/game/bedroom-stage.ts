// The child's room is a cutaway set: all new pieces are render-only and
// share the existing felt batches. Boundary and furniture collision stay authored in the map.
type Piece='plushPanel'|'plushRound'|'smooth'|'drum'|'block'|'pine';
type Stamp=(shape:Piece,x:number,y:number,z:number,w:number,h:number,d:number,color:string,turn?:number,alpha?:number,pitch?:number,roll?:number)=>void;
type Visible=(x:number,y:number,extent?:number)=>boolean;

export function showBedroomStage(p:Stamp,visible:Visible,_px:number,_py:number,w:number,h:number) {
  const cream='#f4dab7', pink='#bc7788', clay='#a75f75', merlot='#70465e',
    moss='#689584', gold='#edbe73', sky='#8faeba', oak='#c38b70';

  // Chunked wall sections cull independently; side pieces are low cutaways.
  for(let x=128,i=0;x<w-45;x+=178,i++){
    const n=Math.min(179,w-39-(x-89));
    if(!visible(x,65,202))continue;
    // Upholstered inserts used to pinch apart at their corners. One
    // recessed backing and contiguous rails close the daylight gaps.
    p('block',x,50,82,n+8,157,28,'#87556d');
    p('block',x,53,84,n+2,155,29,i%2?'#ae697d':'#ab647a');
    // Broad, padded felt rectangles and a shallow stitched crown. Let shape,
    // rather than higher-frequency grit, carry the wall material in motion.
    p('plushPanel',x,68,110,n-13,67,12,i%2?'#bc8290':'#bb7b91');
    p('plushPanel',x,72,151,n+1,10,17,'#dfb39f');
    if(n>125) for(const seamX of [-62,-37,-12,13,38,63]){
      p('smooth',x+seamX,76,137,11,3,2.7,'#deb1a3',0,1,0,.13);
    }
    p('block',x,65,29,n+1,57,15,'#527668');
    p('block',x,72,63,n+4,9,11,'#ebc293');
    p('block',x,72,7,n+4,12,13,'#cf987d');
    p('block',x,53,160,n+4,13,37,'#d4a397');
    // Two padded sage-panel inserts replace four flat strips, so the
    // wall reads as felt upholstery without adding to the stamp budget.
    for(const d of [-n*.25,n*.25]){
      p('plushPanel',x+d,72.5,31,n*.47-7,43,6,i%2?'#739589':'#6a8f83');
      p('plushPanel',x+d,76.2,32,n*.47-17,31,4.5,i%2?'#7f9d89':'#759889');
    }
    // Tiny fabric tufts, not an all-over noisy pattern.
    if (i%2===0) for(const z of [89,120])for(const d of [-53,52])
      p('plushRound',x+d,67,z,8,9,5,'#c78d9d');
  }
  // A shallow, upholstered dollhouse floor lip describes the complete cutaway.
  // Unlike the rear wall, it lives past the playable edge and never acts as a fence.
  for (const side of [-1,1]) {
    const x=side<0?-10:w+10;
    for(let a=43;a<h;a+=176) {
      const span=Math.min(176,h-a), y=a+span/2;
      if(!visible(x,y,span/2+34))continue;
      p('block',x,y,7,19,16,span+.5,'#80536b');
      p('block',x,y,15,21,5,span+.5,'#c49589');
      for(let s=15;s<span-8;s+=24)p('smooth',x-side*7,a+s,18,5,2,9,'#e3bca3',0,1,0,.1);
    }
  }
  // The opening in the front trim frames the real bedroom exit instead of adding
  // several competing doorposts. The tunnel itself remains inside the room.
  for(const [left,right] of [[0,58],[221,w]]) {
    for(let a=left;a<right;a+=176){
      const span=Math.min(right-a,176), x=a+span/2;
      if(!visible(x,h+10,span/2+34))continue;
      p('block',x,h+10,7,span+.5,16,19,'#80536b');
      p('block',x,h+10,15,span+.5,5,21,'#c49589');
      for(let s=15;s<span-8;s+=24)p('smooth',a+s,h+3,18,9,2,5,'#e3bca3',0,1,0,.1);
    }
  }

  // Woven pennants on the rear wall; asymmetric ornaments make the room feel occupied.
  for(let i=0;i<23;i++){
    const x=118+i*64;
    if((x>=550&&x<=924)||!visible(x,77,120))continue;
    const z=127-15*Math.sin(Math.PI*((i%7)/7));
    const color=[pink,gold,moss,sky,'#dca690'][i%5];
    const zNext=127-15*Math.sin(Math.PI*(((i+1)%7)/7));
    if(i!==22)p('block',x+32,74,(z+zNext)/2+14,68,4,5,'#dfbc84',0,1,0,Math.atan2(zNext-z,64));
    p('smooth',x,76,z+14,9,8,8,'#ffce78');
    p('pine',x,77,z,34,29,8,color,0,1,0,Math.PI+.10*Math.cos(i));
    p('smooth',x,80,z+7,6,5,4,cream);
  }
  // Three embroidered heirlooms follow the little duck's journey around the room:
  // a moonlit window, the yellow duck and its sewn star, and a dawn Threadgate.
  const picture=(x:number,z:number,accent:string,motif:'moon'|'duck'|'gate')=>{
    if(!visible(x,81,127))return;
    p('plushPanel',x,70,z,103,73,17,oak);
    p('plushPanel',x,79,z,94,65,8,'#a47761');
    p('plushPanel',x,82,z,89,60,8,cream);
    p('plushPanel',x,86,z,76,49,5,accent);
    for(const u of [-37,37]) for(const v of [-21,21])
      p('smooth',x+u,88.8,z+v,6.5,1.7,2.4,'#f8e4c8',0,1,0,Math.sign(u*v)*.37);
    const cross=(u:number,v:number,size:number)=>{
      p('plushRound',x+u,91,z+v,size,size*.27,4,gold);
      p('plushRound',x+u,91,z+v,size*.27,size,4,'#f8dfa0');
    };
    if(motif==='moon'){
      p('plushRound',x-12,90,z+3,30,33,6,gold);
      p('plushRound',x-4,94,z+9,24,27,5,accent);
      for(const [u,v,a] of [[20,12,10],[14,-9,6],[-26,-13,5]])cross(u,v,a);
    }else if(motif==='duck'){
      p('plushRound',x-8,90,z-6,36,24,6,gold);
      p('plushRound',x+1,92,z-8,20,11,4,'#d99c58',0,1,0,.20);
      p('plushRound',x+5,91,z+8,24,24,6,'#efcc76');
      p('plushRound',x+19,96,z+6,13,6,3,'#cb7954');
      p('plushRound',x+10,96,z+13,3,4,3,merlot);
      cross(26,16,9);
    }else{
      // Copper binding around a padded oval gives a legible portal emblem,
      // not another duplicate of the moon silhouette.
      p('plushRound',x+4,91,z+2,30,41,5,gold,0,1,0,.10);
      p('plushRound',x+4,94,z+2,23,34,5,'#85aeb0',0,1,0,.10);
      p('plushRound',x+4,97,z+1,13,23,3,'#687c9b',0,1,0,.10);
      cross(-21,13,9);
      p('plushRound',x-19,92,z-12,20,4,4,'#cba98d');
    }
  };
  picture(163,100,'#697995','moon');
  picture(455,107,'#618980','duck');
  picture(1444,103,'#75657d','gate');
  if(visible(1102,113,181)) {
    p('plushPanel',1100,88,74,195,14,56,oak);
    p('plushPanel',1100,112,79,195,8,11,cream);
    const spines=[pink,sky,gold,moss,clay];
    for(let j=0;j<5;j++){
      const x=1032+j*19,z=94+j%3*3;
      p('plushPanel',x,99,z,16,38+j%3*6,31,spines[j],0,1,0,(j-2)*.047);
      p('smooth',x,114,z-2,7,5,2,cream);
    }
    p('plushRound',1156,97,98,38,37,32,'#e5bc9c');
    p('plushRound',1155,102,121,35,29,31,'#e5bc9c');
    for(const dx of [-8,8]){
      p('plushRound',1155+dx,101,143,9,22,8,'#e5bc9c');
      p('smooth',1155+dx,105,142,4,15,3,pink);
      p('smooth',1155+dx*.68,117,125,3,3,2,merlot);
    }
    p('smooth',1155,118,119,6,4,3,pink);
  }
}
