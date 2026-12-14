import { paintWetlands, paintWaterlilies } from './hatchery-wetlands';
import { paintPromenade, paintQueenCourt } from './queen-promenade';
import { paintPlushRoomFloor } from './plush-room-interiors';
import { paintMeadow } from './meadow-fields';
import { paintWinterGround } from './winter-ground';
import { paintRoyalWings, paintTrialRoom } from './palace-trail';
import { paintHauntFloor } from './playland-haunt';
import { paintSeascape } from './seascape';
import * as THREE from 'three';
import type { Game } from './game';
import { FIELD_INSET, ROAD_EDGE_WIDTH, ROYAL_PLAZA_BORDER_WIDTH, fieldRows } from './map';
import { drawParkRail, drawStorageFloorMarks } from './scenery';
import { PLUSH_BIOME, paintFeltGround, paintFeltWater, paintStitchPath } from './style-plush';

import { exposedShore, PEBBLE_COLORS, SHORE_SLOPE, shorePebbles, WATER_LEVEL, waterOutlines } from './water-shore';

const biome = PLUSH_BIOME;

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

function addWater(terrain: THREE.Group, map: Game['map'], ground: CanvasRenderingContext2D,
  width: number, height: number, marsh: boolean) {
  const outlines=waterOutlines(map.water);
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

  const canvas=document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#649e97';
  ctx.fillRect(0,0,width,height); // Matching color in the filter gutter at the water's edge.
  ctx.scale(width/map.w,height/map.h);
  paintFeltWater(ctx,map.water,map.w,map.h);
  if(marsh) paintWaterlilies(ctx);
  const mapTexture=new THREE.CanvasTexture(canvas);
  mapTexture.colorSpace=THREE.SRGBColorSpace;
  const surface=new THREE.MeshBasicMaterial({map:mapTexture,toneMapped:false});
  for (const polygon of outlines) terrain.add(waterMesh(polygon,map,surface));

  const shore=exposedShore(outlines,map.w,map.h);
  if (!shore.length) return;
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

/** Bake stationary ground markings once per map. The moving world stays geometric. */
export function createTerrain(game: Game) {
  const map = game.map;
  const canvas = document.createElement('canvas');
  const density = Math.min(1.4, (map.gauntlet ? 3072 : 2048) / Math.max(map.w, map.h));
  canvas.width = Math.ceil(map.w * density);
  canvas.height = Math.ceil(map.h * density);
  const c = canvas.getContext('2d')!;
  c.scale(canvas.width / map.w, canvas.height / map.h);
  const winter = game.mapId === 'outpost';
  const [grass, baseRoad] = biome[game.mapId];
  const road = winter ? '#abcadb' : baseRoad;
  c.fillStyle = game.training ? '#93a074' : grass;
  c.fillRect(0, 0, map.w, map.h);
  // 毛毡地面：整片短绒纤维，亮暗两遍叠出方向感。
  const desert = game.mapId === 'desert';
  if (winter) paintWinterGround(c, map, false);
  else paintFeltGround(c, map.w, map.h, Math.round(map.w * map.h / 26),
    desert ? 'rgba(255,230,179,.19)' : 'rgba(214,232,150,.16)',
    desert ? 'rgba(126,83,47,.15)' : 'rgba(38,66,30,.17)');
  if(game.mapId==='spool') paintMeadow(c);
  if(map.gauntlet) paintRoyalWings(c);
  if(game.mapId==='hatchery') paintWetlands(c,map);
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
    c.fillStyle = theme?.[0] ?? (wood ? '#b69b71' : f.type === 'tile' ? '#ccd0bc' : '#a7aca0');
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
    c.strokeStyle = 'rgba(50,54,45,.21)'; c.lineWidth = 1.3; c.beginPath();
    for (let y = f.y; y <= f.y + f.h; y += wood ? 15 : 52) { c.moveTo(f.x,y); c.lineTo(f.x+f.w,y); }
    for (let x = f.x; x <= f.x + f.w; x += wood ? 94 : 52) { c.moveTo(x,f.y); c.lineTo(x,f.y+f.h); }
    c.stroke();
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
  const approaches = map.doorPaving ?? [];
  const mainCount = map.roads.length - approaches.length;
  c.lineJoin = 'bevel';
  const traceRoad = (path: number[]) => {
    c.beginPath();
    c.moveTo(path[0], path[1]);
    for (let i = 2; i < path.length; i += 2) c.lineTo(path[i], path[i + 1]);
  };
  const paintRoads = (edge: boolean) => {
    // 毛毡路：路缘是同色系的深一档布边，不是硬描边。
    c.strokeStyle = edge ? (winter ? '#6f93ad' : '#c4a273') : road;
    c.fillStyle = c.strokeStyle;
    for (const [i, path] of map.roads.entries()) {
      c.lineCap = i < mainCount ? 'round' : 'butt';
      c.lineWidth = (map.roadWidths?.[i] ?? ROAD_EDGE_WIDTH) - (edge ? 0 : 8);
      traceRoad(path);
      c.stroke();
    }
    for (const p of approaches) {
      const inset = edge ? 0 : 4;
      c.fillRect(p.x + inset, p.y + inset, p.w - inset * 2, p.h - inset * 2);
    }
  };
  if (winter) {
    c.save(); c.lineJoin='round'; c.lineCap='round'; c.strokeStyle='#f8fcff';
    for (const [i,path] of map.roads.entries()) {
      if(i>=mainCount) break;
      c.lineWidth=(map.roadWidths?.[i]??ROAD_EDGE_WIDTH)+15;
      traceRoad(path); c.stroke();
    }
    c.restore();
  }
  paintRoads(true);
  paintRoads(false);
  // 路毡上再撒一层暖色短绒，让它和草地是同一种材质。
  if (winter) paintFeltGround(c, map.w, map.h, Math.round(map.w * map.h / 36), 'rgba(255,255,255,.35)', 'rgba(63,111,159,.13)');
  else paintFeltGround(c, map.w, map.h, Math.round(map.w * map.h / 60), 'rgba(255,238,206,.14)', 'rgba(150,112,72,.13)');
  // 路缘的手工缝线：路毡是“缝”到草地上的。
  for (const [i, path] of map.roads.entries()) {
    const half = (map.roadWidths?.[i] ?? ROAD_EDGE_WIDTH) / 2 - 3.5;
    for (const side of [-1, 1]) {
      paintStitchPath(c, () => {
        c.beginPath();
        for (let k = 0; k + 3 < path.length; k += 2) {
          const ax = path[k], ay = path[k + 1], dx = path[k + 2] - ax, dy = path[k + 3] - ay;
          const length = Math.hypot(dx, dy) || 1;
          const nx = -dy / length * half * side, ny = dx / length * half * side;
          if (k === 0) c.moveTo(ax + nx, ay + ny); else c.lineTo(ax + nx, ay + ny);
          c.lineTo(path[k + 2] + nx, path[k + 3] + ny);
        }
      }, winter ? 'rgba(247,255,255,.98)' : 'rgba(255,244,220,.62)');
    }
  }
  const junctions: {x:number;y:number}[] = [];
  for (let a=0;a<map.roads.length;a++)for(let b=a+1;b<map.roads.length;b++) {
    const first=map.roads[a],second=map.roads[b];
    for(let i=0;i+3<first.length;i+=2)for(let j=0;j+3<second.length;j+=2) {
      const ax=first[i],ay=first[i+1], rx=first[i+2]-ax,ry=first[i+3]-ay;
      const bx=second[j],by=second[j+1], sx=second[j+2]-bx,sy=second[j+3]-by;
      const denominator=rx*sy-ry*sx;
      if(Math.abs(denominator)<.001)continue;
      const qx=bx-ax,qy=by-ay,t=(qx*sy-qy*sx)/denominator,u=(qx*ry-qy*rx)/denominator;
      if(t<0||t>1||u<0||u>1)continue;
      const point={x:ax+t*rx,y:ay+t*ry};
      if(!junctions.some(junction=>Math.hypot(junction.x-point.x,junction.y-point.y)<12))junctions.push(point);
    }
  }
  // Leave a clean, uninterrupted patch through each junction without center dashes.
  c.fillStyle=road;
  for(const junction of junctions) {
    c.beginPath(); c.arc(junction.x,junction.y,19,0,Math.PI*2); c.fill();
  }
  // 毛毡风格：路面不画轮胎磨痕和路缘石，只留一层很淡的布面压痕。
  for (const [index, path] of map.roads.entries()) {
    const half = (map.roadWidths?.[index] ?? ROAD_EDGE_WIDTH) / 2;
    for (let i = 0; i + 3 < path.length; i += 2) {
      const ax = path[i], ay = path[i + 1], dx = path[i + 2] - ax, dy = path[i + 3] - ay;
      const length = Math.hypot(dx, dy);
      if (length < 8) continue;
      const ux = dx / length, uy = dy / length;
      c.save();
      c.transform(ux, uy, -uy, ux, ax, ay);
      // Two ranks of tiny woven loops, cut back at junctions.
      c.lineWidth=1.45;
      c.strokeStyle='rgba(255,240,197,.33)';
      c.beginPath();
      for(const sign of [-1,1])for(let along=half;along<length-half;along+=12){
        c.moveTo(along,sign*(half-10));
        c.lineTo(along+3,sign*(half-13));
      }
      c.stroke();
      for (let j = 0; j < length * half / 420; j++) {
        const x = noise() * length, y = (noise() * 2 - 1) * (half - 8);
        c.fillStyle = j % 3 ? (winter ? 'rgba(65,98,133,.09)' : 'rgba(140,104,66,.09)') : 'rgba(255,244,220,.13)';
        c.beginPath();
        c.ellipse(x, y, 9 + noise() * 14, 3 + noise() * 3.5, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }
  for (const p of approaches) {
    c.save();
    c.beginPath(); c.rect(p.x + 5, p.y + 5, p.w - 10, p.h - 10); c.clip();
    for (let y = p.y + 12; y < p.y + p.h; y += 30) {
      c.fillStyle = 'rgba(140,104,66,.08)';
      c.fillRect(p.x, y, p.w, 1.6);
    }
    c.restore();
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
      c.fillStyle = '#4a4d51'; c.beginPath(); c.arc(p.x + p.w / 2, p.y + p.h / 2, p.w / 2 - 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(240,240,235,.85)'; c.lineWidth = 4;
      c.beginPath(); c.arc(p.x + p.w / 2, p.y + p.h / 2, p.w / 2 - 14, 0, Math.PI * 2); c.stroke();
      // Paint the H as a ground marking at the pad center, including on the island.
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      const halfWidth = p.w * .16, halfHeight = p.h * .23, stroke = p.h * .07;
      c.fillStyle = 'rgba(240,240,235,.9)';
      c.fillRect(cx - halfWidth, cy - halfHeight, stroke, halfHeight * 2);
      c.fillRect(cx + halfWidth - stroke, cy - halfHeight, stroke, halfHeight * 2);
      c.fillRect(cx - halfWidth, cy - stroke / 2, halfWidth * 2, stroke);
    }
  }
  if (game.mapId === 'hatchery') paintPromenade(c, map);
  for (const f of map.floors) if (f.roofed) {
    paintFloor(f);
    if (f.name === '鸭后别墅') paintQueenCourt(c, f);
    paintPlushRoomFloor(c,f,game.mapId);
    if(map.gauntlet) paintTrialRoom(c,f);
    drawStorageFloorMarks(c, f);
    if (f.name === '缝影鬼屋') paintHauntFloor(c, f);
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
    c.translate(tree.x+tree.r*.83,tree.y-tree.r*.42);
    c.rotate(-.46);
    c.scale(tree.r*2.18,tree.r*1.13);
    const shadow=c.createRadialGradient(0,0,.09,0,0,1);
    shadow.addColorStop(0,'rgba(65,51,49,.26)');
    shadow.addColorStop(.68,'rgba(69,53,55,.16)');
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
  const terrain=new THREE.Group();
  if(map.seascape){
    paintSeascape(c,map);
    paintFeltGround(c,map.w,map.h,94000,'rgba(255,253,212,.23)','rgba(22,47,62,.17)');
  } else if (map.water.length) addWater(terrain,map,c,canvas.width,canvas.height,game.mapId==='hatchery');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(map.w,map.h),new THREE.MeshBasicMaterial({
    map:texture,alphaTest:!map.seascape && map.water.length ? .5 : 0,toneMapped:false,
  }));
  mesh.name='terrain-ground';
  mesh.rotation.x = -Math.PI/2; mesh.position.set(map.w/2,0,map.h/2);
  terrain.add(mesh);
  return terrain;
}
