// Map-scoped textile furniture and farm props. Local XYZ dimensions are drawn
// through the existing stamp path; no props, collision footprints or IDs change.
type Shape = 'block' | 'plushBlock' | 'plushPanel' | 'plushRound' | 'distantRound' | 'drum' | 'ring' | 'squarePyramid';
type Row = [Shape,number,number,number,number,number,number,string,number?,number?,number?];
type Part = (...row:Row)=>void;
type Plan = { rows: Row[], shadow?: [number,number] };
const cream='#f4d79a', ink='#57413d', brass='#e5b27b';
const jade='#367471', deepJade='#305c5d', red='#a54e47', coral='#cb6852';

function plan(draw:(p:Part)=>void, shadow?:Plan['shadow']):Plan {
  const rows:Row[]=[];
  draw((...a)=>rows.push(a));
  return {rows,shadow};
}

const bench=(main:string,edge:string)=>plan(p=>{
  // A solid pair of turned felt supports rather than floating seat slats.
  for(const x of [-20,20]){
    p('plushBlock',x,4,7,7,14,12,ink);
    p('plushBlock',x,-7,16,6,25,7,ink);
  }
  p('plushPanel',0,1,16,54,5,22,edge);
  p('plushPanel',0,1,19,49,5.5,18,main);
  p('plushPanel',0,-8,27,54,12,8,edge);
  p('plushPanel',0,-5.2,27,47,9,4.5,main);
  for(const x of [-15,0,15])p('distantRound',x,-2.6,27,3.1,3.1,2.1,cream);
});

const mailbox=(main:string,edge:string)=>plan(p=>{
  p('plushBlock',0,1.5,10,6.5,20,7,ink);
  p('plushBlock',0,1.5,3.2,11.4,6.4,10.4,edge);
  p('plushBlock',0,0,26,25,19,21,main);
  p('plushPanel',0,-.7,36,27,7,23,edge);
  p('plushPanel',0,9.9,26.5,20,13,3,main);
  // Face reads from normal overhead camera, with tucked inset opening and button.
  p('plushPanel',0,11.35,29.4,11.8,1.9,1.3,ink);
  p('distantRound',0,11.5,24.4,4.4,4.4,1.5,brass);
  p('plushPanel',13,0,28,2.6,6.5,3,ink);
  p('plushPanel',14.2,0,34,2.2,10,2.6,coral);
  p('plushPanel',13.4,2.5,38.5,3,3,6.5,cream);
});

const well=(stone:string,rim:string,wood:string)=>plan(p=>{
  p('drum',0,0,10,48,19,48,stone);
  p('drum',0,0,3.7,48,7.4,48,wood);
  p('drum',0,0,21,45,6,45,rim);
  p('drum',0,0,24,33,1.5,33,'#32696e');
  p('ring',0,0,24.7,34,1.15,34,'#a8cab8');
  p('ring',0,0,24.78,20,1,20,'#63a8a5');
  // Four marks on the near bowl, large enough to read as quilting at play scale.
  for(const x of [-12,-4,4,12]) {
    const y=Math.sqrt(23**2-x*x);
    p('plushPanel',x,y-.8,13+(x===-4||x===4?1.6:0),3,1.5,2.1,rim);
  }
  for(const x of [-17,17])p('plushBlock',x,0,34,4,28,4,wood);
  p('plushPanel',0,0,48,41,5,6,rim);
  p('drum',0,0,41,1.4,12,1.4,ink);
  p('drum',0,0,33,7.8,6,7.8,'#b47d53');
  p('ring',0,0,36,7.8,1.3,7.8,rim);
});

const silo=plan(p=>{
  p('drum',0,0,87,101,174,101,'#e6be86');
  // broad rolled cloth rings give the panels enough contrast from gameplay height.
  for (const z of [9,52,96,140,171]) {
    p('drum',0,0,z,106,8,106,red);
    p('ring',0,0,z+4,105,1.5,105,cream);
  }
  p('plushRound',0,0,177,112,73,112,jade);
  p('ring',0,0,169,107,1.3,107,deepJade);
  p('drum',0,0,209,19,8,19,cream);
  for (const x of [-11,11])p('plushPanel',x,53,90,5,175,5,ink);
  for (let i=1;i<=9;i++)p('plushPanel',0,54,i*18,26,3.3,5.2,cream);
  p('plushPanel',29,40.7,115,24,21,5,cream);
  p('plushPanel',29,43,115,18,15,3,coral);
},[122,122]);

const cart=plan(p=>{
  // Friendly tractor silhouette stays legible: stack + hood east, cab west.
  p('plushBlock',0,0,34,109,39,51,red);
  p('plushPanel',29,0,48,52,17,48,coral);
  p('plushBlock',-27,0,68,48,45,48,deepJade);
  p('plushPanel',-26,0,73,45,25,49,'#88b9af');
  p('plushPanel',-26,0,94,61,9,58,cream);
  p('plushBlock',30,12,69,8,48,8,ink);
  p('drum',30,12,92,10,4,10,brass);
  for(let i=-1;i<=1;i++)p('plushPanel',54,i*10,46,6,13,4,'#88443e');
  for(const side of [-1,1]) {
    for(const dx of [-37,42]) {
      const r=dx<0?30:21;
      p('drum',dx,side*31,r,r*2,17,r*2,ink,Math.PI/2);
      p('drum',dx,side*40,r,r,6,r,brass,Math.PI/2);
      p('distantRound',dx,side*43,r,9,9,3,'#f2dbab');
    }
    p('plushPanel',55,side*16,43,8,12,12,cream);
  }
},[138,84]);

// Independent Market Lane clock: its small sewn plinth replaces only the
// former billboard at this spot, within the same ground collision footprint.
const streetClock=plan(p=>{
 const tile='#b95648', roof='#d36853', clay='#af7154', paper='#fff1c9', night='#344f62';
 p('plushBlock',0,0,3.5,44,7,32,'#927454');
 p('plushBlock',0,0,10,39,8,30,paper);
 p('plushBlock',0,-.6,38,35,53,27,'#e2bf89');
 p('plushBlock',0,-.6,51,37,6,28,clay);
 p('plushBlock',0,-.6,71,36,35,28,tile);
 p('plushBlock',0,12.7,26,13,24,3,clay);
 p('plushRound',0,14,34,13,10,1.6,'#855745');
 p('distantRound',3,14.7,25,2.3,2.3,1.3,brass);
 for(const x of [-13.5,13.5])p('plushPanel',x,13,44,3.5,46,3.5,paper);
 p('plushBlock',0,0,92,44,7,32,clay);
 p('plushPanel',0,0,95,44,3.5,32,paper);
 p('squarePyramid',0,0,106.2,43,21.5,31,roof);
 p('drum',0,0,118.5,3,12,3,ink);
 p('plushRound',0,0,123.5,5,5,5,brass);
 // lowPolyProp's last slots are pitch / opacity / roll, not yaw / pitch.
 const pitch=Math.PI*.40;
 const tiltSin=Math.sin(pitch), tiltCos=Math.cos(pitch);
 const dial=(u:number,v:number,n:number)=>[u,22.5-v*tiltCos+n*tiltSin,74+v*tiltSin+n*tiltCos] as const;
 p('drum',...dial(0,0,0),37,5.8,37,brass,pitch);
 p('drum',...dial(0,0,2.65),32,3,32,night,pitch);
 p('drum',...dial(0,0,4.0),27.8,1.9,27.8,paper,pitch);
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4, d=10.7, size=i%2?1.55:2.45;
   p('plushPanel',...dial(d*Math.cos(a),d*Math.sin(a),5.3),size,1.35,size,night,pitch);
 }
 for(const [a,length] of [[Math.PI*5/6,7.7],[Math.PI/6,10.2]]){
   for(let n=2;n<length+.1;n+=2){
     p('plushPanel',...dial(Math.cos(a)*n,Math.sin(a)*n,6.15),2.8,1.55,2.8,night,pitch);
   }
 }
 p('drum',...dial(0,0,7.3),3.8,1.25,3.8,brass,pitch);
},[46,36]);

const benches=[bench(jade,'#a66652'),bench('#b46e68',red)];
const mailboxes=[mailbox(jade,'#76948b'),mailbox(red,'#d49b70')];
const wells=[well('#8a8b83','#d9bc93','#975f49'),well('#b3906c','#f1ca87','#9f5f42')];

export function drawRuralProp(mapId:string, kind:string, x:number, y:number, part:Part, contactShadow:(w:number,d:number)=>void):boolean{
  let art:Plan|undefined;
  if(mapId==='island'){
    // The central kiosk and its 3 custom seats are a later Duck Town render
    // layer. This branch is for ordinary lakeside/roadside benches only.
    if(kind==='bench_park' && !((x===1790 || x===1960) && (y===1340 || y===1490)))
      art=benches[x>950?1:0];
    else if(kind==='mailbox')art=mailboxes[x>1120?1:0];
    else if(kind==='well')art=wells[0];
    else if(kind==='billboard' && x===2265 && y===960)art=streetClock;
  }else if(mapId==='spool'){
    if(kind==='silo')art=silo;
    else if(kind==='farmCart')art=cart;
    else if(kind==='well')art=wells[1];
    else if(kind==='mailbox')art=mailboxes[1];
  }
  if(!art)return false;
  if(art.shadow)contactShadow(...art.shadow);
  for(const row of art.rows)part(...row);
  return true;
}
