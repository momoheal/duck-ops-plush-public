import {build} from 'esbuild';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const bundle = await build({
  stdin: {resolveDir:project, contents:`
    import { Game } from './src/game/game';
    import { RAID_MAPS, buildTrainingMap, F_MOVE, F_VEHICLE_BANK } from './src/game/map';
    import { VEHICLES } from './src/game/vehicles';
    const all = [...RAID_MAPS.map(d=>[d.id,d.build()]), ['training',buildTrainingMap()]];
    const rows=[];
    function roadPosition(map, x, y) {
      let nearest = null;
      for (const [index, road] of map.roads.entries()) {
        for (let point = 2; point < road.length; point += 2) {
          const x0 = road[point-2], y0 = road[point-1];
          const dx = road[point] - x0, dy = road[point+1] - y0;
          const length2 = dx * dx + dy * dy;
          if (!length2) continue;
          const t = Math.max(0, Math.min(1, ((x-x0)*dx + (y-y0)*dy) / length2));
          const distance = Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
          if (!nearest || distance < nearest.distance) nearest = { distance, width: map.roadWidths?.[index] ?? null };
        }
      }
      return nearest ? { centerlineDistance: Math.round(nearest.distance), width: nearest.width } : null;
    }
    for (const [mapId,map] of all) {
      let interact=false, dx=0,dy=0;
      const inp={touchMode:false,mouseX:-200,consume(key){if(key!=='interact'||!interact)return false;interact=false;return true},
        moveVec(out){out.x=dx;out.y=dy},firing(){return false},aimActive(){return false},aimVec(out){out.x=1;out.y=0},held:new Set()};
      const game=new Game({play(){},beep(){}},inp);
      if(mapId==='vehicleRange')game.startRange();
      else game.startRaid('knife',mapId==='training',mapId==='training'?'island':mapId);
      game.enemies.length=0;
      const spots=map.vehicleSpots??[];
      game.vehicles=[];
      const vehicles=spots.map(s=>game.spawnVehicle(s));
      for (const [index,vehicle] of vehicles.entries()) {
        const def=VEHICLES[vehicle.kind], old={...vehicle};
        const mask=vehicle.kind==='aav'?F_VEHICLE_BANK:F_MOVE;
        const free=(x,y,r=def.radius)=>game.vehicleSpace(x,y,r,vehicle,mask);
        const pad=map.floors.find(f=>f.roofed&&vehicle.x>f.x&&vehicle.x<f.x+f.w&&vehicle.y>f.y&&vehicle.y<f.y+f.h)?.name??null;
        const spawnClear=free(vehicle.x,vehicle.y);
        const artClear=free(vehicle.x,vehicle.y,def.radius+3);
        const boundaryGap=Math.min(vehicle.x, vehicle.y, map.w-vehicle.x, map.h-vehicle.y);
        const onMap=vehicle.altitude===0&&boundaryGap>=def.radius;
        const before={x:vehicle.x,y:vehicle.y};
        const approaches=[0,1,-1,2,-2,3,-3,4].map(i=>vehicle.heading+i*Math.PI/4);
        const side=approaches.map(a=>[vehicle.x+Math.cos(a)*(def.radius+24),vehicle.y+Math.sin(a)*(def.radius+24)]).find(([x,y])=>free(x,y,game.player.r));
        const escape=def.movement==='fixed' ? null : approaches.find(a=>[18,36,54,72].every(d=>free(vehicle.x+Math.cos(a)*d,vehicle.y+Math.sin(a)*d)));
        let entered=false, drove=null;
        game.activeVehicle=null;
        if (side&&spawnClear&&!vehicle.hostile) {
          [game.player.x,game.player.y]=side;
          game.player.dead=false;game.player.vx=game.player.vy=0;
          interact=true;dx=dy=0;
          game.updateVehicles(0);
          entered=game.activeVehicle===vehicle;
        }
        if (spawnClear&&escape!==undefined&&escape!==null) {
          vehicle.heading=escape;
          dx=Math.cos(escape);dy=Math.sin(escape);
          if (!entered) game.enterVehicle(vehicle);
          for(let i=0;i<240&&Math.hypot(vehicle.x-before.x,vehicle.y-before.y)<67;i++)game.updateVehicles(1/60);
          drove=Math.round(Math.hypot(vehicle.x-before.x,vehicle.y-before.y));
        }
        rows.push({mapId,index,kind:vehicle.kind,movement:def.movement,hostile:!!vehicle.hostile,guardStage:vehicle.guardStage??null,
          ...before,pad,floorZ:old.altitude,boundaryGap,road:roadPosition(map,before.x,before.y),
          spawnClear,artClear,onMap,entered,drove,heading:old.heading,
          escape:escape===null||escape===undefined?null:Math.round(escape*1000)/1000});
        Object.assign(vehicle,old);game.activeVehicle=null;
      }
    }
    export {rows};
  `},
  format:'esm', platform:'node', bundle:true, write:false,
});
const {rows} = await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const problems=rows.filter(r=>!r.spawnClear||!r.artClear||!r.onMap||(!r.hostile&&!r.entered)||(r.movement!=='fixed'&&(r.drove??0)<55));
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify({rows,problems},null,2));
console.log(JSON.stringify({count:rows.length,problems},null,2));
if (problems.length) process.exitCode=1;
