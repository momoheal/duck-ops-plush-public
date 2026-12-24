import { F_MOVE, F_SIGHT } from './map';
import type { Enemy, Game } from './game';
import { VEHICLES } from './vehicles';
import { catFollowupWait, catImpact, catSwipeWindup, type RaidDifficulty } from './raid-difficulty';

type XY={x:number;y:number};
type Move='box'|'toy'|'treat'|'pounce'|'swipe'|'volley';
type Cookie=XY & {dx:number;dy:number};
type Stage='wind'|'act'|'recover'|'lure'|'approach'|'counter';
export interface CatFight extends XY {
  move:Move; step:Stage; elapsed:number; duration:number;
  angle:number; range:number; wide:number; hit:boolean; decoys:XY[];
  slide:number; rank:0|1; cookies?:Cookie[];
}

const polar=(x:number,y:number,a:number,r:number):XY=>({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r});
const size=(p:XY,q:XY)=>Math.hypot(p.x-q.x,p.y-q.y);
export const CAT_GIFT_R=22, CAT_BAIT_R=36, COOKIE_R=12, CAT_LEAP_R=41;
const POUNCE_SPEED=[810,940], GIFT_SPEED=[270,305], COOKIE_SPEED=[345,395];
export const CAT_VERBS={
  swipe:['闪电爪','Quick Swipe'],
  pounce:['飞扑','Pounce'],
  volley:['饼干齐射','Cookie Volley'],
  box:['礼盒捉迷藏','Box Peekaboo'],
  toy:['拨礼物','Gift Slide'],
  treat:['饼香诱饵','Cookie Bait'],
} as const;
export const catStep=(s:CatFight)=>Math.min(1,s.elapsed/s.duration);
export const catVisible=(e:Enemy)=>!(e.catFight?.move==='box'&&e.catFight.step==='wind'&&catStep(e.catFight)>.24);

function clearLane(g:Game,x:number,y:number,a:number,r:number,limit:number) {
  const open=r===CAT_GIFT_R?(xx:number,yy:number)=>g.catGiftSpace(xx,yy,r):(xx:number,yy:number)=>g.squadSpace(xx,yy,r);
  if(!open(x,y)) return 0;
  let free=0;
  for(let i=7;i<=limit;i+=7) {
    const p=polar(x,y,a,i);
    if(!open(p.x,p.y)) break;
    free=i;
  }
  return free;
}
function available(g:Game,x:number,y:number,r:number) {
  return g.squadSpace(x,y,r) && !g.extracts.some(z=>size(z,{x,y})<z.r+r+14);
}

export function startCookieCat(g:Game,e:Enemy,dt:number,dist:number,ang:number) {
  e.honkCd-=dt; e.chargeCd-=dt;
  if(e.honkCd>0 || !e.canSee || e.catFight || g.player.dead || dist>585) return;
  const rank=e.phase, profile=e.def.encounter!, phase=profile.phases[rank];
  const cycle=profile.phaseCycles![rank], skill=cycle[e.castCount%cycle.length];
  // The pattern sets a preference, not a ranged rotation. Snap at close prey,
  // spring across open ground, and save the fan for a player who pulls away.
  const close=dist<=100, canFan=dist>=212 && e.chargeCd<=0;
  let move:Move;
  if(skill==='cookieTreat' && dist<=365) move='treat';
  else if(skill==='cookieBox' && dist<=(rank?181:161)) move='box';
  else if(skill==='cookieToy' && dist<=460) move=close?'box':'toy';
  else if(close) move='swipe';
  else if(canFan && (skill==='cookieVolley' || dist>phase.range+40)) move='volley';
  else if(dist<=phase.range+70) move='pounce';
  else return; // Chase during the independent cookie cooldown.
  const s:CatFight={x:e.x,y:e.y,angle:ang,move,step:'wind',elapsed:0,duration:rank?1.03:1.16,
    range:rank?174:152,wide:rank?.91:.81,hit:false,decoys:[],slide:0,rank};
  if(move==='pounce'){
    // Check the whole body, not only the sight ray: a narrow gap may pass
    // the ray but not the cat. Never project a landing through a toy.
    s.range=clearLane(g,e.x,e.y,ang,e.r,Math.min(phase.range,dist-37));
    const targetR=g.activeVehicle?VEHICLES[g.activeVehicle.kind].radius:g.player.r;
    if(s.range<28 || (s.range+targetR+CAT_LEAP_R+7<dist && dist<phase.range)) {
      if(canFan) move=s.move='volley';
      else { e.honkCd=.16; return; }
    } else {
      s.duration=phase.windup;
      g.sfx.play('catSpring',s.x,s.y,.86);
    }
  }
  if(move==='volley'){
    // Instant release: only the cookies themselves give the player a cue.
    s.step='act'; s.range=620; s.duration=s.range/COOKIE_SPEED[rank];
    e.chargeCd=rank?2.45:3.15;
    s.cookies=[];
    const wings=rank?3:2;
    for(let i=-wings;i<=wings;i++) {
      const a=ang+i*(rank?.204:.245);
      s.cookies.push({x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a)});
    }
    g.sfx.play('catVolley',s.x,s.y,.89);
  } else if(move==='swipe'){
    s.range=rank?105:96; s.wide=rank?1.20:1.07;
    s.duration=catSwipeWindup(rank,g.difficulty);
    g.sfx.play('catSpring',s.x,s.y,.57);
  } else if(move==='treat'){
    // Nose-first walk has a swept-body corridor; keep lure clear of doors and exits.
    const points=[0,1,-1,1.8,-1.8,2.5,-2.5,Math.PI].map((q)=>polar(e.x,e.y,ang+q,113));
    const pick=points.find(p=>available(g,p.x,p.y,e.r+10)
      && clearLane(g,e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),e.r,112)>=105);
    if(!pick){e.honkCd=.65;e.castCount++;return;}
    s.x=pick.x;s.y=pick.y;s.range=CAT_BAIT_R;
    s.step='lure'; s.duration=rank?3.25:3.85;
    for(const p of points) {
      if(s.decoys.length<2&&size(p,pick)>85&&available(g,p.x,p.y,27)) s.decoys.push(p);
    }
    g.sfx.play('catTreatBell',s.x,s.y,.7);
  } else if(move==='toy'){
    const start=polar(e.x,e.y,ang,59);
    s.x=start.x;s.y=start.y;
    s.range=clearLane(g,s.x,s.y,s.angle,CAT_GIFT_R,rank?546:469);
    if(s.range<21){e.honkCd=.50;e.castCount++;return;}
    s.duration=rank?.80:.96;
    g.sfx.play('catToyWind',s.x,s.y,.72);
  } else if(move==='box'){
    // The origin and direction are locked at the first box rattle.
    for(const off of [1.55,-1.55,2.62,-2.62]) {
      const p=polar(e.x,e.y,ang+off,112);
      if(s.decoys.length<2&&available(g,p.x,p.y,39)&&size(p,g.player)>50) s.decoys.push(p);
    }
    g.sfx.play('catBoxWind',s.x,s.y,.85);
  }
  e.catFight=s; e.skillPhase=rank;
  e.special=null; e.castSkill=null;
  e.vx=e.vy=e.kvx=e.kvy=0;
}
function advance(s:CatFight,step:Stage,duration:number) {
  s.step=step; s.elapsed=0; s.duration=duration;
}
function done(e:Enemy,wait?:number,difficulty:RaidDifficulty='hero') {
  e.catFight=undefined; e.castCount++;
  e.honkCd=wait===undefined ? e.def.encounter!.phases[e.phase].cooldown : catFollowupWait(wait,e.phase,difficulty);
}
export function cancelCookieCat(e:Enemy) {
  if(e.catFight) done(e,1.25);
}
function hit(g:Game,s:CatFight,damage:number,x:number,y:number){
  const p=g.player;
  if(s.hit||p.dead||p.rollT>0) return;
  s.hit=true;
  // Pounce already uses the difficulty-adjusted encounter phase. Other
  // signatures share the same Normal impact scale without double-counting.
  g.damageCookieCatTarget(s.move==='pounce' ? damage : catImpact(damage,g.difficulty),x,y);
}
export function tickCookieCat(g:Game,e:Enemy,dt:number,dv:XY):number|null {
  const s=e.catFight!;
  const p=g.player, rank=s.rank;
  const targetR=g.activeVehicle?VEHICLES[g.activeVehicle.kind].radius:p.r;
  if(p.dead || g.ended) {cancelCookieCat(e);return null;}
  s.elapsed+=dt;
  if(s.move==='volley'){
    const cookies=s.cookies!;
    const travel=dt*COOKIE_SPEED[rank];
    // Short substeps keep even the narrow castle walls solid on slow frames.
    for(let i=cookies.length-1;i>=0;i--){
      const b=cookies[i];
      for(let left=travel;left>0;left-=6) {
        const step=Math.min(6,left);
        b.x+=b.dx*step; b.y+=b.dy*step;
        if(!g.catGiftSpace(b.x,b.y,COOKIE_R)) {cookies.splice(i,1);break;}
        if(size(b,p)<=targetR+COOKIE_R&&g.grid.los(b.x,b.y,p.x,p.y,F_MOVE)) {
          // Each volley is a single damage event, never five stacked hits.
          hit(g,s,rank?22:18,b.x,b.y);
          cookies.splice(i,1);break;
        }
      }
    }
    const dist=size(e,p);
    if(s.elapsed>.24 && e.canSee && dist>90) {
      const speed=e.def.speed*(rank?1.05:.93);
      const dx=(p.x-e.x)/dist,dy=(p.y-e.y)/dist;
      if(g.squadSpace(e.x+dx*12,e.y+dy*12,e.r)) { dv.x=dx*speed;dv.y=dy*speed; }
    }
    if(!cookies.length||s.elapsed>=s.duration) done(e,.26,g.difficulty);
    return s.elapsed>.24?Math.atan2(p.y-e.y,p.x-e.x):s.angle;
  }
  if(s.move==='pounce'){
    if(s.step==='wind'&&s.elapsed>=s.duration) {
      advance(s,'act',s.range/POUNCE_SPEED[rank]);
      g.sfx.play('catSwipe',e.x,e.y,.75);
    } else if(s.step==='act'){
      const distance=Math.min(s.range,s.elapsed*POUNCE_SPEED[rank]);
      let landed=distance>=s.range;
      while(s.slide<distance) {
        const next=Math.min(distance,s.slide+6);
        const q=polar(s.x,s.y,s.angle,next);
        const contact=size(q,p)<=targetR+CAT_LEAP_R&&g.grid.los(q.x,q.y,p.x,p.y,F_MOVE);
        if(!g.squadSpace(q.x,q.y,e.r)) {landed=true;break;}
        s.slide=next; e.x=q.x; e.y=q.y;
        if(contact) {
          hit(g,s,e.def.encounter!.phases[rank].damage,e.x,e.y);
          landed=true;break;
        }
      }
      if(landed){
        advance(s,'recover',rank?.29:.36);
        g.sfx.play('catLand',e.x,e.y,.92);
      }
    } else if(s.step==='recover'&&s.elapsed>=s.duration) done(e,rank?.39:.54,g.difficulty);
    return s.angle;
  }
  if(s.move==='box'||s.move==='swipe') {
    const quick=s.move==='swipe';
    // Keeping the trigger spot fixed lets a player read the tail and step
    // behind the closed lid. Collision never moves to a remote fake box.
    if(s.step==='wind'&&s.elapsed>=s.duration) {
      advance(s,'act',quick?.20:.37);
      const d=size(s,p);
      const a=Math.atan2(p.y-s.y,p.x-s.x)-s.angle;
      if(d<=s.range+targetR && Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=s.wide && g.grid.los(s.x,s.y,p.x,p.y,F_SIGHT))
        hit(g,s,quick?e.def.melee+(rank?4:0):rank?60:51,s.x,s.y);
      g.sfx.play(quick?'catSwipe':'catBoxSnap',s.x,s.y,.9);
    } else if(s.step==='act'&&s.elapsed>=s.duration) advance(s,'recover',quick?.16:.45);
    else if(s.step==='recover'&&s.elapsed>=s.duration) done(e);
    return s.angle;
  }
  if(s.move==='toy'){
    if(s.step==='wind'&&s.elapsed>=s.duration){
      advance(s,'act',s.range/GIFT_SPEED[rank]+.03);
      g.sfx.play('catToySlide',s.x,s.y,.9);
    } else if(s.step==='act'){
      const before=s.slide;
      const next=Math.min(s.range,before+GIFT_SPEED[rank]*dt);
      const end=polar(s.x,s.y,s.angle,next);
      // Changes to dynamic cover cannot let the projectile phase through it.
      if(!g.catGiftSpace(end.x,end.y,CAT_GIFT_R)) advance(s,'recover',.48);
      else {
        s.slide=next;
        const along=(p.x-s.x)*Math.cos(s.angle)+(p.y-s.y)*Math.sin(s.angle);
        const near=polar(s.x,s.y,s.angle,Math.max(before,Math.min(along,next)));
        const hitVehicle=!!g.activeVehicle && size(near,p)<=targetR+CAT_GIFT_R
          && g.grid.los(near.x,near.y,p.x,p.y,F_MOVE);
        if(hitVehicle||(!g.activeVehicle&&size(near,p)<=targetR+CAT_GIFT_R&&g.grid.los(near.x,near.y,p.x,p.y,F_MOVE)))
          hit(g,s,rank?52:44,near.x,near.y);
        if(hitVehicle||s.slide>=s.range-.01||s.elapsed>=s.duration) advance(s,'recover',.48);
      }
    } else if(s.step==='recover'&&s.elapsed>=s.duration) done(e);
    return s.angle;
  }
  const face=Math.atan2(s.y-e.y,s.x-e.x);
  if(s.step==='lure'){
    if(!g.activeVehicle&&size(s,p)<=CAT_BAIT_R&&g.grid.los(s.x,s.y,p.x,p.y,F_MOVE)){
      advance(s,'approach',1.75); s.angle=face; g.sfx.play('catTreatBell',s.x,s.y,.88);
    } else if(s.elapsed>=s.duration) done(e,.28,g.difficulty);
  } else if(s.step==='approach'){
    // Stop at head reach rather than moving the entire collision body over the plate.
    const dist=size(e,s);
    if(dist<52){
      e.vx=e.vy=0;
      advance(s,'counter',rank?1.75:2.15);
      g.sfx.play('catNibble',s.x,s.y,.94);
    } else if(s.elapsed>=s.duration || !g.squadSpace(e.x+Math.cos(face)*11,e.y+Math.sin(face)*11,e.r)) done(e,.55,g.difficulty);
    else { const v=Math.min(118,dist*1.95); dv.x=Math.cos(face)*v; dv.y=Math.sin(face)*v; }
  } else if(s.step==='counter'&&s.elapsed>=s.duration) done(e,.55,g.difficulty);
  return s.step==='lure'?Math.atan2(p.y-e.y,p.x-e.x):face;
}

