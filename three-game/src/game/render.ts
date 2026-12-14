import { paintImpact, paintReward, quietMotion } from './plush-combat-hud';
import { paintWetlands, paintWaterlilies } from './hatchery-wetlands';
import { isBurn, paintBurn } from './plush-flame';
import { paintPlushFieldFx } from './plush-field-fx';
import { paintCritter } from './plush-critter-models';
import { isCritter } from './plush-critters';
import { paintFlatPatch } from './plush-livery';
import { paintPromenade, paintQueenCourt, paintShop } from './queen-promenade';
import { paintPlushRoomFloor, paintPlushRoomFixtures } from './plush-room-interiors';
import { paintMeadow } from './meadow-fields';
import { paintWinterGround } from './winter-ground';
import { drawFlatMarks, paintFlatWings, paintTrialRoom } from './palace-trail';
import { paintHauntFloor, paintHauntFixtures } from './playland-haunt';
import { paintBlackSail } from './plush-black-sail';
import { paintDecks, paintSeascape } from './seascape';
import { handheld } from './frameBudget';
import { paintShorePebbles } from './water-shore';
import { SIGHT_FOG_COLOR, SIGHT_FOG_OPACITY } from './fog3d';
import { drawSquadLinks } from './squad-art';
import { RESCUE_KITS, RESCUE_SECONDS } from './rescue';
import { paintFeltWater, PLUSH_BIOME } from './style-plush';
import { portraitArt } from '../components/portrait-art';
import { operatorArt } from '../components/operator-art';
import { dialogueHudBounds, isDialogueBoss, type DialogueLine } from './dialogue';
import { supplyIcon } from './supply-icons';
import { BOSS_LINKS } from './boss-links';
import { drawBossLinks } from './boss-link-art';
import { ARMOR_ART_CELL, BOSS_SIGNATURE_COLORS, getCharacter, WEAPONS, LASER_WEAPONS, ENEMIES, EXTRACT_TIME, GULL_BEAK, GULL_FEATHERS, OPERATOR_EQUIPMENT_COLORS, RAPTOR_ART, RARITY_COLORS, RARITY_RGB, THROWABLE_IDS, THROWABLES, fmtMoney, fmtTime, type CharacterId, type WeaponDef } from './data';
import { belongsToPyramidChamber, insidePyramid, pyramidChamberAt, propBox, F_SIGHT, ROAD_EDGE_WIDTH, ROYAL_PLAZA_BORDER_WIDTH, type FloorType, type GameMap, type RaidMapId, type Solid } from './map';
import { bagUi, hudScale, type Input } from './input';
import { FEATHER_COLORS, P_CASING, P_DEBRIS, P_DUST, P_FEATHER, P_FIRE, P_MUZZLE, P_RING, P_SMOKE, P_SPARK, P_STAR, TAU, type Container, type Enemy, type Game } from './game';
import { paintLoot } from './stitched-loot';
import { STORAGE_RACK_FINISH, STORAGE_RACK_STOCK, drawParkRail, drawScenery, drawStorageFloorMarks } from './scenery';
import { weaponIconDataUrl } from './gear-icons';
import { isCivilianVehicle, vehicleRamDamage, VEHICLES, type TankCondition, type TankPart, type Vehicle } from './vehicles';
import { PROJECTILES, PROJECTILE_CORE, PROJECTILE_EDGE, PROJECTILE_INNER, projectileFrame, type ProjectileVisual } from './projectiles';
import { dialogueText, getLocale, translate } from '../i18n';
import { Drill, trainingCue } from './training';

const armorIconAtlasUrl = new URL('../assets/armor-icons.webp', import.meta.url).href;

const portraitImages = new Map<string, HTMLImageElement>();
function paintPortrait(ctx: CanvasRenderingContext2D, art: ReturnType<typeof portraitArt>, x: number, y: number, size: number, squareCrop = false) {
  if (!art || typeof Image === 'undefined') return;
  let image = portraitImages.get(art.url);
  if (!image) {
    image = new Image(); image.src = art.url; portraitImages.set(art.url, image);
  }
  if (!image.complete || !image.naturalWidth) return;
  const width = image.naturalWidth / art.columns, height = image.naturalHeight / art.rows;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x,y,size,size,Math.min(7,size/4)); ctx.clip();
  const cropW = squareCrop ? Math.min(width, height) : width;
  const cropH = squareCrop ? cropW : height;
  ctx.drawImage(image,art.column*width+(width-cropW)/2,art.row*height+(height-cropH)/2,cropW,cropH,x,y,size,size);
  ctx.restore();
}

function paintBossPortrait(ctx: CanvasRenderingContext2D, id: Enemy['type'], x: number, y: number, size: number) {
  // Preserve the portrait slot even while its sheet decodes on a cold launch.
  const art = portraitArt(id);
  const ready = art && portraitImages.get(art.url)?.naturalWidth;
  if (!ready) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(size / 32, size / 32);
    ctx.beginPath(); ctx.moveTo(5, 22); ctx.lineTo(3, 9); ctx.lineTo(10, 14); ctx.lineTo(16, 5);
    ctx.lineTo(22, 14); ctx.lineTo(29, 9); ctx.lineTo(27, 22); ctx.closePath();
    ctx.fillStyle = '#ffca62'; ctx.fill(); ctx.strokeStyle = '#ffebbc'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#f29659'; ctx.fillRect(5, 24, 22, 3); ctx.restore();
  }
  paintPortrait(ctx, art, x, y, size);
}

function paintOperatorPortrait(ctx: CanvasRenderingContext2D, id: CharacterId, x: number, y: number, size: number) {
  paintPortrait(ctx, { url: operatorArt[id], columns: 1, rows: 1, column: 0, row: 0 }, x, y, size, true);
}

const FONT_NUM = 'Rajdhani, "Bahnschrift", "DIN Alternate", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const FONT_CN = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif';
const FONT_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

// Chinese line-breaking (避头尾): these must never open or close a wrapped row.
const NO_LINE_START = '。，、！？；：）」』】》〉”’％…·～!?,.:;)]}';
const NO_LINE_END = '（「『【《〈“‘([{';

interface DuckStyle { body: string; wing: string; head: string; beak: string; vest?: string; helmet?: string; band?: string; visor?: string }
const ST_PLAYER: DuckStyle = { body: '#ffd43b', wing: '#efbd27', head: '#ffd43b', beak: '#ff8c1a', vest: '#4b5a2e', helmet: '#5b6b35' };
const PLAYER_STYLES: Record<CharacterId, DuckStyle> = {
  hamster: { body:'#d3a275', wing:'#c18e63', head:'#e2b282', beak:'#c48580', vest:OPERATOR_EQUIPMENT_COLORS.hamster?.vest },
  rabbit: { body:'#eee0d0', wing:'#e0d2c2', head:'#f6ead8', beak:'#ce9393', vest:OPERATOR_EQUIPMENT_COLORS.rabbit?.vest },
  gull: { body:GULL_FEATHERS[0], wing:GULL_FEATHERS[1], head:GULL_FEATHERS[2], beak:GULL_BEAK, vest:OPERATOR_EQUIPMENT_COLORS.gull?.vest },
  chick: { body:'#edd16b', wing:'#d6ab53', head:'#ffe295', beak:'#df924d', vest:OPERATOR_EQUIPMENT_COLORS.chick?.vest },
  pilot:{body:'#ffe0a1',wing:'#efbe80',head:'#fff1c9',beak:'#f99637',helmet:'#797144',band:'#d73428'},
  duck: ST_PLAYER,
  tank: { body: '#b0bca1', wing: '#839580', head: '#d7d9b5', beak: '#eda14b', vest: '#334139', helmet: '#536952', visor: '#d8deaa' },
  scout: { body: '#a2e1ea', wing: '#63aec1', head: '#bfe8ea', beak: '#ef9f46', vest: '#2f5866', band: '#f18c44' },
};
const ST_BANDIT: DuckStyle = { body: '#a3abb0', wing: '#858e94', head: '#2f7d4f', beak: '#f2b134', vest: '#6b4a35', band: '#d64545' };
const ST_ELITE: DuckStyle = { body: '#3d4248', wing: '#2c3035', head: '#24282c', beak: '#e0a030', vest: '#17191c', helmet: '#2b2f33', visor: '#ff4d4d' };
const ST_CHICKEN: DuckStyle = { body: '#f7f3ea', wing: '#e6dfd0', head: '#f7f3ea', beak: '#f4b400' };
const ST_GOOSE: DuckStyle = { body: '#f4f4f0', wing: '#dcdcd4', head: '#f4f4f0', beak: '#ff8a1e' };
const STYLES: Record<Enemy['type'], DuckStyle> = {
  pharaohFalcon: { ...ST_GOOSE, body:'#bc8a44', vest:'#386d76' }, teddyBear: { ...ST_GOOSE, body:'#b9846d', vest:'#9b5e78' },
  svdSharpshooter:{...ST_BANDIT,body:'#b18a5c',head:'#d4b28d',band:'#827655'},
  smokeRunner:{...ST_BANDIT,body:'#91a4ad',head:'#c4d0cf',band:'#5f9194'},
  fuseDuck: {...ST_BANDIT,body:"#ed5148"}, aegisDuck: {...ST_BANDIT,body:"#6abaff"}, gelDuck: {...ST_BANDIT,body:"#aadd44"},
  bellFinch: { ...ST_CHICKEN, body: '#59b8b4', wing: '#277c85' },
  springHare: { ...ST_CHICKEN, body: '#edafcf', wing: '#bd739b' },
  crumbMouse: { ...ST_CHICKEN, body: '#c18655', wing: '#814f3e' },
  bandit: ST_BANDIT, elite: ST_ELITE, chicken: ST_CHICKEN, harvest:{...ST_GOOSE,body:"#eeb14c",vest:"#427676"}, goose: ST_GOOSE,
  armored: { body: '#827887', wing: '#615464', head: '#b898a3', beak: '#ffb771', vest: '#48414e', helmet: '#59435b', visor: '#ff9273' },
  lookout: { body: '#d6b681', wing: '#9d784d', head: '#e5c796', beak: '#b86d32', vest: '#645039', band: '#e8b13b' },
  shield: { body: '#7d8a99', wing: '#586572', head: '#a9b6c2', beak: '#ffb771', vest: '#3f4a57', helmet: '#4a5663', visor: '#8fd0ff' },
  hen: { body: FEATHER_COLORS.hen[0], wing: FEATHER_COLORS.hen[1], head: FEATHER_COLORS.hen[2], beak: '#e09a2c', vest: '#754324', band: '#d94f3d' },
  blackSail:{...ST_GOOSE,body:'#263047',wing:'#202f46',head:'#fef4d8',vest:'#233955',band:'#d78b31'},
  harborBoss: { ...ST_GOOSE, body: '#accad1', wing: '#557d89', head: '#cee6e8', vest: '#27475f', band: '#b14638' },
  foundryBoss: { ...ST_GOOSE, body: '#b38e7b', wing: '#75554b', head: '#d9bc9d', vest: '#523840', helmet: '#574147', visor: '#ff8542' },
  broodQueen: { body: '#e7e9c4', wing: '#a8bf72', head: '#f6f3d9', beak: '#ffb43b', vest: '#6c8247', band: '#ffd75e' },
  frostMarshal: { body: '#d9f2fc', wing: '#87b9d4', head: '#eefaff', beak: '#7fd8ef', vest: '#3d6b85', helmet: '#9fdcf2', visor: '#d9f6ff' },
  ironGuard: { body: '#241a1e', wing: '#120f12', head: '#2c2226', beak: '#d94b3f', vest: '#0d0b0d', helmet: '#3a1216', visor: '#ff3b30' },
  duckKing: { body: '#ffdf7d', wing: '#d4a12e', head: '#fff1bd', beak: '#ff9a1f', vest: '#5b2d78', helmet: '#7a4a9e', band: '#ffd75e', visor: '#b56cff' },
  flameAce: { body: '#4a4a4d', wing: '#333336', head: '#e8e2d4', beak: '#ff9a1f', vest: '#7a2a12', helmet: '#2b2b2e', band: '#ff8a3c', visor: '#ff9c4a' },
  radarWarden: { body: '#e8f4f8', wing: '#9cc6d8', head: '#f2fbff', beak: '#7fc4e8', vest: '#2f5f78', helmet: '#356b88', visor: '#4ad1ff' },
};

function mk(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexA(hex: string, a: number) {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

function ell(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  ctx.fill();
}

function drawBearCorpse(ctx: CanvasRenderingContext2D, c: Container) {
  const r=c.w/2;
  ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.angle); ctx.scale(r,r);
  const patch=(x:number,y:number,w:number,h:number,color:string) => {ctx.fillStyle=color; ell(ctx,x,y,w,h);};
  patch(0,.12,1.67,1,'#614b3c50');
  patch(-.30,0,.91,.66,'#a46f53');
  patch(-.22,0,.57,.42,'#c58c68');
  for(const side of [-1,1]) {
    patch(-.97,side*.40,.38,.25,'#986248');
    patch(.05,side*.65,.48,.22,'#a97053');
    patch(.91,side*.49,.24,.22,'#a56e54');
    patch(.95,side*.54,.13,.12,'#cd9680');
  }
  patch(.78,0,.60,.55,'#b98263');
  patch(1.08,0,.26,.25,'#e4b08f');
  patch(1.22,0,.11,.09,'#634338');
  ctx.strokeStyle='#674738';ctx.lineWidth=.06;
  for(const side of [-1,1]) {ctx.beginPath();ctx.moveTo(.71,side*.21);ctx.lineTo(.89,side*.25);ctx.stroke();}
  ctx.strokeStyle='#efd0ae';ctx.lineWidth=.042;ctx.setLineDash([.09,.065]);
  ctx.beginPath();ctx.moveTo(-.77,.02);ctx.quadraticCurveTo(-.44,-.15,.29,.03);ctx.stroke();
  ctx.restore();
}

function drawDesertRaptor(ctx: CanvasRenderingContext2D, e: Enemy, angle: number) {
  const { x, y, r, weapon, kick } = e;
  const pharaoh = e.type === 'pharaohFalcon';
  const c = RAPTOR_ART;
  ctx.fillStyle = '#241c153d';
  ell(ctx, x + 2, y + r * .43, r * 1.16, r * .77);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  const patch = (x: number, y: number, w: number, h: number, color: string, tilt = 0) => {
    ctx.fillStyle = e.flash > 0 ? '#fff1da' : color;
    ell(ctx, x, y, w, h, tilt);
  };
  for (const side of [-1, 1]) {
    const step = side * Math.sin(e.walk) * .15;
    for (const toe of [-1, 0, 1]) {
      patch(.05+step,side*.62+toe*.09,.3,.065,c.gold,toe*.2);
      patch(.32+step,side*.62+toe*.13,.095,.047,c.featherDark,toe*.2);
    }
  }
  patch(-.81,0,.65,.4,c.featherDark);
  patch(-.2,0,.98,.67,c.feather);
  for (const side of [-1, 1]) {
    const spread = pharaoh ? 1.21 : 1;
    patch(-.41,side*.57*spread,.77,.29,c.featherDark,side*.28);
    for (let i=0;i<4;i++)
      patch(-.44-i*.17,side*(.55+i*.116)*spread,.57,.135,i%2?c.feather:c.featherLight,side*.40);
  }
  if (weapon) {
    const length = weapon.len/r+.53;
    ctx.fillStyle = weapon.color;
    ctx.fillRect(.1-kick/r,.34,length,.24);
    ctx.fillStyle = '#29272a';
    ctx.fillRect(length-kick/r,.37,.15,.18);
  }
  patch(.2,0,.54,pharaoh?.72:.59,c.gold);
  patch(.24,0,.43,pharaoh?.6:.49,c.inset);
  for (const side of [-1,1]) for (let i=0;i<3;i++)
    patch(.31,side*(.26+i*.105),.20,.039,c.goldLight,side*.3);
  patch(.31,0,.185,.22,c.goldLight);
  patch(.34,0,.105,.139,c.jewel);
  patch(.55,0,.54,.49,c.throat);
  patch(.89,0,.36,.20,c.goldLight);
  ctx.fillStyle = c.gold;
  ctx.beginPath();ctx.moveTo(1.01,-.16);ctx.quadraticCurveTo(1.49,0,1.07,.15);ctx.lineTo(.86,.07);ctx.fill();
  for (const side of [-1,1]) {
    patch(.12,side*.43,.54,.16,c.hood,side*.27);
    for (let i=0;i<(pharaoh?4:2);i++) patch(-.17+i*.21,side*(.51-i*.053),.07,.17,c.gold,side*.40);
    patch(.52,side*.35,.33,.095,c.cheek,side*.32);
    patch(.76,side*.32,.103,.1,c.eye);
    patch(.81,side*.34,.039,.038,c.goldLight);
    patch(.62,side*.39,.23,.065,c.throat,-side*.18);
  }
  patch(.28,0,pharaoh?.48:.35,.48,c.hood);
  patch(.55,0,.12,pharaoh?.5:.36,c.gold);
  if (pharaoh) {
    for (const side of [-1,1]) {
      patch(.5,side*.24,.15,.25,c.goldLight,side*.55);
      patch(.51,side*.26,.09,.17,c.inset,side*.55);
    }
    patch(.63,0,.14,.13,c.goldLight);
    patch(.68,0,.072,.071,c.jewel);
  }
  ctx.restore();
}

export function drawDuck(
  ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, r: number, st: DuckStyle, walk: number,
  flash: boolean, gun: WeaponDef | null, kick: number, kind: number, dead = false, hero?: CharacterId, aimAngle = ang,
) {
  ctx.fillStyle = 'rgba(15,22,10,0.3)';
  ell(ctx, x + 2, y + r * 0.5, r * 1.1, r * 0.72);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const bob = dead ? 1 : 1 + Math.sin(walk * 2) * 0.05;
  ctx.scale(bob, 2 - bob);
  const W = flash ? '#ffffff' : null;
  if (!dead) {
    const fp = Math.sin(walk) * r * 0.35;
    ctx.fillStyle = '#f08a1c';
    ell(ctx, -r * 0.1 + fp, -r * 0.52, r * 0.3, r * 0.17);
    ell(ctx, -r * 0.1 - fp, r * 0.52, r * 0.3, r * 0.17);
  }
  ctx.fillStyle = W ?? st.wing;
  ctx.beginPath();
  ctx.moveTo(-r * 0.78, -r * 0.4);
  ctx.lineTo(-r * 1.34, 0);
  ctx.lineTo(-r * 0.78, r * 0.4);
  ctx.fill();
  ctx.fillStyle = W ?? st.body;
  ell(ctx, 0, 0, r, r * 0.86);
  ctx.fillStyle = W ?? st.wing;
  ell(ctx, -r * 0.18, -r * 0.6, r * 0.6, r * 0.27, -0.18);
  ell(ctx, -r * 0.18, r * 0.6, r * 0.6, r * 0.27, 0.18);
  if (hero === 'gull') {
    ctx.fillStyle = W ?? GULL_FEATHERS[3];
    for (const side of [-1,1]) ell(ctx, -r*.43, side*r*.77, r*.35, r*.10, side*.18);
  }
  if (st.vest && !W) {
    ctx.fillStyle = st.vest;
    rr(ctx, -r * 0.64, -r * 0.5, r * 0.84, r, r * 0.22);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-r * 0.5, -r * 0.36, r * 0.24, r * 0.3);
    ctx.fillRect(-r * 0.5, r * 0.06, r * 0.24, r * 0.3);
  }
  ctx.rotate(aimAngle - ang);
  if (gun && !dead) {
    const L = gun.len + r * 0.5;
    const gx = r * 0.1 - kick;
    ctx.fillStyle = gun.color;
    ctx.fillRect(gx, r * 0.3, L, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(gx, r * 0.3, L, 1.4);
    ctx.fillStyle = '#121212';
    ctx.fillRect(gx + L - 3, r * 0.3 + 0.5, 3.5, 4);
    if (gun.mag > 12) { ctx.fillStyle = gun.color; ctx.fillRect(gx + L * 0.42, r * 0.3 + 4, 4, gun.mag > 40 ? 7 : 5); }
    ctx.fillStyle = W ?? st.wing;
    ell(ctx, r * 0.38 - kick * 0.5, r * 0.44, r * 0.2, r * 0.2);
  }
  let hx = r * 0.58, hr = r * 0.56;
  if (kind === 2) {
    hx = r * 1.08; hr = r * 0.42;
    ctx.strokeStyle = W ?? st.body;
    ctx.lineWidth = r * 0.46;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.3, 0);
    ctx.lineTo(hx - hr * 0.3, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffcf3a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(r * 0.35, 0, r * 0.42, -1.2, 1.2);
    ctx.stroke();
  }
  ctx.fillStyle = W ?? st.head;
  ell(ctx, hx, 0, hr, hr);
  ctx.fillStyle = st.beak;
  if (hero === 'gull') {
    ctx.beginPath();
    ctx.moveTo(hx+hr*.59,-hr*.38);
    ctx.quadraticCurveTo(hx+hr*2.18,-hr*.21,hx+hr*1.92,hr*.10);
    ctx.quadraticCurveTo(hx+hr*1.56,hr*.54,hx+hr*.59,hr*.32);
    ctx.fill();
  } else if (hero === 'hamster' || hero === 'rabbit') {
    ell(ctx,hx+hr*.9,0,hr*.2,hr*.16);
  } else ell(ctx, hx + hr * 0.95, 0, hr * 0.6, hr * 0.42);
  if (kind === 2 && !W) { ctx.fillStyle = '#222'; ell(ctx, hx + hr * 0.5, 0, hr * 0.22, hr * 0.22); }
  if (dead) {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      const ex = hx + hr * 0.3, ey = s * hr * 0.5, k = hr * 0.2;
      ctx.beginPath();
      ctx.moveTo(ex - k, ey - k); ctx.lineTo(ex + k, ey + k);
      ctx.moveTo(ex + k, ey - k); ctx.lineTo(ex - k, ey + k);
      ctx.stroke();
    }
  } else if (kind === 2) {
    ctx.fillStyle = '#111';
    ctx.fillRect(hx + hr * 0.12, -hr * 0.85, hr * 0.42, hr * 1.7);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(hx + hr * 0.18, -hr * 0.7, hr * 0.12, hr * 0.4);
  } else {
    ctx.fillStyle = '#141414';
    ell(ctx, hx + hr * 0.32, -hr * 0.55, hr * 0.17, hr * 0.17);
    ell(ctx, hx + hr * 0.32, hr * 0.55, hr * 0.17, hr * 0.17);
    ctx.fillStyle = '#fff';
    ell(ctx, hx + hr * 0.38, -hr * 0.6, hr * 0.06, hr * 0.06);
    ell(ctx, hx + hr * 0.38, hr * 0.5, hr * 0.06, hr * 0.06);
  }
  const equipment = hero ? OPERATOR_EQUIPMENT_COLORS[hero] : undefined;
  if (equipment && !W) {
    if (hero==='hamster' || hero==='rabbit') for (const side of [-1,1]) {
      const rabbit = hero==='rabbit';
      const x=hx-hr*(rabbit?.8:.52), y=side*hr*(rabbit?.82:.69);
      ctx.fillStyle = st.head;
      ell(ctx,x,y,hr*(rabbit?.81:.44),hr*(rabbit?.22:.32),-side*.48);
      ctx.fillStyle = '#d99f9b';
      ell(ctx,x,y,hr*(rabbit?.57:.27),hr*(rabbit?.13:.21),-side*.48);
    }
    ctx.fillStyle=equipment.helmet;
    ctx.beginPath();ctx.arc(hx-hr*.14,0,hr*.97,Math.PI*.47,Math.PI*1.53);ctx.fill();
    ctx.strokeStyle=equipment.brim;ctx.lineWidth=hr*.19;
    ctx.beginPath();ctx.arc(hx-hr*.10,0,hr*.89,Math.PI*.47,Math.PI*1.53);ctx.stroke();
    ctx.strokeStyle=equipment.stitch;ctx.lineWidth=hr*.08;
    ctx.setLineDash([hr*.16,hr*.12]);
    ctx.beginPath();ctx.arc(hx-hr*.2,0,hr*.69,Math.PI*.52,Math.PI*1.48);ctx.stroke();
    ctx.setLineDash([]);
  }
  if (st.helmet && !W) {
    ctx.fillStyle = st.helmet;
    ctx.beginPath();
    ctx.arc(hx - hr * 0.08, 0, hr * 1.07, Math.PI * 0.42, Math.PI * 1.58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ell(ctx, hx - hr * 0.45, -hr * 0.3, hr * 0.35, hr * 0.22);
  }
  if (st.visor && !W && !dead) { ctx.fillStyle = st.visor; ctx.fillRect(hx + hr * 0.16, -hr * 0.78, hr * 0.28, hr * 1.56); }
  if (st.band && !W) {
    ctx.strokeStyle = st.band;
    ctx.lineWidth = hr * 0.34;
    ctx.beginPath();
    ctx.arc(hx, 0, hr * 0.86, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();
  }
  if (kind === 1 && !W) {
    ctx.fillStyle = '#e23b3b';
    ell(ctx, hx - hr * 0.35, 0, hr * 0.3, hr * 0.22);
    ell(ctx, hx, 0, hr * 0.32, hr * 0.24);
    ell(ctx, hx + hr * 0.35, 0, hr * 0.26, hr * 0.2);
  }
  ctx.restore();
}

function mapRoads(m: GameMap) {
  const rp = new Path2D();
  for (const r of m.roads.slice(0, m.roads.length - (m.doorPaving?.length ?? 0))) {
    rp.moveTo(r[0], r[1]);
    for (let i = 2; i < r.length; i += 2) rp.lineTo(r[i], r[i + 1]);
  }
  return rp;
}

export function drawMapThumbnail(c: HTMLCanvasElement, m: GameMap, markers = true, rp = mapRoads(m), mapId?: RaidMapId) {
  const g = c.getContext('2d');
  if (!g) return;
  g.save();
  g.fillStyle = mapId === 'desert' || mapId === 'playland' ? PLUSH_BIOME[mapId][0] : '#5e8743';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(c.width / m.w, c.height / m.h);
  g.fillStyle = '#7d7764';
  for (const p of m.pads) if (p.type === 'base' || p.type === 'canopy' || p.type === 'parking' || p.type === 'platform') g.fillRect(p.x, p.y, p.w, p.h);
  g.fillStyle = '#3c4649';
  for (const p of m.pads) if (p.type === 'runway' && m.vehicleSpots) g.fillRect(p.x, p.y, p.w, p.h);
  g.fillStyle = '#7a6040';
  for (const p of m.pads) if (p.type === 'field') g.fillRect(p.x, p.y, p.w, p.h);
  const plaza = m.pads.find(p => p.type === 'royal_plaza');
  if (plaza) {
    g.fillStyle = '#b7ad94';
    ell(g, plaza.x + plaza.w / 2, plaza.y + plaza.h / 2, plaza.w / 2, plaza.h / 2);
    g.strokeStyle = '#716b58';
    g.lineWidth = ROYAL_PLAZA_BORDER_WIDTH;
    g.stroke();
  }
  g.strokeStyle = '#b8995f';
  g.lineWidth = plaza ? ROAD_EDGE_WIDTH : 50;
  if (plaza) g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(rp);
  g.fillStyle = '#4b93b5';
  for (const w of m.water) {
    if (w.w && w.h) g.fillRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h);
    else { g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.fill(); }
  }
  if(m.seascape)paintDecks(g,m.seascape);
  g.fillStyle = '#c4b393';
  for (const f of m.floors) g.fillRect(f.x, f.y, f.w, f.h);
  g.fillStyle = '#3a2f28';
  for (const s of m.solids) if (s.f & F_SIGHT && s.kind !== 'bound') g.fillRect(s.x, s.y, s.w, s.h);
  for (const prop of m.props) {
    if (prop.kind === 'toy_train_shelf' || prop.kind === 'toy_train_plush' || prop.kind === 'plush_ferris' ||
        prop.kind === 'sphinx_plush' || prop.kind === 'pyramid_plush' || prop.kind === 'sand_dune_plush' || prop.kind === 'cactus_plush') {
      drawScenery(g, prop);
    }
  }
  for (const t of m.trees) {
    if (t.x < 0 || t.y < 0 || t.x > m.w || t.y > m.h) continue;
    g.fillStyle = t.solid ? '#365d2b' : '#bad2d6';
    g.beginPath(); g.arc(t.x, t.y, t.r * 0.8, 0, TAU); g.fill();
  }
  if (markers) {
    g.fillStyle = '#f4d475';
    for (const vehicle of m.vehicleSpots ?? []) ell(g, vehicle.x, vehicle.y, 24, 24);
    for (const exit of m.extractions) {
      g.fillStyle = '#8effbd';
      ell(g, exit.x, exit.y, 34, 34);
    }
    for (const boss of m.enemySpots.filter((spot) => ENEMIES[spot.type].boss)) {
      g.fillStyle = '#ff895d';
      ell(g, boss.x, boss.y, 49, 49);
      g.strokeStyle = '#4f271e';
      g.lineWidth = 14;
      g.stroke();
    }
  }
  g.restore();
}

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  W = 1;
  H = 1;
  dpr = 1;
  private scaleX = 1;
  private scaleY = 1;
  quality = 2;
  touchDevice: boolean;
  private grass!: CanvasPattern;
  private groundPatterns: Partial<Record<RaidMapId, CanvasPattern>> = {};
  private floorPat: Record<FloorType, CanvasPattern> = {} as Record<FloorType, CanvasPattern>;
  private asphalt!: CanvasPattern;
  private glowCache = new Map<string, HTMLCanvasElement>();
  private iconCache = new Map<string, HTMLCanvasElement>();
  private gearIconCache = new Map<string, HTMLImageElement>();
  private armorIconAtlas = new Image();
  private canopies: HTMLCanvasElement[] = [];
  private snowBushCanopies: HTMLCanvasElement[] = [];
  private scorch!: HTMLCanvasElement;
  private minimap: HTMLCanvasElement | null = null;
  private vignette: HTMLCanvasElement | null = null;
  private snowLayer: HTMLCanvasElement | null = null;
  private waterLayer: HTMLCanvasElement | null = null;
  private roadPath: Path2D | null = null;
  private v = { l: 0, r: 0, t: 0, b: 0 };
  private ftAcc = 0;
  private ftN = 0;
  private lowFor = 0;
  private staticMap: Game['map'] | null = null;
  private warm = 3;
  private lily: { x: number; y: number; r: number }[] = [];
  private tall: Solid[] = [];
  private low: Solid[] = [];

  constructor(canvas: HTMLCanvasElement, private readonly overlay = false) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: overlay })!;
    this.touchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0) && !window.matchMedia('(pointer: fine)').matches;
    this.armorIconAtlas.src = armorIconAtlasUrl;
    if (!overlay) this.buildAssets();
  }

  private buildAssets() {
    const rnd = seeded(77);
    // grass
    {
      const c = mk(256, 256), g = c.getContext('2d')!;
      g.fillStyle = '#6f9a4b';
      g.fillRect(0, 0, 256, 256);
      const wrap = (fn: (ox: number, oy: number) => void) => { for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) fn(ox, oy); };
      for (let i = 0; i < 70; i++) {
        const x = rnd() * 256, y = rnd() * 256, r = 8 + rnd() * 26;
        const col = rnd() < 0.55 ? 'rgba(88,132,58,0.32)' : 'rgba(132,172,92,0.22)';
        wrap((ox, oy) => { g.fillStyle = col; ell(g, x + ox, y + oy, r, r * 0.8, rnd() * 3); });
      }
      g.lineCap = 'round';
      for (let i = 0; i < 260; i++) {
        const x = rnd() * 256, y = rnd() * 256, l = 2.5 + rnd() * 4, a = -Math.PI / 2 + (rnd() - 0.5) * 1.2;
        const col = rnd() < 0.75 ? 'rgba(62,98,40,0.45)' : 'rgba(170,205,115,0.35)';
        wrap((ox, oy) => {
          g.strokeStyle = col; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke();
        });
      }
      this.grass = this.ctx.createPattern(c, 'repeat')!;
    }
    const makeGround = (base: string, light: string, shade: string, seed: number) => {
      const tile = mk(192, 192), g = tile.getContext('2d')!, rand = seeded(seed);
      g.fillStyle = base; g.fillRect(0, 0, 192, 192);
      for (let i = 0; i < 430; i++) {
        const x = rand() * 192, y = rand() * 192, rx = 1 + rand() * 4, ry = 1 + rand() * 3;
        const color = rand() < 0.5 ? light : shade;
        g.fillStyle = color;
        for (const ox of [-192, 0, 192]) for (const oy of [-192, 0, 192]) ell(g, x + ox, y + oy, rx, ry, rand() * TAU);
      }
      return this.ctx.createPattern(tile, 'repeat')!;
    };
    this.groundPatterns = {
      harbor: makeGround('#748174', 'rgba(208,198,166,0.13)', 'rgba(39,52,52,0.15)', 3201),
      foundry: makeGround('#6b675d', 'rgba(205,178,127,0.1)', 'rgba(28,29,28,0.18)', 3202),
      hatchery: makeGround('#657449', 'rgba(177,185,112,0.14)', 'rgba(39,48,30,0.17)', 3203),
      outpost: makeGround('#aabdc3', 'rgba(239,249,249,0.45)', 'rgba(76,112,127,0.14)', 3204),
      mausoleum: makeGround('#7d7966', 'rgba(203,187,145,0.13)', 'rgba(48,48,43,0.16)', 3205),
      airbase: makeGround('#6d6a62', 'rgba(240,238,230,0.1)', 'rgba(30,32,36,0.18)', 3206),
      desert: makeGround(PLUSH_BIOME.desert[0], 'rgba(255,230,179,.19)', 'rgba(126,83,47,.15)', 3207),
      playland: makeGround(PLUSH_BIOME.playland[0], 'rgba(244,225,237,.19)', 'rgba(90,58,85,.15)', 3208),
    };
    // wood floor
    {
      const c = mk(96, 64), g = c.getContext('2d')!;
      const shades = ['#a37c53', '#977249', '#9d774e', '#906c46'];
      for (let i = 0; i < 4; i++) {
        g.fillStyle = shades[i];
        g.fillRect(0, i * 16, 96, 16);
        g.fillStyle = 'rgba(70,48,28,0.55)';
        g.fillRect(0, i * 16 + 15, 96, 1);
        const sx = ((i * 37) % 96);
        g.fillRect(sx, i * 16, 1, 15);
        g.fillStyle = 'rgba(255,240,210,0.06)';
        g.fillRect(0, i * 16, 96, 2);
      }
      this.floorPat.wood = this.ctx.createPattern(c, 'repeat')!;
    }
    // tile floor
    {
      const c = mk(48, 48), g = c.getContext('2d')!;
      g.fillStyle = '#bdb4a1';
      g.fillRect(0, 0, 48, 48);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 ? '#d9d2c1' : '#d0c8b5';
        g.fillRect(i * 24 + 1, j * 24 + 1, 22, 22);
      }
      this.floorPat.tile = this.ctx.createPattern(c, 'repeat')!;
    }
    // concrete
    {
      const c = mk(128, 128), g = c.getContext('2d')!;
      g.fillStyle = '#9b988f';
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
        g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 3, 1 + rnd() * 3);
      }
      g.strokeStyle = 'rgba(0,0,0,0.12)';
      g.lineWidth = 1;
      g.strokeRect(0.5, 0.5, 127, 127);
      g.beginPath(); g.moveTo(20, 30); g.lineTo(40, 44); g.lineTo(52, 40); g.stroke();
      this.floorPat.concrete = this.ctx.createPattern(c, 'repeat')!;
    }
    // asphalt
    {
      const c = mk(96, 96), g = c.getContext('2d')!;
      g.fillStyle = '#4c4d50';
      g.fillRect(0, 0, 96, 96);
      for (let i = 0; i < 200; i++) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.07)';
        g.fillRect(rnd() * 96, rnd() * 96, 1.5, 1.5);
      }
      this.asphalt = this.ctx.createPattern(c, 'repeat')!;
    }
    // canopies
    const pals = [['#2d4f24', '#3f6b2f', '#4f7f38', '#6a9a48'], ['#284a22', '#355f2c', '#47753a', '#5f8f45'], ['#33501f', '#4a6f2a', '#5d8636', '#7aa04a']];
    const canopyBlobs: [number, number, number][][] = [];
    for (let v = 0; v < 3; v++) {
      const c = mk(220, 220), g = c.getContext('2d')!;
      const P = pals[v];
      const blobs: [number, number, number][] = [[110, 110, 64]];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + rnd() * 0.5, d = 38 + rnd() * 14;
        blobs.push([110 + Math.cos(a) * d, 110 + Math.sin(a) * d, 34 + rnd() * 14]);
      }
      canopyBlobs.push(blobs);
      g.fillStyle = P[0];
      for (const b of blobs) ell(g, b[0], b[1], b[2] + 5, b[2] + 5);
      g.fillStyle = P[1];
      for (const b of blobs) ell(g, b[0], b[1], b[2], b[2]);
      g.fillStyle = P[2];
      for (const b of blobs) ell(g, b[0] - b[2] * 0.25, b[1] - b[2] * 0.25, b[2] * 0.68, b[2] * 0.68);
      g.fillStyle = P[3];
      for (let i = 0; i < 9; i++) {
        const b = blobs[Math.floor(rnd() * blobs.length)];
        ell(g, b[0] - b[2] * 0.4 + rnd() * 6, b[1] - b[2] * 0.4 + rnd() * 6, 6 + rnd() * 9, 5 + rnd() * 7);
      }
      this.canopies.push(c);
    }
    // Snowy outpost bushes: reuse the exact map-1 bush blobs, then lay snow on top.
    for (let v = 0; v < 3; v++) {
      const c = mk(220, 220), g = c.getContext('2d')!, P = pals[v], blobs = canopyBlobs[v];
      const srnd = seeded(4100 + v * 17);
      g.fillStyle = P[0];
      for (const b of blobs) ell(g, b[0], b[1], b[2] + 5, b[2] + 5);
      g.fillStyle = P[1];
      for (const b of blobs) ell(g, b[0], b[1], b[2], b[2]);
      g.fillStyle = P[2];
      for (const b of blobs) ell(g, b[0] - b[2] * 0.25, b[1] - b[2] * 0.25, b[2] * 0.68, b[2] * 0.68);
      g.fillStyle = 'rgba(210,233,236,0.22)';
      for (const b of blobs) ell(g, b[0] + b[2] * 0.12, b[1] + b[2] * 0.22, b[2] * 0.78, b[2] * 0.56);
      g.strokeStyle = 'rgba(246,253,253,0.94)'; g.lineCap = 'round';
      for (const [x, y, rad] of blobs) {
        g.lineWidth = Math.max(7, rad * 0.3);
        g.beginPath(); g.arc(x, y, rad * 0.82, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      }
      g.fillStyle = 'rgba(252,254,254,0.96)';
      for (const [x, y, rad] of blobs) ell(g, x - rad * 0.14, y - rad * 0.48, rad * 0.6, rad * 0.27, -0.12);
      g.fillStyle = P[3];
      for (let i = 0; i < 9; i++) {
        const b = blobs[Math.floor(srnd() * blobs.length)];
        ell(g, b[0] - b[2] * 0.4 + srnd() * 6, b[1] - b[2] * 0.4 + srnd() * 6, 5 + srnd() * 8, 4 + srnd() * 6);
      }
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 14; i++) ell(g, 38 + srnd() * 144, 38 + srnd() * 140, 1 + srnd() * 2.2, 1 + srnd() * 1.6);
      this.snowBushCanopies.push(c);
    }
    // scorch
    {
      const c = mk(128, 128), g = c.getContext('2d')!;
      const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      grd.addColorStop(0, 'rgba(20,16,12,0.85)');
      grd.addColorStop(0.55, 'rgba(30,24,18,0.5)');
      grd.addColorStop(1, 'rgba(30,24,18,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 10; i++) {
        const a = rnd() * TAU, l = 30 + rnd() * 30;
        g.strokeStyle = 'rgba(15,12,10,0.5)';
        g.lineWidth = 2 + rnd() * 3;
        g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * l, 64 + Math.sin(a) * l); g.stroke();
      }
      this.scorch = c;
    }
  }

  private glow(color: string): HTMLCanvasElement {
    let c = this.glowCache.get(color);
    if (!c) {
      c = mk(128, 128);
      const g = c.getContext('2d')!;
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, hexA(color, 1));
      grd.addColorStop(0.22, hexA(color, 0.55));
      grd.addColorStop(0.6, hexA(color, 0.12));
      grd.addColorStop(1, hexA(color, 0));
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      this.glowCache.set(color, c);
    }
    return c;
  }

  private emoji(icon: string): HTMLCanvasElement {
    let c = this.iconCache.get(icon);
    if (!c) {
      c = mk(76, 76);
      const g = c.getContext('2d')!;
      if (icon === 'GUN') {
        g.fillStyle = '#d7d9dc';
        g.strokeStyle = '#2a2d31';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(6, 30); g.lineTo(52, 30); g.lineTo(52, 26); g.lineTo(70, 26); g.lineTo(70, 34); g.lineTo(52, 36);
        g.lineTo(44, 36); g.lineTo(40, 52); g.lineTo(32, 52); g.lineTo(34, 40); g.lineTo(20, 40); g.lineTo(10, 48); g.lineTo(4, 44); g.lineTo(10, 38); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#9ea3a8';
        g.fillRect(44, 38, 7, 12);
      } else {
        g.font = `54px ${FONT_EMOJI}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(icon, 38, 42);
      }
      this.iconCache.set(icon, c);
    }
    return c;
  }

  drawIcon(icon: string, x: number, y: number, size: number) {
    const supply = supplyIcon(icon);
    if (supply) {
      let image = this.gearIconCache.get(supply);
      if (!image) {
        image = new Image();
        image.src = supply;
        this.gearIconCache.set(supply, image);
      }
      if (image.complete && image.naturalWidth) this.ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
      else if (icon === 'bandages' || icon === 'medkits') {
        const ctx = this.ctx;
        ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
        if (icon === 'bandages') ctx.rotate(-.64);
        ctx.fillStyle = icon === 'bandages' ? '#ffcf96' : '#ff8982';
        rr(ctx,-10,-7,20,14,4); ctx.fill();
        ctx.strokeStyle = '#ffeacc'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(-1.6,-5,3.2,10); ctx.fillRect(-5,-1.6,10,3.2); ctx.restore();
      } else if (THROWABLE_IDS.some(id => id === icon)) {
        const ctx = this.ctx;
        ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
        ctx.fillStyle = '#85ba9f'; ctx.strokeStyle = '#eaffd5'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 2, 7.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe098'; ctx.fillRect(-3,-9,6,4);
        ctx.fillStyle = '#d5f7ce'; ctx.fillRect(-5,1,10,2); ctx.restore();
      }
      return;
    }
    if (icon.startsWith('gear:')) {
      const id = icon.slice(5);
      if (id.startsWith('w_')) {
        let img = this.gearIconCache.get(id);
        if (!img) {
          img = new Image();
          img.src = weaponIconDataUrl(id.slice(2));
          this.gearIconCache.set(id, img);
        }
        if (img.complete && img.naturalWidth > 0) {
          const iconHeight = size * 88 / 144;
          this.ctx.drawImage(img, x - size / 2, y - iconHeight / 2, size, iconHeight);
          return;
        }
        this.ctx.drawImage(this.emoji('GUN'), x - size / 2, y - size / 2, size, size);
        return;
      }
      const armorArt = ARMOR_ART_CELL[id];
      if (armorArt !== undefined && this.armorIconAtlas.complete && this.armorIconAtlas.naturalWidth > 0) {
        const cell = this.armorIconAtlas.naturalWidth / 3;
        this.ctx.drawImage(this.armorIconAtlas, armorArt * cell, 0, cell, this.armorIconAtlas.naturalHeight, x - size / 2, y - size / 2, size, size);
        return;
      }
      this.ctx.drawImage(this.emoji('🦺'), x - size / 2, y - size / 2, size, size);
      return;
    }
    this.ctx.drawImage(this.emoji(icon), x - size / 2, y - size / 2, size, size);
  }

  resize(w: number, h: number, game: Game) {
    this.W = w; this.H = h;
    // Keep text at native density on phones. The budget caps large canvases
    // independently of particle quality or the WebGL world's resolution.
    const maxD = Math.max(1, Math.min(3, Math.sqrt(4_800_000 / Math.max(1, w * h))));
    this.dpr = Math.min(window.devicePixelRatio || 1, handheld?Math.min(1.75,maxD):maxD);
    const width = Math.max(1, Math.round(w * this.dpr));
    const height = Math.max(1, Math.round(h * this.dpr));
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.scaleX = width / Math.max(1, w);
    this.scaleY = height / Math.max(1, h);
    // 稍微收近的取景：3D 正交镜头比 2D 显得远，把基准缩放提高一档。
    // 角色与 BOSS 专项（12-03）：两档各收近约 6%（缩放 ×1.064），主要靠模型放大解决“人物太小”。
    const target = this.touchDevice ? 600000 : 760000;
    game.cam.base = Math.max(0.5, Math.min(1.7, Math.sqrt((w * h) / target)));
    game.viewW = w; game.viewH = h;
    game.maxParticles = this.quality >= 2 ? 700 : this.quality === 1 ? 450 : 260;
    const vc = mk(Math.max(2, w / 2), Math.max(2, h / 2)), g = vc.getContext('2d')!;
    const cx = vc.width / 2, cy = vc.height / 2;
    const grd = g.createRadialGradient(cx, cy, Math.min(cx, cy) * 0.55, cx, cy, Math.hypot(cx, cy));
    grd.addColorStop(0, 'rgba(6,8,12,0)');
    grd.addColorStop(1, 'rgba(6,8,12,0.6)');
    g.fillStyle = grd;
    g.fillRect(0, 0, vc.width, vc.height);
    this.vignette = vc;
    if (this.staticMap !== game.map) this.buildStatic(game);
  }

  private buildStatic(game: Game) {
    this.staticMap = game.map;
    this.lily = [];
    const m = game.map;
    this.waterLayer = null;
    this.snowLayer = null;
    if (!this.overlay && (game.mapId==='outpost' || game.mapId==='airbase')) {
      const scale = Math.min(1, 1800 / Math.max(m.w,m.h));
      const layer = mk(Math.ceil(m.w*scale),Math.ceil(m.h*scale));
      const c = layer.getContext('2d')!;
      c.scale(layer.width/m.w,layer.height/m.h);
      paintWinterGround(c,m,game.mapId==='airbase');
      this.snowLayer = layer;
    }
    if (!this.overlay && m.water.length) {
      const scale = Math.min(1, 1800 / Math.max(m.w,m.h));
      const layer = mk(Math.ceil(m.w*scale),Math.ceil(m.h*scale));
      const ctx = layer.getContext('2d')!;
      ctx.scale(layer.width/m.w,layer.height/m.h);
      if(m.seascape){
        paintSeascape(ctx,m);paintDecks(ctx,m.seascape);
        for(const boat of m.seascape.boats)drawScenery(ctx,boat,0);
      }else{
        if(game.mapId==='hatchery') paintWetlands(ctx,m);
        paintFeltWater(ctx,m.water,m.w,m.h);
        if(game.mapId==='hatchery') paintWaterlilies(ctx);
        paintShorePebbles(ctx,m.water,m.w,m.h);
      }
      this.waterLayer = layer;
    }
    this.tall = m.solids.filter((s) => (s.f & F_SIGHT) && s.kind !== 'bound');
    this.low = m.solids.filter((s) => !(s.f & F_SIGHT) && s.kind !== 'water' && s.kind !== 'container' && s.kind !== 'bound');
    this.roadPath = mapRoads(m);
    const rnd = seeded(5);
    for (const w of m.water) {
      if (game.mapId==='hatchery') break; // Already embroidered into the water layer.
      if (w.w && w.h) continue; // open sea / harbour water has no pond lilies
      for (let i = 0; i < 2; i++) {
        const a = rnd() * TAU, d = rnd() * Math.max(1, w.r - 40);
        this.lily.push({ x: w.x + Math.cos(a) * d, y: w.y + Math.sin(a) * d, r: 7 + rnd() * 6 });
      }
    }
    this.minimap = mk(m.w / 10, m.h / 10);
    drawMapThumbnail(this.minimap, m, false, this.roadPath, game.mapId);
  }

  private trackPerf(dt: number, game: Game) {
    if (this.warm > 0) { this.warm -= dt; return; }
    if (dt > 0.1) return; // ignore hitches (tab switches, GC, font loads)
    this.ftAcc += dt;
    this.ftN++;
    if (this.ftAcc > 2) {
      const avg = this.ftAcc / this.ftN;
      this.ftAcc = 0; this.ftN = 0;
      if (avg > 1 / 48) this.lowFor++; else this.lowFor = 0;
      if (this.lowFor >= 3 && this.quality > 0) {
        this.quality--;
        this.lowFor = 0;
        this.warm = 2;
        game.maxParticles = this.quality === 1 ? 450 : 260;
      }
    }
  }

  // ======================================================================== render
  render(g: Game, inp: Input, mode: string, dt: number) {
    this.trackPerf(dt, g);
    if (this.staticMap !== g.map) this.buildStatic(g);
    const { ctx, W, H, scaleX, scaleY } = this;
    const c = g.cam, z = c.zoom;
    const camX = c.x + c.kx, camY = c.y + c.ky;
    const screenX = W / 2 + c.sx - camX * z;
    const screenY = H / 2 + c.sy - camY * z;
    const project = (x: number, y: number) => ({ x: screenX + x * z, y: screenY + y * z });
    ctx.setTransform(scaleX * z, 0, 0, scaleY * z, scaleX * screenX, scaleY * screenY);
    const v = this.v;
    v.l = camX - W / 2 / z - 70; v.r = camX + W / 2 / z + 70; v.t = camY - H / 2 / z - 70; v.b = camY + H / 2 / z + 70;
    ctx.fillStyle = g.mapId === 'desert' || g.mapId === 'playland' ? PLUSH_BIOME[g.mapId][1] :
      g.mapId === 'outpost' ? '#586e78' : '#2a4224';
    ctx.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
    ctx.fillStyle = this.groundPatterns[g.mapId] ?? this.grass;
    ctx.fillRect(Math.max(0, v.l), Math.max(0, v.t), Math.min(g.map.w, v.r) - Math.max(0, v.l), Math.min(g.map.h, v.b) - Math.max(0, v.t));
    const raid = g.mode !== 'demo';
    if(g.mapId==='spool') paintMeadow(ctx,true);
    if(g.map.gauntlet) paintFlatWings(ctx,g.map);
    if(g.mapId==='hatchery' && this.waterLayer) ctx.drawImage(this.waterLayer,0,0,g.map.w,g.map.h);
    if (this.snowLayer) ctx.drawImage(this.snowLayer,0,0,g.map.w,g.map.h);
    this.drawPads(g);
    this.drawRoads(g);
    if (g.mapId === 'hatchery') paintPromenade(this.ctx, g.map);
    this.drawFloors(g);
    if(g.map.gauntlet) drawFlatMarks(ctx,g.gauntletStage);
    this.drawWater(g);
    this.drawDecor(g);
    this.drawExtractGround(g);
    this.drawDecals(g);
    this.drawGroundShadows(g);
    this.drawScenery(g);
    if (g.pirateShip) paintBlackSail(ctx,g.pirateShip,g.realT);
    this.drawContainers(g);
    this.drawLow();
    this.drawParticles(g, 0);
    // Lay the fire below actors just as in the depth-tested view; smoke remains above them.
    for (const f of g.fires) {
      if (isBurn(f, g.mapId) && this.inView(f.x, f.y, f.r + 75)) paintBurn(ctx, f, g.maxParticles <= 450);
    }
    if (g.smokes.length || g.plushBursts.length) paintPlushFieldFx(ctx,g,(x,y,r)=>this.inView(x,y,r));
    this.drawGrenades(g);
    this.drawEnemies(g);
    if (raid && (!g.player.dead || g.outcome === 'extract')) {
      if (g.squad && !g.activeVehicle) for (const m of g.squad.members) {
        if (m.hp <= 0 || !this.inView(m.x, m.y, 64)) continue;
        drawDuck(ctx, m.x, m.y, m.angle, 12, PLAYER_STYLES[m.id], m.walk, m.flash > .6,
          WEAPONS[m.weapon], m.kick, 0, false, m.id, m.aimAngle);
        ctx.strokeStyle=m.tint; ctx.lineWidth=2;
        ctx.beginPath(); ctx.ellipse(m.x,m.y,18,17,0,0,TAU); ctx.stroke();
      }
      this.drawPlayer(g);
      this.drawRescueActor(g);
    }
    if (raid) this.drawLasers(g,(x,y)=>({x,y}));
    this.drawZones(g);
    this.drawCanopies(g);
    this.drawParticles(g, 1);
    if (raid) this.drawFog(g);
    this.drawWalls();
    this.drawAdditive(g);
    this.drawWorldUI(g);
    this.useScreenPixels();
    if (this.vignette) ctx.drawImage(this.vignette, 0, 0, W, H);
    if (raid) {
      this.drawScreenFx(g);
      this.drawWorldLabels(g, inp, project);
      if (mode !== 'menu') this.drawHUD(g, inp, mode);
    }
    if (g.bagOpen) this.drawBag(g);
  }

  renderOverlay(
    g: Game,
    inp: Input,
    mode: string,
    dt: number,
    project: (x: number, y: number, height?: number) => { x: number; y: number },
  ) {
    this.trackPerf(dt, g);
    if (this.staticMap !== g.map) this.buildStatic(g);
    const { ctx, W, H } = this;
    this.useScreenPixels();
    ctx.clearRect(0, 0, W, H);
    if (g.mode !== 'demo' && mode !== 'menu') {
      this.drawScreenFx(g, project);
      this.drawLasers(g,project);
      this.drawSignatureFx(g,project);
      if (g.squad) drawSquadLinks(ctx, g, (x,y) => project(x,y,23));
      this.drawRescueLabel(g,inp,(x,y)=>project(x,y,64));
      for (const b of g.bullets) {
        if (!b.cargo) continue;
        const point = project(b.x, b.y, (b.z ?? 17) + 3);
        this.txt(b.cargo.icon, point.x, point.y, 17, RARITY_COLORS[b.cargo.rarity], 'center', 800);
      }
      for (const zone of g.extracts) {
        const point = project(zone.x, zone.y - zone.r, 20);
        this.txt(`撤离点 ${zone.id} · ${zone.name}`, point.x, point.y, 14, '#8dffbb', 'center', 800);
      }
      for (const enemy of g.enemies) {
        if (enemy.dead || enemy.visA < 0.3) continue;
        const point = project(enemy.x, enemy.y, enemy.r * 2.6 + 10);
        if (enemy.alertT > 0) this.bubble(point.x, point.y, '!', '#ffcf33', '#3a2600', 1);
        else if (enemy.qT > 0 && (enemy.state === 'search' || enemy.state === 'hunt')) {
          this.bubble(point.x, point.y, '?', '#f2efe6', '#333', 0.9);
        }
      }
      this.drawFloatingText(g, (x, y, age) => project(x, y, 34 + age * 30));
      // 治疗读条与换弹读条（2D 版角色身周的环形进度）。
      const pl = g.player;
      if (!pl.dead) {
        const w = pl.weapons[pl.cur];
        const zoom = g.cam.zoom;
        if (w && w.reloadT > 0) {
          const point = project(pl.x, pl.y, 6);
          const r = (pl.r + 9) * zoom;
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(point.x, point.y, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#ffd23f';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(point.x, point.y, r, -Math.PI / 2, -Math.PI / 2 + (1 - w.reloadT / (w.reloadDuration ?? w.def.reload)) * TAU); ctx.stroke();
        }
        if (pl.healT > 0 && pl.healDur > 0) {
          const point = project(pl.x, pl.y, 6);
          const r = (pl.r + 14) * zoom;
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(point.x, point.y, r, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#6dff9e';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(point.x, point.y, r, -Math.PI / 2, -Math.PI / 2 + (1 - pl.healT / pl.healDur) * TAU); ctx.stroke();
        }
      }
      const near = g.nearC;
      if (near && !g.player.dead && (!g.search || g.search.c !== near)) {
        const point = project(near.x, near.y, 48);
        const caption = inp.touchMode ? `搜索 · ${near.name}` : `[E] 搜索 · ${near.name}`;
        ctx.font = `700 13px ${FONT_CN}`;
        const w = ctx.measureText(caption).width + 18;
        this.panel(point.x - w / 2, point.y - 12, w, 24);
        this.txt(caption, point.x, point.y, 13, '#ffe9a0', 'center');
      }
      if (g.nearVehicle && !g.activeVehicle && !g.player.dead) {
        const point = project(g.nearVehicle.x, g.nearVehicle.y, 46);
        const caption = g.isPostPlane(g.nearVehicle) ? (inp.touchMode ? '进入 · 空邮救援机' : '[E] 驾驶 · 空邮救援机')
          : g.vehicleLocked(g.nearVehicle) ? '击败烈焰王牌后解锁战斗机'
          : inp.touchMode ? `进入 · ${VEHICLES[g.nearVehicle.kind].name}`
          : `[E] 驾驶 · ${VEHICLES[g.nearVehicle.kind].name}`;
        ctx.font = `700 13px ${FONT_CN}`;
        const w = ctx.measureText(caption).width + 18;
        this.panel(point.x - w / 2, point.y - 12, w, 24);
        this.txt(caption, point.x, point.y, 13, '#ffe9a0', 'center');
      }
      this.drawVehicleExit(g,inp,project);
      for (const v of g.vehicles) {
        if (v.hp <= 0) continue;
        const def = VEHICLES[v.kind];
        const pos = project(v.x, v.y, v.altitude + (def.movement === 'air' ? 48 : 60));
        if (pos.x < -45 || pos.x > W + 45 || pos.y < -10 || pos.y > H + 10) continue;
        const width = v === g.activeVehicle ? 66 : 46;
        if (v.hostile) this.txt(`敌方 · ${def.name}`, pos.x, pos.y - 10, 11, '#ffad94', 'center', 800);
        else if (v === g.activeVehicle) this.txt(def.name, pos.x, pos.y - 10, 12, '#ffe9a0', 'center', 800);
        if (v.tank) {
          if (v !== g.activeVehicle && (v.hostile || v.hp < v.maxHp || v.tank.armor < v.tank.maxArmor)) {
            this.drawTankDiagram(v.tank, v.maxHp, pos.x - 11, pos.y - 2, .6);
          }
        } else this.drawVehicleHealth(pos.x - width / 2, pos.y, width, 6, v.hp / v.maxHp, v.hostile);
      }
      this.drawHUD(g, inp, mode, project);
      if (mode === 'playing' && !g.ended && !g.bagOpen && !g.search) this.drawObjectiveMarker(g, project);
    }
    if (g.bagOpen) this.drawBag(g);
  }

  private drawObjectiveMarker(g: Game, project: (x: number, y: number, height?: number) => { x: number; y: number }) {
    const player = g.player;
    const distance = (point: { x: number; y: number }) => Math.hypot(point.x - player.x, point.y - player.y);
    const vehicle = g.vehicles.filter((v) => !v.hostile && v !== g.activeVehicle && v.hp > 0 &&
      (VEHICLES[v.kind].movement === 'air' || v.tank) && distance(v) < 680).sort((a, b) => distance(a) - distance(b))[0];
    let target: { x: number; y: number } | undefined;
    let label = '';
    if (g.training) {
      const cue = trainingCue(g, false, getLocale() === 'en');
      if (cue.interact || g.tutorialStage === Drill.Extract && g.exZone) return;
      target = cue.point;
      label = cue.label ?? '';
    } else if (vehicle && !g.activeVehicle) {
      target = vehicle;
      label = g.vehicleLocked(vehicle) ? '载具锁定' : g.isPostPlane(vehicle) ? '空邮救援机' : VEHICLES[vehicle.kind].name;
    }
    if (!target || player.dead) return;
    const point = project(target.x, target.y, 55);
    const x = Math.max(64, Math.min(this.W - 64, point.x));
    const y = Math.max(42, Math.min(this.H - 36, point.y));
    if (x === point.x && y === point.y) {
      const ground = project(target.x, target.y);
      this.ctx.save();
      this.ctx.strokeStyle = '#ffe590';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath(); this.ctx.ellipse(ground.x, ground.y, 17, 7, 0, 0, TAU); this.ctx.stroke();
      this.ctx.restore();
    }
    const angle = point.x === x && point.y === y ? Math.PI / 2 : Math.atan2(point.y - y, point.x - x);
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);
    this.ctx.beginPath(); this.ctx.moveTo(9, 0); this.ctx.lineTo(-4, -7); this.ctx.lineTo(-4, 7); this.ctx.closePath();
    this.ctx.strokeStyle = '#443327'; this.ctx.lineWidth = 3; this.ctx.stroke();
    this.ctx.fillStyle = '#ffe590'; this.ctx.fill();
    this.ctx.restore();
    this.panel(x - 60, y - 27, 120, 17);
    this.txt(label, x, y - 18, 12, '#ffe590', 'center');
  }

  private drawLasers(g: Game, project: (x:number,y:number,height?:number) => {x:number;y:number}) {
    const ctx = this.ctx;
    const paint=(line:ReturnType<Game['laserLine']>, hostile:boolean, locked:boolean, height:number) => {
      const a=project(line.x,line.y,height), b=project(line.endX,line.endY,height);
      ctx.save();
      ctx.strokeStyle=locked?'#ff534a':hostile?'#ff7467':'#f06359';
      ctx.globalAlpha=hostile?.92:.55;
      ctx.shadowColor='#ff473b'; ctx.shadowBlur=hostile?8:3;
      ctx.lineWidth=locked?2.4:1.25;
      if (hostile && !locked) ctx.setLineDash([9,4]);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      ctx.fillStyle='#ffa095';ctx.beginPath();ctx.arc(b.x,b.y,hostile?3:2.5,0,TAU);ctx.fill();
      ctx.restore();
      return a;
    };
    for(const e of g.enemies) {
      if (e.dead || !e.weapon) continue;
      if (e.laserLock) {
        const a=paint(g.laserLine(e,e.weapon,e.laserLock.angle,Math.max(0, Math.hypot(g.player.x-e.x,g.player.y-e.y)-e.weapon.len)),
          true,e.laserLock.time<=.33,17);
        paintBossPortrait(ctx,e.type,a.x-10,a.y-26,18);
      } else if (e.type==='smokeRunner' && e.alertT>.65 && e.nadeCd>8.6) {
        const a=project(e.x,e.y,41);paintBossPortrait(ctx,e.type,a.x-9,a.y-9,18);
      }
    }
    const p=g.player,w=p.weapons[p.cur];
    if (w && !p.dead && !g.activeVehicle && g.playerLaser && LASER_WEAPONS.has(w.def.id))
      paint(g.laserLine(p,w.def,p.aim,Math.min(550,w.def.range)),false,false,17);
  }

  private drawBag(g: Game) {
    const ctx = this.ctx, W = this.W, H = this.H;
    const u = hudScale(W, H, true);
    const ui = bagUi(W, H, u);
    ctx.save();
    this.useScreenPixels();
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, 0, W, H);
    this.panel(ui.x, ui.y, ui.w, ui.h, 12);
    const total = g.lootValue;
    // Hint (left) and value/count (right) are drawn at fixed spots; measure both
    // after translation and shrink the hint with an ellipsis so the two runs
    // can never overlap (the EN hint is ~2x the CN length).
    const bagHint = translate('背包 · 点枪/甲装备 · 点其他丢弃');
    const bagCount = translate(`¥${fmtMoney(total)} · ${g.player.backpack.length}/${g.player.capacity}`);
    ctx.font = `700 ${12 * u}px ${FONT_NUM}`;
    const bagCountW = ctx.measureText(bagCount).width;
    const bagAvail = ui.w - 28 * u - bagCountW - 12 * u;
    ctx.font = `800 ${13 * u}px ${FONT_CN}`;
    let bagHintShown = bagHint;
    if (ctx.measureText(bagHintShown).width > bagAvail) {
      while (bagHintShown.length > 1 && ctx.measureText(`${bagHintShown}…`).width > bagAvail) bagHintShown = bagHintShown.slice(0, -1);
      bagHintShown += '…';
    }
    this.txt(bagHintShown, ui.x + 14 * u, ui.y + 17 * u, 13 * u, '#ffd23f', 'left', 800);
    this.txt(bagCount, ui.x + ui.w - 14 * u, ui.y + 17 * u, 12 * u, '#ffcf4a', 'right', 700, FONT_NUM);
    for (const s of ui.slots) {
      const it = g.player.backpack[s.index];
      ctx.fillStyle = it ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.025)';
      ctx.strokeStyle = it ? RARITY_COLORS[it.def.rarity] : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = it && it.def.rarity >= 4 ? 2.5 : 1.2;
      rr(ctx, s.x, s.y, s.w, s.h, 7);
      ctx.fill();
      ctx.stroke();
      if (!it) continue;
      this.drawIcon(it.def.icon, s.x + s.w / 2, s.y + s.h * 0.36, s.h * 0.44);
      // Equippable gear gets a corner pip so players know a tap will equip it.
      if (it.def.kind === 'weapon' || it.def.kind === 'armor') {
        ctx.fillStyle = '#8dffbb';
        ctx.beginPath(); ctx.arc(s.x + s.w - 9 * u, s.y + 9 * u, 4 * u, 0, TAU); ctx.fill();
      }
      const nm = this.fitName(it.def.name, Math.max(9, 10 * u), s.w - 8);
      this.txt(nm, s.x + s.w / 2, s.y + s.h * 0.72, Math.max(9, 10 * u), '#f2efe6', 'center', 700);
      this.txt(`¥${fmtMoney(it.def.value)}`, s.x + s.w / 2, s.y + s.h * 0.88, Math.max(8, 9 * u), '#ffcf4a', 'center', 700, FONT_NUM);
    }
    const b = ui.dropLowest, c = ui.close;
    ctx.fillStyle = 'rgba(255,120,90,0.16)';
    ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 1.4;
    rr(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill(); ctx.stroke();
    this.txt('丢弃最低价值', b.x + b.w / 2, b.y + b.h / 2, 12 * u, '#ffb08a', 'center', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1;
    rr(ctx, c.x, c.y, c.w, c.h, 7); ctx.fill(); ctx.stroke();
    this.txt('关闭', c.x + c.w / 2, c.y + c.h / 2, 12 * u, '#ddd', 'center', 800);
    ctx.restore();
  }

  private inView(x: number, y: number, m: number) {
    const v = this.v;
    return x > v.l - m && x < v.r + m && y > v.t - m && y < v.b + m;
  }

  private drawPads(g: Game) {
    const ctx = this.ctx;
    for (const p of g.map.pads) {
      if (p.x > this.v.r || p.x + p.w < this.v.l || p.y > this.v.b || p.y + p.h < this.v.t) continue;
      if (g.mapId==='outpost' && ['base','platform','frozen_soil'].includes(p.type)) continue;
      switch (p.type) {
        case 'base':
          ctx.fillStyle = '#8f8873';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = 'rgba(0,0,0,0.05)';
          for (let x = p.x; x < p.x + p.w; x += 80) ctx.fillRect(x, p.y, 2, p.h);
          ctx.strokeStyle = 'rgba(240,220,120,0.45)';
          ctx.lineWidth = 4;
          ctx.setLineDash([24, 16]);
          ctx.strokeRect(p.x + 40, p.y + 40, p.w - 80, p.h - 80);
          ctx.setLineDash([]);
          break;
        case 'canopy':
          ctx.fillStyle = this.floorPat.concrete;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.strokeStyle = 'rgba(200,40,40,0.55)';
          ctx.lineWidth = 6;
          ctx.strokeRect(p.x + 3, p.y + 3, p.w - 6, p.h - 6);
          break;
        case 'parking':
          ctx.fillStyle = this.asphalt;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          for (let x = p.x + 10; x < p.x + p.w; x += 50) ctx.fillRect(x, p.y + 6, 3, 40);
          break;
        case 'field':
          ctx.fillStyle = '#6e5536';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = 'rgba(40,28,15,0.35)';
          for (let y = p.y + 8; y < p.y + p.h; y += 26) ctx.fillRect(p.x + 6, y, p.w - 12, 6);
          break;
        case 'platform':
          ctx.fillStyle = this.floorPat.concrete;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = '#e8c547';
          ctx.fillRect(p.x, p.y, p.w, 6);
          break;
        case 'helipad': {
          const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
          ctx.fillStyle = '#6d6f72';
          ctx.beginPath(); ctx.arc(cx, cy, p.w / 2, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#e8c547';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, p.w / 2 - 10, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#f0ede4';
          ctx.fillRect(cx - 26, cy - 30, 10, 60); ctx.fillRect(cx + 16, cy - 30, 10, 60); ctx.fillRect(cx - 16, cy - 5, 32, 10);
          break;
        }
        case 'dock':
          ctx.fillStyle = this.floorPat.wood;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = '#5c4126';
          for (let x = p.x; x < p.x + p.w; x += 45) ctx.fillRect(x, p.y - 4, 8, p.h + 8);
          ctx.fillStyle = '#8a3b2b';
          rr(ctx, p.x + p.w - 30, p.y + p.h + 6, 70, 30, 14);
          ctx.fill();
          ctx.fillStyle = '#c7a26a';
          rr(ctx, p.x + p.w - 22, p.y + p.h + 12, 54, 18, 8);
          ctx.fill();
          break;
      }
    }
    // rail tracks
    const v = this.v;
    for (const ty of g.map.tracks) {
      if (ty < v.t - 20 || ty > v.b + 20) continue;
      ctx.fillStyle = '#5a4630';
      const x0 = Math.max(0, Math.floor(v.l / 22) * 22), x1 = Math.min(g.map.w, v.r);
      for (let x = x0; x < x1; x += 22) ctx.fillRect(x, ty - 18, 9, 36);
      ctx.fillStyle = '#8e9296';
      ctx.fillRect(x0, ty - 12, x1 - x0, 3.5);
      ctx.fillRect(x0, ty + 9, x1 - x0, 3.5);
    }
    for (const prop of g.map.props) {
      if (prop.railLoop) drawParkRail(ctx, prop);
    }
  }

  private drawRoads(g: Game) {
    if (!this.roadPath) return;
    const ctx = this.ctx;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const palette: Record<RaidMapId, { shoulder: string; base: string; crown: string; mark: string; dash: number[] }> = {
      desert: { shoulder:'#ab8558', base:'#bf9668', crown:'#d4b17b', mark:'#f5dfae', dash:[16,11] },
      playland: { shoulder:'#91778d', base:'#b389a1', crown:'#d7a7b2', mark:'#ffe5cb', dash:[12,10] },
      skerries: {shoulder:'#b78358',base:'#efc793',crown:'#edbc8b',mark:'#fff2b3',dash:[10,14]},
      spool: {shoulder:'#d39576',base:'#edbe92',crown:'#efc99f',mark:'#fff5cc',dash:[15,13]},
      island: { shoulder: '#97794c', base: '#b39563', crown: 'rgba(120,92,58,0.35)', mark: 'rgba(120,92,58,0.35)', dash: [26, 20] },
      harbor: { shoulder: '#454b4c', base: '#747b78', crown: 'rgba(210,200,164,0.54)', mark: 'rgba(216,207,177,0.7)', dash: [18, 24] },
      foundry: { shoulder: '#3b3c3b', base: '#5c5c56', crown: 'rgba(180,145,91,0.28)', mark: 'rgba(219,177,99,0.72)', dash: [24, 18] },
      hatchery: { shoulder: '#4e4934', base: '#786543', crown: 'rgba(157,131,78,0.34)', mark: 'rgba(194,172,119,0.58)', dash: [9, 25] },
      outpost: { shoulder: '#7499b2', base: '#abcadb', crown: 'rgba(116,148,159,0.5)', mark: 'rgba(239,249,249,0.82)', dash: [20, 21] },
      mausoleum: { shoulder: '#51534d', base: '#928972', crown: 'rgba(204,189,152,0.45)', mark: 'rgba(215,204,172,0.7)', dash: [11, 17] },
      airbase: { shoulder: '#3c3f42', base: '#66625c', crown: 'rgba(255,255,255,0.5)', mark: 'rgba(250,250,245,0.85)', dash: [30, 26] },
      vehicleRange: { shoulder: '#4d584b', base: '#8d9280', crown: '#bdc3af', mark: '#e1d9a3', dash: [22, 22] },
    };
    const style = palette[g.mapId];
    ctx.strokeStyle = style.shoulder;
    ctx.lineWidth = g.mapId === 'island' ? 66 : 80;
    ctx.stroke(this.roadPath);
    ctx.strokeStyle = style.base;
    ctx.lineWidth = g.mapId === 'island' ? 54 : 62;
    ctx.stroke(this.roadPath);
    if (g.mapId === 'outpost') {
      // Packed snow lane with two subtle vehicle ruts.
      ctx.strokeStyle = 'rgba(91,126,139,0.42)';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 20]);
      ctx.stroke(this.roadPath);
      ctx.strokeStyle = 'rgba(250,255,255,0.72)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([15, 33]);
    } else if (g.mapId === 'mausoleum') {
      // Small joints make the pale road read as fitted stone slabs.
      ctx.strokeStyle = 'rgba(67,67,59,0.28)';
      ctx.lineWidth = 7;
      ctx.setLineDash([3, 21]);
      ctx.stroke(this.roadPath);
      ctx.strokeStyle = style.mark;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 20]);
    } else {
      ctx.strokeStyle = style.crown;
      ctx.lineWidth = g.mapId === 'island' ? 6 : g.mapId === 'harbor' || g.mapId === 'foundry' ? 2.2 : 5;
      ctx.setLineDash(style.dash);
    }
    ctx.stroke(this.roadPath);
    ctx.setLineDash([]);
    const paving = g.map.doorPaving ?? [];
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'bevel';
    for (const [index, p] of paving.entries()) {
      const i = g.map.roads.length - paving.length + index;
      const path = g.map.roads[i];
      const width = g.map.roadWidths?.[i] ?? 69;
      ctx.beginPath();
      ctx.moveTo(path[0], path[1]);
      for (let j = 2; j < path.length; j += 2) ctx.lineTo(path[j], path[j + 1]);
      ctx.lineWidth = width;
      ctx.strokeStyle = ctx.fillStyle = style.shoulder;
      ctx.stroke();
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.lineWidth = width - 8;
      ctx.strokeStyle = ctx.fillStyle = style.base;
      ctx.stroke();
      ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
    }

  }

  private drawWater(g: Game) {
    const ctx = this.ctx, w = g.map.water;
    if (!w.some((pool) => this.inView(pool.x, pool.y, (pool.w || pool.r * 2) + 40))) return;
    const frozen = g.mapId === 'outpost';
    if (g.mapId!=='hatchery' && this.waterLayer) ctx.drawImage(this.waterLayer,0,0,g.map.w,g.map.h);
    const t = g.realT;
    ctx.strokeStyle = frozen ? 'rgba(220,242,246,0.27)' : 'rgba(205,232,216,0.16)';
    ctx.lineWidth = .8;
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      if(g.mapId==='hatchery' && !c.w) continue; // Lobes are connected; ripple only in the wider channels.
      const rw = c.w || c.r * 2;
      for (let k = 0; k < 2; k++) {
        const ph = (t * 0.35 + i * 0.3 + k * 0.5) % 1;
        ctx.globalAlpha = 1 - ph;
        const wx = c.x + Math.sin(i * 3 + k) * rw * 0.14;
        const wy = c.y + Math.cos(i * 2 + k) * (c.h || c.r * 2) * 0.1;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 10 + ph * 40, 5 + ph * 18, 0, 0, TAU);
        ctx.stroke();
      }
    }
    if (frozen) {
      ctx.save();
      ctx.beginPath();
      for (const pool of w) {
        if (pool.w && pool.h) ctx.rect(pool.x - pool.w / 2, pool.y - pool.h / 2, pool.w, pool.h);
      }
      ctx.clip();
      ctx.strokeStyle = 'rgba(235,250,252,0.23)';
      ctx.lineWidth = 2;
      for (const [i, pool] of w.entries()) {
        if (!pool.w || !pool.h) continue;
        for (let crack = 0; crack < 3; crack++) {
          const sx = pool.x - pool.w * 0.4 + ((i * 47 + crack * 89) % Math.max(1, pool.w * 0.8));
          const sy = pool.y - pool.h * 0.35 + ((i * 29 + crack * 31) % Math.max(1, pool.h * 0.7));
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 14, sy + 7);
          ctx.lineTo(sx + 28, sy + 4);
          ctx.lineTo(sx + 41, sy + 13);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = frozen ? '#c1d5d8' : '#5d9a46';
    for (const l of this.lily) {
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0.4, TAU - 0.1);
      ctx.lineTo(l.x, l.y);
      ctx.fill();
    }
  }

  private drawFloors(g: Game) {
    const ctx = this.ctx, v = this.v;
    for (const f of g.map.floors) {
      if (f.x > v.r || f.x + f.w < v.l || f.y > v.b || f.y + f.h < v.t) continue;
      if (((g.mapId === 'hatchery'||g.mapId==='outpost') && !f.roofed) || (g.mapId==='airbase' && f.name==='冰霜雪原')) continue;
      ctx.fillStyle = this.floorPat[f.type];
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 14;
      ctx.strokeRect(f.x + 20, f.y + 20, f.w - 40, f.h - 40);
      paintPlushRoomFloor(ctx,f,g.mapId);
      if(g.map.gauntlet) paintTrialRoom(ctx,f);
      drawStorageFloorMarks(ctx, f);
      if (f.name === '鸭后别墅') paintQueenCourt(ctx, f);
      else if (g.mapId === 'hatchery') paintShop(ctx, f);
      if (g.mode !== 'demo' && g.player.x >= f.x && g.player.y >= f.y && g.player.x <= f.x+f.w && g.player.y <= f.y+f.h) paintPlushRoomFixtures(ctx,f,g.mapId);
      if (f.name === '缝影鬼屋') {
        paintHauntFloor(ctx, f);
        paintHauntFixtures(ctx, f, g.realT);
      }
    }
  }

  private drawDecor(g: Game) {
    const ctx = this.ctx, v = this.v;
    const d = g.map.decor;
    const cold = g.mapId === 'outpost', swamp = g.mapId === 'hatchery', crypt = g.mapId === 'mausoleum';
    const vis: number[] = [];
    for (let i = 0; i < d.length; i++) {
      const o = d[i];
      if (o.x > v.l && o.x < v.r && o.y > v.t && o.y < v.b) vis.push(i);
    }
    // bushes
    ctx.fillStyle = swamp ? '#536b39' : crypt ? '#586244' : cold ? '#496b50' : '#3f6a2e';
    ctx.beginPath();
    for (const i of vis) { const o = d[i]; if (o.t !== 3) continue; ctx.moveTo(o.x + o.s, o.y); ctx.arc(o.x, o.y, o.s, 0, TAU); ctx.moveTo(o.x + o.s * 0.9 + o.s * 0.6, o.y + 4); ctx.arc(o.x + o.s * 0.6, o.y + 4, o.s * 0.9, 0, TAU); }
    ctx.fill();
    ctx.fillStyle = swamp ? '#82954f' : crypt ? '#7d8150' : cold ? '#8ba99a' : '#548a3c';
    ctx.beginPath();
    for (const i of vis) { const o = d[i]; if (o.t !== 3) continue; ctx.moveTo(o.x - 3 + o.s * 0.6, o.y - 3); ctx.arc(o.x - 3, o.y - 3, o.s * 0.6, 0, TAU); }
    ctx.fill();
    if (swamp || crypt || cold) {
      ctx.fillStyle = cold ? 'rgba(244,252,253,0.9)' : swamp ? 'rgba(207,205,128,0.68)' : 'rgba(220,204,151,0.58)';
      ctx.beginPath();
      for (const i of vis) {
        const o = d[i]; if (o.t !== 3) continue;
        ctx.moveTo(o.x + o.s * 0.65, o.y - o.s * 0.5);
        ctx.arc(o.x + o.s * 0.52, o.y - o.s * 0.56, Math.max(1.3, o.s * 0.13), 0, TAU);
      }
      ctx.fill();
    }
    // tufts
    ctx.strokeStyle = cold ? '#e8f2f2' : swamp ? '#9aa75b' : crypt ? '#9a9869' : g.mapId === 'foundry' ? '#9a8058' : '#4f7836';
    ctx.lineWidth = cold ? 1.35 : 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const i of vis) {
      const o = d[i];
      if (o.t !== 0) continue;
      ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.s * 0.5, o.y - o.s);
      ctx.moveTo(o.x, o.y); ctx.lineTo(o.x, o.y - o.s * 1.2);
      ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.s * 0.5, o.y - o.s);
    }
    ctx.stroke();
    // crops
    ctx.fillStyle = '#86a843';
    ctx.beginPath();
    for (const i of vis) { const o = d[i]; if (o.t !== 4) continue; ctx.moveTo(o.x + o.s, o.y); ctx.ellipse(o.x, o.y, o.s, o.s * 0.45, o.rot, 0, TAU); ctx.moveTo(o.x + o.s * 0.45, o.y); ctx.ellipse(o.x, o.y, o.s * 0.45, o.s, o.rot, 0, TAU); }
    ctx.fill();
    // pebbles
    ctx.fillStyle = cold ? '#d6e4e6' : g.mapId === 'foundry' ? '#85847b' : '#a19c90';
    ctx.beginPath();
    for (const i of vis) { const o = d[i]; if (o.t !== 2) continue; ctx.moveTo(o.x + o.s, o.y); ctx.ellipse(o.x, o.y, o.s, o.s * 0.7, o.rot, 0, TAU); }
    ctx.fill();
    // flowers
    const fc = cold ? ['#eff8f8', '#b7dfeb', '#ffffff', '#d8e2eb']
      : swamp ? ['#f1e59c', '#ef9fba', '#f4f0d9', '#cbb3e5']
        : crypt ? ['#e9d18b', '#dfbdc2', '#f2e6ba', '#cfc4a7']
          : ['#f4e8a0', '#f2a7c3', '#ffffff', '#c9a7f2'];
    const flowerDecor = vis.map((i) => d[i]).filter((o) => o.t === 1);
    for (const o of flowerDecor) {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rot);
      if (!cold && !swamp && !crypt && g.mapId !== 'harbor') {
        ctx.fillStyle = fc[o.c % fc.length];
        ctx.beginPath(); ctx.arc(0, 0, o.s, 0, TAU); ctx.fill();
        ctx.restore();
        continue;
      }
      if (!cold && (swamp || crypt || g.mapId === 'harbor')) {
        ctx.strokeStyle = swamp ? '#6d8746' : '#687b4b';
        ctx.lineWidth = Math.max(1, o.s * 0.22);
        ctx.beginPath(); ctx.moveTo(0, o.s * 0.18); ctx.lineTo(0, o.s * 1.8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, o.s * 1.05); ctx.lineTo(-o.s * 0.75, o.s * 0.78); ctx.moveTo(0, o.s * 1.35); ctx.lineTo(o.s * 0.68, o.s * 1.08); ctx.stroke();
      }
      ctx.fillStyle = fc[o.c % fc.length];
      if (cold) {
        for (let petal = 0; petal < 5; petal++) {
          const a = petal * TAU / 5;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * o.s * 0.55, Math.sin(a) * o.s * 0.55, Math.max(1.2, o.s * 0.35), Math.max(1, o.s * 0.23), a, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#96bbc5';
      } else {
        for (let petal = 0; petal < 5; petal++) {
          const a = petal * TAU / 5;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * o.s * 0.52, Math.sin(a) * o.s * 0.52, Math.max(1, o.s * 0.36), Math.max(0.8, o.s * 0.22), a, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#e4bd58';
      }
      ctx.beginPath(); ctx.arc(0, 0, Math.max(1.2, o.s * 0.24), 0, TAU); ctx.fill();
      ctx.restore();
    }
    // Marsh reeds and harbor-edge grass use a different, taller silhouette than lawn tufts.
    if (swamp || g.mapId === 'harbor') {
      ctx.lineCap = 'round';
      for (const i of vis) {
        const o = d[i]; if (o.t !== 5) continue;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
        for (let blade = -2; blade <= 2; blade++) {
          const bx = blade * o.s * 0.22, lean = blade * o.s * 0.2;
          ctx.strokeStyle = blade % 2 ? '#78904b' : swamp ? '#657b3f' : '#81916a';
          ctx.lineWidth = Math.max(1.2, o.s * 0.13);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(bx + lean * 0.4, -o.s * 0.55, bx + lean, -o.s * (1.2 + (Math.abs(blade) % 2) * 0.18)); ctx.stroke();
          if (blade === 0 || blade === 2) {
            ctx.fillStyle = '#c4a76a';
            ctx.beginPath(); ctx.ellipse(bx + lean, -o.s * 1.2, o.s * 0.13, o.s * 0.32, -0.15, 0, TAU); ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }

  private drawExtractGround(g: Game) {
    const ctx = this.ctx, t = g.realT;
    for (const e of g.extracts) {
      if (!this.inView(e.x, e.y, e.r + 40)) continue;
      const active = g.exZone === e;
      ctx.fillStyle = active ? 'rgba(90,255,150,0.2)' : 'rgba(90,255,150,0.1)';
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(t * 0.4);
      ctx.strokeStyle = 'rgba(110,255,160,0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([18, 12]);
      ctx.beginPath(); ctx.arc(0, 0, e.r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const pulse = (t * 0.8) % 1;
      ctx.strokeStyle = `rgba(110,255,160,${0.5 * (1 - pulse)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (0.3 + pulse * 0.7), 0, TAU); ctx.stroke();
      if (active) {
        ctx.strokeStyle = '#7dffb0';
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r - 8, -Math.PI / 2, -Math.PI / 2 + (g.exProg / EXTRACT_TIME) * TAU); ctx.stroke();
      }
    }
  }

  private drawDecals(g: Game) {
    const ctx = this.ctx;
    for (const d of g.decals) {
      if (!this.inView(d.x, d.y, d.r * 2)) continue;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.drawImage(this.scorch, -d.r * 1.6, -d.r * 1.6, d.r * 3.2, d.r * 3.2);
      ctx.restore();
    }
  }

  private drawGroundShadows(g: Game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(16,26,12,0.26)';
    ctx.beginPath();
    for (const t of g.map.trees) {
      if (!this.inView(t.x, t.y, t.r * 2)) continue;
      ctx.moveTo(t.x + 12 + t.r, t.y + 14);
      ctx.ellipse(t.x + 12, t.y + 14, t.r, t.r * 0.85, 0, 0, TAU);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    for (const s of this.tall) {
      if (s.kind === 'raid_gate' && s.dead) continue;
      if (s.kind === 'asset' && (g.mapId === 'desert' || g.mapId === 'playland')) continue;
      if (s.x > this.v.r || s.x + s.w < this.v.l || s.y > this.v.b || s.y + s.h < this.v.t) continue;
      ctx.rect(s.x + 6, s.y + 8, s.w, s.h);
    }
    ctx.fill();
  }

  /** 俯视角场景道具（载具/小船/码头设施），程序化绘制，带视口剔除。 */
  private drawScenery(g: Game) {
    const props = g.map.props;
    if (!props || props.length === 0) return;
    const ctx = this.ctx;
    const pyramid = g.mapId === 'desert' ? pyramidChamberAt(g.map, g.player.x, g.player.y) : undefined;
    for (const p of props) {
      if (p.kind === 'pyramid_plush' && p.solid === false && belongsToPyramidChamber(p, pyramid)) continue;
      const box = propBox(p);
      const margin = p.railLoop ? p.railLoop.straight / 2 + p.railLoop.radius + 30 : Math.max(box.hw,box.hh,80 * p.scale);
      if (!this.inView(p.x, p.y, margin)) continue;
      const stock = p.kind === 'vending_machine'
        ? g.containers.find(c => c.type === 'vending' && c.x === p.x && c.y === p.y) : undefined;
      drawScenery(ctx, p, g.realT);
      if (stock && stock.revealed >= stock.items.length) {
        ctx.fillStyle = 'rgba(10,18,20,0.48)';
        ctx.fillRect(p.x - 18 * p.scale, p.y - 44 * p.scale, 28 * p.scale, 54 * p.scale);
      }
    }
  }

  private drawContainers(g: Game) {
    const ctx = this.ctx, t = g.realT;
    for (const c of g.containers) {
      if (!this.inView(c.x, c.y, 40)) continue;
      const done = c.revealed >= c.items.length;
      if (c.body) {
        const type = c.etype ?? 'bandit';
        const st = STYLES[type], def = ENEMIES[type];
        ctx.globalAlpha = 0.92;
        if (isCritter(type)) paintCritter(ctx,type,c.x,c.y,c.w / 2,c.angle,0,undefined,true);
        else if (type === 'teddyBear') drawBearCorpse(ctx,c);
        else drawDuck(ctx, c.x, c.y, c.angle, c.w / 2, st, 0, false, null, 0, type === 'chicken' ? 1 : def.boss ? 2 : 0, true);
        ctx.globalAlpha = 1;
      } else if (c.type === 'vending') {
        if (!g.map.props.some(p => p.kind === 'vending_machine' && p.x === c.x && p.y === c.y)) {
          drawScenery(ctx, { kind: 'vending_machine', x: c.x, y: c.y, rot: 0, scale: Math.min(c.w / 56, c.h / 104) });
          if (done) {
            ctx.fillStyle = 'rgba(10,18,20,.28)';
            ctx.fillRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h);
          }
        }
      } else this.drawCrate(c, t);
      if (!done) {
        const by = c.y - (c.body ? 22 : c.h / 2 + 12) + Math.sin(t * 3 + c.id) * 3;
        ctx.fillStyle = c.revealed > 0 ? '#ffe9a0' : '#fff6cf';
        ctx.beginPath();
        ctx.moveTo(c.x, by - 6); ctx.lineTo(c.x + 4.5, by); ctx.lineTo(c.x, by + 6); ctx.lineTo(c.x - 4.5, by);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(80,60,10,0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (g.nearC === c || (g.search && g.search.c === c)) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -t * 20;
        if (c.body) { ctx.beginPath(); ctx.arc(c.x, c.y, 24, 0, TAU); ctx.stroke(); }
        else ctx.strokeRect(c.x - c.w / 2 - 5, c.y - c.h / 2 - 5, c.w + 10, c.h + 10);
        ctx.setLineDash([]);
      }
    }
  }

  private drawCrate(c: Container, t: number) {
    const ctx = this.ctx;
    const sh = c.shake > 0 ? Math.sin(t * 70) * c.shake * 8 : 0;
    const w = c.w, h = c.h, x = c.x - w / 2 + sh, y = c.y - h / 2;
    ctx.fillStyle = 'rgba(32,29,26,.24)';
    rr(ctx, x - 1, y + 1.5, w + 3.5, h + 3, 4);
    ctx.fill();
    const done = c.revealed >= c.items.length;
    const rounded = (rx: number, ry: number, rw: number, rh: number, radius: number, fill: string, stroke?: string, width = 1) => {
      rr(ctx, rx, ry, rw, rh, radius);
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    };
    switch (c.type) {
      case 'crate':
      case 'toolbox':
      case 'medbox':
      case 'weaponcase':
      case 'duffel':
      case 'treasure_chest':
        paintLoot(ctx,c.type,x,y,w,h,c.open>0);
        if (done) rounded(x,y,w,h,4,'rgba(20,20,20,.35)');
        return;
      case 'pc':
        rounded(x, y, w, h, 3, '#604b3b', '#302822', 1.2);
        rounded(x + 3, y + 3, w - 6, h - 6, 2, '#414852');
        for (let vent = 0; vent < 3; vent++) ctx.fillRect(x + 5, y + 12 + vent * 4, w * 0.42, 1.3);
        ctx.fillStyle = (Math.sin(t * 4 + c.id) > 0 && !done) ? '#4ad1ff' : '#1f6f8a';
        ctx.beginPath(); ctx.arc(x + w - 6, y + 7, 1.6, 0, TAU); ctx.fill();
        break;
      case 'desktop': {
        // Separate monitor and keyboard; the nearby searchable pc case completes the workstation.
        const screenW = w * 0.78, screenH = h * 0.6;
        rounded(x + 1, y + 1, screenW, screenH, 3, '#222831', '#11161b', 1.2);
        rounded(x + 4, y + 4, screenW - 6, screenH - 7, 2, done ? '#27485b' : '#286f87');
        ctx.fillStyle = 'rgba(173,242,255,0.75)';
        ctx.fillRect(x + 6, y + 6, screenW * 0.25, 1.6);
        ctx.fillRect(x + 6, y + 10, screenW * 0.48, 1.2);
        ctx.fillStyle = '#69d8e8';
        ctx.fillRect(x + screenW * 0.61, y + screenH * 0.54, screenW * 0.16, 2);
        rounded(x + screenW * 0.36, y + screenH - 1, screenW * 0.18, h * 0.12, 1.5, '#6d7680');
        rounded(x + screenW * 0.2, y + h * 0.69, screenW * 0.56, h * 0.11, 1.5, '#624d3b', '#302822', 0.8);
        for (let key = 0; key < 6; key++) ctx.fillRect(x + screenW * 0.23 + key * screenW * 0.075, y + h * 0.72, 1.5, 1.1);
        rounded(x + w * .64, y + h * .82, w * .16, 2.1, .8, '#d0a274');
        break;
      }
      case 'laptop': {
        rounded(x + 1, y + 1, w - 2, h - 2, 3, '#614b3b', '#302822', 1.2);
        rounded(x + 4, y + 3, w - 8, h * 0.43, 2, done ? '#253f4b' : '#28758d', '#1a272e', 0.8);
        ctx.fillStyle = 'rgba(184,244,255,0.8)';
        ctx.fillRect(x + 7, y + 6, w * 0.42, 1.4);
        ctx.fillRect(x + 7, y + 9, w * 0.58, 1);
        ctx.fillStyle = '#bac4ca';
        for (let row = 0; row < 2; row++) for (let key = 0; key < 6; key++) {
          ctx.fillRect(x + 5 + key * (w - 10) / 6, y + h * 0.59 + row * 3, 2.2, 1.3);
        }
        rounded(x + w * 0.38, y + h * 0.78, w * 0.24, h * 0.12, 1.2, '#697782');
        rounded(x + w * .42, y + h * .92, w * .18, 2, .8, '#d0a274');
        break;
      }
      case 'safe':
        rounded(x, y, w, h, 2, '#ab784d', '#563a29', 2);
        rounded(x + 3, y + 3, w - 6, h - 6, 1.5, '#454f53', '#282e30', 1.2);
        rounded(x + 4, y + h * .3, 2.5, h * .36, .7, '#869294');
        rounded(x + w * .72, y + h * .42, 3, h * .2, .7, '#d1a768');
        ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.arc(c.x + sh, c.y, 6, 0, TAU); ctx.fill();
        ctx.fillStyle = '#4c585b'; ctx.beginPath(); ctx.arc(c.x + sh, c.y, 3.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#454b52'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c.x + sh, c.y); ctx.lineTo(c.x + sh + Math.cos(t + c.id) * 5, c.y + Math.sin(t + c.id) * 5); ctx.stroke();
        break;
      case 'coin_pile': {
        const coins = [
          [x + w * 0.28, y + h * 0.55, 5], [x + w * 0.52, y + h * 0.68, 5.5], [x + w * 0.72, y + h * 0.48, 4.5],
          [x + w * 0.4, y + h * 0.35, 4], [x + w * 0.66, y + h * 0.28, 4.4], [x + w * 0.52, y + h * 0.48, 5.5],
        ] as const;
        for (const [cx, cy, radius] of coins) {
          ctx.fillStyle = '#b67e22'; ctx.beginPath(); ctx.ellipse(cx + 1, cy + 2, radius, radius * 0.68, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#efc34e'; ctx.beginPath(); ctx.ellipse(cx, cy, radius, radius * 0.68, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#a46c1b'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = 'rgba(255,245,183,0.8)'; ctx.fillRect(cx - radius * 0.42, cy - 0.7, radius * 0.7, 1);
        }
        break;
      }
    }
    if (c.open > 0) {
      ctx.fillStyle = 'rgba(15,12,8,0.55)';
      ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    }
    if (done) { ctx.fillStyle = 'rgba(20,20,20,0.35)'; ctx.fillRect(x, y, w, h); }
  }

  private drawLow() {
    const ctx = this.ctx, v = this.v;
    for (const s of this.low) {
      if (s.t === 0) { if (s.x > v.r || s.x + s.w < v.l || s.y > v.b || s.y + s.h < v.t) continue; }
      else if (!this.inView(s.x, s.y, s.r)) continue;
      switch (s.kind) {
        case 'sandbag': {
          ctx.fillStyle = '#8f7a52';
          rr(ctx, s.x, s.y, s.w, s.h, 6); ctx.fill();
          ctx.fillStyle = '#c4ad7e';
          const horiz = s.w > s.h;
          const n = Math.max(2, Math.round((horiz ? s.w : s.h) / 20));
          for (let i = 0; i < n; i++) {
            if (horiz) { rr(ctx, s.x + (i * s.w) / n + 1.5, s.y + 2, s.w / n - 3, s.h - 4, 6); }
            else { rr(ctx, s.x + 2, s.y + (i * s.h) / n + 1.5, s.w - 4, s.h / n - 3, 6); }
            ctx.fill();
          }
          break;
        }
        case 'car': {
          const cols = ['#c0392b', '#2e6fb5', '#d9a21b', '#5f7c3a'];
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(ctx, s.x + 4, s.y + 6, s.w, s.h, 10); ctx.fill();
          ctx.fillStyle = '#1d1f22';
          const horiz = s.w > s.h;
          if (horiz) { ctx.fillRect(s.x + 14, s.y - 3, 18, s.h + 6); ctx.fillRect(s.x + s.w - 32, s.y - 3, 18, s.h + 6); }
          else { ctx.fillRect(s.x - 3, s.y + 14, s.w + 6, 18); ctx.fillRect(s.x - 3, s.y + s.h - 32, s.w + 6, 18); }
          ctx.fillStyle = cols[s.v % 4]; rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.fill();
          ctx.fillStyle = '#2a3440';
          if (horiz) { rr(ctx, s.x + s.w * 0.25, s.y + 5, s.w * 0.5, s.h - 10, 6); }
          else { rr(ctx, s.x + 5, s.y + s.h * 0.25, s.w - 10, s.h * 0.5, 6); }
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          if (horiz) ctx.fillRect(s.x + s.w * 0.3, s.y + 8, s.w * 0.4, 3); else ctx.fillRect(s.x + 8, s.y + s.h * 0.3, 3, s.h * 0.4);
          paintFlatPatch(ctx, 'car', s.x, s.y, s.w, s.h, s.v);
          break;
        }
        case 'pump':
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(s.x + 3, s.y + 4, s.w, s.h);
          ctx.fillStyle = '#e8e2d4'; ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.fillStyle = '#c0392b'; ctx.fillRect(s.x, s.y, s.w, 12);
          ctx.fillStyle = '#222'; ctx.fillRect(s.x + 6, s.y + 18, s.w - 12, 8);
          break;
        case 'fence': {
          ctx.fillStyle = 'rgba(70,55,35,0.85)';
          ctx.fillRect(s.x, s.y, s.w, s.h);
          ctx.fillStyle = '#5c4630';
          const horiz = s.w > s.h;
          const len = horiz ? s.w : s.h;
          for (let d = 0; d <= len; d += 40) {
            if (horiz) ctx.fillRect(s.x + d - 3, s.y - 3, 6, s.h + 6); else ctx.fillRect(s.x - 3, s.y + d - 3, s.w + 6, 6);
          }
          break;
        }
        case 'rock':
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(ctx, s.x + 4, s.y + 5, s.r, s.r * 0.85);
          ctx.fillStyle = '#7f7d77'; ell(ctx, s.x, s.y, s.r, s.r * 0.88);
          ctx.fillStyle = '#9d9b94'; ell(ctx, s.x - s.r * 0.25, s.y - s.r * 0.25, s.r * 0.55, s.r * 0.45);
          break;
        case 'hay':
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ell(ctx, s.x + 4, s.y + 6, s.r, s.r * 0.9);
          ctx.fillStyle = '#d9b75a'; ell(ctx, s.x, s.y, s.r, s.r);
          ctx.strokeStyle = '#b08e3c'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.6, 0, 4.5); ctx.stroke();
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.25, 1, 5.5); ctx.stroke();
          break;
        case 'barrel':
          if (s.dead) {
            ctx.fillStyle = '#2a2420'; ell(ctx, s.x, s.y, s.r * 0.8, s.r * 0.6);
            break;
          }
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ell(ctx, s.x + 3, s.y + 4, s.r, s.r);
          ctx.fillStyle = '#b3342a'; ell(ctx, s.x, s.y, s.r, s.r);
          ctx.strokeStyle = '#7d2019'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.65, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#f2c230';
          ctx.beginPath(); ctx.moveTo(s.x, s.y - 6); ctx.lineTo(s.x + 5.5, s.y + 4); ctx.lineTo(s.x - 5.5, s.y + 4); ctx.closePath(); ctx.fill();
          if (s.hp < 20) { ctx.fillStyle = `rgba(255,${150 + Math.random() * 80},40,0.9)`; ell(ctx, s.x + 4, s.y - 4, 3 + Math.random() * 3, 3 + Math.random() * 3); }
          break;
        case 'tree':
          ctx.fillStyle = '#5c4126'; ell(ctx, s.x, s.y, s.r, s.r);
          break;
      }
    }
  }

  private drawParticles(g: Game, layer: number) {
    const ctx = this.ctx;
    for (const q of g.particles) {
      const isHigh = q.type === P_SMOKE;
      if ((layer === 1) !== isHigh) continue;
      if (q.type === P_SPARK || q.type === P_FIRE || q.type === P_MUZZLE || q.type === P_STAR) continue;
      if (!this.inView(q.x, q.y, 40 + q.size)) continue;
      const a = q.life / q.max;
      switch (q.type) {
        case P_FEATHER: {
          ctx.globalAlpha = Math.min(1, a * 2.5);
          ctx.fillStyle = 'rgba(0,0,0,0.15)';
          if (q.z > 1) ell(ctx, q.x, q.y + 2, q.size * 0.9, q.size * 0.4);
          ctx.fillStyle = q.color;
          ell(ctx, q.x, q.y - q.z, q.size, q.size * 0.42, q.rot);
          break;
        }
        case P_CASING:
          ctx.globalAlpha = Math.min(1, a * 3);
          ctx.fillStyle = q.color;
          ctx.save(); ctx.translate(q.x, q.y - q.z); ctx.rotate(q.rot); ctx.fillRect(-q.size, -q.size * 0.45, q.size * 2, q.size * 0.9); ctx.restore();
          break;
        case P_DEBRIS:
          ctx.globalAlpha = Math.min(1, a * 3);
          ctx.fillStyle = q.color;
          ctx.save(); ctx.translate(q.x, q.y - q.z); ctx.rotate(q.rot); ctx.fillRect(-q.size, -q.size, q.size * 2, q.size * 1.4); ctx.restore();
          break;
        case P_DUST:
        case P_SMOKE:
          ctx.globalAlpha = a * (q.type === P_SMOKE ? 1 : 0.9);
          ctx.fillStyle = q.color;
          ell(ctx, q.x, q.y, q.size, q.size);
          break;
        case P_RING:
          ctx.globalAlpha = a;
          ctx.strokeStyle = q.color;
          ctx.lineWidth = 2 + a * 5;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, TAU); ctx.stroke();
          break;
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawGrenades(g: Game) {
    const ctx = this.ctx;
    for (const gr of g.grenades) {
      const def = THROWABLES[gr.kind];
      const body = gr.egg ? '#f4edda' : gr.kind === 'smoke' ? '#8e9ba1' : gr.kind === 'flash' ? '#e8dfa8' : gr.kind === 'fire' ? '#a4472c' : '#3d4a2c';
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ell(ctx, gr.x + 2, gr.y + 3, 5, 3.5);
      ctx.fillStyle = body;
      ell(ctx, gr.x, gr.y - gr.z, gr.egg ? 5 : 6, gr.egg ? 6.5 : 6);
      if (gr.egg) {
        ctx.fillStyle = '#d9c9a4';
        ell(ctx, gr.x - 1.5, gr.y - gr.z - 1.5, 2, 2.5);
      }
      ctx.fillStyle = (gr.fuse < 0.6 ? Math.sin(g.realT * 40) > 0 : Math.sin(g.realT * 14) > 0) ? '#ff4040' : def.color;
      ell(ctx, gr.x + Math.cos(gr.spin) * 2, gr.y - gr.z + Math.sin(gr.spin) * 2, 2, 2);
      if (gr.z < 4 && gr.kind !== 'flash') {
        const warn = Math.max(0.08, 0.55 * (1 - gr.fuse / def.fuse));
        ctx.strokeStyle = gr.kind === 'smoke' ? `rgba(190,205,215,${warn})` : gr.kind === 'fire' ? `rgba(255,110,50,${warn})` : `rgba(255,70,50,${warn})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.arc(gr.x, gr.y, def.radius, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  private drawZones(g: Game) {
    const ctx = this.ctx;
    for (const f of g.fires) {
      if (isBurn(f, g.mapId)) continue;
      const fade = Math.min(1, (f.dur - f.t) / 1.2);
      const grd = ctx.createRadialGradient(f.x, f.y, 6, f.x, f.y, f.r);
      grd.addColorStop(0, f.cotton ? `rgba(243,174,211,${0.45 * fade})` : f.sunlight ? `rgba(255,197,83,${0.68 * fade})` : `rgba(255,140,40,${0.3 * fade})`);
      grd.addColorStop(0.7, f.cotton ? `rgba(220,140,184,${0.3 * fade})` : f.sunlight ? `rgba(220,132,43,${0.46 * fade})` : `rgba(220,70,24,${0.18 * fade})`);
      grd.addColorStop(1, 'rgba(180,40,20,0)');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,150,60,${0.4 * fade})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const s of g.smokes) {
      const edge = Math.min(1, s.t / 0.5, (s.dur - s.t) / 0.8);
      ctx.save();
      ctx.globalAlpha = 0.72 * edge;
      for (let i = 0; i < 5; i++) {
        const a = s.pulse * 0.35 + (i / 5) * TAU;
        const d = s.r * (0.28 + 0.07 * Math.sin(s.pulse * 1.4 + i));
        const grd = ctx.createRadialGradient(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 8, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, s.r * 0.78);
        grd.addColorStop(0, 'rgba(206,214,218,0.5)');
        grd.addColorStop(1, 'rgba(182,193,199,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, s.r * 0.78, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawEnemies(g: Game) {
    const ctx = this.ctx;
    const raid = g.mode !== 'demo';
    for (const e of g.enemies) {
      if (e.dead || (raid && e.visA < 0.03)) continue;
      ctx.globalAlpha = raid ? e.visA : 1;
      const phase = e.def.encounter?.phases[e.skillPhase];
      if (phase && this.inView(e.x, e.y, phase.range)) this.drawBossWindup(e, phase.range, g.realT);
      if (!this.inView(e.x, e.y, 60)) continue;
      const kind = e.type === 'chicken' ? 1 : e.def.boss ? 2 : 0;
      let ang = e.aim;
      if (e.special === 'stun') ang += Math.sin(g.realT * 20) * 0.3;
      const paint = () => {
        if (isCritter(e.type)) paintCritter(ctx,e.type,e.x,e.y,e.r,ang,e.walk,e.critter);
        else if (g.mapId === 'desert' || e.type === 'pharaohFalcon') drawDesertRaptor(ctx, e, ang);
        else drawDuck(ctx, e.x, e.y, ang, e.r, STYLES[e.type], e.walk, e.flash > 0, e.weapon, e.kick, kind);
      };
      if (e.special === 'honkWind' || e.special === 'chargeWind' || e.special === 'summonWind') {
        const s = 1 + Math.sin(g.realT * 40) * 0.04;
        ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s); ctx.translate(-e.x, -e.y);
        paint();
        ctx.restore();
      } else paint();
      if (e.def.boss) this.drawBossIdentity(e);
      if (e.chillT > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, e.chillT * 0.5) * (raid ? e.visA : 1);
        ctx.strokeStyle = '#9fe6ff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, 0, TAU); ctx.stroke();
        for (let i = 0; i < 3; i++) {
          const a = g.realT * 1.6 + i * 2.1;
          ctx.beginPath();
          ctx.moveTo(e.x + Math.cos(a) * (e.r + 9), e.y + Math.sin(a) * (e.r + 9));
          ctx.lineTo(e.x + Math.cos(a) * (e.r + 15), e.y + Math.sin(a) * (e.r + 15));
          ctx.stroke();
        }
        ctx.restore();
      }
      // Shield duck carries a kite shield on its facing side — signal where to aim.
      if (e.type === 'shield' && e.armor > 0) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(ang);
        const sr = e.r;
        ctx.fillStyle = e.armor / e.armorMax > 0.5 ? '#5b7590' : '#4a4f58';
        ctx.strokeStyle = '#a8c8e8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sr * 0.35, -sr * 0.95);
        ctx.lineTo(sr * 0.95, -sr * 0.7);
        ctx.lineTo(sr * 1.05, 0);
        ctx.lineTo(sr * 0.95, sr * 0.7);
        ctx.lineTo(sr * 0.35, sr * 0.95);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d9e6f2';
        ctx.fillRect(sr * 0.62, -sr * 0.12, sr * 0.2, sr * 0.24);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Large, rounded signature gear makes each late-game boss readable at play scale. */
  private drawBossIdentity(e: Enemy) {
    const ctx = this.ctx, r = e.r;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.aim);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if(e.type==='teddyBear'&&e.phase===1) {
      ctx.shadowColor='#ff3c44';ctx.shadowBlur=8;ctx.fillStyle='#ff3c44';
      for(const side of [-1,1]) ell(ctx,r*1.17,side*r*.27,r*.12,r*.09);
      ctx.shadowBlur=0;
    }
    if (e.type === 'broodQueen') {
      // A woven egg sling and three bright eggs mark the summoner at a glance.
      ctx.fillStyle = '#615f37'; ctx.strokeStyle = '#d6c47a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(-r * 0.78, 0, r * 0.56, r * 0.78, 0, 0, TAU); ctx.fill(); ctx.stroke();
      for (const [x, y] of [[-r * 0.92, -r * 0.34], [-r * 0.92, r * 0.34], [-r * 0.62, 0]] as const) {
        ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.15, r * 0.21, -0.18, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#b6a36a'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x - r * 0.06, y - r * 0.12, r * 0.08, r * 0.04);
      }
      ctx.fillStyle = '#f4d76d';
      for (const [x, y] of [[r * 0.9, -r * 0.88], [r * 1.22, -r * 1.03], [r * 1.5, -r * 0.82]] as const) {
        ctx.beginPath(); ctx.ellipse(x, y, r * 0.13, r * 0.18, -0.22, 0, TAU); ctx.fill();
      }
    } else if (e.type === 'frostMarshal') {
      // Officer's dark ice cape, bright shoulder plates and snowflake insignia.
      ctx.fillStyle = '#31586e'; ctx.strokeStyle = '#9be5ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.72); ctx.quadraticCurveTo(-r * 1.5, 0, -r * 0.55, r * 0.72); ctx.lineTo(-r * 0.18, r * 0.44); ctx.lineTo(-r * 0.18, -r * 0.44); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const y of [-r * 0.72, r * 0.72]) {
        ctx.fillStyle = '#8ddcf4'; ctx.beginPath(); ctx.ellipse(-r * 0.18, y, r * 0.32, r * 0.22, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
      const sx = r * 0.2, sy = 0, sr = r * 0.22;
      ctx.strokeStyle = '#e4fbff'; ctx.lineWidth = Math.max(1.5, r * 0.055);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr); ctx.stroke();
      }
      ctx.fillStyle = '#e4fbff'; ctx.beginPath(); ctx.arc(sx, sy, r * 0.07, 0, TAU); ctx.fill();
    } else if (e.type === 'ironGuard') {
      // Blackened shoulder caps and a crimson ram plate signal the iron warden's frontal armour.
      for (const y of [-r * 0.68, r * 0.68]) {
        ctx.fillStyle = '#1a1013'; ctx.strokeStyle = '#b3262c'; ctx.lineWidth = 2;
        rr(ctx, -r * 0.45, y - r * 0.27, r * 0.68, r * 0.54, r * 0.2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#6d1a1e'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-r * 0.3, y); ctx.lineTo(r * 0.05, y); ctx.stroke();
      }
      ctx.fillStyle = '#a81e24'; ctx.strokeStyle = '#ffb3a3'; ctx.lineWidth = 2;
      rr(ctx, r * 0.12, r * 0.46, r * 0.64, r * 0.38, r * 0.13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd5ad'; ctx.beginPath(); ctx.arc(r * 0.45, r * 0.65, r * 0.09, 0, TAU); ctx.fill();
    } else if (e.type === 'duckKing') {
      // Purple mantle, rounded crown and a gold scepter distinguish the final boss.
      ctx.fillStyle = '#51266e'; ctx.strokeStyle = '#e4c56d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.52, -r * 0.55); ctx.quadraticCurveTo(-r * 1.35, 0, -r * 0.5, r * 0.7); ctx.lineTo(-r * 0.12, r * 0.44); ctx.lineTo(-r * 0.12, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dcae45'; ctx.strokeStyle = '#fff0ae'; ctx.lineWidth = 1.5;
      rr(ctx, r * 0.73, -r * 1.0, r * 0.64, r * 0.2, r * 0.08); ctx.fill(); ctx.stroke();
      for (const x of [r * 0.82, r * 1.04, r * 1.26]) {
        ctx.beginPath(); ctx.arc(x, -r * 1.1, r * 0.11, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = '#f0d274'; ctx.lineWidth = r * 0.12;
      ctx.beginPath(); ctx.moveTo(r * 0.35, r * 0.68); ctx.lineTo(r * 0.78, r * 1.16); ctx.stroke();
      ctx.fillStyle = '#e8c466'; ctx.beginPath(); ctx.arc(r * 0.82, r * 1.2, r * 0.17, 0, TAU); ctx.fill();
      ctx.fillStyle = '#bb70ee'; ctx.beginPath(); ctx.arc(r * 0.82, r * 1.2, r * 0.08, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  private drawBossWindup(e: Enemy, range: number, time: number) {
    if (e.special !== 'chargeWind' && e.special !== 'honkWind' && e.special !== 'summonWind') return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha *= 0.72 + 0.2 * Math.sin(time * 20);
    ctx.beginPath();
    const tint = e.def.encounter?.ringColor;
    const soft = (a: number, fallback: string) => tint?.startsWith('rgba') ? tint.replace(/[\d.]+\)$/, `${a})`) : fallback;
    if (e.special === 'chargeWind') {
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.cdx * range, e.y + e.cdy * range);
      ctx.lineWidth = e.r * 2;
      ctx.strokeStyle = soft(0.3, 'rgba(255,70,56,0.3)');
      ctx.stroke();
      ctx.strokeStyle = tint ?? '#ff5546';
    } else if (e.special === 'summonWind') {
      // Dashed nesting circle: step out of the hatch zone before minions appear.
      ctx.arc(e.x, e.y, Math.min(260, range * 0.42), 0, TAU);
      ctx.fillStyle = soft(0.12, 'rgba(150,240,120,0.12)');
      ctx.fill();
      ctx.strokeStyle = tint ?? '#b4ff8c';
    } else {
      ctx.arc(e.x, e.y, range, 0, TAU);
      ctx.fillStyle = soft(0.14, 'rgba(255,141,50,0.14)');
      ctx.fill();
      ctx.strokeStyle = tint ?? '#ffa94f';
    }
    ctx.setLineDash([14, 9]);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
    if (e.special === 'summonWind') {
      const nestR = Math.min(260, range * 0.42);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + time * 0.15, x = e.x + Math.cos(a) * nestR, y = e.y + Math.sin(a) * nestR;
        ctx.fillStyle = e.type === 'duckKing' ? '#e7c76c' : '#fff0bb';
        ctx.strokeStyle = e.type === 'duckKing' ? '#fff2ba' : '#8eaa58'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y, 6, 9, a, 0, TAU); ctx.fill(); ctx.stroke();
      }
    }
    if (e.special === 'honkWind' && e.type === 'frostMarshal') {
      // Eight ice spokes make the marshal's freezing nova unlike a generic pulse.
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + time * 0.08;
        ctx.strokeStyle = 'rgba(220,250,255,0.9)'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(a) * range * 0.76, e.y + Math.sin(a) * range * 0.76);
        ctx.lineTo(e.x + Math.cos(a) * range * 0.98, e.y + Math.sin(a) * range * 0.98);
        ctx.stroke();
      }
    }
    if (e.special === 'chargeWind' && (e.type === 'ironGuard' || e.type === 'duckKing')) {
      const tx = e.x + e.cdx * range, ty = e.y + e.cdy * range;
      const a = Math.atan2(e.cdy, e.cdx), head = e.type === 'duckKing' ? '#ffe18a' : '#ffb49a';
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
      ctx.fillStyle = head; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -9); ctx.lineTo(-5, 0); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const bossLabel = e.def.encounter?.skillLabels?.[e.castSkill ?? e.def.encounter?.skill ?? 'slam'];
    if (bossLabel) {
      ctx.font = `bold 12px ${FONT_CN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const labelY = e.y - e.r - 30;
      const width = ctx.measureText(bossLabel).width + 20;
      ctx.fillStyle = 'rgba(10,14,18,0.8)'; rr(ctx, e.x - width / 2, labelY - 10, width, 20, 9); ctx.fill();
      ctx.fillStyle = tint ?? '#ffe18a'; ctx.fillText(bossLabel, e.x, labelY);
    }
    ctx.restore();
  }

  private drawPlayer(g: Game) {
    const p = g.player;
    const w = p.weapons[p.cur];
    const style = PLAYER_STYLES[p.character.id];
    let ang = p.aim;
    if (p.rollT > 0) ang += (1 - p.rollT / 0.3) * TAU * (p.rollDx >= 0 ? 1 : -1);
    if (p.rollT > 0) {
      this.ctx.globalAlpha = 0.25;
      drawDuck(this.ctx, p.x - p.rollDx * 18, p.y - p.rollDy * 18, ang - 0.8, p.r, style, p.walk, false, null, 0, 0, false, p.character.id);
      this.ctx.globalAlpha = 1;
    }
    drawDuck(this.ctx, p.x, p.y, ang, p.r, style, p.walk, p.flash > 0, w ? w.def : null, p.kick, 0, false, p.character.id);
  }

  private drawCanopies(g: Game) {
    const ctx = this.ctx, p = g.player, t = g.realT;
    for (const tr of g.map.trees) {
      if (!this.inView(tr.x, tr.y, tr.r * 1.3)) continue;
      const under = g.mode !== 'demo' && Math.hypot(p.x - tr.x, p.y - tr.y) < tr.r * 0.95;
      ctx.globalAlpha = under ? 0.38 : 0.95;
      const s = tr.r * 2.3 + Math.sin(t * 1.3 + tr.x * 0.01) * 1.5;
      const canopy = g.mapId === 'outpost' ? this.snowBushCanopies[tr.v] : this.canopies[tr.v];
      ctx.drawImage(canopy, tr.x - s / 2, tr.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  private drawFog(g: Game) {
    const ctx = this.ctx, p = g.player, v = this.v;
    const ex = p.x, ey = p.y, FAR = 3000;
    ctx.beginPath();
    const q = (ax: number, ay: number, bx: number, by: number) => {
      const dax = ax - ex, day = ay - ey, la = FAR / (Math.hypot(dax, day) || 1);
      const dbx = bx - ex, dby = by - ey, lb = FAR / (Math.hypot(dbx, dby) || 1);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + dbx * lb, by + dby * lb);
      ctx.lineTo(ax + dax * la, ay + day * la);
      ctx.closePath();
    };
    for (const s of this.tall) {
      if (s.x > v.r || s.x + s.w < v.l || s.y > v.b || s.y + s.h < v.t) continue;
      if (s.kind==='raid_gate' && s.dead) continue;
      const x0 = s.x, y0 = s.y, x1 = s.x + s.w, y1 = s.y + s.h;
      if (ey > y0) q(x0, y0, x1, y0);
      if (ex < x1) q(x1, y0, x1, y1);
      if (ey < y1) q(x1, y1, x0, y1);
      if (ex > x0) q(x0, y1, x0, y0);
    }
    ctx.fillStyle = hexA(SIGHT_FOG_COLOR, SIGHT_FOG_OPACITY);
    ctx.fill();
  }

  private drawWalls() {
    const ctx = this.ctx, v = this.v;
    const vis: Solid[] = [];
    for (const s of this.tall) {
      if (s.x > v.r || s.x + s.w < v.l || s.y > v.b || s.y + s.h < v.t) continue;
      vis.push(s);
    }
    ctx.fillStyle = '#2b2723';
    ctx.beginPath();
    for (const s of vis) if (s.kind === 'wall') ctx.rect(s.x, s.y, s.w, s.h);
    ctx.fill();
    ctx.fillStyle = '#4e4740';
    ctx.beginPath();
    for (const s of vis) if (s.kind === 'wall') ctx.rect(s.x + 2, s.y + 2, s.w - 4, s.h - 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    for (const s of vis) if (s.kind === 'wall') ctx.rect(s.x + 2, s.y + 2, s.w - 4, 3);
    ctx.fill();
    for (const s of vis) {
      if (s.kind==='raid_gate' && !s.dead) {
        ctx.fillStyle='#453344'; ctx.fillRect(s.x,s.y,s.w,s.h);
        ctx.fillStyle='#e1b765';
        const horizontal=s.w>s.h;
        for(let at=3; at<Math.max(s.w,s.h);at+=16) {
          if(horizontal)ctx.fillRect(s.x+at,s.y,6,s.h);
          else ctx.fillRect(s.x,s.y+at,s.w,6);
        }
      } else if (s.kind==='castle_wall') {
        ctx.fillStyle='#6f3650'; ctx.fillRect(s.x,s.y,s.w,s.h);
        ctx.strokeStyle='#ddb878';ctx.lineWidth=2;ctx.strokeRect(s.x+2,s.y+2,s.w-4,s.h-4);
      } else if (s.kind === 'cargo') {
        const cols = ['#c8641e', '#2f6c9e', '#a8352b'];
        ctx.fillStyle = cols[s.v % 3];
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        const horiz = s.w > s.h;
        if (horiz) for (let x = s.x + 6; x < s.x + s.w - 4; x += 9) ctx.fillRect(x, s.y + 3, 3, s.h - 6);
        else for (let y = s.y + 6; y < s.y + s.h - 4; y += 9) ctx.fillRect(s.x + 3, y, s.w - 6, 3);
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 3;
        paintFlatPatch(ctx, 'cargo', s.x, s.y, s.w, s.h, s.v);
        ctx.strokeRect(s.x + 1.5, s.y + 1.5, s.w - 3, s.h - 3);
      } else if (s.kind === 'train') {
        const cols = ['#6b3d2b', '#3d4a5c', '#5e6150'];
        ctx.fillStyle = '#222';
        ctx.fillRect(s.x - 3, s.y + 4, s.w + 6, s.h - 8);
        ctx.fillStyle = cols[s.v % 3];
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(s.x, s.y + s.h / 2 - 2, s.w, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        for (let x = s.x + 20; x < s.x + s.w - 10; x += 40) ctx.fillRect(x, s.y + 4, 3, s.h - 8);
      } else if (s.kind === 'rack') {
        const { back, top, shelf, edge, brace, grid } = STORAGE_RACK_FINISH;
        const horizontal = s.w >= s.h, length = Math.max(s.w, s.h), depth = Math.min(s.w, s.h);
        ctx.save();
        ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
        if (!horizontal) ctx.rotate(Math.PI / 2);
        ctx.fillStyle = 'rgba(33,39,37,.23)';
        ctx.fillRect(2 - length / 2, 2 - depth / 2, length + 2, depth + 2);
        ctx.fillStyle = back;
        ctx.fillRect(-length / 2, -depth / 2, length, depth);
        ctx.save();
        ctx.beginPath(); ctx.rect(-length / 2, -depth * .23, length, depth * .34); ctx.clip();
        ctx.strokeStyle = grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let u = -length / 2; u < length / 2 + 8; u += 8) {
          ctx.moveTo(u, -depth * .23); ctx.lineTo(u - depth * .36, depth * .11);
        }
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = top;
        ctx.fillRect(-length / 2, -depth * .5, length, depth * .27);
        ctx.fillStyle = shelf;
        ctx.fillRect(-length / 2, depth * .11, length, depth * .39);
        ctx.fillStyle = edge;
        ctx.fillRect(-length / 2, depth * .44, length, Math.max(1, depth * .06));
        for (const item of STORAGE_RACK_STOCK) {
          const w = Math.min(27, length * item.width), d = depth * item.depth * .67;
          ctx.fillStyle = item.color;
          ctx.fillRect(item.u * length - w / 2, depth * (.28 + item.v / 2) - d / 2, w, d);
        }
        ctx.fillStyle = brace;
        ctx.beginPath();
        ctx.rect(-length / 2 + 3, -depth / 2, 4, depth);
        ctx.rect(length / 2 - 7, -depth / 2, 4, depth);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawProjectile(b: ProjectileVisual, zoom: number) {
    const ctx = this.ctx;
    const { angle, length, width, trail } = projectileFrame(b, zoom);
    const outline = PROJECTILES[b.shape].outline;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(b.x, b.y - (b.z ?? 0));
    ctx.rotate(angle);
    if (trail > 1) {
      ctx.globalAlpha = .55;
      ctx.strokeStyle = b.color ?? PROJECTILE_EDGE;
      ctx.lineWidth = width * .28;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-length * .45 - trail, 0);
      ctx.lineTo(-length * .25, 0);
      ctx.stroke();
    }
    if (b.scarab) {
      const w=width*1.25,l=length*1.4;
      ctx.fillStyle='#dbb25f';
      for(const side of [-1,1]) for(const k of [-1,0,1]) ell(ctx,k*l*.23,side*w*.54,l*.13,w*.10,side*.39);
      ctx.fillStyle='#28777c';ell(ctx,-l*.08,0,l*.55,w*.51);
      ctx.fillStyle='#efc96d';ell(ctx,l*.40,0,l*.22,w*.29);
      ctx.strokeStyle='#f6d283';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(-l*.52,0);ctx.lineTo(l*.26,0);ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.globalAlpha = 1;
    for (const [scale, color] of [[1, b.color ?? PROJECTILE_EDGE], [PROJECTILE_INNER, PROJECTILE_CORE]] as const) {
      ctx.beginPath();
      for (const [x, y] of outline) ctx.lineTo(x * length * scale, y * width * scale);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
    if (b.cargo) this.txt(b.cargo.icon, b.x, b.y - (b.z ?? 0), 17, RARITY_COLORS[b.cargo.rarity], 'center', 800);
  }

  private drawAdditive(g: Game) {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'lighter';
    for (const l of g.lights) {
      if (!this.inView(l.x, l.y, l.r)) continue;
      ctx.globalAlpha = Math.min(1, (l.life / l.max) * 0.9);
      ctx.drawImage(this.glow(l.color), l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    // extraction beacons
    const t = g.realT;
    for (const e of g.extracts) {
      if (!this.inView(e.x, e.y - 200, 300)) continue;
      ctx.globalAlpha = 0.35 + Math.sin(t * 3) * 0.1;
      ctx.drawImage(this.glow('#6dff9e'), e.x - 34, e.y - 420, 68, 440);
      ctx.globalAlpha = 0.25;
      ctx.drawImage(this.glow('#6dff9e'), e.x - e.r * 1.3, e.y - e.r * 1.3, e.r * 2.6, e.r * 2.6);
    }
    for (const b of g.beams) {
      const a = Math.min(1, b.life / b.max * 1.5);
      ctx.globalAlpha = a * 0.9;
      ctx.drawImage(this.glow(b.color), b.x - 30, b.y - 520, 60, 540);
      ctx.globalAlpha = a * 0.6;
      ctx.drawImage(this.glow(b.color), b.x - 90, b.y - 90, 180, 180);
    }
    ctx.globalAlpha = 1;
    for (const b of g.bullets) {
      if (this.inView(b.x, b.y - (b.z ?? 0), 80)) this.drawProjectile(b, g.cam.zoom);
    }
    for (const bomb of g.rangeBombs) {
      if (this.inView(bomb.x, bomb.y - bomb.z, 80))
        this.drawProjectile({ ...bomb, w: 4, shape: 'bomb' }, g.cam.zoom);
    }
    for (const q of g.particles) {
      if (q.type !== P_SPARK && q.type !== P_FIRE && q.type !== P_MUZZLE && q.type !== P_STAR) continue;
      if (!this.inView(q.x, q.y, 40 + q.size)) continue;
      const a = q.life / q.max;
      if (q.type === P_SPARK) {
        ctx.globalAlpha = a;
        ctx.strokeStyle = q.color;
        ctx.lineWidth = q.size;
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03);
        ctx.stroke();
      } else if (q.type === P_FIRE) {
        ctx.globalAlpha = Math.min(1, a * 1.4);
        const s = q.size * 2;
        ctx.drawImage(this.glow(q.color), q.x - s / 2, q.y - s / 2, s, s);
      } else if (q.type === P_MUZZLE) {
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        ctx.fillStyle = q.color;
        const s = q.size;
        ctx.beginPath();
        ctx.moveTo(-2, 0); ctx.lineTo(s * 0.3, -s * 0.35); ctx.lineTo(s * 1.6, 0); ctx.lineTo(s * 0.3, s * 0.35); ctx.closePath();
        ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.2, 0); ctx.lineTo(0, s * 0.6); ctx.lineTo(-s * 0.2, 0); ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.drawImage(this.glow('#ffcf7a'), q.x - s * 1.5, q.y - s * 1.5, s * 3, s * 3);
      } else {
        ctx.globalAlpha = Math.min(1, a * 1.5);
        ctx.fillStyle = q.color;
        const s = q.size;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.6); ctx.lineTo(s * 0.4, -s * 0.4); ctx.lineTo(s * 1.6, 0); ctx.lineTo(s * 0.4, s * 0.4);
        ctx.lineTo(0, s * 1.6); ctx.lineTo(-s * 0.4, s * 0.4); ctx.lineTo(-s * 1.6, 0); ctx.lineTo(-s * 0.4, -s * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  private bubble(x: number, y: number, txt: string, bg: string, fg: string, s: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = bg;
    rr(ctx, -9, -11, 18, 20, 6);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(0, 14); ctx.lineTo(4, 8); ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = `900 15px ${FONT_NUM}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }

  private drawWorldUI(g: Game) {
    const ctx = this.ctx, t = g.realT, raid = g.mode !== 'demo';
    if (raid) {
      for (const e of g.enemies) {
        if (e.visA < 0.3 || !this.inView(e.x, e.y, 60)) continue;
        if (!e.def.encounter && e.special === 'chargeWind') {
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(Math.atan2(e.cdy, e.cdx));
          ctx.fillStyle = `rgba(255,60,40,${0.18 + 0.15 * Math.sin(t * 30)})`;
          ctx.fillRect(0, -e.r, 390, e.r * 2);
          ctx.strokeStyle = 'rgba(255,80,60,0.7)';
          ctx.lineWidth = 2;
          ctx.strokeRect(0, -e.r, 390, e.r * 2);
          ctx.restore();
        }
        if (!e.def.encounter && e.special === 'honkWind') {
          const k = 1 - e.specialT / 0.6;
          ctx.strokeStyle = `rgba(255,150,60,${0.4 + k * 0.5})`;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(e.x, e.y, 60 + k * 230, 0, TAU); ctx.stroke();
        }
        if (e.hurtT > 0 && !e.def.boss) {
          const bw = 32, bx = e.x - bw / 2, by = e.y - e.r - 15;
          ctx.globalAlpha = Math.min(1, e.hurtT * 2) * e.visA;
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
          ctx.fillStyle = '#ff5a4a';
          ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4);
          if (e.armorMax > 0) { ctx.fillStyle = '#7fb2ff'; ctx.fillRect(bx, by - 4, bw * Math.max(0, e.armor / e.armorMax), 2.5); }
          ctx.globalAlpha = 1;
        }
      }
      const p = g.player;
      if (!p.dead) {
        const w = p.weapons[p.cur];
        if (w && w.reloadT > 0) {
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 9, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#ffd23f';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 9, -Math.PI / 2, -Math.PI / 2 + (1 - w.reloadT / (w.reloadDuration ?? w.def.reload)) * TAU); ctx.stroke();
        }
        if (p.healT > 0) {
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 14, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#6dff9e';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 14, -Math.PI / 2, -Math.PI / 2 + (1 - p.healT / p.healDur) * TAU); ctx.stroke();
        }
      }
    }
  }

  private useScreenPixels() {
    this.ctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
  }

  private drawRescueActor(g: Game) {
    const buddy = g.rescueBuddy;
    if (!buddy || (buddy.rescued && g.isPostPlane(g.activeVehicle)) || !this.inView(buddy.x,buddy.y,60)) return;
    const { x, y, characterId } = buddy;
    const ctx = this.ctx;
    if (!buddy.rescued) {
      ctx.fillStyle = '#9e7e59';
      ctx.beginPath(); ctx.roundRect(x-22,y-20,44,40,6); ctx.fill();
    }
    drawDuck(ctx,x,y,buddy.angle,13,PLAYER_STYLES[characterId],buddy.walk,false,
      buddy.rescued ? WEAPONS[RESCUE_KITS[characterId].weapon] : null,buddy.kick,0,false,characterId,buddy.aimAngle);
    if (buddy.rescued) {
      ctx.strokeStyle='#92d8ac'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(x,y,19,18,0,0,TAU); ctx.stroke();
    } else {
      ctx.strokeStyle='#645f4b'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.roundRect(x-22,y-20,44,40,6); ctx.stroke();
      for (const dx of [-13,13]) {
        ctx.beginPath(); ctx.moveTo(x+dx,y-19); ctx.lineTo(x+dx,y+19); ctx.stroke();
      }
      ctx.fillStyle='#e6c278'; ctx.fillRect(x+15,y+13,7,8);
    }
  }

  private drawRescueLabel(g: Game, inp: Input, project: (x:number,y:number)=>{x:number;y:number}) {
    const buddy=g.rescueBuddy;
    if (!buddy || buddy.rescued || g.player.dead) return;
    // From outdoors the marker points to the vault door, not through the roof.
    const inside = g.mapId !== 'desert' || insidePyramid(g.map,g.player.x,g.player.y);
    const door = inside ? undefined : g.map.props.find(prop => prop.kind === 'pyramid_portal');
    const pos=door ? project(door.x,door.y) : project(buddy.x,buddy.y);
    if (pos.x<0 || pos.x>this.W || pos.y<0 || pos.y>this.H) return;
    const ctx=this.ctx;
    const help=g.realT%5<2.5 ? '救我出去！' : '快帮我解开！';
    const label=door ? '宝库入口' : g.rescuing ? '正在营救…' : g.nearRescue ? (inp.touchMode ? '营救' : '[E] 营救') : help;
    ctx.font='700 13px '+FONT_CN;
    const width=Math.max(78,ctx.measureText(translate(label)).width+22);
    const y=pos.y-(g.rescuing?29:24);
    this.panel(pos.x-width/2,y,width,g.rescuing?29:24);
    this.txt(label,pos.x,y+11,13,'#fff0b9','center',800);
    if (g.rescuing) {
      ctx.fillStyle='#705c48'; ctx.fillRect(pos.x-width/2+8,y+21,width-16,4);
      ctx.fillStyle='#9dd9aa'; ctx.fillRect(pos.x-width/2+8,y+21,(width-16)*Math.min(1,buddy.progress/RESCUE_SECONDS),4);
    } else {
      ctx.fillStyle='#7a6249';
      ctx.beginPath(); ctx.moveTo(pos.x-4,pos.y-1); ctx.lineTo(pos.x+4,pos.y-1); ctx.lineTo(pos.x,pos.y+6); ctx.fill();
    }
  }

  private drawWorldLabels(g: Game, inp: Input, project: (x: number, y: number) => { x: number; y: number }) {
    const ctx = this.ctx;
    if (g.squad) drawSquadLinks(ctx, g, project);
    this.drawRescueLabel(g,inp,(x,y)=>project(x,y-36));
    for (const e of g.enemies) {
      if (e.dead || e.visA < .3 || !this.inView(e.x,e.y,60)) continue;
      const point = project(e.x,e.y-e.r-26);
      if (e.alertT > 0) {
        ctx.globalAlpha = Math.min(1,e.alertT*3);
        this.bubble(point.x,point.y,'!','#ffcf33','#3a2600',1+Math.max(0,e.alertT-1)*3);
      } else if (e.qT > 0 && (e.state === 'search' || e.state === 'hunt')) {
        ctx.globalAlpha = Math.min(1,e.qT*2)*.9;
        this.bubble(point.x,point.y,'?','#f2efe6','#333',.9);
      }
    }
    ctx.globalAlpha = 1;
    const near = g.nearC;
    if (near && !g.player.dead && g.search?.c !== near) {
      const label = inp.touchMode ? `搜索 · ${near.name}` : `[E] 搜索 · ${near.name}`;
      const y = near.y - (near.body ? 34 : near.h / 2 + 30);
      const point = project(near.x, y);
      ctx.font = `700 12px ${FONT_CN}`;
      const width = ctx.measureText(label).width + 18;
      this.panel(point.x-width/2,point.y-11,width,22);
      this.txt(label,point.x,point.y,12,'#ffe9a0','center');
    }
    for (const zone of g.extracts) {
      if (!this.inView(zone.x,zone.y,200)) continue;
      const {x,y} = project(zone.x,zone.y-zone.r-18);
      this.txt(`撤离点 ${zone.id} · ${zone.name}`,x,y,15,'#8dffbb','center',800);
    }
    this.drawVehicleExit(g,inp,(x,y,height)=>project(x,y-height));
    this.drawSignatureFx(g,project);
    this.drawFloatingText(g, (x,y,age) => project(x,y-age*10));
  }

  private drawVehicleExit(g: Game, inp: Input, project: (x:number,y:number,height:number)=>{x:number;y:number}) {
    const v=g.activeVehicle;
    if (!v || g.player.dead || g.ended || inp.touchMode) return;
    const point=project(v.x,v.y,v.altitude+78);
    const x=point.y>21 && this.H>420 ? point.x : this.W*.5;
    const y=point.y>21 && this.H>420 ? point.y-12 : 16;
    const label=v.flying ? '[空格] 降落' : g.isPostPlane(v) ? (v.altitude>1 ? '降落中' : '[空格] 起飞 · [E] 离开') : '[E] 离开';
    this.ctx.font='800 11px '+FONT_CN;
    const width=this.ctx.measureText(label).width+10;
    this.panel(x-width/2,y-8,width,16,6);
    this.txt(label,x,y,11,'#ffedb5','center',800);
  }

  private drawSignatureFx(g: Game, project: (x: number, y: number, height?: number) => { x: number; y: number }) {
    const ctx=this.ctx;
    const ring = (x: number, y: number, radius: number, color: string, progress: number) => {
      const p=project(x,y), px=project(x+radius,y), py=project(x,y+radius);
      const a=Math.abs(px.x-p.x), b=Math.abs(py.y-p.y);
      ctx.fillStyle=color+'35';ctx.strokeStyle=color;ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(p.x,p.y,a,b,0,0,TAU);ctx.fill();
      ctx.setLineDash(progress>.8?[]:[7,5]);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=progress>.8?'#fff8cd':color;
      ctx.lineWidth=1+progress*2;
      ctx.beginPath();ctx.ellipse(p.x,p.y,a*progress,b*progress,0,0,TAU);ctx.stroke();
      return p;
    };
    const chain = (x:number,y:number,color:string) => {
      ctx.strokeStyle=color;ctx.lineWidth=2.5;
      for (const d of [-4,4]) {
        ctx.beginPath();ctx.ellipse(x+d,y-d*.64,5,3.2,-.55,0,TAU);ctx.stroke();
      }
    };
    ctx.save();
    for (const e of g.enemies) {
      if (e.dead || e.special!=='newWind' || !e.castSkill) continue;
      const color=BOSS_SIGNATURE_COLORS[e.castSkill];
      if (!color) continue;
      const windup=e.def.encounter?.phases[e.skillPhase].windup??1;
      const progress=Math.max(.12,Math.min(1,1-e.specialT/windup));
      for (const m of e.marks) {
        if (!m.radius && !m.mine) continue;
        const p=ring(m.x,m.y,m.radius??25,color,progress);
        if (e.castSkill==='royalBind') chain(p.x,p.y,color);
        if (e.castSkill==='sunScorch') {
          ctx.fillStyle='#ffe9a4';ctx.beginPath();ctx.arc(p.x,p.y,4,0,TAU);ctx.fill();
          for(let i=0;i<8;i++) {
            const a=i*TAU/8;
            ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*6,p.y+Math.sin(a)*6);
            ctx.lineTo(p.x+Math.cos(a)*11,p.y+Math.sin(a)*11);ctx.stroke();
          }
        }
      }
      for (const line of e.lines) {
        const dx=line.x1-line.x0,dy=line.y1-line.y0,len=Math.hypot(dx,dy);
        if (len<1) continue;
        const nx=-dy/len*line.w/2,ny=dx/len*line.w/2;
        const polygon=[project(line.x0+nx,line.y0+ny),project(line.x1+nx,line.y1+ny),
          project(line.x1-nx,line.y1-ny),project(line.x0-nx,line.y0-ny)];
        ctx.beginPath();
        for(const p of polygon) ctx.lineTo(p.x,p.y);
        ctx.closePath();ctx.fillStyle=color+'32';ctx.fill();
        ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
        if(e.castSkill==='reap'){
          ctx.strokeStyle='#53343d';ctx.lineWidth=5;ctx.stroke();
          ctx.strokeStyle='#f6ff77';ctx.lineWidth=2;ctx.stroke();
        }
        const crack=e.castSkill==='fissure';
        ctx.strokeStyle=progress>.8?'#fff8cd':color;
        ctx.lineWidth=crack?3.5:2.5;
        ctx.setLineDash(crack?[]:[9,7]);
        ctx.beginPath();
        for(let i=0;i<=8;i++) {
          const f=i/8*progress,k=crack&&i>0&&i<8?(i%2?-.48:.42):0;
          const p=project(line.x0+dx*f+nx*k,line.y0+dy*f+ny*k);
          ctx.lineTo(p.x,p.y);
        }
        ctx.stroke();ctx.setLineDash([]);
      }
    }
    for(const {line,life} of g.bossFissures) {
      const dx=line.x1-line.x0,dy=line.y1-line.y0,len=Math.hypot(dx,dy);
      const nx=-dy/len*line.w*.23,ny=dx/len*line.w*.23;
      ctx.globalAlpha=Math.min(1,life*2);
      ctx.beginPath();
      for(let i=0;i<=12;i++) {
        const offset=i%2?1:-.65;
        const p=project(line.x0+dx*i/12+nx*offset,line.y0+dy*i/12+ny*offset);
        ctx.lineTo(p.x,p.y);
      }
      ctx.lineJoin='round';ctx.strokeStyle='#ef9969';ctx.lineWidth=6;ctx.stroke();
      ctx.strokeStyle='#4d2d32';ctx.lineWidth=3;ctx.stroke();
    }
    ctx.globalAlpha=1;
    for (const e of g.enemies) if (e.link && !e.dead) drawBossLinks(ctx,e,project);
    if(g.player.rootT>0) {
      const {x,y}=ring(g.player.x,g.player.y,29,'#e5acff',.65);
      chain(x,y-19,'#f7deff');
      this.txt('定身',x,y-32,14,'#f7deff','center',900);
    }
    ctx.restore();
  }

  private drawFloatingText(g: Game, project: (x: number, y: number, age: number) => { x: number; y: number }) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(10,10,14,0.85)';
    const placed: { x: number; y: number; half: number; height: number }[] = [];
    const crowdedTop = g.enemies.some(e => e.def.boss && !e.dead) ? (g.map.gauntlet ? 86 : 54) : 0;
    // The game already folds repeat hits per enemy. Reserve separate rows for
    // simultaneous break/critical labels, keeping the impact itself uncovered.
    for (let i = g.texts.length - 1; i >= 0; --i) {
      const feedback = g.texts[i], age = feedback.max - feedback.life;
      const size = Math.round(feedback.size * (quietMotion() ? 1 : 1 + Math.max(0, .12-age)*2.8));
      const p = project(feedback.x, feedback.y, age);
      ctx.font = `800 ${size}px ${FONT_NUM}`;
      const half = ctx.measureText(feedback.text).width / 2 + 3;
      let x = Math.round(p.x*this.scaleX)/this.scaleX;
      let y = Math.round((p.y - (feedback.owner ? 10 : 2))*this.scaleY)/this.scaleY;
      for (let step = 0; step < 4; step++) {
        const above = placed.find(b => Math.abs(x - b.x) < half + b.half && Math.abs(y - b.y) < (size + b.height)/2 + 3);
        if (!above) break;
        y = above.y - (above.height + size)/2 - 4;
      }
      if (y < crowdedTop + size/2 && Math.abs(x - this.W/2) < this.W * .285) {
        // A second simultaneous label (e.g. armour break) may run into the boss
        // bar. Place it beside, not above, its number; never cover the impact.
        const dir = x > this.W/2 ? 1 : -1;
        x += dir * (half + 23);
        y = Math.max(crowdedTop + size/2 + 2, p.y - 5);
        if (placed.some(b => Math.abs(x-b.x) < half + b.half && Math.abs(y-b.y) < (size+b.height)/2 + 3)) continue;
      }
      if (y < size || y < p.y - 82) continue;
      placed.push({ x, y, half, height: size });
      ctx.globalAlpha = Math.min(1, (feedback.life/feedback.max)*2.5);
      ctx.strokeText(feedback.text,x,y);
      ctx.fillStyle = feedback.color;
      ctx.fillText(feedback.text,x,y);
    }
    ctx.globalAlpha = 1;
  }

  private drawScreenFx(g: Game, project?: (x: number, y: number) => { x: number; y: number }) {
    const ctx = this.ctx, W = this.W, H = this.H, p = g.player;
    const low = p.hp / p.maxHp;
    if (!p.dead && low < 0.35) {
      const a = (0.35 - low) * 1.6 * (0.7 + 0.3 * Math.sin(g.realT * 6));
      const grd = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2);
      grd.addColorStop(0, 'rgba(180,0,0,0)');
      grd.addColorStop(1, `rgba(180,0,0,${Math.min(0.6, a)})`);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    }
    if (p.hurtT > 0) {
      ctx.fillStyle = `rgba(255,30,30,${p.hurtT * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (g.flash.t > 0) {
      ctx.fillStyle = `rgba(${g.flash.color},${Math.min(0.55, g.flash.t)})`;
      ctx.fillRect(0, 0, W, H);
    }
    const c = g.cam;
    const sx = W / 2 + (p.x - c.x - c.kx) * c.zoom + c.sx, sy = H / 2 + (p.y - c.y - c.ky) * c.zoom + c.sy;
    const center = project?.(p.x, p.y) ?? { x: sx, y: sy };
    const R = Math.min(W, H) * 0.16 + 30;
    for (const d of g.dmgInds) {
      ctx.strokeStyle = `rgba(255,60,50,${d.t * 0.85})`;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const source = project?.(p.x + Math.cos(d.ang), p.y + Math.sin(d.ang));
      const angle = source ? Math.atan2(source.y - center.y, source.x - center.x) : d.ang;
      ctx.arc(center.x, center.y, R, angle - 0.28, angle + 0.28);
      ctx.stroke();
    }
  }

  // ======================================================================== HUD
  private panel(x: number, y: number, w: number, h: number, r = 10) {
    const ctx = this.ctx;
    // 毛绒版 HUD：一块暖棕色毡布补丁 + 奶油色包边 + 一圈手工缝线。
    const rad = Math.min(Math.max(r, 8) + 8, w / 2, h / 2);
    ctx.save();
    ctx.shadowColor = 'rgba(40,24,12,0.5)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = 'rgba(96,64,40,0.92)';
    rr(ctx, x, y, w, h, rad);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,246,226,0.92)';
    ctx.lineWidth = 2.5;
    rr(ctx, x, y, w, h, rad);
    ctx.stroke();
    if (w > 44 && h > 28) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(255,246,226,0.5)';
      ctx.lineWidth = 1.4;
      rr(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(4, rad - 5));
      ctx.stroke();
      ctx.restore();
    }
  }

  private txt(s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left', weight = 700, font = FONT_CN, maxWidth?: number) {
    const ctx = this.ctx;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    x = Math.round(x * this.scaleX) / this.scaleX;
    y = Math.round(y * this.scaleY) / this.scaleY;
    if (maxWidth === undefined) ctx.fillText(s, x, y);
    else ctx.fillText(s, x, y, maxWidth);
  }

  // Translate first, then trim by measured width so the translated name
  // (not a cut Chinese string) is what gets looked up. Used for item
  // names in bag/loot slots where space is tight.
  private fitName(name: string, size: number, maxW: number): string {
    let s = translate(name);
    const ctx = this.ctx;
    ctx.font = `700 ${size}px ${FONT_CN}`;
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(`${s}\u2026`).width > maxW) s = s.slice(0, -1);
    return `${s}\u2026`;
  }

  private drawHUD(g: Game, inp: Input, mode: string, project?: (x:number,y:number,height?:number) => {x:number;y:number}) {
    const ctx = this.ctx, W = this.W, H = this.H;
    const touch = inp.touchMode;
    const u = hudScale(W, H, touch);
    const p = g.player;
    const t = g.realT;
    const L = inp.layout;
    if (g.mapId === 'vehicleRange') {
      const v = g.activeVehicle;
      const def = v ? VEHICLES[v.kind] : undefined;
      const width = Math.min(320 * u, W - (touch ? 146 : 194) - 20);
      ctx.save();
      ctx.translate(0, 48);
      this.panel(12, 12, width, (v?.tank ? 138 : 126) * u);
      this.txt(def?.name ?? '靶场', 24, 29 * u, 15 * u, '#ffdb78', 'left', 800);
      const sidearm = g.drivingSidearm;
      const civilian = v && isCivilianVehicle(v.kind);
      this.txt(civilian ? (sidearm ? `随身手枪 ${sidearm.def.short} · ${sidearm.ammo}/${sidearm.def.mag}` : '未装备手枪')
        : def ? `${def.weapon}${def.movement === 'air' ? ` · 高度 ${Math.round(v!.altitude)}` : ''}` : '自由练习 · 不限时',
        24, 51 * u, 13 * u, '#f3ead8', 'left', 700);
      const near = g.nearVehicle;
      const enter = near ? VEHICLES[near.kind].name : '';
      const hint = sidearm ? (touch ? '右摇杆瞄准开火 · 点换弹' : '左键射击 · R 换弹 · E 下车')
        : touch ? '左摇杆驾驶 · 靠近载具按交互键进入'
        : v ? def?.movement === 'air' ? 'WASD 转向 · 空格起降 · G 投弹'
          : def?.movement === 'fixed' ? '鼠标瞄准 · 左键开火 · E 离开'
            : def?.rate === 0 ? 'WASD 驾驶 · E 离开 · 无武装' : 'WASD 驾驶 · 鼠标瞄准 · 左键开火'
          : enter ? `E 进入${enter}` : 'WASD 移动 · 靠近载具按 E';
      this.txt(hint, 24, 72 * u, 12 * u, '#eadcbc', 'left', 700);
      const ram = v ? vehicleRamDamage(v.kind) : 0;
      const rangeStatus = ram ? `碾压伤害 ${ram} · 靶标命中 ${g.rangeHits}`
        : `靶标命中 ${g.rangeHits}${v && !touch && def?.movement === 'air' ? ' · 左键开火 · 落地后按 E 离开' : ''}`;
      this.txt(rangeStatus, 24, 92 * u, 11 * u, '#bde2ae', 'left', 700);
      const hp = v?.hp ?? p.hp, maxHp = v?.maxHp ?? p.maxHp;
      if (v?.tank) this.drawTankStatus(v, v.tank, 24, 99 * u, u * .86);
      else {
        this.txt(`${v ? '载具耐久' : '驾驶员生命'} ${Math.ceil(hp)}/${maxHp}`, 24, 110 * u, 11 * u, '#f3ead8', 'left', 700);
        this.drawVehicleHealth(24, 119 * u, width - 24, 6 * u, hp / maxHp);
      }
      ctx.restore();
      const mmW = touch ? L.mm : Math.round(176 * u), mmH = mmW * g.map.h / g.map.w;
      const mx = W - 12 - mmW, my = 12, sc = mmW / g.map.w;
      this.panel(mx - 4, my - 4, mmW + 8, mmH + 8, 8);
      if (this.minimap) ctx.drawImage(this.minimap, mx, my, mmW, mmH);
      ctx.fillStyle = '#b9cdd1';
      for (const spot of g.vehicles) if (spot.hp > 0) ell(ctx, mx + spot.x * sc, my + spot.y * sc, 2.4, 2.4);
      ctx.fillStyle = '#ffdb68';
      ell(ctx, mx + p.x * sc, my + p.y * sc, 4, 4);
      const message = g.msgs.at(-1);
      if (!v) this.drawWeapon(touch ? W / 2 - (W < 500 ? 24 * u : 0) : W - 20, H - 14, u, touch);
      if (g.ended && g.banner) {
        const center = H * .76;
        this.panel(W / 2 - 120 * u, center - 25 * u, 240 * u, 53 * u);
        this.txt(g.banner.text, W / 2, center - 9 * u, 20 * u, g.banner.color, 'center', 800);
        this.txt(g.banner.sub, W / 2, center + 15 * u, 12 * u, '#eadcbc', 'center', 700);
      } else if (message) this.txt(message.text, W / 2, H * .76, 15 * u, message.color, 'center', 800);
      this.drawConfirmation(g, inp, u, project);
      if (touch) this.drawTouch(g, inp, u);
      else if (inp.mouseX >= 0) {
        ctx.strokeStyle = '#ffe2a5';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(inp.mouseX, inp.mouseY, 9, 0, TAU); ctx.stroke();
      }
      return;
    }

    // Three independent lanes: raid clock, boss objectives, navigation. Reserve
    // bottom corners for thumbs on phones; vitals and ammo share a quiet dock.
    const safe = L.safe;
    const leftX = safe.left + 12, rightX = W - safe.right - 12, top = safe.top + 10;
    const centerX = (leftX + rightX) / 2, span = rightX - leftX;
    const narrow = span < 586 || H > W;
    const pw = Math.min(192 * u, span * (narrow ? .45 : .25)), ph = 62 * u;
    const clockLeft = g.timeLimit - g.t;
    const urgent = clockLeft < (g.training ? 15 : 60);
    const mmW = Math.min(touch ? L.mm : Math.round(166 * u), span * .30, Math.round(H * .26 * g.map.w / g.map.h));
    const mmH = mmW * g.map.h / g.map.w, mx = rightX - mmW, my = top + 2;
    const bossLeft = narrow ? leftX : leftX + pw + 12;
    const bossRight = narrow ? rightX : (touch ? L.pause.x - L.pause.r : mx - 4) - 12;
    const mid = (bossLeft + bossRight) / 2;
    const laneWidth = bossRight - bossLeft;
    this.hudTile(leftX, top, pw, ph);
    const x1 = leftX + 11*u, x2 = leftX + pw - 11*u;
    this.txt(fmtTime(clockLeft), x1, top + 20*u, 25*u, urgent ? '#ff9791' : '#fff6e6', 'left', 800, FONT_NUM, pw * .44);
    this.txt('¥' + fmtMoney(g.lootValue), x2, top + 21*u, 18*u, '#ffdb76', 'right', 800, FONT_NUM, pw * .41);
    ctx.fillStyle = 'rgba(255,229,191,.27)'; ctx.fillRect(x1, top + 36*u, x2-x1, 1);
    this.txt(`背包 ${p.backpack.length}/${p.capacity}`, x1, top + 48*u, 13*u, p.backpack.length >= p.capacity ? '#ff9c73' : '#f9e7cb', 'left', 700, FONT_CN, pw*.46);
    this.txt(`击杀 ${g.stats.kills}`, x2, top + 48*u, 13*u, '#f9e7cb', 'right', 700, FONT_CN, pw*.39);

    // --- minimap
    this.hudTile(mx - 4, my - 4, mmW + 8, mmH + 8);
    if (this.minimap) ctx.drawImage(this.minimap, mx, my, mmW, mmH);
    const sc = mmW / g.map.w;
    const lesson = g.training ? trainingCue(g, touch, getLocale() === 'en') : undefined;
    if (lesson?.point) {
      const target = lesson.point;
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(mx + target.x * sc - 3, my + target.y * sc - 3, 6, 6);
    }
    const stages = g.map.gauntlet;
    const objective = stages?.[g.gauntletStage];
    if (objective) {
      const x = mx + objective.entrance.x * sc, y = my + objective.entrance.y * sc;
      ctx.fillStyle = '#ffde78';
      ctx.strokeStyle = '#30231a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    for (const e of g.extracts) {
      const pr = 4 + Math.sin(t * 4) * 1.5;
      ctx.fillStyle = '#6dff9e';
      ctx.beginPath(); ctx.arc(mx + e.x * sc, my + e.y * sc, pr, 0, TAU); ctx.fill();
      this.txt(e.id, mx + Math.max(6, Math.min(mmW-6, e.x * sc)), my + e.y * sc + (e.y * sc < 16 ? 11 : -10), 11*u, '#b8ffd4', 'center', 800, FONT_NUM);
    }
    ctx.fillStyle = '#ff4a3a';
    for (const e of g.enemies) {
      if (e.visA < 0.5) continue;
      ctx.beginPath(); ctx.arc(mx + e.x * sc, my + e.y * sc, e.def.boss ? 3.5 : 2.2, 0, TAU); ctx.fill();
    }
    for (const v of g.vehicles) {
      if (v.hp <= 0) continue;
      const x = mx + v.x * sc, y = my + v.y * sc;
      if (v.hostile && v.kind === 'antiair' && g.mapId === 'airbase') {
        ctx.strokeStyle = '#ffcb7a';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.stroke();
        this.txt('高射炮', x, y - 11, 10 * u, '#ffcb7a', 'center', 800);
      }
      ctx.fillStyle = v.hostile ? '#ff4a3a' : v === g.activeVehicle ? '#ffdc72' : '#8de4ed';
      ctx.strokeStyle = '#203238';
      ctx.lineWidth = 1;
      ctx.fillRect(x - 2.6, y - 2.6, 5.2, 5.2);
      ctx.strokeRect(x - 2.6, y - 2.6, 5.2, 5.2);
    }
    const airbaseGuns = g.airbaseGunsRemaining;
    if (airbaseGuns) {
      this.txt(`剩余高射炮 ${airbaseGuns}`, mx + mmW, my + mmH + 42 * u, 12 * u, '#ffcb7a', 'right', 800);
    }
    const vw = W / g.cam.zoom, vh = H / g.cam.zoom;
    ctx.save();
    ctx.beginPath();
    ctx.rect(mx, my, mmW, mmH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + (g.cam.x - vw / 2) * sc, my + (g.cam.y - vh / 2) * sc, vw * sc, vh * sc);
    ctx.restore();
    ctx.save();
    ctx.translate(mx + p.x * sc, my + p.y * sc);
    ctx.rotate(p.aim);
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = '#3a2a00';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-2, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // --- boss bar
    const navY = my + mmH + 9;
    let topY = narrow ? navY + (airbaseGuns ? 51 : 26) * u : top;
    if (stages) {
      const label = objective ? `${g.gauntletStage + 1} / ${stages.length} · ${objective.name}  ${objective.direction}` : '王家封印已解除';
      const badgeW = Math.min(laneWidth, 394*u);
      this.hudTile(mid - badgeW / 2, topY, badgeW, 22 * u);
      this.txt(label, mid, topY + 11*u, 13*u, '#ffe799', 'center', 800, FONT_CN, badgeW - 16*u);
      topY += 27 * u;
    }
    const activeBosses = g.enemies.filter(e => e.def.boss && !e.dead).slice(0, 3);
    const cols = Math.min(Math.max(1, activeBosses.length), Math.max(1, Math.floor(laneWidth / (218 * u))));
    const cardWidth = Math.min(412*u, (laneWidth - (cols - 1) * 8*u) / cols);
    const barStep = 51*u;
    const skillLabels: Record<string, string> = { charge: '冲撞', slam: '震地', pulse: '冲击', summon: '召唤', strafe: '扫射', napalm: '燃烧', scan: '锁定', icewall: '冰墙', mines: '地雷' };
    for (const [i, b] of activeBosses.entries()) {
      const n = Math.min(cols, activeBosses.length - Math.floor(i / cols) * cols);
      const x0 = mid - (n * cardWidth + (n - 1) * 8*u) / 2 + (i % cols) * (cardWidth + 8*u);
      const y0 = topY + Math.floor(i / cols) * barStep;
      const bx = x0 + 46*u, bw = cardWidth - 55*u, by = y0 + 14*u;
      this.hudTile(x0, y0, cardWidth, 45*u);
      const enc = b.def.encounter;
      const cycle = enc?.phaseCycles?.[b.phase] ?? enc?.skillCycle, skill = b.castSkill ?? cycle?.[b.castCount % cycle.length] ?? enc?.skill;
      const skillTag = skill ? skillLabels[skill] : '';
      const shownSkill = b.link ? BOSS_LINKS[b.link.id][0] : skill ? enc?.skillLabels?.[skill] ?? skillTag : '';
      paintBossPortrait(ctx, b.type, x0 + 5*u, y0 + 5*u, 35*u);
      const rage = b.type==='teddyBear' && b.phase===1;
      const bossTint = rage ? '#ff9791' : enc?.ringColor ?? '#ffd59b';
      const guard = b.rangeGuard && b.rangeGuard.until > g.t ? b.rangeGuard : undefined;
      const tight = bw < 230*u;
      const chip = guard ? (tight ? 57 : 86) * u : 0;
      if (guard) {
        ctx.save();
        const right = bx + bw, x = right - chip;
        ctx.globalAlpha = Math.min(1, (guard.until - g.t) / .18);
        rr(ctx, x, by - 9*u, chip, 18*u, 9*u);
        ctx.fillStyle = '#123e51'; ctx.fill();
        ctx.strokeStyle = '#99ebdf'; ctx.lineWidth = 1.2*u; ctx.stroke();
        ctx.save(); ctx.translate(x + 10*u, by); ctx.scale(u, u);
        ctx.beginPath(); ctx.moveTo(0, -5.7); ctx.lineTo(5, -4); ctx.lineTo(4.6, .4);
        ctx.quadraticCurveTo(4, 3.8, 0, 6); ctx.quadraticCurveTo(-4, 3.8, -4.6, .4);
        ctx.lineTo(-5, -4); ctx.closePath(); ctx.fillStyle = '#a4f8e5'; ctx.fill();
        ctx.restore();
        this.txt(`${tight ? '' : '远盾 '}−${guard.percent}%`, x+18*u, by, 12*u, '#c1fff3', 'left', 800, FONT_CN, chip - 22*u);
        ctx.restore();
      }
      const phase = !enc ? '' : rage ? '狂暴' : tight ? (b.phase ? 'Ⅱ' : 'Ⅰ') : '阶段 ' + (b.phase + 1);
      const name = [b.def.name, shownSkill, phase].filter(Boolean).join(tight ? ' ' : ' · ');
      this.txt(name, bx, by, (tight ? 13 : 15)*u, bossTint, 'left', 800, FONT_CN, bw - chip - 3*u);
      const healthY = y0 + 25*u;
      const hp = Math.max(0,Math.min(1,b.hp/b.maxHp));
      const threshold=enc?.phaseAt??0, gap=threshold?Math.max(3,5*u):0, inner=bw-gap;
      const ranges=threshold ? [[0,threshold],[threshold,1]] : [[0,1]];
      for (const [index,[low,high]] of ranges.entries()) {
        const x=bx+inner*low+index*gap, w=inner*(high-low);
        const value=Math.max(0,Math.min(1,(hp-low)/(high-low)));
        ctx.fillStyle='#4b302b';
        rr(ctx,x,healthY,w,8*u,2*u);ctx.fill();
        if(value>0) {
          ctx.fillStyle=enc&&index===0 ? (b.phase?'#ff5d58':'#bc4c5d') : '#f4a361';
          rr(ctx,x,healthY,w*value,8*u,2*u);ctx.fill();
        }
      }
      if (threshold) {
        ctx.fillStyle='#ffedc3';
        ctx.fillRect(bx+inner*threshold+gap/2-1,healthY-2,2,8*u+4);
      }
      if(b.armorMax>0 && b.armor>0) {
        ctx.fillStyle='#86c8e8';
        const w=bw*Math.min(1,b.armor/b.armorMax);
        rr(ctx,bx,y0+35*u,w,4*u,2*u);ctx.fill();
      }
    }
    // Route indicators live with the map instead of drifting over controls or text.
    if (!g.ended && g.extracts.length && (!g.training || g.tutorialStage >= Drill.Dismount)) {
      const cell = (mmW + 8) / g.extracts.length;
      this.hudTile(mx - 4, navY, mmW + 8, 22*u, '#244539');
      for (const [i, e] of g.extracts.entries()) {
        const x = mx - 4 + cell * i, y = navY + 11*u;
        const angle = Math.atan2(e.y - p.y, e.x - p.x);
        const dist = Math.round(Math.hypot(e.x - p.x, e.y - p.y) / 10);
        ctx.save(); ctx.translate(x + 10*u, y); ctx.rotate(angle);
        ctx.fillStyle = '#94ffc9'; ctx.beginPath(); ctx.moveTo(6*u, 0); ctx.lineTo(-5*u, -5*u);
        ctx.lineTo(-3*u, 0); ctx.lineTo(-5*u, 5*u); ctx.closePath(); ctx.fill(); ctx.restore();
        this.txt(`${e.id} ${dist}m`, x + 18*u, y + .5, 12*u, '#dcffea', 'left', 800, FONT_NUM, cell - 21*u);
      }
    }

    // One horizontal event lane. Extraction gets priority and shares a row with a
    // payout on landscape; only one reward ever paints, even after a multi-kill.
    const bossRows = Math.ceil(activeBosses.length / cols);
    const laneTop = topY + bossRows * barStep;
    const reward = !g.ended && g.hudReward;
    const combat = reward && t - reward.at < (reward.rank === 'boss' ? 2.2 : reward.rank === 'normal' ? 1.28 : 1.75);
    const extracting = Boolean(g.exZone && !g.ended && (!g.training || g.tutorialStage === Drill.Extract));
    const split = Boolean(combat && (extracting || g.banner) && laneWidth >= 402 * u);
    const barW = Math.min(split ? 190*u : 300*u, laneWidth);
    const eventX = split ? mid - 108*u : mid;
    if (extracting) {
      const y = laneTop + 3*u;
      this.hudTile(eventX - barW/2, y, barW, 36*u, '#244539');
      this.txt(g.training ? (getLocale() === 'en' ? '11/11 · Stay in the ring' : '11/11 · 留在绿圈内') : '撤离中 · 保持在区域内', eventX - barW/2 + 10*u, y + 13*u, 13*u, '#c0ffdc', 'left', 800, FONT_CN, barW - 72*u);
      this.txt(Math.max(0, EXTRACT_TIME - g.exProg).toFixed(1)+'s', eventX + barW/2 - 10*u, y + 13*u, 17*u, '#fff', 'right', 900, FONT_NUM, 47*u);
      ctx.fillStyle = '#122e28';
      ctx.fillRect(eventX - barW/2 + 10*u, y + 24*u, barW - 20*u, 5*u);
      ctx.fillStyle = '#81f8b5';
      ctx.fillRect(eventX - barW/2 + 10*u, y + 24*u, (barW - 20*u) * Math.min(1, g.exProg / EXTRACT_TIME), 5*u);
    } else if (g.banner) {
      const b = g.banner;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, b.t * 7, (b.dur - b.t) * 3));
      this.hudTile(eventX - barW/2, laneTop, barW, 43*u);
      this.txt(b.text, eventX, laneTop + 14*u, 19*u, b.color, 'center', 900, FONT_CN, barW - 18*u);
      this.txt(b.sub, eventX, laneTop + 32*u, 12*u, '#fff2d5', 'center', 700, FONT_CN, barW - 18*u);
      ctx.restore();
    }
    const stack = combat && (extracting || g.banner) && !split;
    if (combat && reward) {
      paintReward(ctx, reward, t - reward.at, split ? mid + 98*u : mid, laneTop + (stack ? 48*u : 1),
        Math.min(laneWidth, (split ? 205 : 243)*u), u, FONT_CN, FONT_NUM);
    }

    // Keep tactical notices above chatter; never duplicate the score feed.
    const dialogue = !g.bagOpen ? g.dialogue.line : undefined;
    const buddy = g.rescueBuddy;
    const side = Math.min(span * .30, 265*u, Math.max(142*u, bossLeft + (laneWidth - 243*u)/2 - leftX - 10));
    const sidebarWidth = narrow ? span : side;
    const msgStep = 24*u;
    const msgTop = narrow ? laneTop + (stack ? 96 : (combat || extracting || g.banner || lesson) ? 50 : 0)*u : top + ph + 7*u;
    const notices = g.msgs.filter(m => !m.text.startsWith('击杀 '));
    const cap = (touch && H < 490 || narrow) && (dialogue || buddy?.rescued) ? 1 : 2;
    if (g.zoneT > 0 && notices.length < cap && !narrow) {
      notices.unshift({ text: g.zoneName, color: '#ffe1a6', t: Math.min(1, g.zoneT) });
    }
    const shownMsgs = notices.slice(-cap);
    for (const [i, m] of shownMsgs.entries()) {
      const y = msgTop + i * msgStep;
      ctx.save(); ctx.globalAlpha = Math.min(1, m.t * 5, (3.4 - m.t)*3);
      ctx.font = `700 ${13*u}px ${FONT_CN}`;
      const width = Math.min(sidebarWidth, ctx.measureText(m.text).width + 20*u);
      this.hudTile(leftX, y, width, 20*u);
      this.txt(m.text, leftX + 10*u, y + 10*u, 13*u, m.color, 'left', 700, FONT_CN, width - 20*u);
      ctx.restore();
    }
    const msgColBottom = msgTop + shownMsgs.length * msgStep;
    const dialogueBounds = dialogue ? { ...dialogueHudBounds(span + 24, u, msgColBottom + 2, narrow), x: leftX } : undefined;

    // --- bottom HUD
    const mounted = g.activeVehicle;
    const freeW = touch ? L.interact.x - L.interact.r - (2*centerX - L.interact.x + L.interact.r) - 16 : span;
    const raised = touch && freeW < 310*u;
    const dockBottom = H - safe.bottom - (raised ? 10 + L.stickR * 4.15 : 12);
    const dockSpace = raised ? span : freeW;
    const ammoW = Math.min(176*u, dockSpace * .50);
    const vitalsW = Math.min(174*u, dockSpace - ammoW - 8*u);
    const ammoX = touch ? centerX + 4*u : rightX - ammoW;
    const healthX = touch ? centerX - 4*u - vitalsW : leftX;
    if (mounted) {
      const def = VEHICLES[mounted.kind];
      const width = ammoW, height = 51*u, y = dockBottom - height;
      const x = ammoX;
      this.hudTile(healthX, y, vitalsW, height);
      this.drawBars(healthX + 9*u, y + 6*u, vitalsW - 18*u, u, true);
      this.hudTile(x, y, width, height);
      this.txt(g.isPostPlane(mounted) ? '空邮救援机' : def.name, x + 10*u, y + 15*u, 14*u, '#ffe9a0', 'left', 800, FONT_CN, width - 20*u);
      const carHint = getLocale() === 'en' ? (touch ? 'Drag to fire · Tap to exit' : 'Click to fire · E to exit')
        : (touch ? '右侧拖动射击 · 点键下车' : '左键射击 · E 下车');
      this.txt(g.drivingSidearm ? carHint : g.isPostPlane(mounted) ? (mounted.flying ? (touch ? '松开摇杆悬停' : 'WASD 移动 · 松开悬停') : '停靠中 · 寻找开阔空地')
        : def.movement === 'air' ? `${def.weapon} · 高度 ${Math.round(mounted.altitude)}` : def.weapon,
        x + 10*u, y + 34*u, 12*u, '#f3ead8', 'left', 700, FONT_CN, width - 20*u);
    } else {
      this.drawBars(healthX, dockBottom, touch ? vitalsW : Math.min(277*u, span*.45), u, touch);
      this.drawWeapon(touch ? ammoX + ammoW / 2 : rightX, dockBottom, u, touch, ammoW);
    }
    this.drawLoot(g, u, touch, dockSpace, centerX, dockBottom);
    this.drawConfirmation(g, inp, u, project);

    // A single stitched lesson card follows the world marker, even in the car.
    if (lesson && mode === 'playing' && !g.ended && !g.bagOpen && !combat && !g.banner && !extracting) {
      const width = Math.min(laneWidth, 316*u), height = 46*u;
      const left = mid - width/2, y = laneTop;
      this.hudTile(left, y, width, height, '#214d52');
      const done = g.tutorialStage - 1;
      const badge = String(g.tutorialStage).padStart(2,'0') + '/' + Drill.Extract;
      this.txt(badge, left+12*u, y+13*u, 12*u, '#fff1bb', 'left', 900, FONT_NUM, 43*u);
      this.txt(lesson.title, left+63*u, y+13*u, 14*u, '#ffdc78', 'left', 900, FONT_CN, width-73*u);
      this.txt(lesson.hint, mid, y+30*u, 13*u, '#fff6e2', 'center', 700, FONT_CN, width-16*u);
      const stitch = (width-24*u)/Drill.Extract;
      for (let i=0;i<Drill.Extract;i++) {
        ctx.fillStyle = i < done ? '#88e3b4' : i === done ? '#ffdc78' : '#547679';
        ctx.fillRect(left+12*u+stitch*i, y+39*u, stitch-3*u, 2.5*u);
      }
      if (lesson.interact && touch && inp.interactVisible) {
        const b = L.interact;
        ctx.save();
        ctx.strokeStyle = '#fff3ad'; ctx.lineWidth = 3*u;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 6*u, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }

    // --- tutorial
    if (g.tutorialT > 0 && g.tutorialT < 7.6 && !g.ended && mode === 'playing' && !g.search && !mounted && !combat) {
      const a = Math.min(1, g.tutorialT) * Math.min(1, (7.6 - g.tutorialT) * 3);
      ctx.globalAlpha = Math.max(0, a);
      const lines = touch
        ? ['左半屏拖动 移动 · 右半屏拖动 瞄准并自动开火', '靠近容器点「搜索」 · 翻滚可闪避子弹', '目标：拾取武器 → 击退鸭匪 → 搜刮 → 安全撤离']
        : ['WASD 移动 · 鼠标 瞄准/射击 · 空格 翻滚闪避', 'E 搜索 · R 换弹 · G 投掷 · T 切雷 · H 治疗 · Q 切枪 · Esc 暂停', '目标：拾取武器 → 击退鸭匪 → 搜刮 → 安全撤离'];
      const tw = Math.min(W - 40, 470 * u), th = 76 * u;
      const c = g.cam;
      const psy = H / 2 + (p.y - c.y - c.ky) * c.zoom;
      let ty = touch ? (W > H ? H * 0.25 : H * 0.6) : H - 200 * u;
      if (!touch && Math.abs(psy - (ty + th / 2)) < th / 2 + 50 * u) ty = Math.max(12 + ph + 30 * u, H * 0.2);
      const tx = W / 2 - tw / 2;
      this.panel(tx, ty, tw, th);
      lines.forEach((l, i) => this.txt(l, W / 2, ty + 16 * u + i * 22 * u, (i === 2 ? 13 : 12.5) * u, i === 2 ? '#ffd23f' : '#e8e4d8', 'center', i === 2 ? 800 : 600));
      ctx.globalAlpha = 1;
    }

    // --- controls
    if (!touch) {
      if (!g.ended && inp.mouseX > -100 && !g.isPostPlane(g.activeVehicle)) this.drawCrosshair(g, inp);
    } else if (!g.ended) this.drawTouch(g, inp, u);
    if (dialogue && dialogueBounds) this.drawDialogueHUD(dialogue, dialogueBounds);
    if (g.squad && !g.ended && !g.bagOpen) {
      const y = dialogueBounds ? dialogueBounds.y + dialogueBounds.height + 6 : msgColBottom + 2;
      const width = Math.min(88*u, pw/2 - 2);
      if (y + 31*u < dockBottom - (touch ? 104 : 77)*u) for (const m of g.squad.members) {
        const x = leftX + (width+4)*m.slot;
        this.hudTile(x, y, width, 29*u);
        paintOperatorPortrait(ctx,m.id,x+3*u,y+3*u,22*u);
        const en = getLocale()==='en';
        const status = m.hp <= 0 ? (en ? 'OUT' : '退场') : mounted ? (en ? 'Aboard' : '乘车')
          : m.flash > 0 ? (en ? 'Guard' : '挡击') : m.linkedUntil > g.t ? (en ? 'Link' : '联击')
          : Math.ceil(m.hp) + ' HP';
        this.txt(translate(getCharacter(m.id).name), x+28*u,y+8*u,11*u,'#fff0cc','left',800,FONT_CN,width-32*u);
        this.txt(status, x+28*u,y+21*u,10*u,m.hp <= 0 ? '#ffb6a2' : m.tint,'left',700,FONT_CN,width-32*u);
      }
    }
    if (buddy?.rescued && !g.ended) {
      const x = leftX, y = dialogueBounds ? dialogueBounds.y + dialogueBounds.height + 6 : msgColBottom + 2, w = 146*u;
      this.panel(x,y,w,32*u);
      paintOperatorPortrait(ctx,buddy.characterId,x+4*u,y+4*u,24*u);
      this.txt('小队 · '+getCharacter(buddy.characterId).name,x+33*u,y+9*u,11*u,'#b7ebc3','left',800);
      const kit=RESCUE_KITS[buddy.characterId];
      this.txt(g.isPostPlane(g.activeVehicle) ? '已登机 · 同行中' : kit.title??WEAPONS[kit.weapon].name,x+33*u,y+23*u,10*u,'#fff0ca','left',700);
    }
  }

  private drawDialogueHUD(line: DialogueLine, { x, y, width, height }: ReturnType<typeof dialogueHudBounds>) {
    const ctx = this.ctx;
    const size = Math.min(44, height - 14), textX = x + size + 14;
    const max = width - size - 23, fontSize = 12;
    if (max < 65 || line.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = line.alpha;
    this.panel(x, y, width, height, 11);
    // Keep the guard inline: storing its boolean loses the CharacterId / DialogueBoss narrowing.
    if (isDialogueBoss(line.speaker)) {
      paintPortrait(ctx, portraitArt(line.speaker), x+7, y+(height-size)/2, size, true);
      this.txt(ENEMIES[line.speaker].name, textX, y+12, 11, '#ffbd91', 'left', 900, FONT_CN, max);
    } else {
      paintOperatorPortrait(ctx, line.speaker, x+7, y+(height-size)/2, size);
      this.txt(getCharacter(line.speaker).name, textX, y+12, 11, '#ffe3ae', 'left', 900, FONT_CN, max);
    }

    const text = dialogueText(line.key);
    ctx.font = `700 ${fontSize}px ${FONT_CN}`;
    const tokens = text.match(/[\u3400-\u9fff]|[^\u3400-\u9fff\s]+|\s+/gu) ?? [];
    const rows: string[] = [];
    let row = '';
    for (const token of tokens) {
      if (row && ctx.measureText(row + token).width > max) {
        // 避头尾: pull the preceding character down rather than orphan closing
        // punctuation, and never let a row end on an opening bracket.
        const chars = [...row];
        let cut = chars.length;
        if (chars.length >= 2 && NO_LINE_START.includes(token[0])) cut -= 1;
        while (cut > 1 && NO_LINE_END.includes(chars[cut - 1])) cut -= 1;
        rows.push(chars.slice(0, cut).join('').trimEnd());
        row = chars.slice(cut).join('');
      }
      if (row || token.trim()) row += token;
    }
    if (row) rows.push(row.trimEnd());
    if (rows.length > 3) {
      rows.length = 3;
      while (rows[2] && ctx.measureText(rows[2] + '…').width > max) rows[2] = rows[2].slice(0,-1);
      rows[2] += '…';
    }
    rows.forEach((textRow, index) => this.txt(textRow, textX, y+28+index*12.5, fontSize, '#fff4e1', 'left', 700, FONT_CN, max));
    ctx.restore();
  }

  private hudTile(x: number, y: number, width: number, height: number, fill = 'rgba(65,43,36,.91)') {
    const ctx = this.ctx, radius = Math.min(13, height / 2);
    ctx.save();
    rr(ctx, x, y + 2, width, height, radius);
    ctx.fillStyle = 'rgba(46,26,18,.27)'; ctx.fill();
    rr(ctx, x, y, width, height, radius);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = '#ffe4b9'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  private drawConfirmation(g: Game, inp: Input, u: number, project?: (x:number, y:number, height?:number) => {x:number; y:number}) {
    const h = g.hudImpact;
    if (!h || g.ended || g.bagOpen || g.realT - h.at > .36) return;
    const x = this.W / 2, y = this.H / 2;
    const p = project?.(h.x, h.y, 16) ?? {
      x: x + (h.x - g.cam.x - g.cam.kx) * g.cam.zoom,
      y: y + (h.y - g.cam.y - g.cam.ky) * g.cam.zoom,
    };
    // Do not disclose an offscreen/hidden enemy. Fall back to the pointer or
    // the lower edge of the centre lane on a touch device.
    const visible = h.visible && p.x > 24 && p.x < this.W-24 && p.y > 24 && p.y < this.H-24;
    const pointer = !inp.touchMode && inp.mouseX >= 0;
    const px = visible ? p.x : pointer ? inp.mouseX : x;
    const py = visible ? p.y : pointer ? inp.mouseY : this.H * .67;
    paintImpact(this.ctx, h, g.realT - h.at, px, py, Math.max(.84, u));
  }

  private drawVehicleHealth(x: number, y: number, width: number, height: number, ratio: number, hostile = false) {
    const ctx = this.ctx;
    ctx.fillStyle = '#211b19';
    ctx.fillRect(x - 1, y - 1, width + 2, height + 2);
    ctx.fillStyle = hostile || ratio <= .33 ? '#ff705d' : ratio <= .66 ? '#f1bf64' : '#87d294';
    ctx.fillRect(x, y, width * Math.max(0, ratio), height);
  }

  private drawTankDiagram(tank: TankCondition, maxHp: number, x: number, y: number, scale: number) {
    const ctx = this.ctx;
    const paint = (part: TankPart) => {
      const damage = tank.damage[part] / maxHp;
      ctx.fillStyle = damage === 0 ? '#a9ceb4' : damage < .12 ? '#f1ca71' : damage < .24 ? '#f2955e' : '#fc655c';
      ctx.fill();
      ctx.stroke();
    };
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#182421';

    rr(ctx, 1, 8, 8, 30, 3);
    paint('leftTrack');
    rr(ctx, 27, 8, 8, 30, 3);
    paint('rightTrack');
    ctx.beginPath();
    ctx.moveTo(14, 6);
    ctx.lineTo(22, 6);
    ctx.lineTo(27, 13);
    ctx.lineTo(27, 36);
    ctx.lineTo(9, 36);
    ctx.lineTo(9, 13);
    ctx.closePath();
    paint('hull');
    rr(ctx, 10, 29, 16, 8, 1.5);
    paint('engine');
    rr(ctx, 16, 0, 4, 15, 1);
    paint('turret');
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.lineTo(22, 12);
    ctx.lineTo(25, 18);
    ctx.lineTo(23, 25);
    ctx.lineTo(13, 25);
    ctx.lineTo(11, 18);
    ctx.closePath();
    paint('turret');

    ctx.strokeStyle = 'rgba(24,36,33,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const row of [13, 19, 25, 31]) {
      ctx.moveTo(3, row); ctx.lineTo(7, row);
      ctx.moveTo(29, row); ctx.lineTo(33, row);
    }
    ctx.moveTo(13, 32); ctx.lineTo(23, 32);
    ctx.moveTo(13, 34); ctx.lineTo(23, 34);
    ctx.stroke();
    ctx.restore();
  }

  private drawTankStatus(v: Vehicle, tank: TankCondition, x: number, y: number, u: number) {
    this.drawTankDiagram(tank, v.maxHp, x, y, u);
    this.txt(`车体 ${Math.ceil(v.hp)}/${v.maxHp}`, x + 46 * u, y + 11 * u, 12 * u, '#f2efe6', 'left', 800);
    this.txt(`护甲 ${Math.ceil(tank.armor)}/${tank.maxArmor}`, x + 46 * u, y + 29 * u, 11 * u, tank.armor > 0 ? '#a6d4f5' : '#a3a5a0', 'left', 700);
  }

  private drawBars(x: number, y: number, w: number, u: number, compact: boolean) {
    const ctx = this.ctx;
    const g = (this as unknown as { _g: Game })._g;
    const p = g.player;
    const mounted = g.activeVehicle;
    if (mounted) {
      if (!compact) this.panel(x - 8, y - 19 * u, w + 16, 65 * u);
      if (mounted.tank) {
        this.drawTankStatus(mounted, mounted.tank, x, y + (compact ? 0 : -5 * u), u);
        return;
      }
      this.txt('载具耐久', x, y + 6 * u, 11 * u, '#f2efe6', 'left', 800);
      this.txt(`${Math.ceil(mounted.hp)}/${mounted.maxHp}`, x + w, y + 6 * u, 11 * u, '#f2efe6', 'right', 800, FONT_NUM);
      this.drawVehicleHealth(x, y + 16 * u, w, (compact ? 10 : 15) * u, mounted.hp / mounted.maxHp);
      if (isCivilianVehicle(mounted.kind)) {
        const sidearm = g.drivingSidearm;
        const label = sidearm ? `${getLocale() === 'en' ? 'Pistol' : '随身手枪'} ${sidearm.def.short} · ${sidearm.ammo}/${sidearm.def.mag}` : '未装备手枪';
        this.txt(label, x, y + (compact ? 35 : 41) * u, 11 * u, '#f3ead8', 'left', 700, FONT_CN, w);
      }
      return;
    }
    const height = (compact ? 51 : 79) * u;
    y -= height;
    this.hudTile(x, y, w, height);
    if (!compact) {
      const count = p.throwables[p.selectedThrowable];
      this.drawIcon('bandages', x + 20*u, y + 16*u, 21*u);
      this.drawIcon('medkits', x + 68*u, y + 16*u, 21*u);
      this.drawIcon(p.selectedThrowable, x + 162*u, y + 16*u, 21*u);
      this.txt('×'+p.bandages, x + 32*u, y + 16*u, 13*u, '#fff3d9', 'left', 800);
      this.txt('×'+p.medkits, x + 80*u, y + 16*u, 13*u, '#fff3d9', 'left', 800);
      this.txt('H 治疗', x + 106*u, y + 16*u, 12*u, '#f7d6b2', 'left', 700);
      this.txt('×'+count, x + 175*u, y + 16*u, 13*u, '#fff3d9', 'left', 800);
      this.txt('G/T 投掷', x + 206*u, y + 16*u, 12*u, '#f7d6b2', 'left', 700);
      y += 28*u;
    }
    const bar = (cy: number, value: number, max: number, color: string, label: string) => {
      const origin = x + 41*u, width = w - (compact ? 86 : 118)*u;
      this.txt(label, x + 10*u, cy, 12*u, '#f8ecd5', 'left', 800, FONT_CN, 28*u);
      const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
      ctx.fillStyle = '#291b1a'; rr(ctx, origin, cy - 5*u, width, 10*u, 5*u); ctx.fill();
      if (ratio > 0) {
        ctx.fillStyle = color;
        rr(ctx, origin, cy - 5*u, width * ratio, 10*u, Math.min(5*u, width * ratio / 2)); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.26)';
        ctx.fillRect(origin + 4*u, cy - 3*u, Math.max(0, width*ratio - 8*u), 2*u);
      }
      const text = max > 0 ? Math.ceil(Math.max(0, value)) + (compact ? '' : '/' + max) : '—';
      this.txt(text, x + w - 10*u, cy, 15*u, color, 'right', 900, FONT_NUM, (compact ? 32 : 65)*u);
    };
    const ratio = p.hp / p.maxHp;
    bar(y + 16*u, p.hp, p.maxHp, ratio > .5 ? '#86ed9c' : ratio > .25 ? '#ffca70' : '#ff8579', '生命');
    bar(y + 35*u, p.armor, p.armorMax, '#94d3ff', '护甲');
  }

  private drawWeapon(x: number, y: number, u: number, touch: boolean, maxWidth?: number) {
    const g = (this as unknown as { _g: Game })._g;
    const p = g.player;
    const w = p.weapons[p.cur];
    if (!w) return;
    const other = p.weapons[p.cur === 0 ? 1 : 0];
    const heat = w.def.warmup && g.t - (w.lastShot ?? -Infinity) <= 1.8 / w.def.rate
      ? (w.warmup ?? 0) / w.def.warmup.max : 0;
    const heatBadge = (left: number, top: number) => {
      if (!w.def.warmup || w.reloadT > 0) return;
      this.txt('预热', left, top, 10 * u, '#ffd894', 'left', 800);
      this.ctx.fillStyle = '#624534'; this.ctx.fillRect(left, top + 7 * u, 42 * u, 3 * u);
      this.ctx.fillStyle = '#f2ab67'; this.ctx.fillRect(left, top + 7 * u, 42 * u * heat, 3 * u);
    };
    const width = touch ? (maxWidth ?? Math.min(176*u, this.W * .41)) : Math.min(247*u, this.W * .45);
    const left = touch ? x - width/2 : x - width, top = y - (touch ? 51 : 79)*u;
    this.hudTile(left, top, width, y - top);
    const id = 'gear:w_' + w.def.id;
    const color = w.ammo === 0 ? '#ff8174' : w.ammo <= w.def.mag * .25 ? '#ffcb70' : '#fff6e6';
    const right = left + width - 12*u;
    this.drawIcon(id, left + (touch ? 25 : 40)*u, top + (touch ? 24 : 23)*u, (touch ? 36 : 58)*u);
    if (touch) {
      const swap = !g.bagOpen && !g.ended && g.canTouchSwap;
      if (swap) {
        g.input.weaponPanel = { x:left, y:top, w:width, h:y-top };
        this.txt('切枪', right, top + 14*u, 10*u, '#ffdb79', 'right', 800, FONT_CN, 36*u);
      }
      this.txt(swap ? w.def.short : w.def.name, left + 49*u, top + 14*u, 12*u, RARITY_COLORS[w.def.rarity], 'left', 800, FONT_CN, Math.max(1,width - (swap ? 96 : 58)*u));
      this.txt(w.ammo + '/' + w.def.mag, left + 49*u, y - 17*u, 18*u, color, 'left', 900, FONT_NUM, width - (w.def.warmup ? 106 : 62)*u);
      if (width > 140*u) heatBadge(right - 42*u, y - 18*u);
    } else {
      this.txt(w.def.name, right, top + 18*u, 15*u, RARITY_COLORS[w.def.rarity], 'right', 850, FONT_CN, width - 86*u);
      this.txt(String(w.ammo), right - 37*u, top + 49*u, 34*u, color, 'right', 900, FONT_NUM, 61*u);
      this.txt('/' + w.def.mag, right, top + 54*u, 15*u, '#f1d9ba', 'right', 800, FONT_NUM, 34*u);
      const option = w.reloadT > 0 ? '换弹中…' : (other ? 'Q ⇄ ' + other.def.short : 'C 背包武器');
      this.txt(option, left + 13*u, top + 51*u, 13*u, '#fbe4c8', 'left', 800, FONT_CN, 79*u);
      heatBadge(left + 96*u, top + 48*u);
      if (other && !w.reloadT) this.txt('C 背包武器', left + 13*u, top + 66*u, 11*u, '#f2dab9', 'left', 700);
    }
    if (w.reloadT > 0) {
      this.ctx.fillStyle = '#ffd23f';
      this.ctx.fillRect(left + 10*u, y - 7*u, (width - 20*u) * (1 - w.reloadT / (w.reloadDuration ?? w.def.reload)), 3*u);
    }
  }

  private drawLoot(g: Game, u: number, touch: boolean, slotWidth: number, centerX: number, dockBottom: number) {
    const s = g.search;
    if (!s) return;
    const ctx = this.ctx;
    const c = s.c;
    const n = Math.max(1, c.items.length);
    const slot = Math.min(72*u, (slotWidth - 24*u) / Math.max(n, 3) - 8*u);
    const gap = 8 * u, pad = 12 * u;
    const need = n * slot + (n - 1) * gap;
    const pw = Math.max(240 * u, need + pad * 2), ph = slot + 48 * u;
    const px = centerX - pw/2, py = dockBottom - (touch ? 61 : 89)*u - ph;
    this.panel(px, py, pw, ph, 12);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(px + 12, py, 40 * u, 3);
    this.txt(c.name, px + pad, py + 18 * u, 14 * u, '#f2efe6', 'left', 800);
    const done = c.revealed >= c.items.length;
    this.txt(done ? (c.items.length ? '已搜完' : '空空如也') : '搜索中…', px + pw - pad, py + 18 * u, 12 * u, done ? '#8dffbb' : '#ffd23f', 'right', 700);
    if (!c.items.length) return;
    const sx0 = centerX - need/2;
    for (let i = 0; i < c.items.length; i++) {
      const it = c.items[i];
      const x = sx0 + i * (slot + gap), y = py + 34 * u;
      if (i < c.revealed) {
        const r = it.def.rarity;
        const age = g.realT - it.at;
        const pop = !quietMotion() && age < .25 ? 1 + (.25 - age) * .36 : 1;
        ctx.save();
        ctx.translate(x + slot / 2, y + slot / 2);
        ctx.scale(pop, pop);
        const grd = ctx.createLinearGradient(0, -slot / 2, 0, slot / 2);
        grd.addColorStop(0, `rgba(${RARITY_RGB[r]},0.12)`);
        grd.addColorStop(1, `rgba(${RARITY_RGB[r]},0.5)`);
        ctx.fillStyle = grd;
        rr(ctx, -slot / 2, -slot / 2, slot, slot, 8);
        ctx.fill();
        ctx.strokeStyle = RARITY_COLORS[r];
        ctx.lineWidth = r >= 4 ? 2.5 : 1.5;
        ctx.stroke();
        ctx.fillStyle = RARITY_COLORS[r];
        ctx.fillRect(-slot / 2 + 6, slot / 2 - 4, slot - 12, 3);
        this.drawIcon(it.def.icon, 0, -slot * 0.14, slot * 0.46);
        const nm = this.fitName(it.def.name, Math.max(9, 11 * u), slot - 8);
        this.txt(nm, 0, slot * 0.2, Math.max(9, 11 * u), '#f2efe6', 'center', 700);
        this.txt(`¥${fmtMoney(it.def.value)}`, 0, slot * 0.36, Math.max(8, 10 * u), '#ffcf4a', 'center', 700, FONT_NUM);
        if (!it.taken) {
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          rr(ctx, -slot / 2, -slot / 2, slot, slot, 8);
          ctx.fill();
          this.txt('背包满', 0, 0, 12 * u, '#bbb', 'center', 800);
        }
        if (age < 0.3) {
          ctx.fillStyle = `rgba(255,255,255,${(0.3 - age) * 2.5})`;
          rr(ctx, -slot / 2, -slot / 2, slot, slot, 8);
          ctx.fill();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        rr(ctx, x, y, slot, slot, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
        if (i === c.revealed) {
          const needT = g.searchDuration(c, it.def.rarity);
          const pr = Math.min(1, s.t / needT);
          const cx = x + slot / 2, cy = y + slot / 2 - 4 * u, R = slot * 0.24;
          ctx.strokeStyle = 'rgba(255,255,255,0.15)';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#ffd23f';
          ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + pr * TAU); ctx.stroke();
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(g.realT * 5);
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.fillRect(R * 0.35, -1, R * 0.4, 2);
          ctx.restore();
          this.txt('搜索中', cx, y + slot - 12 * u, 10 * u, 'rgba(255,255,255,0.6)', 'center', 600);
        } else this.txt('?', x + slot / 2, y + slot / 2, 22 * u, 'rgba(255,255,255,0.25)', 'center', 800, FONT_NUM);
      }
    }
    if (!touch) this.txt('[E] 关闭 · 离开自动关闭', centerX, py + ph + 12 * u, 11 * u, 'rgba(255,255,255,0.45)', 'center', 600);
  }

  private drawCrosshair(g: Game, inp: Input) {
    const ctx = this.ctx, p = g.player;
    if (p.dead) return;
    const w = p.weapons[p.cur];
    const x = inp.mouseX, y = inp.mouseY;
    const spread = w ? w.def.spread * (Math.hypot(p.vx, p.vy) > 60 ? 1.3 : 1) + p.bloom : 0.05;
    const gap = Math.max(5, Math.min(70, Math.tan(spread) * g.aimDist * g.cam.zoom)) + 3;
    ctx.lineCap = 'butt';
    for (const [col, lw] of [['rgba(0,0,0,0.7)', 4], ['#ffffff', 2]] as [string, number][]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - gap - 8, y); ctx.lineTo(x - gap, y);
      ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + 8, y);
      ctx.moveTo(x, y - gap - 8); ctx.lineTo(x, y - gap);
      ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 1, y - 1, 2, 2);
    if (w && w.reloadT > 0) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, gap + 14, -Math.PI / 2, -Math.PI / 2 + (1 - w.reloadT / (w.reloadDuration ?? w.def.reload)) * TAU); ctx.stroke();
    } else if (w && w.ammo === 0) this.txt('R 换弹', x, y + gap + 22, 12, '#ff6a5a', 'center', 800);
  }

  private drawTouch(g: Game, inp: Input, u: number) {
    const ctx = this.ctx, L = inp.layout, p = g.player, t = g.realT;
    const R = L.stickR;
    const stick = (s: { id: number; ox: number; oy: number; x: number; y: number }, hint: { x: number; y: number }, firing: boolean, label: string) => {
      if (s.id >= 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath(); ctx.arc(s.ox, s.oy, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
        let dx = s.x - s.ox, dy = s.y - s.oy;
        const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        ctx.fillStyle = firing ? 'rgba(255,140,60,0.75)' : 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(s.ox + dx, s.oy + dy, R * 0.42, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(56,35,31,.30)';
        ctx.beginPath(); ctx.arc(hint.x, hint.y, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,237,204,.64)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(hint.x, hint.y, R, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        this.txt(label, hint.x, hint.y, 13 * u, 'rgba(255,251,224,.91)', 'center', 800);
      }
    };
    stick(inp.moveS, L.moveHint, false, '移动');
    if (!g.isPostPlane(g.activeVehicle)) stick(inp.aimS, L.aimHint, inp.firing(), '瞄准射击');
    const w = g.activeVehicle ? g.drivingSidearm : p.weapons[p.cur];
    for (const b of L.btns) {
      const held = inp.held.has(b.id);
      let dis = false;
      let badge = '';
      let ring = -1;
      let label = b.label;
      if (b.id === 'grenade') { badge = `${p.throwables[p.selectedThrowable]}`; dis = p.throwables[p.selectedThrowable] <= 0; label = THROWABLES[p.selectedThrowable].icon; }
      if (b.id === 'throwableNext') {
        const total = THROWABLE_IDS.reduce((sum, id) => sum + p.throwables[id], 0);
        dis = total <= 1;
      }
      if (b.id === 'heal') { badge = `${p.bandages + p.medkits}`; dis = p.bandages + p.medkits <= 0; if (p.healT > 0) ring = 1 - p.healT / p.healDur; }
      if (b.id === 'roll' && p.rollCd > 0) ring = 1 - p.rollCd / 0.72;
      if (b.id === 'reload' && w && w.reloadT > 0) ring = 1 - w.reloadT / (w.reloadDuration ?? w.def.reload);
      if (!inp.buttonAvailable(b.id)) continue;
      if (g.activeVehicle && (inp.vehicleControls === 'air' || inp.vehicleControls === 'postal')) {
        if (b.id === 'roll') { label = g.activeVehicle.flying ? '降落' : '起飞'; ring = -1; }
        if (b.id === 'grenade') { label = '投弹'; badge = ''; dis = g.activeVehicle.altitude <= 28; }
      }
      if (b.id === 'laser') label = g.playerLaser ? '红外开' : '红外关';

      ctx.globalAlpha = dis ? 0.4 : 1;
      ctx.fillStyle = held ? '#ac6c23' : 'rgba(59,39,35,.79)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = held || (b.id === 'heal' && p.hp < p.maxHp) ? '#ffd23f' : 'rgba(255,232,190,0.83)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (ring >= 0) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 3, -Math.PI / 2, -Math.PI / 2 + ring * TAU); ctx.stroke();
      }
      if (b.id === 'heal') this.drawIcon(p.bandages ? 'bandages' : 'medkits', b.x, b.y, b.r * 1.6);
      else if (b.id === 'grenade' && label !== '投弹') this.drawIcon(p.selectedThrowable, b.x, b.y, b.r * 1.6);
      else {
        this.txt(label, b.x, b.y + 1, 12 * u, '#f2efe6', 'center', 800, FONT_CN, b.r * 1.8);
      }
      if (badge) {
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath(); ctx.arc(b.x + b.r * 0.72, b.y - b.r * 0.72, 8 * u, 0, TAU); ctx.fill();
        this.txt(badge, b.x + b.r * 0.72, b.y - b.r * 0.72 + 1, 10 * u, '#2a1d00', 'center', 800, FONT_NUM);
      }
      ctx.globalAlpha = 1;
    }
    if (inp.interactVisible && (g.nearRescue || g.nearC || g.nearVehicle || g.activeVehicle)) {
      const b = L.interact;
      const s = quietMotion() ? 1 : 1 + Math.sin(t * 6) * .04;
      const v=g.activeVehicle;
      const radius = b.r*s;
      ctx.fillStyle = inp.held.has('interact') ? 'rgba(255,230,120,0.95)' : 'rgba(255,210,63,0.88)';
      ctx.beginPath(); ctx.arc(b.x, b.y, radius, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (v) {
        // Draw the just-visible exit glyph with canvas strokes, even on a subset font.
        ctx.strokeStyle='#472f1f'; ctx.lineWidth=2;
        ctx.beginPath();
        ctx.moveTo(b.x,b.y-6*u); ctx.lineTo(b.x,b.y+4*u);
        ctx.moveTo(b.x-4*u,b.y); ctx.lineTo(b.x,b.y+4*u); ctx.lineTo(b.x+4*u,b.y);
        ctx.moveTo(b.x-5*u,b.y+7*u); ctx.lineTo(b.x+5*u,b.y+7*u);
        ctx.stroke();
      } else {
        this.txt(g.nearRescue ? '营救' : g.nearVehicle ? '进入' : '搜索', b.x, b.y + (g.nearC && !g.search ? 5 : 1), 15 * u, '#2a1d00', 'center', 900, FONT_CN, b.r * 1.8);
        // Name stays inside the button, clear of reload and swap.
        if (!g.nearRescue && !g.nearVehicle && g.nearC && !g.search) {
          this.txt(g.nearC.name, b.x, b.y - 12*u, 10*u, '#543113', 'center', 700, FONT_CN, b.r * 1.5);
        }
      }
    }
    const pb = L.pause;
    ctx.fillStyle = 'rgba(16,18,24,0.6)';
    ctx.beginPath(); ctx.arc(pb.x, pb.y, pb.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f2efe6';
    ctx.fillRect(pb.x - 5 * u, pb.y - 6 * u, 3.5 * u, 12 * u);
    ctx.fillRect(pb.x + 1.5 * u, pb.y - 6 * u, 3.5 * u, 12 * u);
  }

  /** attach the game for HUD helpers */
  bind(g: Game) { (this as unknown as { _g: Game })._g = g; }
}

export type { Enemy };
