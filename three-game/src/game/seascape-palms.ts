import type { Tree } from './map';

type Stamp = (shape:'distantRound'|'distantCanopy'|'crown'|'drum',
  x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw?:number,alpha?:number,pitch?:number,roll?:number)=>void;

// Leave a gap between the two front fronds so the cluster reads from the raid camera.
const fronds = [-.14,-.99,-1.95,-2.88,2.58,.53];
const greens = ['#59a15b','#3d8e66','#6aa64c','#469363','#59994c','#73ab4e'];
const nuts = [[-.34,.34,2.25],[.34,.32,2.29],[.07,.56,1.97]];
const husks = ['#7e412e','#af6536','#92482a'];
const bend = (v:number) => (Math.cos(v)<0?-1:1)*(.43+.14*Math.sin(2*v));

/** A segmented, leaning trunk, arched felt leaves and three stuffed coconuts.
 * All pieces share the scenery instance batches; small details drop at distance. */
export function stampCoconut(draw:Stamp,{x,y,r,v}:Tree,hidden:boolean,zoom:number) {
  if(hidden){
    draw('drum',x,y,r*.81,r*.43,r*1.62,r*.43,'#ad734b',0,.18);
    return;
  }
  const lean = bend(v), cx=x+lean*r, detail=r*zoom>=27;
  for(let i=0;i<4;i++){
    const u=i/4, next=(i+1)/4, dx=lean*(next*next-u*u);
    const width=r*(.55-i*.044), roll=-Math.atan2(dx,.65);
    draw('drum',x+r*(u*u*lean+dx*.5),y,r*(i+.5)*.65,width,r*Math.hypot(dx,.65)+.055*r,width,
      i%2?'#bd804e':'#a96a42',0,1,0,roll);
    if(detail && i<3) draw('drum',x+next*next*lean*r,y,r*next*2.6,width*1.06,r*.115,width*1.06,'#e7ad6d',0,1,0,roll);
  }
  if(detail){
    draw('distantRound',x,y,.067*r,.92*r,.18*r,.83*r,'#7b8b48');
    for(let j=0;j<3;j++){
      const a=j*2.1+v;
      draw('distantCanopy',x+Math.cos(a)*r*.39,y+Math.sin(a)*r*.39,r*.17,r*.59,r*.21,r*.28,
        j===1?'#a2bd58':'#6c9a4e',a,1,0,.4);
    }
  }
  const yaw=.12*Math.sin(v*3);
  for(let j=0;j<fronds.length;j++){
    const a=fronds[j]+yaw, dx=Math.cos(a)*r, dy=Math.sin(a)*r;
    const mul=j%2?1.04:.95;
    draw('crown',cx+dx*.66*mul,y+dy*.66*mul,r*2.74,r*1.55*mul,r*.43,r*.78,greens[j],a,1,0,.18);
    draw('distantCanopy',cx+dx*1.39*mul,y+dy*1.39*mul,r*2.61,r*1.02*mul,r*.34,r*.62,greens[j],a,1,0,-.56);
    if(detail) draw('distantRound',cx+dx*.74*mul,y+dy*.74*mul,r*2.947,r*.81,r*.046,r*.057,'#c9d770',a,1,0,.166);
  }
  for(let j=0;j<3;j++){
    const a=-2.94+j*1.33-yaw;
    draw('distantCanopy',cx+Math.cos(a)*r*.46,y+Math.sin(a)*r*.46,r*3.03,r*1.37,r*.39,r*.57,
      j===1?'#83bb4c':'#a1c952',a,1,0,.59);
  }
  for(let j=0;j<nuts.length;j++){
    const [u,w,h]=nuts[j], nx=cx+u*r, ny=y+w*r, nz=h*r;
    draw('distantCanopy',nx,ny,nz,.63*r,.7*r,.63*r,husks[j],v+j);
    if(detail && j===2) for(let k=0;k<3;k++){
      const a=k*2*Math.PI/3;
      draw('distantRound',nx+r*.11*Math.sin(a),ny+r*(.246+.055*Math.cos(a)),nz+r*(.173-.08*Math.cos(a)),r*.082,r*.08,r*.08,'#48231d');
    }
  }
}

export function paintCoconut(c:CanvasRenderingContext2D,{x,y,r,v}:Tree){
  c.save();
  c.translate(x,y); c.scale(r,r);
  c.lineWidth=.41; c.strokeStyle='#ad7249'; c.lineCap='round';
  c.beginPath(); c.moveTo(0,0); c.lineTo(bend(v),-.54); c.stroke();
  c.translate(bend(v),-.54);
  for(let j=0;j<fronds.length;j++){
    c.save(); c.rotate(fronds[j]+.12*Math.sin(v*3));
    c.fillStyle=greens[j];
    c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(.69,-.65,1.48,-.37,1.89,.14);
    c.bezierCurveTo(1.1,.24,.66,.71,0,0); c.fill();
    c.lineWidth=.05; c.strokeStyle='#b8d36a'; c.beginPath(); c.moveTo(.1,0); c.lineTo(1.39,.045); c.stroke();
    c.restore();
  }
  for(let j=0;j<nuts.length;j++){
    c.fillStyle=husks[j]; c.beginPath(); c.arc(nuts[j][0],nuts[j][1],.31,0,Math.PI*2); c.fill();
  }
  c.restore();
}
