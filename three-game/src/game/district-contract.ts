import type { RaidMapId } from './map';
import type { WorldInteractionPoint } from './world-interaction-points';

/** Dry, optional authored pocket. World coordinates use X east / Y south. */
export type DistrictTestStep = {key:'w'|'a'|'s'|'d';target:number} | {interact:string};
export type DistrictState = {
  t:number; quiet:boolean; reaction?:{id:string;age:number};
  visited:(id:string)=>boolean;
};
export type DistrictShape = 'block'|'round'|'bud'|'drum'|'plushBlock'|'plushPanel'|'plushRound'
  |'plushCanopy'|'distantRound'|'distantPanel'|'distantBlock'|'disc'|'ring'|'gable'|'roofLeft'|'roofRight'
  |'pebble'|'cone'|'pine'|'flame'|'horizontalDrum'|'groundPatch'|'archStone'|'archSpandrel'|'squarePyramid'
  |'fountainBowl'|'dish'|'mushroomDome'|'mushroomBell'|'mushroomShelf';
export type DistrictStamp = (shape:DistrictShape,x:number,y:number,z:number,w:number,h:number,d:number,
  color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;
export type RaidDistrict = Readonly<{
  mapId:RaidMapId; id:string; x:number; y:number; margin:number;
  entry:readonly [number,number]; test:readonly DistrictTestStep[];
  points:readonly WorldInteractionPoint[];
  blockers?:readonly {x:number;y:number;w:number;h:number}[];
  paint:(c:CanvasRenderingContext2D)=>void;
  draw:(stamp:DistrictStamp,state:DistrictState)=>void;
}>;

