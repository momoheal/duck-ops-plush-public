import type { Enemy } from './game';
import { BOSS_LINKS } from './boss-links';
import { drawCounterToken } from './boss-link-counter-art';

type Point = { x: number; y: number };
type Project = (x: number, y: number, height?: number) => Point;
const TAU = Math.PI*2;
const green = '#99ffd5';

/** Single projected ground pass for both the WebGL and fallback worlds. Every
 * shape comes from the same frozen points/widths used in tickBossLink. */
export function drawBossLinks(ctx: CanvasRenderingContext2D, e: Enemy, project: Project) {
  const c=e.link;
  if (!c) return;
  const colour=BOSS_LINKS[c.id][2];
  const t=Math.min(1,c.age/c.duration), bright=t>.79?'#fff2cf':colour;
  const screen=(p:Point)=>project(p.x,p.y);
  const ellipse=(p:Point, r:number, start=0, end=TAU) => {
    const o=screen(p), a=project(p.x+r,p.y), b=project(p.x,p.y+r);
    const rx=Math.hypot(a.x-o.x,a.y-o.y), ry=Math.hypot(b.x-o.x,b.y-o.y);
    ctx.moveTo(o.x+rx*Math.cos(start),o.y+ry*Math.sin(start));
    ctx.ellipse(o.x,o.y,rx,ry,0,start,end);
  };
  const thread=(a:Point,b:Point,line:string,weight:number,dash:number[]=[])=>{
    ctx.lineWidth=weight; ctx.strokeStyle=line; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    ctx.setLineDash([]);
  };
  const rim=(p:Point,r:number,ink:string,amount:number)=>{
    ctx.beginPath(); ellipse(p,r);
    ctx.lineWidth=4; ctx.strokeStyle='#482c3288'; ctx.stroke();
    ctx.lineWidth=2; ctx.strokeStyle=ink; ctx.setLineDash([5,5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ellipse(p,r,-Math.PI/2,-Math.PI/2+amount*TAU);
    ctx.strokeStyle=ink; ctx.lineWidth=3; ctx.stroke();
  };
  const icon=(id:string,p:Point,s:number,ink:string)=>{
    ctx.save(); ctx.translate(p.x,p.y); ctx.scale(s,s);
    ctx.strokeStyle=ink; ctx.fillStyle=ink; ctx.lineWidth=.11;
    const line=(ps:number[][])=>{
      ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    };
    const oval=(x:number,y:number,w:number,h:number)=>{
      ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fill();
    };
    if(id==='goose'){
      for(const x of [-.47,0,.47])oval(x,-.34,.15,.23);
      oval(0,.23,.53,.28);
    }else if(id==='blackSail'||id==='harborBoss'){
      for(const y of [-.31,.19]){
        ctx.beginPath();ctx.moveTo(-.85,y+.17);ctx.bezierCurveTo(-.45,y-.32,-.13,y-.32,.25,y+.025);
        ctx.quadraticCurveTo(.55,y+.28,.83,y+.015);ctx.stroke();
      }
    }else if(id==='frostMarshal'){
      for(let i=0;i<6;i++){
        ctx.rotate(TAU/6);line([[0,0],[0,-.86]]);line([[-.23,-.51],[0,-.68],[.23,-.51]]);
      }
    }else if(id==='radarWarden'){
      line([[-.75,-.33],[-.75,-.75],[-.33,-.75]]);line([[.75,-.33],[.75,-.75],[.33,-.75]]);
      line([[-.75,.33],[-.75,.75],[-.33,.75]]);line([[.75,.33],[.75,.75],[.33,.75]]);
      for(const x of [-.16,.16])line([[x,-.29],[x,.29]]);
    }else if(id==='harvest'){
      line([[0,.83],[0,-.84]]);
      for(const y of [-.56,-.16,.24])for(const sign of [-1,1])line([[0,y+.37],[.43*sign,y+.1],[.52*sign,y-.08]]);
    }else if(id==='flameAce'||id==='foundryBoss'){
      line([[0,-.83],[-.19,-.24],[-.52,-.40],[-.58,.23],[-.23,.58],[.18,.65],[.51,.31],[.32,-.22],[.15,.10],[0,-.83]]);
    }else if(id==='pharaohFalcon'){
      oval(0,0,.35,.53);
      for(const y of [-.43,0,.43])for(const side of [-1,1])line([[.18*side,y],[.55*side,y-.03],[.78*side,y-.24]]);
    }else if(id==='broodQueen'){
      ctx.beginPath();ctx.moveTo(-.69,.43);ctx.quadraticCurveTo(-.56,-.73,.67,-.60);
      ctx.quadraticCurveTo(.54,.55,-.69,.43);ctx.closePath();ctx.stroke();line([[-.74,.62],[.37,-.33]]);
    }
    ctx.restore();
  };

  ctx.save();
  ctx.lineCap='round'; ctx.lineJoin='round';
  // Punch the safe centres through ALL overlapping glints.
  if (c.circles.some(m=>m.hole)) {
    ctx.save();
    ctx.beginPath(); ctx.rect(-16384,-16384,32768,32768);
    for (const m of c.circles) if (m.hole) ellipse(m,m.hole);
    ctx.clip('evenodd');
  }
  for (const m of c.circles) {
    ctx.beginPath(); ellipse(m,m.radius);
    const p=screen(m), edge=project(m.x+m.radius,m.y), range=Math.max(1,Math.hypot(edge.x-p.x,edge.y-p.y));
    const grad=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,range);
    grad.addColorStop(0,colour+'28');
    grad.addColorStop(.70,colour+(t>.8?'59':'35'));
    grad.addColorStop(1,colour+'17');
    ctx.fillStyle=grad; ctx.fill();
    ctx.save();ctx.clip();
    if(c.id==='foundryBoss'||c.id==='pharaohFalcon'){
      for(let n=0;n<16;n++){
        const a=n*TAU/16, rr=m.radius*(.76+.11*Math.sin(n*2.5+c.age*5));
        const q=project(m.x+rr*Math.cos(a),m.y+rr*Math.sin(a));
        if(c.id==='pharaohFalcon'&&n%4===0)icon(c.id,q,Math.min(7,range*.11),bright+'d9');
        else{ctx.beginPath();ctx.arc(q.x,q.y,1.2+(n%3)*.45,0,TAU);ctx.fillStyle=bright+'af';ctx.fill();}
      }
    }else {
      icon(c.id,p,Math.max(2,Math.min(15,range*.37)),bright+'de');
      ctx.beginPath();ellipse(m,m.radius*.78,0,TAU);ctx.strokeStyle=bright+'7a';
      ctx.lineWidth=1;ctx.setLineDash([3,7]);ctx.stroke();ctx.setLineDash([]);
    }
    ctx.restore();
    rim(m,m.radius,bright,t);
    if (c.id==='radarWarden') rim(m,45,green,Math.min(1,c.still*2));
  }
  if (c.circles.some(m=>m.hole)) {
    ctx.restore();
    for (const m of c.circles) if (m.hole) {
      // Do not make the original burning sunspot look safe before it cools.
      const hot=c.id==='pharaohFalcon'&&c.age < (e.skillPhase?3.1:2.6);
      rim(m,m.hole,hot?'#ff9353':green,1);
    }
  }
  for (const {a,b,width} of c.seams) {
    const theta=Math.atan2(b.y-a.y,b.x-a.x);
    const x=-Math.sin(theta)*width*.5, y=Math.cos(theta)*width*.5;
    const corners=[project(a.x+x,a.y+y),project(b.x+x,b.y+y),project(b.x-x,b.y-y),project(a.x-x,a.y-y)];
    ctx.beginPath(); ctx.moveTo(corners[0].x,corners[0].y);
    for (const point of corners.slice(1)) ctx.lineTo(point.x,point.y);
    ctx.closePath();
    ellipse(a,width*.5); ellipse(b,width*.5);
    ctx.fillStyle=colour+(t>.8?'63':'42'); ctx.fill();
    for (const i of [0,2]) {
      thread(corners[i],corners[i+1],'#5134259c',4);
      thread(corners[i],corners[i+1],bright,2,[7,4]);
    }
    const start=screen(a), end=screen(b);
    ctx.lineDashOffset=-c.age*32;
    thread(start,end,bright,2,[4,10]); ctx.lineDashOffset=0;
    const size=Math.hypot(corners[0].x-corners[3].x,corners[0].y-corners[3].y);
    const length=Math.hypot(start.x-end.x,start.y-end.y);
    const count=Math.max(1,Math.min(10,Math.floor(length/26)));
    for(let j=0;j<count;j++){
      const f=(j+.50+.21*Math.sin(c.age*5+j))/count;
      icon(c.id,{x:start.x+(end.x-start.x)*f,y:start.y+(end.y-start.y)*f},
        Math.min(9,size*.30,length/(count*3)),bright+'cf');
    }
    rim(a,width*.43,bright,t); rim(b,width*.43,bright,t);
  }
  if (c.units) for (const unit of c.units) {
    if (unit.dead || !unit.vis || !e.vis) continue;
    const a=screen(e),b=screen(unit);
    thread(a,b,'#254338ba',6);
    thread(a,b,green,3,[6,3]);
    rim(unit,unit.r+7,green,t);
    icon(c.id,b,5,green);
  }
  for (const m of c.buttons) {
    const p=screen(m), ink=c.locked?'#e6acff':green;
    if (c.id==='teddyBear') thread(screen(c.start),p,'#fff7d6dc',2,[6,5]);
    ctx.beginPath(); ellipse(m,m.radius); ctx.fillStyle=ink+'51'; ctx.fill();
    rim(m,m.radius,ink,t);
    const r=Math.max(7,Math.min(14,Math.abs(project(m.x+m.radius*.55,m.y).x-p.x)));
    drawCounterToken(ctx,p.x,p.y,r, c.id,ink,!!c.locked);
  }
  ctx.restore();
}
