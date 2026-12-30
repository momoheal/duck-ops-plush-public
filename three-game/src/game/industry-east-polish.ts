import type { GameMap, RaidMapId, SceneryProp, Solid } from './map';
// Authored industrial yards. Keep stock ground and use stock concrete only locally.
type Box={x:number;y:number;hw:number;hh:number};
type Footprint=(p:SceneryProp)=>Box;
const hit=(a:Box,b:Box,p=0)=>Math.abs(a.x-b.x)<a.hw+b.hw+p&&Math.abs(a.y-b.y)<a.hh+b.hh+p;
const solidBox=(s:Solid):Box=>s.t===0?{x:s.x+s.w/2,y:s.y+s.h/2,hw:s.w/2,hh:s.h/2}:{x:s.x,y:s.y,hw:s.r,hh:s.r};
function crosses(p:number[],b:Box,pad:number){
  for(let i=0;i+3<p.length;i+=2){
    const ax=p[i],ay=p[i+1],dx=p[i+2]-ax,dy=p[i+3]-ay;
    let lo=0,hi=1;
    for(const [v,d,min,max] of [[ax,dx,b.x-b.hw-pad,b.x+b.hw+pad],[ay,dy,b.y-b.hh-pad,b.y+b.hh+pad]]){
      if(Math.abs(d)<1e-9){if(v<min||v>max){lo=2;break;}continue;}
      const p0=(min-v)/d,p1=(max-v)/d;lo=Math.max(lo,Math.min(p0,p1));hi=Math.min(hi,Math.max(p0,p1));
    }
    if(lo<=hi)return true;
  }
  return false;
}
export function polishIndustryEast(map:GameMap,id:RaidMapId,move:number,footprint:Footprint):GameMap{
  if(id!=='harbor'&&id!=='foundry')return map;
  if((id==='harbor'&&map.w<3400)||(id==='foundry'&&map.w<3496))return map;
  let next=map.solids.reduce((a,s)=>Math.max(a,s.id),0)+1;
  const inside=(b:Box)=>b.x-b.hw>12&&b.y-b.hh>12&&b.x+b.hw<map.w-12&&b.y+b.hh<map.h-12;
  const obstacle=(b:Box,pad:number)=>map.solids.some(s=>s.kind!=='bound'&&hit(b,solidBox(s),pad))||
    map.props.some(p=>hit(b,footprint(p),pad))||map.trees.some(t=>hit(b,{x:t.x,y:t.y,hw:t.r,hh:t.r},pad));
  const railNear=(b:Box)=>map.tracks.some(y=>Math.abs(b.y-y)<b.hh+34);
  const roadNear=(b:Box)=>map.roads.some((p,i)=>crosses(p,b,(map.roadWidths?.[i]??60)/2+9));
  const fits=(b:Box)=>inside(b)&&!railNear(b)&&!obstacle(b,9)&&!roadNear(b);
  function wall(x:number,y:number,w:number,h:number){
    map.solids.push({id:next++,t:0,x,y,w,h,r:0,f:move|2|4,kind:'wall',v:0,stamp:0,dead:false,hp:0});
  }
  function room(name:string,x:number,y:number,w:number,h:number,roof:'flat'|'sawtooth'|'rounded'){
    const cx=x+w/2,T=18,GAP=100;
    if(!fits({x:cx,y:y+h/2,hw:w/2+3,hh:h/2+3}))return false;
    wall(x,y,T,h);wall(x+w-T,y,T,h);
    for(const yy of [y,y+h-T]){wall(x,yy,(w-GAP)/2,T);wall(cx+GAP/2,yy,(w-GAP)/2,T);}
    map.floors.push({name,x:x+T,y:y+T,w:w-2*T,h:h-2*T,type:'concrete',roofed:true,wallInset:T,roofStyle:roof,
      doors:[{x:cx,y:y+T/2,width:GAP,hw:GAP/2,hh:46,horizontal:true},{x:cx,y:y+h-T/2,width:GAP,hw:GAP/2,hh:46,horizontal:true}]});
    return true;
  }
  function route(w:number,...p:number[]){
    if(map.solids.some(s=>s.kind!=='bound'&&crosses(p,solidBox(s),w/2+1))||map.props.some(v=>crosses(p,footprint(v),w/2+1)))return false;
    map.roadWidths??=map.roads.map(()=>60);
    map.roads.push(p);map.roadWidths.push(w);return true;
  }
  function apron(name:string,x:number,y:number,w:number,h:number){
    // Original map's existing concrete work-area surface, not a custom color block.
    map.floors.push({name,x,y,w,h,type:'concrete',roofed:false});
  }
  function prop(kind:SceneryProp['kind'],x:number,y:number,scale=1,rot=0){
    const p={kind,x,y,rot,scale};const b=footprint(p);
    if(!fits(b))return false;
    map.props.push(p);map.solids.push({id:next++,t:0,x:x-b.hw,y:y-b.hh,w:b.hw*2,h:b.hh*2,r:0,f:move,kind:'asset',v:0,stamp:0,dead:false,hp:0});return true;
  }
  function cargo(x:number,y:number,w:number,h:number,v:number){
    const b={x,y,hw:w/2,hh:h/2};if(!fits(b))return false;
    map.solids.push({id:next++,t:0,x:x-w/2,y:y-h/2,w,h,r:0,f:move|2|4,kind:'cargo',v,stamp:0,dead:false,hp:0});return true;
  }
  if(id==='harbor'){
    // South transfer shed opens to older quay and existing south extraction road.
    if(room('南岸转运棚',2470,1030,280,220,'rounded')){
      route(56,2610,830,2610,1039);
      route(58,2300,1428,2610,1428,2610,1241);
    }
    apron('南岸装卸坪',2375,1280,538,352);
    route(54,2610,1428,2824,1428,2824,1104);
    prop('container_truck',2435,1551,1.12,0);
    prop('crate_stack',2460,1333,1.10,0);
    prop('cargo_net',2720,1330,1.15,0);
    prop('harbor_gantry',2767,1553,.78,0);
    prop('crate_stack',2585,1570,1.06,0);
    prop('barrels',2892,1200,.91,0);
    prop('bollard',2395,1259,.75,0);
    prop('rope_coil',2900,1604,.78,0);
    cargo(2425,940,160,52,2);
    cargo(2732,933,144,50,1);
    cargo(3180,1208,86,45,0);
    apron('东岸装卸坪',2938,740,319,312);
  }else{
    // Finishing shed and packing yard, connected to the old/new arterial road.
    if(room('成品整理间',2845,925,190,230,'flat')){
      route(54,2940,1232,2940,1146);
      prop('ingot_stack',2895,1025,.53,Math.PI/2);
    }
    // Freight sheds sit below twin rails, never on them.
    if(room('南侧运转仓',2520,1570,205,100,'flat')){
      route(48,2622.5,1525,2622.5,1579);
    }
    if(room('南侧包装库',2830,1570,220,100,'flat')){
      route(50,2780,1525,2940,1525,2940,1579);
    }
    apron('南侧货运坪',2480,1490,995,214);
    apron('成品装配坪',2820,895,225,282);
    cargo(2989,1320,174,50,3);
    prop('gear_cluster',2860,1342,.7,0);
    prop('crate_stack',2765,1640,.78,Math.PI/2);
    prop('ingot_stack',3278,1650,.98,0);
    prop('pipe_run',3268,1550,.58,0);
    prop('barrels',3065,1681,.52,0);
  }
  return map;
}

