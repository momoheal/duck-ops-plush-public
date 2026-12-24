import type { InstancedMesh } from 'three';

type TargetBatch = { mesh: InstancedMesh; outline?: InstancedMesh; used: number };
type Range = { key: string; count: number; matrix: Float32Array; colors: Float32Array; outline?: Float32Array };
export type StaticRanges = { instances: number; readonly ranges: readonly Range[] };

// Capture only the contiguous suffix appended by an authored static object.
// Never reuse Float32 data from a mutable buffer after its current frame.
export function captureStaticRanges(batches: ReadonlyMap<string, TargetBatch>,
  before: ReadonlyMap<string, number>): StaticRanges | undefined {
  const ranges: Range[] = [];
  let instances=0;
  for (const [key, batch] of batches) {
    const start=before.get(key) ?? 0, count=batch.used-start;
    if(count<0) return undefined;
    if(!count) continue;
    const m=batch.mesh.instanceMatrix.array, c=batch.mesh.instanceColor?.array;
    const o=batch.outline?.instanceMatrix.array;
    if(!(m instanceof Float32Array) || !(c instanceof Float32Array) ||
      (o!==undefined && !(o instanceof Float32Array))) return undefined;
    ranges.push({key,count,matrix:m.slice(start*16,batch.used*16),
      colors:c.slice(start*3,batch.used*3),outline:o?.slice(start*16,batch.used*16)});
    instances+=count;
  }
  return {instances,ranges};
}

// Validate the complete replay before touching any batch. A later dynamic
// actor may have grown or replaced a mesh; if the capacity is insufficient,
// the caller takes the unchanged stamp path for that frame.
export function replayStaticRanges(batches: ReadonlyMap<string, TargetBatch>, cached: StaticRanges): boolean {
  for(const r of cached.ranges){
    const b=batches.get(r.key), end=(b?.used ?? 0)+r.count;
    if(!b || end>b.mesh.instanceMatrix.count || !b.mesh.instanceColor ||
      end>b.mesh.instanceColor.count || !(b.mesh.instanceMatrix.array instanceof Float32Array) ||
      !(b.mesh.instanceColor.array instanceof Float32Array) || Boolean(b.outline)!==Boolean(r.outline) ||
      (b.outline && (end>b.outline.instanceMatrix.count || !(b.outline.instanceMatrix.array instanceof Float32Array)))) return false;
  }
  for(const r of cached.ranges){
    const b=batches.get(r.key)!; const m=b.mesh.instanceMatrix.array as Float32Array, c=b.mesh.instanceColor!.array as Float32Array;
    m.set(r.matrix,b.used*16); c.set(r.colors,b.used*3);
    if(r.outline) (b.outline!.instanceMatrix.array as Float32Array).set(r.outline,b.used*16);
    b.used+=r.count;
  }
  return true;
}
