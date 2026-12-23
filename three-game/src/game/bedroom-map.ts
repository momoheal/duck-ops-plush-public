import type { GameMap, SceneryProp, Solid } from './map';

const W=2032,H=1180;
export const BEDROOM_RUGS=[
  {x:152,y:364,w:666,h:527,color:'#849784',edge:'#506f66',thread:'#f1d6a9'},
  {x:958,y:255,w:570,h:615,color:'#ae7882',edge:'#754963',thread:'#f4cfab'},
] as const;

export function buildBedroom(): GameMap {
  const solids:Solid[]=[];
  const props:SceneryProp[]=[];
  const solid=(x:number,y:number,w:number,h:number,f=3,kind='asset')=>{
    solids.push({id:solids.length,t:0,x:x-w/2,y:y-h/2,w,h,r:0,f,kind,v:0,stamp:0,dead:false,hp:0});
  };
  const add=(kind:SceneryProp['kind'],x:number,y:number,scale=1,rot=0)=>props.push({kind,x,y,rot,scale,solid:false});
  solid(W/2,-18,W+72,36,7,'bound'); solid(W/2,H+18,W+72,36,7,'bound');
  solid(-18,H/2,36,H,7,'bound'); solid(W+18,H/2,36,H,7,'bound');
  // The rear wall is the actual room backing. Side cutaways live on the map edge,
  // outside the playable floor; they do not add a second, trapping collision belt.
  solid(W/2,55,W-84,20,7,'wall');
  add('bedroom_window',744,85,1.08);
  add('bedroom_nightlight',1572,965,.84,-.14);
  // Edge decorations only: no new doors, collision footprints or changes to the encounter.
  add('bedroom_xmas_tree',1520,265);
  add('bedroom_toy_train',465,1080,1,-.08);
  add('bedroom_rocking_horse',855,1080,1,.11);
  add('bedroom_bunny',130,390,.90,-.14);
  add('bedroom_bed',370,330);
  for(const dx of [-136,136]) for(const dy of [-82,82]) solid(370+dx,330+dy,30,30);
  solid(219,330,20,209,7);
  add('bedroom_desk',745,278);
  for(const dx of [-101,101])for(const dy of [-62,62])solid(745+dx,278+dy,22,25);
  add('bedroom_chair',789,416,.94,.14); solid(789,416,89,87);
  add('bedroom_castle',1250,355);
  solid(1250,277,208,21,7);
  for(const dx of [-101,101]) {
    solid(1250+dx,355,26,171,7);
    for(const dy of [-65,66])solid(1250+dx,355+dy,48,48,7);
  }
  for(const dx of [-74,74])solid(1250+dx,430,48,18,7);
  add('bedroom_toybox',442,695); solid(442,695,153,115,7);
  add('bedroom_cup',949,354,1.0,-.25); solid(949,354,86,83);
  add('bedroom_snacks',1406,562,1.06,.14); solid(1406,562,103,86);
  add('bedroom_open_gift',1080,770);
  for(const dx of [-76,76])solid(1080+dx,770,13,139,7);
  solid(1080,702,164,15,7);
  for(const [x,y] of [[240,808],[649,545],[879,878],[1473,826],[1392,418],[1055,219]]){
    add('bedroom_gift',x,y,.85); solid(x,y,81,78,7);
  }
  add('bedroom_stocking',262,152,1.18,.22); add('bedroom_stocking',483,817,1,-.25);
  add('bedroom_stocking',1164,140,.93,-.18); add('bedroom_sweater',554,184,1.15,.22);
  // Stocking filler beside the festive east runner, away from the sleeper.
  add('bedroom_santa_hat',1722,402,.92,-.22); add('bedroom_candy_cane',1876,426,.93,.34);
  for(const [i,[x,y]] of [[227,539],[575,631],[860,559],[1023,540],[1270,576],[1209,675],[1335,761],[1451,700],[1562,750],[673,959]].entries())
    add('bedroom_crumbs',x,y,1+(i%4)*.14,((i*79)%360)*Math.PI/180);
  return {w:W,h:H,solids,props,water:[],roads:[],tracks:[],floors:[],trees:[],decor:[],pads:[],
    containers:[
      {type:'crate',x:357,y:723},{type:'duffel',x:455,y:340},{type:'medbox',x:705,y:374},
      {type:'weaponcase',x:1250,y:353},{type:'treasure_chest',x:1080,y:770},
      {type:'toolbox',x:1000,y:950},{type:'crate',x:1380,y:875},{type:'medbox',x:1285,y:498},
    ],
    spawns:[{x:155,y:940,chick:[623,616]},{x:1490,y:936,chick:[1010,551]}],
    extractions:[{id:'A',name:'星线门',x:140,y:1020,r:59}],
    enemySpots:[
      ...[[229,586],[371,491],[598,596],[753,528],[913,676],[986,455],[1121,561],[1420,490],[1450,746],[1208,919]].map(([x,y])=>({type:'plushRoach' as const,x,y,n:1,fixed:true})),
      {type:'springHare',x:280,y:555,n:1,fixed:true},
      {type:'springHare',x:1020,y:325,n:1,fixed:true},
      {type:'crumbMouse',x:580,y:713,n:1,fixed:true},
      {type:'crumbMouse',x:1540,y:600,n:1,fixed:true},
      {type:'cookieCat',x:1285,y:690,n:1,fixed:true},
    ],
    vehicleSpots:[
      {kind:'pickupF150',x:345,y:940,heading:-Math.PI/2,paint:'#90c8af'},
      {kind:'sedanCrownVic',x:1278,y:1020,heading:-Math.PI/2,paint:'#c77789'},
    ],
    reinforce:[{x:123,y:777},{x:1558,y:874},{x:997,y:132},{x:686,y:1019}],
    zones:[
      {name:'玩具箱与床底',x:62,y:79,w:510,h:760},
      {name:'零食书桌',x:572,y:79,w:447,h:620},
      {name:'玩具城堡',x:1019,y:79,w:580,h:462},
      {name:'饼干地毯',x:1019,y:541,w:580,h:380},
      {name:'圣诞礼物角',x:715,y:700,w:429,h:300},
    ],
  };
}

