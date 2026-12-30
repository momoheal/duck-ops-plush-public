import { visualRoadLink } from '../game/visual-road-links';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BEDROOM_RUGS } from '../game/bedroom-map';
import { COASTER_TRACK, COASTER_TOWERS } from '../game/park-coaster';
import { F_SIGHT, type GameMap, type RaidMapDef, type RaidMapId } from '../game/map';
import { drawMapThumbnail } from '../game/render';
import { TOY_TRAIN_COLORS, toyTrainCarX } from '../game/scenery';
import { motionReduced } from '../utils/motion';

export const MAP_MARKER_COLORS = {
  enemy: '#658fb6',
  boss: '#ec454e',
  royal: '#ff293d',
  exit: '#83f5ab',
} as const;

type MarkerKind = keyof typeof MAP_MARKER_COLORS;
type Marker = { x: number; y: number; kind: MarkerKind };

function mapMarkers(map: GameMap, level: RaidMapDef, revealedBosses?: readonly string[]): Marker[] {
  const bosses = level.bosses ?? [level.boss];
  return [
    ...map.enemySpots.filter(({ type }) => !revealedBosses || !bosses.includes(type) || revealedBosses.includes(type)).map(({ x, y, type }): Marker => ({
      x, y,
      kind: level.id === 'mausoleum' && (type === 'duckKing' || type === 'broodQueen')
        ? 'royal' : bosses.includes(type) ? 'boss' : 'enemy',
    })),
    ...map.extractions.map(({ x, y }): Marker => ({ x, y, kind: 'exit' })),
  ];
}

const PALETTES: Record<RaidMapId, [string, string, string]> = {
  desert: ['#be9459','#f5d892','#976c44'], playland: ['#b6aab9','#e7a9b4','#8c7593'],
  skerries:['#75aa7f','#efc58a','#906851'],
  spool:['#92a644','#eeb988','#866957'],
  island: ['#73895e', '#e5bc83', '#956c59'],
  harbor: ['#323d41', '#959e99', '#687378'],
  foundry: ['#523d31', '#a3917b', '#806153'],
  hatchery: ['#3b4b2f', '#a7a779', '#686851'],
  outpost: ['#4b6669', '#bccbc2', '#8c9ca2'],
  airbase: ['#43494a', '#a5a8a1', '#737f80'],
  mausoleum: ['#4e4b3c', '#c1a67a', '#8d7863'],
  vehicleRange: ['#3c5043', '#adba97', '#758274'], bedroom: ['#b99472','#d3adb1','#93615c'],
};

const WIDTH = 10;
// 30° 左右时，地图投影的长宽比刚好贴近横屏卡片（约 2.3:1），能把卡片填满；
// 再抬角就会变成「上下留白」的小图。
const ELEVATION = THREE.MathUtils.degToRad(31);
const START_YAW = THREE.MathUtils.degToRad(10);
const ORBIT_SPEED = Math.PI * 2 / 48;
const MARKER_SIZE: Record<MarkerKind, number> = { enemy: .106, boss: .135, royal: .18, exit: .145 };

function disposeModel(model: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    if (object instanceof THREE.InstancedMesh) object.dispose();
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

type Part = { tint?: string; x: number; z: number; w: number; d: number; height: number; y: number; angle?: number; roll?: number };

function buildModel(map: GameMap, level: RaidMapDef, points: Marker[]) {
  const group = new THREE.Group();
  const markers = new THREE.Group();
  group.add(markers);
  const [ground, roof, solid] = PALETTES[level.id];
  const unit = WIDTH / Math.max(map.w, map.h);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(.5, .5, 1, 12);
  const matrix = new THREE.Object3D();
  const xOf = (x: number) => (x - map.w / 2) * unit;
  const zOf = (z: number) => (z - map.h / 2) * unit;
  const part = (x: number, z: number, w: number, d: number, height: number, y: number, angle = 0): Part =>
    ({ x: xOf(x), z: zOf(z), w: w * unit, d: d * unit, height, y, angle });

  function batch(parts: Part[], color: string, geometry: THREE.BufferGeometry = box) {
    if (!parts.length) return;
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color }), parts.length);
    parts.forEach((item, i) => {
      if (item.tint) mesh.setColorAt(i, new THREE.Color(item.tint));
      matrix.position.set(item.x, item.y, item.z);
      matrix.scale.set(item.w, item.height, item.d);
      matrix.rotation.set(0, item.angle ?? 0, item.roll ?? 0);
      matrix.updateMatrix();
      mesh.setMatrixAt(i, matrix.matrix);
    });
    group.add(mesh);
  }

  batch([part(map.w / 2, map.h / 2, map.w + 30, map.h + 30, .46, -.25)], '#253e37');
  batch([part(map.w / 2, map.h / 2, map.w, map.h, .06, 0)], ground);
  batch(map.pads.map(({ x, y, w, h }) => part(x + w / 2, y + h / 2, w, h, .018, .038)), '#75796a');
  const link = visualRoadLink(map, level.id);
  const roads = [...map.roads, ...(link ? [link.points] : [])].flatMap((line) => {
    const segments: Part[] = [];
    for (let i = 2; i < line.length; i += 2) {
      const dx = line[i] - line[i - 2], dy = line[i + 1] - line[i - 1];
      segments.push(part((line[i - 2] + line[i]) / 2, (line[i - 1] + line[i + 1]) / 2,
        Math.hypot(dx, dy) + 24, line === link?.points ? link.width : 59, .018, .055, -Math.atan2(dy, dx)));
    }
    return segments;
  });
  batch(roads, '#9f9375');
  batch(map.tracks.flatMap((z) => [
    part(map.w / 2, z - 8, map.w, 4, .028, .071),
    part(map.w / 2, z + 8, map.w, 4, .028, .071),
  ]), '#434a48');
  batch(map.water.filter((w) => w.w && w.h).map((w) => part(w.x, w.y, w.w!, w.h!, .018, .076)), '#427d87');
  batch(map.water.filter((w) => !w.w || !w.h).map((w) => part(w.x, w.y, w.r * 2, w.r * 2, .018, .076)), '#427d87', cylinder);

  if(map.seascape){
    batch(map.seascape.bridges.map(p=>part(p.x,p.y,p.len!,p.width!,.035,.105,-p.rot)),'#e1be8d');
    batch(map.seascape.boats.map(p=>part(p.x,p.y,43,95,.06,.11,-p.rot)),'#ffecd2');
  }
  const villa = level.id === 'hatchery' ? map.floors.find(f => f.name === '鸭后别墅') : undefined;
  const airbase = level.id === 'airbase';
  batch(map.floors.filter(f => f !== villa).map((f) => {
    const shape = part(f.x + f.w / 2, f.y + f.h / 2, f.w, f.h,
      f.roofed ? .12 : .02, f.roofed ? .12 : .085);
    if (!airbase) return shape;
    // These are the same two authored non-roofed terrain footprints used by
    // the live charred ground and packed snow. Retain the existing floor batch.
    const tint = !f.roofed && f.name === '熔岩焦土' ? '#a87560'
      : !f.roofed && f.name === '冰霜雪原' ? '#c5dfea' : roof;
    return { ...shape, tint };
  }), airbase ? '#ffffff' : roof);
  if (villa) {
    // Preview-only summary of the villa's stepped hipped roof and front turrets.
    const cx = villa.x + villa.w / 2, cz = villa.y + villa.h / 2;
    const tint = (color: string, x: number, z: number, w: number, d: number, h: number, y: number): Part =>
      // Keep the whole miniature inside the existing .445 preview-height envelope.
      ({ ...part(cx + x, cz + z, w, d, h * .72, .065 + (y - .065) * .72), tint: color });
    const panels = [
      tint('#eee0a8', 0, 0, villa.w, villa.h, .105, .111),
      tint('#4d7770', 0, 0, villa.w - 18, villa.h - 20, .065, .196),
      ...['#538580', '#65998a', '#679789', '#7aa397', '#8ab29d'].map((color, i) =>
        tint(color, 0, 0, villa.w - 44 - i * 57, villa.h - 40 - i * 49, .058, .252 + i * .049)),
    ];
    const towers: Part[] = [tint('#e5c487', 0, 0, 55, 50, .124, .524)];
    for (const side of [-1, 1]) {
      const x = side * (villa.w / 2 - 45), z = villa.h / 2 - 48;
      towers.push(
        tint('#cc867c', x, z, 70, 70, .181, .212),
        tint('#47766f', x, z, 85, 85, .065, .329),
        tint('#6c9a8b', x, z, 62, 62, .054, .378),
      );
    }
    batch(panels, '#ffffff');
    batch(towers, '#ffffff', cylinder);
  }
  const scenery = map.solids.filter((s) => !s.dead && s.kind !== 'bound' && (s.kind !== 'asset' || (level.id !== 'desert' && level.id !== 'playland' && level.id !== 'bedroom')) && (s.f & F_SIGHT));
  batch(scenery.filter((s) => s.t === 0).map((s) => {
    const tall = Math.min(s.w, s.h) > 35;
    return part(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, tall ? .38 : .21, tall ? .255 : .17);
  }), solid);
  batch(scenery.filter((s) => s.t === 1).map((s) => part(s.x, s.y, s.r * 2, s.r * 2, .29, .19)), solid, cylinder);
  batch(map.trees.filter((t) => t.x >= 0 && t.x <= map.w && t.y >= 0 && t.y <= map.h)
    .map((t) => part(t.x, t.y, t.r * 1.65, t.r * 1.65, .19, .14)), '#447056', cylinder);
  batch((map.vehicleSpots ?? []).map((v) => part(v.x, v.y, 55, 29, .11, .125, -v.heading)), '#ad925e');

  // Thread-map dioramas: instance each shape once, not one draw call per toy.
  if (level.id === 'bedroom' || level.id === 'island') {
    const pieces: Record<'soft'|'disc'|'ball'|'cone'|'ring', Part[]> = {
      soft: [], disc: [], ball: [], cone: [], ring: [],
    };
    const add = (kind: keyof typeof pieces, tint: string, x: number, z: number,
      w: number, d: number, h: number, y: number, angle=0) =>
      pieces[kind].push({ ...part(x,z,w,d,h,y,angle), tint });
    const ivory='#fff0c5', gold='#ffc65c', red='#d74b47', spruce='#4f8871', sky='#81c8df';
    if (level.id === 'bedroom') {
      for (let i=0; i<11; i++) add('soft',i%2?'#dba773':'#ecc28d',map.w/2,(i+.5)*map.h/11,map.w,map.h/11-3,.025,.042);
      for (const rug of BEDROOM_RUGS) {
        const {x,y,w,h}=rug;
        add('soft',rug.edge,x+w/2,y+h/2,w,h,.03,.068);
        add('soft',rug.color,x+w/2,y+h/2,w-22,h-22,.026,.086);
        for (const iz of [y+24,y+h-24]) for(let ix=x+41;ix<x+w-30;ix+=39) {
          add('soft',rug.thread,ix,iz,21,5,.009,.105);
        }
      }
      for (const {x,y,kind} of map.props) {
        if (kind === 'bedroom_bed') {
          add('soft','#ae5e48',x,y,324,215,.28,.24);
          add('soft',ivory,x,y,316,208,.16,.42);
          add('soft',red,x+47,y,228,213,.125,.521);
          add('soft',ivory,x-96,y,79,158,.194,.57);
          add('ball','#784933',x-92,y,86,91,.257,.69);
          add('ball','#ffd4aa',x-80,y,72,76,.224,.74);
          add('soft','#ffde9a',x-45,y,22,209,.03,.589);
          add('soft','#9f4b3f',x-154,y,28,223,.68,.40);
        } else if (kind === 'bedroom_desk') {
          for(const dx of [-100,100]) for (const dz of [-60,60]) add('soft','#754439',x+dx,y+dz,22,22,.37,.25);
          add('soft','#e19e58',x,y,257,163,.15,.488);
          add('soft',ivory,x-44,y,88,73,.033,.588,-.17);
          add('soft',spruce,x+62,y-6,51,59,.09,.612);
        } else if (kind === 'bedroom_chair') {
          add('soft',spruce,x,y,91,84,.23,.198);
          add('soft',spruce,x,y+34,91,19,.415,.311);
        } else if (kind === 'bedroom_castle') {
          add('soft','#e3a975',x,y-76,198,27,.45,.31);
          for(const dx of [-102,102]) {
            add('soft','#df956c',x+dx,y,25,169,.33,.26);
            for(const dz of [-66,66]) {
              add('disc',ivory,x+dx,y+dz,58,58,.52,.337);
              add('cone',dx*dz>0?red:sky,x+dx,y+dz,76,76,.30,.74);
              add('ball',gold,x+dx,y+dz,15,15,.09,.901);
            }
          }
        } else if (kind === 'bedroom_xmas_tree') {
          for(const i of [0,1,2]) add('cone',i%2?'#4e9968':'#397f63',x,y,186-45*i,186-45*i,.59,.385+i*.236);
          add('ball',gold,x,y,39,39,.195,1.18);
        } else if (kind === 'bedroom_toybox') {
          add('soft',spruce,x,y,158,114,.304,.242);
          add('soft',gold,x,y,166,119,.095,.427);
          add('soft',red,x,y+60,31,9,.118,.301);
        } else if (kind === 'bedroom_open_gift' || kind === 'bedroom_gift') {
          const size=kind==='bedroom_open_gift'?139:82;
          add('soft',x%3?red:spruce,x,y,size,size,.26,.221);
          add('soft',gold,x,y,size*.19,size+2,.275,.225);
          add('soft',gold,x,y,size+2,size*.19,.275,.225);
          add('ball',ivory,x,y,26,26,.09,.39);
        } else if (kind === 'bedroom_cup' || kind === 'bedroom_snacks') {
          add('disc',ivory,x,y,98,98,.167,.171);
          add('disc','#915844',x,y,75,75,.021,.263);
        } else if (kind === 'bedroom_window') {
          add('soft',ivory,x,y,264,21,.795,.451);
          for (const dx of [-61,61]) add('soft',sky,x+dx,y+11,111,10,.64,.45);
        }
      }
      for(const z of map.extractions) {
        add('disc',spruce,z.x,z.y,119,118,.057,.085);
        add('ring',gold,z.x,z.y,114,76,.61,.392);
        add('ring',sky,z.x,z.y,89,60,.49,.377);
      }
    } else {
      for (const [i, f] of map.floors.entries()) {
        if (!f.roofed || f.w<100 || f.h<90) continue;
        const x=f.x+f.w/2,z=f.y+f.h/2;
        add('soft',i%3===0?'#7a9fa2':i%3===1?'#c56c50':'#dc9164',x,z,f.w+6,f.h+6,.135,.388);
        add('soft',ivory,x,z,f.w*.84,16,.069,.48);
      }
      for (const {x,y,kind} of map.props) if (kind === 'fountain') {
        add('disc',ivory,x,y,153,153,.218,.236);
        add('disc',sky,x,y,132,132,.042,.374);
        add('disc',ivory,x,y,36,36,.24,.475);
        add('ball',gold,x,y,48,48,.158,.639);
        if (x===1875) {
          add('soft',red,x-85,y-75,79,64,.28,.26);
          add('soft',gold,x-85,y-75,88,74,.072,.438);
          add('soft',ivory,x-85,y-40,43,9,.066,.316);
        }
      }
    }
    batch(pieces.soft, '#ffffff', new RoundedBoxGeometry(1,1,1,1,.14));
    batch(pieces.disc, '#ffffff', cylinder);
    batch(pieces.ball, '#ffffff', new THREE.SphereGeometry(.5,12,8));
    if (pieces.cone.length) batch(pieces.cone, '#ffffff', new THREE.ConeGeometry(.5,1,14));
    if (pieces.ring.length) batch(pieces.ring, '#ffffff', new THREE.TorusGeometry(.5,.055,6,24));
  }

  const landmarks = [
    ['pyramid_plush', 165, 165, .60, '#e2af68'], ['sphinx_plush', 150, 76, .44, '#c99369'],
    ['cactus_plush', 24, 23, .23, '#6c9a63'], ['palm_plush', 37, 37, .30, '#6e9961'],
    ['oasis_tent', 83, 65, .28, '#d18975'], ['plush_toy_bear', 74, 66, .56, '#d38d86'],
    ['plush_toy_fish', 96, 46, .32, '#a4c2bc'], ['cotton_candy', 38, 38, .22, '#e4b5c6'],
    ['candy_stand', 55, 43, .26, '#dca1ab'], ['plush_carousel', 121, 98, .52, '#d99db9'],
    ['park_snack_stall', 126, 72, .28, '#d7889e'], ['park_toy_stall', 126, 72, .28, '#7ba9ae'],
    ['harbor_freighter', 473, 130, .65, '#726e71'], ['harbor_beacon', 62, 62, .7, '#b97561'],
    ['harbor_gantry', 257, 105, .6, '#bd915d'], ['plant_stack', 65, 65, .62, '#ad7b65'],
    ['plant_console', 75, 39, .23, '#7d9d88'], ['pyramid_portal', 135, 27, .32, '#ddb77d'],
    ['park_icecream_cart', 113, 58, .29, '#a7c6b3'], ['park_welcome_sign', 164, 24, .34, '#deab78'],
    ['desert_market', 124, 68, .25, '#db9a77'], ['obelisk_plush', 24, 24, .40, '#e0b67b'],
  ] as const;
  for (const [kind, w, d, h, color] of landmarks) {
    const props = map.props.filter((prop) => prop.kind === kind);
    if (kind === 'pyramid_plush') {
      for (let tier=0; tier<4; tier++) {
        const fraction=1-tier*.22;
        batch(props.map((p) => part(p.x,p.y,w*p.scale*fraction,d*p.scale*fraction,h*p.scale/4,.08+(tier+.5)*h*p.scale/4,-p.rot)),color);
      }
    } else batch(props.map((p) => part(p.x,p.y,w*p.scale,d*p.scale,h*p.scale,.08+h*p.scale/2,-p.rot)),color,cylinder);
  }

  if (level.id === 'playland') {
    // Two static miniatures on their real map anchors. Geometry is unique
    // only in the selection preview and goes through its existing disposer.
    const pieces: Part[] = [], hulls: Part[] = [];
    for (const prop of map.props) {
      if (prop.kind!=='park_roller_coaster' && prop.kind!=='park_pirate_ship') continue;
      const cs=Math.cos(prop.rot), sn=Math.sin(prop.rot), scale=prop.scale;
      const pos=(x:number,y:number)=>[prop.x+(x*cs-y*sn)*scale, prop.y+(x*sn+y*cs)*scale] as const;
      const f=.072, u=unit*scale;
      const piece=(tint:string,x:number,y:number,z:number,w:number,d:number,h:number,roll=0)=>{
        const [wx,wy]=pos(x,y);
        pieces.push({...part(wx,wy,w*scale,d*scale,h*u,f+z*u,-prop.rot),tint,roll});
      };
      const beam=(tint:string,ax:number,ay:number,az:number,bx:number,by:number,bz:number,width:number)=>{
        const [wx,wy]=pos((ax+bx)*.5,(ay+by)*.5);
        const dx=bx-ax,dy=by-ay,dz=bz-az;
        pieces.push({...part(wx,wy,(Math.hypot(dx,dy,dz)+4)*scale,width*scale,width*u,f+(az+bz)*.5*u,
          -prop.rot-Math.atan2(dy,dx)),tint,roll:Math.atan2(dz,Math.hypot(dx,dy))});
      };
      if (prop.kind==='park_roller_coaster') {
        for (let i=0;i<COASTER_TRACK.length;i+=3) {
          const a=COASTER_TRACK[i], b=COASTER_TRACK[(i+3)%COASTER_TRACK.length];
          beam(a.y<0?'#b75c6b':'#d28e83',a.x,a.y,a.z,b.x,b.y,b.z,12);
        }
        for(let i=0;i<COASTER_TOWERS.length;i+=2) {
          const a=COASTER_TOWERS[i];
          piece('#a8876b',a.x,a.y,a.z*.5,12,16,a.z);
        }
      } else {
        for(const side of [-1,1]) {
          beam('#648da2',side*85,-20,4,0,-20,177,18);
          beam('#d4a86a',side*70,13,65,0,-20,177,9);
          piece('#e6bc76',side*82,-20,8,38,43,14);
        }
        piece('#dcb37d',0,12,69,202,43,12);
        const [x,z]=pos(0,10);
        hulls.push({...part(x,z,244*scale,51*scale,63*u,f+54*u,-prop.rot),tint:'#a95d6b'});
      }
    }
    batch(pieces,'#ffffff');
    if(hulls.length) {
      const outline=new THREE.Shape();
      outline.moveTo(-.50,.43); outline.quadraticCurveTo(-.36,.34,-.27,.43);
      outline.lineTo(.27,.43); outline.quadraticCurveTo(.36,.34,.50,.43);
      outline.quadraticCurveTo(.39,-.44,.22,-.48);
      outline.lineTo(-.22,-.48); outline.quadraticCurveTo(-.39,-.44,-.50,.43);
      outline.closePath();
      const hull=new THREE.ExtrudeGeometry(outline,{depth:1,curveSegments:5,bevelEnabled:false});
      hull.translate(0,0,-.5);
      batch(hulls,'#ffffff',hull);
    }
  }

  const ferris = map.props.filter(p => p.kind === 'plush_ferris');
  if (ferris.length) {
    const wheel = new THREE.TorusGeometry(.5, .035, 6, 24);
    batch(ferris.map(p => part(p.x,p.y,184*p.scale,42*p.scale,.055*p.scale,.10,-p.rot)), '#a67e9f');
    batch(ferris.map(p => part(p.x,p.y,176*p.scale,174*p.scale,.57*p.scale,.09+.34*p.scale,-p.rot)), '#e4b197', wheel);
    for (const dx of [-30, 30]) batch(ferris.map(p => part(p.x+dx*Math.cos(p.rot)*p.scale,p.y+dx*Math.sin(p.rot)*p.scale,
      10*p.scale,8*p.scale,.36*p.scale,.09+.18*p.scale,-p.rot)), '#d8bd91');
  }
  const dunes = map.props.filter(p => p.kind === 'sand_dune_plush');
  if (dunes.length) batch(dunes.map(p => part(p.x,p.y,184*p.scale,88*p.scale,.16*p.scale,.065,-p.rot)),
    '#dfaf72', new THREE.SphereGeometry(.5, 16, 10));

  const trains = map.props.filter(p => p.kind === 'toy_train_plush');
  for (const [i, color] of TOY_TRAIN_COLORS.entries()) batch(trains.map(p => {
    const offset = toyTrainCarX(i) * p.scale;
    return part(p.x+Math.cos(p.rot)*offset,p.y+Math.sin(p.rot)*offset,
      18*p.scale,15*p.scale,.062*p.scale,.08+.031*p.scale,-p.rot);
  }), color);

  // The miniature uses the same footprint and rail radius as the in-raid shelf.
  const trainShelves = map.props.filter((prop) => prop.kind === 'toy_train_shelf');
  batch(trainShelves.map(p => part(p.x,p.y,166*p.scale,166*p.scale,.15*p.scale,.08+.075*p.scale,-p.rot)), '#8f9ead');
  batch(trainShelves.map(p => part(p.x,p.y,131*p.scale,131*p.scale,.026*p.scale,.08+.163*p.scale)), '#cfaa72', cylinder);
  batch(trainShelves.map(p => part(p.x,p.y,106*p.scale,106*p.scale,.017*p.scale,.08+.182*p.scale)), '#899383', cylinder);
  for (const [i,color] of TOY_TRAIN_COLORS.entries()) {
    batch(trainShelves.map(p => {
      const angle = p.rot-i*.36;
      return part(p.x+Math.cos(angle)*60*p.scale,p.y+Math.sin(angle)*60*p.scale,
        18*p.scale,15*p.scale,.062*p.scale,.08+.216*p.scale,-angle-Math.PI/2);
    }), color);
  }

  // Markers share a small number of draw calls and remain legible above buildings.
  const circle = new THREE.CircleGeometry(1, 18);
  for (const kind of Object.keys(MAP_MARKER_COLORS) as MarkerKind[]) {
    const matching = points.filter((point) => point.kind === kind);
    if (!matching.length) continue;
    const size = MARKER_SIZE[kind];
    const color = MAP_MARKER_COLORS[kind];
    for (const halo of [true, false]) {
      const mesh = new THREE.InstancedMesh(circle, new THREE.MeshBasicMaterial({
        color, transparent: halo, opacity: halo ? kind === 'royal' ? .35 : .17 : 1,
        depthTest: false, depthWrite: false, toneMapped: false,
      }), matching.length);
      mesh.renderOrder = halo ? 3 : 4;
      matching.forEach((point, index) => {
        matrix.position.set(xOf(point.x), .5, zOf(point.y));
        matrix.rotation.set(-Math.PI / 2, 0, 0);
        matrix.scale.setScalar(size * (halo ? 2.2 : 1));
        matrix.updateMatrix();
        mesh.setMatrixAt(index, matrix.matrix);
      });
      markers.add(mesh);
    }
  }
  for (const geometry of [box, cylinder, circle]) {
    if (!group.getObjectsByProperty('geometry', geometry).length) geometry.dispose();
  }
  const bounds = new THREE.Box3().setFromObject(group);
  return {
    group, markers,
    halfX: Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)),
    halfZ: Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z)),
    halfY: (bounds.max.y - bounds.min.y) / 2,
    centerY: (bounds.min.y + bounds.max.y) / 2,
  };
}

interface Preview {
  scene: THREE.Scene;
  model: ReturnType<typeof buildModel> | null;
  refresh: () => void;
  resize: () => void;
}

interface MapPreview3DProps {
  map: GameMap; level: RaidMapDef; showMarkers: boolean; revealedBosses?: readonly string[]; visible?: boolean;
}

export default function MapPreview3D(props: MapPreview3DProps) {
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);
  function retry() {
    if (attempt >= 2 || timer.current !== null) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      setAttempt(attempt + 1);
    }, attempt ? 950 : 350);
  }
  return <MapPreview3DInner key={attempt} {...props} retry={retry} attempt={attempt} />;
}

function MapPreview3DInner({ retry, attempt, map, level, showMarkers, revealedBosses, visible = true }: MapPreview3DProps & {
  retry: () => void; attempt: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLCanvasElement>(null);
  const preview = useRef<Preview | null>(null);
  const shown = useRef(visible);
  const [ready, setReady] = useState(false);
  const points = useMemo(() => mapMarkers(map, level, revealedBosses), [map, level, revealedBosses]);

  useEffect(() => {
    const element = canvas.current, container = host.current;
    if (!element || !container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, antialias: !attempt, alpha: true, powerPreference: 'low-power' });
    } catch (err) {
      console.warn('Zone WebGL unavailable', err);
      retry();
      return;
    }
    renderer.setPixelRatio(attempt ? 1 : Math.min(window.devicePixelRatio, 1.35));
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#f0fff9', '#6f857f', 1.8));
    const key = new THREE.DirectionalLight('#f6dfb6', 1.7);
    key.position.set(-5, 9, 4);
    scene.add(key);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 50);
    const distance = 17;
    const groundDistance = distance * Math.cos(ELEVATION);
    const eyeHeight = distance * Math.sin(ELEVATION);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionReduced();
    let yaw = START_YAW, frame = 0, last: number | null = null, aspect = 1;
    let lost = false, presented = false;
    const setPresented = (value: boolean) => {
      if (value !== presented) { presented = value; setReady(value); }
    };
    const draw = () => {
      const model = state.model;
      if (!model || !shown.current || lost || document.hidden) return false;
      camera.position.set(groundDistance * Math.sin(yaw), model.centerY + eyeHeight, groundDistance * Math.cos(yaw));
      camera.lookAt(0, model.centerY, 0);
      try {
        renderer.render(scene, camera);
        const visible = !renderer.getContext().isContextLost();
        setPresented(visible);
        if (!visible) retry();
        return visible;
      } catch (err) {
        console.warn('Zone preview failed', err);
        setPresented(false);
        retry();
        return false;
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame); frame = 0; last = null;
    };
    let until=0,inView=true;
    const tick = (now: number) => {
      frame = 0;
      if(!inView||document.hidden||now>until)return;
      if(last!==null && now-last<48){frame=requestAnimationFrame(tick);return;}
      if (last !== null) yaw = (yaw + (now - last) / 1000 * ORBIT_SPEED) % (Math.PI * 2);
      last = now;
      settle();
      if (draw() && !reduced) frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      stop();
      until=performance.now()+5500;
      if(!inView||document.hidden)return;
      if (draw() && !reduced) frame = requestAnimationFrame(tick);
    };
    // 正交投影下地图在屏幕上的外接矩形随偏航角变化。按当前角度实时取景（而不是取整个
    // 旋转周期的并集），地图才会始终贴着卡片边缘，不会白留一大圈。
    const fitAt = (angle: number) => {
      const model = state.model;
      if (!model) return null;
      const sinY = Math.abs(Math.sin(angle)), cosY = Math.abs(Math.cos(angle));
      const sinE = Math.sin(ELEVATION), cosE = Math.cos(ELEVATION);
      const extentX = model.halfX * cosY + model.halfZ * sinY;
      const extentY = sinE * (model.halfX * sinY + model.halfZ * cosY) + cosE * model.halfY;
      return Math.max(extentY, extentX / aspect) * 1.03;
    };
    let zoom = 0;
    const applyFit = (fit: number) => {
      camera.left = -fit * aspect; camera.right = fit * aspect;
      camera.top = fit; camera.bottom = -fit;
      camera.updateProjectionMatrix();
    };
    const fitCamera = () => {
      // Selection, resize and reduced motion can render immediately without an
      // orbit tick. Frame the yaw that will actually be drawn on that frame.
      zoom = fitAt(yaw) ?? 1;
      applyFit(zoom);
    };
    const settle = () => {
      const target = fitAt(yaw);
      if (target === null) return;
      // A frustum that is too small crops the map on this frame; expand at
      // once. A wider frustum is safe, so only the contraction may ease.
      if (!Number.isFinite(zoom) || zoom < target) {
        zoom = target; applyFit(zoom); return;
      }
      if (zoom - target < .0005) return;
      zoom = Math.max(target, zoom + (target - zoom) * .16);
      applyFit(zoom);
    };
    const refresh = () => {
      fitCamera();
      if (!state.model) setPresented(false);
      resume();
    };
    const resizeCanvas = () => {
      const width = container.clientWidth, height = container.clientHeight;
      if (!width || !height) {
        stop();
        return;
      }
      aspect = width / height;
      renderer.setSize(width, height, false);
      refresh();
    };
    const state: Preview = { scene, model: null, refresh, resize: resizeCanvas };
    preview.current = state;
    const resize = new ResizeObserver(resizeCanvas);
    resize.observe(container);
    resizeCanvas();
    const contextLost = (event: Event) => { event.preventDefault(); lost = true; stop(); setPresented(false); retry(); };
    const contextRestored = () => { lost = false; resume(); };
    const updateMotion = () => {
      reduced = motionReduced();
      if (reduced) {
        yaw = START_YAW;
        refresh(); // Refit the reset yaw before the quiet one-frame draw.
      } else resume();
    };
    element.addEventListener('webglcontextlost', contextLost);
    element.addEventListener('webglcontextrestored', contextRestored);
    media.addEventListener('change', updateMotion);
    const view=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;resume();});
    view.observe(container);
    document.addEventListener('visibilitychange', resume);
    return () => {
      stop();
      resize.disconnect();
      element.removeEventListener('webglcontextlost', contextLost);
      element.removeEventListener('webglcontextrestored', contextRestored);
      media.removeEventListener('change', updateMotion);
      view.disconnect();
      document.removeEventListener('visibilitychange', resume);
      if (state.model) disposeModel(state.model.group);
      renderer.dispose();
      preview.current = null;
      // Retire only an unmounted preview context. StrictMode can run cleanup
      // and setup again on the same still-connected React canvas.
      queueMicrotask(() => {
        if (element.isConnected) return;
        const gl = renderer.getContext();
        if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
      });
    };
  }, []);

  useEffect(() => {
    const state = preview.current;
    if (!state) return;
    if (state.model) {
      state.scene.remove(state.model.group);
      disposeModel(state.model.group);
      state.model = null;
    }
    try {
      state.model = buildModel(map, level, points);
      state.scene.add(state.model.group);
    } catch {
      setReady(false);
    }
  }, [map, level, points]);

  useEffect(() => {
    const state = preview.current;
    if (!state) return;
    if (state.model) state.model.markers.visible = showMarkers;
    state.refresh();
  }, [map, level, points, showMarkers]);

  useEffect(() => {
    shown.current = visible;
    const frame = requestAnimationFrame(() => preview.current?.resize());
    return () => cancelAnimationFrame(frame);
  }, [visible, map]);

  useEffect(() => {
    const element = fallback.current;
    if (!element || ready) return;
    element.width = 480;
    element.height = Math.round(480 * map.h / map.w);
    drawMapThumbnail(element, map, false, undefined, level.id);
    const context = element.getContext('2d');
    if (!context || !showMarkers) return;
    for (const { x, y, kind } of points) {
      context.fillStyle = MAP_MARKER_COLORS[kind];
      context.beginPath();
      context.arc(x / map.w * element.width, y / map.h * element.height, MARKER_SIZE[kind] * 45, 0, Math.PI * 2);
      context.fill();
    }
  }, [level.id, map, points, ready, showMarkers]);

  return (
    <div ref={host} className="zone-map-preview" data-preview={ready ? '3d' : '2d'} data-markers={showMarkers}
      data-enemies={points.filter((p) => p.kind === 'enemy').length}
      data-bosses={points.filter((p) => p.kind === 'boss').length}
      data-royals={points.filter((p) => p.kind === 'royal').length} aria-hidden="true">
      <canvas ref={fallback} className="zone-map-fallback" hidden={ready} />
      <canvas ref={canvas} className="zone-map-webgl" hidden={!ready} />
    </div>
  );
}
