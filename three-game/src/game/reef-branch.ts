import type { GameMap, SceneryProp } from './map';
import type { WorldInteractionPoint } from './world-interaction-points';

export const REEF_BEACON = 'reef-beacon';
export const REEF_LOG = 'reef-log';
export const REEF_CACHE = { x: 3570, y: 876, type: 'crate', fixedItem: 'torch' } as const;

export const REEF_POINTS = [
  {
    id: REEF_BEACON, kind: 'signal', flavorOnly: true, x: 3510, y: 1045,
    effect:{ x:3474,y:1013,z:72 },
    labelZH:'点亮沉船礁的引航灯', labelEN:'Light the wreck-reef lantern',
    linesZH:['亮了！跟着布浮标绕过礁石。那艘船断开的地方，好像还夹着一本册子。','这盏灯不照远海，只管给落单的船照一小截回家的路。'],
    linesEN:['Follow the cloth floats around the reef. There’s a book wedged where the ship broke.','It won’t light the whole sea. Just enough to get a stray boat home.'],
    compactZH:'灯亮了。沿布浮标去找沉船里的航海日志。', compactEN:'Follow the floats to the wreck log.',
  },
  {
    id: REEF_LOG, kind: 'inspect', flavorOnly: true, x: 3690, y: 991,
    effect:{ x:3712,y:967,z:22 },
    requiresVisit: REEF_BEACON,
    lockedZH:'墨水糊了，天又暗。先回石桥东侧点亮引航灯，再来辨认这本日志。', lockedEN:'Too dark to read. Light the lantern east of the stone bridge, then return.',
    labelZH:'翻看船长的航海日志', labelEN:'Read the captain’s log',
    linesZH:['船长写道：涨潮前把备用手电搁在北侧高滩。顺着最后一截布绳就能找到。','最后一页只写了四个字：大家回家。'],
    linesEN:['Captain’s note: spare torch on the high beach to the northwest. Follow the last rope to the crate.','The last page says: everyone gets home.'],
    compactZH:'沿布绳往西北，去高滩搜补给箱。', compactEN:'Follow the rope northwest to the crate.',
  },
] as const satisfies readonly WorldInteractionPoint[];

export function isReefCache(x:number,y:number,type:string): boolean {
  return type===REEF_CACHE.type && x===REEF_CACHE.x && y===REEF_CACHE.y;
}

/** Shore path is wholly on the existing bank; no change to water/bridge collision. */
export function addReefBranch(map:GameMap): GameMap {
  const prop = (kind:SceneryProp['kind'],x:number,y:number,scale:number,rot=0) =>
    map.props.push({kind,x,y,scale,rot,solid:false});
  // Its fabric hull lies seaward of the walkable shore, not across the trail.
  prop('reef_wreck',3763,908,1.12,-.57);
  prop('reef_survey_lamp',3474,1013,.95,-.15);
  prop('reef_log_box',3712,967,.94,-.27);
  for(const [x,y,rot] of [[3556,1023,.18],[3618,1003,-.2],[3655,971,-.53],[3650,922,-.72],[3610,898,-.48]]) {
    prop('reef_rope_marker',x,y,.77,rot);
  }
  for(const [x,y,rot] of [[3455,943,-.35],[3530,918,.3],[3597,840,.17],[3682,896,-.41],[3742,1017,.2]]) {
    prop('reef_tide_pool',x,y,1,rot);
  }
  map.zones.unshift({name:'沉船礁',x:3440,y:810,w:410,h:280});
  map.containers.push({...REEF_CACHE});
  return map;
}

type Shape = 'block'|'smooth'|'drum'|'round'|'plushPanel'|'plushCone'|'disc';
type Part = (shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  pitch?:number,alpha?:number,roll?:number,yaw?:number)=>void;

export function drawReefProp(kind:string,p:Part,shadow:(w:number,d:number)=>void,lit:boolean):boolean {
  const wood='#98634d', binding='#e6c9a0', pine='#467a78', dark='#433f4b', scarlet='#a75957';
  if (kind==='reef_wreck') {
    // Two torn shells, exposed ribs, broken ribs at the center, and the snapped sail.
    for(const side of [-1,1]) {
      const x=side*63,y=side*5,yaw=side*-.12;
      p('smooth',x,y,12,105,28,65,dark,0,1,side*-.13,yaw);
      p('smooth',x,y,24,104,26,62,wood,0,1,side*-.13,yaw);
      p('plushPanel',x,y,34,91,12,48,pine,0,1,side*-.11,yaw);
      for(const dy of [-24,24]) {
        p('plushPanel',x-2,y+dy,42,90,13,8,scarlet,0,1,0,yaw);
        p('plushPanel',x-2,y+dy,48,86,4,4,binding,0,1,0,yaw);
        for(let k=0;k<7;k++) p('round',x-31+k*10,y+dy*1.06,47,3,3,3,'#f4deb7');
      }
      for(let j=0;j<4;j++) {
        p('plushPanel',x-29+j*17,y,42,4,5,44,j%2?wood:binding,0,1,side*-.12,yaw);
      }
      for(const dy of [-17,0,17]) {
        p('plushPanel',side*18,y+dy,35,17+(dy===0?5:0),10,5,binding,0,1,side*.16,-side*.33);
      }
      p('round',side*103,side*7,29,20,23,36,scarlet,0,1,0,yaw);
    }
    p('plushPanel',39,1,64,10,74,10,wood,0,1,.38);
    p('plushPanel',24,1,83,54,39,6,'#ede2bc',0,1,.39);
    p('round',-3,2,72,11,18,5,scarlet,0,1,.26);
    p('plushPanel',-26,-2,38,43,8,9,binding,0,1,-.31,.48);
    p('plushPanel',78,-17,41,39,14,8,'#d8b180',0,1,.18,.2);
    return true;
  }
  if (kind==='reef_survey_lamp') {
    shadow(53,46);
    p('plushPanel',0,0,5,52,10,42,pine);
    p('drum',0,0,28,12,47,12,wood);
    p('plushPanel',0,0,49,38,7,37,dark);
    p('round',0,0,63,24,26,24,lit?'#ffdf92':'#9d846b');
    for(const x of [-13,13]) for(const y of [-13,13])
      p('plushPanel',x,y,63,4,23,4,dark);
    p('plushCone',0,0,80,41,19,41,scarlet);
    p('round',0,0,92,9,9,9,binding);
    return true;
  }
  if (kind==='reef_log_box') {
    shadow(37,23);
    p('plushPanel',0,0,5,40,10,29,wood);
    p('plushPanel',0,0,11,31,5,21,pine,0,1,0,-.2);
    p('plushPanel',0,0,14,26,3,18,binding,0,1,0,-.2);
    p('plushPanel',0,0,16,2,2,17,scarlet,0,1,0,-.2);
    for(const x of [-7,7]) for(let j=0;j<3;j++) p('plushPanel',x,-5+j*4,16,7,1.25,1.1,wood);
    return true;
  }
  if (kind==='reef_rope_marker') {
    p('plushPanel',0,0,3,42,5,4,binding);
    for(const x of [-19,19]) {
      p('round',x,0,6,9,7,11,scarlet);
      p('plushPanel',x,0,10,4,1,12,'#f0d8b0');
    }
    return true;
  }
  if (kind==='reef_tide_pool') {
    p('disc',0,0,1,54,2,37,'#6e9288');
    p('disc',1,1,2,43,1.5,28,'#426e72');
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      p('round',25*Math.cos(a),17*Math.sin(a),4,10,6,8,i%2?'#8d8a78':'#b09e87');
    }
    p('round',-5,3,3,9,2,4,'#d3bd97');
    return true;
  }
  return false;
}

