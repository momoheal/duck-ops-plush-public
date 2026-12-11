import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    import { Game } from './src/game/game';
    import { Grid } from './src/game/physics';
    import { ENEMIES } from './src/game/data';

    let command = '';
    const input = {touchMode:false,mouseX:-999,held:new Set(),firing(){return false},
      moveVec(out){out.x=1;out.y=0;},consume(key){if(command!==key)return false;command='';return true;}};
    const rows=[];
    const check=(condition,label)=>{if(!condition) throw new Error(label);};
    const fixture=(id,phase=0)=>{
      const g=new Game({play(){},beep(){}},input);
      g.startRaid('knife',false,'island');
      g.grid=new Grid(g.map.w,g.map.h,[]);
      g.enemies.length=0;g.vehicles.length=0;
      const e=g.spawnEnemy(id,800,800);
      Object.assign(e,{x:800,y:800,phase,canSee:true,aim:0,visA:1});
      Object.assign(g.player,{x:1000,y:800,hp:900,maxHp:900,armor:0,armorInvuln:0});
      return {g,e,p:g.player};
    };
    const prepare=({g,e},skill)=>{
      const profile=e.def.encounter;
      const cycle=profile.phaseCycles?.[e.phase]??profile.skillCycle;
      e.castCount=cycle.indexOf(skill);
      check(e.castCount>=0,e.type+' missing '+skill);
      e.honkCd=e.chargeCd=0;
      g.prepareBossSkill(e,0,200,0);
      check(e.castSkill===skill && !!e.special && e.specialT>0,e.type+' failed to warn '+skill);
    };
    const resolve=({g,e})=>g.updateSpecial(e,e.specialT+.001,200,0);
    for (const phase of [0,1]) {
      for (const [id,skill] of [['pharaohFalcon','sunScorch'],['pharaohFalcon','scarabRush'],['teddyBear','fissure'],
        ['duckKing','royalBind'],['frostMarshal','frostLances'],['ironGuard','ironBarrage'],
        ['flameAce','emberDrop'],['radarWarden','radarTripwire']]) {
        const f=fixture(id,phase),{g,e,p}=f;
        prepare(f,skill);
        const warning=e.lines.length+e.marks.length;
        check(warning>0,skill+' has no geometry');
        check(e.def.encounter.skillLabels[skill],skill+' has no label');
        resolve(f);
        let effect;
        if(skill==='sunScorch'||skill==='emberDrop') {
          const zone=g.fires[0];check(zone?.hostile,skill+' has no ground effect');
          Object.assign(p,{x:zone.x,y:zone.y});
          g.updateFires(.01);const hp=p.hp;g.updateFires(.51);
          check(p.hp<hp,skill+' is not periodic');
          effect={zones:g.fires.length,tick:zone.tickDamage};
        } else if(skill==='fissure') {
          check(p.hp===900-e.def.encounter.phases[phase].damage,skill+' stacked or missed');
          effect={lanes:g.bossFissures.length,damage:900-p.hp};
        } else if(skill==='royalBind') {
          const duration=p.rootT;
          check(duration===(phase?.95:.75),'Root duration');
          const x=p.x;g.updatePlayer(.02);check(p.x===x,'root did not block walking');
          g.damagePlayer(1,e.x,e.y);check(p.rootT===0,'damage did not clear root');
          prepare(f,skill);resolve(f);check(p.rootT===0,'root bypassed grace period');
          p.rootGrace=0;prepare(f,skill);resolve(f);
          command='roll';g.updatePlayer(.02);
          check(p.rootT===0&&p.rollT>0,'roll did not clear root');
          effect={duration,damageBreak:true,rollBreak:true,reapplyBlocked:true};
        } else if(skill==='radarTripwire') {
          const mine=g.mines[0];check(mine.arm>0,skill+' has no armed mines');
          Object.assign(p,{x:mine.x,y:mine.y});
          g.updateMines(.82);g.updateMines(.01);check(p.hp<900,skill+' does not deal damage');
          effect={remaining:g.mines.length,damage:900-p.hp};
        } else {
          const count=g.bullets.length;check(count>=3,skill+' has no projectile pattern');
          if(skill==='scarabRush') check(g.bullets.every(b=>b.scarab),'Missing scarab shape');
          for(let i=0;i<60;i++)g.updateBullets(1/60);
          check(p.hp<900,skill+' did not hit the player');
          if(skill==='frostLances')check(p.chillT>0,'Ice lances did not chill');
          effect={projectiles:count,damage:900-p.hp};
        }
        rows.push({id,skill,phase:phase+1,warning,effect});
      }
      const bear=ENEMIES.teddyBear.encounter;
      check(!bear.summon && bear.skill!=='summon' && !bear.phaseCycles[phase].includes('summon'),'Bear still summons');
    }
    const shieldRings=[];
    for (const phase of [0,1]) {
      const f=fixture('duckKing',phase),{g,e,p}=f;
      g.nav = new (g.nav.constructor)(g.map.w,g.map.h,g.grid);
      g.nav.compute(p.x,p.y);
      prepare(f,'royalShieldRing');
      const marks=[...e.marks], expected=phase?8:6;
      check(marks.length===expected,'Royal shield ring warning count');
      const center=marks.reduce((sum,m)=>({x:sum.x+m.x/expected,y:sum.y+m.y/expected}),{x:0,y:0});
      check(Math.hypot(center.x-e.x,center.y-e.y)<.1,'Royal shields did not surround the king');
      resolve(f);
      const guards=g.enemies.filter(unit=>unit.royalShield);
      check(guards.length===expected&&guards.every((unit,i)=>unit.type==='shield'&&unit.state==='hunt'&&
        unit.aim===Math.atan2(p.y-unit.y,p.x-unit.x)&&unit.x===marks[i].x&&unit.y===marks[i].y),
        'Royal shields are not advancing from their warned positions');
      const guard=guards.reduce((a,b)=>a.x<b.x?a:b);
      const before=Math.hypot(guard.x-p.x,guard.y-p.y);
      for(let i=0;i<30;i++)g.updateEnemy(guard,1/60);
      check(Math.hypot(guard.x-p.x,guard.y-p.y)<before-20,'Royal shield did not close on the player');
      e.castCount=e.def.encounter.skillCycle.indexOf('royalShieldRing');
      e.honkCd=0;
      g.prepareBossSkill(e,0,200,0);
      check(!e.special&&g.enemies.filter(unit=>unit.royalShield).length===expected,'Royal shields accumulated above cap');
      shieldRings.push({phase:phase+1,guards:guards.length,warning:marks.length});
    }
    const {g,e,p}=fixture('teddyBear');
    e.hp=e.maxHp*e.def.encounter.phaseAt-1;g.finishEnemyDamage(e,0,0);
    check(e.phase===1&&g.banner.text.includes('红眼'),'Bear rage transition not triggered');
    const shotInterval=phase=>{
      e.phase=phase;e.burst=1;e.cd=0;e.ammo=e.weapon.mag;e.reloadT=0;
      g.enemyShoot(e,0,200,0);return e.cd;
    };
    const first=shotInterval(0),second=shotInterval(1);
    check(second>0&&first>second,'Bear phase 2 gun fire did not accelerate');
    const queen=fixture('broodQueen');
    prepare(queen,'summon');resolve(queen);
    check(queen.g.enemies.length>1,'Brood Queen no longer hatches allies');
    const close=fixture('pharaohFalcon',1);
    close.p.x=close.e.x+34;
    prepare(close,'scarabRush');resolve(close);
    for(let i=0;i<20;i++)close.g.updateBullets(1/60);
    check(close.p.hp===900-close.e.def.encounter.phases[1].damage,'Overlapping scarabs multiplied point-blank damage');
    const report={closeRangeScarabDamage:900-close.p.hp,rows,shieldRings,teddyShotInterval:[first,second],queenMinions:queen.g.enemies.length-1,problems:[]};
    export {report};
  ` },
  format:'esm', platform:'node', bundle:true, write:false,
});
const { report } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log(JSON.stringify(report,null,2));
