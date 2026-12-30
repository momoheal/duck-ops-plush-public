// Spatial placement of existing dry Foley: no new generated audio, gameplay or save state.
import type { GameMap, RaidMapId, Floor } from './map';
import type { WorldInteractionPoint } from './world-interaction-points';

type Rule = readonly [selector:string, cue:string, radius:number, interval:number, gain:number];
export type SceneSound = Readonly<{id:string;cue:string;x:number;y:number;radius:number;interval:number;gain:number;room:Floor|undefined}>;
const RULES:Partial<Record<RaidMapId,readonly Rule[]>>={
  bedroom:[['bedroom_toy_train','toy-ratchet',260,5.8,.29],['bedroom_xmas_tree','banner-cloth',165,11,.16],['bedroom_rocking_horse','mill-latch',140,9.4,.19]],
  spool:[['@wheat','wheat-brush',275,5.8,.30],['cropBed','wheat-brush',135,8.2,.18],['farmCart','mill-latch',145,11,.15]],
  island:[['@town-clock','town-bell',340,14,.24],['@postcard','post-stamp',135,10,.16]],
  skerries:[['@annex-tide-tags','dock-rattle',210,8.8,.24],['@mistneedle-observatory','observatory',240,12,.22],['@dog-blanket','banner-cloth',145,11,.15]],
  harbor:[['crane','dock-rattle',245,6.8,.24],['harbor_gantry','dock-rattle',260,7.1,.26],['@annex-buoy','dock-bell',225,12,.23]],
  foundry:[['factory_conveyor','foundry-clack',260,4.6,.28],['factory_press','foundry-clack',240,5.4,.27],['@warm-radiator','warm-vent',175,6.6,.25]],
  playland:[['plush_carousel','toy-ratchet',245,5.8,.28],['park_pendulum','mill-latch',250,6.5,.24],['park_roller_coaster','toy-ratchet',300,5.5,.27],['park_pirate_ship','dock-rattle',250,7,.22],['park_ghost_portal','banner-cloth',180,9.6,.20]],
  hatchery:[['hatchery_rose_garden','wheat-brush',225,8.6,.21],['@egg','egg-listen',135,12,.18]],
  desert:[['desert_market','sail-flutter',235,7.2,.27],['@camel','camel-beads',185,10.3,.24]],
  outpost:[['@ice-chime','ice-chime',250,12,.24],['@snow-scarf','snow-brush',175,8.8,.22]],
  airbase:[['@weather-radio','radio-tune',200,10,.22],['frost_pylon','warm-vent',150,7.7,.18],['furnace_vent','warm-vent',185,6.2,.23]],
  mausoleum:[['royal_flagpole','banner-cloth',230,9,.23],['@arch-echo','royal-echo',165,13,.15]],
};
export function roofAt(map:Pick<GameMap,'floors'>,x:number,y:number){
  return map.floors.find(f=>f.roofed&&x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h);
}
export function buildSceneSounds(id:RaidMapId,map:GameMap,points:readonly WorldInteractionPoint[]):SceneSound[]{
  const out:SceneSound[]=[];
  for(const [selector,cue,radius,interval,gain] of RULES[id]??[]){
    const matches=selector.startsWith('@')?points.filter(p=>p.id===selector.slice(1)):map.props.filter(p=>p.kind===selector);
    for(const p of matches){
      if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>map.w||p.y>map.h)continue;
      out.push({id:selector+':'+p.x+':'+p.y,cue,x:p.x,y:p.y,radius,interval,gain,room:roofAt(map,p.x,p.y)});
    }
  }
  return out;
}
export function nearestSceneSound(sources:readonly SceneSound[],room:Floor|undefined,x:number,y:number){
  let best:SceneSound|undefined, weight=0;
  for(const s of sources){
    if(s.room!==room)continue;
    const d2=((s.x-x)**2+(s.y-y)**2)/(s.radius*s.radius);
    if(d2>=1)continue;
    const v=(1-Math.sqrt(d2))**1.45;
    if(v>weight){best=s;weight=v;}
  }
  return best&&weight>.035?{source:best,weight}:undefined;
}
