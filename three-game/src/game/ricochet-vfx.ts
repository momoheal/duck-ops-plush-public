import * as THREE from 'three';

export type RicochetSurface = 'metal' | 'armor' | 'wall' | 'wood' | 'ground' | 'flesh';

export interface RicochetEvent {
  /** World X coordinate (horizontal). */
  x: number;
  /** World Y coordinate (horizontal depth -> Three.js Z). */
  y: number;
  /** World altitude (vertical -> Three.js Y). Defaults to 16. */
  z?: number;
  /** Incoming bullet velocity X. */
  vx: number;
  /** Incoming bullet velocity Y. */
  vy: number;
  /** Incoming bullet velocity Z (optional). */
  vz?: number;
  /** Surface outward normal X (horizontal). If omitted, inferred opposite to velocity. */
  nx?: number;
  /** Surface outward normal Y (horizontal). If omitted, inferred opposite to velocity. */
  ny?: number;
  /** Surface outward normal Z (vertical). Defaults to 0 (vertical wall) or 1 (ground). */
  nz?: number;
  /** Impact surface material tuning spark/tracer/dust appearance. */
  surface?: RicochetSurface;
  /** Effect strength multiplier (0.4..2.0). Defaults to 1. */
  intensity?: number;
  /** Optional custom tint hex (e.g. for laser/special rounds). */
  color?: string;
  /** True for critical or high-velocity rounds. */
  crit?: boolean;
}

export interface RicochetVfxOptions {
  /** Reduce particle counts for low-spec / reduced-motion modes. */
  lowBudget?: boolean;
}

const TAU = Math.PI * 2;
const TRACER_CAP = 112;
const SPARK_CAP = 420;
const FLASH_CAP = 72;
const RING_CAP = 72;
const SCORCH_CAP = 96;
const DUST_CAP = 160;
const PENDING_CAP = 40;

const UNIT_X = new THREE.Vector3(1, 0, 0);
const UNIT_Y = new THREE.Vector3(0, 1, 0);

interface TracerSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  width: number;
  lenScale: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface SparkSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  lenScale: number;
  gravity: number;
  drag: number;
  r0: number; g0: number; b0: number;
  r1: number; g1: number; b1: number;
}

interface FlashSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  size: number;
  spin: number;
  r: number; g: number; b: number;
}

interface RingSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  rStart: number;
  rEnd: number;
  r: number; g: number; b: number;
}

interface ScorchSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  size: number;
  spin: number;
  rHot: number; gHot: number; bHot: number;
}

interface DustSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  sizeStart: number;
  sizeEnd: number;
  rot: number;
  vrot: number;
  alpha: number;
  r: number; g: number; b: number;
}

interface SurfaceStyle {
  tracerChance: number;
  tracerCountMax: number;
  sparkMin: number;
  sparkMax: number;
  sparkSpeedMin: number;
  sparkSpeedMax: number;
  dustCount: number;
  flashSize: number;
  ringEnd: number;
  scorchSize: number;
  scorchLife: number;
  tracerCore: string;
  tracerTail: string;
  sparkHot: string;
  sparkCool: string;
  flashColor: string;
  ringColor: string;
  scorchHot: string;
  dustColor: string;
  dustAlpha: number;
}

const SURFACE_STYLES: Readonly<Record<RicochetSurface, SurfaceStyle>> = {
  metal: {
    tracerChance: 0.96,
    tracerCountMax: 2,
    sparkMin: 14,
    sparkMax: 22,
    sparkSpeedMin: 240,
    sparkSpeedMax: 620,
    dustCount: 2,
    flashSize: 26,
    ringEnd: 34,
    scorchSize: 10.5,
    scorchLife: 0.95,
    tracerCore: '#ffffff',
    tracerTail: '#ff8a1f',
    sparkHot: '#fffde8',
    sparkCool: '#ff5e14',
    flashColor: '#fff5cc',
    ringColor: '#ffc45c',
    scorchHot: '#ff7b24',
    dustColor: '#9aa4ad',
    dustAlpha: 0.36,
  },
  armor: {
    tracerChance: 0.98,
    tracerCountMax: 2,
    sparkMin: 16,
    sparkMax: 24,
    sparkSpeedMin: 260,
    sparkSpeedMax: 650,
    dustCount: 2,
    flashSize: 29,
    ringEnd: 38,
    scorchSize: 11.5,
    scorchLife: 0.85,
    tracerCore: '#f5feff',
    tracerTail: '#4be1ff',
    sparkHot: '#ffffff',
    sparkCool: '#6bd8ff',
    flashColor: '#dffbff',
    ringColor: '#66e4ff',
    scorchHot: '#5ad8ff',
    dustColor: '#b7d6e6',
    dustAlpha: 0.3,
  },
  wall: {
    tracerChance: 0.82,
    tracerCountMax: 2,
    sparkMin: 9,
    sparkMax: 15,
    sparkSpeedMin: 180,
    sparkSpeedMax: 470,
    dustCount: 5,
    flashSize: 20,
    ringEnd: 26,
    scorchSize: 9.2,
    scorchLife: 0.85,
    tracerCore: '#fff8db',
    tracerTail: '#ff8f2e',
    sparkHot: '#fff2b8',
    sparkCool: '#e65c1e',
    flashColor: '#ffe7ad',
    ringColor: '#ffba66',
    scorchHot: '#ff7426',
    dustColor: '#c2b6a3',
    dustAlpha: 0.54,
  },
  wood: {
    tracerChance: 0.45,
    tracerCountMax: 1,
    sparkMin: 5,
    sparkMax: 9,
    sparkSpeedMin: 130,
    sparkSpeedMax: 320,
    dustCount: 5,
    flashSize: 15,
    ringEnd: 20,
    scorchSize: 7.5,
    scorchLife: 0.65,
    tracerCore: '#ffefc2',
    tracerTail: '#eb7d23',
    sparkHot: '#ffdf94',
    sparkCool: '#c74f18',
    flashColor: '#ffd991',
    ringColor: '#e3a862',
    scorchHot: '#d96320',
    dustColor: '#b0895e',
    dustAlpha: 0.56,
  },
  ground: {
    tracerChance: 0.72,
    tracerCountMax: 1,
    sparkMin: 7,
    sparkMax: 12,
    sparkSpeedMin: 160,
    sparkSpeedMax: 420,
    dustCount: 6,
    flashSize: 17,
    ringEnd: 28,
    scorchSize: 8.5,
    scorchLife: 0.75,
    tracerCore: '#fff5cf',
    tracerTail: '#ff8d2b',
    sparkHot: '#ffedaa',
    sparkCool: '#d9571c',
    flashColor: '#ffe3a6',
    ringColor: '#f2be7a',
    scorchHot: '#e86d24',
    dustColor: '#bfab8c',
    dustAlpha: 0.54,
  },
  flesh: {
    tracerChance: 0.0,
    tracerCountMax: 0,
    sparkMin: 6,
    sparkMax: 10,
    sparkSpeedMin: 130,
    sparkSpeedMax: 320,
    dustCount: 4,
    flashSize: 16,
    ringEnd: 20,
    scorchSize: 0,
    scorchLife: 0,
    tracerCore: '#fff6d6',
    tracerTail: '#ff8a47',
    sparkHot: '#fff5d1',
    sparkCool: '#ff6e40',
    flashColor: '#ffe5b8',
    ringColor: '#ffaa66',
    scorchHot: '#ff6e40',
    dustColor: '#f5e1be',
    dustAlpha: 0.52,
  },
};

/** Classify a map Solid.kind into a ricochet surface material. */
export function classifySolidRicochetSurface(kind?: string | null): 'metal' | 'wall' | 'wood' | 'ground' {
  if (!kind) return 'wall';
  if (
    kind === 'barrel' ||
    kind === 'range_target' ||
    kind === 'metal' ||
    kind === 'car' ||
    kind === 'truck' ||
    kind === 'tank' ||
    kind === 'container' ||
    kind.includes('metal') ||
    kind.includes('steel') ||
    kind.includes('iron') ||
    kind.includes('truck') ||
    kind.includes('vehicle')
  ) {
    return 'metal';
  }
  if (
    kind === 'tree' ||
    kind === 'hay' ||
    kind === 'crate' ||
    kind === 'wood' ||
    kind === 'fence' ||
    kind.includes('wood') ||
    kind.includes('log')
  ) {
    return 'wood';
  }
  if (kind === 'sandbag' || kind === 'dirt' || kind === 'sand') {
    return 'ground';
  }
  return 'wall';
}

/** Tapered 3D needle/spindle aligned along +X (length 1, centered at 0). */
function createStreakGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    0.5, 0, 0,          // 0: sharp nose
    -0.5, 0, 0,         // 1: sharp tail
    0.18, 0.5, 0,       // 2: top
    0.18, 0, 0.5,       // 3: right
    0.18, -0.5, 0,      // 4: bottom
    0.18, 0, -0.5,      // 5: left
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

/** Crisp 3-axis 3D starburst geometry so impact flashes pop unmistakably from 45° top-down. */
function createFlashGeometry(): THREE.BufferGeometry {
  const verts: number[] = [];
  const indices: number[] = [];
  const addSpike = (ax: number, ay: number, az: number, radius: number) => {
    const base = verts.length / 3;
    // Build two perpendicular basis vectors for the spike waist
    let ux = 0, uy = 1, uz = 0;
    if (Math.abs(ay) > 0.9) { ux = 1; uy = 0; uz = 0; }
    // cross(a, u)
    let vx = ay * uz - az * uy;
    let vy = az * ux - ax * uz;
    let vz = ax * uy - ay * ux;
    const vl = Math.hypot(vx, vy, vz) || 1;
    vx = (vx / vl) * radius; vy = (vy / vl) * radius; vz = (vz / vl) * radius;
    // cross(a, v)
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
  addSpike(0.55, 0, 0, 0.14);
  addSpike(0, 0.55, 0, 0.14);
  addSpike(0, 0, 0.55, 0.14);
  // Diagonal cross-rays for an unmistakable star glint
  addSpike(0.36, 0.18, 0.36, 0.09);
  addSpike(-0.36, 0.18, 0.36, 0.09);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Flat ring in XZ plane (normal +Y) for crisp deflection shock rings. */
function createRingGeometry(): THREE.BufferGeometry {
  const geo = new THREE.RingGeometry(0.58, 1.0, 24);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

/** Flat irregular chip/scorch disc in XZ plane (normal +Y) for hot impact marks. */
function createScorchGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(0.5, 10);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

/** Soft low-poly puff for surface dust/smoke/stuffing impact puffs. */
function createDustGeometry(): THREE.BufferGeometry {
  return new THREE.IcosahedronGeometry(0.5, 1);
}

// Module-level scratch objects (zero per-frame allocations)
const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _quatSpin = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _color = new THREE.Color();
const _tmpColor = new THREE.Color();

export class RicochetVfxPool {
  private readonly scene: THREE.Scene;
  private readonly streakGeo: THREE.BufferGeometry;
  private readonly flashGeo: THREE.BufferGeometry;
  private readonly ringGeo: THREE.BufferGeometry;
  private readonly scorchGeo: THREE.BufferGeometry;
  private readonly dustGeo: THREE.BufferGeometry;

  private readonly additiveMat: THREE.MeshBasicMaterial;
  private readonly haloMat: THREE.MeshBasicMaterial;
  private readonly ringMat: THREE.MeshBasicMaterial;
  private readonly scorchMat: THREE.MeshBasicMaterial;
  private readonly dustMat: THREE.MeshBasicMaterial;

  private readonly tracerMesh: THREE.InstancedMesh;
  private readonly tracerHaloMesh: THREE.InstancedMesh;
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly flashMesh: THREE.InstancedMesh;
  private readonly ringMesh: THREE.InstancedMesh;
  private readonly scorchMesh: THREE.InstancedMesh;
  private readonly dustMesh: THREE.InstancedMesh;

  private readonly tracers: TracerSlot[];
  private readonly sparks: SparkSlot[];
  private readonly flashes: FlashSlot[];
  private readonly rings: RingSlot[];
  private readonly scorches: ScorchSlot[];
  private readonly dusts: DustSlot[];

  private tracerCursor = 0;
  private sparkCursor = 0;
  private flashCursor = 0;
  private ringCursor = 0;
  private scorchCursor = 0;
  private dustCursor = 0;

  private lowBudget = false;
  private disposed = false;
  /** Deterministic fast PRNG state so VFX never disturbs gameplay Math.random(). */
  private seed = 0x9e3779b9;

  constructor(scene: THREE.Scene, options?: RicochetVfxOptions) {
    this.scene = scene;
    this.lowBudget = !!options?.lowBudget;

    this.streakGeo = createStreakGeometry();
    this.flashGeo = createFlashGeometry();
    this.ringGeo = createRingGeometry();
    this.scorchGeo = createScorchGeometry();
    this.dustGeo = createDustGeometry();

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
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    this.scorchMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
    });

    this.dustMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });

    this.tracerHaloMesh = this.makeMesh(this.streakGeo, this.haloMat, TRACER_CAP, 14);
    this.tracerMesh = this.makeMesh(this.streakGeo, this.additiveMat, TRACER_CAP, 15);
    this.sparkMesh = this.makeMesh(this.streakGeo, this.additiveMat, SPARK_CAP, 15);
    this.flashMesh = this.makeMesh(this.flashGeo, this.additiveMat, FLASH_CAP, 16);
    this.ringMesh = this.makeMesh(this.ringGeo, this.ringMat, RING_CAP, 14);
    this.scorchMesh = this.makeMesh(this.scorchGeo, this.scorchMat, SCORCH_CAP, 11);
    this.dustMesh = this.makeMesh(this.dustGeo, this.dustMat, DUST_CAP, 12);

    this.tracers = Array.from({ length: TRACER_CAP }, () => ({
      active: false, age: 0, life: 0.2,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      width: 3.4, lenScale: 1,
      r0: 1, g0: 1, b0: 1, r1: 1, g1: 0.5, b1: 0.1,
    }));

    this.sparks = Array.from({ length: SPARK_CAP }, () => ({
      active: false, age: 0, life: 0.3,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      size: 2.6, lenScale: 1, gravity: 720, drag: 2.8,
      r0: 1, g0: 1, b0: 0.85, r1: 1, g1: 0.35, b1: 0.08,
    }));

    this.flashes = Array.from({ length: FLASH_CAP }, () => ({
      active: false, age: 0, life: 0.08,
      x: 0, y: 0, z: 0, size: 22, spin: 0,
      r: 1, g: 0.95, b: 0.75,
    }));

    this.rings = Array.from({ length: RING_CAP }, () => ({
      active: false, age: 0, life: 0.2,
      x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 1,
      rStart: 4, rEnd: 30,
      r: 1, g: 0.8, b: 0.4,
    }));

    this.scorches = Array.from({ length: SCORCH_CAP }, () => ({
      active: false, age: 0, life: 0.85,
      x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 1,
      size: 9, spin: 0,
      rHot: 1, gHot: 0.5, bHot: 0.15,
    }));

    this.dusts = Array.from({ length: DUST_CAP }, () => ({
      active: false, age: 0, life: 0.36,
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      sizeStart: 5, sizeEnd: 16, rot: 0, vrot: 0, alpha: 0.48,
      r: 0.7, g: 0.65, b: 0.58,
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
    for (let i = 0; i < TRACER_CAP; i++) this.tracers[i].active = false;
    for (let i = 0; i < SPARK_CAP; i++) this.sparks[i].active = false;
    for (let i = 0; i < FLASH_CAP; i++) this.flashes[i].active = false;
    for (let i = 0; i < RING_CAP; i++) this.rings[i].active = false;
    for (let i = 0; i < SCORCH_CAP; i++) this.scorches[i].active = false;
    for (let i = 0; i < DUST_CAP; i++) this.dusts[i].active = false;
    this.tracerMesh.count = 0;
    this.tracerHaloMesh.count = 0;
    this.sparkMesh.count = 0;
    this.flashMesh.count = 0;
    this.ringMesh.count = 0;
    this.scorchMesh.count = 0;
    this.dustMesh.count = 0;
  }

  spawn(ev: RicochetEvent): void {
    if (this.disposed) return;

    const surface: RicochetSurface = ev.surface ?? 'wall';
    const style = SURFACE_STYLES[surface];
    const intensity = Math.max(0.4, Math.min(2.2, (ev.intensity ?? 1) * (ev.crit ? 1.3 : 1)));
    const z0 = ev.z ?? (surface === 'ground' ? 2.5 : 17);

    // Incoming direction D (normalized in 3D game space: x, y horizontal; z vertical)
    const ivx = ev.vx;
    const ivy = ev.vy;
    const ivz = ev.vz ?? (surface === 'ground' ? -180 : 0);
    const inSpeed = Math.hypot(ivx, ivy, ivz);
    let dx: number, dy: number, dz: number;
    if (inSpeed > 1e-3) {
      dx = ivx / inSpeed;
      dy = ivy / inSpeed;
      dz = ivz / inSpeed;
    } else {
      dx = 1; dy = 0; dz = 0;
    }

    // Surface outward normal N (normalized)
    let nx = ev.nx ?? (surface === 'ground' ? 0 : -dx);
    let ny = ev.ny ?? (surface === 'ground' ? 0 : -dy);
    let nz = ev.nz ?? (surface === 'ground' ? 1 : 0);
    const nLen = Math.hypot(nx, ny, nz);
    if (nLen > 1e-4) {
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;
    } else {
      nx = -dx;
      ny = -dy;
      nz = 0.25;
      const fixLen = Math.hypot(nx, ny, nz) || 1;
      nx /= fixLen; ny /= fixLen; nz /= fixLen;
    }

    // Ensure normal opposes incoming ray so reflection always bounces outward
    let dot = dx * nx + dy * ny + dz * nz;
    if (dot > 0) {
      nx = -nx; ny = -ny; nz = -nz;
      dot = -dot;
    }

    // True 3D reflection vector: R = D - 2(D·N)N
    const rx = dx - 2 * dot * nx;
    const ry = dy - 2 * dot * ny;
    const rz = dz - 2 * dot * nz;

    const grazing = 1 - Math.min(1, Math.abs(dot));
    const speedScale = Math.max(0.8, Math.min(1.45, (inSpeed || 760) / 760));

    // 1. Blinding white-gold starburst impact flash at contact
    {
      const slot = this.flashes[this.flashCursor];
      this.flashCursor = (this.flashCursor + 1) % FLASH_CAP;
      slot.active = true;
      slot.age = 0;
      slot.life = this.randRange(0.065, 0.11);
      slot.x = ev.x + nx * 3;
      slot.y = ev.y + ny * 3;
      slot.z = Math.max(3, z0 + nz * 3);
      slot.size = style.flashSize * intensity * this.randRange(0.9, 1.3);
      slot.spin = this.rand() * TAU;
      _tmpColor.set(ev.color ?? style.flashColor);
      slot.r = Math.min(1, _tmpColor.r * 1.15 + 0.15);
      slot.g = Math.min(1, _tmpColor.g * 1.1 + 0.12);
      slot.b = Math.min(1, _tmpColor.b * 1.05 + 0.08);
    }

    // 2. Crisp deflection shock ring
    {
      const slot = this.rings[this.ringCursor];
      this.ringCursor = (this.ringCursor + 1) % RING_CAP;
      slot.active = true;
      slot.age = 0;
      slot.life = this.randRange(0.16, 0.28);
      slot.x = ev.x + nx * 2.2;
      slot.y = ev.y + ny * 2.2;
      slot.z = Math.max(2.2, z0 + nz * 2.2);
      const rnx = nx * 0.58;
      const rny = ny * 0.58;
      const rnz = Math.max(0.5, nz);
      const rl = Math.hypot(rnx, rny, rnz) || 1;
      slot.nx = rnx / rl;
      slot.ny = rny / rl;
      slot.nz = rnz / rl;
      slot.rStart = 4.0 * intensity;
      slot.rEnd = style.ringEnd * intensity * this.randRange(0.88, 1.22);
      _tmpColor.set(ev.color ?? style.ringColor);
      slot.r = _tmpColor.r;
      slot.g = _tmpColor.g;
      slot.b = _tmpColor.b;
    }

    // 3. Glowing surface chip / hot scorch mark (cools from incandescent to charred)
    if (style.scorchSize > 0) {
      const slot = this.scorches[this.scorchCursor];
      this.scorchCursor = (this.scorchCursor + 1) % SCORCH_CAP;
      slot.active = true;
      slot.age = 0;
      slot.life = style.scorchLife * this.randRange(0.85, 1.25);
      slot.x = ev.x + nx * 1.6;
      slot.y = ev.y + ny * 1.6;
      slot.z = Math.max(1.8, surface === 'ground' ? 1.8 : z0 * 0.85);
      const snx = nx * 0.72;
      const sny = ny * 0.72;
      const snz = surface === 'ground' ? 1 : Math.max(0.35, nz);
      const sl = Math.hypot(snx, sny, snz) || 1;
      slot.nx = snx / sl;
      slot.ny = sny / sl;
      slot.nz = snz / sl;
      slot.size = style.scorchSize * intensity * this.randRange(0.85, 1.25);
      slot.spin = this.rand() * TAU;
      _tmpColor.set(ev.color ?? style.scorchHot);
      slot.rHot = _tmpColor.r;
      slot.gHot = _tmpColor.g;
      slot.bHot = _tmpColor.b;
    }

    // 4. Dual-layer glowing hot ricochet tracer flying off along reflection vector R
    const tracerChance = style.tracerChance > 0 ? Math.min(0.99, style.tracerChance + grazing * 0.25) : 0;
    if (tracerChance > 0 && this.rand() < tracerChance) {
      const count = (!this.lowBudget && style.tracerCountMax > 1 && (ev.crit || grazing > 0.35 || this.rand() < 0.45)) ? 2 : 1;
      _tmpColor.set(style.tracerCore);
      const r0 = _tmpColor.r, g0 = _tmpColor.g, b0 = _tmpColor.b;
      _tmpColor.set(ev.color ?? style.tracerTail);
      const r1 = _tmpColor.r, g1 = _tmpColor.g, b1 = _tmpColor.b;

      for (let i = 0; i < count; i++) {
        const slot = this.tracers[this.tracerCursor];
        this.tracerCursor = (this.tracerCursor + 1) % TRACER_CAP;

        const yawSpread = i === 0 ? 0.16 : 0.38;
        const yawJitter = this.randRange(-yawSpread, yawSpread);
        const cy = Math.cos(yawJitter);
        const sy = Math.sin(yawJitter);
        let tx = rx * cy - ry * sy;
        let ty = rx * sy + ry * cy;
        // Slight upward lift so the ricochet visibly skips across 3D space
        let tz = rz + this.randRange(0.12, 0.42);
        const tLen = Math.hypot(tx, ty, tz) || 1;
        tx /= tLen; ty /= tLen; tz /= tLen;

        const speed = this.randRange(580, 920) * speedScale * (i === 0 ? 1 : 0.76);
        slot.active = true;
        slot.age = 0;
        slot.life = this.randRange(0.16, 0.28) * (0.88 + grazing * 0.32);
        slot.x = ev.x + nx * 3;
        slot.y = ev.y + ny * 3;
        slot.z = Math.max(4, z0 + nz * 2.5);
        slot.vx = tx * speed;
        slot.vy = ty * speed;
        slot.vz = tz * speed;
        slot.width = this.randRange(3.0, 4.8) * intensity * (i === 0 ? 1 : 0.74);
        slot.lenScale = this.randRange(1.05, 1.5) * intensity;
        slot.r0 = r0; slot.g0 = g0; slot.b0 = b0;
        slot.r1 = r1; slot.g1 = g1; slot.b1 = b1;
      }
    }

    // 5. Unmistakable angled metallic deflection spark shower (long sharp incandescent streaks)
    const budgetScale = this.lowBudget ? 0.55 : 1.0;
    const sparkCount = Math.max(
      3,
      Math.round(this.randRange(style.sparkMin, style.sparkMax) * intensity * budgetScale),
    );
    _tmpColor.set(style.sparkHot);
    const sr0 = _tmpColor.r, sg0 = _tmpColor.g, sb0 = _tmpColor.b;
    _tmpColor.set(ev.color ?? style.sparkCool);
    const sr1 = _tmpColor.r, sg1 = _tmpColor.g, sb1 = _tmpColor.b;

    for (let i = 0; i < sparkCount; i++) {
      const slot = this.sparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % SPARK_CAP;

      // Bias heavily toward the reflection vector R so the deflection angle reads immediately
      const blend = this.randRange(0.45, 0.96);
      let sx = rx * blend + nx * (1 - blend);
      let sy = ry * blend + ny * (1 - blend);
      let sz = rz * blend + nz * (1 - blend);

      const yaw = this.randRange(-0.68, 0.68);
      const cy = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const rotX = sx * cy - sy * syaw;
      const rotY = sx * syaw + sy * cy;
      sx = rotX;
      sy = rotY;
      sz = Math.max(0.08, sz + this.randRange(0.14, 0.85));
      const sLen = Math.hypot(sx, sy, sz) || 1;
      sx /= sLen; sy /= sLen; sz /= sLen;

      const heroSpark = i < 4;
      const speed = this.randRange(style.sparkSpeedMin, style.sparkSpeedMax)
        * (heroSpark ? 1.22 : 0.85)
        * (0.75 + 0.35 * intensity);
      slot.active = true;
      slot.age = 0;
      slot.life = this.randRange(0.22, 0.52) * (heroSpark ? 1.15 : 1);
      slot.x = ev.x + nx * 2.5 + this.randRange(-2.5, 2.5);
      slot.y = ev.y + ny * 2.5 + this.randRange(-2.5, 2.5);
      slot.z = Math.max(2.5, z0 + this.randRange(-2, 4));
      slot.vx = sx * speed;
      slot.vy = sy * speed;
      slot.vz = sz * speed;
      slot.size = this.randRange(2.0, 3.8) * (heroSpark ? 1.25 : 1) * Math.min(1.45, intensity);
      slot.lenScale = heroSpark ? this.randRange(1.25, 1.65) : this.randRange(0.85, 1.25);
      slot.gravity = this.randRange(620, 880);
      slot.drag = this.randRange(1.8, 3.6);
      slot.r0 = sr0; slot.g0 = sg0; slot.b0 = sb0;
      slot.r1 = sr1; slot.g1 = sg1; slot.b1 = sb1;
    }

    // 6. Directional surface dust / chip / impact puffs
    const dustCount = Math.max(
      1,
      Math.round(style.dustCount * (this.lowBudget ? 0.55 : 1) * Math.min(1.45, intensity)),
    );
    _tmpColor.set(style.dustColor);
    const dr = _tmpColor.r, dg = _tmpColor.g, db = _tmpColor.b;
    for (let i = 0; i < dustCount; i++) {
      const slot = this.dusts[this.dustCursor];
      this.dustCursor = (this.dustCursor + 1) % DUST_CAP;

      const a = Math.atan2(ny, nx) + this.randRange(-1.05, 1.05);
      const spd = this.randRange(35, 115) * intensity;
      slot.active = true;
      slot.age = 0;
      slot.life = this.randRange(0.26, 0.5);
      slot.x = ev.x + nx * 3.5 + this.randRange(-4, 4);
      slot.y = ev.y + ny * 3.5 + this.randRange(-4, 4);
      slot.z = Math.max(3, z0 + this.randRange(-3, 5));
      slot.vx = Math.cos(a) * spd;
      slot.vy = Math.sin(a) * spd;
      slot.vz = this.randRange(28, 82);
      slot.sizeStart = this.randRange(5, 9.5) * intensity;
      slot.sizeEnd = this.randRange(14, 25) * intensity;
      slot.rot = this.rand() * TAU;
      slot.vrot = this.randRange(-4.5, 4.5);
      slot.alpha = style.dustAlpha;
      slot.r = dr; slot.g = dg; slot.b = db;
    }
  }

  update(dt: number): void {
    if (this.disposed) return;
    const step = Math.min(0.05, Math.max(0, dt));

    // --- 1. Update & upload dual-layer ricochet tracers (core + outer halo) ---
    let tracerUsed = 0;
    for (let i = 0; i < TRACER_CAP; i++) {
      const s = this.tracers[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const drag = Math.exp(-step * 2.0);
      s.vx *= drag;
      s.vy *= drag;
      s.vz = s.vz * drag - 220 * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z += s.vz * step;
      if (s.z < 2) {
        s.z = 2;
        if (s.vz < -20) s.vz = -s.vz * 0.48;
      }

      const u = s.age / s.life;
      const fade = (1 - u) * (1 - u * 0.25);
      const speed = Math.hypot(s.vx, s.vy, s.vz);
      const length = Math.max(22, Math.min(96, speed * 0.095 * s.lenScale)) * (0.45 + 0.55 * (1 - u));
      const thickness = s.width * (0.38 + 0.62 * (1 - u));

      _pos.set(s.x, s.z, s.y);
      if (speed > 1e-3) {
        _dir.set(s.vx / speed, s.vz / speed, s.vy / speed);
        _quat.setFromUnitVectors(UNIT_X, _dir);
      } else {
        _quat.identity();
      }

      // Bright incandescent core
      _scale.set(length, thickness, thickness);
      _mat.compose(_pos, _quat, _scale);
      this.tracerMesh.setMatrixAt(tracerUsed, _mat);

      const cr = (s.r0 + (s.r1 - s.r0) * u * 0.65) * fade;
      const cg = (s.g0 + (s.g1 - s.g0) * u * 0.65) * fade;
      const cb = (s.b0 + (s.b1 - s.b0) * u * 0.65) * fade;
      _color.setRGB(cr, cg, cb);
      this.tracerMesh.setColorAt(tracerUsed, _color);

      // Wider glowing outer halo sheath
      _scale.set(length * 1.22, thickness * 2.35, thickness * 2.35);
      _mat.compose(_pos, _quat, _scale);
      this.tracerHaloMesh.setMatrixAt(tracerUsed, _mat);

      _color.setRGB(s.r1 * fade * 0.9, s.g1 * fade * 0.9, s.b1 * fade * 0.9);
      this.tracerHaloMesh.setColorAt(tracerUsed, _color);

      tracerUsed++;
    }
    this.tracerMesh.count = tracerUsed;
    this.tracerHaloMesh.count = tracerUsed;
    if (tracerUsed > 0) {
      this.tracerMesh.instanceMatrix.needsUpdate = true;
      this.tracerHaloMesh.instanceMatrix.needsUpdate = true;
      if (this.tracerMesh.instanceColor) this.tracerMesh.instanceColor.needsUpdate = true;
      if (this.tracerHaloMesh.instanceColor) this.tracerHaloMesh.instanceColor.needsUpdate = true;
    }

    // --- 2. Update & upload long incandescent sparks ---
    let sparkUsed = 0;
    for (let i = 0; i < SPARK_CAP; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const drag = Math.exp(-step * s.drag);
      s.vx *= drag;
      s.vy *= drag;
      s.vz -= s.gravity * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z += s.vz * step;
      if (s.z <= 1.5) {
        s.z = 1.5;
        if (s.vz < -25) {
          s.vz = -s.vz * 0.46;
          s.vx *= 0.74;
          s.vy *= 0.74;
        } else {
          s.vz = 0;
        }
      }

      const u = s.age / s.life;
      const fade = 1 - u * u;
      const speed = Math.hypot(s.vx, s.vy, s.vz);
      const streakLen = Math.max(7, Math.min(46, speed * 0.068 * s.lenScale)) * (0.4 + 0.6 * (1 - u));
      const thick = s.size * (0.36 + 0.64 * (1 - u));

      _pos.set(s.x, s.z, s.y);
      if (speed > 1e-3) {
        _dir.set(s.vx / speed, s.vz / speed, s.vy / speed);
        _quat.setFromUnitVectors(UNIT_X, _dir);
      } else {
        _quat.identity();
      }
      _scale.set(streakLen, thick, thick);
      _mat.compose(_pos, _quat, _scale);
      this.sparkMesh.setMatrixAt(sparkUsed, _mat);

      const r = (s.r0 + (s.r1 - s.r0) * u) * fade;
      const g = (s.g0 + (s.g1 - s.g0) * u) * fade;
      const b = (s.b0 + (s.b1 - s.b0) * u) * fade;
      _color.setRGB(r, g, b);
      this.sparkMesh.setColorAt(sparkUsed, _color);
      sparkUsed++;
    }
    this.sparkMesh.count = sparkUsed;
    if (sparkUsed > 0) {
      this.sparkMesh.instanceMatrix.needsUpdate = true;
      if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
    }

    // --- 3. Update & upload starburst impact flashes ---
    let flashUsed = 0;
    for (let i = 0; i < FLASH_CAP; i++) {
      const s = this.flashes[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const u = s.age / s.life;
      const pulse = u < 0.22 ? 0.6 + (u / 0.22) * 0.7 : 1.3 * (1 - (u - 0.22) / 0.78);
      const fade = 1 - u * u;
      const sz = Math.max(0.8, s.size * pulse);

      _pos.set(s.x, s.z, s.y);
      _quat.setFromAxisAngle(UNIT_Y, s.spin + u * 1.8);
      _scale.set(sz * 1.15, sz * 0.95, sz * 1.15);
      _mat.compose(_pos, _quat, _scale);
      this.flashMesh.setMatrixAt(flashUsed, _mat);

      _color.setRGB(s.r * fade, s.g * fade, s.b * fade);
      this.flashMesh.setColorAt(flashUsed, _color);
      flashUsed++;
    }
    this.flashMesh.count = flashUsed;
    if (flashUsed > 0) {
      this.flashMesh.instanceMatrix.needsUpdate = true;
      if (this.flashMesh.instanceColor) this.flashMesh.instanceColor.needsUpdate = true;
    }

    // --- 4. Update & upload deflection shock rings ---
    let ringUsed = 0;
    for (let i = 0; i < RING_CAP; i++) {
      const s = this.rings[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u);
      const radius = s.rStart + (s.rEnd - s.rStart) * ease;
      const fade = (1 - u) * (1 - u) * 0.92;

      _pos.set(s.x, s.z, s.y);
      _dir.set(s.nx, s.nz, s.ny).normalize();
      _quat.setFromUnitVectors(UNIT_Y, _dir);
      _scale.set(radius, 1, radius);
      _mat.compose(_pos, _quat, _scale);
      this.ringMesh.setMatrixAt(ringUsed, _mat);

      _color.setRGB(s.r * fade, s.g * fade, s.b * fade);
      this.ringMesh.setColorAt(ringUsed, _color);
      ringUsed++;
    }
    this.ringMesh.count = ringUsed;
    if (ringUsed > 0) {
      this.ringMesh.instanceMatrix.needsUpdate = true;
      if (this.ringMesh.instanceColor) this.ringMesh.instanceColor.needsUpdate = true;
    }

    // --- 5. Update & upload glowing hot surface chip / scorch marks ---
    let scorchUsed = 0;
    for (let i = 0; i < SCORCH_CAP; i++) {
      const s = this.scorches[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const u = s.age / s.life;
      const shrink = u > 0.72 ? Math.max(0.05, 1 - (u - 0.72) / 0.28) : 1;
      const sz = s.size * (0.85 + 0.15 * Math.min(1, u * 4)) * shrink;

      _pos.set(s.x, s.z, s.y);
      _dir.set(s.nx, s.nz, s.ny).normalize();
      _quat.setFromUnitVectors(UNIT_Y, _dir);
      _quatSpin.setFromAxisAngle(UNIT_Y, s.spin);
      _quat.multiply(_quatSpin);
      _scale.set(sz, 1, sz);
      _mat.compose(_pos, _quat, _scale);
      this.scorchMesh.setMatrixAt(scorchUsed, _mat);

      // Cool from incandescent hot orange/cyan -> dark charred ember
      const heat = Math.max(0, 1 - u * 2.3);
      const r = 0.14 + s.rHot * heat * 0.95;
      const g = 0.12 + s.gHot * heat * 0.85;
      const b = 0.11 + s.bHot * heat * 0.75;
      _color.setRGB(r, g, b);
      this.scorchMesh.setColorAt(scorchUsed, _color);
      scorchUsed++;
    }
    this.scorchMesh.count = scorchUsed;
    if (scorchUsed > 0) {
      this.scorchMesh.instanceMatrix.needsUpdate = true;
      if (this.scorchMesh.instanceColor) this.scorchMesh.instanceColor.needsUpdate = true;
    }

    // --- 6. Update & upload dust / impact puffs ---
    let dustUsed = 0;
    for (let i = 0; i < DUST_CAP; i++) {
      const s = this.dusts[i];
      if (!s.active) continue;
      s.age += step;
      if (s.age >= s.life) {
        s.active = false;
        continue;
      }
      const drag = Math.exp(-step * 4.8);
      s.vx *= drag;
      s.vy *= drag;
      s.vz *= Math.exp(-step * 2.8);
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.z = Math.max(2, s.z + s.vz * step);
      s.rot += s.vrot * step;

      const u = s.age / s.life;
      const ease = 1 - (1 - u) * (1 - u);
      const shrink = u > 0.62 ? Math.max(0.05, 1 - (u - 0.62) / 0.38) : 1;
      const size = (s.sizeStart + (s.sizeEnd - s.sizeStart) * ease) * shrink;

      _pos.set(s.x, s.z, s.y);
      _quat.setFromAxisAngle(UNIT_Y, s.rot);
      _scale.set(size, size * 0.74, size);
      _mat.compose(_pos, _quat, _scale);
      this.dustMesh.setMatrixAt(dustUsed, _mat);

      const shade = 0.7 + 0.3 * (1 - u);
      _color.setRGB(s.r * shade, s.g * shade, s.b * shade);
      this.dustMesh.setColorAt(dustUsed, _color);
      dustUsed++;
    }
    this.dustMesh.count = dustUsed;
    if (dustUsed > 0) {
      this.dustMesh.instanceMatrix.needsUpdate = true;
      if (this.dustMesh.instanceColor) this.dustMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.remove(this.tracerMesh);
    this.scene.remove(this.tracerHaloMesh);
    this.scene.remove(this.sparkMesh);
    this.scene.remove(this.flashMesh);
    this.scene.remove(this.ringMesh);
    this.scene.remove(this.scorchMesh);
    this.scene.remove(this.dustMesh);

    this.tracerMesh.dispose();
    this.tracerHaloMesh.dispose();
    this.sparkMesh.dispose();
    this.flashMesh.dispose();
    this.ringMesh.dispose();
    this.scorchMesh.dispose();
    this.dustMesh.dispose();

    this.streakGeo.dispose();
    this.flashGeo.dispose();
    this.ringGeo.dispose();
    this.scorchGeo.dispose();
    this.dustGeo.dispose();

    this.additiveMat.dispose();
    this.haloMat.dispose();
    this.ringMat.dispose();
    this.scorchMat.dispose();
    this.dustMat.dispose();
  }
}

// ---------------------------------------------------------------------------
// Module-level active pool bridge so simulation (`game.ts`) can spawn effects
// cleanly without importing Three.js or holding a `WorldRenderer3D` reference.
// ---------------------------------------------------------------------------

let activePool: RicochetVfxPool | null = null;
const pendingEvents: RicochetEvent[] = [];

/** Create and register a pooled 3D ricochet VFX system on the given Three.js scene. */
export function createRicochetVfxPool(
  scene: THREE.Scene,
  options?: RicochetVfxOptions,
): RicochetVfxPool {
  const pool = new RicochetVfxPool(scene, options);
  activePool = pool;
  if (pendingEvents.length > 0) {
    for (let i = 0; i < pendingEvents.length; i++) {
      pool.spawn(pendingEvents[i]);
    }
    pendingEvents.length = 0;
  }
  return pool;
}

/** Spawn a bullet ricochet VFX event into the active (or specified) pool. Safe no-op if unmounted. */
export function spawnRicochet(event: RicochetEvent, pool?: RicochetVfxPool | null): void {
  const target = pool ?? activePool;
  if (target) {
    target.spawn(event);
    return;
  }
  if (pendingEvents.length >= PENDING_CAP) pendingEvents.shift();
  pendingEvents.push(event);
}

/** Convenience wrapper for directional bullet impacts on flesh, armor, walls, or metal. */
export function spawnBulletImpact(event: RicochetEvent, pool?: RicochetVfxPool | null): void {
  spawnRicochet(
    {
      ...event,
      surface: event.surface ?? 'flesh',
      intensity: event.intensity ?? (event.crit ? 1.25 : 0.9),
    },
    pool,
  );
}

/** Advance and upload all active ricochet VFX instances for the current frame. */
export function updateRicochetVfx(dt: number, pool?: RicochetVfxPool | null): void {
  const target = pool ?? activePool;
  if (target) target.update(dt);
}

/** Clear all active ricochet VFX instances (e.g. on map transition or raid reset). */
export function clearRicochetVfx(pool?: RicochetVfxPool | null): void {
  const target = pool ?? activePool;
  if (target) target.clear();
  pendingEvents.length = 0;
}

/** Dispose all GPU resources and detach the ricochet VFX pool from its scene. */
export function disposeRicochetVfx(pool?: RicochetVfxPool | null): void {
  const target = pool ?? activePool;
  if (!target) return;
  target.dispose();
  if (activePool === target) activePool = null;
  pendingEvents.length = 0;
}
