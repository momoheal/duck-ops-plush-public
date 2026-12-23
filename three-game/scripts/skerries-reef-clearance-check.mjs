import {build} from 'esbuild';const contents="import {shoalDeckGap} from './src/game/skerries-beaches'; globalThis.sg=shoalDeckGap; import {RAID_MAPS,F_MOVE} from './src/game/map';import {Grid} from './src/game/physics'; globalThis.m=RAID_MAPS.find(v=>v.id==='skerries').build();globalThis.g=new Grid(m.w,m.h,m.solids);globalThis.f=F_MOVE;";
const {outputFiles}=await build({stdin:{contents,resolveDir:process.cwd()},write:false,bundle:true,format:'esm',platform:'node'});await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const rocks=m.props.filter(p=>/^reef_(seastack|strata|shingle)$/.test(p.kind));
const ds=(p,b)=>{const dx=p.x-b.x,dy=p.y-b.y,c=Math.cos(b.rot),s=Math.sin(b.rot),u=dx*c+dy*s,v=-dx*s+dy*c;return Math.hypot(Math.max(0,Math.abs(u)-b.len/2),Math.max(0,Math.abs(v)-b.width/2));};

const pairs=rocks.flatMap(p=>m.seascape.bridges.map((b,i)=>({x:p.x,y:p.y,i,gap:sg(p.x,p.y,p.scale,p.kind,b),horizontal:ds(p,b)})));
if(rocks.length!==7||pairs.length!==91 || pairs.some(p=>p.gap<0))throw Error('Missing reef group or deck overlap.');
for(const q of [{x:390,y:1450},{x:576,y:1535},{x:2702,y:754}]) if(g.resolve(q,15,f))throw Error('camera anchor blocked: '+JSON.stringify(q));
const wet=(x,y)=>m.water.some(w=>Math.abs(y-w.y)<=w.h/2&&Math.abs(x-w.x)<=w.w/2);
for(const [x,y,r] of [[355,1630,50],[220,1690,78],[78,1445,42]])for(let i=0;i<32;i++){const a=i*Math.PI/16;if(!wet(x+r*Math.cos(a),y+r*Math.sin(a)))throw Error('offshore ring touches land '+[x,y,r,i]);}
const wanted=[[2765,625],[2814,701],[2871,683],[2933,731],[355,1630],[220,1690],[78,1445]];
for(const [x,y] of wanted)if(!rocks.some(p=>p.x===x&&p.y===y))throw Error('missing existing or relocated shoal '+[x,y]);
for(const [x,y] of [[437,1510],[495,1519],[114,1405]])if(rocks.some(p=>p.x===x&&p.y===y))throw Error('old misplaced shoal '+[x,y]);
const paths=[[[349,1282],[285,1313],[218,1336],[165,1321]],[[726,2122],[685,2153],[649,2174],[597,2185]]];
let dryRouteProbes=0;
for(const path of paths)for(const way of [path,[...path].reverse()])for(let k=1;k<way.length;k++){
 const [x0,y0]=way[k-1],[x1,y1]=way[k],n=Math.ceil(Math.hypot(x1-x0,y1-y0));
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(g.resolve({x,y},15,f))throw Error('dry path obstructed '+[x,y]);dryRouteProbes++}
}
for(const [x,y] of [[355,1630],[220,1690],[78,1445],[74,1410],[459,2170],[2814,701]]) if(!g.resolve({x,y},15,f))throw Error('existing offshore access opened '+[x,y]);

console.log(JSON.stringify({dryRouteProbes,blockedWaterCenters:6,expectedShoals:7,checks:pairs.length,worst:[...pairs].sort((a,b)=>a.gap-b.gap).slice(0,4),affected:pairs.filter(p=>p.i===2).sort((a,b)=>a.gap-b.gap).slice(0,3),wetRingProbes:96}));
