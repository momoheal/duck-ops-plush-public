import * as THREE from 'three';
import { pyramidChamberAt, type Floor, type GameMap, type RaidMapId } from './map';
import { paintRoomLightSources, roomLightSources, type RoomLightSource } from './room-light-sources';
import type { Game } from './game';

/** Match the actual cutaway. Open plazas, roads and bare pads are not interiors. */
export function litFloorAt(map: GameMap, id: RaidMapId, x: number, y: number) {
  if (id === 'desert') {
    const chamber = pyramidChamberAt(map, x, y);
    if (chamber) return chamber;
  }
  for (const f of map.floors) {
    if (!f.roofed) continue;
    const rim = f.wallInset ?? 0;
    const extra = id === 'playland' && f.name === '缝影鬼屋' ? rim : 0;
    if (x >= f.x && y >= f.y && x <= f.x + f.w + extra && y <= f.y + f.h + extra) return f;
    if (id === 'mausoleum' && f.name === '王座大厅' &&
        Math.abs(x - f.x - f.w / 2) < 115 && y >= f.y - rim && y <= f.y + f.h + rim) return f;
    const openAtDoor = (id === 'hatchery' && f.name === '鸭后别墅') ||
      (id === 'mausoleum' && (f.name === '王家西宝库' || f.name === '王家东宝库' || (f.theme && f.theme !== 'royal')));
    if (openAtDoor && f.doors?.some(d => Math.abs(x - d.x) <= d.hw && Math.abs(y - d.y) <= d.hh)) return f;
  }
}

function roomAmbient(out: THREE.Vector3, id: RaidMapId, floor?: Floor) {
  // Linear energy, not screen-space brightness. Preserve the material's
  // original colour in the unlit half of a room, even between pools.
  if (id === 'bedroom') return out.set(.685, .707, .82);
  if (floor?.name === '缝影鬼屋') return out.set(.52, .48, .67);
  if (floor?.pyramid) return out.set(.62, .55, .56);
  if (id === 'outpost' || floor?.name === '冰封雷达站') return out.set(.66, .73, .83);
  if (id === 'foundry') return out.set(.73, .665, .63);
  if (id === 'mausoleum') return out.set(.75, .69, .72);
  return out.set(.74, .72, .7);
}

/** Soft projected shadow. Mix nearby emitters instead of snapping to the closest light. */
export function roomCast(out: THREE.Vector2, sources: readonly RoomLightSource[], x: number, y: number) {
  let vx = 0, vy = 0;
  for (const s of sources) {
    const dx = x - s.x, dy = y - s.y;
    const c = Math.cos(s.angle), sn = Math.sin(s.angle);
    const skew = s.skew ?? 0, forward = dy * c - dx * sn;
    const lamp = s.kind === 'lamp';
    const spread = lamp ? 0 : (s.kind === 'window' && s.rx < 40 ? .17 : .085);
    const side = (dx * c + dy * sn - forward * skew) / (s.rx + Math.max(0, forward) * spread);
    const depth = forward / s.ry;
    if (!lamp && depth < 0) continue;
    const amount = s.intensity * Math.max(0, 1 - side * side - depth * depth);
    if (!amount) continue;
    // Windows and open doors cast parallel light; a small lamp is radial.
    const falloff = amount * (1 - .35 * depth * depth);
    const scale = lamp ? falloff / Math.sqrt(dx * dx + dy * dy + 144) : falloff;
    vx += (lamp ? dx : c * skew - sn) * scale;
    vy += (lamp ? dy : sn * skew + c) * scale;
  }
  return out.set(vx, vy).clampLength(0, 1);
}

/**
 * One light field per renderer, reused across materials and door crossings.
 * Sample in linear light after the felt rim and before tone mapping. No screen
 * darkener, extra scene pass, shadow map, or per-frame canvas upload.
 */
export class RoomLighting {
  private map?: GameMap;
  private floor?: Floor;
  private player?: Game['player'];
  private sources: readonly RoomLightSource[] = [];
  private readonly cast = new THREE.Vector2();
  private readonly uniforms = {
    uRoomMap: { value: null as THREE.CanvasTexture | null },
    uRoomRect: { value: new THREE.Vector4() },
    uRoomAmbient: { value: new THREE.Vector3() },
    uRoomHero: { value: new THREE.Vector4() },
    uRoomCast: { value: new THREE.Vector3() },
    uRoomPower: { value: 0 },
    // Three dominant visible sources; no additional map sample or render pass.
    uRoomRelief: { value: 0 },
    uRoomLamps: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
  };

  private bake(map: GameMap, id: RaidMapId, floor?: Floor) {
    const { x, y, w, h } = floor ?? { x: 0, y: 0, w: map.w, h: map.h };
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, (floor ? 384 : 512) / Math.max(w, h));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.translate(-x, -y);
    paintRoomLightSources(ctx, map, floor, id);
    this.sources = roomLightSources(map, floor, id);
    this.uniforms.uRoomRelief.value = id === 'island' || id === 'bedroom' ? 1 : 0;
    const keyLamps = this.uniforms.uRoomRelief.value ? this.sources
      .filter(s => s.kind === 'lamp' && (id === 'bedroom' || s.mount))
      .sort((a, b) => b.intensity * b.rx * b.ry - a.intensity * a.rx * a.ry)
      .slice(0, 3) : [];
    this.uniforms.uRoomLamps.value.forEach((light, i) => {
      const s = keyLamps[i];
      if (!s) light.set(0, 0, 0, 0);
      else light.set(s.x, s.mount ? s.mount.z - 2 * s.mount.scale : s.height ?? 56, s.y,
        Math.max(s.rx, s.ry) * 1.12);
    });
    // RGB: incident light. Alpha: floor-only transmittance. Destination-out
    // keeps straight RGB; using the spare channel avoids another texture/pass.
    ctx.globalCompositeOperation = 'destination-out';
    const shade = (x: number, y: number, w: number, d: number, rise: number) => {
      const cast = roomCast(this.cast, this.sources, x, y);
      // Blur the footprint by layering shallow, offset, rounded silhouettes.
      for (let i = 0; i < 6; i++) {
        const t = i / 5, pad = 2 + t * 7;
        ctx.globalAlpha = .145 - t * .066;
        ctx.beginPath();
        const u = x - w / 2 - pad + cast.x * rise * t;
        const v = y - d / 2 - pad + cast.y * rise * t;
        ctx.roundRect(u, v, w + pad * 2, d + pad * 2, pad + 2);
        ctx.fill();
      }
    };
    for (const s of map.solids) {
      if (s.dead || s.t || s.x < x || s.y < y || s.x + s.w > x + w || s.y + s.h > y + h) continue;
      if (s.kind === 'container' || s.kind === 'rack' || s.kind === 'asset' || s.kind === 'wall') {
        shade(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, s.kind === 'wall' ? 31 : 24);
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.name = 'room-light-field';
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    // World +Z follows canvas +Y. RGB encodes radiance weights, not an sRGB painting.
    texture.flipY = false;
    this.uniforms.uRoomMap.value?.dispose();
    this.uniforms.uRoomMap.value = texture;
    this.uniforms.uRoomRect.value.set(x, y, w, h);
    roomAmbient(this.uniforms.uRoomAmbient.value, id, floor);
    this.floor = floor;
  }

  update(g: Game, dt: number) {
    const { map, mapId, player } = g;
    const u = this.uniforms;
    const reset = this.map !== map || this.player !== player;
    if (this.map !== map) {
      this.dispose();
      this.map = map;
    }
    this.player = player;
    const bedroom = mapId === 'bedroom' && !g.training;
    const enabled = g.mode !== 'demo' && (g.activeVehicle?.altitude ?? 0) < 50;
    const floor = enabled && !bedroom ? litFloorAt(map, mapId, player.x, player.y) : undefined;
    if (!enabled || (!bedroom && !floor)) {
      // The roof comes back immediately; never let an interior tint linger on it.
      u.uRoomPower.value = 0;
      return;
    }
    if (!u.uRoomMap.value || this.floor !== floor) {
      this.bake(map, mapId, floor);
      u.uRoomPower.value = 0;
    }
    // Leave initial daylight at a newly opened door, then adapt in about 1/3 s.
    const start = reset || bedroom ? 1 : Math.max(.68, u.uRoomPower.value);
    u.uRoomPower.value = 1 - (1 - start) * Math.exp(-Math.max(0, dt) * 10);
    const { x, y, r } = player;
    const onFoot = !g.activeVehicle && !player.dead;
    const cast = roomCast(this.cast, this.sources, x, y);
    const strength = onFoot ? cast.length() : 0;
    u.uRoomHero.value.set(x, y, r, onFoot ? 1 : 0);
    u.uRoomCast.value.set(cast.x, cast.y, strength);
  }

  // A felt shade with a brass lip and a luminous milk-glass globe. All
  // mounts reuse the existing mesh batches and vanish as the roof closes.
  fixtures(stamp: (kind: 'plushBlock' | 'smooth' | 'drum', x: number, y: number, z: number,
    w: number, h: number, d: number, color: string, glow?: boolean) => void) {
    if (!this.uniforms.uRoomPower.value) return;
    for (const { x, y, mount } of this.sources) {
      if (!mount) continue;
      const { z, scale: s, trim } = mount;
      stamp('plushBlock', x, y - 8*s, z, 10*s, 21*s, 4*s, '#654235');
      stamp('plushBlock', x, y - 4*s, z + 8*s, 5*s, 4*s, 13*s, '#bd894b');
      stamp('smooth', x, y, z - 2*s, 14*s, 15*s, 14*s, '#fff3bb');
      stamp('smooth', x, y, z - 2*s, 15*s, 16*s, 15*s, '#ffad50', true);
      stamp('drum', x, y, z - 9*s, 9*s, 3*s, 9*s, '#996131');
      stamp('drum', x, y, z + 3*s, 21*s, 3*s, 21*s, '#ffbf57');
      stamp('smooth', x, y, z + 5*s, 20*s, 9*s, 20*s, trim);
      stamp('smooth', x, y, z + 9*s, 6*s, 5*s, 6*s, '#f0bf61');
    }
  }

  bind<T extends THREE.Material>(material: T, ground = false): T {
    const previous = material.onBeforeCompile;
    // Unlit marker/glow materials do not declare a fragment normal.
    const faces = !ground && (material instanceof THREE.MeshStandardMaterial ||
      material instanceof THREE.MeshToonMaterial || material instanceof THREE.MeshLambertMaterial);
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => key + (ground ? ':room-ground' : (faces ? ':room-felt' : ':room-pile'));
    material.onBeforeCompile = (shader, renderer) => {
      previous.call(material, shader, renderer);
      Object.assign(shader.uniforms, this.uniforms);
      // The fur material expands its cards in view space. Recover the very same
      // world position for the fur, skinned poses, shared stamps and ground.
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRoomWorld;')
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          vRoomWorld = mvPosition.xyz * mat3(viewMatrix) + cameraPosition;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vRoomWorld;
          uniform sampler2D uRoomMap;
          uniform vec4 uRoomRect, uRoomHero;
          uniform vec3 uRoomAmbient, uRoomCast;
          uniform float uRoomPower;
          ${faces ? 'uniform highp vec4 uRoomLamps[3]; uniform float uRoomRelief;' : ''}`)
        .replace('#include <opaque_fragment>', `
          if (uRoomPower > 0.0) {
            vec2 roomPoint = vRoomWorld.xz - uRoomRect.xy;
            vec2 walls = min(roomPoint, uRoomRect.zw - roomPoint);
            float edgeDist = min(walls.x, walls.y);
            if (edgeDist > 0.0) {
              vec4 field = texture2D(uRoomMap, roomPoint / uRoomRect.zw);
              vec3 pool = field.rgb;
              float wallContact = mix(.83, 1.0, smoothstep(0., 18., edgeDist));
              vec3 gain = mix(uRoomAmbient * wallContact, vec3(1.36), pool);
              vec2 rel = vRoomWorld.xz - uRoomHero.xy;
              ${ground ? `
                gain *= max(.44, field.a);
                // A soft, directional silhouette, not a second radial blob.
                vec2 reach = uRoomCast.xy * (uRoomHero.z * 2.35);
                float along = clamp(dot(rel, reach) / max(.1, dot(reach, reach)), 0., 1.);
                vec2 radial = rel - reach * along;
                float size = uRoomHero.z * (1.04 + .26 * along);
                float penumbra = 1.0 - smoothstep(.08, 1.0, dot(radial, radial) / max(1., size * size));
                float direct = smoothstep(.14, .5, max(pool.r, max(pool.g, pool.b)));
                gain *= 1.0 - .36 * penumbra * uRoomCast.z * direct;
              ` : `
                ${faces ? `// Indirect fill stays neutral. Direct warm cloth scatter depends on
                // surface orientation, so lit sides and fold backs don't look painted equally.
                if (uRoomRelief > 0.0) {
                  float normWeighted = 0.0, weight = 0.0;
                  for (int k = 0; k < 3; k++) {
                    vec4 lamp = uRoomLamps[k];
                    if (lamp.w <= 0.0) continue;
                    vec3 delta = lamp.xyz - vRoomWorld;
                    float d2 = dot(delta, delta);
                    float fade = 1.0 - smoothstep(.035, 1.0, d2 / (lamp.w * lamp.w));
                    if (fade <= .0) continue;
                    vec3 incident = mat3(viewMatrix) * delta * inversesqrt(max(1.0, d2));
                    float facing = dot(normal, incident);
                    normWeighted += (.48 * max(0.0, facing) + .20 * facing) * fade;
                    weight += fade;
                  }
                  float warmPool = smoothstep(.16, .52, max(pool.r, pool.g)) *
                    smoothstep(.01, .23, pool.r - pool.b);
                  float relief = normWeighted / max(.82, weight) * warmPool;
                  gain *= vec3(1.0) + relief * vec3(.74, .55, .30);
                }
                ` : ''}
                // Preserve plush volume and face readability without lighting the floor around the hero.
                float lift = smoothstep(2., 30., vRoomWorld.y);
                float bounce = uRoomHero.w * (1.0 - smoothstep(400., 2304., dot(rel, rel)));
                gain = mix(gain, vec3(1.), lift * (.09 + .20 * bounce));
              `}
              outgoingLight *= mix(vec3(1.), gain, uRoomPower * smoothstep(0., 7., edgeDist));
            }
          }
          #include <opaque_fragment>`);
    };
    return material;
  }

  dispose() {
    this.uniforms.uRoomMap.value?.dispose();
    this.uniforms.uRoomMap.value = null;
    this.uniforms.uRoomPower.value = 0;
    this.uniforms.uRoomRelief.value = 0;
    this.sources = [];
    this.map = this.floor = this.player = undefined;
  }
}
