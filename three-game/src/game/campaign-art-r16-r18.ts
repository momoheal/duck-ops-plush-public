/** R16–18: bounded replacement art, using the existing felt batches. */
type Shape='block'|'drum'|'pine'|'plushPanel'|'plushRound'|'distantRound'|'distantBlock'|'smooth';
type Part=(s:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,
  pitch?:number,opacity?:number,roll?:number)=>void;
type Row=Parameters<Part>;
const CREAM='#ffe6b5', HONEY='#edbc73', BERRY='#ac5c75', PLUM='#624b61',
  LEAF='#3d7469', TEAL='#69a398', INK='#344b53', OAK='#88634d';

export function stampRailwayQuilt(p:Part,width:number) {
  const h=width*.5+27;
  for (const dx of [-.38,0,.38]) for (const y of [13,41]) {
    p('block',dx*width,y,40,7,76,7,INK);
    p('plushPanel',dx*width,y,77.5,10,4,10,'#d6b485');
  }
  p('plushPanel',0,27,82,width+54,8,54,LEAF);
  p('plushPanel',0,27,86,width+45,4,47,TEAL);
  // Seven long padded panels break the formerly flat roof into seamed strips.
  for(let i=-3;i<=3;i++){
    const panel=(2*h-15)/7;
    p('plushPanel',i*panel,27,88,panel-1.7,4.6,45,i%2===0?'#75aa9d':'#628d83');
  }
  p('plushPanel',0,54,82,width+44,10,5,HONEY);
  p('plushPanel',0,56,81,width*.46,17,5,'#264b54');
  p('distantBlock',0,59.4,80,width*.39,1.7,1.2,'#c69c57');
  // Silhouette of a stitched steam engine: the locomotive reads in either locale.
  p('plushPanel',-.038*width,59.2,83,17,6,3,CREAM);
  p('plushPanel',-.085*width,59.2,85,8,11,3,CREAM);
  p('plushPanel',.002*width,59.2,86,4,7,3,HONEY);
  p('plushPanel',.069*width,59.2,84,13,8,3,CREAM);
  for(const u of [-.092,-.035,.013,.06,.081])p('distantRound',u*width,60,80,4,4,2.4,HONEY);
  for (const dx of [-.28,.28]) {
    const x=dx*width;
    p('plushPanel',x,24,20,46,6,16,OAK);
    p('plushPanel',x,24,23,44,3.5,15,BERRY);
    p('plushPanel',x,29,28,46,12,4,'#aa7755');
    p('plushPanel',x,31,28,42,9,3,'#85a99c');
    for (const side of [-1,1]) {
      p('block',x+side*18,24,10,4,20,4,INK);
      p('distantRound',x+side*14,33,28,2.7,2.7,1.5,CREAM);
    }
  }
}

const farmBody:Row[]=[
 ['drum',0,0,7,112,14,112,'#bca480'],
 ['drum',0,0,16,100,8,100,'#ddbc8a'],
 ['drum',0,0,34,96,36,96,'#eee0be'],
 ['drum',0,0,70,84,36,84,'#ebd7af'],
 ['drum',0,0,104,72,34,72,'#f2e4c5'],
 ['drum',0,0,135,60,30,60,'#ebd7af'],
 ['drum',0,0,87,79,7,79,'#c98088'],
 ['drum',0,0,121,67,7,67,'#7f9d88'],
 ['plushPanel',0,46,28,26,31,6,LEAF],
 ['plushRound',0,47,41,26,17,6,LEAF],
 ['plushPanel',0,48,27,19,30,4,'#568f7b'],
 ['plushPanel',0,48,14,31,4,9,HONEY],
 ['distantRound',7,50,28,4,4,3,CREAM],
 ['pine',0,0,173,80,46,80,'#bd6c72'],
 ['drum',0,0,151,75,5,75,'#e4a781'],
 ['distantRound',0,0,198,15,15,15,HONEY],
 ['block',0,36,174,12,12,55,OAK],
 ['plushRound',0,63,174,27,27,16,PLUM],
 ['plushRound',0,70,174,16,16,9,HONEY],
];
for(const side of [-1,1]){
 farmBody.push(['plushPanel',side*17,37,104,16,21,7,OAK],['plushPanel',side*17,40,105,12,15,5,TEAL],
  ['distantBlock',side*17,43,104,2.2,13,2,CREAM],['distantBlock',side*17,43,104,10,2.2,2,CREAM],
  ['plushRound',side*29,38,17,23,11,14,'#866049'],['plushRound',side*29,42,21,19,9,10,'#7ba16f']);
}
export function stampWheatfieldWindmill(p:Part,time:number) {
  for (const row of farmBody)p(...row);
  const spin=time*.55;
  for(let i=0;i<4;i++){
    const a=spin+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const at=(s0:Shape,u:number,v:number,y:number,w:number,h:number,d:number,color:string)=>
      p(s0,c*u-s*v,y,174+s*u+c*v,w,h,d,color,0,1,a);
    at('distantBlock',50,0,63,96,5,6,OAK);
    at('plushPanel',58,10,63,76,16,4,i%2?'#d98a91':'#f8dbab');
    at('plushPanel',58,10,65.4,71,11.9,2.4,i%2?'#e5a5a4':'#fdeac9');
    for(const lane of [36,59,82])at('distantBlock',lane,10,67,1.7,12,1.6,i%2?'#fce5c2':'#cf8e75');
    at('distantRound',94,10,65.6,4.6,7.5,3,i%2?'#f2cb91':'#d98a91');
  }
}

const parkWelcome:Row[]=[];
for (const s of [-1,1]) {
  parkWelcome.push(['plushPanel',s*63,0,23,15,46,17,PLUM],
    ['drum',s*63,0,6,27,12,25,INK],['plushRound',s*63,0,43,23,16,21,HONEY],
    ['plushPanel',s*63,2,21,16.7,5,18.7,TEAL],['plushPanel',s*63,3,35,17,5,18,CREAM]);
}
parkWelcome.push(['plushPanel',0,0,55,178,58,17,BERRY],
 ['plushPanel',0,5,55,168,49,12,HONEY],['plushPanel',0,8,55,147,39,6,'#476775'],
 ['plushPanel',0,1,83,62,9,12,PLUM],
 ['plushRound',0,4,86,49,21,20,'#bf7f91'],['plushRound',-5,10,86,24,12,11,CREAM],
 ['plushRound',4,11,92,15,15,9,CREAM],['plushRound',12,14,90,12,5,5,'#dd9b52'],
 ['distantRound',6,15,94,2.7,2.7,2,INK]);
for (const z of [34,76]) for (let i=-4;i<=4;i++)
  parkWelcome.push(['distantRound',i*17,11,z,5.5,2.2,2.5,CREAM,0,1,-.12]);
for (const side of [-1,1]) {
  parkWelcome.push(['plushPanel',side*78,8,61,13,18,7,TEAL,0,1,side*.31],
    ['distantRound',side*78,12,62,5,5,3,CREAM],['distantRound',side*22,10,87,6,6,5,HONEY]);
}
export function stampPlaylandWelcome(p:Part) { for (const row of parkWelcome)p(...row); }

