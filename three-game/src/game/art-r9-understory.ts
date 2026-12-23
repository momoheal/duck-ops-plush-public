// R9 felt understory art. Every plan is render-only, local to the existing prop.
// Highest-detail instance counts: potted 10, berry 10, thorn 5, topiary 6, shrub 10, planter 32.
type Shape = 'crown' | 'round' | 'block' | 'drum' | 'plushPanel';
type Part = (kind: Shape, dx:number, dy:number, z:number, w:number, h:number, d:number, color:string,
  pitch?:number, opacity?:number, roll?:number)=>void;
type Row = Parameters<Part>;
type Palette = readonly [shade:string, leaf:string, sun:string, thread:string, fruit:string, flower:string, pot:string, welt:string];

const palette: Readonly<Record<string,Palette>> = {
  island: ['#3b5b46','#5e8653','#91a86a','#aebd89','#b8595d','#f5d9ab','#a76e56','#edc393'],
  skerries:['#326a61','#55876d','#91ac73','#b6c691','#cd8a60','#f1dfb3','#996853','#d8a879'],
  spool: ['#455e38','#6b884a','#adba6b','#c9cf87','#c87c45','#f2ce76','#9f6845','#e3bd86'],
  harbor:['#3a5c55','#627f65','#8ba485','#a6bda1','#b4766a','#e6d6ac','#7d7165','#c5b291'],
  foundry:['#555d42','#718154','#aaa47b','#c7b78b','#ba8054','#e4b87d','#795f51','#cca17a'],
  hatchery:['#394f3d','#577744','#81995a','#a0ae72','#9e6478','#d9b3cc','#836459','#cdb38f'],
  outpost:['#526f73','#759497','#9cb8b4','#d7e1d6','#b35157','#dce5d8','#687b80','#c3d5d5'],
  mausoleum:['#39534a','#648365','#8b9a72','#c3bd91','#ac6672','#ddd1a0','#676b63','#c4b58a'],
  airbase:['#4e5b46','#718467','#a3ad8b','#bcc2a1','#ad7768','#d3c9aa','#686e60','#b8b49a'],
  desert:['#636343','#7d8054','#a6a86d','#c7bf8a','#be7550','#e4bf82','#9e6e50','#d2b17e'],
  playland:['#3d6651','#608e62','#9bb57d','#bacc9d','#cc7885','#f6d6bb','#ba8782','#f2cca8'],
  bedroom:['#455c57','#668375','#9fac90','#c6c7ac','#b16783','#f3cfb0','#9c6f79','#efc6b1'],
};

const pool = new Map<string,readonly Row[]>();
function mod(n:number,m:number){ return ((n%m)+m)%m; }
function make(kind:string,p:Palette,variant:number,detail:boolean):readonly Row[]{
  const rows:Row[]=[];
  const a:Part=(...r)=>{rows.push(r);};
  const [shade,leaf,sun,thread,fruit,flower,pot,welt]=p;
  const flush = variant===1 ? flower : fruit;
  const berry = kind==='berry_bush';
  if (berry || kind==='thorn_bush') {
    // Dark foundation merges the four low pillows; the upper leaves keep a legible asymmetric outline.
    a('round',0,0,6,43,12,32,shade);
    a('crown',-10,-4,13,24,19,25,leaf);
    a('crown',9,-4,14,26,19,25,shade);
    a('crown',-7,7,15,27,23,23,leaf);
    a('crown',8,5,18,26,23,24,sun);
    if(berry){
      a('round',-12,9,22,7,5,7,fruit);
      a('round',-5,11,24,6,4.5,6,flush);
      a('round',8,10,27,7.2,5.5,7.2,fruit);
      if(detail){a('round',13,5,27,5,4,5,flush);a('round',7.6,10.4,30.2,2.7,1.5,2.4,welt);}
    } else if(detail) {
      // A sparse seam/leaf fold rather than literal spikes, close to the original cover.
      a('plushPanel',-8,6,25,8,1.6,2.5,thread,0,1,.22);
      a('plushPanel',9,6,28.8,9,1.5,2.5,thread,0,1,-.22);
    }
  } else if(kind==='potted_flower'){
    a('drum',0,0,4.4,20,8.8,20,pot);
    a('drum',0,0,8.4,24,4,24,welt);
    a('drum',0,0,10.8,20.2,1.8,20.2,shade);
    a('round',-4,2,14,12,7,14,leaf,0,1,.32);
    a('round',5,-2,15,12,8,13,sun,0,1,-.24);
    a('round',0,1,21,12,7,11,flush);
    a('round',0,1,24.8,5,2,5,flower);
    if(detail){
      a('round',-5,-4,19.5,6.6,5,6.6,flower);
      a('round',4.8,5,18.7,7,5,7,variant===2?flower:fruit);
      a('plushPanel',0,11,8.8,5,2.2,1.4,thread);
    }
  } else if(kind==='palace_topiary'){
    a('drum',0,0,2.8,28,5.6,28,pot);
    a('drum',0,0,5.4,29,3.2,29,welt);
    a('drum',0,0,8,24,3,24,shade);
    a('crown',0,0,16,27,19,26,shade);
    a('crown',0,0,24,22,16,22,leaf);
    a('round',-2,-2,31,13,8,12,sun);
  } else if(kind==='park_garden_shrub'){
    a('round',0,0,3.6,37,7.2,26,shade);
    a('crown',-10,-3,10.6,23,20,22,leaf);
    a('crown',10,-2,11,24,21,23,shade);
    a('crown',-6,6,15,23,20,21,sun);
    a('crown',8,5,15,25,19,22,leaf);
    for (const [x,y,z,c] of [[-10,9,24,flower],[1,12,24,flush],[11,8,24,flower]] as const)
      a('round',x,y,z,6.4,4.4,6.4,c);
    if(detail){
      a('round',-10,9,26.1,2.6,1.5,2.8,welt);
      a('round',1,12,26.1,2.6,1.5,2.8,welt);
    }
  } else {
    a('plushPanel',0,0,4.6,76,9.2,40,pot);
    a('plushPanel',0,0,9,68,4.8,34,welt);
    a('plushPanel',0,0,11.1,63,3.6,29,shade);
    for (let i=0;i<6;i++){
      const x=(i%3-1)*20, y=i<3?-7:7, z=21+mod(i+variant,3);
      const c=mod(i+variant,3)===0 ? fruit : flower;
      a('round',x-2,y,15.6,16,5.5,11,leaf,0,1,i%2?.24:-.24);
      a('round',x,y,z,12,8.4,11,c);
      a('round',x+.6,y-.4,z+4,4,2.8,4,welt);
      if(detail)a('round',x+3,y+2.6,z-.9,7,4,6,c);
    }
    if(detail) for(const y of [-17.5,17.5]) for (const x of [-20,0,20])
      a('plushPanel',x,y,9.6,4.7,1.55,2,thread);
  }
  return rows;
}

/** Must precede the original planter/potted/shrub branches, after prop local-space helpers. */
export function stampR9Understory(mapId:string,kind:string,x:number,y:number,scale:number,zoom:number,
  part:Part,contactShadow:(w:number,d:number)=>void):boolean {
  if(kind!=='berry_bush'&&kind!=='thorn_bush'&&kind!=='potted_flower'&&kind!=='palace_topiary'&&
    kind!=='park_flowerbed'&&kind!=='park_garden_shrub') return false;
  const p=palette[mapId];
  if(!p)return false;
  const detail=zoom*scale>=.82;
  const variant=mod(Math.round(x*3+y*7),3);
  const key=mapId+':'+kind+':'+variant+':'+Number(detail);
  let plan=pool.get(key);
  if(!plan){plan=make(kind,p,variant,detail);pool.set(key,plan);}
  if(kind==='potted_flower')contactShadow(36,29);
  if(kind==='park_garden_shrub')contactShadow(41,27);
  for(const r of plan)part(...r);
  return true;
}
