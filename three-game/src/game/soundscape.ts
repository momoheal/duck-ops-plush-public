// Deterministic original toy-world Foley. No external recordings, models or downloads.
// The same pure PCM renderers power the game and the audition/validation scripts.
import type { RaidMapId, GameMap } from './map';
import type { KillAudioCue } from './kill-audio';

export const FOLEY_RATE = 22050;
export type CampaignSoundMap = Exclude<RaidMapId, 'vehicleRange'>;
type LoopDef = Readonly<{seconds:number; gain:number; name:string; layers:string}>;
export const MAP_SOUND: Readonly<Record<CampaignSoundMap, LoopDef>> = {
  bedroom: {seconds:8, gain:.27, name:'Christmas bedroom',layers:'quiet felt room; clock ticks; distant wooden toy rattle'},
  spool: {seconds:9, gain:.30, name:'Wheat hill',layers:'wheat swells; light straw brush; occasional paired sparrow chirps; existing spatial mill retained'},
  island: {seconds:10, gain:.29, name:'Duck Town',layers:'leafy air; small clock mechanism; distant courtyard birds'},
  skerries: {seconds:9, gain:.34, name:'Sunset skerries',layers:'distant shore calls; surf and bubbles only close to actual coastline'},
  harbor: {seconds:10, gain:.31, name:'Fog harbor',layers:'rope creak and buoy resonance; water only beside dock basins'},
  foundry: {seconds:8, gain:.29, name:'Foundry',layers:'low felt motor rhythm; two mechanical clunks; vent breath'},
  playland: {seconds:9, gain:.28, name:'Cloud park',layers:'toy ride axle ticks; tiny wooden carnival chime; canvas rustle'},
  hatchery: {seconds:10, gain:.28, name:'Hatchery',layers:'reed brush and soft reed chirps; still ponds have no running-water bed'},
  desert: {seconds:10, gain:.30, name:'Golden oasis',layers:'dry sand gusts; loose canvas flap; muffled bead rattle'},
  outpost: {seconds:9, gain:.29, name:'Snow outpost',layers:'snowy wind, intermittent scarf flutter; pale ice tinkle'},
  airbase: {seconds:8, gain:.27, name:'Twin climate airbase',layers:'soft circulating ventilation wheel; intermittent warm breath and cool pings'},
  mausoleum: {seconds:10, gain:.25, name:'Royal palace',layers:'quiet stone-room air and distant curtain flutter; no dripping water'},
};
export function hasMapSound(id: string): id is CampaignSoundMap { return Object.prototype.hasOwnProperty.call(MAP_SOUND,id); }
export type CoastalSoundMap = 'skerries'|'harbor';
export function hasCoastalWater(id:string):id is CoastalSoundMap {return id==='skerries'||id==='harbor';}
/** Actual water geometry, not a map-wide ocean bed. Roofed interiors block it. */
export function coastalWaterGain(id:string,map:Pick<GameMap,'water'|'floors'>,x:number,y:number):number {
  if(!hasCoastalWater(id)||!Number.isFinite(x)||!Number.isFinite(y))return 0;
  if(map.floors.some(f=>f.roofed&&x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h))return 0;
  const reach=id==='skerries'?260:220;
  let best=reach*reach;
  for(const w of map.water){
    let d2:number;
    if(w.w&&w.h){
      const dx=Math.max(0,Math.abs(x-w.x)-w.w/2),dy=Math.max(0,Math.abs(y-w.y)-w.h/2);
      d2=dx*dx+dy*dy;
    }else{
      const d=Math.max(0,Math.hypot(x-w.x,y-w.y)-w.r);d2=d*d;
    }
    if(d2<best)best=d2;
    if(best===0)break;
  }
  return Math.pow(Math.max(0,1-Math.sqrt(best)/reach),1.65);
}
const TAU=Math.PI*2;
function rng(seed:number) { let n=seed>>>0 || 1; return ()=>{ n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296*2-1; }; }
type PCM=Float32Array;
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
function hash(s:string) { let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return h>>>0; }
function bandNoise(b: PCM, seed:number, low:number, high:number, amount:number, env:(t:number)=>number, at=0, seconds=b.length/FOLEY_RATE) {
  const random=rng(seed), a=1-Math.exp(-TAU*high/FOLEY_RATE), c=low>0?1-Math.exp(-TAU*low/FOLEY_RATE):0;
  let lo=0,hi=0; for(let i=0;i<160;i++){const n=random();hi+=a*(n-hi);lo+=c*(n-lo);}
  const from=Math.max(0,Math.round(at*FOLEY_RATE)), limit=Math.min(b.length,from+Math.round(seconds*FOLEY_RATE));
  if(seconds>=2){
    // Long ambience envelopes are slow: interpolate at sub-millisecond control rate
    // instead of doing trigonometry in every sample. Short transients stay sample-exact.
    const quantum=24;
    for(let i=from;i<limit;){
      const end=Math.min(limit,i+quantum), v0=env((i-from)/FOLEY_RATE), v1=env((end-from)/FOLEY_RATE);
      const slope=(v1-v0)/Math.max(1,end-i);
      let amp=v0;
      for(;i<end;i++,amp+=slope){const n=random();hi+=a*(n-hi);lo+=c*(n-lo);b[i]+=(hi-lo)*amount*amp;}
    }
  }else for(let i=from;i<limit;i++){const n=random();hi+=a*(n-hi);lo+=c*(n-lo);b[i]+=(hi-lo)*amount*env((i-from)/FOLEY_RATE);}
}
function tone(b:PCM, at:number, dur:number, f0:number,f1:number,amp:number, decay=5, overtone=.24, attack=.006) {
  const from=Math.round(at*FOLEY_RATE), n=Math.round(dur*FOLEY_RATE), k=(f1-f0)/Math.max(.01,dur);
  for(let i=0;i<n&&from+i<b.length;i++){const t=i/FOLEY_RATE,u=t/dur, phase=TAU*(f0*t+.5*k*t*t), shape=Math.min(1,t/attack)*Math.exp(-decay*u)*Math.min(1,(dur-t)/Math.min(.035,dur*.25));
    if(from+i>=0)b[from+i]+=amp*shape*(Math.sin(phase)+overtone*Math.sin(phase*2.03)+overtone*.3*Math.sin(phase*3.11));
  }
}
function tap(b:PCM, at:number, f:number, amp:number, seed:number, hard=false) {
  const dur=hard?.145:.10;
  tone(b,at,dur,f, f*.91,amp,5.3,hard?.30:.12,.0028);
  tone(b,at+.003,dur*.66,f*2.38,f*2.24,amp*(hard?.37:.18),8,.08,.002);
  bandNoise(b,seed,hard?900:360,hard?4900:2300,amp*.95,t=>Math.min(1,t/.0025)*Math.exp(-t/(hard?.018:.023)),at,dur);
}
function chirp(b:PCM,at:number,dur:number,f0:number,f1:number,amp:number) {
  // Small two-part bird / wooden whistle chirr, not recorded animal audio.
  tone(b,at,dur*.57,f0,f1,amp,1.7,.06,.012);
  tone(b,at+dur*.54,dur*.46,f1*.93,f0*.81,amp*.72,2.6,.09,.008);
}
function bell(b:PCM,at:number,f:number,amp:number,seconds=.55,bright=true) {
  tone(b,at,seconds,f,f*.999,amp,4.4,.10,.003);
  tone(b,at,seconds*.73,f*2.72,f*2.72,amp*(bright?.34:.19),5.9,.04,.003);
  tone(b,at,seconds*.38,f*4.11,f*4.11,amp*.12,7,.025,.004);
}
function rustle(b:PCM,at:number,seconds:number,seed:number,amp:number,lo=270,hi=2300) {
  bandNoise(b,seed,lo,hi,amp,t=>Math.sin(Math.PI*clamp(t/seconds,0,1))**1.35*(.68+.32*Math.sin(TAU*(9*t+3.7*t*t))**2),at,seconds);
}
function drip(b:PCM,at:number,f:number,amp:number,seed:number) {
  tone(b,at,.155,f,f*.47,amp,4.8,.12,.004); tone(b,at+.038,.095,f*.65,f*.43,amp*.36,5.5,.04,.005);
  bandNoise(b,seed,470,2600,amp*.48,t=>Math.exp(-t/.027),at,.11);
}
function clothHit(b:PCM,at:number,amp:number,seed:number) {
  tone(b,at,.105,137,72,amp*.72,5.4,.08,.004);
  bandNoise(b,seed,280,1640,amp*.88,t=>Math.min(1,t/.003)*Math.exp(-t/.028),at,.12);
}
function normalize(b:PCM,target:number,cap:number) {
  let peak=0,ss=0,mean=0; for(const s of b) mean+=s; mean/=b.length;
  for(let i=0;i<b.length;i++){b[i]-=mean;peak=Math.max(peak,Math.abs(b[i]));ss+=b[i]*b[i];}
  const scale=Math.min(target/Math.max(.00001,Math.sqrt(ss/b.length)),cap/Math.max(.00001,peak));
  for(let i=0;i<b.length;i++)b[i]*=scale;
}
/** Two short adjoining blend ramps make seam sample equality; no dead air on the join. */
function closeLoop(b:PCM) { const n=Math.round(FOLEY_RATE*.031), edge=(b[0]+b[b.length-1])*.5;
  for(let i=0;i<n;i++){const w=(1+Math.cos(Math.PI*i/n))*.5;b[i]=b[i]*(1-w)+edge*w; const j=b.length-1-i;b[j]=b[j]*(1-w)+edge*w;} }
function fadeEdges(b:PCM) {const n=Math.min(Math.round(FOLEY_RATE*.009), b.length>>1);for(let i=0;i<n;i++){const w=i/n;b[i]*=w;b[b.length-1-i]*=w;}}
export function renderMapSound(id:CampaignSoundMap, waterOnly=false):PCM {
  const def=MAP_SOUND[id], T=def.seconds, b=new Float32Array(Math.round(FOLEY_RATE*T)), seed=hash(id);
  if(waterOnly&&!hasCoastalWater(id))return b;
  const swell=(t:number,n=2,p=0)=>.5+.5*Math.sin(TAU*n*t/T+p);
  const bed=(lo:number,hi:number,amp:number,n=2,phase=0)=>bandNoise(b,seed+lo+hi,lo,hi,amp,t=>.35+.65*swell(t,n,phase)**1.3);
  const mech=(f:number,amp:number,n:number)=>{for(let i=0;i<b.length;i++){const t=i/FOLEY_RATE; b[i]+=amp*(.63+.37*swell(t,n))*Math.sin(TAU*f*t+Math.sin(TAU*2*t/T)*.78);}};
  const taps=(times:number[],f:number,amp:number,hard=false)=>times.forEach((t,i)=>tap(b,t,f*(1+(i%3-1)*.07),amp*(i%2?.68:1),seed+i+17,hard));
  switch(id) {
    case 'bedroom':
      bed(35,290,.13,2); bed(180,840,.034,1,1);
      taps([.42,1.42,2.42,3.42,4.42,5.42,6.42,7.42],460,.025);
      rustle(b,3.07,.54,seed+3,.032,430,1800); taps([5.03,5.18],222,.026); break;
    case 'spool':
      bed(100,820,.24,2); bed(430,2300,.17,3,1.4);
      rustle(b,2.1,.88,seed+3,.15,540,3000);rustle(b,6.6,1.1,seed+4,.13,390,1900);
      chirp(b,1.12,.23,1560,2370,.044);chirp(b,1.48,.19,1870,2840,.035);
      chirp(b,7.83,.24,1530,2100,.03); break;
    case 'island':
      bed(80,680,.145,2); bed(380,1900,.067,3,.8);
      taps([.83,1.21,4.83,5.21,8.83,9.21],303,.037);
      chirp(b,2.6,.26,1240,2050,.033);chirp(b,2.96,.24,1430,2250,.025);
      rustle(b,6.2,.66,seed+15,.074); break;
    case 'skerries':
      if(waterOnly){
        bed(45,560,.31,3,.3); bandNoise(b,seed+1,470,3900,.29,t=>.12+.88*swell(t,3,.7)**2);
        [.91,3.85,6.87].forEach((t,i)=>drip(b,t,830+i*130,.034,seed+21+i));break;
      }
      chirp(b,2.0,.39,680,1180,.055);chirp(b,2.53,.30,1180,890,.034);
      chirp(b,7.5,.37,720,1080,.035); break;
    case 'harbor':
      if(waterOnly){bed(55,510,.26,2,.48);bed(240,1900,.09,4,.9);drip(b,8.91,440,.026,seed+18);break;}
      for(const [i,t] of [1.05,4.12,7.26].entries()){ rustle(b,t,.39,seed+i,.12,230,1200);tone(b,t+.06,.34,180+i*38,133+i*18,.046,2,.45,.024); }
      taps([2.2,5.45,8.33],155,.052);bell(b,5.84,412,.035,.68,false);
      break;
    case 'foundry':
      bed(35,340,.19,4);mech(58,.038,16);mech(116,.019,8);
      taps([.38,.60,2.38,2.60,4.38,4.60,6.38,6.60],198,.068,true);
      rustle(b,1.25,.46,seed+3,.19,270,2100);rustle(b,5.25,.46,seed+5,.16,270,2100); break;
    case 'playland':
      bed(90,710,.11,2);bed(430,1950,.057,3,.8);
      taps([.44,.59,.83,3.44,3.59,3.83,6.44,6.59,6.83],258,.042);
      bell(b,1.54,699,.046,.43,false);bell(b,4.64,588,.030,.36,false);
      rustle(b,7.32,.58,seed+18,.065,580,2200);break;
    case 'hatchery':
      bed(85,540,.15,2);bed(340,1750,.09,3,1);
      chirp(b,2.55,.31,777,1068,.046);chirp(b,3.03,.26,890,740,.032);
      rustle(b,6.03,.76,seed+31,.13,540,2600);break;
    case 'desert':
      bed(130,740,.23,2,.7);bed(740,3100,.16,3,-.4);
      rustle(b,1.1,.68,seed+4,.16,460,2100);rustle(b,5.2,.82,seed+8,.16,300,1800);
      taps([3.15,3.24,3.39,7.36,7.53,7.68],690,.035,true);
      tone(b,8.53,.36,110,170,.026,2,.30,.055);break;
    case 'outpost':
      bed(45,600,.23,2,-.2);bed(520,2350,.08,3,1);
      rustle(b,1.8,.47,seed+5,.11,370,1700);rustle(b,6.35,.52,seed+8,.11,430,1500);
      bell(b,3.2,1160,.029,.45);bell(b,3.42,1456,.018,.35);
      tone(b,7.2,.50,244,194,.023,1.8,.16,.07);break;
    case 'airbase':
      bed(55,650,.14,2);mech(82,.037,16);mech(123,.017,8);
      rustle(b,1.16,.76,seed+8,.17,210,2100);rustle(b,5.04,.62,seed+9,.12,360,2450);
      taps([2.88,3.05,6.88,7.05],245,.037,true);
      bell(b,3.28,946,.023,.25);bell(b,7.28,1160,.022,.25);break;
    case 'mausoleum':
      bed(40,420,.125,1);bed(240,850,.036,2,1);
      rustle(b,5.8,.85,seed+11,.075,260,1200);break;
  }
  // The sparse retained dry coastal detail must not be amplified after removing the surf.
  normalize(b,hasCoastalWater(id)&&!waterOnly?.038:.096,hasCoastalWater(id)&&!waterOnly?.28:.54);closeLoop(b);return b;
}

// Selected real landmark IDs replace (never layer over) generic interaction sounds.
export const LANDMARK_SOUND:Readonly<Record<string,string>>={
  'district-bedroom-rail-wind':'toy-ratchet','district-bedroom-rail-go':'toy-station',
  'wheat':'wheat-brush','mill-belt':'mill-latch','mill-crank':'mill-lift','windmill':'mill-lift',
  'town-clock':'town-bell','postcard':'post-stamp','district-island-parcel-sort':'post-stamp','district-island-parcel-send':'toy-station',
  'lighthouse':'sea-signal','reef-beacon':'sea-signal','mistneedle-observatory':'observatory',
  'annex-tide-tags':'dock-rattle','annex-buoy':'dock-bell','buoy':'dock-creak','dock-lights':'dock-signal',
  'district-harbor-manifest':'post-stamp','district-harbor-balance':'dock-rattle',
  'shift-bell':'foundry-bell','warm-radiator':'warm-vent','district-foundry-quench':'quench','district-foundry-reclaim':'foundry-clack',
  'wishing-pool':'wish-ripple','fair-bell':'fair-bell','district-playland-footlights':'fair-switch','district-playland-marionette':'toy-dance',
  'egg':'egg-listen','reed-flute':'reed-whistle','district-hatchery-sluice':'mill-lift',
  'well':'bucket-water','camel':'camel-beads','district-desert-shade':'sail-flutter','district-desert-pump':'bucket-water','district-desert-pour':'bucket-water',
  'snow-scarf':'snow-brush','ice-chime':'ice-chime','district-outpost-frost':'snow-brush','district-outpost-tune':'radio-tune',
  'district-outpost-signal':'sea-signal','weather-radio':'radio-tune','wing-badge':'badge-tap',
  'district-airbase-warm-bank':'warm-vent','district-airbase-frost-bank':'ice-chime','district-airbase-calibrate':'calibrate',
  'arch-echo':'royal-echo','banner':'banner-cloth',
};
export function renderLandmarkSound(name:string):PCM {
  const b=new Float32Array(Math.round(FOLEY_RATE*1.05)), seed=hash(name);
  const knock=(at:number,f:number,amp:number,hard=false)=>tap(b,at,f,amp,seed+Math.round(at*1000),hard);
  switch(name){
    case 'toy-ratchet': for(let i=0;i<5;i++)knock(.018+i*.068,310-i*14,.17-i*.014);knock(.40,220,.185);break;
    case 'toy-station': knock(.009,284,.17);bell(b,.063,640,.15,.34);bell(b,.155,855,.17,.47,false);break;
    case 'wheat-brush':rustle(b,.01,.34,seed,.30,460,3400);rustle(b,.25,.42,seed+1,.21,550,2600);break;
    case 'mill-latch':rustle(b,.013,.21,seed,.21,300,1450);knock(.18,170,.26);knock(.245,365,.13);break;
    case 'mill-lift': for(let i=0;i<4;i++)knock(.012+i*.083,210+i*19,.14);rustle(b,.21,.48,seed,.18,390,1950);break;
    case 'town-bell':bell(b,.025,412,.31,.80,false);bell(b,.21,824,.075,.54,false);break;
    case 'post-stamp':rustle(b,.005,.15,seed,.12,400,1800);clothHit(b,.155,.27,seed+89);knock(.205,300,.10);break;
    case 'sea-signal':tone(b,.01,.16,440,440,.17,2,.24,.016);tone(b,.205,.15,440,440,.15,2,.24,.016);tone(b,.395,.44,523,523,.18,1.1,.21,.025);break;
    case 'observatory':bell(b,.04,627,.15,.5,false);tone(b,.27,.52,221,284,.10,2,.14,.035);break;
    case 'dock-rattle':knock(.015,180,.20);knock(.083,260,.13,true);knock(.21,229,.17);rustle(b,.28,.22,seed+1,.09,180,1000);break;
    case 'dock-bell':bell(b,.012,506,.23,.70,false);knock(.17,158,.084);break;
    case 'dock-creak':tone(b,.02,.33,240,145,.13,2,.42,.025);rustle(b,.04,.33,seed,.19,150,1450);drip(b,.41,460,.09,seed+1);break;
    case 'dock-signal': knock(.01,220,.11);bell(b,.07,523,.14,.33,false);bell(b,.17,659,.12,.34,false);bell(b,.28,784,.12,.42,false);break;
    case 'foundry-bell':knock(.012,200,.15,true);bell(b,.016,300,.34,.9,false);break;
    case 'foundry-clack':knock(.015,172,.26,true);knock(.10,252,.18,true);knock(.31,298,.15);break;
    case 'warm-vent': rustle(b,.008,.64,seed,.25,190,1450);tone(b,.05,.51,100,124,.095,2,.14,.08);break;
    case 'quench':clothHit(b,.005,.23,seed);rustle(b,.035,.68,seed+2,.35,470,4100);drip(b,.48,440,.08,seed+3);break;
    case 'wish-ripple':drip(b,.016,730,.22,seed);drip(b,.11,640,.13,seed+1);bell(b,.23,1020,.10,.46,true);break;
    case 'fair-bell':bell(b,.018,780,.17,.44);bell(b,.18,615,.20,.55);break;
    case 'fair-switch':knock(.01,340,.22);knock(.12,365,.17);bell(b,.24,875,.14,.3);break;
    case 'toy-dance':[0,1,2,3].forEach(i=>knock(.012+i*.11,250+100*(i%3),.19-i*.019));bell(b,.47,780,.15,.31);break;
    case 'egg-listen':tone(b,.045,.21,150,118,.17,2,.08,.021);tone(b,.31,.18,162,127,.095,3,.08,.015);rustle(b,.43,.27,seed,.10,210,1250);break;
    case 'reed-whistle':chirp(b,.02,.28,490,675,.27);chirp(b,.38,.24,610,470,.20);break;
    case 'bucket-water':knock(.012,175,.24);rustle(b,.1,.46,seed,.26,240,2000);drip(b,.42,485,.18,seed+1);break;
    case 'camel-beads':for(let i=0;i<6;i++)knock(.015+i*.065,580+(i%3)*110,.12,true);break;
    case 'sail-flutter':rustle(b,.011,.38,seed,.29,350,2700);knock(.27,240,.16);rustle(b,.46,.31,seed+2,.21,390,1800);break;
    case 'snow-brush':rustle(b,.008,.38,seed,.21,730,2800);rustle(b,.32,.26,seed+33,.14,1000,3200);break;
    case 'ice-chime':bell(b,.01,1045,.19,.59);bell(b,.13,1412,.12,.48);bell(b,.24,1620,.085,.4);break;
    case 'radio-tune':rustle(b,.014,.34,seed,.30,1190,3100);tone(b,.1,.16,370,470,.16,2,.1,.025);tone(b,.36,.20,523,523,.14,2.5,.13,.012);break;
    case 'badge-tap':knock(.015,260,.25,true);bell(b,.046,990,.12,.3);break;
    case 'calibrate':knock(.018,340,.19);[480,600,720].forEach((f,i)=>tone(b,.10+i*.085,.17,f,f,.16,2.3,.09,.006));bell(b,.40,880,.095,.32);break;
    case 'royal-echo':knock(.015,263,.24);tone(b,.055,.82,312,302,.14,3,.05,.015);tone(b,.155,.68,263,253,.085,4.3,.04,.022);tone(b,.28,.58,197,190,.05,4.1,.05,.024);break;
    case 'banner-cloth':rustle(b,.015,.48,seed,.28,190,1700);rustle(b,.35,.37,seed+1,.17,220,1400);break;
    default:knock(.01,330,.17);
  }
  normalize(b,.075,.69);fadeEdges(b);return b;
}

/** Beat sheets use short audio-time offsets, not a new gameplay timer or global beat grid. */
export function renderScoreSound(cue:KillAudioCue):PCM {
  const stage=clamp(Math.round(cue.stage),1,5), roots=[0,523.25,587.33,659.25,739.99,830.61], root=roots[stage];
  const seed=hash(cue.kind+stage+(cue.count>=3?'3':'2'));
  const duration=cue.kind==='boss'?.36:cue.kind==='one-blast'?.31:cue.kind==='one-shot'?.26:cue.kind==='chain'?(stage>=4?.21:.146):.14;
  const b=new Float32Array(Math.round(FOLEY_RATE*duration));
  const strike=(at:number,f:number,a:number,len=.10)=>{tap(b,at,f*.41,a*.25,seed+Math.round(at*1000));tone(b,at,len,f,f,a,3.6,.16,.005);tone(b,at+.002,len*.61,f*2.03,f*2.01,a*.18,5.4,.06,.003);};
  switch(cue.kind){
    case 'single':clothHit(b,.002,.18,seed);strike(.008,root,.22,.078);strike(.050,root*1.5,.17,.087);break;
    case 'chain':clothHit(b,.001,.17+stage*.013,seed);strike(.008,root,.24,.077);strike(.044,root*1.25,.20,.086);
      if(stage>=3)strike(.080,root*1.5,.19,.078);
      if(stage>=4)strike(.119,root*2,.17,.084);
      if(stage===5)bell(b,.119,root*1.5,.086,.09);break;
    case 'one-shot':tap(b,.001,220,.21,seed,true);[1,1.5,1.89,cue.count>=3?2.5:2.24].forEach((m,i)=>strike(.008+i*.044,466.16*m,.23-i*.013,.105));break;
    case 'one-blast':clothHit(b,.002,.30,seed);tap(b,.034,170,.09,seed+9);
      [659.25,830.61,cue.count>=3?1318.5:1046.5].forEach((f,i)=>strike(.071+i*.054,f,.22-i*.009,.14));break;
    case 'boss':clothHit(b,.002,.28,seed);strike(.012,392,.28,.13);strike(.065,523.25,.22,.14);strike(.118,659.25,.22,.16);strike(.172,783.99,.20,.18);bell(b,.22,1046.5,.19,.13);break;
  }
  normalize(b,cue.kind==='boss'?.185:.143,.81);fadeEdges(b);return b;
}
