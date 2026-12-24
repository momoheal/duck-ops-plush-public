import { Color, SRGBColorSpace } from 'three';
import type { InstancedMesh } from 'three';
import type { WheatPlant } from './meadow-fields';
import { StampTransform } from './stamp-transform';

// Authored palette in paintWheatVolume. Same sRGB-to-linear conversion as stamp().
const GRAIN = ['#f9cc68','#ffe398','#ecaf48','#ffd579','#efbe60'] as const;
const HUSK = ['#ca8a35','#e1a038','#b9782f','#d39436','#c58b39'] as const;
type RGB = readonly [number, number, number];
type Plant = WheatPlant & { stem: RGB; head: RGB; detail: RGB };
type Batch = { mesh: InstancedMesh; outline?: InstancedMesh; used: number };
type Visible = (x: number, y: number, margin: number) => boolean;

const palette = (colors: readonly string[]): readonly RGB[] => colors.map(css => {
  const c = new Color().setStyle(css, SRGBColorSpace);
  return [c.r, c.g, c.b] as const;
});

function usable(batch: Batch | undefined, extra: number): batch is Batch {
  if (!batch || batch.outline || !batch.mesh.instanceColor) return false;
  const end = batch.used + extra;
  return end <= batch.mesh.instanceMatrix.count && end <= batch.mesh.instanceColor.count &&
    batch.mesh.instanceMatrix.array instanceof Float32Array && batch.mesh.instanceColor.array instanceof Float32Array;
}

// The stem and grain head have the same roll. Compose the unit transform once
// in double precision via the existing StampTransform, multiply its columns by
// each object's scale, then round exactly once into Float32 as setMatrixAt does.
function write(batch: Batch, e: number[], x: number, y: number, z: number,
  w: number, h: number, d: number, color: RGB) {
  const m = batch.mesh.instanceMatrix.array as Float32Array;
  const c = batch.mesh.instanceColor!.array as Float32Array;
  const i = batch.used * 16, j = batch.used * 3;
  m[i] = e[0]*w; m[i+1] = e[1]*w; m[i+2] = e[2]*w; m[i+3] = 0;
  m[i+4] = e[4]*h; m[i+5] = e[5]*h; m[i+6] = e[6]*h; m[i+7] = 0;
  m[i+8] = e[8]*d; m[i+9] = e[9]*d; m[i+10] = e[10]*d; m[i+11] = 0;
  m[i+12] = x; m[i+13] = z; m[i+14] = y; m[i+15] = 1;
  c[j] = color[0]; c[j+1] = color[1]; c[j+2] = color[2];
  batch.used++;
}

/**
 * Fast path for Meadow's authored opaque distantBlock/distantRound stamps.
 * The existing caller retains the paintWheatVolume + stamp fallback to create/
 * grow the normal material batches. No scene node, draw call, shader, culling,
 * time source, visibility margin, upload method or mobile geometry is changed.
 */
export class WheatInstanceWriter {
  private source?: readonly WheatPlant[];
  private compiled: Plant[] = [];
  private selected: Plant[] = [];
  private readonly transform = new StampTransform();
  private readonly grain = palette(GRAIN);
  private readonly husk = palette(HUSK);
  readonly metrics = { enabled: true, fastFrames: 0, fallbackFrames: 0, instances: 0 };

  append(plants: readonly WheatPlant[], visible: Visible, t: number,
    block: Batch | undefined, round: Batch | undefined): boolean {
    // buildSpool authors this immutable array once per map. Do not retain the
    // old scene's compiled plants after replacing the source array.
    if (plants !== this.source) {
      this.source = plants;
      this.compiled = plants.map(p => ({ ...p, stem: this.husk[p.tone],
        head: this.grain[p.tone], detail: this.husk[(p.tone+1)%5] }));
    }
    let count = 0;
    for (const p of this.compiled) if (visible(p.x,p.y,32)) this.selected[count++] = p;
    this.selected.length = count;
    if (!count) return true;

    // Validate BOTH targets before touching either. On cold/growth frames,
    // fallback preserves batchFor's original insertion order and materials.
    if (!usable(block,count*2) || !usable(round,count*4)) {
      this.metrics.fallbackFrames++;
      return false;
    }
    for (let i=0; i<count; i++) {
      const {x,y,h,seed,stem,head,detail} = this.selected[i];
      const curl=t===0?0:Math.sin(t*2.25-x*.014-y*.009)*.15+Math.sin(t*3.1+seed)*.025;
      for(let side=-1; side<=1; side+=2) {
        const z=h*(side===1?1:.77),lean=.22*side+curl,px=x+side*2.5,py=y+side*2.0;
        // Yaw is negative zero because stamp negates the authored zero angle.
        let e = this.transform.set(0,0,0,1,1,1,-0,0,-lean).elements;
        write(block,e,px+lean*z*.43,py,z*.47,2.3,z,2.4,stem);
        const hx=px+lean*z;
        write(round,e,hx,py,z,7.7,13.6,5.3,head);
        e = this.transform.set(0,0,0,1,1,1,-0,0,.32-lean).elements;
        write(round,e,hx-2.0,py+1.25,z-2.5,5.1,7.6,3.8,detail);
      }
    }
    this.metrics.fastFrames++;
    this.metrics.instances += count*6;
    return true;
  }
  clear() { this.source = undefined; this.compiled = []; this.selected = []; }
}
