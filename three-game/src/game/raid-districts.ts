import { cozyDistricts } from './district-cozy';
import { festivalDistricts } from './district-festival';
import { industryDistricts } from './district-industry';
import { climateDistricts } from './district-climate';
import { finaleDistricts } from './district-finale';
import type { GameMap, RaidMapId } from './map';
import type { RaidDistrict } from './district-contract';

export const DISTRICT_FIXTURE='district-fixture';
export const raidDistricts: readonly RaidDistrict[] =
  [...cozyDistricts,...festivalDistricts,...industryDistricts,...climateDistricts,...finaleDistricts]
    // The royal palace is a single composed axis and paired wings; keep the base plan.
    .filter(d=>d.mapId!=='mausoleum');
const lookup=new Map(raidDistricts.map(d=>[d.mapId,d]));
export const getRaidDistrict=(id:RaidMapId):RaidDistrict|undefined=>lookup.get(id);

export function districtGeometry(map:GameMap,id:RaidMapId,move:number):GameMap {
  const d=getRaidDistrict(id);
  if(!d?.blockers?.length)return map;
  let next=map.solids.reduce((max,s)=>Math.max(max,s.id),0)+1;
  const fixtures=d.blockers.map(({x,y,w,h})=>({id:next++,t:0 as const,x,y,w,h,r:0,f:move,kind:DISTRICT_FIXTURE,v:0,
    stamp:0,dead:false,hp:0}));
  map.solids.push(...fixtures);
  return map;
}

