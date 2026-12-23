import { overlapsRoad, type GameMap, type RaidMapId } from './map';
import { BEDROOM_RUGS } from './bedroom-map';

type GroundCue='stepWool'|'stepWood'|'stepDirt';
export function useTactileCombat(id:RaidMapId,training:boolean,mode:string):boolean {
  return mode==='raid'&&!training&&(id==='island'||id==='bedroom');
}
export function playerGroundCue(id:RaidMapId,map:Pick<GameMap,'floors'>,x:number,y:number):GroundCue {
  if(id==='bedroom'){
    const [quilt,round]=BEDROOM_RUGS;
    const onQuilt=x>=quilt.x-12 && x<=quilt.x+quilt.w+24 && y>=quilt.y-31 && y<=quilt.y+quilt.h+9;
    const dx=(x-round.x-round.w*.5)/(round.w*.5+30);
    const dy=(y-round.y-round.h*.5)/(round.h*.5+12);
    return onQuilt||dx*dx+dy*dy<=1?'stepWool':'stepWood';
  }
  return map.floors.some(f=>f.type==='wood' && x>=f.x && x<=f.x+f.w && y>=f.y && y<=f.y+f.h)?'stepWood':'stepDirt';
}


// Authored flooring takes precedence over the snowy surface, including open aprons.
export function outpostGroundCue(map:GameMap,x:number,y:number):'stepOutpostWood'|'stepSolid'|'stepSnow' {
  const floor=map.floors.find(f=>x>=f.x && x<=f.x+f.w && y>=f.y && y<=f.y+f.h);
  if (floor) return floor.type==='wood'?'stepOutpostWood':'stepSolid';
  return overlapsRoad(map,x,y,0,0)?'stepSolid':'stepSnow';
}


/** Audio-only outdoor stride material. Existing Bedroom/Town and Outpost rules stay intact. */
export function campaignGroundCue(id:RaidMapId,map:GameMap,x:number,y:number):'stepOutpostWood'|'stepSolid'|'stepSnow'|'stepSand'|'stepStone'|'stepLeaf'|'stepFelt' {
  if(id==='outpost')return outpostGroundCue(map,x,y);
  const floor=map.floors.find(f=>x>=f.x && x<=f.x+f.w && y>=f.y && y<=f.y+f.h);
  if(floor)return floor.type==='wood'?'stepOutpostWood':floor.type==='tile'?'stepStone':'stepSolid';
  if(overlapsRoad(map,x,y,0,0))return id==='harbor'?'stepOutpostWood':id==='mausoleum'||id==='desert'?'stepStone':'stepSolid';
  if(id==='skerries'||id==='desert')return 'stepSand';
  if(id==='spool'||id==='hatchery')return 'stepLeaf';
  if(id==='foundry'||id==='airbase'||id==='mausoleum')return 'stepStone';
  if(id==='playland')return 'stepFelt';
  return 'stepSolid';
}
