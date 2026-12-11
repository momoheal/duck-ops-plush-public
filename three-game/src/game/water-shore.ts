export type WaterPiece = { x: number; y: number; r: number; w?: number; h?: number };
type Point = { x: number; y: number };
type ShoreEdge = { a: Point; b: Point; nx: number; ny: number };

const TAU = Math.PI * 2;
export const WATER_LEVEL = -8;
export const SHORE_SLOPE = 3;
export const PEBBLE_COLORS = ['#868780', '#c5b79d'] as const;

export function waterOutlines(pieces: readonly WaterPiece[]): Point[][] {
  return pieces.map(({x, y, r, w, h}) => {
    if (w && h) return [
      {x:x-w/2,y:y-h/2}, {x:x+w/2,y:y-h/2}, {x:x+w/2,y:y+h/2}, {x:x-w/2,y:y+h/2},
    ];
    const count = Math.max(32, Math.ceil(TAU * r / 8));
    return Array.from({length:count}, (_,i) => {
      const a=TAU*i/count;
      return {x:x+r*Math.cos(a),y:y+r*Math.sin(a)};
    });
  });
}

function cross(ax: number, ay: number, bx: number, by: number) {
  return ax*by - ay*bx;
}

// Clip a line segment to a convex, counterclockwise water outline.
function insideInterval(a: Point, dx: number, dy: number, polygon: readonly Point[]) {
  let lo=0, hi=1;
  for (let i=0; i<polygon.length; i++) {
    const p=polygon[i], q=polygon[(i+1)%polygon.length];
    const ex=q.x-p.x, ey=q.y-p.y;
    const offset=cross(ex,ey,a.x-p.x,a.y-p.y);
    const change=cross(ex,ey,dx,dy);
    if (Math.abs(change)<1e-7) {
      if (offset<0) return;
    } else if (change>0) lo=Math.max(lo,-offset/change);
    else hi=Math.min(hi,-offset/change);
    if (lo>=hi) return;
  }
  return {lo,hi};
}

export function exposedShore(outlines: readonly Point[][], width: number, height: number): ShoreEdge[] {
  const result: ShoreEdge[]=[];
  const bounds=[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
  for (const [index,polygon] of outlines.entries()) for (let i=0; i<polygon.length; i++) {
    const a=polygon[i], b=polygon[(i+1)%polygon.length];
    const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
    if (!length) continue;
    const nx=-dy/length, ny=dx/length;
    // Test a point just onto the dry side, so touching pieces share no artificial wall.
    const outside={x:a.x-nx*.001,y:a.y-ny*.001};
    const visible=insideInterval(outside,dx,dy,bounds);
    if (!visible) continue;
    let spans=[visible];
    for (const [other,outline] of outlines.entries()) {
      if (other===index) continue;
      const hidden=insideInterval(outside,dx,dy,outline);
      if (!hidden) continue;
      spans=spans.flatMap(({lo,hi}) => {
        if (hidden.lo>=hi || hidden.hi<=lo) return [{lo,hi}];
        const open: {lo:number;hi:number}[]=[];
        if (lo<hidden.lo) open.push({lo,hi:hidden.lo});
        if (hidden.hi<hi) open.push({lo:hidden.hi,hi});
        return open;
      });
    }
    for (const {lo,hi} of spans) if ((hi-lo)*length>.01) result.push({
      a:{x:a.x+dx*lo,y:a.y+dy*lo},
      b:{x:a.x+dx*hi,y:a.y+dy*hi},
      nx,ny,
    });
  }
  return result;
}

export function shorePebbles(edges: readonly ShoreEdge[]) {
  const pebbles: {x:number;y:number;size:number;angle:number;palette:0|1;depth:number}[]=[];
  let state=137311;
  const noise=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  let next=4;
  for (const {a,b,nx,ny} of edges) {
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    for (; next<length; next+=3+noise()**1.45*19) {
      const size=3+noise()*4;
      const offset=(noise()-.5)*size*.46;
      const angle=noise()*TAU;
      const palette=noise()<.55?0:1;
      const x=a.x+(b.x-a.x)*next/length, y=a.y+(b.y-a.y)*next/length;
      pebbles.push({x:x+nx*offset,y:y+ny*offset,size,angle,palette,depth:offset});
      if (noise()<.19) {
        const drift=-size*.75;
        pebbles.push({x:x+nx*drift,y:y+ny*drift,size:3+noise()*2,angle,palette,depth:drift});
      }
    }
    next-=length;
  }
  return pebbles;
}

export function paintShorePebbles(ctx: CanvasRenderingContext2D, pieces: readonly WaterPiece[], width: number, height: number) {
  for (const {x,y,size,angle,palette} of shorePebbles(exposedShore(waterOutlines(pieces),width,height))) {
    ctx.save();
    ctx.translate(x,y); ctx.rotate(angle);
    ctx.beginPath(); ctx.ellipse(0,0,size*.5,size*.37,0,0,TAU);
    ctx.fillStyle=PEBBLE_COLORS[palette]; ctx.fill();
    ctx.lineWidth=.65; ctx.strokeStyle=palette ? '#94816c' : '#5d6b65'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-size*.24,-size*.08); ctx.quadraticCurveTo(0,-size*.25,size*.21,-size*.13);
    ctx.strokeStyle=palette ? '#dfcfb0' : '#afb4aa'; ctx.stroke();
    ctx.restore();
  }
}
