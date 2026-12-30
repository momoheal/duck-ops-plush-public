import * as THREE from 'three';
import type { BossSocketMap, BossSocketPose, WorldVec3 } from '../boss-rig/types';
import type { Enemy } from '../game';

export const TAU = Math.PI * 2;

export const enum GlyphId {
  SunAnkh = 0,
  WheatScythe = 1,
  CompassAnchor = 2,
  FurnaceGear = 3,
  Honeycomb = 4,
  Snowflake = 5,
  RadarHex = 6,
  RoyalCrown = 7,
}

export type TransientKind =
  | 'reapSlash'
  | 'sunStrike'
  | 'anchorDrop'
  | 'surfWave'
  | 'highTideRing'
  | 'gooseStomp'
  | 'harborCrash'
  | 'ironSalvo'
  | 'radarBeam'
  | 'royalNova'
  | 'fissureBurst'
  | 'teddySlam'
  | 'broodHatch'
  | 'flameFlare'
  | 'phase2Nova'
  | 'volleyFlash'
  | 'cookiePop'
  | 'frostShatter';

export interface TransientFx {
  active: boolean;
  kind: TransientKind;
  age: number;
  duration: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  radius: number;
  angle: number;
  color: string;
  accent: string;
  extra: number;
}

interface PoolSlot {
  mesh: THREE.InstancedMesh;
  capacity: number;
  used: number;
  additive: boolean;
}

const SOLID_CAP = 512;
const GLOW_CAP = 512;
const INK_CAP = 192;
const GLYPH_CAP = 72;
const TRANSIENT_CAP = 96;

/** Build curved slash crescent ribbon geometry in local XZ plane (facing +X). */
function createSlashArcGeometry(): THREE.BufferGeometry {
  const segs = 22;
  const positions = new Float32Array((segs + 1) * 2 * 3);
  const normals = new Float32Array((segs + 1) * 2 * 3);
  const indices: number[] = [];
  const halfSpan = Math.PI * 0.42;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = -halfSpan + u * halfSpan * 2;
    const taper = Math.sin(u * Math.PI);
    const rOuter = 0.5;
    const rInner = Math.max(0.08, 0.5 - 0.24 * (0.25 + 0.75 * taper));
    const lift = 0.08 * taper;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const base = i * 6;
    positions[base] = c * rOuter;
    positions[base + 1] = lift;
    positions[base + 2] = s * rOuter;
    positions[base + 3] = c * rInner;
    positions[base + 4] = -lift * 0.35;
    positions[base + 5] = s * rInner;
    normals[base + 1] = 1;
    normals[base + 4] = 1;
    if (i < segs) {
      const k = i * 2;
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

/** Build twisted open vortex funnel geometry aligned along +Y (0..1 height). */
function createVortexGeometry(): THREE.BufferGeometry {
  const radSegs = 24;
  const hSegs = 8;
  const verts = (radSegs + 1) * (hSegs + 1);
  const positions = new Float32Array(verts * 3);
  const indices: number[] = [];
  for (let iy = 0; iy <= hSegs; iy++) {
    const v = iy / hSegs;
    const baseR = 0.16 + 0.34 * Math.pow(v, 0.85);
    const twist = v * Math.PI * 1.45;
    for (let ix = 0; ix <= radSegs; ix++) {
      const u = ix / radSegs;
      const a = u * TAU + twist;
      const rib = 1 + 0.12 * Math.sin(u * TAU * 6);
      const r = baseR * rib;
      const idx = (iy * (radSegs + 1) + ix) * 3;
      positions[idx] = Math.cos(a) * r;
      positions[idx + 1] = v;
      positions[idx + 2] = Math.sin(a) * r;
    }
  }
  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < radSegs; ix++) {
      const a = iy * (radSegs + 1) + ix;
      const b = a + 1;
      const c = a + radSegs + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Build a soft plush-faceted hexagonal crystal spire (base y=0, tip y=1). */
function createCrystalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.05, 0.46, 1, 6, 1, false);
  geo.translate(0, 0.5, 0);
  return geo;
}

/** Bake 4x2 (1024x512) plush-embroidered boss sigil atlas once at init. */
function buildGlyphAtlas(): THREE.CanvasTexture {
  const cols = 4;
  const rows = 2;
  const cell = 256;
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d')!;
  const half = cell * 0.5;

  const paintBaseRing = (dash: number[]) => {
    // Soft luminous radial wash + dark stitched outer binding + crisp white inner ring
    const grad = ctx.createRadialGradient(0, 0, half * 0.08, 0, 0, half * 0.94);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.62, 'rgba(255,255,255,0.14)');
    grad.addColorStop(0.84, 'rgba(255,255,255,0.44)');
    grad.addColorStop(0.95, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, half * 0.94, 0, TAU);
    ctx.fill();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, half * 0.86, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 4;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(0, 0, half * 0.74, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  for (let id = 0; id < 8; id++) {
    const col = id % cols;
    const row = Math.floor(id / cols);
    ctx.save();
    ctx.translate(col * cell + half, row * cell + half);
    paintBaseRing(id % 2 ? [12, 10] : [8, 12]);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 6;

    if (id === GlyphId.SunAnkh) {
      // Sun rays + inner solar ring + Ankh core
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        const r0 = i % 2 ? 46 : 36;
        const r1 = i % 2 ? 78 : 92;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, -14, 18, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 42);
      ctx.moveTo(-22, 16);
      ctx.lineTo(22, 16);
      ctx.stroke();
    } else if (id === GlyphId.WheatScythe) {
      // Crossed curved scythes + wheat notches
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.beginPath();
        ctx.moveTo(-46, 52);
        ctx.lineTo(26, -34);
        ctx.quadraticCurveTo(66, -12, 54, 24);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 64, Math.sin(a) * 64, 11, 5, a + 0.6, 0, TAU);
        ctx.fill();
      }
    } else if (id === GlyphId.CompassAnchor) {
      // 4-point compass star + anchor fluke
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        const r = i % 2 ? 52 : 84;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, -34, 12, 0, TAU);
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 44);
      ctx.moveTo(-26, -8);
      ctx.lineTo(26, -8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 14, 34, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (id === GlyphId.FurnaceGear) {
      // Industrial gear teeth + glowing furnace grate
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(-8, -86, 16, 20);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, TAU);
      ctx.stroke();
      for (const y of [-20, 0, 20]) {
        ctx.beginPath();
        ctx.moveTo(-34, y);
        ctx.lineTo(34, y);
        ctx.stroke();
      }
    } else if (id === GlyphId.Honeycomb) {
      // Clustered hexagons + leaf dots
      const hex = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      };
      hex(0, 0, 28);
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + Math.PI / 6;
        hex(Math.cos(a) * 48, Math.sin(a) * 48, 22);
      }
    } else if (id === GlyphId.Snowflake) {
      // Crisp 6-spoke frost marshal snowflake
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * TAU) / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -82);
        ctx.moveTo(-18, -42);
        ctx.lineTo(0, -60);
        ctx.lineTo(18, -42);
        ctx.moveTo(-12, -22);
        ctx.lineTo(0, -34);
        ctx.lineTo(12, -22);
        ctx.stroke();
        ctx.restore();
      }
    } else if (id === GlyphId.RadarHex) {
      // Tactical crosshair + concentric ticks
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, TAU);
      ctx.arc(0, 0, 22, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 86);
        ctx.stroke();
      }
    } else {
      // Royal Crown & star burst
      ctx.beginPath();
      ctx.moveTo(-46, 30);
      ctx.lineTo(-56, -24);
      ctx.lineTo(-22, -4);
      ctx.lineTo(0, -46);
      ctx.lineTo(22, -4);
      ctx.lineTo(56, -24);
      ctx.lineTo(46, 30);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Zero-allocation pooled 3D VFX renderer shared by all 14 boss skill handlers.
 * Game coordinates (x = mapX, y = mapY, z = height UP) convert cleanly to
 * Three.js Y-up space (x, z, y) with zero per-frame object allocations.
 */
export class BossVfxPool {
  readonly solidBox: PoolSlot;
  readonly solidSphere: PoolSlot;
  readonly solidCrystal: PoolSlot;
  readonly solidDisc: PoolSlot;

  readonly glowRing: PoolSlot;
  readonly glowBeam: PoolSlot;
  readonly glowArc: PoolSlot;
  readonly glowVortex: PoolSlot;
  readonly glowSphere: PoolSlot;

  readonly inkRing: PoolSlot;

  readonly transients: TransientFx[];

  private readonly solidMat: THREE.MeshStandardMaterial;
  private readonly glowMat: THREE.MeshBasicMaterial;
  private readonly tintRingMat: THREE.MeshBasicMaterial;
  private readonly inkMat: THREE.MeshBasicMaterial;
  private readonly glyphMat: THREE.MeshBasicMaterial;
  private readonly glyphTex: THREE.CanvasTexture;
  private readonly glyphGeo: THREE.BufferGeometry;
  private readonly glyphPos: THREE.BufferAttribute;
  private readonly glyphUv: THREE.BufferAttribute;
  private readonly glyphCol: THREE.BufferAttribute;
  private readonly glyphMesh: THREE.Mesh;
  private glyphUsed = 0;

  private readonly allPools: PoolSlot[];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly colorCache = new Map<string, THREE.Color>();

  // Scratch math objects (reused every frame, zero allocations)
  private readonly tmpMat = new THREE.Matrix4();
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly tmpDir = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3(0, 1, 0);
  private readonly tmpCol = new THREE.Color();

  constructor(private readonly scene: THREE.Scene) {
    this.solidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.14,
    });
    this.glowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.tintRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.inkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      toneMapped: false,
    });

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const sphereGeo = new THREE.SphereGeometry(0.5, 14, 10);
    const crystalGeo = createCrystalGeometry();
    const discGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
    // Slim high-precision ring tube (1.4% of diameter) so large r=300 rings stay crisp and never wash out the floor.
    const ringGeo = new THREE.TorusGeometry(0.5, 0.013, 8, 52).rotateX(-Math.PI / 2);
    const inkRingGeo = new THREE.TorusGeometry(0.5, 0.020, 6, 52).rotateX(-Math.PI / 2);
    const beamGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1, true);
    const arcGeo = createSlashArcGeometry();
    const vortexGeo = createVortexGeometry();
    const glowSphereGeo = new THREE.SphereGeometry(0.5, 10, 8);

    this.geometries.push(
      boxGeo,
      sphereGeo,
      crystalGeo,
      discGeo,
      ringGeo,
      inkRingGeo,
      beamGeo,
      arcGeo,
      vortexGeo,
      glowSphereGeo,
    );

    this.solidBox = this.makePool(boxGeo, this.solidMat, 384, false, 0.2);
    this.solidSphere = this.makePool(sphereGeo, this.solidMat, SOLID_CAP, false, 0.2);
    this.solidCrystal = this.makePool(crystalGeo, this.solidMat, 384, false, 0.2);
    this.solidDisc = this.makePool(discGeo, this.solidMat, 256, false, 0.2);

    this.inkRing = this.makePool(inkRingGeo, this.inkMat, INK_CAP, false, 1.4);

    // Use saturated normal-blended emissive material for rings so gold/violet/orange/cyan never bleach to pure white on bright grass.
    this.glowRing = this.makePool(ringGeo, this.tintRingMat, 256, false, 2.2);
    this.glowBeam = this.makePool(beamGeo, this.glowMat, 384, true, 2.3);
    this.glowArc = this.makePool(arcGeo, this.glowMat, 224, true, 2.4);
    this.glowVortex = this.makePool(vortexGeo, this.glowMat, 128, true, 2.3);
    this.glowSphere = this.makePool(glowSphereGeo, this.glowMat, GLOW_CAP, true, 2.5);

    this.allPools = [
      this.solidBox,
      this.solidSphere,
      this.solidCrystal,
      this.solidDisc,
      this.inkRing,
      this.glowRing,
      this.glowBeam,
      this.glowArc,
      this.glowVortex,
      this.glowSphere,
    ];

    // Dynamic single-draw baked glyph quad pool
    this.glyphTex = buildGlyphAtlas();
    this.glyphMat = new THREE.MeshBasicMaterial({
      map: this.glyphTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    this.glyphGeo = new THREE.BufferGeometry();
    this.glyphPos = new THREE.BufferAttribute(new Float32Array(GLYPH_CAP * 12), 3).setUsage(THREE.DynamicDrawUsage);
    this.glyphUv = new THREE.BufferAttribute(new Float32Array(GLYPH_CAP * 8), 2).setUsage(THREE.DynamicDrawUsage);
    this.glyphCol = new THREE.BufferAttribute(new Float32Array(GLYPH_CAP * 12), 3).setUsage(THREE.DynamicDrawUsage);
    const idx = new Uint16Array(GLYPH_CAP * 6);
    for (let i = 0; i < GLYPH_CAP; i++) {
      const k = i * 4;
      idx.set([k, k + 1, k + 2, k + 2, k + 3, k], i * 6);
    }
    this.glyphGeo.setIndex(new THREE.BufferAttribute(idx, 1));
    this.glyphGeo.setAttribute('position', this.glyphPos);
    this.glyphGeo.setAttribute('uv', this.glyphUv);
    this.glyphGeo.setAttribute('color', this.glyphCol);
    this.glyphMesh = new THREE.Mesh(this.glyphGeo, this.glyphMat);
    this.glyphMesh.frustumCulled = false;
    this.glyphMesh.visible = false;
    this.glyphMesh.renderOrder = 1.8;
    scene.add(this.glyphMesh);

    this.transients = Array.from({ length: TRANSIENT_CAP }, () => ({
      active: false,
      kind: 'phase2Nova',
      age: 0,
      duration: 0.5,
      x: 0,
      y: 0,
      z: 0,
      tx: 0,
      ty: 0,
      tz: 0,
      radius: 40,
      angle: 0,
      color: '#ffffff',
      accent: '#fff5cf',
      extra: 0,
    }));
  }

  private makePool(
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    capacity: number,
    additive: boolean,
    renderOrder: number,
  ): PoolSlot {
    const mesh = new THREE.InstancedMesh(geo, mat, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.renderOrder = renderOrder;
    this.scene.add(mesh);
    return { mesh, capacity, used: 0, additive };
  }

  private resolveColor(hex: string): THREE.Color {
    let c = this.colorCache.get(hex);
    if (!c) {
      c = new THREE.Color(hex);
      this.colorCache.set(hex, c);
    }
    return c;
  }

  beginFrame() {
    for (let i = 0; i < this.allPools.length; i++) {
      this.allPools[i].used = 0;
    }
    this.glyphUsed = 0;
  }

  commitFrame() {
    for (let i = 0; i < this.allPools.length; i++) {
      const p = this.allPools[i];
      p.mesh.count = p.used;
      p.mesh.visible = p.used > 0;
      if (p.used > 0) {
        p.mesh.instanceMatrix.needsUpdate = true;
        if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true;
      }
    }
    this.glyphMesh.visible = this.glyphUsed > 0;
    if (this.glyphUsed > 0) {
      this.glyphGeo.setDrawRange(0, this.glyphUsed * 6);
      this.glyphPos.needsUpdate = true;
      this.glyphUv.needsUpdate = true;
      this.glyphCol.needsUpdate = true;
    }
  }

  /** Allocate or recycle a transient burst slot without heap allocation. */
  spawnTransient(
    kind: TransientKind,
    duration: number,
    x: number,
    y: number,
    z: number,
    radius: number,
    angle: number,
    color: string,
    accent: string,
    tx = x,
    ty = y,
    tz = z,
    extra = 0,
  ): void {
    let slot: TransientFx | undefined;
    let oldestAge = -1;
    let oldestSlot = this.transients[0];
    for (let i = 0; i < this.transients.length; i++) {
      const t = this.transients[i];
      if (!t.active) {
        slot = t;
        break;
      }
      if (t.age > oldestAge) {
        oldestAge = t.age;
        oldestSlot = t;
      }
    }
    const target = slot ?? oldestSlot;
    target.active = true;
    target.kind = kind;
    target.age = 0;
    target.duration = Math.max(0.08, duration);
    target.x = x;
    target.y = y;
    target.z = z;
    target.tx = tx;
    target.ty = ty;
    target.tz = tz;
    target.radius = radius;
    target.angle = angle;
    target.color = color;
    target.accent = accent;
    target.extra = extra;
  }

  /** Push one instance into a pool slot. Game coords: (x, y, zUp). */
  push(
    pool: PoolSlot,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    color: string,
    yaw = 0,
    alpha = 1,
    pitch = 0,
    roll = 0,
  ): void {
    if (pool.used >= pool.capacity || alpha <= 0.01) return;
    const i = pool.used++;
    this.tmpPos.set(x, z, y);
    this.tmpEuler.set(pitch, -yaw, roll, 'YXZ');
    this.tmpQuat.setFromEuler(this.tmpEuler);
    this.tmpScale.set(sx, sy, sz);
    this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
    pool.mesh.setMatrixAt(i, this.tmpMat);
    const base = this.resolveColor(color);
    const scale = pool.additive ? Math.min(0.72, Math.max(0, alpha * 0.62)) : Math.min(1, Math.max(0.25, alpha));
    this.tmpCol.setRGB(base.r * scale, base.g * scale, base.b * scale);
    pool.mesh.setColorAt(i, this.tmpCol);
  }

  /** Push an additive 3D beam cylinder spanning game points A -> B. */
  beamBetween(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    diameter: number,
    color: string,
    alpha = 0.85,
    coreColor?: string,
  ): void {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    if (len < 1 || alpha <= 0.01) return;
    // Three.js space: (dx, dz, dy)
    this.tmpDir.set(dx / len, dz / len, dy / len);
    this.tmpQuat.setFromUnitVectors(this.tmpUp, this.tmpDir);
    this.tmpPos.set((ax + bx) * 0.5, (az + bz) * 0.5, (ay + by) * 0.5);

    if (this.glowBeam.used < this.glowBeam.capacity) {
      const i = this.glowBeam.used++;
      this.tmpScale.set(diameter, len, diameter);
      this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.glowBeam.mesh.setMatrixAt(i, this.tmpMat);
      const base = this.resolveColor(color);
      const ba = Math.min(0.62, alpha * 0.54);
      this.tmpCol.setRGB(base.r * ba, base.g * ba, base.b * ba);
      this.glowBeam.mesh.setColorAt(i, this.tmpCol);
    }
    if (coreColor && this.glowBeam.used < this.glowBeam.capacity) {
      const i = this.glowBeam.used++;
      this.tmpScale.set(diameter * 0.42, len, diameter * 0.42);
      this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.glowBeam.mesh.setMatrixAt(i, this.tmpMat);
      const core = this.resolveColor(coreColor);
      const ca = Math.min(0.58, alpha * 0.46);
      this.tmpCol.setRGB(core.r * ca, core.g * ca, core.b * ca);
      this.glowBeam.mesh.setColorAt(i, this.tmpCol);
    }
  }

  /** High-contrast 3-layer ring: dark felt backing + saturated colored torus + crisp inner accent rim. */
  ring3D(
    x: number,
    y: number,
    z: number,
    radius: number,
    heightScale: number,
    color: string,
    alpha = 0.85,
    backing = true,
    coreColor?: string,
  ): void {
    const d = radius * 2;
    if (d <= 2 || alpha <= 0.01) return;
    const h = Math.min(5.5, Math.max(1.8, heightScale * 0.65));
    if (backing) {
      this.push(this.inkRing, x, y, Math.max(1.2, z - 0.5), d * 1.012, h * 0.85, d * 1.012, '#2b1a24', 0, 1);
    }
    this.push(this.glowRing, x, y, z, d, h, d, color, 0, Math.min(1, alpha));
    if (coreColor) {
      this.push(this.glowRing, x, y, z + 0.7, d * 0.965, h * 0.5, d * 0.965, coreColor, 0, Math.min(0.85, alpha * 0.78));
    }
  }

  /** Emit a baked plush sigil disc flat on the ground (additive glow). */
  glyphDisc(
    id: GlyphId,
    x: number,
    y: number,
    z: number,
    radius: number,
    yaw: number,
    color: string,
    alpha: number,
  ): void {
    if (this.glyphUsed >= GLYPH_CAP || alpha <= 0.01 || radius <= 2) return;
    const k = this.glyphUsed++ * 4;
    const col = id % 4;
    const row = Math.floor(id / 4);
    const u0 = col * 0.25;
    const u1 = u0 + 0.25;
    const vTop = 1 - row * 0.5;
    const vBot = vTop - 0.5;

    const c = Math.cos(yaw) * radius;
    const s = Math.sin(yaw) * radius;
    // Four corners rotated in XZ plane at altitude z
    this.glyphPos.setXYZ(k, x - c + s, z, y - s - c);
    this.glyphPos.setXYZ(k + 1, x + c + s, z, y + s - c);
    this.glyphPos.setXYZ(k + 2, x + c - s, z, y + s + c);
    this.glyphPos.setXYZ(k + 3, x - c - s, z, y - s + c);

    this.glyphUv.setXY(k, u0, vBot);
    this.glyphUv.setXY(k + 1, u1, vBot);
    this.glyphUv.setXY(k + 2, u1, vTop);
    this.glyphUv.setXY(k + 3, u0, vTop);

    const base = this.resolveColor(color);
    const a = Math.min(0.68, Math.max(0, alpha * 0.62));
    const r = base.r * a;
    const g = base.g * a;
    const b = base.b * a;
    for (let j = k; j < k + 4; j++) {
      this.glyphCol.setXYZ(j, r, g, b);
    }
  }

  /** Emit a sleek, saturated socket charge core + halo at a world bone socket (never hides the weapon). */
  socketCharge(
    pos: WorldVec3,
    size: number,
    color: string,
    coreColor: string,
    intensity: number,
    spin: number,
  ): void {
    if (intensity <= 0.02) return;
    const s = size * (0.32 + 0.34 * intensity);
    this.push(this.glowSphere, pos.x, pos.y, pos.z, s * 1.25, s * 1.25, s * 1.25, color, spin, intensity * 0.55);
    this.push(this.glowSphere, pos.x, pos.y, pos.z, s * 0.58, s * 0.58, s * 0.58, coreColor, -spin, intensity * 0.65);
    this.push(this.glowRing, pos.x, pos.y, pos.z, s * 1.85, 1.8, s * 1.85, color, spin, intensity * 0.72, 0.35, spin);
  }

  dispose() {
    for (let i = 0; i < this.allPools.length; i++) {
      this.scene.remove(this.allPools[i].mesh);
      this.allPools[i].mesh.dispose();
    }
    this.scene.remove(this.glyphMesh);
    this.glyphGeo.dispose();
    this.glyphMat.dispose();
    this.glyphTex.dispose();
    this.solidMat.dispose();
    this.glowMat.dispose();
    this.tintRingMat.dispose();
    this.inkMat.dispose();
    for (let i = 0; i < this.geometries.length; i++) {
      this.geometries[i].dispose();
    }
  }
}

/** Resolve a real BossRig socket if available, or fall back cleanly to actor-local offset. */
const FALLBACK_POSE: BossSocketPose = {
  pos: { x: 0, y: 0, z: 24 },
  dir: { x: 1, y: 0, z: 0 },
};

export function readSocket(
  sock: BossSocketMap | undefined,
  e: Enemy,
  key: keyof Omit<BossSocketMap, 'scale' | 'yaw'>,
  fwd = 0,
  right = 0,
  up = 28,
): BossSocketPose {
  if (sock) return sock[key];
  const ca = Math.cos(e.aim);
  const sa = Math.sin(e.aim);
  FALLBACK_POSE.pos.x = e.x + ca * fwd - sa * right;
  FALLBACK_POSE.pos.y = e.y + sa * fwd + ca * right;
  FALLBACK_POSE.pos.z = up;
  FALLBACK_POSE.dir.x = ca;
  FALLBACK_POSE.dir.y = sa;
  FALLBACK_POSE.dir.z = 0;
  return FALLBACK_POSE;
}
