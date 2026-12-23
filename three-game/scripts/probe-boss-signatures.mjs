import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const { outputFiles } = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), contents: `
    import { Game } from './src/game/game';
    import { Grid, Nav } from './src/game/physics';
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
      g.nav=new Nav(g.map.w,g.map.h,g.grid);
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
    // Chonk has a separate state machine and a dedicated HUD probe.
    const roster=Object.values(ENEMIES).filter(def=>def.boss);
    const bosses=roster.filter(def=>def.id!=='cookieCat');
    check(roster.length===14 && ENEMIES.cookieCat.boss,'missing feline boss');
    check(bosses.length===13 && new Set(bosses.map(d=>d.encounter.skill)).size===13,'signature collision');
    for(const phase of [0,1]) for(const def of bosses){
      const enc=def.encounter, skill=enc.skill;
      const cycle=enc.phaseCycles?.[phase]??enc.skillCycle;
      check(cycle.length && cycle.includes(skill) && cycle.every(id=>enc.skillLabels[id]),def.id+' rotation');
      const f=fixture(def.id,phase),{g,e,p}=f;
      prepare(f,skill);
      const warning=e.special, geometry=e.lines.length+e.marks.length;
      if(['reap','iceBox','sunScorch','royalBind','fissure','ironBarrage','strafe'].includes(skill))
        check(geometry>0,skill+' geometry');
      resolve(f);
      if(skill==='pulse'){
        check(e.special==='heatWave' && p.hp===900, 'heat must travel before damage');
        resolve(f);
      }
      if(skill==='quake'){resolve(f);resolve(f)}
      if(skill==='charge'){check(e.special==='charge','missing rush');g.updateSpecial(e,.02,5,0)}
      if(skill==='sunScorch'){
        const zone=g.fires.find(z=>z.x===p.x&&z.y===p.y);
        check(zone?.hostile,'missing sunlight');g.updateFires(.01);g.updateFires(.51)
      }
      if(skill==='ironBarrage'||skill==='scan'){
        check(g.bullets.length>=2,skill+' volley');
        for(let i=0;i<20;i++)g.updateBullets(1/60);
      }
      if(skill==='summon')check(g.enemies.length>1,'no hatchlings');
      else if(skill==='royalBind'){
        check(p.rootT>0,'no root');p.rootT=0;
        p.x+=150;g.updateEnemy(e,.1);p.x-=150;g.updateEnemy(e,.1);
        check(!e.link&&e.special==='stun','return to seal');
        g.updateSpecial(e,e.specialT+.01,200,0);
        prepare(f,skill);resolve(f);check(!p.rootT,'root grace');
      }else if(skill==='iceBox')check(geometry===3&&g.icewalls.length>0,'missing walls');
      else if(skill==='strafe')check(g.vehicles.some(v=>v.airstrike),'no fighter');
      else check(p.hp<900,skill+' missed');
      check(e.link?.id===def.id,def.id+' no linked beat');
      if(['reap','fissure'].includes(skill))check(900-p.hp===enc.phases[phase].damage,skill+' stacked');
      check(!e.special&&!e.castSkill&&!e.lines.length&&!e.marks.length,skill+' stale warning');
      rows.push({id:def.id,skill,phase,warning,geometry});
    }
    const report={rows,problems:[]};
    export {report};
  ` },
  format:'esm', platform:'node', bundle:true, write:false,
});
const { report } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
console.log(JSON.stringify(report,null,2));
