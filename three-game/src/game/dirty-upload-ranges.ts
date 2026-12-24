import type { BufferAttribute } from 'three';

// The old prefix/suffix pass already proves [0,start) and [end,size) clean.
// Partition the remaining upload around large, word-identical holes only.
// Never consider words outside the last *actually uploaded* valid prefix.
// Camera movement can invalidate offsets, so compare values, not identities.
type Gap = { start: number; end: number };
const BLOCK = 16; // one instance matrix, or 64 byte comparison grain
const MIN_HOLE = 128; // 512 B; amortize an extra GL bufferSubData call
const MIN_TOTAL = 512; // avoid the scan on small attributes
const MAX_HOLES = 3;

export class DirtyRangePlanner {
  private readonly gaps: Gap[] = Array.from({length:MAX_HOLES},()=>({start:0,end:0}));

  /** Add strictly bounded, ascending changed ranges; returns words and ranges sent.
   * Caller owns clearing updateRanges and marking needsUpdate. */
  plan(attribute: Pick<BufferAttribute,'addUpdateRange'>, live: Uint32Array, sent: Uint32Array,
    start: number, end: number, valid: number, enabled: boolean): { words: number; ranges: number } {
    if(!enabled || end-start<MIN_TOTAL || valid-start<MIN_HOLE){
      attribute.addUpdateRange(start,end-start); return {words:end-start,ranges:1};
    }
    const limit=Math.min(end,valid), gaps=this.gaps;
    for(const g of gaps){g.start=0;g.end=0;}
    let run=-1;
    const save=(from:number,to:number)=>{
      if(from<0 || to-from<MIN_HOLE || from<=start || to>=end)return;
      // Retain only the 3 largest gaps. A stable tie favors the earlier run.
      let smallest=0;
      for(let k=1;k<MAX_HOLES;k++)if(gaps[k].end-gaps[k].start<gaps[smallest].end-gaps[smallest].start)smallest=k;
      if(to-from>gaps[smallest].end-gaps[smallest].start){gaps[smallest].start=from;gaps[smallest].end=to;}
    };
    // Scan full aligned blocks; unequal blocks stay uploaded (including any
    // edge words). Early-out on first difference keeps dynamic areas cheap.
    let i=Math.ceil(start/BLOCK)*BLOCK;
    for(;i+BLOCK<=limit;i+=BLOCK){
      let j=i;const stop=i+BLOCK;
      while(j<stop && live[j]===sent[j])j++;
      if(j===stop){if(run<0)run=i;}
      else if(run>=0){save(run,i);run=-1;}
    }
    if(run>=0)save(run,i);
    gaps.sort((a,b)=>a.start-b.start);
    let cursor=start,words=0,ranges=0;
    for(const g of gaps){if(g.end===g.start)continue;attribute.addUpdateRange(cursor,g.start-cursor);words+=g.start-cursor;ranges++;cursor=g.end;}
    if(cursor<end){attribute.addUpdateRange(cursor,end-cursor);words+=end-cursor;ranges++;}
    return {words,ranges};
  }
}
