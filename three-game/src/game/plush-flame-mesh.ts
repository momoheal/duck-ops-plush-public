import * as THREE from 'three';
import type { FireZone } from './game';
import { columns, drawBurn, flameSheet, hearth } from './plush-flame';

// Single transparent, depth-tested draw below sight fog. Flat hearth and vertical ribbons
// share a dynamic vertex buffer. Alpha is per vertex, so fading never allocates a material.
const limit = 192;
export class FlameMesh {
  private readonly map = new THREE.Texture();
  private readonly geo = new THREE.BufferGeometry();
  private readonly pos = new THREE.BufferAttribute(new Float32Array(limit * 12), 3).setUsage(THREE.DynamicDrawUsage);
  private readonly uv = new THREE.BufferAttribute(new Float32Array(limit * 8), 2).setUsage(THREE.DynamicDrawUsage);
  private readonly rgba = new THREE.BufferAttribute(new Float32Array(limit * 16), 4).setUsage(THREE.DynamicDrawUsage);
  private readonly material = new THREE.MeshBasicMaterial({
    map: this.map, transparent: true, depthWrite: false, vertexColors: true, toneMapped: false,
  });
  private readonly mesh = new THREE.Mesh(this.geo, this.material);
  private used = 0;

  constructor(scene: THREE.Scene) {
    const index = new Uint16Array(limit * 6);
    for (let i = 0; i < limit; i++) {
      const j = 4 * i;
      index.set([j,j+1,j+2, j+2,j+3,j], i * 6);
    }
    this.geo.setIndex(new THREE.BufferAttribute(index, 1));
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('uv', this.uv);
    this.geo.setAttribute('color', this.rgba);
    this.map.colorSpace = THREE.SRGBColorSpace;
    this.map.generateMipmaps = false;
    this.map.minFilter = THREE.LinearFilter;
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.renderOrder = -.25;
    scene.add(this.mesh);
  }

  private quad = (i: number, x: number, y: number, w: number, h: number, alpha: number, mirror: boolean) => {
    if (this.used >= limit) return;
    const k = this.used++ * 4;
    const u = i % columns, v = Math.floor(i / columns);
    const left = (u + (mirror ? 1 : 0)) / columns, right = (u + (mirror ? 0 : 1)) / columns;
    const top = 1 - v / columns, bottom = 1 - (v + 1) / columns;
    this.uv.setXY(k, left, bottom); this.uv.setXY(k+1, right, bottom);
    this.uv.setXY(k+2, right, top); this.uv.setXY(k+3, left, top);
    for (let j = k; j < k + 4; j++) this.rgba.setXYZW(j, 1, 1, 1, alpha);
    const flat = i === hearth;
    const base = flat ? 1.8 : 2 - .16 * h, high = flat ? 1.8 : 2 + .84 * h;
    const near = flat ? y + h * .5 : y, far = flat ? y - h * .5 : y;
    this.pos.setXYZ(k, x - w * .5, base, near);
    this.pos.setXYZ(k+1, x + w * .5, base, near);
    this.pos.setXYZ(k+2, x + w * .5, high, far);
    this.pos.setXYZ(k+3, x - w * .5, high, far);
  };

  add(f: FireZone, light: boolean) {
    if (this.used + 7 > limit) return false;
    drawBurn(f, light || this.used >= 28, this.quad);
    return true;
  }

  finish() {
    this.mesh.visible = this.used > 0;
    if (!this.used) return;
    if (!this.map.image) { this.map.image = flameSheet(); this.map.needsUpdate = true; }
    this.geo.setDrawRange(0, 6 * this.used);
    this.pos.needsUpdate = this.uv.needsUpdate = this.rgba.needsUpdate = true;
    this.used = 0;
  }

  dispose() {
    this.geo.dispose();
    this.material.dispose();
    this.map.dispose();
  }
}
