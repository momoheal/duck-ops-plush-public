import * as THREE from 'three';
import type { ProjectileShape, ProjectileVisual } from './projectiles';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type OrdnanceExplosionKind =
  | 'grenade'
  | 'rocket'
  | 'shell'
  | 'bomb'
  | 'barrel'
  | 'artillery'
  | 'generic';

export interface OrdnanceExplosionEvent {
  /** World X coordinate (horizontal). */
  x: number;
  /** World Y coordinate (horizontal depth -> Three.js Z). */
  y: number;
  /** World altitude (vertical -> Three.js Y). Defaults to 4. */
  z?: number;
  /** Blast radius in world units (e.g. 75..180). Defaults to 120. */
  radius?: number;
  /** Ordnance flavor tuning fireball, smoke, shockwave, and scorch profile. */
  kind?: OrdnanceExplosionKind;
  /** Strength multiplier (0.5..2.0). Defaults to 1. */
  intensity?: number;
  /** Optional custom accent tint (e.g. icy/chemical/plasma). */
  color?: string;
}

export interface MuzzleFlashEvent {
  x: number;
  y: number;
  z?: number;
  /** Firing yaw angle in radians (atan2(vy, vx)). */
  angle: number;
  /** True for tank cannons, rockets, shotguns, or heavy calibers. */
  heavy?: boolean;
  /** Scale multiplier (0.5..2.5). Defaults to 1. */
  scale?: number;
  /** Optional tint hex. */
  color?: string;
}

export interface OrdnanceBulletInput extends ProjectileVisual {
  from?: 0 | 1;
  ally?: boolean;
  vz?: number;
  explosive?: boolean;
  shotgun?: boolean;
  chill?: boolean;
}

export interface OrdnanceGrenadeInput {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  spin: number;
  kind: string;
  egg?: boolean;
}

export interface OrdnanceBombInput {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
}

export interface OrdnanceVfxOptions {
  lowBudget?: boolean;
}

// ---------------------------------------------------------------------------
// Pool capacities & constants
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;
const UNIT_X = new THREE.Vector3(1, 0, 0);
const UNIT_Y = new THREE.Vector3(0, 1, 0);

const BULLET_CAP = 320;
const HEAVY_CAP = 96;
const THRUSTER_CAP = 96;
const FLASH_CAP = 96;
const DOME_CAP = 48;
const FIREBALL_CAP = 260;
const SHOCK_RING_CAP = 96;
const SMOKE_CAP = 480;
const EMBER_CAP = 520;
const SCORCH_CAP = 64;
const PENDING_EXPLOSION_CAP = 24;
const PENDING_MUZZLE_CAP = 32;

// ---------------------------------------------------------------------------
// Slot structs (pre-allocated, zero GC churn)
// ---------------------------------------------------------------------------

interface FlashSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  angle: number;
  directional: boolean;
  size: number;
  spin: number;
  r: number; g: number; b: number;
}

interface DomeSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  rStart: number;
  rEnd: number;
  hScale: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface FireballSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  sizeStart: number;
  sizeEnd: number;
  rot: number;
  vrot: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface ShockRingSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  rStart: number;
  rEnd: number;
  thickness: number;
  r: number; g: number; b: number;
}

interface SmokeSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  sizeStart: number;
  sizeEnd: number;
  rot: number;
  vrot: number;
  drag: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface EmberSlot {
  active: boolean;
  age: number;
  life: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  size: number;
  lenScale: number;
  gravity: number;
  drag: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface ScorchSlot {
  active: boolean;
  age: number;
  life: number;
  glowLife: number;
  x: number; y: number; z: number;
  radius: number;
  spin: number;
  rHot: number; gHot: number; bHot: number;
}

// ---------------------------------------------------------------------------
// Procedural 3D Geometries (all aligned along +X for flight projectiles)
// ---------------------------------------------------------------------------

/** Merge a list of non-indexed BufferGeometries into one static BufferGeometry. */
function mergeGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  const nonIndexed = geos.map((g) => {
    const ni = g.index ? g.toNonIndexed() : g;
    if (!ni.getAttribute('normal')) ni.computeVertexNormals();
    totalVerts += ni.getAttribute('position').count;
    return ni;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const norm = g.getAttribute('normal') as THREE.BufferAttribute;
    positions.set(pos.array as Float32Array, offset);
    normals.set(norm.array as Float32Array, offset);
    offset += pos.count * 3;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return merged;
}

/** Tapered 3D incandescent tracer needle along +X (length 1, centered at 0). */
function createTracerNeedleGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    0.5, 0, 0,          // 0: nose
    -0.5, 0, 0,         // 1: tail
    0.22, 0.5, 0,       // 2: top
    0.22, 0, 0.5,       // 3: right
    0.22, -0.5, 0,      // 4: bottom
    0.22, 0, -0.5,      // 5: left
  ]);
  const indices = [
    0, 2, 3,  0, 3, 4,  0, 4, 5,  0, 5, 2,
    1, 3, 2,  1, 4, 3,  1, 5, 4,  1, 2, 5,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted 3D Rocket: pointed warhead nosecone + cylindrical fuselage + 4 tail fins (+X forward). */
function createRocketGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Fuselage cylinder along X
  const body = new THREE.CylinderGeometry(0.18, 0.16, 0.68, 8);
  body.rotateZ(-Math.PI * 0.5);
  body.translate(-0.04, 0, 0);
  parts.push(body);

  // Pointed ogive nosecone
  const nose = new THREE.ConeGeometry(0.19, 0.36, 8);
  nose.rotateZ(-Math.PI * 0.5);
  nose.translate(0.42, 0, 0);
  parts.push(nose);

  // Tail nozzle
  const nozzle = new THREE.CylinderGeometry(0.13, 0.16, 0.14, 8);
  nozzle.rotateZ(-Math.PI * 0.5);
  nozzle.translate(-0.43, 0, 0);
  parts.push(nozzle);

  // 4 cruciform tail fins
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.BoxGeometry(0.24, 0.34, 0.045);
    fin.translate(-0.34, 0.18, 0);
    fin.rotateX((i * Math.PI) * 0.5 + Math.PI * 0.25);
    parts.push(fin);
  }
  return mergeGeos(parts);
}

/** Sculpted 3D Tank/Artillery AP/HE Shell: heavy ogive warhead + brass driving band (+X forward). */
function createShellGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.CylinderGeometry(0.21, 0.21, 0.56, 10);
  body.rotateZ(-Math.PI * 0.5);
  body.translate(-0.1, 0, 0);
  parts.push(body);

  const nose = new THREE.ConeGeometry(0.21, 0.44, 10);
  nose.rotateZ(-Math.PI * 0.5);
  nose.translate(0.4, 0, 0);
  parts.push(nose);

  const band = new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10);
  band.rotateZ(-Math.PI * 0.5);
  band.translate(-0.28, 0, 0);
  parts.push(band);

  return mergeGeos(parts);
}

/** Sculpted 3D Grenade / Drum Canister: ribbed ovoid body + fuse neck + cap. */
function createGrenadeGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.IcosahedronGeometry(0.36, 1);
  body.scale(1.18, 0.92, 0.92);
  parts.push(body);

  const neck = new THREE.CylinderGeometry(0.14, 0.16, 0.22, 8);
  neck.translate(0, 0.36, 0);
  parts.push(neck);

  const spoon = new THREE.BoxGeometry(0.16, 0.34, 0.07);
  spoon.translate(0.22, 0.22, 0);
  spoon.rotateZ(-0.25);
  parts.push(spoon);

  return mergeGeos(parts);
}

/** Sculpted 3D Aerial Bomb: teardrop fuselage + tail box fins (+X forward). */
function createBombGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.SphereGeometry(0.28, 10, 8);
  body.scale(1.6, 0.95, 0.95);
  body.translate(0.08, 0, 0);
  parts.push(body);

  const tail = new THREE.CylinderGeometry(0.12, 0.22, 0.32, 8);
  tail.rotateZ(-Math.PI * 0.5);
  tail.translate(-0.34, 0, 0);
  parts.push(tail);

  for (let i = 0; i < 4; i++) {
    const fin = new THREE.BoxGeometry(0.26, 0.42, 0.05);
    fin.translate(-0.42, 0.2, 0);
    fin.rotateX((i * Math.PI) * 0.5);
    parts.push(fin);
  }
  return mergeGeos(parts);
}

/** Fiery thruster exhaust cone pointing backward along -X (base at 0, tip at -1). */
function createThrusterConeGeometry(): THREE.BufferGeometry {
  const cone = new THREE.ConeGeometry(0.5, 1.0, 8, 1, true);
  cone.rotateZ(Math.PI * 0.5);
  cone.translate(-0.5, 0, 0);
  return cone;
}

/** 3D multi-spike starburst for muzzle flashes & explosion blinding core flashes. */
function createStarburstGeometry(): THREE.BufferGeometry {
  const verts: number[] = [];
  const indices: number[] = [];
  const addSpike = (ax: number, ay: number, az: number, radius: number) => {
    const base = verts.length / 3;
    let ux = 0, uy = 1, uz = 0;
    if (Math.abs(ay) > 0.9) { ux = 1; uy = 0; uz = 0; }
    let vx = ay * uz - az * uy;
    let vy = az * ux - ax * uz;
    let vz = ax * uy - ay * ux;
    const vl = Math.hypot(vx, vy, vz) || 1;
    vx = (vx / vl) * radius; vy = (vy / vl) * radius; vz = (vz / vl) * radius;
    let wx = ay * vz - az * vy;
    let wy = az * vx - ax * vz;
    let wz = ax * vy - ay * vx;
    const wl = Math.hypot(wx, wy, wz) || 1;
    wx = (wx / wl) * radius; wy = (wy / wl) * radius; wz = (wz / wl) * radius;

    verts.push(
      ax, ay, az,
      -ax, -ay, -az,
      vx, vy, vz,
      wx, wy, wz,
      -vx, -vy, -vz,
      -wx, -wy, -wz,
    );
    indices.push(
      base, base + 2, base + 3,
      base, base + 3, base + 4,
      base, base + 4, base + 5,
      base, base + 5, base + 2,
      base + 1, base + 3, base + 2,
      base + 1, base + 4, base + 3,
      base + 1, base + 5, base + 4,
      base + 1, base + 2, base + 5,
    );
  };
  addSpike(0.65, 0, 0, 0.16);
  addSpike(0, 0.65, 0, 0.16);
  addSpike(0, 0, 0.65, 0.16);
  addSpike(0.42, 0.24, 0.42, 0.1);
  addSpike(-0.42, 0.24, 0.42, 0.1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Hemisphere blast dome sitting on XZ plane (radius 1, y in [0, 1]). */
function createBlastDomeGeometry(): THREE.BufferGeometry {
  return new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI * 0.56);
}

/** 3D ground-hugging shockwave torus ring in XZ plane (outer radius ~1). */
function createShockRingGeometry(): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(0.92, 0.09, 8, 32);
  geo.rotateX(Math.PI * 0.5);
  return geo;
}

/** Ground scorch disc in XZ plane. */
function createScorchDiscGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(1, 18);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

/** Inner glowing crater ring in XZ plane. */
function createScorchRingGeometry(): THREE.BufferGeometry {
  const geo = new THREE.RingGeometry(0.35, 0.82, 20);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

// ---------------------------------------------------------------------------
// Module-level scratch objects (zero per-frame allocations)
// ---------------------------------------------------------------------------

const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _quat2 = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _color = new THREE.Color();
const _tmpColor = new THREE.Color();
const _tmpColor2 = new THREE.Color();

/** Helper: classifies whether a projectile shape is heavy ordnance (rocket/shell/grenade/bomb). */
export function isHeavyOrdnanceShape(shape: ProjectileShape, explosive?: boolean): boolean {
  return (
    !!explosive ||
    shape === 'rocket' ||
    shape === 'shell' ||
    shape === 'grenade' ||
    shape === 'drumGrenade' ||
    shape === 'bomb'
  );
}

// ---------------------------------------------------------------------------
// OrdnanceVfxPool
// ---------------------------------------------------------------------------

export class OrdnanceVfxPool {
  private readonly scene: THREE.Scene;

  // Shared geometries
  private readonly needleGeo: THREE.BufferGeometry;
  private readonly tipGeo: THREE.BufferGeometry;
  private readonly rocketGeo: THREE.BufferGeometry;
  private readonly shellGeo: THREE.BufferGeometry;
  private readonly grenadeGeo: THREE.BufferGeometry;
  private readonly bombGeo: THREE.BufferGeometry;
  private readonly thrusterGeo: THREE.BufferGeometry;
  private readonly starburstGeo: THREE.BufferGeometry;
  private readonly domeGeo: THREE.BufferGeometry;
  private readonly puffGeo: THREE.BufferGeometry;
  private readonly shockRingGeo: THREE.BufferGeometry;
  private readonly scorchDiscGeo: THREE.BufferGeometry;
  private readonly scorchRingGeo: THREE.BufferGeometry;

  // Shared materials
  private readonly solidMat: THREE.MeshLambertMaterial;
  private readonly additiveMat: THREE.MeshBasicMaterial;
  private readonly haloMat: THREE.MeshBasicMaterial;
  private readonly domeMat: THREE.MeshBasicMaterial;
  private readonly fireballMat: THREE.MeshBasicMaterial;
  private readonly smokeMat: THREE.MeshLambertMaterial;
  private readonly scorchMat: THREE.MeshBasicMaterial;

  // Flight InstancedMeshes (rebuilt each frame via beginFrame / push* / update)
  private readonly bulletCoreMesh: THREE.InstancedMesh;
  private readonly bulletHaloMesh: THREE.InstancedMesh;
  private readonly bulletTipMesh: THREE.InstancedMesh;
  private readonly rocketMesh: THREE.InstancedMesh;
  private readonly shellMesh: THREE.InstancedMesh;
  private readonly grenadeMesh: THREE.InstancedMesh;
  private readonly bombMesh: THREE.InstancedMesh;
  private readonly thrusterCoreMesh: THREE.InstancedMesh;
  private readonly thrusterPlumeMesh: THREE.InstancedMesh;

  // Persistent pooled VFX InstancedMeshes
  private readonly flashMesh: THREE.InstancedMesh;
  private readonly domeMesh: THREE.InstancedMesh;
  private readonly fireballMesh: THREE.InstancedMesh;
  private readonly shockRingMesh: THREE.InstancedMesh;
  private readonly smokeMesh: THREE.InstancedMesh;
  private readonly emberMesh: THREE.InstancedMesh;
  private readonly scorchDiscMesh: THREE.InstancedMesh;
  private readonly scorchGlowMesh: THREE.InstancedMesh;

  // Per-frame flight counters
  private bulletUsed = 0;
  private tipUsed = 0;
  private rocketUsed = 0;
  private shellUsed = 0;
  private grenadeUsed = 0;
  private bombUsed = 0;
  private thrusterUsed = 0;

  // Persistent pooled slot arrays
  private readonly flashes: FlashSlot[];
  private readonly domes: DomeSlot[];
  private readonly fireballs: FireballSlot[];
  private readonly shockRings: ShockRingSlot[];
  private readonly smokes: SmokeSlot[];
  private readonly embers: EmberSlot[];
  private readonly scorches: ScorchSlot[];

  private flashCursor = 0;
  private domeCursor = 0;
  private fireballCursor = 0;
  private shockRingCursor = 0;
  private smokeCursor = 0;
  private emberCursor = 0;
  private scorchCursor = 0;

  private lowBudget = false;
  private disposed = false;
  private animT = 0;
  private trailAccum = 0;
  private seed = 0x517cc1b7;

  constructor(scene: THREE.Scene, options?: OrdnanceVfxOptions) {
    this.scene = scene;
    this.lowBudget = !!options?.lowBudget;

    // Build geometries
    this.needleGeo = createTracerNeedleGeometry();
    this.tipGeo = new THREE.OctahedronGeometry(0.5, 0);
    this.rocketGeo = createRocketGeometry();
    this.shellGeo = createShellGeometry();
    this.grenadeGeo = createGrenadeGeometry();
    this.bombGeo = createBombGeometry();
    this.thrusterGeo = createThrusterConeGeometry();
    this.starburstGeo = createStarburstGeometry();
    this.domeGeo = createBlastDomeGeometry();
    this.puffGeo = new THREE.IcosahedronGeometry(0.5, 1);
    this.shockRingGeo = createShockRingGeometry();
    this.scorchDiscGeo = createScorchDiscGeometry();
    this.scorchRingGeo = createScorchRingGeometry();

    // Build materials
    this.solidMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    this.additiveMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    this.haloMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    this.domeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    this.fireballMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    this.smokeMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });

    this.scorchMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    // Build InstancedMeshes
    this.bulletHaloMesh = this.makeMesh(this.needleGeo, this.haloMat, BULLET_CAP, 14);
    this.bulletCoreMesh = this.makeMesh(this.needleGeo, this.additiveMat, BULLET_CAP, 15);
    this.bulletTipMesh = this.makeMesh(this.tipGeo, this.solidMat, BULLET_CAP, 13);

    this.rocketMesh = this.makeMesh(this.rocketGeo, this.solidMat, HEAVY_CAP, 13);
    this.shellMesh = this.makeMesh(this.shellGeo, this.solidMat, HEAVY_CAP, 13);
    this.grenadeMesh = this.makeMesh(this.grenadeGeo, this.solidMat, HEAVY_CAP, 13);
    this.bombMesh = this.makeMesh(this.bombGeo, this.solidMat, HEAVY_CAP, 13);

    this.thrusterPlumeMesh = this.makeMesh(this.thrusterGeo, this.haloMat, THRUSTER_CAP, 14);
    this.thrusterCoreMesh = this.makeMesh(this.thrusterGeo, this.additiveMat, THRUSTER_CAP, 15);

    this.scorchDiscMesh = this.makeMesh(this.scorchDiscGeo, this.scorchMat, SCORCH_CAP, 8);
    this.scorchGlowMesh = this.makeMesh(this.scorchRingGeo, this.additiveMat, SCORCH_CAP, 9);
    this.smokeMesh = this.makeMesh(this.puffGeo, this.smokeMat, SMOKE_CAP, 12);
    this.shockRingMesh = this.makeMesh(this.shockRingGeo, this.additiveMat, SHOCK_RING_CAP, 14);
    this.domeMesh = this.makeMesh(this.domeGeo, this.domeMat, DOME_CAP, 15);
    this.fireballMesh = this.makeMesh(this.puffGeo, this.fireballMat, FIREBALL_CAP, 15);
    this.emberMesh = this.makeMesh(this.needleGeo, this.additiveMat, EMBER_CAP, 16);
    this.flashMesh = this.makeMesh(this.starburstGeo, this.additiveMat, FLASH_CAP, 17);

    // Pre-allocate slot arrays
    this.flashes = Array.from({ length: FLASH_CAP }, () => ({
      active: false, age: 0, life: 0.08,
      x: 0, y: 0, z: 16, angle: 0, directional: false, size: 24, spin: 0,
      r: 1, g: 0.95, b: 0.8,
    }));

    this.domes = Array.from({ length: DOME_CAP }, () => ({
      active: false, age: 0, life: 0.38,
      x: 0, y: 0, z: 2, rStart: 12, rEnd: 110, hScale: 0.72,
      r0: 1, g0: 0.92, b0: 0.65, r1: 1, g1: 0.28, b1: 0.05,
    }));

    this.fireballs = Array.from({ length: FIREBALL_CAP }, () => ({
      active: false, age: 0, life: 0.5,
      x: 0, y: 0, z: 10, vx: 0, vy: 0, vz: 0,
      sizeStart: 14, sizeEnd: 36, rot: 0, vrot: 0,
      r0: 1, g0: 0.95, b0: 0.7, r1: 0.95, g1: 0.22, b1: 0.04,
    }));

    this.shockRings = Array.from({ length: SHOCK_RING_CAP }, () => ({
      active: false, age: 0, life: 0.4,
      x: 0, y: 0, z: 2.5, rStart: 12, rEnd: 140, thickness: 1,
      r: 1, g: 0.88, b: 0.62,
    }));

    this.smokes = Array.from({ length: SMOKE_CAP }, () => ({
      active: false, age: 0, life: 1.2,
      x: 0, y: 0, z: 10, vx: 0, vy: 0, vz: 0,
      sizeStart: 10, sizeEnd: 34, rot: 0, vrot: 0, drag: 2.4,
      r0: 0.45, g0: 0.36, b0: 0.3, r1: 0.18, g1: 0.17, b1: 0.18,
    }));

    this.embers = Array.from({ length: EMBER_CAP }, () => ({
      active: false, age: 0, life: 0.55,
      x: 0, y: 0, z: 8, vx: 0, vy: 0, vz: 0,
      size: 2.8, lenScale: 1, gravity: 640, drag: 1.6,
      r0: 1, g0: 0.96, b0: 0.76, r1: 1, g1: 0.28, b1: 0.05,
    }));

    this.scorches = Array.from({ length: SCORCH_CAP }, () => ({
      active: false, age: 0, life: 4.6, glowLife: 1.1,
      x: 0, y: 0, z: 1.4, radius: 56, spin: 0,
      rHot: 1, gHot: 0.42, bHot: 0.1,
    }));
  }

  private makeMesh(
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    capacity: number,
    renderOrder: number,
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geo, mat, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.renderOrder = renderOrder;
    _color.setRGB(1, 1, 1);
    for (let i = 0; i < capacity; i++) mesh.setColorAt(i, _color);
    if (mesh.instanceColor) mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(mesh);
    return mesh;
  }

  private rand(): number {
    let x = this.seed;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.seed = x >>> 0;
    return this.seed / 0x100000000;
  }

  private randRange(min: number, max: number): number {
    return min + (max - min) * this.rand();
  }

  setLowBudget(lowBudget: boolean): void {
    this.lowBudget = lowBudget;
  }

  clear(): void {
    this.bulletUsed = 0;
    this.tipUsed = 0;
    this.rocketUsed = 0;
    this.shellUsed = 0;
    this.grenadeUsed = 0;
    this.bombUsed = 0;
    this.thrusterUsed = 0;

    for (let i = 0; i < FLASH_CAP; i++) this.flashes[i].active = false;
    for (let i = 0; i < DOME_CAP; i++) this.domes[i].active = false;
    for (let i = 0; i < FIREBALL_CAP; i++) this.fireballs[i].active = false;
    for (let i = 0; i < SHOCK_RING_CAP; i++) this.shockRings[i].active = false;
    for (let i = 0; i < SMOKE_CAP; i++) this.smokes[i].active = false;
    for (let i = 0; i < EMBER_CAP; i++) this.embers[i].active = false;
    for (let i = 0; i < SCORCH_CAP; i++) this.scorches[i].active = false;

    this.bulletCoreMesh.count = 0;
    this.bulletHaloMesh.count = 0;
    this.bulletTipMesh.count = 0;
    this.rocketMesh.count = 0;
    this.shellMesh.count = 0;
    this.grenadeMesh.count = 0;
    this.bombMesh.count = 0;
    this.thrusterCoreMesh.count = 0;
    this.thrusterPlumeMesh.count = 0;
    this.flashMesh.count = 0;
    this.domeMesh.count = 0;
    this.fireballMesh.count = 0;
    this.shockRingMesh.count = 0;
    this.smokeMesh.count = 0;
    this.emberMesh.count = 0;
    this.scorchDiscMesh.count = 0;
    this.scorchGlowMesh.count = 0;
  }

  // -------------------------------------------------------------------------
  // Per-frame flight rendering API (bullets, rockets, shells, grenades, bombs)
  // -------------------------------------------------------------------------

  /** Reset per-frame projectile instance counters. Call once per render frame before push* calls. */
  beginFrame(): void {
    this.bulletUsed = 0;
    this.tipUsed = 0;
    this.rocketUsed = 0;
    this.shellUsed = 0;
    this.grenadeUsed = 0;
    this.bombUsed = 0;
    this.thrusterUsed = 0;
  }

  /**
   * Render a bullet or heavy ordnance projectile in 3D.
   * Returns `false` for special projectiles (e.g. `b.scarab`) so the caller can keep custom rendering.
   */
  pushBullet(b: OrdnanceBulletInput, zoom = 1, emitTrails = true): boolean {
    if (this.disposed || b.scarab) return false;

    const z = b.z ?? 17;
    const vx = b.vx;
    const vy = b.vy;
    const vz = b.vz ?? 0;
    const speed = Math.hypot(vx, vy, vz) || 1;
    const dx = vx / speed;
    const dy = vy / speed;
    const dz = vz / speed;

    // Heavy ordnance: rockets, tank/artillery shells, launched grenades, aerial bombs
    if (isHeavyOrdnanceShape(b.shape, b.explosive)) {
      this.pushHeavyProjectile(b, z, dx, dy, dz, speed, zoom, emitTrails);
      return true;
    }

    // Standard / sniper / shotgun / energy bullets: crisp tapered glowing tracer core + outer halo
    if (this.bulletUsed >= BULLET_CAP) return true;

    const zoomScale = Math.min(1.45, Math.max(0.85, 0.96 / Math.max(0.5, zoom)));
    const critMul = b.crit ? 1.32 : 1.0;
    const heavyCal = b.w >= 3.0 ? 1.2 : b.shotgun ? 0.82 : 1.0;

    // Color palette by weapon / faction / special round
    let coreHex = '#fffde6';
    let haloHex = '#ff9c33';
    let tipHex = '#ffe29e';

    if (b.chill) {
      coreHex = '#f2feff';
      haloHex = '#48dcff';
      tipHex = '#a6f2ff';
    } else if (b.ally) {
      coreHex = '#e8fff3';
      haloHex = '#46e396';
      tipHex = '#9cf5c7';
    } else if (b.from === 1) {
      coreHex = '#ffe8de';
      haloHex = '#ff4430';
      tipHex = '#ff9d82';
    } else if (b.crit) {
      coreHex = '#ffffff';
      haloHex = '#ff6a24';
      tipHex = '#ffd873';
    } else if (b.color) {
      coreHex = '#fff9e8';
      haloHex = b.color;
      tipHex = b.color;
    }

    // Compute dynamic streak length clamped by actual distance traveled from muzzle (ox, oy)
    const traveled =
      b.ox !== undefined && b.oy !== undefined
        ? Math.hypot(b.x - b.ox, b.y - b.oy)
        : 90;
    const baseLen = Math.min(82, Math.max(22, speed * 0.052)) * heavyCal * critMul * zoomScale;
    const coreLen = Math.max(12, Math.min(baseLen, traveled + 10));
    const coreWidth = Math.max(2.1, Math.min(5.4, (b.w * 0.92 + 0.9) * critMul * zoomScale));

    // Align needle along 3D velocity vector (Game x,y,z -> Three x,z,y)
    _dir.set(dx, dz, dy).normalize();
    _quat.setFromUnitVectors(UNIT_X, _dir);

    // Center streak slightly behind the nose so the leading tip sits accurately at (b.x, b.y)
    const backOffset = coreLen * 0.34;
    _pos.set(b.x - dx * backOffset, z - dz * backOffset, b.y - dy * backOffset);

    // 1. Crisp incandescent tracer core
    _scale.set(coreLen, coreWidth, coreWidth);
    _mat.compose(_pos, _quat, _scale);
    this.bulletCoreMesh.setMatrixAt(this.bulletUsed, _mat);
    _tmpColor.set(coreHex);
    this.bulletCoreMesh.setColorAt(this.bulletUsed, _tmpColor);

    // 2. Wider glowing outer halo streak
    const haloLen = Math.max(16, Math.min(coreLen * 1.38, traveled + 14));
    const haloBack = haloLen * 0.38;
    _pos.set(b.x - dx * haloBack, z - dz * haloBack, b.y - dy * haloBack);
    _scale.set(haloLen, coreWidth * 2.15, coreWidth * 2.15);
    _mat.compose(_pos, _quat, _scale);
    this.bulletHaloMesh.setMatrixAt(this.bulletUsed, _mat);
    _tmpColor.set(haloHex);
    this.bulletHaloMesh.setColorAt(this.bulletUsed, _tmpColor);

    this.bulletUsed++;

    // 3. Crisp solid slug head at leading tip (subtle tactile solidity)
    if (this.tipUsed < BULLET_CAP && !b.shotgun) {
      _pos.set(b.x, z, b.y);
      _scale.set(coreWidth * 2.1, coreWidth * 0.85, coreWidth * 0.85);
      _mat.compose(_pos, _quat, _scale);
      this.bulletTipMesh.setMatrixAt(this.tipUsed, _mat);
      _tmpColor.set(tipHex);
      this.bulletTipMesh.setColorAt(this.tipUsed, _tmpColor);
      this.tipUsed++;
    }

    return true;
  }

  private pushHeavyProjectile(
    b: OrdnanceBulletInput,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    speed: number,
    zoom: number,
    emitTrails: boolean,
  ): void {
    const zoomScale = Math.min(1.4, Math.max(0.9, 1.0 / Math.max(0.55, zoom)));
    const shape = b.shape;
    _dir.set(dx, dz, dy).normalize();
    _quat.setFromUnitVectors(UNIT_X, _dir);
    _pos.set(b.x, z, b.y);

    const pulse = 0.85 + 0.3 * Math.sin(this.animT * 58 + b.x * 0.13 + b.y * 0.17);

    if (shape === 'rocket' || (b.explosive && shape !== 'shell' && shape !== 'grenade' && shape !== 'drumGrenade' && shape !== 'bomb')) {
      // Sculpted 3D Rocket warhead
      const len = 34 * zoomScale;
      const rad = 22 * zoomScale;
      if (this.rocketUsed < HEAVY_CAP) {
        _scale.set(len, rad, rad);
        _mat.compose(_pos, _quat, _scale);
        this.rocketMesh.setMatrixAt(this.rocketUsed, _mat);
        _tmpColor.set(b.from === 1 ? '#b8483c' : '#586948');
        this.rocketMesh.setColorAt(this.rocketUsed, _tmpColor);
        this.rocketUsed++;
      }

      // Animated fiery thruster exhaust cone behind nozzle
      const tailDist = len * 0.46;
      const tx = b.x - dx * tailDist;
      const ty = b.y - dy * tailDist;
      const tz = z - dz * tailDist;
      this.pushThruster(tx, ty, tz, _quat, 26 * pulse * zoomScale, 11 * zoomScale, '#fff7c2', '#ff641a');

      // Billowing smoke puff trail + hot exhaust embers
      if (emitTrails) {
        this.emitTrailSmoke(tx - dx * 6, ty - dy * 6, tz - dz * 6, -dx * 45, -dy * 45, 18, 7.5, 24, 0.55, '#dcd6cc', '#5a5652');
        if (!this.lowBudget && this.rand() < 0.65) {
          this.emitTrailEmber(tx, ty, tz, -dx * 160 + this.randRange(-55, 55), -dy * 160 + this.randRange(-55, 55), this.randRange(-25, 45), '#fff0a8', '#ff5a14');
        }
      }
      return;
    }

    if (shape === 'shell') {
      // Heavy 3D Tank / Howitzer / Artillery Shell
      const len = 30 * zoomScale;
      const rad = 18 * zoomScale;
      if (this.shellUsed < HEAVY_CAP) {
        _scale.set(len, rad, rad);
        _mat.compose(_pos, _quat, _scale);
        this.shellMesh.setMatrixAt(this.shellUsed, _mat);
        _tmpColor.set('#d9a441');
        this.shellMesh.setColorAt(this.shellUsed, _tmpColor);
        this.shellUsed++;
      }

      // Incandescent base tracer & supersonic shock streak
      const tailDist = len * 0.44;
      const tx = b.x - dx * tailDist;
      const ty = b.y - dy * tailDist;
      const tz = z - dz * tailDist;
      this.pushThruster(tx, ty, tz, _quat, 34 * pulse * zoomScale, 9.5 * zoomScale, '#ffffff', '#ff9824');

      // Bright long tracer halo behind heavy shell
      if (this.bulletUsed < BULLET_CAP) {
        const streakLen = Math.min(96, Math.max(40, speed * 0.068)) * zoomScale;
        _pos.set(b.x - dx * (streakLen * 0.5 + 8), z - dz * (streakLen * 0.5 + 8), b.y - dy * (streakLen * 0.5 + 8));
        _scale.set(streakLen, 4.2 * zoomScale, 4.2 * zoomScale);
        _mat.compose(_pos, _quat, _scale);
        this.bulletCoreMesh.setMatrixAt(this.bulletUsed, _mat);
        _tmpColor.set('#fff9db');
        this.bulletCoreMesh.setColorAt(this.bulletUsed, _tmpColor);

        _scale.set(streakLen * 1.25, 10.5 * zoomScale, 10.5 * zoomScale);
        _mat.compose(_pos, _quat, _scale);
        this.bulletHaloMesh.setMatrixAt(this.bulletUsed, _mat);
        _tmpColor.set('#ff8624');
        this.bulletHaloMesh.setColorAt(this.bulletUsed, _tmpColor);
        this.bulletUsed++;
      }

      if (emitTrails) {
        this.emitTrailSmoke(tx - dx * 8, ty - dy * 8, tz - dz * 8, -dx * 30, -dy * 30, 12, 5.5, 17, 0.42, '#e8dfd1', '#7d7872');
      }
      return;
    }

    if (shape === 'bomb') {
      const len = 32 * zoomScale;
      const rad = 22 * zoomScale;
      if (this.bombUsed < HEAVY_CAP) {
        _scale.set(len, rad, rad);
        _mat.compose(_pos, _quat, _scale);
        this.bombMesh.setMatrixAt(this.bombUsed, _mat);
        _tmpColor.set('#4c5259');
        this.bombMesh.setColorAt(this.bombUsed, _tmpColor);
        this.bombUsed++;
      }
      if (emitTrails) {
        this.emitTrailSmoke(b.x - dx * 12, b.y - dy * 12, z + 6, 0, 0, 20, 5, 14, 0.35, '#cfd4d9', '#6e7378');
      }
      return;
    }

    // Launched grenade / drumGrenade (e.g. M79 / grenade launcher)
    if (this.grenadeUsed < HEAVY_CAP) {
      const sz = (shape === 'drumGrenade' ? 20 : 17) * zoomScale;
      _quat2.setFromAxisAngle(UNIT_X, this.animT * 14);
      _quat.multiply(_quat2);
      _scale.set(sz, sz, sz);
      _mat.compose(_pos, _quat, _scale);
      this.grenadeMesh.setMatrixAt(this.grenadeUsed, _mat);
      _tmpColor.set(shape === 'drumGrenade' ? '#c98e38' : '#5c6b43');
      this.grenadeMesh.setColorAt(this.grenadeUsed, _tmpColor);
      this.grenadeUsed++;
    }
    this.pushThruster(b.x - dx * 8, b.y - dy * 8, z - dz * 8, _quat, 14 * pulse * zoomScale, 5.5 * zoomScale, '#fff3b8', '#ff8826');
    if (emitTrails) {
      this.emitTrailSmoke(b.x - dx * 9, b.y - dy * 9, z, -dx * 20, -dy * 20, 14, 4.5, 13, 0.38, '#d9d4c8', '#7d7a74');
    }
  }

  /** Render a thrown grenade/Molotov/smoke/flash in 3D with tumbling body + live fuse trail. */
  pushGrenade(n: OrdnanceGrenadeInput, emitTrails = true): void {
    if (this.disposed) return;

    const z = n.z + 6;
    if (this.grenadeUsed < HEAVY_CAP) {
      _pos.set(n.x, z, n.y);
      _quat.setFromAxisAngle(UNIT_Y, n.spin);
      _quat2.setFromAxisAngle(UNIT_X, n.spin * 0.72);
      _quat.multiply(_quat2);
      const sz = n.egg ? 18 : 16;
      _scale.set(sz, sz, sz);
      _mat.compose(_pos, _quat, _scale);
      this.grenadeMesh.setMatrixAt(this.grenadeUsed, _mat);

      let col = '#556640';
      if (n.egg) col = '#fff2c9';
      else if (n.kind === 'fire') col = '#8c6936';
      else if (n.kind === 'smoke') col = '#6f8191';
      else if (n.kind === 'flash') col = '#c7d2db';
      _tmpColor.set(col);
      this.grenadeMesh.setColorAt(this.grenadeUsed, _tmpColor);
      this.grenadeUsed++;
    }

    // Live fuse glow / Molotov wick flame
    const pulse = 0.8 + 0.35 * Math.sin(this.animT * 42 + n.spin);
    if (n.kind === 'fire') {
      _dir.set(0, 1, 0);
      _quat.setFromUnitVectors(UNIT_X, _dir);
      this.pushThruster(n.x, n.y, z + 7, _quat, 14 * pulse, 6.5, '#fff5b8', '#ff6e1a');
    }

    // Arc smoke & fuse sparks while airborne
    if (emitTrails && (Math.hypot(n.vx, n.vy, n.vz) > 45 || n.kind === 'fire')) {
      const smokeCol = n.kind === 'fire' ? '#ff9944' : '#d6d2c7';
      this.emitTrailSmoke(n.x, n.y, z + 3, 0, 0, 14, 3.6, 10.5, 0.32, smokeCol, '#696662');
      if (!this.lowBudget && this.rand() < 0.45) {
        this.emitTrailEmber(
          n.x, n.y, z + 5,
          this.randRange(-40, 40), this.randRange(-40, 40), this.randRange(25, 75),
          '#fff6c2', n.kind === 'fire' ? '#ff5514' : '#ff982e',
        );
      }
    }
  }

  /** Render an aerial vehicle bomb in 3D with fins + falling smoke streak. */
  pushBomb(bomb: OrdnanceBombInput, zoom = 1, emitTrails = true): void {
    if (this.disposed) return;
    const zoomScale = Math.min(1.4, Math.max(0.9, 1.0 / Math.max(0.55, zoom)));

    if (this.bombUsed < HEAVY_CAP) {
      _pos.set(bomb.x, Math.max(6, bomb.z), bomb.y);
      _dir.set(bomb.vx * 0.4, -260, bomb.vy * 0.4).normalize();
      _quat.setFromUnitVectors(UNIT_X, _dir);
      const len = 34 * zoomScale;
      const rad = 22 * zoomScale;
      _scale.set(len, rad, rad);
      _mat.compose(_pos, _quat, _scale);
      this.bombMesh.setMatrixAt(this.bombUsed, _mat);
      _tmpColor.set('#474f57');
      this.bombMesh.setColorAt(this.bombUsed, _tmpColor);
      this.bombUsed++;
    }

    if (emitTrails) {
      this.emitTrailSmoke(bomb.x, bomb.y, Math.max(8, bomb.z + 10), 0, 0, 22, 5.5, 16, 0.36, '#d4d9de', '#686e75');
    }
  }

  /** Convenience helper: render all visible bullets, grenades, and bombs in one call. */
  syncFrame(
    bullets: readonly OrdnanceBulletInput[],
    grenades: readonly OrdnanceGrenadeInput[],
    bombs: readonly OrdnanceBombInput[],
    zoom: number,
    visible: (x: number, y: number, margin?: number) => boolean,
    dt: number,
  ): void {
    if (this.disposed) return;
    const step = Math.min(0.05, Math.max(0, dt));
    this.trailAccum += step;
    const trailInterval = this.lowBudget ? 0.045 : 0.022;
    const emitTrails = this.trailAccum >= trailInterval;
    if (emitTrails) this.trailAccum = 0;

    this.beginFrame();
    for (let i = 0; i < bullets.length; i++) {
      const b = bullets[i];
      if (!visible(b.x, b.y - (b.z ?? 17), 100)) continue;
      this.pushBullet(b, zoom, emitTrails);
    }
    for (let i = 0; i < grenades.length; i++) {
      const n = grenades[i];
      if (!visible(n.x, n.y - n.z, 80)) continue;
      this.pushGrenade(n, emitTrails);
    }
    for (let i = 0; i < bombs.length; i++) {
      const bomb = bombs[i];
      if (!visible(bomb.x, bomb.y - bomb.z, 120)) continue;
      this.pushBomb(bomb, zoom, emitTrails);
    }
  }

  private pushThruster(
    x: number,
    y: number,
    z: number,
    quat: THREE.Quaternion,
    length: number,
    radius: number,
    coreHex: string,
    plumeHex: string,
  ): void {
    if (this.thrusterUsed >= THRUSTER_CAP) return;
    _pos.set(x, z, y);

    // Outer fiery plume
    _scale.set(length, radius * 1.45, radius * 1.45);
    _mat.compose(_pos, quat, _scale);
    this.thrusterPlumeMesh.setMatrixAt(this.thrusterUsed, _mat);
    _tmpColor.set(plumeHex);
    this.thrusterPlumeMesh.setColorAt(this.thrusterUsed, _tmpColor);

    // Bright white-yellow inner jet
    _scale.set(length * 0.65, radius * 0.72, radius * 0.72);
    _mat.compose(_pos, quat, _scale);
    this.thrusterCoreMesh.setMatrixAt(this.thrusterUsed, _mat);
    _tmpColor.set(coreHex);
    this.thrusterCoreMesh.setColorAt(this.thrusterUsed, _tmpColor);

    this.thrusterUsed++;
  }

  private emitTrailSmoke(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    sizeStart: number, sizeEnd: number, life: number,
    c0: string, c1: string,
  ): void {
    const slot = this.smokes[this.smokeCursor];
    this.smokeCursor = (this.smokeCursor + 1) % SMOKE_CAP;
    slot.active = true;
    slot.age = 0;
    slot.life = life * this.randRange(0.85, 1.2);
    slot.x = x + this.randRange(-2.5, 2.5);
    slot.y = y + this.randRange(-2.5, 2.5);
    slot.z = Math.max(2, z + this.randRange(-2, 2));
    slot.vx = vx + this.randRange(-18, 18);
    slot.vy = vy + this.randRange(-18, 18);
    slot.vz = vz + this.randRange(4, 18);
    slot.sizeStart = sizeStart;
    slot.sizeEnd = sizeEnd;
    slot.rot = this.rand() * TAU;
    slot.vrot = this.randRange(-3.5, 3.5);
    slot.drag = 2.6;
    _tmpColor.set(c0);
    slot.r0 = _tmpColor.r; slot.g0 = _tmpColor.g; slot.b0 = _tmpColor.b;
    _tmpColor.set(c1);
    slot.r1 = _tmpColor.r; slot.g1 = _tmpColor.g; slot.b1 = _tmpColor.b;
  }

  private emitTrailEmber(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    c0: string, c1: string,
  ): void {
    const slot = this.embers[this.emberCursor];
    this.emberCursor = (this.emberCursor + 1) % EMBER_CAP;
    slot.active = true;
    slot.age = 0;
    slot.life = this.randRange(0.14, 0.28);
    slot.x = x;
    slot.y = y;
    slot.z = Math.max(2, z);
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.size = this.randRange(1.8, 3.0);
    slot.lenScale = 0.85;
    slot.gravity = 380;
    slot.drag = 2.4;
    _tmpColor.set(c0);
    slot.r0 = _tmpColor.r; slot.g0 = _tmpColor.g; slot.b0 = _tmpColor.b;
    _tmpColor.set(c1);
    slot.r1 = _tmpColor.r; slot.g1 = _tmpColor.g; slot.b1 = _tmpColor.b;
  }

  // -------------------------------------------------------------------------
  // Event Spawners: Muzzle Flash & Multi-Stage Heavy Explosions
  // -------------------------------------------------------------------------

  /** Spawn a crisp 3D muzzle flash + subtle smoke pop at a gun/cannon muzzle. */
  spawnMuzzleFlash(ev: MuzzleFlashEvent): void {
    if (this.disposed) return;
    const scale = Math.max(0.45, Math.min(2.6, ev.scale ?? (ev.heavy ? 1.7 : 1.0)));
    const z = ev.z ?? 18;
    const dx = Math.cos(ev.angle);
    const dy = Math.sin(ev.angle);

    // 1. Directional starburst flash
    const flash = this.flashes[this.flashCursor];
    this.flashCursor = (this.flashCursor + 1) % FLASH_CAP;
    flash.active = true;
    flash.age = 0;
    flash.life = ev.heavy ? 0.11 : 0.055;
    flash.x = ev.x + dx * (ev.heavy ? 8 : 4);
    flash.y = ev.y + dy * (ev.heavy ? 8 : 4);
    flash.z = z;
    flash.angle = ev.angle;
    flash.directional = true;
    flash.size = (ev.heavy ? 32 : 16) * scale;
    flash.spin = this.rand() * TAU;
    _tmpColor.set(ev.color ?? '#fff0b8');
    flash.r = _tmpColor.r; flash.g = _tmpColor.g; flash.b = _tmpColor.b;

    // 2. Subtle muzzle smoke puff (and concussion ring for heavy cannons/rockets)
    const puffCount = ev.heavy ? (this.lowBudget ? 2 : 4) : 1;
    for (let i = 0; i < puffCount; i++) {
      const spread = ev.angle + this.randRange(-0.45, 0.45);
      const spd = this.randRange(40, ev.heavy ? 140 : 75) * scale;
      this.emitTrailSmoke(
        ev.x + dx * 6, ev.y + dy * 6, z,
        Math.cos(spread) * spd, Math.sin(spread) * spd, this.randRange(10, 32),
        (ev.heavy ? 7 : 3.8) * scale,
        (ev.heavy ? 24 : 11) * scale,
        ev.heavy ? 0.48 : 0.24,
        '#e6dfd3', '#75706a',
      );
    }

    if (ev.heavy) {
      const ring = this.shockRings[this.shockRingCursor];
      this.shockRingCursor = (this.shockRingCursor + 1) % SHOCK_RING_CAP;
      ring.active = true;
      ring.age = 0;
      ring.life = 0.22;
      ring.x = ev.x + dx * 12;
      ring.y = ev.y + dy * 12;
      ring.z = Math.max(3, z * 0.35);
      ring.rStart = 6 * scale;
      ring.rEnd = 34 * scale;
      ring.thickness = 0.7;
      ring.r = 1; ring.g = 0.86; ring.b = 0.56;
    }
  }

  /**
   * Spawn a dramatic multi-stage 3D ordnance explosion:
   * 1. Blinding white-orange core flash
   * 2. Expanding fiery blast dome
   * 3. Turbulent rising fireball cluster
   * 4. Crisp 3D ground-hugging shockwave ring + fast outer pressure ring
   * 5. Rising billowing dark/warm volumetric smoke plume
   * 6. Outward flying glowing embers & shrapnel streaks with bounces
   * 7. Temporary ground scorch decal & cooling crater ember ring
   */
  spawnExplosion(ev: OrdnanceExplosionEvent): void {
    if (this.disposed) return;
    const radius = Math.max(45, Math.min(260, ev.radius ?? 120));
    const intensity = Math.max(0.5, Math.min(2.0, ev.intensity ?? 1));
    const scale = (radius / 115) * intensity;
    const z0 = ev.z ?? 6;
    const budget = this.lowBudget ? 0.52 : 1.0;

    // Color accents (custom tint supported for ice/chemical/plasma ordnance)
    const accentHex = ev.color ?? (ev.kind === 'barrel' ? '#ff6414' : '#ff7b1c');
    _tmpColor.set(accentHex);
    const ar = _tmpColor.r, ag = _tmpColor.g, ab = _tmpColor.b;

    // --- Stage 1: Blinding white-orange core flash ---
    {
      const f = this.flashes[this.flashCursor];
      this.flashCursor = (this.flashCursor + 1) % FLASH_CAP;
      f.active = true;
      f.age = 0;
      f.life = 0.14;
      f.x = ev.x;
      f.y = ev.y;
      f.z = z0 + 16 * scale;
      f.angle = 0;
      f.directional = false;
      f.size = radius * 0.95 * intensity;
      f.spin = this.rand() * TAU;
      f.r = 1.0;
      f.g = 0.96;
      f.b = 0.82;
    }

    // --- Stage 2: Expanding fiery blast dome ---
    {
      const d = this.domes[this.domeCursor];
      this.domeCursor = (this.domeCursor + 1) % DOME_CAP;
      d.active = true;
      d.age = 0;
      d.life = 0.36 + 0.08 * Math.min(1.4, scale);
      d.x = ev.x;
      d.y = ev.y;
      d.z = 2.0;
      d.rStart = radius * 0.14;
      d.rEnd = radius * 0.88;
      d.hScale = ev.kind === 'bomb' || ev.kind === 'artillery' ? 0.88 : 0.72;
      d.r0 = 1.0; d.g0 = 0.95; d.b0 = 0.72;
      d.r1 = ar; d.g1 = ag * 0.55; d.b1 = ab * 0.25;
    }

    // --- Stage 3: Crisp 3D ground-hugging shockwave ring (+ fast secondary Mach ring) ---
    {
      const r1 = this.shockRings[this.shockRingCursor];
      this.shockRingCursor = (this.shockRingCursor + 1) % SHOCK_RING_CAP;
      r1.active = true;
      r1.age = 0;
      r1.life = 0.42;
      r1.x = ev.x;
      r1.y = ev.y;
      r1.z = 3.0;
      r1.rStart = radius * 0.12;
      r1.rEnd = radius * 1.18;
      r1.thickness = 1.25 * Math.min(1.4, scale);
      r1.r = 1.0; r1.g = 0.88; r1.b = 0.6;

      if (!this.lowBudget) {
        const r2 = this.shockRings[this.shockRingCursor];
        this.shockRingCursor = (this.shockRingCursor + 1) % SHOCK_RING_CAP;
        r2.active = true;
        r2.age = 0;
        r2.life = 0.28;
        r2.x = ev.x;
        r2.y = ev.y;
        r2.z = 6.0;
        r2.rStart = radius * 0.18;
        r2.rEnd = radius * 1.42;
        r2.thickness = 0.6;
        r2.r = 1.0; r2.g = 0.95; r2.b = 0.82;
      }
    }

    // --- Stage 4: Turbulent expanding fireball lobes ---
    const fireballCount = Math.max(5, Math.round((9 + 4 * Math.min(1.5, scale)) * budget));
    for (let i = 0; i < fireballCount; i++) {
      const fb = this.fireballs[this.fireballCursor];
      this.fireballCursor = (this.fireballCursor + 1) % FIREBALL_CAP;
      const a = (i / fireballCount) * TAU + this.randRange(-0.28, 0.28);
      const spd = this.randRange(45, 195) * scale;
      fb.active = true;
      fb.age = 0;
      fb.life = this.randRange(0.32, 0.62);
      fb.x = ev.x + Math.cos(a) * radius * this.randRange(0.04, 0.22);
      fb.y = ev.y + Math.sin(a) * radius * this.randRange(0.04, 0.22);
      fb.z = z0 + this.randRange(4, 20) * scale;
      fb.vx = Math.cos(a) * spd;
      fb.vy = Math.sin(a) * spd;
      fb.vz = this.randRange(55, 165) * scale;
      fb.sizeStart = this.randRange(16, 30) * scale;
      fb.sizeEnd = this.randRange(38, 66) * scale;
      fb.rot = this.rand() * TAU;
      fb.vrot = this.randRange(-3.5, 3.5);
      fb.r0 = 1.0; fb.g0 = 0.94; fb.b0 = 0.66;
      fb.r1 = ar; fb.g1 = ag * 0.38; fb.b1 = ab * 0.14;
    }

    // --- Stage 5: Rising volumetric-style warm & dark smoke cloud puffs ---
    const smokeCount = Math.max(8, Math.round((16 + 6 * Math.min(1.5, scale)) * budget));
    for (let i = 0; i < smokeCount; i++) {
      const sm = this.smokes[this.smokeCursor];
      this.smokeCursor = (this.smokeCursor + 1) % SMOKE_CAP;
      const a = (i / smokeCount) * TAU + this.randRange(-0.35, 0.35);
      const isCrown = i < smokeCount * 0.4;
      const spd = (isCrown ? this.randRange(20, 90) : this.randRange(65, 175)) * scale;
      sm.active = true;
      sm.age = 0;
      sm.life = this.randRange(0.95, 1.85);
      sm.x = ev.x + Math.cos(a) * radius * this.randRange(0.05, 0.32);
      sm.y = ev.y + Math.sin(a) * radius * this.randRange(0.05, 0.32);
      sm.z = z0 + (isCrown ? this.randRange(14, 34) : this.randRange(4, 16)) * scale;
      sm.vx = Math.cos(a) * spd;
      sm.vy = Math.sin(a) * spd;
      sm.vz = (isCrown ? this.randRange(75, 145) : this.randRange(30, 75)) * scale;
      sm.sizeStart = this.randRange(14, 26) * scale;
      sm.sizeEnd = this.randRange(42, 74) * scale;
      sm.rot = this.rand() * TAU;
      sm.vrot = this.randRange(-2.2, 2.2);
      sm.drag = 2.1;

      // Warm underlit smoke transitioning into dense dark charcoal plume
      if (i % 3 === 0) {
        sm.r0 = 0.72; sm.g0 = 0.44; sm.b0 = 0.24;
        sm.r1 = 0.24; sm.g1 = 0.22; sm.b1 = 0.22;
      } else {
        sm.r0 = 0.42; sm.g0 = 0.38; sm.b0 = 0.35;
        sm.r1 = 0.18; sm.g1 = 0.17; sm.b1 = 0.19;
      }
    }

    // --- Stage 6: Outward flying glowing embers & shrapnel streaks ---
    const emberCount = Math.max(12, Math.round((24 + 12 * Math.min(1.5, scale)) * budget));
    for (let i = 0; i < emberCount; i++) {
      const em = this.embers[this.emberCursor];
      this.emberCursor = (this.emberCursor + 1) % EMBER_CAP;
      const a = this.rand() * TAU;
      const horiz = this.randRange(180, 560) * scale;
      em.active = true;
      em.age = 0;
      em.life = this.randRange(0.35, 0.92);
      em.x = ev.x + Math.cos(a) * this.randRange(2, 12);
      em.y = ev.y + Math.sin(a) * this.randRange(2, 12);
      em.z = z0 + this.randRange(4, 18);
      em.vx = Math.cos(a) * horiz;
      em.vy = Math.sin(a) * horiz;
      em.vz = this.randRange(170, 440) * Math.min(1.4, scale);
      em.size = this.randRange(2.4, 4.4) * Math.min(1.4, scale);
      em.lenScale = this.randRange(1.0, 1.65);
      em.gravity = this.randRange(640, 920);
      em.drag = this.randRange(1.4, 2.8);
      em.r0 = 1.0; em.g0 = 0.97; em.b0 = 0.78;
      em.r1 = ar; em.g1 = ag * 0.48; em.b1 = ab * 0.12;
    }

    // --- Stage 7: Temporary ground scorch decal & cooling crater ember ring ---
    {
      const sc = this.scorches[this.scorchCursor];
      this.scorchCursor = (this.scorchCursor + 1) % SCORCH_CAP;
      sc.active = true;
      sc.age = 0;
      sc.life = 4.6;
      sc.glowLife = 1.15;
      sc.x = ev.x;
      sc.y = ev.y;
      sc.z = 1.4;
      sc.radius = radius * 0.64;
      sc.spin = this.rand() * TAU;
      sc.rHot = ar; sc.gHot = ag * 0.65; sc.bHot = ab * 0.2;
    }
  }

  // -------------------------------------------------------------------------
  // Per-frame Simulation & GPU Upload
  // -------------------------------------------------------------------------

  update(dt: number): void {
    if (this.disposed) return;
    const step = Math.min(0.05, Math.max(0, dt));
    this.animT += step;

    // Upload per-frame flight meshes
    this.uploadCount(this.bulletCoreMesh, this.bulletUsed);
    this.uploadCount(this.bulletHaloMesh, this.bulletUsed);
    this.uploadCount(this.bulletTipMesh, this.tipUsed);
    this.uploadCount(this.rocketMesh, this.rocketUsed);
    this.uploadCount(this.shellMesh, this.shellUsed);
    this.uploadCount(this.grenadeMesh, this.grenadeUsed);
    this.uploadCount(this.bombMesh, this.bombUsed);
    this.uploadCount(this.thrusterCoreMesh, this.thrusterUsed);
    this.uploadCount(this.thrusterPlumeMesh, this.thrusterUsed);

    // --- 1. Flashes (muzzle + explosion blinding core) ---
    let flashUsed = 0;
    for (let i = 0; i < FLASH_CAP; i++) {
      const s = this.flashes[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const u = s.age / s.life;
      const pulse = u < 0.22 ? 0.55 + (u / 0.22) * 0.75 : 1.3 * (1 - (u - 0.22) / 0.78);
      const fade = 1 - u * u;
      const sz = Math.max(1, s.size * pulse);

      _pos.set(s.x, s.z, s.y);
      if (s.directional) {
        _dir.set(Math.cos(s.angle), 0, Math.sin(s.angle));
        _quat.setFromUnitVectors(UNIT_X, _dir);
        _quat2.setFromAxisAngle(UNIT_X, s.spin + u * 2);
        _quat.multiply(_quat2);
        _scale.set(sz * 1.45, sz * 0.75, sz * 0.75);
      } else {
        _quat.setFromAxisAngle(UNIT_Y, s.spin + u * 1.6);
        _scale.set(sz * 1.2, sz * 1.0, sz * 1.2);
      }
      _mat.compose(_pos, _quat, _scale);
      this.flashMesh.setMatrixAt(flashUsed, _mat);
      _color.setRGB(s.r * fade, s.g * fade, s.b * fade);
      this.flashMesh.setColorAt(flashUsed, _color);
      flashUsed++;
    }
    this.uploadCount(this.flashMesh, flashUsed);

    // --- 2. Expanding fiery blast domes ---
    let domeUsed = 0;
    for (let i = 0; i < DOME_CAP; i++) {
      const s = this.domes[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u) * (1 - u);
      const r = s.rStart + (s.rEnd - s.rStart) * ease;
      const fade = (1 - u) * (1 - u);

      _pos.set(s.x, s.z, s.y);
      _quat.identity();
      _scale.set(r, r * s.hScale * (1 - u * 0.2), r);
      _mat.compose(_pos, _quat, _scale);
      this.domeMesh.setMatrixAt(domeUsed, _mat);

      const cr = (s.r0 + (s.r1 - s.r0) * u) * fade;
      const cg = (s.g0 + (s.g1 - s.g0) * u) * fade;
      const cb = (s.b0 + (s.b1 - s.b0) * u) * fade;
      _color.setRGB(cr, cg, cb);
      this.domeMesh.setColorAt(domeUsed, _color);
      domeUsed++;
    }
    this.uploadCount(this.domeMesh, domeUsed);

    // --- 3. Turbulent rising fireballs ---
    let fbUsed = 0;
    for (let i = 0; i < FIREBALL_CAP; i++) {
      const s = this.fireballs[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const drag = Math.exp(-step * 3.8);
      s.vx *= drag;
      s.vy *= drag;
      s.vz *= Math.exp(-step * 2.2);
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z = Math.max(4, s.z + s.vz * step);
      s.rot += s.vrot * step;

      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u);
      const fade = (1 - u) * (1 - u * 0.4);
      const sz = (s.sizeStart + (s.sizeEnd - s.sizeStart) * ease) * (1 - u * 0.25);

      _pos.set(s.x, s.z, s.y);
      _quat.setFromAxisAngle(UNIT_Y, s.rot);
      _scale.set(sz, sz * 0.88, sz);
      _mat.compose(_pos, _quat, _scale);
      this.fireballMesh.setMatrixAt(fbUsed, _mat);

      const cr = (s.r0 + (s.r1 - s.r0) * u) * fade;
      const cg = (s.g0 + (s.g1 - s.g0) * u) * fade;
      const cb = (s.b0 + (s.b1 - s.b0) * u) * fade;
      _color.setRGB(cr, cg, cb);
      this.fireballMesh.setColorAt(fbUsed, _color);
      fbUsed++;
    }
    this.uploadCount(this.fireballMesh, fbUsed);

    // --- 4. Ground-hugging 3D shockwave rings ---
    let ringUsed = 0;
    for (let i = 0; i < SHOCK_RING_CAP; i++) {
      const s = this.shockRings[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u) * (1 - u);
      const r = s.rStart + (s.rEnd - s.rStart) * ease;
      const fade = (1 - u) * (1 - u);

      _pos.set(s.x, s.z, s.y);
      _quat.identity();
      _scale.set(r, Math.max(1.5, s.thickness * 8 * (1 - u * 0.5)), r);
      _mat.compose(_pos, _quat, _scale);
      this.shockRingMesh.setMatrixAt(ringUsed, _mat);

      _color.setRGB(s.r * fade, s.g * fade, s.b * fade);
      this.shockRingMesh.setColorAt(ringUsed, _color);
      ringUsed++;
    }
    this.uploadCount(this.shockRingMesh, ringUsed);

    // --- 5. Volumetric smoke clouds (ordnance trails + explosion plumes) ---
    let smokeUsed = 0;
    for (let i = 0; i < SMOKE_CAP; i++) {
      const s = this.smokes[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const drag = Math.exp(-step * s.drag);
      s.vx *= drag;
      s.vy *= drag;
      s.vz *= Math.exp(-step * 1.4);
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z = Math.max(3, s.z + s.vz * step);
      s.rot += s.vrot * step;

      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u);
      const shrink = u > 0.68 ? Math.max(0.04, 1 - (u - 0.68) / 0.32) : 1;
      const sz = (s.sizeStart + (s.sizeEnd - s.sizeStart) * ease) * shrink;

      _pos.set(s.x, s.z, s.y);
      _quat.setFromAxisAngle(UNIT_Y, s.rot);
      _scale.set(sz, sz * 0.78, sz);
      _mat.compose(_pos, _quat, _scale);
      this.smokeMesh.setMatrixAt(smokeUsed, _mat);

      const cr = s.r0 + (s.r1 - s.r0) * u;
      const cg = s.g0 + (s.g1 - s.g0) * u;
      const cb = s.b0 + (s.b1 - s.b0) * u;
      _color.setRGB(cr, cg, cb);
      this.smokeMesh.setColorAt(smokeUsed, _color);
      smokeUsed++;
    }
    this.uploadCount(this.smokeMesh, smokeUsed);

    // --- 6. Flying glowing embers & shrapnel streaks ---
    let emberUsed = 0;
    for (let i = 0; i < EMBER_CAP; i++) {
      const s = this.embers[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }
      const drag = Math.exp(-step * s.drag);
      s.vx *= drag;
      s.vy *= drag;
      s.vz -= s.gravity * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z += s.vz * step;
      if (s.z <= 1.8) {
        s.z = 1.8;
        if (s.vz < -30) {
          s.vz = -s.vz * 0.45;
          s.vx *= 0.72;
          s.vy *= 0.72;
        } else {
          s.vz = 0;
        }
      }

      const u = s.age / s.life;
      const fade = 1 - u * u;
      const speed = Math.hypot(s.vx, s.vy, s.vz);
      const streakLen = Math.max(8, Math.min(54, speed * 0.072 * s.lenScale)) * (0.38 + 0.62 * (1 - u));
      const thick = s.size * (0.35 + 0.65 * (1 - u));

      _pos.set(s.x, s.z, s.y);
      if (speed > 1e-3) {
        _dir.set(s.vx / speed, s.vz / speed, s.vy / speed);
        _quat.setFromUnitVectors(UNIT_X, _dir);
      } else {
        _quat.identity();
      }
      _scale.set(streakLen, thick, thick);
      _mat.compose(_pos, _quat, _scale);
      this.emberMesh.setMatrixAt(emberUsed, _mat);

      const cr = (s.r0 + (s.r1 - s.r0) * u) * fade;
      const cg = (s.g0 + (s.g1 - s.g0) * u) * fade;
      const cb = (s.b0 + (s.b1 - s.b0) * u) * fade;
      _color.setRGB(cr, cg, cb);
      this.emberMesh.setColorAt(emberUsed, _color);
      emberUsed++;
    }
    this.uploadCount(this.emberMesh, emberUsed);

    // --- 7. Ground scorch decals & cooling crater glow rings ---
    let scorchDiscUsed = 0;
    let scorchGlowUsed = 0;
    for (let i = 0; i < SCORCH_CAP; i++) {
      const s = this.scorches[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) { s.active = false; continue; }

      const u = s.age / s.life;
      const shrink = u > 0.75 ? Math.max(0.05, 1 - (u - 0.75) / 0.25) : 1;
      const rad = s.radius * shrink;

      _pos.set(s.x, s.z, s.y);
      _quat.setFromAxisAngle(UNIT_Y, s.spin);
      _scale.set(rad, 1, rad);
      _mat.compose(_pos, _quat, _scale);
      this.scorchDiscMesh.setMatrixAt(scorchDiscUsed, _mat);
      const dark = 0.12 + 0.08 * u;
      _color.setRGB(dark, dark * 0.9, dark * 0.85);
      this.scorchDiscMesh.setColorAt(scorchDiscUsed, _color);
      scorchDiscUsed++;

      if (s.age < s.glowLife) {
        const gu = s.age / s.glowLife;
        const gFade = (1 - gu) * (1 - gu);
        _pos.set(s.x, s.z + 0.4, s.y);
        _scale.set(s.radius * 0.92, 1, s.radius * 0.92);
        _mat.compose(_pos, _quat, _scale);
        this.scorchGlowMesh.setMatrixAt(scorchGlowUsed, _mat);
        _color.setRGB(s.rHot * gFade, s.gHot * gFade, s.bHot * gFade);
        this.scorchGlowMesh.setColorAt(scorchGlowUsed, _color);
        scorchGlowUsed++;
      }
    }
    this.uploadCount(this.scorchDiscMesh, scorchDiscUsed);
    this.uploadCount(this.scorchGlowMesh, scorchGlowUsed);
  }

  private uploadCount(mesh: THREE.InstancedMesh, count: number): void {
    mesh.count = count;
    if (count > 0) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    const meshes = [
      this.bulletCoreMesh,
      this.bulletHaloMesh,
      this.bulletTipMesh,
      this.rocketMesh,
      this.shellMesh,
      this.grenadeMesh,
      this.bombMesh,
      this.thrusterCoreMesh,
      this.thrusterPlumeMesh,
      this.flashMesh,
      this.domeMesh,
      this.fireballMesh,
      this.shockRingMesh,
      this.smokeMesh,
      this.emberMesh,
      this.scorchDiscMesh,
      this.scorchGlowMesh,
    ];
    for (const m of meshes) {
      this.scene.remove(m);
      m.dispose();
    }

    const geos = [
      this.needleGeo,
      this.tipGeo,
      this.rocketGeo,
      this.shellGeo,
      this.grenadeGeo,
      this.bombGeo,
      this.thrusterGeo,
      this.starburstGeo,
      this.domeGeo,
      this.puffGeo,
      this.shockRingGeo,
      this.scorchDiscGeo,
      this.scorchRingGeo,
    ];
    for (const g of geos) g.dispose();

    this.solidMat.dispose();
    this.additiveMat.dispose();
    this.haloMat.dispose();
    this.domeMat.dispose();
    this.fireballMat.dispose();
    this.smokeMat.dispose();
    this.scorchMat.dispose();
  }
}

// ---------------------------------------------------------------------------
// Module-level active pool bridge so simulation (`game.ts`) can spawn ordnance
// explosions & muzzle flashes without importing Three.js.
// ---------------------------------------------------------------------------

let activePool: OrdnanceVfxPool | null = null;
const pendingExplosions: OrdnanceExplosionEvent[] = [];
const pendingMuzzles: MuzzleFlashEvent[] = [];

/** Create and register a pooled 3D bullet & heavy ordnance VFX system on the given scene. */
export function createOrdnanceVfxPool(
  scene: THREE.Scene,
  options?: OrdnanceVfxOptions,
): OrdnanceVfxPool {
  const pool = new OrdnanceVfxPool(scene, options);
  activePool = pool;
  if (pendingExplosions.length > 0) {
    for (let i = 0; i < pendingExplosions.length; i++) pool.spawnExplosion(pendingExplosions[i]);
    pendingExplosions.length = 0;
  }
  if (pendingMuzzles.length > 0) {
    for (let i = 0; i < pendingMuzzles.length; i++) pool.spawnMuzzleFlash(pendingMuzzles[i]);
    pendingMuzzles.length = 0;
  }
  return pool;
}

/** Spawn a dramatic multi-stage 3D ordnance explosion. Safe no-op if unmounted. */
export function spawnOrdnanceExplosion(
  event: OrdnanceExplosionEvent,
  pool?: OrdnanceVfxPool | null,
): void {
  const target = pool ?? activePool;
  if (target) {
    target.spawnExplosion(event);
    return;
  }
  if (pendingExplosions.length >= PENDING_EXPLOSION_CAP) pendingExplosions.shift();
  pendingExplosions.push(event);
}

/** Spawn a 3D muzzle flash + smoke pop. Safe no-op if unmounted. */
export function spawnMuzzleFlash(
  event: MuzzleFlashEvent,
  pool?: OrdnanceVfxPool | null,
): void {
  const target = pool ?? activePool;
  if (target) {
    target.spawnMuzzleFlash(event);
    return;
  }
  if (pendingMuzzles.length >= PENDING_MUZZLE_CAP) pendingMuzzles.shift();
  pendingMuzzles.push(event);
}

/** Sync all visible bullets, grenades, and bombs into the 3D ordnance pool for the current frame. */
export function syncOrdnanceFrame(
  bullets: readonly OrdnanceBulletInput[],
  grenades: readonly OrdnanceGrenadeInput[],
  bombs: readonly OrdnanceBombInput[],
  zoom: number,
  visible: (x: number, y: number, margin?: number) => boolean,
  dt: number,
  pool?: OrdnanceVfxPool | null,
): void {
  const target = pool ?? activePool;
  if (target) target.syncFrame(bullets, grenades, bombs, zoom, visible, dt);
}

/** Advance and upload all active ordnance & bullet VFX instances for the current frame. */
export function updateOrdnanceVfx(dt: number, pool?: OrdnanceVfxPool | null): void {
  const target = pool ?? activePool;
  if (target) target.update(dt);
}

/** Clear all active ordnance VFX instances (e.g. on map transition or raid reset). */
export function clearOrdnanceVfx(pool?: OrdnanceVfxPool | null): void {
  const target = pool ?? activePool;
  if (target) target.clear();
  pendingExplosions.length = 0;
  pendingMuzzles.length = 0;
}

/** Dispose all GPU resources and detach the ordnance VFX pool from its scene. */
export function disposeOrdnanceVfx(pool?: OrdnanceVfxPool | null): void {
  const target = pool ?? activePool;
  if (!target) return;
  target.dispose();
  if (activePool === target) activePool = null;
  pendingExplosions.length = 0;
  pendingMuzzles.length = 0;
}

// Keep unused scratch reference silenced cleanly
void _tmpColor2;
