import * as THREE from 'three';
import { F_SIGHT, type GameMap, type Solid } from './map';

const SIZE = 384;
// 阴影仍要一眼可辨，但不要压成近黑；浅石板蓝 + 半透明叠加。
export const SIGHT_FOG_COLOR = '#8191a6';
export const SIGHT_FOG_OPACITY = .24;
const CAST_RANGE = 3000;
const UPDATE_INTERVAL = 1 / 25;
type FogBounds = { x: number; y: number; w: number; h: number };

export function traceSightShadows(ctx: CanvasRenderingContext2D, solids: readonly Solid[],
  eyeX: number, eyeY: number, bounds: FogBounds) {
  let count=0;
  // Fill all faces as one path so adjacent wedges cannot compound their opacity.
  ctx.beginPath();
  const cast = (ax: number, ay: number, bx: number, by: number) => {
    const dax=ax-eyeX, day=ay-eyeY, dbx=bx-eyeX, dby=by-eyeY;
    const la=CAST_RANGE/(Math.hypot(dax,day)||1), lb=CAST_RANGE/(Math.hypot(dbx,dby)||1);
    ctx.moveTo(ax,ay);
    ctx.lineTo(bx,by);
    ctx.lineTo(bx+dbx*lb,by+dby*lb);
    ctx.lineTo(ax+dax*la,ay+day*la);
    ctx.closePath();
    count++;
  };
  for (const s of solids) {
    if (s.dead || s.t!==0 || !(s.f&F_SIGHT) || s.kind==='bound' || !s.w || !s.h) continue;
    const x0=s.x,y0=s.y,x1=x0+s.w,y1=y0+s.h;
    if (x0>bounds.x+bounds.w || x1<bounds.x || y0>bounds.y+bounds.h || y1<bounds.y) continue;
    // Match the 2D renderer's far faces, leaving the lit side of the cover clear.
    if (eyeY>y0) cast(x0,y0,x1,y0);
    if (eyeX<x1) cast(x1,y0,x1,y1);
    if (eyeY<y1) cast(x1,y1,x0,y1);
    if (eyeX>x0) cast(x0,y1,x0,y0);
  }
  return count;
}

export class SightFog3D {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: THREE.CanvasTexture;
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private lastMap?: GameMap;
  private elapsed=Infinity;
  private previousBounds?: FogBounds;
  private eyeX=Infinity;
  private eyeY=Infinity;
  private blockerCount=-1;

  constructor() {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=SIZE;
    this.ctx=canvas.getContext('2d')!;
    this.texture=new THREE.CanvasTexture(canvas);
    this.texture.colorSpace=THREE.SRGBColorSpace;
    this.texture.generateMipmaps=false;
    this.texture.minFilter=THREE.LinearFilter;
    const material=new THREE.MeshBasicMaterial({
      map:this.texture, transparent:true, opacity:SIGHT_FOG_OPACITY, depthWrite:false, toneMapped:false,
    });
    const geometry=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    this.mesh=new THREE.Mesh(geometry,material);
    this.mesh.name='terrain-sight-fog';
    this.mesh.renderOrder=1;
    this.mesh.visible=false;
  }

  update(map: GameMap, eyeX: number, eyeY: number, bounds: FogBounds, dt: number, enabled: boolean) {
    this.mesh.visible=enabled;
    if (!enabled) return;
    this.elapsed+=dt;
    const changedMap=map!==this.lastMap;
    if (!changedMap && this.elapsed<UPDATE_INTERVAL) return;
    this.elapsed=0;
    const previous=this.previousBounds;
    const count=map.solids.reduce((sum,s)=>sum+Number(!s.dead&&!!(s.f&F_SIGHT)),0);
    const moved=!previous || Math.abs(previous.x-bounds.x)>3 || Math.abs(previous.y-bounds.y)>3 ||
      Math.abs(previous.w-bounds.w)>4 || Math.abs(previous.h-bounds.h)>4;
    const playerMoved=Math.hypot(this.eyeX-eyeX,this.eyeY-eyeY)>1.5;
    if (!changedMap && !moved && !playerMoved && this.blockerCount===count) return;

    const ctx=this.ctx;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,SIZE,SIZE);
    ctx.save();
    ctx.setTransform(SIZE/bounds.w,0,0,SIZE/bounds.h,-bounds.x*SIZE/bounds.w,-bounds.y*SIZE/bounds.h);
    ctx.beginPath(); ctx.rect(0,0,map.w,map.h); ctx.clip();
    traceSightShadows(ctx,map.solids,eyeX,eyeY,bounds);
    ctx.fillStyle=SIGHT_FOG_COLOR;
    ctx.fill();
    ctx.restore();
    this.texture.needsUpdate=true;
    this.mesh.position.set(bounds.x+bounds.w/2,.12,bounds.y+bounds.h/2);
    this.mesh.scale.set(bounds.w,1,bounds.h);
    this.previousBounds=bounds;
    this.lastMap=map;
    this.blockerCount=count;
    this.eyeX=eyeX;
    this.eyeY=eyeY;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.texture.dispose();
  }
}
