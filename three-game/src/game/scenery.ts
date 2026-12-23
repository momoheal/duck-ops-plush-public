import { paintEggEye } from './queen-promenade';
import { drawMeadowProp } from './meadow-stitches';
import { CAROUSEL_PALETTES, carouselHorsePose } from './playland-carousel';
import { COASTER_CARS, COASTER_GAUGE, COASTER_SLEEPERS, COASTER_TRACK, coasterTrain } from './park-coaster';
/**
 * 俯视角场景道具的 Canvas 程序化绘制。
 * 与 art_assets/generate.py 审查图共用同一套几何与配色（取自 render.ts），
 * 资产车头/船头默认朝上，调用方通过 rot 旋转、scale 缩放。
 * 纯 Canvas 2D 基础 API，兼容网页版与微信小游戏，无需外部图片资源。
 */
import type { Floor, SceneryProp } from './map';
import { americanTruck } from './truck-scenery';

const TAU = Math.PI * 2;

const ROWBOAT_STARBOARD: [number, number][] = [
  [0,-.5],[.13,-.478],[.26,-.423],[.38,-.333],[.46,-.209],[.5,-.06],
  [.5,.09],[.475,.24],[.42,.37],[.32,.46],[.17,.493],[0,.5],
];
export const ROWBOAT_OUTLINE = [...ROWBOAT_STARBOARD,
  ...ROWBOAT_STARBOARD.slice(1,-1).reverse().map(([x,y]): [number,number] => [-x,y])];
export const ROWBOAT_FINISH = {
  hull: '#4f9990', seam: '#32655f', piping: '#efd9af',
  cockpit: '#ac7752', deck: '#d4a477', seat: '#e3b382', cushion: '#b96150',
  oar: '#ad704e', rope: '#dcc298',
};
export const ROWBOAT_WIDTH = 48, ROWBOAT_LENGTH = 104;

export const TOY_TRAIN_COLORS = ['#a55e64', '#c38173', '#88a6a3', '#d1aa68', '#a68bb3'] as const;
export const toyTrainCarX = (car: number) => 46 - car * 23;

export function parkRailLength(loop: NonNullable<SceneryProp['railLoop']>) {
  return 2 * loop.straight + TAU * loop.radius;
}

export function parkRailPose(loop: NonNullable<SceneryProp['railLoop']>, distance: number) {
  const { straight, radius } = loop;
  const length = parkRailLength(loop), half = straight / 2, bend = Math.PI * radius;
  const s = ((distance % length) + length) % length;
  if (s < straight) return { x: s - half, y: -radius, angle: 0 };
  if (s < straight + bend) {
    const a = (s - straight) / radius - Math.PI / 2;
    return { x: half + radius * Math.cos(a), y: radius * Math.sin(a), angle: a + Math.PI / 2 };
  }
  if (s < 2 * straight + bend) return { x: half - (s - straight - bend), y: radius, angle: Math.PI };
  const a = (s - 2 * straight - bend) / radius + Math.PI / 2;
  return { x: -half + radius * Math.cos(a), y: radius * Math.sin(a), angle: a + Math.PI / 2 };
}

export function drawParkRail(ctx: CanvasRenderingContext2D, prop: SceneryProp) {
  const loop = prop.railLoop;
  if (!loop) return;
  const length = parkRailLength(loop);
  ctx.save();
  ctx.translate(prop.x, prop.y);
  const stroke = (offset: number, width: number, color: string) => {
    ctx.beginPath();
    for (let i = 0; i < 160; i++) {
      const { x, y, angle } = parkRailPose(loop, i * length / 160);
      const px = x - Math.sin(angle) * offset, py = y + Math.cos(angle) * offset;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  stroke(0, 36, '#b7a095');
  const sleepers = Math.round(length / 19);
  for (let i = 0; i < sleepers; i++) {
    const { x, y, angle } = parkRailPose(loop, i * length / sleepers);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#836873';
    ctx.fillRect(-3.8, -16, 7.6, 32);
    ctx.restore();
  }
  for (const rail of [-10, 10]) {
    stroke(rail, 5, '#5e555d');
    stroke(rail, 2, '#ded5c9');
  }
  ctx.restore();
}

// The crest seam follows the same curve in the top-down and 3D models.
export const sandDuneSeamY = (unitX: number) => -13 * (1 - unitX * unitX) + 6 * unitX;

// 与 render.ts 一致的调色板
const TIRE = '#1d1f22', GLASS = '#2a3440';
const HI = 'rgba(255,255,255,0.19)';
const RED = '#c0392b', RED_LT = '#d9583a';
const BLUE = '#2e6fb5', BLUE_LT = '#3b82c9', BLUE_DK = '#245a93';
const YELLOW = '#d9a21b', YEL_DK = '#b8861b';
const METAL = '#7f8a94', METAL_D = '#4a5057';
const WOOD = '#a3835a', WOOD_D = '#5c4126';
const CREAM = '#e8e2d4', RUST = '#a8492f';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, sw = 1) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke(); }
}

function rc(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}

function el(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, fill: string, stroke?: string, sw = 1) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke(); }
}

function drawSandDune(ctx: CanvasRenderingContext2D) {
  el(ctx, 2, 4, 94, 43, 'rgba(124,83,47,.22)');
  const fill = ctx.createLinearGradient(-16, -42, 21, 41);
  fill.addColorStop(0, '#f2d5a0');
  fill.addColorStop(.46, '#e8bc7e');
  fill.addColorStop(1, '#bc8557');
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 44, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = '#c08f5d';
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([4, 4]);
  const crest = Array.from({ length: 17 }, (_, i) => {
    const u = (i - 8) / 10;
    return [92 * u, sandDuneSeamY(u)];
  });
  ln(ctx, crest, '#fff0cc', 2);
  ctx.restore();
}

function drawSphinx(ctx: CanvasRenderingContext2D) {
  el(ctx, -8, 3, 84, 37, 'rgba(115,82,47,.24)');
  ln(ctx, [[-63, 7], [-86, 3], [-92, -14]], '#b18661', 9);
  el(ctx, -17, 0, 69, 35, '#c89969', '#9c7456', 2);
  el(ctx, -28, -7, 54, 24, '#d3aa7c');
  for (const side of [-1, 1]) {
    el(ctx, 62, side * 23, 24, 10, '#e4bb87', '#a17758', 1.5);
    rr(ctx, 18, side < 0 ? -32 : 14, 37, 18, 5, '#547b77');
    for (const dx of [26, 36, 46]) ln(ctx, [[dx, side * 19], [dx, side * 29]], '#deb975', 2.2);
  }
  el(ctx, 37, 0, 27, 27, '#e4bf87', '#a77e54', 1.5);
  el(ctx, 50, 0, 12, 23, '#547b77');
  ln(ctx, [[49, -18], [53, 0], [49, 18]], '#deb975', 3);
  el(ctx, 63, 0, 14, 13, '#df9d4e', '#b7814f', 1.5);
  for (const side of [-1, 1]) el(ctx, 54, side * 13, 2.6, 2.9, '#574037');
}

function pg(ctx: CanvasRenderingContext2D, pts: number[][], fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

function ln(ctx: CanvasRenderingContext2D, pts: number[][], fill: string | CanvasGradient, width: number) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = fill; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

/** 将旧资产的 128×128 图标或新模型的俯视投影画在道具中心。 */
function drawAsset(ctx: CanvasRenderingContext2D, kind: SceneryProp['kind'], truck: ReturnType<typeof americanTruck>) {
  if (truck) {
    for (const [x, y, , w, , d, color, shape] of truck.parts) {
      const radius = shape === 'truckTire' ? 1.9 : shape === 'drum' ? w / 2 : 1.2;
      if (w >= 6 && d >= 6) rr(ctx, x - w / 2, y - d / 2, w, d, radius, color, 'rgba(44,39,28,.35)', .85);
      else rc(ctx, x - w / 2, y - d / 2, w, d, color);
    }
    return;
  }
  ctx.translate(-64, -64);
  switch (kind) {
    case 'delivery_truck': {
      for (const wx of [36, 82]) for (const wy of [34, 88]) rr(ctx, wx, wy, 10, 20, 3, TIRE);
      rr(ctx, 38, 56, 52, 58, 5, CREAM, '#b9b2a0', 1.5);
      rc(ctx, 42, 60, 7, 50, HI);
      ln(ctx, [[64, 60], [64, 110]], '#c9c2b2', 2);
      for (const gy of [72, 88, 102]) ln(ctx, [[44, gy], [84, gy]], '#d6d0c1', 1);
      rr(ctx, 42, 20, 44, 38, 9, RED);
      rr(ctx, 47, 21, 34, 13, 4, RED_LT);
      rr(ctx, 48, 34, 32, 13, 3, GLASS);
      rr(ctx, 50, 36, 13, 3, 1, 'rgba(255,255,255,0.28)');
      rr(ctx, 62, 49, 4, 8, 1, 'rgba(255,255,255,0.24)');
      rr(ctx, 36, 35, 6, 9, 2, METAL_D); rr(ctx, 86, 35, 6, 9, 2, METAL_D);
      rr(ctx, 46, 15, 36, 5, 2, METAL_D);
      break;
    }
    case 'pickup_truck': {
      for (const wx of [36, 84]) for (const wy of [40, 88]) rr(ctx, wx, wy, 10, 19, 3, TIRE);
      rr(ctx, 42, 22, 44, 84, 10, BLUE);
      rr(ctx, 47, 24, 34, 19, 5, BLUE_LT);
      rr(ctx, 48, 44, 32, 12, 3, GLASS);
      rr(ctx, 50, 46, 12, 3, 1, 'rgba(255,255,255,0.28)');
      rr(ctx, 46, 68, 36, 33, 4, BLUE_DK);
      for (const gy of [74, 82, 90]) ln(ctx, [[49, gy], [79, gy]], '#3a7fc0', 2);
      rr(ctx, 50, 24, 4, 76, 2, 'rgba(255,255,255,0.17)');
      break;
    }
    case 'dump_truck': {
      for (const wx of [36, 82]) for (const wy of [36, 88]) rr(ctx, wx, wy, 10, 20, 3, TIRE);
      rr(ctx, 38, 54, 52, 60, 4, YEL_DK);
      rr(ctx, 41, 57, 46, 52, 3, YELLOW);
      for (let i = 0; i < 5; i++) ln(ctx, [[44 + i * 9, 104], [50 + i * 9, 60]], 'rgba(0,0,0,0.12)', 6);
      rr(ctx, 42, 18, 44, 38, 9, RED);
      rr(ctx, 47, 20, 34, 12, 4, RED_LT);
      rr(ctx, 48, 32, 32, 13, 3, GLASS);
      rr(ctx, 50, 34, 13, 3, 1, 'rgba(255,255,255,0.28)');
      rr(ctx, 46, 14, 36, 5, 2, METAL_D);
      break;
    }
    case 'container_truck': {
      for (const wx of [38, 84]) for (const wy of [84, 106]) rr(ctx, wx, wy, 9, 17, 2, TIRE);
      rr(ctx, 40, 50, 54, 44, 3, '#8f402d');
      rr(ctx, 43, 53, 48, 38, 2, RUST);
      for (let i = 0; i < 9; i++) ln(ctx, [[46 + i * 5.4, 55], [46 + i * 5.4, 89]], 'rgba(0,0,0,0.14)', 2);
      rr(ctx, 43, 22, 42, 36, 8, BLUE);
      rr(ctx, 48, 25, 32, 12, 3, BLUE_LT);
      rr(ctx, 49, 38, 30, 12, 3, GLASS);
      rr(ctx, 51, 40, 12, 3, 1, 'rgba(255,255,255,0.28)');
      rr(ctx, 47, 17, 36, 5, 2, METAL_D);
      break;
    }
    case 'flatbed': {
      for (const wx of [34, 84]) for (const wy of [54, 94]) rr(ctx, wx, wy, 10, 18, 3, TIRE);
      rr(ctx, 36, 42, 56, 66, 4, METAL_D);
      rr(ctx, 39, 45, 50, 60, 3, METAL);
      for (const gy of [52, 62, 72, 82, 92]) ln(ctx, [[41, gy], [87, gy]], '#939ca5', 2);
      rr(ctx, 59, 20, 10, 24, 3, '#5f6a73');
      el(ctx, 64, 20, 6, 5, METAL);
      break;
    }
    case 'rowboat': {
      const finish = ROWBOAT_FINISH;
      const outline = (width: number, length: number) =>
        ROWBOAT_OUTLINE.map(([x,y]) => [64+x*width,64+y*length]);
      pg(ctx, outline(ROWBOAT_WIDTH, ROWBOAT_LENGTH), finish.seam);
      pg(ctx, outline(ROWBOAT_WIDTH-2, ROWBOAT_LENGTH-2), finish.hull);
      const rim=outline(ROWBOAT_WIDTH-7, ROWBOAT_LENGTH-10);
      pg(ctx, rim, finish.cockpit);
      ln(ctx, [...rim,rim[0]], finish.piping, 2.6);
      ctx.save();
      ctx.setLineDash([1.3,3.3]);
      const stitches=outline(ROWBOAT_WIDTH-3,ROWBOAT_LENGTH-4);
      ln(ctx,[...stitches,stitches[0]],finish.piping,1);
      ctx.restore();
      rr(ctx, 53, 33, 22, 59, 9, finish.deck);
      for (const dx of [60,68]) ln(ctx, [[dx,38],[dx,87]], '#ae7956', .8);
      for (const y of [51, 75]) rr(ctx, 46, y, 36, 8, 3, finish.seat, finish.cockpit);
      rr(ctx, 50, 75.5, 28, 6, 2.5, finish.cushion);
      ln(ctx, [[54,77],[74,77]], '#e6ab89', 1);
      for (const dx of [-1,1]) {
        const x=64+dx*16;
        ln(ctx, [[x-dx*3,42],[x,83]], finish.oar, 2);
        rr(ctx,x-2.8,81,5.6,9,2.4,finish.piping);
      }
      el(ctx,64,25,5,3,'#0000',finish.rope,2.2);
      break;
    }
    case 'fishing_boat': {
      pg(ctx, [[64, 10], [86, 36], [90, 92], [64, 118], [38, 92], [42, 36]], '#9aa1a8');
      pg(ctx, [[64, 15], [82, 39], [85, 89], [64, 112], [43, 89], [46, 39]], CREAM);
      pg(ctx, [[64, 20], [77, 43], [79, 85], [64, 105], [49, 85], [51, 43]], '#cfc9ba');
      rr(ctx, 52, 42, 24, 28, 4, '#f2eee2', '#b9b2a0', 1);
      rr(ctx, 55, 46, 18, 12, 2, GLASS);
      el(ctx, 64, 88, 8, 8, METAL_D); el(ctx, 64, 88, 4, 4, '#5f6a73');
      ln(ctx, [[64, 28], [64, 40]], METAL_D, 2); el(ctx, 64, 26, 3, 3, METAL);
      break;
    }
    case 'speedboat': {
      pg(ctx, [[64, 8], [82, 34], [86, 86], [64, 120], [42, 86], [46, 34]], '#1f5a75');
      pg(ctx, [[64, 14], [78, 38], [81, 83], [64, 112], [47, 83], [50, 38]], '#e8ecee');
      el(ctx, 64, 62, 12, 27, '#d3d9dc'); el(ctx, 64, 58, 9, 18, GLASS);
      rr(ctx, 58, 88, 12, 12, 3, METAL_D);
      rr(ctx, 56, 30, 16, 4, 2, BLUE); rr(ctx, 60, 22, 8, 6, 2, BLUE);
      break;
    }
    case 'barrels': {
      for (const [cx, cy] of [[46, 52], [82, 52], [64, 86]]) {
        el(ctx, cx, cy, 16, 16, '#7d2019');
        el(ctx, cx, cy - 1, 14, 14, '#b3342a');
        el(ctx, cx - 4, cy - 5, 5, 4, 'rgba(255,255,255,0.25)');
        pg(ctx, [[cx, cy - 6], [cx + 5, cy + 4], [cx - 5, cy + 4]], '#f2c230');
      }
      break;
    }
    case 'bollard': {
      el(ctx, 64, 66, 24, 19, '#2f3338');
      el(ctx, 64, 62, 21, 16, METAL_D);
      el(ctx, 64, 58, 16, 12, METAL);
      el(ctx, 58, 54, 6, 3, 'rgba(255,255,255,0.22)');
      rc(ctx, 62, 44, 4, 32, '#3d4248');
      break;
    }
    case 'crane': {
      rr(ctx, 40, 42, 48, 48, 6, METAL_D);
      rr(ctx, 45, 47, 38, 38, 4, METAL);
      el(ctx, 64, 66, 18, 18, '#8f98a1'); el(ctx, 64, 66, 11, 11, '#5f6a73');
      rr(ctx, 62, 58, 48, 13, 3, YELLOW);
      for (let i = 0; i < 4; i++) ln(ctx, [[66 + i * 11, 60], [72 + i * 11, 70]], 'rgba(0,0,0,0.16)', 2);
      rr(ctx, 30, 61, 30, 8, 2, YEL_DK); rr(ctx, 30, 58, 10, 14, 2, METAL_D);
      el(ctx, 108, 64, 4, 4, METAL_D);
      break;
    }
    case 'fountain': {
      // Simple round stone basin with a calm pool and a small duck-head medallion.
      el(ctx, 64, 68, 48, 34, '#555b57', '#353c39', 2);
      el(ctx, 64, 65, 43, 30, '#b4b0a1', '#73756e', 1.6);
      el(ctx, 64, 63, 36, 23, '#3e7885', '#39606a', 1);
      el(ctx, 64, 62, 30, 18, '#68a8b3');
      ctx.strokeStyle = 'rgba(221,248,243,0.78)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(64, 62, 22, 11, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(64, 65, 14, 7, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      el(ctx, 64, 48, 16, 15, '#777b73', '#454b47', 1.5);
      el(ctx, 64, 47, 12, 11, '#e0d8c1', '#77766a', 1);
      el(ctx, 64, 47, 8.5, 8, '#ffd95d');
      el(ctx, 61, 45, 1, 1.2, '#303637'); el(ctx, 67, 45, 1, 1.2, '#303637');
      el(ctx, 64, 49, 4.2, 2.1, '#d1843f');
      break;
    }
    case 'duck_king_statue': {
      el(ctx, 64, 92, 40, 18, '#77796f', '#454a45', 2);
      rr(ctx, 34, 67, 60, 29, 7, '#b4b0a1', '#6e7168', 1.5);
      rr(ctx, 40, 72, 48, 18, 5, '#cfbf91', '#8c7951', 1);
      el(ctx, 64, 57, 30, 30, '#9a9a8d', '#686d66', 1.5);
      el(ctx, 64, 49, 20, 20, '#c4bfad', '#777a70', 1.3);
      el(ctx, 64, 48, 15, 15, '#ddd5be');
      el(ctx, 60, 46, 1.6, 1.8, '#40423d'); el(ctx, 68, 46, 1.6, 1.8, '#40423d');
      el(ctx, 64, 52, 6.8, 3.5, '#ad8251', '#735a3d', 1);
      rr(ctx, 48, 32, 32, 6, 3, '#aa8950', '#75603b', 1);
      for (const x of [53, 64, 75]) el(ctx, x, 30, 3.8, 4.2, '#c4a260', '#75603b', 0.8);
      el(ctx, 47, 59, 6, 8, '#aaa797'); el(ctx, 81, 59, 6, 8, '#aaa797');
      break;
    }
    case 'egg_nest': {
      // A low, readable nest built from broad rings and three clean egg shapes.
      el(ctx, 64, 79, 48, 27, '#62452e', '#3b3025', 2);
      el(ctx, 64, 75, 41, 21, '#a77745', '#68492f', 2);
      el(ctx, 64, 72, 32, 15, '#523d2c');
      ctx.strokeStyle = '#c59a5e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(64, 75, 36, 17, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      for (const [x, y, r] of [[51, 67, 8], [66, 63, 9], [78, 70, 7]] as const) {
        el(ctx, x, y, r * 0.72, r, '#f0e6ca', '#ad966d', 1);
        el(ctx, x - 2, y - 3, 1.5, 2.2, 'rgba(255,255,255,0.7)');
      }
      ln(ctx, [[36, 81], [44, 85], [54, 87]], '#c49760', 1.8);
      ln(ctx, [[71, 88], [82, 86], [90, 81]], '#e0b575', 1.5);
      break;
    }
    case 'ice_beacon': {
      // Broad blue crystal on a low base; the silhouette reads at map scale.
      el(ctx, 64, 96, 35, 14, '#34474b', '#26383b', 2);
      rr(ctx, 38, 83, 52, 17, 5, '#73858a', '#415459', 2);
      pg(ctx, [[64, 13], [84, 43], [79, 78], [64, 88], [49, 78], [44, 43]], '#72cddd');
      pg(ctx, [[64, 13], [64, 88], [49, 78], [44, 43]], '#388ca7');
      pg(ctx, [[64, 18], [78, 45], [71, 75], [64, 81]], '#a8f1f0');
      ln(ctx, [[50, 46], [61, 33], [61, 67]], 'rgba(223,255,255,0.72)', 2);
      el(ctx, 64, 16, 4, 4, '#e5ffff');
      break;
    }
    case 'king_vault_gate': {
      // A rounded stone frame with evenly spaced gold bars, avoiding thin spikes.
      rr(ctx, 14, 18, 100, 90, 14, '#393632', '#242624', 2);
      rr(ctx, 21, 24, 86, 83, 12, '#a99b7b', '#625947', 2);
      rr(ctx, 31, 34, 66, 73, 10, '#353536', '#514a3e', 1.5);
      rr(ctx, 36, 39, 56, 68, 8, '#20272a');
      for (const x of [44, 58, 72, 86]) rr(ctx, x - 3, 43, 6, 59, 3, '#d4b66a', '#725c34', 1);
      rr(ctx, 31, 31, 66, 13, 5, '#d7bd77', '#78653b', 1.4);
      el(ctx, 64, 37, 5, 5, '#f3df9e', '#78653b', 1);
      break;
    }
    case 'billboard': {
      rr(ctx, 28, 77, 18, 18, 4, '#555c58', '#303635', 1.3);
      rr(ctx, 82, 77, 18, 18, 4, '#555c58', '#303635', 1.3);
      rr(ctx, 22, 89, 29, 9, 4, '#434a47', '#303635', 1);
      rr(ctx, 77, 89, 29, 9, 4, '#434a47', '#303635', 1);
      rr(ctx, 17, 20, 94, 57, 7, '#382e35', '#232a2b', 2);
      rr(ctx, 22, 24, 84, 47, 5, '#e1b957', '#765a2e', 1.5);
      rr(ctx, 26, 27, 76, 39, 3, '#42645b', '#2d4642', 1);
      el(ctx, 38, 47, 12, 12, '#f0d485', '#8f7038', 1);
      el(ctx, 38, 47, 7.5, 8, '#f6c94f', '#715c35', 1);
      el(ctx, 35, 45, 0.9, 1, '#263335'); el(ctx, 41, 45, 0.9, 1, '#263335');
      el(ctx, 38, 50, 4.5, 2.4, '#d98436', '#71533a', 0.8);
      ctx.fillStyle = '#fff1c6'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('鸭鸭补给', 54, 43);
      rr(ctx, 54, 49, 34, 2.2, 1, '#d2b56b');
      rr(ctx, 54, 55, 25, 2.2, 1, '#d2b56b');
      break;
    }
    case 'vending_machine': {
      pg(ctx, [[40, 10], [88, 10], [96, 16], [96, 107], [88, 114], [40, 114]], '#263c40');
      pg(ctx, [[88, 10], [96, 16], [96, 107], [88, 114]], '#182a2e');
      rr(ctx, 42, 14, 45, 98, 5, VENDING_FINISH.body, VENDING_FINISH.frame, 1.5);
      rr(ctx, 46, 20, 28, 54, 3, '#182f35', '#91b5b3', 1);
      const drinkColors = VENDING_STOCK_COLORS;
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
        const x = 49 + col * 8.3, y = 24 + row * 15;
        rr(ctx, x, y, 5.5, 11.5, 1.7, drinkColors[(row + col) % drinkColors.length], '#1e3335', 0.7);
        rr(ctx, x + 1.2, y + 2.3, 3, 1, 0.5, '#fff0cd');
      }
      rr(ctx, 77, 20, 8, 54, 2, '#cad0bd', '#263839', 1);
      for (let y = 27; y <= 65; y += 9) el(ctx, 81, y, 1.4, 1.4, '#e0bd67');
      rr(ctx, 47, 79, 35, 13, 2.5, '#26383a', '#a9b6a6', 1);
      rr(ctx, 55, 97, 19, 7, 2, '#18292b', '#789494', 1);
      el(ctx, 87, 99, 4, 4.5, '#83d39b', '#24483d', 1);
      rr(ctx, 47, 15, 24, 2.5, 1, '#d1dfb8');
      rr(ctx, 78, 76, 7, 2.4, .8, '#eac47e');
      break;
    }
    case 'bed': {
      rr(ctx, 22, 15, 84, 96, 8, WOOD_D, '#282d2b', 2);
      rr(ctx, 26, 18, 77, 89, 7, WOOD, '#644a32', 1.5);
      rr(ctx, 30, 23, 68, 81, 5, '#e3dfd2', '#77776c', 1);
      rr(ctx, 31, 24, 66, 13, 4, '#b18a5b', '#765438', 1);
      rr(ctx, 37, 39, 54, 18, 5, '#f2ede0', '#b0ad9e', 1);
      ln(ctx, [[42, 48], [86, 48]], '#d6d1c4', 0.8);
      rr(ctx, 33, 59, 61, 40, 6, '#738268', '#4d5b4b', 1.2);
      rr(ctx, 37, 62, 53, 33, 4.5, '#849176');
      ln(ctx, [[41, 65], [86, 65]], '#9ba48a', 1);
      for (const [x, y] of [[30, 25], [98, 25], [30, 102], [98, 102]]) el(ctx, x, y, 1.5, 1.5, '#d0aa70');
      ln(ctx, [[42, 86], [86, 86]], '#a8b19a', 1.6);
      ln(ctx, [[44, 91], [84, 91]], '#56654e', 1.2);
      break;
    }
    case 'table_map_cup':
    case 'table_field_kit': {
      for (const [x, y] of [[34, 32], [94, 32], [34, 90], [94, 90]]) rr(ctx, x - 5, y - 5, 10, 10, 2, '#493625');
      rr(ctx, 25, 23, 78, 76, 8, '#60442d', '#33281f', 2);
      rr(ctx, 29, 27, 70, 68, 6, '#b58a59', '#755334', 1.5);
      rr(ctx, 34, 31, 60, 60, 4, '#c39a67');
      for (const y of [44, 59, 74]) ln(ctx, [[36, y], [92, y]], 'rgba(91,58,31,0.36)', 1.2);
      // Folded map: clear paper silhouette, a route, a compass mark and one landmark.
      rr(ctx, 39, 39, 32, 39, 2, '#ece4cc', '#75644b', 1);
      ln(ctx, [[55, 41], [55, 76]], '#c0b59a', 0.8);
      ln(ctx, [[41, 58], [69, 58]], '#c0b59a', 0.8);
      ln(ctx, [[43, 70], [48, 63], [56, 66], [66, 48]], '#5c8a71', 1.6);
      el(ctx, 66, 48, 2.2, 2.2, '#c85d45');
      el(ctx, 44, 45, 2.7, 2.7, '#d5a84e');
      if (kind === 'table_map_cup') {
        el(ctx, 82, 63, 9, 9, '#cbb58e', '#6e5739', 1);
        rr(ctx, 75, 53, 14, 17, 3, '#ede6d4', '#776448', 1.2);
        rr(ctx, 88, 57, 7, 9, 3, '#cbb58e', '#776448', 1.2);
        el(ctx, 82, 55, 5.3, 2.2, '#6c4934');
        ctx.strokeStyle = 'rgba(239,238,220,0.8)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(80, 49); ctx.quadraticCurveTo(77, 44, 81, 40); ctx.stroke();
      } else {
        rr(ctx, 76, 45, 15, 24, 3, '#354943', '#293731', 1.2);
        rr(ctx, 79, 49, 9, 9, 1.5, '#bbd0b6', '#4b6256', 0.8);
        ln(ctx, [[83.5, 47], [88, 41]], '#c49b58', 1.5);
        el(ctx, 80, 64, 1.8, 1.8, '#e0c36c'); el(ctx, 86, 64, 1.8, 1.8, '#75cb91');
        rr(ctx, 77, 76, 15, 8, 2, '#8c6e48', '#61482f', 0.8);
      }
      break;
    }
    case 'wood_chair': {
      // Plain top-down dining chair: a slatted back, square seat and four exposed legs.
      for (const [x, y] of [[37, 38], [91, 38], [37, 91], [91, 91]]) rr(ctx, x - 4, y - 4, 8, 8, 2, '#443223', '#291f18', 1);
      rr(ctx, 31, 15, 66, 28, 5, '#5e422d', '#30251d', 2);
      rr(ctx, 36, 19, 56, 20, 3, '#bd925d', '#725236', 1.2);
      for (const x of [49, 64, 79]) ln(ctx, [[x, 21], [x, 37]], '#78573a', 2);
      rr(ctx, 37, 43, 54, 48, 5, '#6b4a30', '#30251d', 2);
      rr(ctx, 42, 48, 44, 38, 3, '#c39a67', '#795939', 1.2);
      ln(ctx, [[45, 56], [83, 56]], '#d2ad7a', 1.2);
      ln(ctx, [[45, 77], [83, 77]], '#a67d50', 1.1);
      ln(ctx, [[46, 83], [82, 83]], '#7d5738', 1.65);
      rc(ctx, 47, 50, 33, 1.3, '#e0bb8c');
      break;
    }
    case 'bedside_cabinet': {
      for (const [x, y] of [[35, 30], [93, 30], [35, 94], [93, 94]]) rr(ctx, x - 4, y - 4, 8, 8, 2, WOOD_D, '#302a24', 1);
      rr(ctx, 25, 21, 78, 77, 7, WOOD_D, '#302a24', 2);
      rr(ctx, 30, 25, 68, 69, 5.5, WOOD, '#674a31', 1);
      rr(ctx, 35, 31, 58, 27, 4, '#c39762', '#765438', 1);
      rr(ctx, 35, 62, 58, 26, 4, '#b78957', '#765438', 1);
      el(ctx, 64, 44, 2.5, 2.5, '#574331'); el(ctx, 64, 75, 2.5, 2.5, '#574331');
      ln(ctx, [[38, 54], [90, 54]], '#8a6542', 1.25);
      ln(ctx, [[40, 34], [88, 34]], '#deb37e', 1.6);
      break;
    }
    case 'potted_flower': {
      el(ctx, 64, 64, 36, 34, '#475a45', '#283b34', 1.5);
      el(ctx, 64, 64, 31, 29, '#66805a');
      for (const [x, y, rx, ry, color] of [[54, 54, 13, 10, '#81996b'], [75, 63, 13, 10, '#8ba06e'], [54, 75, 12, 9, '#91a374'], [74, 45, 10, 9, '#738b62']] as const) el(ctx, x, y, rx, ry, color, '#566d4c', 1);
      el(ctx, 64, 64, 11, 11, '#edc85d', '#9b763d', 1);
      for (const [x, y] of [[64, 49], [64, 79], [48, 64], [80, 64]]) el(ctx, x, y, 6, 4.5, '#f0d77a', '#a88545', 0.7);
      el(ctx, 64, 64, 4, 4, '#c67a43', '#7c4e32', 1);
      ln(ctx, [[39, 79], [48, 88], [63, 92]], '#b17d56', 4);
      el(ctx, 58, 60, 2.5, 1.9, '#fff0a9');
      break;
    }
    case 'wood_table': {
      // Round canteen table: legs peeking past the top, ring grain, stew + bread + mug.
      for (const [x, y] of [[31, 37], [97, 37], [31, 91], [97, 91]] as const) rr(ctx, x - 6, y - 6, 12, 12, 3, '#4a3626', '#2a211a', 1);
      el(ctx, 64, 67, 51, 42, '#5c4126', '#33271d', 2);
      el(ctx, 64, 63, 46, 38, '#a3835a', '#6b4d31', 1.6);
      el(ctx, 64, 61, 41, 33, '#c4ad7e');
      ctx.strokeStyle = 'rgba(122,88,54,0.4)'; ctx.lineWidth = 1.4;
      for (const [rx, ry] of [[29, 23], [21, 16], [12, 9]] as const) {
        ctx.beginPath(); ctx.ellipse(64, 61, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      }
      // Stew bowl (upper right), bread plate (lower left) and a tin mug.
      el(ctx, 79, 49, 12, 10, '#e8e2d4', '#8b7a5c', 1.2);
      el(ctx, 79, 48, 9, 7.2, '#b9563c', '#7d3a28', 0.8);
      el(ctx, 76, 45, 2.6, 1.7, 'rgba(255,240,210,0.5)');
      el(ctx, 45, 73, 13, 10, '#e8e2d4', '#a3937a', 1.2);
      el(ctx, 45, 72, 10, 7.4, '#d9d2bf');
      rr(ctx, 39, 68, 8, 4.5, 2, '#c99a5a', '#8c6a3c', 0.6);
      rr(ctx, 45, 70.5, 8, 4.5, 2, '#d8ab6b', '#8c6a3c', 0.6);
      el(ctx, 58, 45, 6, 5, '#cfc9b8', '#7c7461', 1);
      el(ctx, 58, 44.5, 4.2, 3.4, '#6c4934');
      rr(ctx, 63, 42, 3, 5, 1.5, '#b9b1a0', '#7c7461', 0.8);
      ln(ctx, [[37, 84], [54, 88], [70, 89]], '#e1bc83', 1.5);
      ln(ctx, [[73, 84], [88, 80]], '#896844', 1.4);
      break;
    }
    case 'metal_workbench': {
      // Industrial bench: bolted top, hazard strip, a vise, a wrench and a parts tray.
      rr(ctx, 16, 22, 96, 84, 7, '#3f464c', '#252b2f', 2);
      rr(ctx, 21, 27, 86, 74, 5, METAL, '#5b666f', 1.4);
      rr(ctx, 25, 31, 78, 66, 3, '#939ca5');
      ctx.strokeStyle = 'rgba(46,56,62,0.26)'; ctx.lineWidth = 1;
      for (let x = 33; x <= 97; x += 12) { ctx.beginPath(); ctx.moveTo(x, 33); ctx.lineTo(x, 95); ctx.stroke(); }
      for (let i = 0; i < 6; i++) rr(ctx, 97, 33 + i * 11, 7, 8, 2, i % 2 ? '#3a3f44' : YELLOW);
      rr(ctx, 28, 36, 14, 20, 3, '#5f6a73', '#333c42', 1.2);
      rr(ctx, 31, 41, 8, 9, 2, '#8f98a1', '#4a535a', 1);
      el(ctx, 35, 58, 5, 3, '#4a535a');
      ln(ctx, [[56, 44], [82, 59]], '#cfd6da', 4.5);
      el(ctx, 54, 42, 4.6, 4.6, '#cfd6da'); el(ctx, 84, 61, 4.6, 4.6, '#cfd6da');
      el(ctx, 54, 42, 2, 2, '#5b666f'); el(ctx, 84, 61, 2, 2, '#5b666f');
      rr(ctx, 56, 72, 30, 18, 3, '#2f3a40', '#1f272b', 1.2);
      rr(ctx, 59, 75, 24, 12, 2, '#8f98a1');
      for (const [x, y] of [[64, 79], [69, 83], [74, 78], [78, 84]] as const) el(ctx, x, y, 1.6, 1.6, '#4a535a');
      ln(ctx, [[28, 91], [49, 91]], '#c5d0ce', 1.4);
      ln(ctx, [[31, 96], [53, 96]], '#455257', 1.3);
      break;
    }
    case 'bar_stool': {
      // Tall stool from above: splayed legs, worn metal ring, red cushioned seat.
      for (const a of [0.6, 2.1, 3.7, 5.2]) {
        el(ctx, 64 + Math.cos(a) * 27, 64 + Math.sin(a) * 26, 5.5, 4.8, '#3a3f44', '#24282c', 1);
      }
      el(ctx, 64, 64, 26, 23, '#3a3f44', '#23272b', 2);
      el(ctx, 64, 62, 24, 21, '#b5563f', '#7d3325', 1.6);
      el(ctx, 64, 60, 18, 15, '#c96e51');
      el(ctx, 60, 57, 6, 4.5, 'rgba(255,232,220,0.22)');
      ctx.strokeStyle = 'rgba(120,48,34,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(64, 62, 15, 12, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      el(ctx, 64, 62, 2.2, 2.2, '#7d3325');
      ctx.beginPath(); ctx.ellipse(64, 62, 23, 20, 0, Math.PI * .15, Math.PI * .85);
      ctx.strokeStyle = '#e4a486'; ctx.lineWidth = 1.4; ctx.stroke();
      el(ctx, 45, 78, 1.8, 1.7, '#9aa4a7');
      break;
    }
    case 'wood_bench': {
      // Slatted bench: backrest band, two plank seat and peg legs.
      for (const x of [30, 98]) rr(ctx, x - 5, 80, 10, 12, 2, '#443223', '#291f18', 1);
      rr(ctx, 14, 26, 100, 18, 5, '#5c4126', '#30251d', 2);
      rr(ctx, 19, 29, 90, 12, 3, '#a3835a', '#6b4d31', 1);
      for (const x of [34, 64, 94]) rr(ctx, x - 3, 25, 6, 19, 1.5, '#4a3626');
      rr(ctx, 16, 45, 96, 34, 5, '#60442d', '#30251d', 2);
      rr(ctx, 21, 48, 86, 28, 3.5, '#b58a59', '#755334', 1.2);
      ln(ctx, [[24, 62], [104, 62]], '#8d6a43', 1.4);
      ln(ctx, [[24, 55], [104, 55]], 'rgba(210,173,122,0.5)', 1);
      for (const [x, y] of [[27, 51], [101, 51], [27, 73], [101, 73]] as const) el(ctx, x, y, 1.4, 1.4, '#d0aa70');
      ln(ctx, [[28, 72], [100, 72]], '#d9b989', 1.3);
      ln(ctx, [[31, 68], [92, 68]], '#916c45', 1.05);
      break;
    }
    case 'stone_steps': {
      // Four shallow stone steps receding upward, each with a lighter front lip.
      const steps: [number, number, number, string, string][] = [
        [12, 88, 104, '#8b887b', '#5d5d54'],
        [18, 68, 92, '#a09d90', '#6a6a60'],
        [24, 48, 80, '#b0ac9d', '#75756a'],
        [30, 28, 68, '#bcb8a9', '#808076'],
      ];
      for (const [x, y, w, fill, line] of steps) {
        rr(ctx, x, y, w, 23, 4, line);
        rr(ctx, x, y, w, 19, 4, fill);
        rr(ctx, x + 4, y + 2, w - 8, 4, 2, 'rgba(255,255,255,0.22)');
      }
      for (const [x, y] of [[40, 96], [70, 76], [96, 58], [52, 56], [84, 38]] as const) el(ctx, x, y, 2.2, 1.6, 'rgba(96,96,88,0.45)');
      break;
    }
    case 'wood_steps': {
      // Pier steps: two stringers plus three nail-fastened plank treads.
      rr(ctx, 10, 18, 9, 96, 3, WOOD_D, '#31241a', 1.5);
      rr(ctx, 109, 18, 9, 96, 3, WOOD_D, '#31241a', 1.5);
      const treads: [number, number, string][] = [[18, 86, '#8a6a44'], [18, 60, '#997a4c'], [18, 34, '#a8885a']];
      for (const [x, y, fill] of treads) {
        rr(ctx, x, y, 92, 24, 3, '#4a3626');
        rr(ctx, x + 2, y + 2, 88, 20, 2.5, fill);
        ln(ctx, [[x + 6, y + 9], [x + 86, y + 9]], 'rgba(74,54,38,0.32)', 1.2);
        for (const nx of [x + 8, x + 82]) { el(ctx, nx, y + 6, 1.4, 1.4, '#d8cdb4'); el(ctx, nx, y + 18, 1.4, 1.4, '#d8cdb4'); }
      }
      break;
    }
    case 'berry_bush': {
      // Layered shrub with red berries and a few purple ones for silhouette depth.
      el(ctx, 64, 74, 50, 34, '#26382c', '#1c2a21', 2);
      const blobs: [number, number, number, number, string][] = [
        [42, 62, 20, 16, '#3b573f'], [64, 52, 24, 18, '#446248'], [88, 64, 20, 16, '#3b573f'],
        [52, 78, 22, 15, '#4c6b4d'], [80, 80, 20, 14, '#456346'], [64, 72, 22, 16, '#52714f'],
      ];
      for (const [x, y, rx, ry, fill] of blobs) el(ctx, x, y, rx, ry, fill, 'rgba(32,46,34,0.7)', 1);
      for (const [x, y, rx, ry] of [[38, 56, 8, 5], [58, 44, 9, 5], [92, 56, 7, 5], [46, 72, 8, 5], [76, 62, 8, 4.5]] as const) {
        el(ctx, x, y, rx, ry, '#6f8f5e', 'rgba(60,84,54,0.5)', 0.8);
      }
      const berries: [number, number, string][] = [
        [46, 58, '#c0392b'], [55, 66, '#d1493a'], [62, 48, '#b8342a'], [70, 58, '#cf4436'],
        [78, 66, '#b8342a'], [54, 80, '#d1493a'], [68, 78, '#c0392b'], [84, 76, '#a83227'],
        [40, 70, '#6b3d6a'], [74, 46, '#6b3d6a'],
      ];
      for (const [x, y, fill] of berries) {
        el(ctx, x, y, 3.6, 3.2, fill, 'rgba(60,22,18,0.45)', 0.8);
        el(ctx, x - 1.1, y - 1.2, 1.2, 0.9, 'rgba(255,214,200,0.6)');
      }
      break;
    }
    case 'thorn_bush': {
      // Dry bramble: angular dark mass, pale thorns, sparse purple fruit.
      pg(ctx, [[20, 82], [30, 56], [50, 40], [66, 30], [86, 42], [104, 62], [100, 88], [78, 98], [46, 96]], '#2f4433');
      pg(ctx, [[28, 80], [38, 60], [56, 48], [72, 40], [88, 52], [96, 72], [86, 88], [60, 92]], '#3d5741');
      for (const [x, y, rx, ry] of [[46, 66, 16, 12], [66, 56, 17, 12], [80, 74, 14, 11], [56, 82, 14, 10]] as const) el(ctx, x, y, rx, ry, '#4a664a', 'rgba(34,48,34,0.7)', 1);
      ctx.strokeStyle = '#c8bfa2'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (const [x, y, a] of [[38, 62, -0.7], [52, 50, -1.1], [74, 44, -0.5], [90, 60, 0.2], [94, 80, 0.8], [66, 90, 1.6], [44, 84, 2.2]] as const) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.stroke();
      }
      for (const [x, y] of [[58, 62], [74, 70], [48, 76]] as const) el(ctx, x, y, 3, 2.8, '#6b3d6a', 'rgba(60,26,58,0.5)', 0.7);
      break;
    }
    case 'duck_throne': {
      // Stepped stone dais, carved wooden back with a crown crest, buttoned cushion.
      rr(ctx, 16, 96, 96, 20, 5, '#8b877a', '#5b5a51', 2);
      rr(ctx, 24, 80, 80, 20, 4, '#a8a294', '#6b6a5f', 2);
      rr(ctx, 30, 12, 68, 74, 10, '#5c4126', '#31241a', 2.2);
      rr(ctx, 35, 17, 58, 62, 8, '#8f6a3c', '#5c442a', 1.4);
      rr(ctx, 44, 30, 40, 7, 2.5, '#d4b66a', '#7a6234', 1);
      pg(ctx, [[47, 30], [51, 20], [57, 28], [64, 17], [71, 28], [77, 20], [81, 30]], '#d9bd77');
      el(ctx, 64, 33.5, 3, 3, '#a83a33', '#6f2420', 0.8);
      rr(ctx, 39, 52, 50, 40, 8, '#6f241f', '#4a1512', 2);
      rr(ctx, 43, 56, 42, 32, 6, '#a83a33', '#712621', 1.2);
      rr(ctx, 46, 58, 36, 12, 4, 'rgba(255,150,130,0.2)');
      for (const [x, y] of [[55, 70], [64, 70], [73, 70], [55, 80], [64, 80], [73, 80]] as const) el(ctx, x, y, 1.6, 1.6, '#6f241f');
      rr(ctx, 24, 50, 12, 42, 4, '#7a5a35', '#4a3626', 1.6);
      rr(ctx, 92, 50, 12, 42, 4, '#7a5a35', '#4a3626', 1.6);
      rr(ctx, 24, 47, 12, 9, 4, '#d4b66a', '#7a6234', 1.2);
      rr(ctx, 92, 47, 12, 9, 4, '#d4b66a', '#7a6234', 1.2);
      for (const [x, y] of [[34, 20], [94, 20], [34, 78], [94, 78]] as const) el(ctx, x, y, 2, 2, '#d4b66a', '#7a6234', 0.7);
      break;
    }
    case 'nest_cluster': {
      // Brooding nest: deep bowl, straw rim, five eggs and a hatched shell.
      el(ctx, 64, 74, 56, 38, '#5b402b', '#33271d', 2);
      el(ctx, 64, 70, 50, 32, '#8a6238', '#5c4126', 2);
      el(ctx, 64, 67, 43, 26, '#4a3626');
      ctx.strokeStyle = '#c59a5e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const a = 0.25 + i * 0.31;
        const x = 64 + Math.cos(a) * 47, y = 70 + Math.sin(a) * 30;
        ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * 7, y + Math.cos(a) * 5); ctx.lineTo(x + Math.sin(a) * 7, y - Math.cos(a) * 5); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(240,214,164,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(64, 70, 40, 24, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      for (const [x, y, r] of [[48, 66, 8], [64, 60, 9], [80, 67, 7.5], [56, 78, 7], [74, 79, 6.5]] as const) {
        el(ctx, x, y, r * 0.74, r, '#f0e6ca', '#ad966d', 1);
        el(ctx, x - 2, y - 3, 1.5, 2.2, 'rgba(255,255,255,0.7)');
      }
      pg(ctx, [[86, 46], [92, 40], [98, 46], [104, 40], [108, 50], [102, 54], [96, 52], [90, 54]], '#efe3c6');
      ctx.strokeStyle = '#ad966d'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(86, 46);
      for (const [x, y] of [[92, 40], [98, 46], [104, 40], [108, 50], [102, 54], [96, 52], [90, 54]] as const) ctx.lineTo(x, y);
      ctx.closePath(); ctx.stroke();
      el(ctx, 34, 52, 8, 4, '#efe6d0', 'rgba(160,146,116,0.7)', 0.8);
      ln(ctx, [[34, 52], [40, 50]], '#c9bda0', 1);
      break;
    }
    case 'crate_stack': {
      // Industrial storage, with the warning stripe employed by static barriers.
      const { edge, yellow, black } = BARRIER_FINISH;
      const crate = (x: number, y: number, w: number, h: number, fill: string) => {
        rr(ctx, x, y, w, h, 3, edge, '#29343b', 1.8);
        rr(ctx, x + 3, y + 3, w - 6, h - 6, 2.5, fill, '#526571', 1.2);
        ln(ctx, [[x + 6, y + 6], [x + w - 6, y + h - 6]], 'rgba(41,56,64,.45)', 2.5);
        ln(ctx, [[x + w - 6, y + 6], [x + 6, y + h - 6]], 'rgba(41,56,64,.45)', 2.5);
        rr(ctx, x + 2, y + 2, w - 4, 4, 2, 'rgba(204,229,235,.16)');
      };
      crate(16, 56, 46, 44, '#627988');
      crate(66, 60, 46, 40, '#69808e');
      crate(38, 18, 50, 40, '#8196a1');
      rr(ctx, 52, 31, 22, 8, 2, black);
      for (const x of [55, 66]) rc(ctx, x, 31, 4, 8, yellow);
      break;
    }
    case 'hay_bale': {
      // Rectangular straw bale with two binder twines, matching the 3D stamp.
      rr(ctx, 28, 46, 72, 36, 5, '#a3813e', '#695430', 1.5);
      rr(ctx, 30, 48, 68, 31, 4, '#d0aa57');
      ctx.strokeStyle = 'rgba(150,116,44,0.5)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const y = 50 + (i % 8) * 3.6, x = 34 + (i % 4) * 15;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + (i % 3) - 1); ctx.stroke();
      }
      for (const x of [48, 80]) rr(ctx, x - 1.2, 46, 2.4, 36, 1, '#74603a');
      break;
    }
    case 'ice_block': {
      // Three translucent frozen crates; snowy top edges keep the stack readable on ice.
      const cube = (x: number, y: number, w: number, h: number, top: string) => {
        pg(ctx, [[x, y + 11], [x + 10, y], [x + w, y], [x + w - 10, y + 11]], top);
        pg(ctx, [[x, y + 11], [x + w - 10, y + 11], [x + w - 10, y + h], [x, y + h]], 'rgba(103,188,208,0.88)');
        pg(ctx, [[x + w - 10, y + 11], [x + w, y], [x + w, y + h - 7], [x + w - 10, y + h]], 'rgba(53,124,151,0.92)');
        ln(ctx, [[x + 3, y + 11], [x + w - 13, y + 11]], 'rgba(240,255,255,0.7)', 2);
        ln(ctx, [[x + 4, y + 16], [x + 4, y + h - 5]], 'rgba(235,255,255,0.45)', 1.6);
        pg(ctx, [[x + 6, y + 5], [x + 15, y + 2], [x + 22, y + 5], [x + 13, y + 8]], 'rgba(255,255,255,0.82)');
      };
      cube(38, 44, 42, 34, 'rgba(174,232,240,0.95)');
      cube(24, 70, 46, 36, 'rgba(154,220,234,0.95)');
      cube(70, 68, 42, 38, 'rgba(188,238,245,0.95)');
      ln(ctx, [[36, 84], [48, 78], [56, 86]], 'rgba(243,255,255,0.6)', 1.4);
      ln(ctx, [[82, 82], [90, 76], [102, 80]], 'rgba(243,255,255,0.6)', 1.4);
      el(ctx, 64, 108, 34, 5, 'rgba(238,250,252,0.75)');
      break;
    }
    case 'ice_crystal': {
      // A low cluster of three ice shards, drawn as flat facets with bright frost rims.
      el(ctx, 64, 101, 43, 15, 'rgba(225,246,250,0.8)');
      const shard = (pts: number[][], face: string, side: string) => {
        pg(ctx, pts, face);
        ln(ctx, [pts[0], pts[1], pts[2]], 'rgba(240,255,255,0.72)', 1.6);
        pg(ctx, [pts[3], pts[4], pts[5], pts[0]], side);
      };
      shard([[45, 84], [38, 54], [50, 26], [58, 50], [58, 84], [51, 92]], '#92dae8', '#3e8faa');
      shard([[84, 86], [92, 44], [84, 18], [74, 48], [70, 86], [76, 94]], '#a6e6ef', '#4a9cb6');
      shard([[66, 96], [64, 62], [72, 42], [82, 66], [84, 94], [75, 100]], '#7fc8dc', '#367f9d');
      for (const [x, y, r] of [[45, 46, 3], [83, 33, 3.4], [71, 63, 2.4]] as const) el(ctx, x, y, r, r * 1.3, '#f4ffff');
      ln(ctx, [[40, 82], [52, 76], [61, 84]], 'rgba(255,255,255,0.6)', 1.6);
      break;
    }
    case 'fighter_jet': {
      // Top-down jet: nose up, swept wings, frost-camo panels and a tiny squadron roundel.
      pg(ctx, [[60, 54], [14, 86], [10, 99], [56, 92], [60, 82]], '#3f4e59');
      pg(ctx, [[68, 54], [114, 86], [118, 99], [72, 92], [68, 82]], '#3f4e59');
      pg(ctx, [[59, 92], [29, 112], [27, 120], [60, 112]], '#394752');
      pg(ctx, [[69, 92], [99, 112], [101, 120], [68, 112]], '#394752');
      pg(ctx, [[64, 6], [72, 32], [75, 90], [69, 118], [59, 118], [53, 90], [56, 32]], '#5d6d78');
      pg(ctx, [[64, 10], [68, 34], [70, 88], [64, 114], [62, 34]], '#7d8d97');
      pg(ctx, [[57, 40], [64, 44], [64, 64], [55, 60]], '#485761');
      pg(ctx, [[71, 40], [64, 44], [64, 64], [73, 60]], '#485761');
      el(ctx, 64, 52, 7.5, 15, '#243742');
      el(ctx, 62, 48, 3.4, 7, '#93c7d6');
      rr(ctx, 44, 78, 8, 15, 2, '#2b363e'); rr(ctx, 76, 78, 8, 15, 2, '#2b363e');
      el(ctx, 64, 118, 9, 4, '#b25c32'); el(ctx, 64, 120, 5, 2.5, '#ffcf7d');
      // Snow-patched panels and the wing markings.
      for (const x of [28, 90]) {
        pg(ctx, [[x, 76], [x + 12, 70], [x + 18, 76], [x + 6, 82]], 'rgba(232,244,246,0.78)');
        el(ctx, x + 10, 87, 6, 5, '#e9eef0');
        el(ctx, x + 10, 87, 3.6, 3, '#c0392b');
        el(ctx, x + 10, 87, 1.6, 1.4, '#f4f6f5');
      }
      ln(ctx, [[57, 74], [57, 104]], 'rgba(226,240,243,0.55)', 2);
      ln(ctx, [[71, 74], [71, 104]], 'rgba(226,240,243,0.55)', 2);
      break;
    }
    case 'lava_pool': {
      // Molten pocket: charred basalt rim, radial heat gradient and floating crust plates.
      el(ctx, 64, 64, 56, 43, 'rgba(255,112,38,0.16)');
      pg(ctx, [[14, 62], [28, 38], [52, 27], [80, 31], [106, 45], [116, 68], [101, 90], [72, 102], [40, 96], [22, 81]], '#2a211c');
      const heat = ctx.createRadialGradient(64, 62, 4, 64, 64, 52);
      heat.addColorStop(0, '#ffe79a');
      heat.addColorStop(0.34, '#ffab36');
      heat.addColorStop(0.68, '#e9551c');
      heat.addColorStop(1, '#8b2c12');
      pg(ctx, [[24, 63], [37, 44], [58, 36], [82, 40], [102, 52], [108, 69], [95, 84], [70, 94], [44, 88], [30, 78]], heat);
      for (const [x, y, w, h, a] of [[44, 55, 15, 10, -0.3], [76, 49, 18, 11, 0.4], [90, 74, 13, 9, -0.2], [54, 82, 17, 9, 0.25]] as const) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        rr(ctx, -w / 2, -h / 2, w, h, 2.5, '#3f2921', '#1d1512', 1);
        ctx.restore();
      }
      ln(ctx, [[32, 65], [46, 57], [58, 64], [74, 54], [88, 62], [101, 66]], '#ffd571', 2.2);
      ln(ctx, [[48, 84], [60, 76], [72, 83], [85, 76]], '#ffc45c', 1.6);
      for (const [x, y, r] of [[46, 71, 2.4], [68, 68, 2], [83, 57, 2.2], [60, 46, 1.8]] as const) el(ctx, x, y, r, r, '#fff2b2');
      break;
    }
    case 'lava_fissure': {
      // Narrow eruption crack with a basalt lip, brighter core and a few escaping sparks.
      el(ctx, 64, 62, 58, 27, 'rgba(255,110,38,0.14)');
      pg(ctx, [[13, 74], [31, 50], [53, 45], [76, 36], [101, 42], [117, 60], [103, 75], [76, 69], [52, 80], [28, 85]], '#2b211c');
      const crack = ctx.createRadialGradient(64, 60, 2, 64, 62, 48);
      crack.addColorStop(0, '#fff0a6');
      crack.addColorStop(0.45, '#ff9b2e');
      crack.addColorStop(1, '#a83214');
      pg(ctx, [[25, 69], [39, 54], [57, 50], [76, 43], [98, 49], [107, 61], [93, 70], [72, 64], [51, 73], [33, 78]], crack);
      ln(ctx, [[29, 68], [43, 57], [58, 61], [76, 51], [94, 59], [104, 61]], '#fff0a6', 2.4);
      for (const [x, y, w] of [[37, 76, 10], [64, 43, 12], [87, 71, 9]] as const) {
        pg(ctx, [[x, y], [x + w / 2, y - 7], [x + w, y + 1], [x + w / 2, y + 4]], '#3d2a22');
      }
      for (const [x, y] of [[48, 46], [69, 66], [91, 45], [101, 72]] as const) el(ctx, x, y, 2, 2, '#ffd77a');
      break;
    }
  }
}

/** 所有程序化道具种类（供审查图 / 预览页枚举，顺序即分组顺序）。 */
export const SCENERY_KINDS: SceneryProp['kind'][] = [
  'delivery_truck', 'pickup_truck', 'dump_truck', 'container_truck', 'flatbed',
  'rowboat', 'fishing_boat', 'speedboat',
  'barrels', 'bollard', 'crane', 'crate_stack', 'hay_bale',
  'fountain', 'duck_king_statue', 'billboard', 'vending_machine', 'ice_beacon', 'king_vault_gate',
  'wood_table', 'wood_bench', 'bar_stool', 'metal_workbench',
  'stone_steps', 'wood_steps', 'duck_throne', 'nest_cluster', 'egg_nest',
  'berry_bush', 'thorn_bush', 'potted_flower',
  'ice_block', 'ice_crystal', 'fighter_jet', 'lava_pool', 'lava_fissure',
  'bed', 'table_map_cup', 'table_field_kit', 'wood_chair', 'bedside_cabinet',
];

export const BARRIER_FINISH = { metal: '#617b8e', edge: '#364956', yellow: '#f5cf36', black: '#222931' };
export const LOOT_BOX_FINISH = { wood: '#98815e', lid: '#b29a70', trim: '#5a4b39', lock: '#d9c9a1' };

export const STORAGE_RACK_FINISH = {
  back: '#3a444a', top: '#c5d1d2', shelf: '#6f828b', edge: '#bfccd0', brace: '#35444f', grid: '#283237',
};
export const STORAGE_RACK_STOCK = [
  { u: -.333, v: .065, width: .13, depth: .39, height: 7, color: '#b98b4e' },
  { u: -.057, v: .245, width: .16, depth: .33, height: 5.5, color: '#3f6f8c' },
  { u: .257, v: .112, width: .09, depth: .47, height: 9, color: '#d8d2c4' },
] as const;
export const VENDING_FINISH = { body: '#9c3a2f', frame: '#b7c5c8' };
export const VENDING_STOCK_COLORS = ['#cf735c', '#e8c563', '#73b7ab'] as const;

export function drawStorageFloorMarks(ctx: CanvasRenderingContext2D, floor: Floor) {
  if (!floor.roofed || !/仓|分拣车间|军械厅/.test(floor.name) || floor.w < 100 || floor.h < 100) return;
  const horizontal = floor.w >= floor.h;
  const length = (horizontal ? floor.w : floor.h) - 68;
  const offset = Math.min(32, (horizontal ? floor.h : floor.w) * .13);
  ctx.save();
  ctx.translate(floor.x + floor.w / 2, floor.y + floor.h / 2);
  if (!horizontal) ctx.rotate(Math.PI / 2);
  ctx.strokeStyle = 'rgba(86,76,48,.19)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (const y of [-offset, offset]) {
    ctx.moveTo(-length / 2, y);
    ctx.lineTo(length / 2, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(241,209,110,.63)';
  ctx.lineWidth = 2;
  ctx.setLineDash([22, 10]);
  ctx.stroke();
  ctx.restore();
}

export function paintParkSign(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#42656d';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#f1cb89';
  ctx.fillRect(width * .02, height * .045, width * .96, height * .91);
  ctx.fillStyle = '#743f52';
  ctx.fillRect(width * .055, height * .115, width * .89, height * .77);
  ctx.strokeStyle = '#f1cb89';
  ctx.lineWidth = height * .025;
  ctx.setLineDash([height * .07,height * .045]);
  ctx.strokeRect(width * .079, height * .178, width * .842, height * .644);
  ctx.setLineDash([]);
  const bearX = width * .32, wheelX = width * .69, centerY = height * .50;
  const cream = '#fff2cc', plum = '#743f52';
  for (const side of [-1, 1]) el(ctx, bearX + side * height * .18, centerY - height * .16, height * .10, height * .10, cream);
  el(ctx, bearX, centerY + height * .04, height * .25, height * .24, cream);
  el(ctx, bearX, centerY + height * .10, height * .12, height * .082, '#e8b47f');
  for (const side of [-1, 1]) el(ctx, bearX + side * height * .087, centerY + height * .01, height * .022, height * .027, plum);
  el(ctx, bearX, centerY + height * .078, height * .04, height * .026, plum);
  const radius = height * .23;
  for (const side of [-1, 1]) ln(ctx, [[wheelX, centerY], [wheelX + side * radius * .68, centerY + radius * 1.27]], cream, height * .045);
  el(ctx, wheelX, centerY, radius, radius, 'transparent', cream, height * .032);
  for (let i = 0; i < 8; i++) {
    const angle = i * TAU / 8, x = wheelX + Math.cos(angle) * radius, y = centerY + Math.sin(angle) * radius;
    ln(ctx, [[wheelX, centerY], [x, y]], '#e8b47f', height * .022);
    rr(ctx, x - height * .039, y - height * .03, height * .078, height * .07, height * .02, cream);
  }
  el(ctx, wheelX, centerY, height * .044, height * .044, cream);
}

function drawParkProp(ctx: CanvasRenderingContext2D, p: SceneryProp) {
  const toy = p.kind === 'park_toy_stall';
  ctx.save();
  ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.scale(p.scale,p.scale);
  if (p.kind === 'park_welcome_sign') {
    rr(ctx, -73, -13, 146, 26, 6, '#72504c');
    ctx.save();
    ctx.translate(-79, -32);
    paintParkSign(ctx, 158, 50);
    ctx.restore();
  } else if (p.kind === 'park_icecream_cart') {
    rr(ctx, -58, -28, 116, 57, 12, '#d48a9d');
    rr(ctx, -51, -20, 99, 37, 9, '#a8cbb8');
    for (const x of [-34,37]) for(const y of [-25,25]) el(ctx,x,y,8,5,'#624e5e');
    el(ctx, 18, 0, 34, 34, '#fff0c7', '#ce8497', 3);
    for (let i=0;i<4;i++) {
      const a=i*Math.PI/2;
      ctx.beginPath(); ctx.moveTo(18,0); ctx.arc(18,0,32,a,a+.52); ctx.closePath();
      ctx.fillStyle='#dc83a1';ctx.fill();
    }
    el(ctx,18,0,5,5,'#f4ba73');
  } else {
    const accent = toy ? '#77a6ad' : '#dd8898';
    rr(ctx, -59, -34, 118, 67, 7, '#ad785e');
    rr(ctx, -58, -36, 116, 47, 6, '#f6deb1');
    for (let i=0;i<5;i++) rr(ctx,-55+i*23,-35,12,47,4,accent);
    rr(ctx, -53, 17, 106, 17, 5, accent);
    for (let i=0;i<5;i++) el(ctx,-41+i*20,22,6,5,i%2?'#f9d974':'#a77282');
  }
  ctx.restore();
}

/** 绘制单件道具：深色底座投影 + 主体（与游戏其它物体一致的投影画法）。 */
export function drawScenery(ctx: CanvasRenderingContext2D, p: SceneryProp, time = 0) {
  if (drawMeadowProp(ctx,p,time)) return;
  if (p.kind.startsWith('harbor_') || p.kind.startsWith('plant_') || p.kind === 'pyramid_portal') {
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.scale(p.scale,p.scale);
    switch (p.kind) {
      case 'harbor_freighter':
        rr(ctx,-241,-66,482,132,53,'#425760','#e0d0a5',3);
        rr(ctx,-224,-52,448,104,34,'#a99070','#9e5d48',4);
        rr(ctx,-172,-38,87,76,9,'#ded6bc','#536363',4);
        rr(ctx,-106,-27,16,54,3,'#425c63');
        for (let i=0;i<4;i++) for (const y of [-41,4]) {
          rr(ctx,-70+i*65,y,57,35,4,['#a96e54','#688a91','#c2a364','#978169'][i],'#d4c5a2',2);
          for (const dx of [9,21,33,45]) ln(ctx,[[-70+i*65+dx,y+3],[-70+i*65+dx,y+32]],'#ac9a79',1);
        }
        ln(ctx,[[-130,48],[-148,105]],'#d9c79a',4); ln(ctx,[[153,48],[132,108]],'#d9c79a',4);
        break;
      case 'harbor_beacon':
        el(ctx,0,0,31,31,'#a46052','#e5c7a0',4);
        el(ctx,0,0,21,21,'#dbc5a3','#8d5d49',4);
        el(ctx,0,0,13,13,'#ffdc8c','#725c4b',2);
        break;
      case 'harbor_gantry':
        for (const dx of [-111,111]) for (const dy of [-43,43]) rr(ctx,dx-15,dy-14,30,28,5,'#b68555','#665f52',2);
        for (const y of [-43,43]) rr(ctx,-127,y-6,254,12,5,'#c7a16c','#836c53',2);
        rr(ctx,13,-53,31,106,5,'#9e805e','#e4c598',2);
        break;
      case 'plant_stack':
        el(ctx,0,0,34,34,'#b17b63','#d9b389',4);
        el(ctx,0,0,22,22,'#654e45','#c19677',4);
        for (let i=0;i<3;i++) {
          const f=(time*.24+i/3)%1;
          el(ctx,4+24*f,-8*f,13+8*f,11+6*f,'rgba(129,128,121,'+(.32*(1-f))+')');
        }
        break;
      case 'plant_console':
        rr(ctx,-40,-21,80,42,6,'#887658','#514638',2);
        rr(ctx,-32,-15,64,16,4,'#416861','#b7ce9f',2);
        for (const x of [-23,-12,0,12,23]) el(ctx,x,10,4,4,x===0?'#d48f65':'#d6c08d');
        break;
      case 'pyramid_portal':
        for (const dx of [-64,64]) rr(ctx,dx-10,-16,20,32,4,'#dfb777','#8d6746',2);
        for (let i=0;i<3;i++) rr(ctx,-54-i*3,10+i*9,108+i*6,8,3,'#cba272','#ecce94',1);
        break;
    }
    ctx.restore();
    return;
  }
  if (p.kind === 'park_snack_stall' || p.kind === 'park_toy_stall' ||
      p.kind === 'park_icecream_cart' || p.kind === 'park_welcome_sign') {
    drawParkProp(ctx,p);
    return;
  }
  const land = {
    large_radar_dish: ['#8ea7a7', 74, 72],
    frost_watchtower: ['#7b7871', 39, 39], frost_bunker: ['#9eaeaf', 62, 46], gunship_helicopter: ['#697767', 58, 64],
    hatchery_fuel_pumps: ['#877c52', 65, 23], hatchery_fuel_shop: ['#a19865', 85, 57],
    factory_conveyor: ['#8f785b', 72, 24], factory_press: ['#987660', 44, 35], factory_switchboard: ['#625f52', 34, 22],
    pyramid_plush:['#d6a661',84,84], sphinx_plush:['#cda37e',90,37], cactus_plush:['#739b64',17,12], palm_plush:['#709159',23,23],
    oasis_tent:['#d88c76',40,32], plush_toy_bear:['#d6938c',35,31], plush_toy_fish:['#92b9ad',49,24], cotton_candy:['#e6aebe',19,19],
    park_ghost_portal:['#604367',96,25], park_roller_coaster:['#77c7b8',250,70],
    candy_stand:['#cf91ae',27,24], plush_ferris:['#e7b1c3',86,25], plush_carousel:['#e7b1c3',62,49],
    sand_dune_plush:['#e8bc7e',92,44], toy_train_shelf:['#7c8890',83,83], toy_train_plush:['#a55e64',58,14], desert_market:['#d29171',61,34], obelisk_plush:['#d1a470',19,19],
    plush_target:['#f1ead8',32,12], tire_stack_plush:['#4a4a47',40,25],
    windmill_plush:['#f1e6cf',52,52], scarecrow_duck:['#f6efe0',26,22],
    plush_anchor:['#5f7f92',58,50], dock_light_string:['#6b5a45',70,12], plush_crucible:['#4d423d',48,44], gear_cluster:['#6b5a45',44,14], plush_snowman:['#f3f6f9',42,34], ice_duck:['#a8d4ea',30,26], plush_tower:['#7fc8dc',26,26], plush_brazier:['#4a4640',22,20], plush_giant_egg:['#f6e7bd',46,40], plush_mushroom_house:['#c9483f',44,38], plush_camel:['#dba867',60,24], pot_stack:['#c9744a',42,36], plush_bouncy_castle:['#f8e2b8',80,65], balloon_arch:['#e88fa8',88,13],
    golden_duck_fountain:['#e2d3b4',88,70], royal_carriage:['#f4e3bd',66,36],
  } as const;
  const landmark = land[p.kind as keyof typeof land];
  if (landmark) {
    const [color, w, h] = landmark;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.scale(p.scale,p.scale);
    if (p.kind === 'park_ghost_portal') {
      for (const side of [-1, 1]) {
        el(ctx,side*91,0,36,21,'#50305e');
        el(ctx,side*65,-3,14,18,'#995482');
        el(ctx,side*73,-12,13,7,'#ffba86');
        el(ctx,side*70,-12,3,5,'#3a2848');
      }
      ln(ctx,[[-74,-5],[-45,-18],[-13,-23],[19,-19],[47,-15],[76,-4]],'#995482',9);
      for(const dx of [-40,-17,10,34]) pg(ctx,[[dx-5,-15],[dx+6,-14],[dx+1,-5]],'#eadcb9');
    } else if (p.kind === 'park_roller_coaster') {
      for(const side of [-COASTER_GAUGE,COASTER_GAUGE]) {
        const rail=COASTER_TRACK.map((k):[number,number]=>[k.x+k.nx*side,k.y+k.ny*side]);
        rail.push(rail[0]);
        ln(ctx,rail,'#66526d',8);
        ln(ctx,rail,'#a8d1be',3.6);
      }
      for(const k of COASTER_SLEEPERS) {
        const vx=-Math.sin(k.yaw)*13,vy=Math.cos(k.yaw)*13;
        ln(ctx,[[k.x-vx,k.y-vy],[k.x+vx,k.y+vy]],'#eac19d',2.4);
      }
      for(let i=COASTER_CARS-1;i>=0;i--){
        const car=coasterTrain(time,i), color=['#df9788','#86c2b3','#c9a2c3'][i];
        ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.yaw);
        rr(ctx,-13,-10.8,26,21.6,5,color,'#573e53',1.6);
        rr(ctx,-8,-6,10,12,3,'#745361');
        rr(ctx,5,-8.5,8,17,4,'#efd4a6');
        if(i===0)el(ctx,14,0,4.5,4,'#e8a564');
        ctx.restore();
      }
    } else if (p.kind === 'pyramid_plush') {
      pg(ctx,[[-w,-h],[w,-h],[w,h]],color);
      pg(ctx,[[-w,-h],[-w,h],[w,h]],'#a9784f');
      ln(ctx,[[-w,-h],[w,h]],'#f9dfb1',2);
    } else if (p.kind === 'sand_dune_plush') {
      drawSandDune(ctx);
    } else if (p.kind === 'sphinx_plush') {
      drawSphinx(ctx);
    } else if (p.kind === 'toy_train_shelf' || p.kind === 'toy_train_plush') {
      const shelf = p.kind === 'toy_train_shelf';
      const loop = p.railLoop;
      if (shelf) {
        rr(ctx, -83, -83, 166, 166, 12, '#afada2');
        for (const radius of [54, 65]) el(ctx, 0, 0, radius, radius, '#0000', '#c38e57', 3);
      } else if (!loop) el(ctx, 1, 3, 56, 11, 'rgba(73,45,58,.24)');
      for (let i=0; i<TOY_TRAIN_COLORS.length; i++) {
        const a = time*.36-i*.36;
        const pose = loop ? parkRailPose(loop, time * 36 + loop.straight - i * 23 * p.scale) : undefined;
        ctx.save();
        ctx.translate(pose ? pose.x / p.scale : shelf ? Math.cos(a)*60 : toyTrainCarX(i),
          pose ? pose.y / p.scale : shelf ? Math.sin(a)*60 : 0);
        if (pose) ctx.rotate(pose.angle);
        else if (shelf) ctx.rotate(a+Math.PI/2);
        if (!shelf) {
          if (i < TOY_TRAIN_COLORS.length - 1) rr(ctx,-15,-1.5,8,3,1,'#50454d');
          for (const side of [-1, 1]) for (const axle of [-5, 5])
            el(ctx,axle,side*7.3,2.9,2.4,'#514853');
        }
        rr(ctx,-9,-7,18,14,3,TOY_TRAIN_COLORS[i],shelf ? undefined : '#f2d2af',1);
        if (i===0) {
          rr(ctx,-7,-5,12,10,3,'#eccd9a');
          el(ctx,5,0,3,3,'#483c4a');
        } else if (i<3) {
          const fur=i===1?'#9f684d':'#faf0db';
          el(ctx,1,0,4,5,fur);
          for (const side of [-1,1]) el(ctx,-2,side*4,i===1?2:4,1.8,fur);
        } else if (i===3) rr(ctx,-4,-4,8,8,1,'#f8e9ab');
        else el(ctx,0,0,4.5,4.5,'#eeadbd');
        ctx.restore();
      }
    } else if (p.kind === 'plush_target') {
      // Top-down: the bullseye stands upright, so from above it is a thin band
      // over the post base. Draw the base plus the ring edges seen edge-on.
      el(ctx, 0, 0, 18, 18, '#7d6b55', '#5c4e3f', 2);
      rr(ctx, -32, -6, 64, 12, 5, '#f1ead8', '#8a7a66', 2);
      rr(ctx, -23, -4, 46, 8, 3, '#d9584a');
      rr(ctx, -14, -3, 28, 6, 2, '#f1ead8');
      rr(ctx, -6, -2, 12, 4, 2, '#e9b93f');
      for (const dx of [-22, 22]) el(ctx, dx, 0, 7, 5, '#f1ead8', '#8a7a66', 1.5);
    } else if (p.kind === 'tire_stack_plush') {
      el(ctx, 2, 5, 44, 28, 'rgba(40,38,34,.24)');
      el(ctx, -14, 0, 25, 25, '#4a4a47', '#2f2f2c', 2);
      el(ctx, -14, 0, 15, 15, '#c9b98d', '#8f8363', 2);
      el(ctx, 22, 6, 22, 22, '#66665f', '#3c3c39', 2);
      el(ctx, 22, 6, 13, 13, '#c9b98d', '#8f8363', 2);
    } else if (p.kind === 'windmill_plush') {
      // 俯视：塔身是一圈圈收窄的同心圆，帆叶从正上方看只剩四道细长条。
      el(ctx, 2, 6, 58, 34, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 56, 56, '#b9a783', '#8f8162', 2);
      el(ctx, 0, 0, 48, 48, '#f1e6cf', '#b7a888', 2);
      el(ctx, 0, 0, 40, 40, '#e2a6ae', '#b98088', 2);
      el(ctx, 0, 0, 32, 32, '#f1e6cf', '#b7a888', 2);
      el(ctx, 0, 0, 22, 22, '#d9584a', '#a84338', 2);
      el(ctx, 0, 0, 8, 8, '#e9b93f', '#b98d2a', 1.5);
      for (let i=0; i<4; i++) {
        const a = time*.55 + i*Math.PI/2;
        ctx.save(); ctx.rotate(a);
        rr(ctx, 14, -8, 70, 16, 4, i%2 ? '#f6efe0' : '#f3e3c2', '#a8977a', 1.5);
        rr(ctx, 12, -2.5, 76, 5, 2, '#8d6b4a');
        ctx.restore();
      }
    } else if (p.kind === 'scarecrow_duck') {
      el(ctx, 2, 4, 28, 18, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 22, 22, '#d9b865', '#a88a3d', 2);
      el(ctx, 0, 0, 14, 14, '#c7a552', '#a88a3d', 1.5);
      rr(ctx, -31, -3, 62, 6, 3, '#8d6b4a');
      el(ctx, 0, 2, 15, 15, '#f6efe0', '#b7a888', 2);
      el(ctx, 0, 2, 21, 21, '#d9b865', '#a88a3d', 2);
      el(ctx, 0, 2, 13, 13, '#c7a552', '#a88a3d', 1.5);
      rr(ctx, -4, 14, 8, 12, 3, '#e9a23f');
    } else if (p.kind === 'plush_crucible') {
      el(ctx, 2, 5, 50, 44, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 46, 44, '#8f6f5c', '#745c52', 2);
      el(ctx, 0, -3, 40, 37, '#4d423d', '#745c52', 2);
      el(ctx, 0, -5, 34, 30, '#ff7b2e');
      el(ctx, 0, -6, 22, 19, '#ffb347');
      el(ctx, 0, -7, 10, 9, '#ffe9a8');
    } else if (p.kind === 'gear_cluster') {
      el(ctx, 2, 4, 46, 16, 'rgba(73,45,58,.24)');
      rr(ctx, -42, -13, 84, 26, 5, '#6b5a45', '#745c52', 2);
      for (const [cx, cy, r] of [[-17, -4, 20], [13, -20, 15], [30, -2, 10]]) {
        el(ctx, cx, cy, r, r, '#8d9499', '#5d6469', 2);
        el(ctx, cx, cy, r * .55, r * .55, '#5d6469');
        el(ctx, cx, cy, r * .25, r * .25, '#c9a96e');
      }
    } else if (p.kind === 'plush_snowman') {
      el(ctx, 2, 5, 44, 36, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 42, 34, '#dfe7ee', '#b9c6d2', 2);
      for (const side of [-1, 1]) ln(ctx, [[side * 20, 0], [side * 42, -6]], '#6b5a45', 4);
      el(ctx, 0, 0, 29, 29, '#f3f6f9', '#b9c6d2', 2);
      el(ctx, 0, -2, 21, 21, '#f3f6f9', '#b9c6d2', 2);
      el(ctx, 0, -4, 16, 16, '#c9483f');
      el(ctx, 0, -5, 11, 11, '#4a4640', '#2f2c29', 2);
      el(ctx, 0, -5, 5, 5, '#c9483f');
      pg(ctx, [[-4, 12], [4, 12], [0, 30]], '#e8843a');
      for (const dx of [-6, 6]) el(ctx, dx, 8, 2.4, 2.4, '#3a3a3c');
    } else if (p.kind === 'ice_duck') {
      el(ctx, 2, 4, 32, 28, 'rgba(73,45,58,.24)');
      rr(ctx, -31, -27, 62, 54, 6, '#7fb4cf', '#5b8ea8', 2);
      rr(ctx, -25, -21, 50, 42, 5, '#a8d4ea', '#5b8ea8', 2);
      rr(ctx, -20, -17, 40, 34, 5, '#d6eef8', '#5b8ea8', 2);
      el(ctx, -2, 0, 20, 16, '#a8d4ea', '#5b8ea8', 2);
      pg(ctx, [[-16, -6], [-30, 0], [-16, 6]], '#d6eef8');
      el(ctx, 12, 2, 10, 10, '#a8d4ea', '#5b8ea8', 2);
      rr(ctx, 20, -2, 11, 8, 3, '#f2b23e', '#b9822a', 1.5);
      el(ctx, 14, 8, 2.2, 2.2, '#2f3b46');
    } else if (p.kind === 'plush_tower') {
      el(ctx, 2, 5, 34, 30, 'rgba(73,45,58,.24)');
      rr(ctx, -28, -26, 56, 52, 6, '#8a857a', '#6f6a5f', 2);
      el(ctx, 0, -2, 24, 24, '#7fc8dc', '#5b8ea8', 2);
      el(ctx, 0, -4, 26, 26, '#4d5861', '#39424a', 2);
      el(ctx, 0, -5, 20, 20, '#c9483f', '#9b352e', 2);
      el(ctx, 0, -6, 6, 6, '#ffd989', '#c9a24a', 1.5);
    } else if (p.kind === 'plush_brazier') {
      el(ctx, 2, 4, 24, 21, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 22, 20, '#4a4640', '#2f2c29', 2);
      el(ctx, 0, -1, 19, 17, '#6b665e');
      el(ctx, 0, -2, 16, 14, '#e26e3d');
      el(ctx, 0, -3, 10, 9, '#ffb347');
      el(ctx, 0, -4, 5, 4.5, '#ffe9a8');
    } else if (p.kind === 'plush_giant_egg') {
      // 俯视：草巢圈 + 蛋身（高度让蛋心往北偏一点）+ 斑点 + 蛋顶裂缝 + 巢里两颗小蛋。
      el(ctx, 2, 6, 62, 46, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 58, 43, '#6b4f33', '#4f3a25', 2);
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9 + .35;
        el(ctx, Math.cos(a) * 48, Math.sin(a) * 34, 8, 5.5, i % 2 ? '#957047' : '#b08a55');
      }
      el(ctx, 0, -6, 37, 34, '#e0c995', '#b89f6a', 2);
      el(ctx, 0, -10, 33, 30, '#f6e7bd');
      for (const [dx, dy, r] of [[-14, -14, 5], [4, 6, 6], [18, -2, 6], [-18, 10, 5]]) {
        el(ctx, dx, dy, r, r * .8, '#c8995a');
      }
      paintEggEye(ctx, time);
      el(ctx, -41, 20, 9, 8, '#fbf2d8', '#c9b98d', 1.5);
      el(ctx, 39, 22, 8, 7, '#fbf2d8', '#c9b98d', 1.5);
    } else if (p.kind === 'plush_mushroom_house') {
      // 俯视：红伞盖几乎盖住整座屋身，只在南侧露出一圈菌柄底边和门；伞盖顶上是烟囱。
      el(ctx, 2, 6, 46, 40, 'rgba(73,45,58,.24)');
      el(ctx, 0, 8, 34, 30, '#dccdb0', '#b8a888', 2);
      rr(ctx, -9, 26, 18, 14, 4, '#7a5a3a', '#5a4229', 1.5);
      el(ctx, 0, -4, 47, 41, '#a63a33', '#7f2a25', 2);
      el(ctx, 0, -6, 44, 38, '#c9483f');
      for (const [dx, dy, r] of [[22, -14, 9], [-24, -10, 8], [4, 6, 7], [-12, 8, 6], [26, 8, 6]]) {
        el(ctx, dx, dy, r, r * .8, '#fbf3e4');
      }
      el(ctx, 0, -6, 11, 10, '#dccdb0', '#8a7a66', 2);
      el(ctx, 0, -6, 6, 5.5, '#8a7a66');
    } else if (p.kind === 'plush_camel') {
      // 俯视：驼身 + 两个驼峰 + 东侧伸出的脖子和脑袋 + 两侧驮包 + 尾巴。
      el(ctx, 2, 6, 60, 22, 'rgba(73,45,58,.24)');
      el(ctx, -12, 0, 40, 18, '#dba867', '#a97b45', 2);
      el(ctx, -30, 0, 13, 12, '#cf9a5c', '#a97b45', 1.5);
      el(ctx, 2, 0, 13, 12, '#cf9a5c', '#a97b45', 1.5);
      for (const side of [-1, 1]) el(ctx, -14, side * 18, 15, 6, '#4f7c8c', '#385c69', 1.5);
      el(ctx, 38, 0, 9, 8, '#dba867', '#a97b45', 1.5);
      el(ctx, 48, 0, 12, 9, '#dba867', '#a97b45', 2);
      el(ctx, 57, 0, 5, 5, '#c08f52');
      el(ctx, 50, 6, 2.4, 2.4, '#3b2a1c');
      el(ctx, -55, 0, 3, 4, '#c08f52');
    } else if (p.kind === 'pot_stack') {
      // 俯视：木托盘 + 三只大罐 + 两只摞在罐口上的小罐 + 一只蓝釉小罐。
      el(ctx, 2, 6, 42, 36, 'rgba(73,45,58,.24)');
      rr(ctx, -40, -34, 80, 68, 5, '#8f7049', '#6e5638', 2);
      for (const dx of [-30, 0, 30]) rr(ctx, dx - 4, -35, 8, 70, 2, '#6e5638');
      const pot = (dx: number, dy: number, r: number, paint: string) => {
        el(ctx, dx, dy, r, r, paint, '#8a4a2c', 1.5);
        el(ctx, dx, dy, r * .74, r * .74, '#f0c869');
        el(ctx, dx, dy, r * .52, r * .52, '#eab893', '#8a4a2c', 1.2);
        el(ctx, dx, dy, r * .32, r * .32, '#5b3524');
      };
      pot(-22, -14, 15, '#c9744a');
      pot(20, -16, 14, '#dd8f62');
      pot(-4, 14, 14.5, '#a85a38');
      pot(-22, -14, 11.5, '#dd8f62');
      pot(-4, 14, 11, '#c9744a');
      pot(28, 20, 10, '#4f7c8c');
    } else if (p.kind === 'plush_bouncy_castle') {
      // 俯视：奶油色底座 + 粉色弹跳面 + 四角塔楼的锥顶 + 中央主楼的尖顶和朝南的拱门。
      el(ctx, 2, 6, 82, 66, 'rgba(73,45,58,.24)');
      rr(ctx, -80, -65, 160, 130, 12, '#f8e2b8', '#e6c99a', 2);
      rr(ctx, -73, -58, 146, 116, 8, '#f4a9bd');
      rr(ctx, -82, -67, 164, 134, 12, '#0000', '#e88fa8', 3);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        el(ctx, sx * 62, sy * 46, 18, 18, sx * sy > 0 ? '#8fc4d8' : '#f6d67a', '#5f4d6e', 1.5);
        el(ctx, sx * 62, sy * 46, 11, 11, '#e88fa8');
        el(ctx, sx * 62, sy * 46, 4, 4, '#f6d67a');
      }
      rr(ctx, -33, -37, 66, 58, 6, '#b9a2e0', '#9c84cc', 2);
      el(ctx, 0, -8, 42, 38, '#e88fa8', '#d1708e', 2);
      el(ctx, 0, -8, 26, 23, '#f4a9bd');
      el(ctx, 13, -8, 10, 6, '#f6d67a', '#e0b654', 1.5);
      rr(ctx, -22, 18, 44, 10, 4, '#5f4d6e');
    } else if (p.kind === 'balloon_arch') {
      // 俯视：两根立柱的配重 + 九只气球排成的一道拱（俯视只看得见一排彩球）。
      el(ctx, 2, 6, 88, 13, 'rgba(73,45,58,.24)');
      for (const side of [-1, 1]) {
        rr(ctx, side * 74 - 11, -11, 22, 22, 5, '#b08a5c', '#8f7049', 1.5);
        el(ctx, side * 74, 0, 5, 5, '#d8bd91');
      }
      const balloons = ['#e88fa8', '#8fc4d8', '#f6d67a', '#a8d5a2', '#b9a2e0'];
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        el(ctx, -74 + 148 * t, i % 2 ? 3 : -3, 14, 13, balloons[i % balloons.length], '#745c52', 1.5);
      }
    } else if (p.kind === 'golden_duck_fountain') {
      // 俯视：三层石阶 + 椭圆水池 + 中央小盆 + 戴王冠的金鸭（朝南）+ 四道水柱落点的涟漪。
      el(ctx, 2, 6, 90, 72, 'rgba(73,45,58,.24)');
      el(ctx, 0, 0, 88, 70, '#b09a72', '#8f7c58', 2);
      el(ctx, 0, 0, 84, 66, '#8a9a70');
      el(ctx, 0, 0, 76, 59, '#cfc0a0', '#a4916c', 2);
      el(ctx, 0, 0, 67, 50, '#4a9fa3');
      el(ctx, 0, 0, 59, 42, '#7cc0be');
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        el(ctx, Math.cos(a) * 32, Math.sin(a) * 32, 9, 9, '#0000', '#cbede4', 2);
      }
      el(ctx, 0, 0, 37, 37, '#e2d3b4', '#a4916c', 2);
      el(ctx, 0, 0, 32, 32, '#4a9fa3');
      el(ctx, 0, -12, 36, 35, '#f2c144', '#c88f2a', 2);
      el(ctx, 0, -40, 12, 9, '#c88f2a');
      for (const side of [-1, 1]) {
        el(ctx, side * 30, -8, 8, 17, '#ffe07a', '#c88f2a', 1.5);
        el(ctx, side * 16, 22, 8, 7, '#c88f2a');
      }
      el(ctx, 0, 30, 18, 16, '#ffe07a', '#c88f2a', 2);
      el(ctx, 0, 48, 11, 8, '#d9792b', '#a85a20', 1.5);
      for (const side of [-1, 1]) el(ctx, side * 14, 43, 2.3, 2.3, '#4a3520');
      el(ctx, 0, 30, 14, 12.5, '#b8862b', '#8f6a20', 1.5);
      el(ctx, 0, 30, 10, 9.5, '#ffe07a');
      el(ctx, 0, 42, 3, 2.5, '#c0483f');
    } else if (p.kind === 'royal_carriage') {
      // 俯视：四个车轮 + 木底盘 + 奶油车厢 + 红丝绒车顶与金冠 + 御者座上的礼帽鸭（车头朝 +x）。
      el(ctx, 2, 6, 68, 38, 'rgba(73,45,58,.24)');
      for (const side of [-1, 1]) for (const axle of [-32, 32]) {
        rr(ctx, axle - 17, side * 31 - 3.5, 34, 7, 3, '#6b4a2e', '#4a3320', 1.5);
        rr(ctx, axle - 6, side * 31 - 3.5, 12, 7, 2, '#f0c24a');
      }
      rr(ctx, -52, -20, 104, 40, 4, '#7a5a3c');
      rr(ctx, 48, -3, 12, 6, 2, '#7a5a3c');
      rr(ctx, -47, -28, 78, 56, 8, '#f4e3bd', '#c8922e', 2.5);
      rr(ctx, -44, -25, 72, 50, 6, '#b8374a');
      rr(ctx, -36, -18, 56, 36, 5, '#8f2638');
      el(ctx, -8, 0, 11, 11, '#f0c24a', '#c8922e', 2);
      el(ctx, -8, 0, 5, 5, '#ffe07a');
      rr(ctx, 30, -22, 20, 44, 4, '#7a5a3c');
      rr(ctx, 32, -20, 16, 40, 3, '#b8374a');
      el(ctx, 40, 2, 10, 10, '#fdf6e6', '#cdbb99', 1.5);
      el(ctx, 40, 8, 8, 7.5, '#fdf6e6', '#cdbb99', 1.5);
      el(ctx, 50, 8, 4, 3.5, '#e07a2b');
      el(ctx, 45, 14, 1.4, 1.4, '#2a1c12');
      el(ctx, 40, 8, 10.5, 10.5, '#2f2a3a');
      el(ctx, 40, 8, 8, 8, '#2f2a3a', '#f0c24a', 1.5);
    } else {
      if (p.kind === 'plush_ferris') {
        el(ctx, 2, 6, 95, 25, 'rgba(76,45,74,.27)');
        rr(ctx, -91, -20, 182, 40, 9, '#a67e9f', '#7f647e', 1.6);
      } else el(ctx,0,0,w,h,color,'#745c52',2);
      if (p.kind === 'plush_toy_bear') for(const side of [-1,1]) el(ctx,w*.62,side*h*.78,w*.28,h*.32,color,'#745c52',2);
      if (p.kind === 'cactus_plush') for(const side of [-1,1]) el(ctx,side*w*.82,side*5,w*.38,h*.56,'#9cb378');
      if (p.kind === 'plush_ferris' || p.kind === 'plush_carousel') {
        const wheel=p.kind==='plush_ferris';
        const rimX=wheel?w*.84:w*.73, rimY=wheel?h*.76:h*.79;
        el(ctx,0,0,rimX,rimY,'#a9798f','#f2d1a9',3);
        for (let i=0; i<(wheel?8:6); i++) {
          const orbit=wheel?undefined:carouselHorsePose(time,i);
          const a=i*Math.PI/4+time*.19;
          const x=orbit?.x ?? Math.cos(a)*rimX, y=orbit?.y ?? Math.sin(a)*rimY;
          ln(ctx,[[0,0],[x,y]],'#dfb78e',2);
          if (wheel) {
            const seat = ['#d08792','#9ab7a3','#e5b877','#a496bd'][i%4];
            rr(ctx,x-9,y-5.5,18,11,3,seat,'#f6dbb7',1.2);
          } else if (orbit) {
            const pal = CAROUSEL_PALETTES[i];
            ctx.save(); ctx.translate(x, y); ctx.rotate(orbit.yaw);
            el(ctx, -9.3, 0, 4.5, 2, pal.mane);
            el(ctx, -1.8, 0, 9.4, 5.15, pal.coat, pal.hoof, .75);
            el(ctx, 8.0, 0, 5.5, 3.95, pal.coat);
            el(ctx, 11.5, 0, 3.25, 3.2, pal.muzzle);
            for (const j of [-1, 1]) {
              el(ctx, 6.8, j * 3.0, 1.35, 1.35, pal.mane);
              el(ctx, 9.5, j * 2.75, 1.2, .94, pal.hoof);
            }
            el(ctx, -3, 0, 4.3, 4.65, pal.pad);
            el(ctx, -3, 0, 3.4, 3.2, pal.saddle);
            ctx.restore();
          }
        }
        el(ctx,0,0,7,6,'#edd2a7');
      }
    }
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(p.scale, p.scale);
  if (p.kind === 'vending_machine') {
    rr(ctx, -27, -50, 57, 107, 6, 'rgba(32,29,26,.24)');
    drawAsset(ctx, p.kind, undefined);
    ctx.restore();
    return;
  }
  if (p.kind === 'parked_jeep') {
    for (const side of [-1, 1]) for (const axle of [-18, 18]) rr(ctx, side * 17 - 5, axle - 6, 10, 12, 2, '#262b2e');
    rr(ctx, -17, -26, 34, 52, 4, '#5d6b4f');
    rr(ctx, -14, -15, 28, 24, 2, '#3c4a3a');
    ctx.fillStyle = '#789aa5'; ctx.fillRect(-12, -15, 24, 4);
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#f3e3ae'; ctx.fillRect(side * 10 - 3, -26, 6, 3);
      ctx.fillStyle = '#b85847'; ctx.fillRect(side * 11 - 2, 23, 4, 3);
    }
    ctx.restore();
    return;
  }
  if (p.kind === 'water_barrier' || p.kind === 'striped_barricade') {
    const { metal, edge, yellow, black } = BARRIER_FINISH;
    const water = p.kind === 'water_barrier';
    const width = water ? 70 : 64;
    rr(ctx, -width / 2, water ? -13 : -12, width, water ? 26 : 24, 3, edge);
    rr(ctx, -width / 2 + 2, -9, width - 4, 18, 2, metal);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? yellow : black;
      ctx.fillRect((i - 4) * (width - 8) / 8, -5, (width - 8) / 8, 10);
    }
    ctx.restore();
    return;
  }
  const truck = p.americanRig ? americanTruck(p.kind) : undefined;
  if (truck) {
    rr(ctx, 4 - truck.footprint[0], 5 - truck.footprint[1], truck.footprint[0] * 2, truck.footprint[1] * 2,
      9, 'rgba(15,22,10,.25)');
    drawAsset(ctx, p.kind, truck);
    ctx.restore();
    return;
  }

  // 底座投影：水面小船投影略窄，车辆偏长，统一用椭圆近似
  const ship = p.kind === 'rowboat' || p.kind === 'fishing_boat' || p.kind === 'speedboat';
  const jet = p.kind === 'fighter_jet';
  const lava = p.kind === 'lava_pool' || p.kind === 'lava_fissure';
  const bed = p.kind === 'bed';
  const flat = p.kind === 'wood_table' || p.kind === 'wood_bench' || p.kind === 'stone_steps' || p.kind === 'wood_steps'
    || p.kind === 'metal_workbench' || p.kind === 'duck_throne' || p.kind === 'nest_cluster' || p.kind === 'hay_bale' || lava;
  const compact = p.kind === 'table_map_cup' || p.kind === 'table_field_kit' || p.kind === 'wood_chair' || p.kind === 'bedside_cabinet' || p.kind === 'potted_flower' || p.kind === 'egg_nest' || p.kind === 'ice_beacon'
    || p.kind === 'bar_stool' || p.kind === 'berry_bush' || p.kind === 'thorn_bush' || p.kind === 'crate_stack'
    || p.kind === 'ice_block' || p.kind === 'ice_crystal';
  const indoor = bed || ['wood_table', 'wood_bench', 'wood_chair', 'metal_workbench', 'bedside_cabinet',
    'bar_stool', 'potted_flower', 'egg_nest', 'crate_stack'].includes(p.kind);
  if (indoor) {
    el(ctx, 2, 4, bed ? 44 : flat ? 49 : 37, bed ? 48 : flat ? 32 : 29, 'rgba(32,29,26,.23)');
    drawAsset(ctx, p.kind, truck);
    ctx.restore();
    return;
  }
  const gate = p.kind === 'king_vault_gate';
  ctx.fillStyle = lava ? 'rgba(30,15,8,0.18)' : 'rgba(15,22,10,0.3)';
  ctx.beginPath();
  ctx.ellipse(4, 7, ship ? 30 : jet ? 34 : flat ? 50 : compact ? 34 : gate ? 48 : 42,
    ship ? 48 : jet ? 50 : bed ? 48 : flat ? 34 : compact ? 29 : gate ? 38 : 40, 0, 0, TAU);
  ctx.fill();
  if (!ship && !jet && !compact && !bed && !gate && !flat) { ctx.beginPath(); ctx.ellipse(4, 7, 44, 30, 0, 0, TAU); ctx.fill(); }

  drawAsset(ctx, p.kind, truck);
  ctx.restore();
}
