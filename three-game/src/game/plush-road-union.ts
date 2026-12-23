import { visualRoadLink } from './visual-road-links';
import { ART_PASS } from './art-pass';
import { r10RoadBinding, paintR10ShoulderPixel } from './art-r10-road-binding';
import { ROAD_EDGE_WIDTH, type GameMap } from './map';
type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map(j => parseInt(hex.slice(j,j+2),16)) as RGB;
const clamp = (x:number)=>Math.min(1,Math.max(0,x));
const mix = (a:number,b:number,t:number)=>a+(b-a)*t;

/** 3–4 chamfer distance to the outside of the *union*, in thirds of a pixel. */
export function roadInteriorDistance(mask: Uint8ClampedArray, w:number,h:number) {
  const d = new Uint16Array(w*h);
  for(let i=0;i<d.length;i++)d[i]=mask[i*4+3]>127?3072:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(!d[i])continue;
    let v=d[i];
    if(x)v=Math.min(v,d[i-1]+3);
    if(y){
      v=Math.min(v,d[i-w]+3);
      if(x)v=Math.min(v,d[i-w-1]+4);
      if(x+1<w)v=Math.min(v,d[i-w+1]+4);
    }
    d[i]=v;
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    const i=y*w+x;
    if(!d[i])continue;
    let v=d[i];
    if(x+1<w)v=Math.min(v,d[i+1]+3);
    if(y+1<h){
      v=Math.min(v,d[i+w]+3);
      if(x)v=Math.min(v,d[i+w-1]+4);
      if(x+1<w)v=Math.min(v,d[i+w+1]+4);
    }
    d[i]=v;
  }
  return d;
}

/** Road and door aprons are rasterized once. Internal overlaps never become borders. */
export function paintRoadUnion(c: CanvasRenderingContext2D, map: GameMap, color: string, winter:boolean, raised:boolean, promenade=false, mapId?:string) {
  const aprons=map.doorPaving??[];
  if(!map.roads.length&&!aprons.length)return;
  const layer=document.createElement('canvas');
  const w=layer.width=c.canvas.width,h=layer.height=c.canvas.height;
  const s=layer.getContext('2d',{willReadFrequently:true})!;
  const sx=w/map.w,sy=h/map.h;
  s.setTransform(sx,0,0,sy,0,0);
  s.fillStyle=s.strokeStyle='#ffffff';
  s.lineJoin='bevel';
  const main=map.roads.length-aprons.length;
  for(const [i,p] of map.roads.entries()){
    if(p.length<4)continue;
    s.lineCap=promenade || i<main?'round':'butt';
    s.lineWidth=map.roadWidths?.[i]??ROAD_EDGE_WIDTH;
    s.beginPath();
    s.moveTo(p[0],p[1]);
    for(let k=2;k<p.length;k+=2)s.lineTo(p[k],p[k+1]);
    s.stroke();
  }
  // Two independently authored widths meet tangentially here. Fill only their
  // common cap before the silhouette distance pass, preventing a stitch notch.
  if (mapId==='desert' && map.w===3444 &&
      map.roads[17]?.at(-2)===3000 && map.roads[17]?.at(-1)===384 &&
      map.roads[18]?.[0]===3000 && map.roads[18]?.[1]===384) {
    const radius=Math.min(map.roadWidths?.[17]??56,map.roadWidths?.[18]??44)/2;
    s.beginPath(); s.arc(3000,384,radius,0,Math.PI*2); s.fill();
  }
  const link=visualRoadLink(map,mapId);
  if(link) {
    const p=link.points;
    s.lineCap=s.lineJoin='round';
    s.lineWidth=link.width;
    s.beginPath();
    s.moveTo(p[0],p[1]);
    for(let k=2;k<p.length;k+=2)s.lineTo(p[k],p[k+1]);
    s.stroke();
  }
  for(const p of aprons)s.fillRect(p.x,p.y,p.w,p.h);
  const image=s.getImageData(0,0,w,h), data=image.data, d=roadInteriorDistance(data,w,h);
  const base=rgb(color), edge=rgb(winter?'#779cb5':raised?'#ae875c':'#b28e63');
  const thread=rgb(winter?'#edf7fb':promenade?'#fff1ca':'#e9d0a4');
  const promenadeTones=['#865954','#5e8c83','#fff1ca','#d89672'].map(rgb);
  const invScale=1/(3*Math.sqrt(sx*sy));
  const binding=ART_PASS >= 10 ? r10RoadBinding(mapId) : undefined;
  // Feathered piping and short fibres use distance to the exposed silhouette, never segment edges.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,p=i*4;
    if(!data[p+3])continue;
    const z=d[i]*invScale;
    const rim=1-clamp(z/(raised?9:7));
    const gx=x>0&&x+1<w?d[i+1]-d[i-1]:0;
    const gy=y>0&&y+1<h?d[i+w]-d[i-w]:0;
    const slope=raised&&z<17 ? Math.max(-1,Math.min(1,(gx+gy)/10)) : 0;
    const wx=x/sx,wy=y/sy;
    const along=Math.abs(gx)>Math.abs(gy)?wy:wx;
    const fleck=(Math.imul(x+17,1597334677)^Math.imul(y+91,3812015801))>>>0;
    const stitch=clamp(1-Math.abs(z-(raised?9:6))/(raised?2.1:1.65)) * (along%13<5.3?.62:0);
    const fibres=(((fleck>>>24)/255)-.5)*(raised?12:8)+((x+2*y)%5===0?1.5:0);
    const edgeLift=slope*7*clamp(1-z/17);
    for(let k=0;k<3;k++){
      const regular=mix(base[k],edge[k],rim*.77);
      let fill=regular;
      if(promenade) {
        // The outlined runner retains its four fabric dyes, in outer-contour bands only.
        const [binding,jade,piping,peach]=promenadeTones;
        fill=mix(binding[k],jade[k],clamp((z-3)/1.6));
        fill=mix(fill,piping[k],clamp((z-8)/1.65));
        fill=mix(fill,peach[k],clamp((z-12)/1.7));
        fill=mix(fill,base[k],clamp((z-17)/4.2));
      }
      data[p+k]=mix(fill,thread[k],stitch*(promenade?.72:1))+fibres+edgeLift;
    }
    if(binding&&z<24)paintR10ShoulderPixel(data,p,z,along,Math.abs(gx)>Math.abs(gy)?wx:wy,binding,promenade);
  }
  s.putImageData(image,0,0);
  c.save();
  c.setTransform(1,0,0,1,0,0);
  if(raised||winter){
    const density=Math.sqrt(sx*sy);
    c.shadowColor=winter?'rgba(249,254,255,.82)':'rgba(65,48,34,.47)';
    c.shadowBlur=(winter?9:8)*density;
    c.shadowOffsetY=(winter?0:3)*density;
  }
  c.drawImage(layer,0,0);
  c.restore();
}

