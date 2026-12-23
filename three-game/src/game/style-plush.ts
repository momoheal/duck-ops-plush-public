import type { WaterPiece } from './water-shore';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

/* ------------------------------------------------------------------ *
 * 形体：所有东西都是“塞了棉花的布艺件”——没有硬棱角。
 * ------------------------------------------------------------------ */

function pearSphere(low=false) {
  const sphere = new THREE.SphereGeometry(.5, low?12:22, low?9:16);
  const position = sphere.attributes.position, normal = sphere.attributes.normal;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const taper = 1 - .58 * y;
    const nx = normal.getX(i), nz = normal.getZ(i);
    position.setXYZ(i, x * taper, y, z * taper);
    normal.setXYZ(i, nx / taper, normal.getY(i) + .58 * (x * nx + z * nz) / taper, nz / taper);
  }
  sphere.normalizeNormals();
  return sphere;
}

/** 松树：圆钝的锥体，像一顶毛线帽。 */
function softCone() {
  const profile: [number, number][] = [[0, .5], [.12, .46], [.24, .3], [.36, .06], [.46, -.22], [.5, -.42], [.44, -.5], [0, -.5]];
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 18);
}

/** One shared stuffed trunk. Broad rounded roots taper into a soft vertical
 * corduroy rib, while its widest point stays inside the original drum base. */
function treeBark() {
  const profile: [number, number][] = [[0,-.5],[.39,-.5],[.49,-.44],[.41,-.32],[.33,-.13],[.29,.35],[.27,.5],[0,.5]];
  const g = new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)), 16);
  const p = g.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), a=Math.atan2(z,x);
    const rib=(1+Math.cos(4*a))*.5;
    const tuck=1-(.045+Math.max(0,-y)*.18)*(1-rib);
    p.setXYZ(i,x*tuck,y,z*tuck);
  }
  g.computeVertexNormals();
  return g;
}

export function plushShapes() {
  return {
    distantRound:new THREE.SphereGeometry(.5,10,7),
    distantCanopy:pearSphere(true),
    treeBark:treeBark(),
    distantBlock:new RoundedBoxGeometry(1,1,1,1,.12),
    distantPanel:new RoundedBoxGeometry(1,1,1,1,.33),
    plushBlock: new RoundedBoxGeometry(1, 1, 1, 2, .12),
    /** 屋顶绒条：圆角半径取到三分之一，截面接近胶囊。 */
    plushPanel: new RoundedBoxGeometry(1, 1, 1, 3, .33),
    plushDrum: new THREE.CylinderGeometry(.5, .5, 1, 16),
    plushHorizontalDrum: new THREE.CylinderGeometry(.5, .5, 1, 16).rotateX(Math.PI / 2),
    plushRound: new THREE.SphereGeometry(.5, 20, 14),
    plushCanopy: pearSphere(),
    plushCone: softCone(),
  };
}

/* ------------------------------------------------------------------ *
 * 绒面贴图：程序生成的短纤维，用三向投影贴到任意形体上。
 * ------------------------------------------------------------------ */

function hash(index: number) {
  const value = Math.imul(index ^ (index >>> 16), 0x45d9f3b);
  return ((Math.imul(value ^ (value >>> 16), 0x45d9f3b) >>> 0) % 65536) / 65536;
}

/** 256² 可无缝平铺的绒面高度图：大量短而微弯的纤维，亮暗交替。 */
export function createPileTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';
  for (let i = 0; i < 4200; i++) {
    const x = hash(i * 5 + 1) * size, y = hash(i * 5 + 2) * size;
    // Lay the nap in soft waves instead of isolated cross-hatched strokes.
    const angle = .96 + .51*Math.sin(x*Math.PI/32)+.32*Math.cos(y*Math.PI/16)+(hash(i*5+3)-.5)*1.33;
    const length = 5 + hash(i * 5 + 4) * 11;
    const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
    const light = hash(i * 5 + 5) > .5;
    ctx.strokeStyle = light ? `rgba(255,255,255,${.20 + hash(i * 7) * .30})` : `rgba(0,0,0,${.18 + hash(i * 7) * .30})`;
    ctx.lineWidth = 1.1 + hash(i * 11) * 1.5;
    // 画 9 份保证平铺无缝。
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      if (x + ox < -12 || x + ox > size + 12 || y + oy < -12 || y + oy > size + 12) continue;
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy);
      ctx.quadraticCurveTo(x + ox + dx * .5 - dy * .35, y + oy + dy * .5 + dx * .35, x + ox + dx, y + oy + dy);
      ctx.stroke();
    }
  }
  // Pack the quilt padding and weave in the unused channels of the fibre tile.
  const pixels=ctx.getImageData(0,0,size,size);
  const wave=Array.from({length:size},(_,i)=>Math.sin(i*Math.PI/128));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const offset=(y*size+x)*4;
    pixels.data[offset+1]=128+51*wave[(x*2+y)&255]+38*wave[(y*3-x)&255]+30*wave[(4*x+4*y)&255];
    pixels.data[offset+2]=128+62*wave[(x*32+y*4)&255]+49*wave[(y*32-x*4)&255];
  }
  ctx.putImageData(pixels,0,0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  return texture;
}

/** 接触阴影贴花：柔和的椭圆暗部，插在物体与地面的交界处。 */
export function createContactShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2 - 2);
  gradient.addColorStop(0, 'rgba(255,255,255,.96)');
  gradient.addColorStop(.42, 'rgba(255,255,255,.68)');
  gradient.addColorStop(.72, 'rgba(255,255,255,.24)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

/* ------------------------------------------------------------------ *
 * 毛毡材质：绒面起伏 + 掠射角绒毛提亮 + 可选缝线。
 * ------------------------------------------------------------------ */

export type Stitch = 'none' | 'edge' | 'meridian';

export function makeFeltMaterial(opacity: number, pile: THREE.Texture, stitch: Stitch = 'none') {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  material.transparent = opacity < 1;
  material.opacity = opacity;
  material.depthWrite = opacity >= 1;
  material.customProgramCacheKey = () => `felt-${stitch}`;
  material.onBeforeCompile = shader => {
    shader.uniforms.uPile = { value: pile };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vFeltWorld;
        varying vec3 vFeltLocal;
        varying vec3 vFeltNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFeltLocal = position;
        vFeltNormal = normal;
        // 绒面锚定在物件自身坐标上，缩放后纤维密度保持一致，动画时也不会滑动。
        vFeltWorld = position * vec3(length(instanceMatrix[0].xyz),
          length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vFeltWorld;
        varying vec3 vFeltLocal;
        varying vec3 vFeltNormal;
        uniform sampler2D uPile;
`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fp = vFeltWorld;
        vec3 fw = pow(abs(normalize(vFeltNormal)), vec3(4.0));
        fw /= max(dot(fw, vec3(1.0)), .001);
        // 一张 256² 的绒面贴图铺 54 个世界单位：单根纤维约 1~3 个世界单位。
        // 铺得太密会被 mipmap 抹平，铺得太疏会像揉皱的纸。
        vec3 fuv = fp / 54.0;
        vec3 cloth = texture2D(uPile, fuv.zy, -0.3).rgb*fw.x
                   + texture2D(uPile, fuv.xz + .27, -0.3).rgb*fw.y
                   + texture2D(uPile, fuv.xy + .51, -0.3).rgb*fw.z;
        float fibre=cloth.r;
        float relief=fibre-.5;
        float cushion=clamp(.91+.18*vFeltLocal.y+.08*abs(vFeltNormal.y),.79,1.06);
        diffuseColor.rgb *= cushion*(1.0+relief*1.13+(cloth.g-.5)*.19+(cloth.b-.5)*.13);
        diffuseColor.rgb += vec3(.085,.059,.037)*max(0.,relief);
        ${stitch === 'edge' ? `
          // 沿盒体棱边走一圈手工缝线：断续的浅色线迹。
          vec3 q = abs(vFeltLocal);
          float edge = min(min(max(q.x, q.y), max(q.y, q.z)), max(q.x, q.z));
          float band = 1.0 - smoothstep(.02, .05, abs(edge - .085));
          float along = fract(dot(fp, vec3(.11, .13, .09)));
          float dash = smoothstep(.18, .3, along) * (1.0 - smoothstep(.68, .8, along));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.35 + .06, band * dash * .75);
        ` : ''}
        ${stitch === 'meridian' ? `
          // 树冠上一条缝合线，针脚清晰。
          float seam = 1.0 - smoothstep(.008, .02, abs(vFeltLocal.x - .03));
          float along = fract(atan(vFeltLocal.y, vFeltLocal.z) * 5.1);
          float thread = smoothstep(.14, .26, along) * (1.0 - smoothstep(.6, .74, along));
          diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - seam * .2),
            diffuseColor.rgb * 1.5 + .04, seam * thread * .8);
        ` : ''}`)
      .replace('#include <opaque_fragment>', `
        // 掠射角：绒毛在轮廓处被逆光打亮，这是“毛绒”读感的关键。
        float nap = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.2);
        outgoingLight += (diffuseColor.rgb * .50 + vec3(.13, .092, .055)) * nap * (.55 + fibre * .95);
        #include <opaque_fragment>`);
  };
  return material;
}

/* ------------------------------------------------------------------ *
 * 绒毛卡片：在形体表面撒一批朝外的小毛簇，让轮廓真正“炸毛”。
 * ------------------------------------------------------------------ */

export function makeFurBrush(fluffy = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  let seed = 8751;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  ctx.lineCap = 'round';
  for (let i = 0; i < (fluffy ? 240 : 1500); i++) {
    const root = 6 + random() * 84;
    const direction = (root - 48) * .16 + (random() - .5) * 8;
    const end = fluffy ? 3 + random() * 54 : 24 + random() * 58;
    const gradient = ctx.createLinearGradient(0, 94, 0, end);
    gradient.addColorStop(0, 'rgba(255,255,255,.36)');
    gradient.addColorStop(.22, 'rgba(255,255,255,.78)');
    gradient.addColorStop(.74, 'rgba(255,255,255,.9)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = fluffy ? .65 + random() * .75 : .34 + random() * .42;
    ctx.beginPath();
    ctx.moveTo(root, 96);
    ctx.bezierCurveTo(root + direction * .2, 78, root + direction * .76, end + 22, root + direction, end);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makeFurCards(surface: THREE.BufferGeometry, count: number, underHat = false) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(surface)).build();
  const positions: number[] = [], normals: number[] = [], corners: number[] = [], uvs: number[] = [], indices: number[] = [];
  const anchor = new THREE.Vector3(), normal = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    sampler.sample(anchor, normal);
    if (underHat && anchor.y > .105) continue;
    const turn = (i * .618033989) % 1;
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      positions.push(anchor.x, anchor.y, anchor.z);
      normals.push(normal.x, normal.y, normal.z);
      corners.push(u - .5, v, turn);
      uvs.push(u, v);
    }
    const j = positions.length / 3 - 4;
    indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('furCorner', new THREE.Float32BufferAttribute(corners, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function makeFurMaterial(brush: THREE.Texture, fluffy = false) {
  const material = new THREE.MeshBasicMaterial({
    map: brush, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: .95,
  });
  material.forceSinglePass = true;
  if (fluffy) material.defines = { ...material.defines, HERO_PILE: 1 };
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 furCorner;\nvarying float furLight;\nvarying float furCoverage;')
      .replace('#include <project_vertex>', `
        vec3 size = max(vec3(.001), vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)));
        mat3 axes = mat3(instanceMatrix[0].xyz / size.x, instanceMatrix[1].xyz / size.y, instanceMatrix[2].xyz / size.z);
        vec3 n = normalize(axes * (normal / size));
        vec3 viewN = normalize(mat3(viewMatrix) * n);
        vec2 dir = viewN.xy / max(length(viewN.xy), .001);
        vec2 across = vec2(-dir.y, dir.x);
        float grazing = 1.0 - abs(viewN.z);
        furCoverage = .34 + .62 * grazing * grazing;
        float lengthFur = clamp(sqrt(min(size.x, min(size.y, size.z))) * .56, 1.1, 5.2)
          * (.72 + .28 * grazing) * (.86 + .24 * furCorner.z);
        #ifdef HERO_PILE
          float span = min(size.x, min(size.y, size.z));
          lengthFur = clamp(span * .175, 1.45, 7.2) * (.72 + .47 * furCorner.z) * (.56 + .54 * grazing);
          furCoverage = .22 + .76 * smoothstep(.14, .84, grazing);
        #endif
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
        mvPosition.xyz += viewN * ((furCorner.y - .14) * lengthFur);
        mvPosition.xy += across * lengthFur * (furCorner.x * .93 + furCorner.y * .10);
        mvPosition.xy += vec2(cos(furCorner.z * 6.283), sin(furCorner.z * 6.283)) * furCorner.y * lengthFur * .12;
        furLight = .84 + .16 * dot(n, normalize(vec3(-.45, .85, .42))) + .12 * furCorner.y;
        #ifdef HERO_PILE
          mvPosition.xy += lengthFur * furCorner.y * (across * (furCorner.z - .5) * .55 - vec2(0., .13));
          furLight += .29 * furCorner.y + .13 * (furCorner.z - .5) - .09;
        #endif
        gl_Position = projectionMatrix * mvPosition;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float furLight;\nvarying float furCoverage;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.a *= furCoverage * smoothstep(0.04, .52, vMapUv.y);
        diffuseColor.rgb = diffuseColor.rgb * furLight + vec3(.06, .05, .03) * vMapUv.y;`);
  };
  return material;
}

/* ------------------------------------------------------------------ *
 * 配色
 * ------------------------------------------------------------------ */

/** 奶油色绒布墙 + 抓绒红屋顶 + 浅橙脊条/封檐。 */
export const PLUSH_ART: Record<string, {
  wall: string; trim: string; roof: string; rib: string; ridge: string; rise: number;
}> = {
  desert: { wall:'#e7c796', trim:'#d8ab72', roof:'#ac6f54', rib:'#c38664', ridge:'#e7bb8a', rise:.16 },
  playland: { wall:'#f0dacf', trim:'#ddafbf', roof:'#ab77a1', rib:'#c68eaf', ridge:'#edbfd0', rise:.20 },
  island: { wall: '#f6e6c6', trim: '#ead7b0', roof: '#b93f36', rib: '#c94b40', ridge: '#e88f66', rise: .235 },
  harbor: { wall: '#ece6d8', trim: '#d2dad6', roof: '#4a8fa6', rib: '#5a9db3', ridge: '#8fc4d4', rise: .12 },
  foundry: { wall: '#eeded0', trim: '#dcc8ac', roof: '#c4523a', rib: '#d2624a', ridge: '#eb906b', rise: .13 },
  hatchery: { wall: '#f2ebd2', trim: '#dbd2a2', roof: '#b39a38', rib: '#c2a945', ridge: '#dcc96e', rise: .21 },
  outpost: { wall: '#f1f3f1', trim: '#d2e0e3', roof: '#669fb2', rib: '#76adbf', ridge: '#a3ced9', rise: .12 },
  airbase: { wall: '#ebe9dd', trim: '#d0d0bb', roof: '#77924a', rib: '#86a156', ridge: '#aac476', rise: .10 },
  mausoleum: { wall: '#efe9e5', trim: '#d9cbdb', roof: '#8762a0', rib: '#9672ae', ridge: '#b998cd', rise: .19 },
  bedroom: {wall:'#e6b2a1',trim:'#bf8f83',roof:'#995770',rib:'#cd8e9c',ridge:'#e9c1aa',rise:.13},
  vehicleRange: { wall: '#efe8d3', trim: '#dbcfA2', roof: '#ba9b40', rib: '#c8aa4c', ridge: '#dfc576', rise: .12 },
};

/** 毛毡地面：草绿毡 + 暖沙色路毡。 */
export const PLUSH_BIOME: Record<string, [string, string]> = {
  desert: ['#d7af6d','#ad744d'], playland: ['#9eaf6d','#d8aa79'],
  skerries:['#8cb86a','#ebba84'], spool:['#98b951','#edbe92'], island: ['#8faa52', '#d9b888'], harbor: ['#8fa397', '#d2cab6'],
  foundry: ['#a39678', '#cdbb9a'], hatchery: ['#93a55c', '#d2ba88'],
  outpost: ['#cfe0e2', '#bfcdd0'], mausoleum: ['#a39f86', '#d5c8aa'],
  bedroom:['#c0967b','#996477'], airbase: ['#948f82', '#bcbcb2'], vehicleRange: ['#98a374', '#c6c6ae'],
};

export const PLUSH_TREE: Record<string, { canopy: string; canopyLight: string; trunk: string }> = {
  skerries: { canopy:'#528660',canopyLight:'#98bf58',trunk:'#9b6241' },
  island: { canopy: '#93ad4c', canopyLight: '#a9c05c', trunk: '#a8784a' },
  harbor: { canopy: '#7d9a80', canopyLight: '#93b096', trunk: '#8a7462' },
  foundry: { canopy: '#a58856', canopyLight: '#b99b6b', trunk: '#8a6558' },
  hatchery: { canopy: '#8a9c48', canopyLight: '#a2b45c', trunk: '#8a7048' },
  outpost: { canopy: '#cbe0dc', canopyLight: '#e4efec', trunk: '#93a0a2' },
  mausoleum: { canopy: '#7f9578', canopyLight: '#97ad90', trunk: '#7d6c5c' },
  airbase: { canopy: '#8a9760', canopyLight: '#a3ae7c', trunk: '#7d705f' },
  vehicleRange: { canopy: '#96a364', canopyLight: '#aeb97e', trunk: '#857758' },
};

/* ------------------------------------------------------------------ *
 * 地面与水面
 * ------------------------------------------------------------------ */

/** 毡布地面：整片短绒，用成千上万根微弯的短纤维叠出方向感。 */
export function paintFeltGround(ctx: CanvasRenderingContext2D, width: number, height: number,
  count: number, light: string, dark: string) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? light : dark;
    ctx.lineWidth = pass ? .92 : 1.2;
    ctx.beginPath();
    for (let i = pass; i < count; i += 2) {
      const x = hash(i * 4 + 1) * width, y = hash(i * 4 + 2) * height;
      const angle = .74+.7*Math.sin(y*.042+x*.021)+(hash(i*4+3)-.5)*1.95;
      const length = 1.6 + hash(i * 4 + 4) * 3.4;
      const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * .55 - dy * .42, y + dy * .55 + dx * .42, x + dx, y + dy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** 路毡与草地之间的手工缝线：一圈断续的浅色针脚。 */
export function paintStitchPath(ctx: CanvasRenderingContext2D, trace: () => void, color: string) {
  ctx.save();
  ctx.setLineDash([5, 4.2]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color;
  trace();
  ctx.stroke();
  ctx.restore();
}

const WATER_ABSORPTION = .022;
const CONTOURS = [1,2,3,4].map(band => -Math.log1p(-band/5)/WATER_ABSORPTION);

function strokeCoverage(distance: number, width: number, sample: number) {
  return Math.max(0, Math.min(width, distance+sample/2)-Math.max(-width,distance-sample/2))/sample;
}

/**
 * 绗缝水面：深浅两色毛毡圈叠出等高线，每一圈交界处压一道缝线，
 * 表面再撒短绒——参考图里那片“缝出来的湖”。
 */
export function paintFeltWater(ctx: CanvasRenderingContext2D, pieces: readonly WaterPiece[],
  width: number, height: number, frozen = false) {
  if (!pieces.length) return;
  const scale = Math.min(1, 1800 / Math.max(width, height));
  const layer = document.createElement('canvas');
  layer.width = Math.ceil(width * scale);
  layer.height = Math.ceil(height * scale);
  const { width: w, height: h } = layer;
  const brush = layer.getContext('2d')!;
  const depth = new Uint16Array(w * h);

  for (const piece of pieces) {
    const rectangular = !!(piece.w && piece.h);
    const rx = rectangular ? piece.w! / 2 : piece.r;
    const ry = rectangular ? piece.h! / 2 : piece.r;
    for (let y = Math.max(0, Math.ceil((piece.y - ry) * scale - .5)); y < Math.min(h, Math.ceil((piece.y + ry) * scale - .5)); y++) {
      const dy = (y + .5) / scale - piece.y;
      const span = rectangular ? rx : Math.sqrt(Math.max(0, rx * rx - dy * dy));
      const start = Math.max(0, Math.ceil((piece.x - span) * scale - .5));
      const end = Math.min(w, Math.ceil((piece.x + span) * scale - .5));
      if (end>start) depth.fill(1024, y * w + start, y * w + end);
    }
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (depth[i]) depth[i] = Math.min(depth[i], depth[i - 1] + 3, depth[i - w] + 3, depth[i - w - 1] + 4, depth[i - w + 1] + 4);
  }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x;
    if (depth[i]) depth[i] = Math.min(depth[i], depth[i + 1] + 3, depth[i + w] + 3, depth[i + w - 1] + 4, depth[i + w + 1] + 4);
  }

  const image = brush.createImageData(w, h);
  // Five felt bands with narrow dark piping and intermittent thread at their joins.
  const palette = frozen
    ? [[126,164,174], [115,155,168], [95,138,153], [77,119,139], [61,99,124]]
    : [[107,168,157], [84,151,150], [68,137,143], [52,116,134], [32,78,106]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!depth[i]) continue;
    const edge = Math.min(w-2,Math.max(1,x))+Math.min(h-2,Math.max(1,y))*w;
    const d = depth[edge] / (3 * scale);
    // Beer-Lambert：光穿过越厚的绒层被吸收得越多，得到真实水深的色调。
    // 再把连续深度量化成等高线色带——参考图里水就是一圈圈不同颜色的布拼出来的。
    const absorption = -Math.expm1(-d * WATER_ABSORPTION);
    const contour = absorption * palette.length;
    const band = Math.min(palette.length - 1, Math.floor(contour));
    const phase = contour - band;
    // Express the fine stitches in world units, independent of depth.
    const gx = depth[edge + 1] - depth[edge - 1], gy = depth[edge + w] - depth[edge - w];
    const seamDist = Math.min(
      band > 0 ? Math.abs(d-CONTOURS[band-1]) : Infinity,
      band < CONTOURS.length ? Math.abs(d-CONTOURS[band]) : Infinity,
    );
    const seam = strokeCoverage(seamDist,.86,1/scale);
    const trim = 16*strokeCoverage(seamDist,.54,1/scale);
    // 针脚沿等高线的切线走（梯度转 90°），不再按 x/y 轴切，转弯处才不会互相交叉。
    const length = Math.hypot(gx, gy);
    const tx = length > .001 ? -gy / length : 1, ty = length > .001 ? gx / length : 0;
    const along = (((x * tx + y * ty) / scale) % 11.5 + 11.5) % 11.5;
    const thread = along < 4.8;
    const grain = (Math.sin(x * .47 + y * .23) + Math.cos(y * .39 - x * .17)) * 1.8;
    // Keep the bank shade inside the water and enough contrast between bands.
    const [r0,g0,b0] = palette[band];
    const [r1,g1,b1] = palette[Math.min(palette.length - 1,band+1)];
    const mix = phase * .36;
    const bank = Math.max(0,1-d/7)*16;
    const stitch = seam * (thread ? .38 : -.16);
    const r = r0+(r1-r0)*mix, g = g0+(g1-g0)*mix, b = b0+(b1-b0)*mix;
    const pixel = i * 4;
    image.data[pixel] = r + grain - bank - trim + (174-r)*stitch;
    image.data[pixel + 1] = g + grain - bank - trim + (206-g)*stitch;
    image.data[pixel + 2] = b + grain - bank*.7 - trim + (193-b)*stitch;
    image.data[pixel + 3] = 255;
  }
  brush.putImageData(image, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(layer, 0, 0, width, height);
  ctx.restore();
  // 表面短绒。
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = .85;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? 'rgba(190,222,206,.13)' : 'rgba(18,58,62,.12)';
    ctx.beginPath();
    for (let i = pass; i < depth.length; i += 2) {
      if (depth[i] < 5) continue;
      const x = (i % w + hash(i + 801)) / scale;
      const y = (Math.floor(i / w) + hash(i + 1571)) / scale;
      const angle = hash(i + 2799) * Math.PI * 2;
      const length = .9 + hash(i + 5483) * 2.2;
      const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * .56 - dy * .45, y + dy * .56 + dx * .45, x + dx, y + dy);
    }
    ctx.stroke();
  }
  ctx.restore();
}
