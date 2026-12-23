import type { WaterPiece } from './water-shore';

type Stamp = (
  shape:'drum'|'ring'|'distantRound'|'plushRound'|'distantBlock',
  u:number,v:number,z:number,w:number,h:number,d:number,tint:string,
  yaw?:number,alpha?:number,pitch?:number,roll?:number,
)=>void;

const TAU = Math.PI * 2;
const cream='#f5ddad', shade='#976449';
const basinStitches=Array.from({length:16},(_,i)=>{
  const a=i*TAU/16,cos=Math.cos(a),sin=Math.sin(a);
  return { u:cos*37,v:sin*31,yaw:Math.atan2(31*cos,-37*sin),colour:i%2?'#fff2d1':'#cf9a69' };
});
const jetDirections=Array.from({length:4},(_,j)=>{
  const a=(j+.5)*Math.PI/2;
  return {cos:Math.cos(a),sin:Math.sin(a),delay:j*.09};
});

function line(c:CanvasRenderingContext2D,colour:string,width:number,dashes:number[]=[]){
  c.lineWidth=width;c.lineCap='round';c.strokeStyle=colour;c.setLineDash(dashes);c.stroke();c.setLineDash([]);
}

/** Static appliqué on the existing Duck Town water atlas, never another surface or draw. */
export function paintTownLake(c:CanvasRenderingContext2D,water:readonly WaterPiece[]){
  if(!water.length)return;
  c.save();
  try {
    c.beginPath();
    for(const q of water){
      if(q.w&&q.h)c.rect(q.x-q.w/2,q.y-q.h/2,q.w,q.h);
      else{c.moveTo(q.x+q.r,q.y);c.arc(q.x,q.y,q.r,0,TAU);}
    }
    c.clip();
    // A broad cloth sheen rather than a glossy reflection. Fade from the
    // sewing-room window side across the existing physically shaded depth bands.
    const sheen=c.createLinearGradient(380,248,743,568);
    sheen.addColorStop(0,'rgba(238,217,148,.19)');
    sheen.addColorStop(.43,'rgba(124,211,191,.07)');
    sheen.addColorStop(1,'rgba(23,41,67,.12)');
    c.fillStyle=sheen;c.fillRect(327,196,478,394);

    // A diagonally scattered series of tufted satin-stitch ripples. Layer
    // shadow then highlight so they read as sewn into felt, not glowing foam.
    const ripples=[
      [508,322,38],[551,291,31],[601,326,53],[667,363,36],
      [420,421,30],[455,452,28],[508,470,52],[560,494,40],
      [594,452,37],[665,515,41],[712,452,50],[755,412,30],
    ];
    for(const [x,y,length] of ripples){
      c.beginPath();c.moveTo(x-length/2,y);
      c.quadraticCurveTo(x,y+length*.30,x+length/2,y-2);
      line(c,'rgba(27,76,89,.55)',3.7);
      line(c,'rgba(188,225,202,.59)',1.9,[4.2,3.7]);
    }

    // Existing boat centre is (540,400). Embroider its wake on the atlas
    // inside the stationary water shape; leave a gap around the hull silhouette.
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(540+side*23,369);
      c.bezierCurveTo(540+side*37,391,540+side*31,436,540+side*52,453);
      line(c,'rgba(36,85,98,.58)',3.9);
      line(c,'rgba(199,224,200,.64)',2.2,[6,4.5]);
    }
    c.beginPath();c.moveTo(503,461);c.quadraticCurveTo(544,472,575,459);
    line(c,'rgba(158,211,194,.55)',1.8,[4.3,4.8]);

    // Small felt-leaf/flower details sit deep in water and are deliberately
    // lower contrast than pickup and objective icons; nothing on walkable land.
    for(const [x,y,r,angle,bloom] of [[462,510,17,.36,1],[487,527,12,-.73,0],[475,492,10,1.5,0],[665,410,14,-1.1,0],[683,423,12,.56,1]]){
      c.save();c.translate(x,y);c.rotate(angle);
      const leaf=()=>{
        c.beginPath();c.moveTo(0,0);c.ellipse(0,0,r,r*.73,.04,.37,TAU-.41);c.closePath();
      };
      c.translate(2,3);leaf();c.fillStyle='#254c528f';c.fill();c.translate(-2,-3);
      leaf();c.fillStyle=bloom?'#729c6c':'#5c8a66';c.fill();line(c,'#b7c68f',1.4);
      c.beginPath();c.moveTo(-r*.68,0);c.quadraticCurveTo(-r*.20,-r*.35,r*.20,-r*.13);
      line(c,'#bfd398c0',1.1,[2.3,2]);
      if(bloom){
        for(const col of ['#9c6a71','#eab89a']){
          c.beginPath();
          for(let i=0;i<5;i++){
            const a=i*TAU/5;const u=Math.cos(a)*4.3-2,v=Math.sin(a)*3-2+(col==='#9c6a71'?1.9:0);
            c.moveTo(u+3,v);c.ellipse(u,v,3,2,a,0,TAU);
          }
          c.fillStyle=col;c.fill();
        }
        c.beginPath();c.ellipse(-2,-2,2.2,1.5,0,0,TAU);c.fillStyle='#e6be76';c.fill();
      }
      c.restore();
    }
  } finally { c.restore(); }
}

/**
 * Replace only the existing square fountain, in its original 84×72 envelope.
 * Same shared geometry pools and animated ripple timing. No map state writes.
 */
export function townFountain(prop:{ kind:string,x:number,y:number },t:number,p:Stamp){
  if(prop.kind!=='fountain'||prop.x!==1875||prop.y!==1415)return false;
  p('drum',0,0,3,84,6,72,'#65574a');
  p('drum',0,0,9,78,8,66,'#397b78');
  p('drum',0,0,13,82,4,70,shade);
  p('drum',0,0,15,80,3,68,cream);
  p('drum',0,0,16,68,2.2,56,'#3f848f');
  p('drum',0,0,17.1,60,1.6,49,'#54a6ab');
  // Round piping and printed running stitches follow the edge, not the ground.
  for(const {u,v,yaw,colour} of basinStitches)p('distantBlock',u,v,17.2,4.4,1.35,1.55,colour,yaw);
  const cycle=t*.62+(prop.x%97)/97;
  for(const delay of [0,.5]){
    const phase=(cycle+delay)%1;
    const d=23+phase*35;
    p('ring',0,0,18.3,d,1.8,d*.79,'#c5e8d9',0,(1-phase)*.78);
  }
  // A plush ceremonial duck sits on a stitched bobbin, the town seal.
  p('drum',0,0,20,23,10,21,'#82483f');
  p('drum',0,0,24,25,3,22,cream);
  p('plushRound',0,2,30,21,12,22,'#eab649');
  p('plushRound',0,8,37,14,13,13,'#ffdb78');
  p('plushRound',0,14,34,8.5,3,6,'#df8547');
  for(const s of [-1,1]){
    p('distantRound',s*3.2,12,39,1.9,2.15,1.9,'#41322a');
    p('distantRound',s*8.4,3.5,30.2,7.8,4.8,11,'#d89e50',s*.25);
  }
  for(const jet of jetDirections)for(const delay of [0,.34,.68]){
    const s=(cycle*2+delay+jet.delay)%1, reach=9+s*17;
    p('distantRound',jet.cos*reach,jet.sin*reach,23-s*6+35*s*(1-s),2.9-s,3.9-s,2.9-s,'#c4ebe1',0,.85-s*.24);
  }
  return true;
}
