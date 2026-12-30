import { paintCoastalLandmarkGround, paintFoundryLandmarkApron, paintWinterLandmarkGround, paintTicketBoothApron } from './east-landmarks';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createR14Backdrop } from './art-r14-apron';
import { ART_PASS } from './art-pass';
import { paintStitchedFloorEdge } from './art-r15-floor-finish';
import { paintTownLake } from './art-r4-town';
import { paintBedroom, paintBedroomApron } from './bedroom-terrain';
import { paintRoadUnion } from './plush-road-union';
import { paintWetlands, paintWaterlilies } from './hatchery-wetlands';
import { paintTownRoom, paintTownSquare } from './duck-town-art';
import { paintPromenade, paintQueenCourt } from './queen-promenade';
import { paintPlushRoomFloor } from './plush-room-interiors';
import { MILL_RIVER_APRON_LENGTH, MILL_RIVER_APRON_LEFT, MILL_RIVER_APRON_WIDTH, MILL_RIVER_EDGE_COLOR, millApronWaterPath, paintMillWater } from './mill-branch';
import { getRaidDistrict } from './raid-districts';
import { paintEastRealm } from './east-realms';
import { paintMeadow } from './meadow-fields';
import { paintWinterGround } from './winter-ground';
import { paintRoyalWings, paintTrialRoom } from './palace-trail';
import { paintHauntFloor } from './playland-haunt';
import { paintSeascape } from './seascape';
import * as THREE from 'three';
import type { Game } from './game';
import { FIELD_INSET, ROYAL_PLAZA_BORDER_WIDTH, fieldRows } from './map';
import { drawParkRail, drawStorageFloorMarks } from './scenery';
import { PLUSH_BIOME, paintFeltGround, paintFeltWater } from './style-plush';

import { exposedShore, PEBBLE_COLORS, SHORE_SLOPE, shorePebbles, WATER_LEVEL, waterOutlines } from './water-shore';

const biome = PLUSH_BIOME;

function isOutpostWoolHelipad(game: Game, pad: Game['map']['pads'][number]) {
  return game.mapId === 'outpost' && !game.training && pad.type === 'helipad' &&
    pad.x === 2695 && pad.y === 1006 && pad.w === 160 && pad.h === 160;
}

// Whip-stitch detail in the existing slate disc. Keep an unpainted margin
// underneath the exact original H and perimeter ring, including their AA fringe.
function paintOutpostHelipadWeave(c: CanvasRenderingContext2D, cx: number, cy: number) {
  c.save();
  c.translate(cx,cy);
  const swatch=new Path2D();
  swatch.arc(0,0,61,0,Math.PI*2);
  swatch.rect(-31,-43,62,86);
  c.clip(swatch,'evenodd');
  c.lineWidth=1.25;
  for(const side of [-1,1]) {
    c.strokeStyle=side===1?'#96aab13a':'#23383e45';
    c.beginPath();
    for(let i=-108;i<=108;i+=7) {
      for(let j=-68;j<=68;j+=7) {
        const n=((i*13+j*23)%11+11)%11;
        const u=i+j*.62+(side===1?1:0);
        c.moveTo(u,j);
        c.lineTo(u+(side===1?2.5:1.7)+n*.12,j+3.7);
      }
    }
    c.stroke();
  }
  c.restore();
}

function clipWaterToMap(points: ReturnType<typeof waterOutlines>[number], width: number, height: number) {
  const edges = [
    {axis:'x',value:0,sign:1},{axis:'x',value:width,sign:-1},
    {axis:'y',value:0,sign:1},{axis:'y',value:height,sign:-1},
  ] as const;
  for (const {axis,value,sign} of edges) {
    const clipped: typeof points=[];
    for (const [i,a] of points.entries()) {
      const b=points[(i+1)%points.length];
      const da=(a[axis]-value)*sign, db=(b[axis]-value)*sign;
      if (da>=0) clipped.push(a);
      if (da*db<0) {
        const t=da/(da-db);
        clipped.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
      }
    }
    points=clipped;
  }
  return points;
}

function waterMesh(outline: ReturnType<typeof waterOutlines>[number], map: Game['map'], material: THREE.MeshBasicMaterial) {
  const points=clipWaterToMap(outline,map.w,map.h);
  const geometry=new THREE.BufferGeometry();
  const position=points.flatMap(({x,y})=>[x,0,y]);
  const uv=points.flatMap(({x,y})=>[x/map.w,1-y/map.h]);
  const indices: number[]=[];
  for (let i=1; i<points.length-1; i++) indices.push(0,i+1,i);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='water-surface';
  mesh.position.y=WATER_LEVEL;
  return mesh;
}

function addWater(terrain: THREE.Group, map: Game['map'], ground: CanvasRenderingContext2D | undefined,
  width: number, height: number, marsh: boolean, town = false, mill = false, cachedCanvas?: HTMLCanvasElement) {
  const outlines=waterOutlines(map.water);
  if (ground) {
    ground.save();
    // The last terrain brush can be a transparent radial glow. Cut with a solid mask.
    ground.globalAlpha=1;
    ground.fillStyle='#000';
    ground.beginPath();
    for (const points of outlines) {
      ground.moveTo(points[0].x,points[0].y);
      for (const point of points.slice(1)) ground.lineTo(point.x,point.y);
      ground.closePath();
    }
    ground.globalCompositeOperation='destination-out';
    ground.fill();
    ground.restore();
  }

  const canvas=cachedCanvas ?? document.createElement('canvas');
  if (!cachedCanvas) {
    canvas.width=width; canvas.height=height;
    const ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#649e97';
    ctx.fillRect(0,0,width,height); // Matching color in the filter gutter at the water's edge.
    ctx.scale(width/map.w,height/map.h);
    paintFeltWater(ctx,map.water,map.w,map.h);
    if (mill) paintMillWater(ctx);
    if (town) paintTownLake(ctx,map.water);
    if(marsh) paintWaterlilies(ctx);
  }
  const mapTexture=new THREE.CanvasTexture(canvas);
  mapTexture.colorSpace=THREE.SRGBColorSpace;
  const surface=new THREE.MeshBasicMaterial({map:mapTexture,toneMapped:false});
  if(mill){
    // Keep the rounder shoreline cheap: all mill water polygons share one
    // texture, depth and mesh, not one visible draw request per rounded pocket.
    const parts=outlines.map(polygon=>waterMesh(polygon,map,surface).geometry);
    const merged=mergeGeometries(parts);
    for(const p of parts)p.dispose();
    if(merged){
      const mesh=new THREE.Mesh(merged,surface);mesh.position.y=WATER_LEVEL;mesh.name='water-surface';
      terrain.add(mesh);
    }
  } else for (const polygon of outlines) terrain.add(waterMesh(polygon,map,surface));

  if (mill) {
    // Scenic continuation only. Same water height, width and cloth dye at y=0;
    // the normal map collision boundary still prevents off-map movement.
    const fringe=document.createElement('canvas');fringe.width=256;fringe.height=512;
    const brush=fringe.getContext('2d')!;
    brush.scale(fringe.width/MILL_RIVER_APRON_WIDTH,fringe.height/MILL_RIVER_APRON_LENGTH);
    brush.translate(-MILL_RIVER_APRON_LEFT,MILL_RIVER_APRON_LENGTH);
    brush.fillStyle=MILL_RIVER_EDGE_COLOR;
    // One continuous plane beneath the cloth's river-shaped aperture. Let it
    // bleed beneath the rim to avoid texture sampling seams at the cut edge.
    brush.fillRect(MILL_RIVER_APRON_LEFT,-MILL_RIVER_APRON_LENGTH,MILL_RIVER_APRON_WIDTH,MILL_RIVER_APRON_LENGTH);
    brush.save(); millApronWaterPath(brush,-5);brush.clip();
    const grad=brush.createLinearGradient(0,-MILL_RIVER_APRON_LENGTH,0,0);
    grad.addColorStop(0,'#487d8d');grad.addColorStop(.8,'#4f909c');grad.addColorStop(1,MILL_RIVER_EDGE_COLOR);
    brush.fillStyle=grad;brush.fillRect(MILL_RIVER_APRON_LEFT,-MILL_RIVER_APRON_LENGTH,MILL_RIVER_APRON_WIDTH,MILL_RIVER_APRON_LENGTH);
    brush.restore();
    const tex=new THREE.CanvasTexture(fringe);tex.colorSpace=THREE.SRGBColorSpace;
    const outside=new THREE.Mesh(new THREE.PlaneGeometry(MILL_RIVER_APRON_WIDTH,MILL_RIVER_APRON_LENGTH+2),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
    outside.position.set(MILL_RIVER_APRON_LEFT+MILL_RIVER_APRON_WIDTH/2,WATER_LEVEL,1-MILL_RIVER_APRON_LENGTH/2);
    outside.rotation.x=-Math.PI/2;outside.name='mill-river-offmap-water';terrain.add(outside);
  }

  const shore=exposedShore(outlines,map.w,map.h);
  if (!shore.length) return canvas;
  const positions: number[]=[], colors: number[]=[], triangles: number[]=[];
  const lip=new THREE.Color('#7e7967');
  const foot=new THREE.Color('#465e57');
  for (const {a,b,nx,ny} of shore) {
    const i=positions.length/3;
    positions.push(a.x,0,a.y,b.x,0,b.y,
      b.x+nx*SHORE_SLOPE,WATER_LEVEL,b.y+ny*SHORE_SLOPE,
      a.x+nx*SHORE_SLOPE,WATER_LEVEL,a.y+ny*SHORE_SLOPE);
    for (const color of [lip,lip,foot,foot]) colors.push(color.r,color.g,color.b);
    triangles.push(i,i+1,i+2,i,i+2,i+3);
  }
  const slope=new THREE.BufferGeometry();
  slope.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  slope.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  slope.setIndex(triangles);
  const wall=new THREE.Mesh(slope,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,toneMapped:false}));
  wall.name='water-inner-bank';
  terrain.add(wall);

  const pebbles=shorePebbles(shore);
  const stone=new THREE.IcosahedronGeometry(.5,1);
  const vertices=stone.attributes.position;
  const pile=new Float32Array(vertices.count*3);
  for (let i=0;i<vertices.count;i++) {
    const shade=.85+vertices.getY(i)*.25+Math.sin(vertices.getX(i)*31+vertices.getZ(i)*17)*.075;
    pile.set([shade,shade,shade],i*3);
  }
  stone.setAttribute('color',new THREE.BufferAttribute(pile,3));
  const gravel=new THREE.InstancedMesh(stone,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),pebbles.length);
  gravel.name='water-shore-pebbles';
  const transform=new THREE.Object3D();
  const palette=PEBBLE_COLORS.map(color=>new THREE.Color(color));
  for (const [i,p] of pebbles.entries()) {
    const slopeHeight=Math.max(0,Math.min(1,p.depth/SHORE_SLOPE))*WATER_LEVEL;
    transform.position.set(p.x,slopeHeight+p.size*.13,p.y);
    transform.rotation.y=p.angle;
    transform.scale.set(p.size,p.size*.61,p.size*.74);
    transform.updateMatrix();
    gravel.setMatrixAt(i,transform.matrix);
    gravel.setColorAt(i,palette[p.palette]);
  }
  terrain.add(gravel);
  return canvas;
}

export function disposeTerrain(terrain: THREE.Group) {
  const materials=new Set<THREE.MeshBasicMaterial>();
  const maps=new Set<THREE.Texture>();
  terrain.traverse(node=>{
    if (!(node instanceof THREE.Mesh)) return;
    if (node instanceof THREE.InstancedMesh) node.dispose();
    node.geometry.dispose();
    const material=node.material as THREE.MeshBasicMaterial;
    materials.add(material);
    if (material.map) maps.add(material.map);
  });
  for (const map of maps) map.dispose();
  for (const material of materials) material.dispose();
}

function paintLavaGround(c: CanvasRenderingContext2D, floor: Game['map']['floors'][number], noise: () => number) {
  const { x, y, w, h } = floor;
  const cx = x + w * .47, cy = y + h * .52;
  c.save();
  c.translate(cx, cy);
  c.scale(w * .58, h * .78);
  const soil = c.createRadialGradient(-.09, .05, .08, 0, 0, 1);
  soil.addColorStop(0, '#3c2727');
  soil.addColorStop(.68, '#433333');
  soil.addColorStop(1, 'rgba(47,36,38,0)');
  c.fillStyle = soil;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  // Broken slabs and branching veins baked below roads and structures.
  for (let i = 0; i < 310; i++) {
    const a = noise() * Math.PI * 2, radius = Math.sqrt(noise());
    const sx = cx + Math.cos(a) * radius * w * .46, sy = cy + Math.sin(a) * radius * h * .55;
    const size = 2 + noise() * 14;
    c.fillStyle = i % 7 === 0 ? 'rgba(133,74,58,.46)' : i % 3 ? 'rgba(38,28,33,.45)' : 'rgba(112,90,88,.42)';
    c.beginPath();
    c.moveTo(sx - size, sy);
    c.lineTo(sx - size * .24, sy - size * .43);
    c.lineTo(sx + size, sy - size * .13);
    c.lineTo(sx + size * .38, sy + size * .49);
    c.closePath(); c.fill();
  }
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let i = 0; i < 17; i++) {
    const sx = x + 35 + noise() * (w - 80), sy = y + 30 + noise() * (h - 50);
    const direction = (noise() - .5) * 2;
    const points = [[sx, sy]];
    for (let j = 1; j <= 5; j++) points.push([sx + j * (7 + noise() * 6), sy + j * direction * 9 + (noise() - .5) * 19]);
    c.beginPath(); c.moveTo(sx, sy);
    for (const [px, py] of points.slice(1)) c.lineTo(px, py);
    const [bx, by] = points[2];
    c.moveTo(bx, by);
    c.lineTo(bx + 10, by + (i % 2 ? 12 : -12));
    c.lineTo(bx + 15, by + (i % 2 ? 18 : -19));
    c.lineWidth = 5; c.strokeStyle = '#2e2227'; c.stroke();
    if (i % 3 !== 0) {
      c.lineWidth = 1.8; c.strokeStyle = i % 2 ? '#94452e' : '#ae5736'; c.stroke();
    }
  }
}

/** A sewn nest mat, open to the two walkways. Keep the queen's floor quiet for attack cues. */
function paintBroodNest(c: CanvasRenderingContext2D, p: {x: number; y: number; w: number; h: number}) {
  const rx = p.w / 2, ry = p.h / 2, tau = Math.PI * 2;
  c.save();
  c.translate(p.x + rx, p.y + ry);
  c.lineCap = 'round';
  const radius = (a: number) => 1 + .023 * Math.sin(7*a) + .016 * Math.sin(13*a + 1);
  function arc(start: number, end: number, scale: number) {
    const steps = Math.ceil((end-start) * 32);
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = start + (end-start)*i/steps, r = radius(a)*scale;
      c.lineTo(rx*r*Math.cos(a), ry*r*Math.sin(a));
    }
  }
  function thread(color: string, width: number) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  arc(0, tau, .98);
  c.closePath();
  const felt = c.createRadialGradient(0, -40, 20, 0, 0, rx);
  felt.addColorStop(0, '#96724c');
  felt.addColorStop(.68, '#78573e');
  felt.addColorStop(1, '#523e32');
  c.fillStyle = felt;
  c.fill();
  thread('#554235', 8);
  // A short stitched tongue meets each path at y=760 in hatchery authoring space.
  const lane = -62.5;
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    const fade = c.createLinearGradient(rx*.42, 0, rx, 0);
    fade.addColorStop(0, 'rgba(210,180,130,0)');
    fade.addColorStop(1, '#d2b482');
    c.fillStyle = fade;
    c.fillRect(rx*.42, lane-31, rx*.58+30, 62);
    c.setLineDash([6, 5]);
    for (const y of [lane-27, lane+27]) {
      c.beginPath(); c.moveTo(rx+30, y); c.lineTo(rx*.72, y);
      thread('#f1dfb6', 2);
    }
    c.restore();
  }
  // Broken straw braids and tucked felt leaves frame the sides, not the entrances.
  for (const [start, end] of [[-.056, Math.PI+.056], [Math.PI+.57, tau-.57]]) {
    arc(start, end, .9);
    thread('#453a30', 62);
    thread('#997043', 54);
    c.setLineDash([8, 8]);
    arc(start, end, .985);
    thread('#f4cf85', 3);
    c.setLineDash([]);
    const count = Math.floor((end-start)*8);
    for (let i = 0; i < count; i++) {
      const a = start + (end-start)*(i+.5)/count;
      const r = radius(a)*.89;
      c.save();
      c.translate(rx*r*Math.cos(a), ry*r*Math.sin(a));
      c.rotate(Math.atan2(ry*Math.cos(a), -rx*Math.sin(a)));
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(-20, side*16);
        c.quadraticCurveTo(0, side*16, 20, 0);
        thread('#66462f', 14);
        thread(side > 0 ? '#c68d4b' : '#deb267', 10);
      }
      if (i%4 === 1) {
        c.rotate(.6 * Math.cos(i*4));
        c.beginPath();
        c.moveTo(-32, 0);
        c.quadraticCurveTo(0, -35, 32, 0);
        c.quadraticCurveTo(0, 35, -32, 0);
        c.fillStyle = i%8 === 1 ? '#6e803e' : '#948748';
        c.fill(); thread('#51482e', 3);
        c.beginPath(); c.moveTo(-24, 0); c.lineTo(22, 0);
        thread('#dac37c', 3);
      }
      c.restore();
    }
  }
  c.restore();
}

/** Soft light and occlusion are painted once, in world coordinates. */
function parkWash(c: CanvasRenderingContext2D, x:number, y:number, w:number, h:number,
  rgb:string, alpha:number, rotation=0) {
  c.save(); c.translate(x,y); c.rotate(rotation); c.scale(w,h);
  const tint=c.createRadialGradient(0,0,.05,0,0,1);
  tint.addColorStop(0,'rgba('+rgb+','+alpha+')');
  tint.addColorStop(.46,'rgba('+rgb+','+(alpha*.64)+')');
  tint.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=tint; c.fillRect(-1,-1,2,2); c.restore();
}

function paintParkStage(c: CanvasRenderingContext2D, map: Game['map']) {
  // The west and east gates are separate stages. Never alter road or collision data.
  parkWash(c,433,450,404,255,'255,220,156',.42,.37);
  parkWash(c,615,592,253,74,'117,98,78',.25,.45);
  parkWash(c,3025,893,550,168,'255,222,152',.30,.10);
  parkWash(c,2680,581,208,104,'76,65,106',.48,.11);
  // Three short felt direction tabs, on existing routes and away from interaction markers.
  for(const [x,y,angle,tone] of [[1045,760,0,'#b68066'],[2700,711,-Math.PI/2,'#a36e7b'],[2980,1062,Math.PI/2,'#678d80']] as const) {
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(-17,-12);c.lineTo(5,-12);c.lineTo(20,0);c.lineTo(5,12);c.lineTo(-17,12);c.closePath();
    c.fillStyle=tone;c.fill();c.lineWidth=1.6;c.strokeStyle='#ffe3b4';c.setLineDash([3,3]);c.stroke();c.restore();
  }
  for(const p of map.props) {
    const tall=p.kind==='park_garden_tree';
    if(!tall && p.kind!=='park_welcome_sign' && p.kind!=='park_sky_tower') continue;
    const s=p.scale??1;
    const long=tall?87:p.kind==='park_sky_tower'?130:113;
    parkWash(c,p.x+long*.42*s,p.y+long*.36*s,long*s,(tall?30:27)*s,'56,75,66',.30,.57);
  }
  const haunt=map.floors.find(f=>f.name==='缝影鬼屋');
  const south=haunt?.doors?.find(d=>d.horizontal);
  if(south && haunt) {
    const x=south.x, y=south.y+(haunt.wallInset??0)*.45, w=Math.min(70,south.width*.70);
    // The indoor star carpet peeks outside. Both visible stitches end before the road joins.
    c.save(); c.translate(x,y);
    c.beginPath(); c.roundRect(-w/2+1,5,w,114,12);
    c.fillStyle='rgba(83,62,68,.36)'; c.fill();
    c.beginPath(); c.roundRect(-w/2,1,w,113,11);
    const nap=c.createLinearGradient(0,0,0,112);
    nap.addColorStop(0,'#7e557a'); nap.addColorStop(.55,'#b77979'); nap.addColorStop(1,'#c18b76');
    c.fillStyle=nap; c.fill();
    c.beginPath(); c.roundRect(-w/2+4,5,w-8,104,8);
    c.setLineDash([4,5]); c.strokeStyle='rgba(255,219,165,.83)'; c.lineWidth=1.7; c.stroke();
    c.setLineDash([]);
    for(let row=0;row<3;row++){
      const cy=25+row*31, r=8;
      c.beginPath();
      for(let i=0;i<10;i++){
        const a=Math.PI*(i/5-.5), d=i%2?r*.46:r;
        c.lineTo(Math.cos(a)*d,cy+Math.sin(a)*d);
      }
      c.closePath(); c.fillStyle='#e8ba8b'; c.fill();
      c.strokeStyle='rgba(102,61,81,.55)'; c.lineWidth=1; c.stroke();
    }
    c.restore();
    parkWash(c,x,y+85,115,67,'255,209,130',.42,.12);
  }
}

function paintHauntThreshold(c: CanvasRenderingContext2D, floor: Game['map']['floors'][number]) {
  c.save(); c.beginPath(); c.rect(floor.x,floor.y,floor.w,floor.h); c.clip();
  parkWash(c,floor.x+floor.w*.48,floor.y+floor.h*.42,floor.w*.57,floor.h*.70,'46,32,78',.31);
  for(const door of floor.doors??[]) {
    parkWash(c,door.x-(door.horizontal?0:22),door.y-(door.horizontal?20:0),
      door.horizontal?60:67,door.horizontal?65:54,'255,213,151',.33);
  }
  c.restore();
}

/** Outdoor-only light and dye baked beneath paths, buildings, and haunt floors. */
function paintParkDawn(c: CanvasRenderingContext2D, map: Game['map']) {
  const sky=c.createLinearGradient(map.w*.08,0,map.w*.91,map.h*.91);
  sky.addColorStop(0,'#c3c580');
  sky.addColorStop(.38,'#aebd73');
  sky.addColorStop(.72,'#94ad69');
  sky.addColorStop(1,'#789861');
  c.fillStyle=sky;
  c.fillRect(0,0,map.w,map.h);
  for(const [x,y,w,h] of [[245,660,365,161],[1000,555,471,212],[1620,990,440,162],[2145,405,383,228],[2990,1300,535,180]]) {
    c.save();c.translate(x,y);c.scale(w,h);
    const shade=c.createRadialGradient(0,0,.12,0,0,1);
    shade.addColorStop(0,'rgba(63,122,75,.20)'); shade.addColorStop(.65,'rgba(69,122,80,.10)'); shade.addColorStop(1,'rgba(69,122,80,0)');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }
  c.save();c.translate(map.w*.28,map.h*.04);c.scale(map.w*.54,map.h*.88);
  const sun=c.createRadialGradient(0,0,.05,0,0,1);
  sun.addColorStop(0,'rgba(255,218,138,.27)'); sun.addColorStop(.52,'rgba(247,213,130,.13)'); sun.addColorStop(1,'rgba(247,213,130,0)');
  c.fillStyle=sun;c.fillRect(-1,-1,2,2);c.restore();
}

function paintParkLampPools(c: CanvasRenderingContext2D, map: Game['map']) {
  for(const p of map.props){
    if(p.kind!=='park_welcome_sign'&&p.kind!=='park_snack_stall'&&p.kind!=='park_toy_stall'&&p.kind!=='park_bell'&&p.kind!=='park_icecream_cart')continue;
    c.save();c.translate(p.x+9,p.y+18);c.scale((p.scale??1)*82,(p.scale??1)*45);
    const lamp=c.createRadialGradient(0,0,.035,0,0,1);
    lamp.addColorStop(0,'rgba(255,213,119,.44)');
    lamp.addColorStop(.45,'rgba(255,198,106,.24)');
    lamp.addColorStop(1,'rgba(255,193,95,0)');
    c.fillStyle=lamp;c.fillRect(-1,-1,2,2);c.restore();
  }
}

// Only retain a single admitted raid's completed raster per live game. GPU
// textures/meshes remain owned and disposed by each terrain group, as before.
// Exact structural key (not a lossy hash) excludes only Grid's query stamp.
// Keep the last raid across the intervening demo; do not cache demo/training.
type BakedRaster = { key: string; ground: HTMLCanvasElement; water?: HTMLCanvasElement };
const lastRaidRaster = new WeakMap<Game, BakedRaster>();
const MAX_RASTER_BYTES = 32 * 1024 * 1024;
// Roll out only on the three maps covered by exact raster/mesh/WebGL comparisons.
const VERIFIED_RASTER_MAPS = new Set(['bedroom','spool','skerries']);

function rasterKey(game: Game): string | undefined {
  if (game.mode !== 'raid' || game.training || !VERIFIED_RASTER_MAPS.has(game.mapId)) return undefined;
  return JSON.stringify([game.mapId, game.map], (key, value) => key === 'stamp' ? undefined : value);
}

/** Bake stationary ground markings. The moving world stays geometric. */
function bakeGround(game: Game, canvas: HTMLCanvasElement) {
  const map = game.map;
  const density = Math.min(1.4, (map.gauntlet ? 3072 : 2048) / Math.max(map.w, map.h));
  canvas.width = Math.ceil(map.w * density);
  canvas.height = Math.ceil(map.h * density);
  const c = canvas.getContext('2d')!;
  c.scale(canvas.width / map.w, canvas.height / map.h);
  const winter = game.mapId === 'outpost';
  const dawnPark = game.mapId === 'playland' && !game.training;
  const [grass, baseRoad] = biome[game.mapId];
  const road = winter ? '#abcadb' : baseRoad;
  c.fillStyle = game.training ? '#93a074' : grass;
  if(dawnPark) paintParkDawn(c,map); else if(game.mapId==='bedroom') paintBedroom(c,map.w,map.h); else c.fillRect(0, 0, map.w, map.h);
  // 毛毡地面：整片短绒纤维，亮暗两遍叠出方向感。
  const desert = game.mapId === 'desert';
  if (winter) paintWinterGround(c, map, false);
  else paintFeltGround(c, map.w, map.h, Math.round(map.w * map.h / (game.mapId==='bedroom'?85:26)),
    desert ? 'rgba(255,230,179,.19)' : dawnPark ? 'rgba(238,228,161,.19)' : 'rgba(214,232,150,.16)',
    desert ? 'rgba(126,83,47,.15)' : dawnPark ? 'rgba(43,78,42,.14)' : 'rgba(38,66,30,.17)');
  if(game.mapId==='spool') paintMeadow(c,map.w);
  const district=game.training ? undefined : getRaidDistrict(game.mapId);
  if(game.mapId==='foundry' && !game.training) paintFoundryLandmarkApron(c);
  if(!game.training && (game.mapId==='harbor' || game.mapId==='desert')) paintCoastalLandmarkGround(c,game.mapId);
  if(map.gauntlet) paintRoyalWings(c);
  if(game.mapId==='hatchery') paintWetlands(c,map);
  if(!game.training) paintEastRealm(c,game.mapId,map);
  if(district){c.save();district.paint(c);c.restore();}
  // Repeatable grain independent of the simulation random stream.
  let seed = 951;
  const noise = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (const p of map.pads) {
    if (p.type === 'nest_ground' || (winter && ['base','platform','frozen_soil'].includes(p.type))) continue;
    if (p.type === 'royal_parterre') continue; // Already baked into the trial landscape.
    if (p.type === 'royal_plaza') {
      const x = p.x + p.w / 2, y = p.y + p.h / 2;
      c.beginPath(); c.ellipse(x, y, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
      c.fillStyle = '#b7ad94'; c.fill();
      c.lineWidth = ROYAL_PLAZA_BORDER_WIDTH; c.strokeStyle = '#716b58'; c.stroke();
      c.beginPath(); c.ellipse(x, y, p.w / 2 - 25, p.h / 2 - 25, 0, 0, Math.PI * 2);
      c.lineWidth = 5; c.strokeStyle = '#d6c6a3'; c.stroke();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(80,68,50,.16)'; c.lineWidth = 1.4; c.beginPath();
      for (let py = p.y; py < p.y + p.h; py += 54) { c.moveTo(p.x, py); c.lineTo(p.x + p.w, py); }
      for (let px = p.x; px < p.x + p.w; px += 54) { c.moveTo(px, p.y); c.lineTo(px, p.y + p.h); }
      c.stroke(); c.restore();
      c.beginPath(); c.arc(x, y, 131, 0, Math.PI * 2);
      c.fillStyle = '#8b7471'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#ccb38a'; c.stroke();
      continue;
    }
    if (p.type === 'royal_garden') {
      c.fillStyle = '#777260';
      c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = '#8d9970';
      c.fillRect(p.x + 7, p.y + 7, p.w - 14, p.h - 14);
      const center = p.x + p.w / 2;
      c.fillStyle = '#c9b992';
      c.fillRect(center - 52, p.y + 4, 104, p.h - 8);
      c.fillRect(p.x + 8, p.y + p.h - 80, p.w - 16, 25);
      for (const side of [-1, 1]) {
        const x = center + side * (p.w * .29);
        const y = p.y + p.h * .55;
        c.fillStyle = '#a59c80';
        c.beginPath(); c.ellipse(x, y, 90, 36, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#526b4e';
        c.beginPath(); c.ellipse(x, y, 84, 31, 0, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 31; i++) {
          const angle = i * Math.PI * 2 / 31;
          c.fillStyle = i % 2 ? '#cc905e' : '#c798b2';
          c.beginPath(); c.arc(x + Math.cos(angle) * 73, y + Math.sin(angle) * 24, 2.4, 0, Math.PI * 2); c.fill();
        }
      }
      continue;
    }
    if (p.type === 'field') {
      c.fillStyle = '#8c714d'; c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = '#a07b51'; c.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
      for (const y of fieldRows(p)) {
        c.fillStyle = '#886342'; c.fillRect(p.x + FIELD_INSET - 3, y - 7, p.w - 2 * FIELD_INSET + 6, 15);
        c.fillStyle = '#b2895a'; c.fillRect(p.x + FIELD_INSET, y + 7, p.w - 2 * FIELD_INSET, 2);
      }
      continue;
    }
    if (p.type === 'frozen_soil') {
      c.beginPath();
      c.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
      c.fillStyle = '#c2d3d5'; c.fill();
      continue;
    }
    if (p.type === 'fuel_yard') {
      c.fillStyle = '#877957'; c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = '#a2946b'; c.fillRect(p.x + 5, p.y + 5, p.w - 10, p.h - 10);
      c.strokeStyle = '#66593d'; c.lineWidth = 2; c.setLineDash([8, 7]);
      c.strokeRect(p.x + 12, p.y + 12, p.w - 24, p.h - 24); c.setLineDash([]);
      continue;
    }
    if (p.type === 'parking') {
      // 沥青地面 + 白色车位线（上下两排车位，中间留通道）
      c.fillStyle = '#7d7b72'; c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = '#8f8d83'; c.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
      c.strokeStyle = '#f1ead6'; c.lineWidth = 3; c.beginPath();
      for (let sx = p.x + 12; sx <= p.x + p.w - 8; sx += (p.w - 24) / Math.round((p.w - 24) / 70)) {
        c.moveTo(sx, p.y + 10); c.lineTo(sx, p.y + p.h * .44);
        c.moveTo(sx, p.y + p.h * .56); c.lineTo(sx, p.y + p.h - 10);
      }
      c.stroke();
      c.strokeStyle = '#e8c34e'; c.lineWidth = 3; c.setLineDash([16, 12]);
      c.beginPath(); c.moveTo(p.x + 10, p.y + p.h / 2); c.lineTo(p.x + p.w - 10, p.y + p.h / 2); c.stroke();
      c.setLineDash([]);
      continue;
    }
    if (p.type === 'plaza') {
      // 石板广场 + 中央喷泉圆环
      c.fillStyle = '#a8997c'; c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = '#c4b596'; c.fillRect(p.x + 5, p.y + 5, p.w - 10, p.h - 10);
      c.strokeStyle = 'rgba(96,82,60,.3)'; c.lineWidth = 1.6; c.beginPath();
      for (let gy = p.y + 5; gy <= p.y + p.h - 5; gy += 34) { c.moveTo(p.x + 5, gy); c.lineTo(p.x + p.w - 5, gy); }
      for (let gx = p.x + 5; gx <= p.x + p.w - 5; gx += 34) { c.moveTo(gx, p.y + 5); c.lineTo(gx, p.y + p.h - 5); }
      c.stroke();
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      c.beginPath(); c.arc(cx, cy, 74, 0, Math.PI * 2);
      c.fillStyle = '#a39376'; c.fill();
      c.lineWidth = 5; c.strokeStyle = '#e6dabb'; c.stroke();
      continue;
    }
    // Helipads paint their own circular apron below; never paste a grey square behind them.
    if (p.type === 'helipad') continue;
    c.fillStyle = p.type === 'dock' ? '#a18a67' : '#9f9c8b';
    c.fillRect(p.x,p.y,p.w,p.h);
  }
  // Airbase: charred lava ground SW, packed snow SE, then the runway on top.
  if (game.mapId === 'airbase') {
    for (const f of map.floors) {
      if (f.name === '熔岩焦土') {
        paintLavaGround(c, f, noise);
      } else if (f.name === '冰霜雪原') {
        paintWinterGround(c, map, true);
      }
    }
    for (let i = 0; i < 220; i++) {
      const x = noise() * map.w, y = noise() * map.h;
      if (y < map.h * 0.6) continue;
      const lava = x < map.w / 2;
      c.fillStyle = lava
        ? (noise() > 0.6 ? 'rgba(226,110,61,.5)' : 'rgba(26,16,12,.4)')
        : (noise() > 0.6 ? 'rgba(250,253,255,.6)' : 'rgba(150,178,190,.35)');
      c.fillRect(x, y, 3 + noise() * 12, 1.5 + noise() * 4);
    }
  }
  if(!game.training && (game.mapId==='airbase' || game.mapId==='outpost')) paintWinterLandmarkGround(c,game.mapId);
  const paintFloor = (f: Game['map']['floors'][number]) => {
    const wood = f.type === 'wood';
    const themeColors = {
      air: ['#6b6760', '#d3a259'],
      radar: ['#72838a', '#9bc4ce'],
      frost: ['#a0b5ba', '#d2e2e6'],
      guard: ['#727c6d', '#aca77a'],
      royal: ['#b59f83', '#72585e'],
    } as const;
    const theme = f.theme ? themeColors[f.theme] : undefined;
    const outdoorPark = dawnPark && !f.roofed;
    c.fillStyle = theme?.[0] ?? (outdoorPark ? (f.type === 'tile' ? '#d7c798' : '#abae83') : wood ? '#b69b71' : f.type === 'tile' ? '#ccd0bc' : '#a7aca0');
    c.fillRect(f.x,f.y,f.w,f.h);
    if (theme) {
      const center = f.x + f.w / 2;
      const sideDye = f.theme === 'royal' ? 36 : 28;
      c.fillStyle = theme[1];
      c.fillRect(f.x + sideDye, f.y + 24, 9, f.h - 48);
      c.fillRect(f.x + f.w - sideDye - 9, f.y + 24, 9, f.h - 48);
      if (f.theme === 'royal') {
        c.fillRect(center - 54, f.y + 14, 108, f.h - 28);
        c.fillStyle = '#c69564';
        c.fillRect(center - 49, f.y + 18, 3, f.h - 36);
        c.fillRect(center + 46, f.y + 18, 3, f.h - 36);
      } else if (f.theme === 'air' || f.theme === 'guard') {
        for (const side of [-1, 1]) for (let y = f.y + 44; y < f.y + f.h - 30; y += 34) {
          c.save(); c.translate(center + side * 240, y); c.rotate(side * -.40);
          c.fillRect(-12, -3, 24, 6); c.restore();
        }
      } else {
        c.globalAlpha = .36;
        for (const side of [-1, 1]) c.fillRect(center + side * 293 - 28, f.y + 34, 56, f.h - 68);
        c.globalAlpha = 1;
      }
    }
    c.strokeStyle = outdoorPark ? 'rgba(101,85,52,.21)' : 'rgba(50,54,45,.21)'; c.lineWidth = 1.3; c.beginPath();
    for (let y = f.y; y <= f.y + f.h; y += wood ? 15 : 52) { c.moveTo(f.x,y); c.lineTo(f.x+f.w,y); }
    for (let x = f.x; x <= f.x + f.w; x += wood ? 94 : 52) { c.moveTo(x,f.y); c.lineTo(x,f.y+f.h); }
    c.stroke();
    if (ART_PASS >= 15 && !game.training) paintStitchedFloorEdge(c,game.mapId,f);
    if (game.training) {
      c.save(); c.strokeStyle = '#edc869'; c.lineWidth = 3; c.setLineDash([15,9]); c.strokeRect(f.x+8,f.y+8,f.w-16,f.h-16); c.restore();
      c.fillStyle = 'rgba(52,58,45,.6)'; c.font = 'bold 15px sans-serif';
      c.fillText(f.name,f.x+20,f.y+32);
    }
  };
  // Outdoor squares are the base layer so street exits remain visible on the paving.
  for (const f of map.floors) {
    if (winter || f.roofed || (game.mapId === 'airbase' && (f.name === '熔岩焦土' || f.name === '冰霜雪原'))) continue;
    paintFloor(f);
  }
  if(dawnPark) paintTicketBoothApron(c);
  if (game.mapId !== 'hatchery') paintRoadUnion(c, map, road, winter, game.mapId === 'playland' || game.mapId === 'spool',false,game.training?undefined:game.mapId);
  if(dawnPark) { paintParkStage(c,map); paintParkLampPools(c,map); }
  if(game.mapId==='bedroom') {
    for(const p of map.props) {
      if(p.kind==='bedroom_santa_hat' || p.kind==='bedroom_candy_cane' || p.kind==='bedroom_christmas_pants'){
        // Three close, soft cloth contacts on the runner. No generic dark
        // circle the size of furniture and no separate light or ground mesh.
        const u=Math.cos(p.rot),v=Math.sin(p.rot);
        const cloth=(x:number,y:number,w:number,h:number,a:number)=>
          parkWash(c,p.x+(x*u-y*v)*p.scale+4,p.y+(x*v+y*u)*p.scale+5,
            w*p.scale,h*p.scale,'37,38,55',a,p.rot);
        if(p.kind==='bedroom_santa_hat'){
          cloth(-9,14,44,24,.53); cloth(34,-7,30,19,.37);
        } else if(p.kind==='bedroom_candy_cane'){
          cloth(-11,10,12,42,.43);cloth(12,-24,31,16,.45);
        } else {
          cloth(0,-36,47,40,.46);cloth(-23,26,19,51,.42);cloth(18,26,18,51,.42);
        }
        continue;
      }
      if(p.kind==='bedroom_crumbs' || p.kind==='bedroom_sweater' || p.kind==='bedroom_stocking') continue;
      const size=p.kind==='bedroom_bed'?166:p.kind==='bedroom_castle'?131:p.kind==='bedroom_desk'?124:p.kind==='bedroom_toybox'||p.kind==='bedroom_open_gift'?79:46;
      parkWash(c,p.x+13,p.y+16,size*p.scale,size*.72*p.scale,'64,46,60',.29,.10);
    }
  }
  // Existing north Slag Yard doorway meets the nearer rail at x=1290.
  // Its small inset work tread goes below original sleepers and rail heads.
  // This is a material patch only: no road, sign, collider or route flag.
  if (game.mapId === 'foundry' && map.tracks.includes(1450) &&
      map.floors.some(f => f.doors?.some(d => d.x === 1290 && d.y === 1489 && d.width === 104))) {
    c.fillStyle = '#655c53';
    c.beginPath(); c.roundRect(1261,1430,58,48,5); c.fill();
    c.fillStyle = '#9a8973';
    c.beginPath(); c.roundRect(1264,1431,52,45,3); c.fill();
    for (let slot=0;slot<5;slot++) {
      const px=1266+slot*10;
      c.fillStyle = slot===1 || slot===3 ? '#a49781' : '#8e816d';
      c.fillRect(px,1434,8,39);
      c.fillStyle = '#645d54'; c.fillRect(px+7,1436,1,35);
    }
    c.fillStyle = '#c2ae93';
    for (const px of [1265,1313]) for (const py of [1434,1440,1465,1471])
      c.fillRect(px,py,2,2);
  }
  for (const track of map.tracks) {
    c.fillStyle = '#645b48'; for(let x=0;x<map.w;x+=22)c.fillRect(x,track-16,9,32);
    c.fillStyle = '#b7b9ae'; c.fillRect(0,track-12,map.w,3); c.fillRect(0,track+9,map.w,3);
  }
  for (const prop of map.props) {
    if (prop.railLoop) drawParkRail(c, prop);
  }
  // Runway & helipad markings.
  for (const p of map.pads) {
    if (p.type === 'runway' && (game.mapId === 'airbase' || game.mapId === 'vehicleRange' || game.mapId === 'outpost')) {
      if (game.mapId === 'outpost') {
        c.fillStyle = '#536066'; c.fillRect(p.x, p.y, p.w, p.h);
        c.fillStyle = '#f3f1e7';
        for (let y = p.y + 90; y < p.y + p.h - 90; y += 90) c.fillRect(p.x + p.w / 2 - 3, y, 6, 46);
        for (const edge of [p.x + 7, p.x + p.w - 10]) c.fillRect(edge, p.y + 8, 3, p.h - 16);
        for (const y of [p.y + 23, p.y + p.h - 54]) {
          for (let x = p.x + 24; x < p.x + p.w - 23; x += 18) c.fillRect(x, y, 8, 32);
        }
        continue;
      }
      c.fillStyle = '#43464a'; c.fillRect(p.x, p.y, p.w, p.h);
      c.fillStyle = 'rgba(240,240,235,.85)';
      for (let x = p.x + 26; x < p.x + p.w - 26; x += 90) c.fillRect(x, p.y + p.h / 2 - 3, 46, 6);
      c.fillRect(p.x + 8, p.y + 6, p.w - 16, 3); c.fillRect(p.x + 8, p.y + p.h - 9, p.w - 16, 3);
    } else if (p.type === 'helipad') {
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      const rad = Math.min(p.w, p.h) / 2 - 4;
      c.fillStyle = '#4a4d51'; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill();
      if (isOutpostWoolHelipad(game, p)) paintOutpostHelipadWeave(c, cx, cy);
      c.strokeStyle = 'rgba(240,240,235,.88)'; c.lineWidth = 4;
      c.beginPath(); c.arc(cx, cy, rad - 10, 0, Math.PI * 2); c.stroke();
      // Crisp, well-proportioned H centered inside the circular pad (tall enough to read cleanly under oblique camera).
      const halfWidth = rad * .28, halfHeight = rad * .44, stroke = rad * .125;
      c.fillStyle = 'rgba(245,244,238,.94)';
      c.fillRect(cx - halfWidth, cy - halfHeight, stroke, halfHeight * 2);
      c.fillRect(cx + halfWidth - stroke, cy - halfHeight, stroke, halfHeight * 2);
      c.fillRect(cx - halfWidth, cy - stroke / 2, halfWidth * 2, stroke);
    }
  }
  if (game.mapId === 'hatchery') paintPromenade(c, map);
  if (game.mapId === 'island' && !game.training) paintTownSquare(c,map);
  for (const f of map.floors) if (f.roofed) {
    paintFloor(f);
    if (f.name === '鸭后别墅') paintQueenCourt(c, f);
    paintPlushRoomFloor(c,f,game.mapId);
    if(map.gauntlet) paintTrialRoom(c,f);
    drawStorageFloorMarks(c, f);
    if (game.mapId === 'island' && !game.training) paintTownRoom(c,f);
    if (f.name === '缝影鬼屋') { paintHauntFloor(c, f); if(dawnPark) paintHauntThreshold(c,f); }
  }
  for (const p of map.pads) {
    if (p.type !== 'nest_ground') continue;
    paintBroodNest(c, p);
    const rx = p.w / 2, ry = p.h / 2;
    c.save();
    c.translate(p.x + rx, p.y + ry);
    c.scale(rx, ry);
    for (let i = 0; i < 410; i++) {
      const angle = noise() * Math.PI * 2;
      const distance = Math.sqrt(noise()) * .96;
      const x = Math.cos(angle) * distance, y = Math.sin(angle) * distance;
      c.fillStyle = noise() < .58 ? '#9b8154' : '#5d623c';
      c.globalAlpha = (1 - distance) * .48;
      c.beginPath();
      c.ellipse(x, y, .008 + noise() * .033, .004 + noise() * .012, angle + .8, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  // Project roofs and static scenery away from the same warm key as the
  // trees. The silhouette grows softer with height. Clip away ALL interiors,
  // so revealing a roof never leaves a wedge of daylight shadow in a room.
  if (game.mapId !== 'bedroom') {
    const roofs = map.floors.filter(f => f.roofed || f.pyramid);
    c.save();
    c.beginPath(); c.rect(0, 0, map.w, map.h);
    for (const f of roofs) c.rect(f.x, f.y, f.w, f.h);
    c.clip('evenodd');
    c.fillStyle = '#342843';
    for (const f of roofs) {
      const rim = f.wallInset ?? 0;
      const l = f.x - rim, r = f.x + f.w + rim;
      const n = f.y - rim, b = f.y + f.h + rim;
      const flat = f.roofStyle === 'flat' || f.roofStyle === 'sawtooth';
      const eave = Math.min(100, Math.max(44, Math.min(f.w, f.h) * .29));
      const ridge = flat ? 0 : Math.min(eave * .94, f.w * .27);
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        const k = .73 + .56 * t, dx = k * eave * .79, dy = k * eave * .40;
        c.globalAlpha = .063 - t * .032;
        c.beginPath(); c.moveTo(r, b);
        c.lineTo(r + dx, b - dy); c.lineTo(r + dx, n - dy);
        c.lineTo((r+l)/2 + dx + ridge*k*.79, n - dy - ridge*k*.40);
        c.lineTo(l + dx, n - dy); c.lineTo(l, n); c.lineTo(r, n);
        c.closePath(); c.fill();
      }
    }
    // Grounded props only: never bake a shadow for a moving/destroyable unit.
    for (const s of map.solids) {
      if (s.dead || s.hp > 0 || !['asset','rack','cargo','container','rock','sandbag'].includes(s.kind)) continue;
      const w = s.t ? s.r*2 : s.w, h = s.t ? s.r*2 : s.h;
      if (w > 210 || h > 210 || w < 6 || h < 6) continue;
      const x = s.x - (s.t ? s.r : 0), y = s.y - (s.t ? s.r : 0);
      if (roofs.some(f => x+w/2 >= f.x && x+w/2 <= f.x+f.w && y+h/2 >= f.y && y+h/2 <= f.y+f.h)) continue;
      const rise = Math.min(45, Math.max(14, Math.sqrt(w*h)*.66));
      for (let i = 0; i < 6; i++) {
        const t = i / 5, pad = 1 + 5*t, dx = rise*.79*t;
        c.globalAlpha = .112 - .061*t;
        c.beginPath();
        c.roundRect(x + dx - pad, y - dx*.50 - pad, w+2*pad, h+2*pad,
          (s.t ? .48 : .18)*Math.min(w,h) + pad);
        c.fill();
      }
    }
    c.restore();
  }
  // Only a short skirt at the actual base of each wall. Respect openings;
  // don't flatten the grass or doorsteps with a single dark roof rectangle.
  if (game.mapId !== 'bedroom') {
    c.save();
    c.fillStyle = '#49342f';
    for (const s of map.solids) {
      if (s.dead || s.t || (s.kind !== 'wall' && s.kind !== 'castle_wall')) continue;
      for (let i = 1; i <= 6; i++) {
        const r = i * 1.35;
        c.globalAlpha = .095 - i * .008;
        c.beginPath();
        c.roundRect(s.x - r * .68, s.y - r * 1.6, s.w + r * 2.6, s.h + r * 2.55, r);
        c.fill();
      }
    }
    c.restore();
  }
  // Bake the morning light, contact patches and long soft shadows into the terrain once.
  c.save();
  const light=c.createLinearGradient(0,0,map.w,map.h);
  light.addColorStop(0,winter?'rgba(255,236,208,.06)':'rgba(255,221,141,.15)');
  light.addColorStop(.53,'rgba(255,232,189,.028)');
  light.addColorStop(1,'rgba(69,78,136,.12)');
  c.fillStyle=light;
  c.fillRect(0,0,map.w,map.h);
  for(const tree of map.trees){
    c.save();
    // Tight occlusion at the trunk, then a lifted, feathered crown silhouette.
    const foot=c.createRadialGradient(tree.x,tree.y,0,tree.x,tree.y,tree.r*.97);
    foot.addColorStop(0,'rgba(46,36,39,.60)');
    foot.addColorStop(.44,'rgba(46,36,39,.36)');
    foot.addColorStop(1,'rgba(46,36,39,0)');
    c.fillStyle=foot;
    c.fillRect(tree.x-tree.r,tree.y-tree.r,tree.r*2,tree.r*2);
    c.translate(tree.x+tree.r*1.13,tree.y-tree.r*.57);
    c.rotate(-.46);
    c.scale(tree.r*2.42,tree.r*1.19);
    const shadow=c.createRadialGradient(0,0,.09,0,0,1);
    shadow.addColorStop(0,'rgba(51,43,59,.4)');
    shadow.addColorStop(.68,'rgba(58,49,63,.26)');
    shadow.addColorStop(1,'rgba(64,46,48,0)');
    c.fillStyle=shadow;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  c.restore();
  if(game.mapId==='skerries'){
    const light=c.createLinearGradient(0,0,map.w,0);
    light.addColorStop(0,'rgba(118,78,156,.15)');
    light.addColorStop(1,'rgba(255,176,76,.23)');
    c.fillStyle=light;c.fillRect(0,0,map.w,map.h);
    // Warm pools around the lanterns are baked into the cloth.
    for(const p of map.props)if(p.kind==='harbor_beacon'){
      const glow=c.createRadialGradient(p.x,p.y,15,p.x,p.y,191);
      glow.addColorStop(0,'rgba(255,229,150,.75)');glow.addColorStop(1,'rgba(255,204,126,0)');
      c.fillStyle=glow;c.fillRect(p.x-194,p.y-194,388,388);
    }
  }
  if(map.seascape){
    paintSeascape(c,map);
    paintFeltGround(c,map.w,map.h,94000,'rgba(255,253,212,.23)','rgba(22,47,62,.17)');
  }
}

export function createTerrain(game: Game) {
  const map = game.map;
  const key = rasterKey(game);
  // Preserve the latest admitted raid while the demo/training is onscreen, but
  // release it when the player chooses a different (uncached) real raid.
  if (key === undefined && game.mode === 'raid' && !game.training) lastRaidRaster.delete(game);
  const previous = key === undefined ? undefined : lastRaidRaster.get(game);
  const cached = previous?.key === key ? previous : undefined;
  const canvas = cached?.ground ?? document.createElement('canvas');
  if (!cached) bakeGround(game, canvas);
  const terrain=new THREE.Group();
  // On a cache hit the completed ground already contains the exact water mask.
  // New water geometry and materials still belong to the new terrain.
  const waterCanvas = !map.seascape && map.water.length
    ? addWater(terrain,map,cached ? undefined : canvas.getContext('2d')!,canvas.width,canvas.height,game.mapId==='hatchery',game.mapId==='island' && !game.training,game.mapId==='spool' && !game.training && map.w===2848,cached?.water)
    : undefined;
  if (key !== undefined && !cached) {
    const bytes = 4 * (canvas.width * canvas.height + (waterCanvas ? waterCanvas.width * waterCanvas.height : 0));
    // A large map is rendered normally rather than retained indefinitely.
    if (bytes <= MAX_RASTER_BYTES) lastRaidRaster.set(game, {key, ground:canvas, water:waterCanvas});
    else lastRaidRaster.delete(game);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(map.w,map.h),new THREE.MeshBasicMaterial({
    map:texture,alphaTest:!map.seascape && map.water.length ? .5 : 0,toneMapped:false,
  }));
  mesh.name='terrain-ground';
  mesh.rotation.x = -Math.PI/2; mesh.position.set(map.w/2,0,map.h/2);
  if(game.mapId==='bedroom') {
    const apron=document.createElement('canvas'); apron.width=512; apron.height=368;
    paintBedroomApron(apron.getContext('2d')!,apron.width,apron.height);
    const cloth=new THREE.CanvasTexture(apron); cloth.colorSpace=THREE.SRGBColorSpace;
    const underlay=new THREE.Mesh(new THREE.PlaneGeometry(map.w+1510,map.h+1280),
      new THREE.MeshBasicMaterial({map:cloth,toneMapped:false}));
    underlay.rotation.x=-Math.PI/2; underlay.position.set(map.w/2,-2,map.h/2);
    terrain.add(underlay);
  }
  const r14Backdrop = ART_PASS >= 14 ? createR14Backdrop(game) : undefined;
  if (r14Backdrop) terrain.add(r14Backdrop);
  terrain.add(mesh);
  return terrain;
}
