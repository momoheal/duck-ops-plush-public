// Visual-only maritime dressings. The boats are authored scenery props, not
// vehicles: anchors, rotations, water, collision and wake stay in the map.
import type { SceneryProp } from './map';

type Shape = 'block' | 'smooth' | 'drum' | 'boatHull' | 'boatInterior' | 'horizontalDrum' | 'gable' | 'roofLeft' | 'roofRight';
type Local = readonly [shape:Shape,x:number,y:number,z:number,
  w:number,h:number,d:number,color:string,pitch?:number,opacity?:number,roll?:number];
type Part = (...shape:Local) => void;
type Block = (x:number,y:number,z:number,w:number,h:number,d:number,color:string,a?:number)=>void;

const IVORY='#e9cda0', INK='#334a54', SEA='#447779';
const SIDES=[-1,1] as const;

function makeFreighter() {
  // Hull, waterline and pillowed deck use the same rounded geometry as R4.
  const p:Local[]=[
    ['smooth',0,0,31,478,43,140,'#2e505e'],
    ['smooth',0,0,38,469,22,134,'#a86553'],
    ['smooth',0,0,47,457,11,127,'#d0a277'],
    ['smooth',0,0,53,450,23,119,'#ab926e'],
    ['block',-123,0,78,85,47,79,'#dfc6a1'],
    ['block',-134,0,103,66,25,72,'#d9b58a'],
    ['block',-109,0,106,26,13,60,INK],
    ['block',-97,0,106,2.6,12,55,'#7eaca6'],
    ['smooth',-126,0,115.8,49,4,66,'#d49c68'],
  ];
  for(const x of [-177,-154]){
    p.push(['drum',x,9,113,17,45,17,'#9c6252']);
    p.push(['drum',x,9,137,20,7,20,'#393d45']);
    // One narrow binding where each stuffed chimney is cinched.
    p.push(['drum',x,9,117,18,3.5,18,'#e4b683']);
  }
  const cargo=['#aa6457','#5b8177','#c69c57','#777893'];
  const crowns=['#c17b69','#72998d','#d7ac69','#8c8aa3'];
  for(let i=0;i<4;i++)for(const side of SIDES){
    const x=-57+i*62,y=side*23, dye=(i+(side>0?1:0))%4;
    p.push(['block',x,y,69,56,25,39,cargo[dye]]);
    p.push(['block',x,y,81,53,4,36,crowns[dye]]);
    for(const offset of [-16,16]){
      p.push(['block',x+offset,y,83.5,3,2.9,37,IVORY]);
    }
  }
  for(const side of SIDES){
    // Off-white hem remains bound to the edge of the deck, not floating.
    p.push(['block',39,side*46,58,261,3.4,4.2,IVORY]);
    p.push(['smooth',207,side*11,55,12,3,5,'#e2b579']);
  }
  return p;
}
const freighter=makeFreighter();

function makeSkiff(fishing:boolean, late:boolean):readonly Local[] {
  // Same two authored shells, now with coordinated binding and sewn cabin.
  const hull=fishing?(late?'#a66b57':SEA):(late?'#c5cea9':'#c9c0a7');
  const trim=fishing?(late?'#e2ae85':'#91b1a1'):(late?'#d09b68':'#b46a5c');
  const p:Local[]=[
    ['boatHull',0,0,7,38,12,93,hull],
    ['boatInterior',0,0,7,38,12,93,fishing?'#2d5154':'#354858'],
  ];
  for(const side of SIDES) p.push(['block',side*12.1,0,9.4,2.6,2.5,38,trim]);
  if(fishing){
    p.push(
      ['block',0,-16,13,15,10,19,'#526e63'],
      ['block',0,-16,18,18,2.9,21,IVORY],
      ['block',0,-6.1,14.8,11,4.7,2.5,'#98c0b9'],
      ['block',0,-4.8,14.8,2,4.5,1.1,'#688b88'],
      ['block',0,12,9.3,23,4,7,'#a48053'],
      ['smooth',0,25,10.5,13,5.5,10,late?'#6e9390':'#c0905a'],
      ['block',0,25,13.2,2.1,1.7,8,'#ecc995'],
    );
  }else{
    p.push(
      ['block',0,-15,12,15,7,17,INK],
      ['block',0,-8.5,16.6,14,5.4,2.5,'#9abdb4'],
      ['block',0,-8.4,19.3,14,1,2.8,IVORY],
      ['block',0,3,9,13,3.6,7,late?'#8d6f84':'#a06453'],
      ['block',0,-29,10.4,3.1,1.5,12,trim],
      ['block',0,24,10.1,14,3.1,4.3,'#999077'],
    );
  }
  return p;
}
const fishingBoats=[makeSkiff(true,false),makeSkiff(true,true)];
const postalSkiffs=[makeSkiff(false,false),makeSkiff(false,true)];

function makeKennel(west:boolean):readonly Local[] {
  const body=west?'#bc9268':'#a98f75', panel=west?'#d3ab7e':'#c2a585';
  const roof=west?'#a85455':'#517679', shade=west?'#85424d':'#45646e';
  const p:Local[]=[
    ['block',0,0,3.3,101,6.6,73,'#786052'],
    ['block',0,0,24,94,43,69,body],
    ['block',0,32,27,88,33,6,panel],
    ['gable',0,0,55,94,23,68,body],
    // South-facing entrance: the old south inset stays south, but the keyhole
    // now has an arch, real hem relief and a visible cushion at its sill.
    ['horizontalDrum',0,34.8,23,38,35,5.4,IVORY],
    ['block',0,35,13,38,22,5.6,IVORY],
    ['horizontalDrum',0,37.5,23,31,29,3.5,'#49383b'],
    ['block',0,38.4,12.5,31,21,3.2,'#49383b'],
    ['smooth',0,36.4,4.6,27,5.3,10.6,west?'#a4655d':'#668b80'],
    ['roofLeft',0,0,56,109,24,78,shade],
    ['roofRight',0,0,56,109,24,78,roof],
    ['smooth',0,0,68.5,9,7,82,roof],
    // Small sewn paw rather than a text label, so both languages read alike.
    ['smooth',0,35.7,47.2,24,12,5.3,'#77524b'],
    ['smooth',0,38.1,46.1,7.3,3.8,2.5,'#f2cca3'],
    ['smooth',-4,38.1,49.2,3.0,3.0,2.3,'#f2cca3'],
    ['smooth',0,38.1,50,3.1,3,2.3,'#f2cca3'],
    ['smooth',4,38.1,49.2,3.0,3.0,2.3,'#f2cca3'],
  ];
  const roll=Math.atan2(24,54.5);
  for(const side of SIDES){
    // Soft rolled eave following the sloped roof, not a plain slab.
    p.push(['block',side*26.5,0,56.8,59,4.1,76,side<0?shade:roof,0,1,-side*roll]);
    p.push(['block',side*27.7,38.5,56.6,59,3.7,5.8,IVORY,0,1,-side*roll]);
  }
  return p;
}
const kennels=[makeKennel(true),makeKennel(false)];

export function drawCoastProp(map:string,kind:SceneryProp['kind'],prop:SceneryProp,part:Part,block:Block,shadow:(w:number,d:number)=>void):boolean{
  if(map==='harbor' && kind==='harbor_freighter'){
    for(const stamp of freighter) part(...stamp);
    // Keep the original rope geometry and dock attachment.
    block(-126,74,25,78,4,3,'#d5c299',1.3);
    block(156,72,25,74,4,3,'#d5c299',1.88);
    return true;
  }
  if(map==='skerries'&&kind==='coop'){
    // Both decorative Skerries coops use the doghouse skin. Do not re-skin
    // the farm's henhouse or touch the existing solid footprint/approach.
    shadow(120,88);
    for(const stamp of kennels[prop.y>1500?1:0]) part(...stamp);
    return true;
  }
  if(map==='skerries'&&(kind==='fishing_boat'||kind==='speedboat')){
    // All four authored props have scale > 1. Original hull dimensions are
    // therefore exactly 38 × 93. Boats outside Skerries retain the legacy model.
    const models=kind==='fishing_boat'?fishingBoats:postalSkiffs;
    for(const stamp of models[(prop.y>1350)?1:0]) part(...stamp);
    return true;
  }
  return false;
}

