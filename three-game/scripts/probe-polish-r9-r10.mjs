import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';

const src=await build({stdin:{contents:"export {RAID_MAPS} from './src/game/map'; export {roadInteriorDistance} from './src/game/plush-road-union'; export {stampR9Understory} from './src/game/art-r9-understory'; export {r10RoadBinding,paintR10ShoulderPixel} from './src/game/art-r10-road-binding';",resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm'});
const {RAID_MAPS,roadInteriorDistance,stampR9Understory,r10RoadBinding,paintR10ShoulderPixel}=await import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].contents).toString('base64'));

const old={'berry_bush':11,'thorn_bush':5,'potted_flower':7,'palace_topiary':5,'park_flowerbed':62,'park_garden_shrub':11};
const boxes={'berry_bush':[22.2,18.6,31.8],'thorn_bush':[23,19.5,30],'potted_flower':[23,19.5,26.6],'palace_topiary':[14.6,14.6,35.5],'park_flowerbed':[38,20.8,31.5],'park_garden_shrub':[23,17,29]};
const mapResults={};
const palettes=new Set();
let total=0,oldInstances=0,highInstances=0,lowInstances=0,checked=0;
for(const m of RAID_MAPS){
  const map=m.build(), all={p:0,old:0,high:0,low:0,roads:map.roads.length,spots:[]};
  for(const p of map.props){
    if(!Object.hasOwn(old,p.kind)) continue;
    const before=JSON.stringify(p);
    const prove=zoom=>{
      const stamps=[], shadows=[];
      assert.equal(stampR9Understory(m.id,p.kind,p.x,p.y,p.scale,zoom,(...x)=>stamps.push(x),(...x)=>shadows.push(x)),true);
      const [maxX,maxY,maxH]=boxes[p.kind];
      for(const [k,x,y,z,w,h,d] of stamps){
        assert.ok([x,y,z,w,h,d].every(Number.isFinite) && Math.min(w,h,d)>0, JSON.stringify(p));
        assert.ok(Math.abs(x)+w/2<=maxX+.01 && Math.abs(y)+d/2<=maxY+.01 && z+h/2<=maxH+.01,JSON.stringify({p,k,x,y,z,w,h,d}));
      }
      assert.deepEqual(shadows,p.kind==='potted_flower'?[[36,29]]:p.kind==='park_garden_shrub'?[[41,27]]:[]);
      assert.equal(JSON.stringify(p),before);
      return stamps.length;
    };
    const high=prove(2), low=prove(.2);
    all.p++;all.old+=old[p.kind];all.high+=high;all.low+=low;
    all.spots.push([p.kind,p.x,p.y,p.scale]);
    total++;oldInstances+=old[p.kind];highInstances+=high;lowInstances+=low;
    checked+=2;
  }
  const bound=r10RoadBinding(m.id);
  if(bound)palettes.add(JSON.stringify(bound));
  mapResults[m.id]=all;
}
for(const k of ['bedroom_xmas','hatchery_rose','park_garden_tree','crate','well']){
  assert.equal(stampR9Understory('island',k,500,600,1,1,()=>assert.fail('unexpected stamp'),()=>assert.fail('unexpected shadow')),false);
}
assert.equal(r10RoadBinding(undefined),undefined);
assert.equal(r10RoadBinding('bedroom'),undefined);
assert.equal(r10RoadBinding('vehicleRange'),undefined);
assert.equal(palettes.size,11);

// A cross-shaped union imitates two joined strokes. Image border and all pixels
// more than 24 world units inside the joined silhouette must be exactly unchanged.
const w=181,h=181;
const mask=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  mask.set([187,158,120,(x>=55&&x<=125)||(y>=55&&y<=125)?255:0],i);
}
const dt=roadInteriorDistance(mask,w,h);
let sampleTotal=0, touched=0, maximumDeviation=0;
for(const id of ['island','skerries','spool','harbor','foundry','hatchery','outpost','mausoleum','airbase','desert','playland']){
  const actual=mask.slice();
  const binding=r10RoadBinding(id);
  for(let i=0;i<dt.length;i++){
    const x=i%w,y=Math.floor(i/w),a=i*4;
    const z=dt[i]/3;
    if(z<24)paintR10ShoulderPixel(actual,a,z,x,y,binding,id==='hatchery');
    assert.equal(actual[a+3],mask[a+3]);
    const change=Math.max(...[0,1,2].map(k=>Math.abs(actual[a+k]-mask[a+k])));
    if(!mask[a+3]||z>=24)assert.equal(change,0);
    if(change)touched++;
    maximumDeviation=Math.max(maximumDeviation,change);
    sampleTotal++;
  }
  assert.deepEqual(actual.slice((90*w+90)*4,(90*w+90)*4+4),mask.slice((90*w+90)*4,(90*w+90)*4+4));
}
const result={checked,total,oldInstances,highInstances,lowInstances,sampleTotal,touched,maximumDeviation,mapResults};
fs.mkdirSync('.tmp/art-r9-r10',{recursive:true});
fs.writeFileSync('.tmp/art-r9-r10/qa.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,mapResults:Object.fromEntries(Object.entries(mapResults).map(([k,v])=>[k,{...v,spots:v.spots.slice(0,4)}]))},null,2));
