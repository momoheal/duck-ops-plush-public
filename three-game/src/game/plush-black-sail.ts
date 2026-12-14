import type { Game } from './game';

type HullPiece = 'block' | 'plushPanel' | 'round' | 'drum';
type Place = (shape: HullPiece, x: number, y: number, z: number, w: number, h: number, d: number, color: string,
  yaw?: number, pitch?: number, roll?: number) => void;

const ink = '#30233e', brass = '#efaa44', butter = '#ffe087', cream = '#fff1cc',
  coral = '#eb5158', berry = '#952f50', felt = '#302a50', ocean = '#28899a', aqua = '#78e2ce';

/**
 * Black Sail is a fabric toy; the hull, seams and face are placed in the same
 * instanced felt batches as the island. Origin, waterline, bob and opacity
 * belong to the renderer. This layer never updates encounter or physics state.
 */
export function stampBlackSail(place: Place, time: number, zoom: number) {
  const close = zoom >= .78;
  const pad = (x:number,y:number,z:number,w:number,h:number,d:number,c:string,r=0) =>
    place('plushPanel',x,y,z,w,h,d,c,0,0,r);
  const dot = (x:number,y:number,z:number,w:number,h:number,d:number,c:string) =>
    place('round',x,y,z,w,h,d,c);
  const cord = (x1:number,z1:number,x2:number,z2:number,y:number,size:number,color:string) =>
    pad((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1)+.5,size,size,color,Math.atan2(z2-z1,x2-x1));

  // Rounded keel, stepped sheer, padded honey-coloured rim and cherry-red stripe.
  dot(0,0,10,146,38,66,'#582e41');
  pad(-1,0,19,134,27,61,'#87404a');
  pad(-1,0,23,139,20,65,'#b95445');
  pad(0,0,31,144,10,68,'#64354b');
  pad(0,0,34,145,7,69,brass);
  pad(0,0,36,134,6,60,'#f5bd76');
  for (const side of [-1,1]) {
    pad(side*58,0,28,34,23,54,'#ae4b43',side*.4);
    pad(side*59,0,38,37,6,55,brass,side*.4);
    if (close) for (let i=-1;i<=1;i++) pad(side*59,12*i,40,33,2,8,'#ffe1a4',side*.4);
  }
  // Four padded portholes and their embroidered reflections.
  for (const x of [-38,-13,12,37]) {
    dot(x,32,23,16,16,7,ink);
    dot(x,34,24,14,14,7,brass);
    dot(x,36,25,10,10,6,'#19405b');
    if (close) dot(x-1,38.6,27,4.6,3,2,aqua);
  }
  for (const x of [-50,-25,0,25,50]) dot(x,33,33,4,4,4,butter);

  // Little wheelhouse and a luminous lantern tucked under the teal awning.
  pad(-49,0,48,34,23,42,'#66314b');
  pad(-49,0,59,40,8,48,'#225365');
  pad(-49,-1,62,38,5,47,ocean);
  for(const x of [-58,-47,-36]) {
    pad(x,21,49,8,12,4,'#f89451');
    pad(x,23,50,5,9,2,butter);
    if (close) pad(x,23,50,7,1.5,2,'#975441');
  }
  pad(-60,0,68,7,18,9,ink);
  pad(-60,0,76,11,5,13,coral);
  // A rosy-striped little sail tilted into the breeze behind the main one.
  pad(-47,-13,76,4.6,65,5,'#914753');
  pad(-47,-14,103,37,4,5,brass,.13);
  for(let i=0;i<5;i++) {
    const x=-60+i*7;
    place('plushPanel',x,-11,87+(i-2)*.8,8.5,30,8,i%2?cream:coral,0,-.34,-.1);
  }
  dot(-47,-13,108,8,8,8,butter);

  // Ship rigging lies behind the dark sail. Colourful triangular fabric ties.
  cord(-5,121,-65,60,-16,2.6,'#60394a');
  cord(-4,122,67,48,-15,2.6,'#60394a');
  for(let i=0;i<4;i++){
    const x=35+i*7;
    const z=122-(x+4)*74/71;
    const cloth=[coral,butter,aqua,coral][i];
    pad(x,-14,z-3,8,9,4,cloth,-.77);
    pad(x+1,-14,z-6,5,6,3,cloth,-.77);
  }

  pad(-4,-7,78,6,100,6,'#693951');
  // The pennant trails horizontally so it reads above the sail at raid zoom.
  const wave = Math.sin(time*3.4)*2.3;
  pad(-4,-7,131,5,22,5,'#834755');
  dot(-4,-7,143,8,8,8,butter);
  pad(5,-7,134,18,12,5,coral,.02);
  pad(18,-7,135+wave*.4,14,11,4,coral,.12+wave*.06);
  for(const side of [-1,1]) pad(28,-7,135+wave+side*3,11,5,3,coral,side*.21+wave*.08);
  dot(4,-4,135,5,5,2,cream);
  pad(-3,-8,118,83,5,6,brass);
  for(const s of [-1,1])dot(-3+s*41,-8,118,8,8,8,butter);

  // The patchwork badge now tilts up to face the orthographic camera. All
  // appliqué positions, including the eyes, share this exact local frame.
  const pitch=-.52, c=Math.cos(pitch), s=Math.sin(pitch);
  const face = (shape:HullPiece, u:number,v:number,depth:number,w:number,h:number,d:number,color:string,roll=0) =>
    place(shape,u-3,4+s*v+c*depth,85+c*v-s*depth,w,h,d,color,0,pitch,roll);
  const patch = (u:number,v:number,n:number,w:number,h:number,d:number,color:string,r=0) =>
    face('plushPanel',u,v,n,w,h,d,color,r);
  const button = (u:number,v:number,n:number,w:number,h:number,d:number,color:string,r=0) =>
    face('round',u,v,n,w,h,d,color,r);
  patch(0,2,0,75,64,13,ink);
  patch(0,2,2,73,62,13,'#e2a359');
  patch(0,2,4,69,59,12,felt);
  // Quilted folds and arced stitch line, selectively omitted at tiny sizes.
  for (const side of [-1,1]) {
    patch(28*side,2,8,7,49,4,'#41365e',-.055*side);
    if(close) for(let i=-2;i<3;i++)patch(side*29,i*8+1,10,1.25,4,1,cream,-.08*side);
  }
  if(close) for(const side of [-1,1])for(let i=-2;i<=2;i++)
    patch(i*7,2+side*(25-i*i*.25),10,4.1,1.15,1,cream,-side*i*.06);

  // Playful pirate duck medallion: bandana, glint, chubby cheeks and eyepatch.
  button(0,-2,11,39,34,8,cream);
  button(-13,-5,13,12,13,4,cream);
  button(13,-5,13,12,13,4,cream);
  button(-8,0,15.1,4.6,6,2,ink);
  if(close)button(-8.6,1.4,16,1.8,1.8,.8,'#ffffff');
  button(-13,-5,15,6.5,3.5,1.6,'#ff9690');
  patch(9,2,15,20,3,2,ink,.39);
  button(8,0,16,12,12,4,ink);
  if(close)patch(7,1,18,4,1.5,1,'#655078',.4);
  button(0,-8,16,17,9,4,'#e97438');
  button(0,-6.7,17.7,18,6,4,'#ffb443');
  button(-2,12,13,34,16,6,coral,.13);
  patch(0,9,16,35,5,3,berry,.12);
  button(17,12,15,10,8,5,coral);
  patch(20,16,14,11,5,3,coral,.65);
  if(close)for (const [u,v] of [[-10,13],[0,15],[8,16]])button(u,v,16,3,3,1.6,cream);
  // Two tiny golden star-shaped patches.
  for(const side of [-1,1]){
    const u=side*22,v=side>0?6:-15;
    button(u,v,11,2.6,9,2,butter);
    button(u,v,11,7.5,2.6,2,butter);
  }

  // A raised toy helm on the foredeck, with rounded handles and a brass hub.
  // This is a silhouette detail, not an interactive control.
  if(close) for(const y of [6,15,24]) pad(0,y,39.05,61,.7,1.2,'#d68454');
  pad(-4,17,44,5,15,6,'#7d3b41');
  const wheel = (shape:HullPiece,u:number,v:number,n:number,w:number,h:number,d:number,color:string,r=0) =>
    place(shape,u-4,22+s*v+c*n,47+c*v-s*n,w,h,d,color,0,pitch,r);
  for(let i=0;i<3;i++)wheel('plushPanel',0,0,0,24,2.4,3,'#723342',i*Math.PI/3+.12);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    wheel('plushPanel',8*Math.cos(a),8*Math.sin(a),1,3,8,3,'#a34940',a);
  }
  if(close) for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.12;
    wheel('round',11*Math.cos(a),11*Math.sin(a),1,3,3,3,'#8b3a3d');
  }
  wheel('round',0,0,2,7,7,4,brass);
  wheel('round',0,0,3.5,4,4,3,'#ffe9a4');

  // Raised bow figurehead and fabric safety ring. Keep the front silhouette
  // low to leave the encounter's animated warning and status strip unobscured.
  pad(58,-2,47,23,18,22,coral,.1);
  dot(62,-1,61,29,30,28,'#ffd353');
  dot(73,7,59,18,8,12,'#ff8a3b');
  dot(66,11,65,4.3,5,3.4,ink);
  dot(61,12,61,6,3.5,2,'#ff8c7b');
  dot(58,-1,75,26,9,23,ocean);
  dot(58,0,80,7,6,7,brass);
  const lanternY=26+Math.sin(time*2.8);
  for(const edge of [-1,1]) {
    const x=edge*59;
    pad(x,lanternY-2,44,4,19,4,ink);
    dot(x,lanternY,44,10,13,9,'#ed7839');
    dot(x,lanternY+3,45,8,10,7,butter);
    pad(x,lanternY,51,10,3,10,ink);
  }
  dot(43,15,43,28,23,24,'#293455');
  dot(45,21,46,22,21,15,brass);
  dot(45,25,46,15,14,13,ink);

  // A few foam scallops, never a full ring that could be read as a warning.
  for (const side of [-1,1]) for(let i=0;i<4;i++) {
    const x = side*(65+i*5), y=18-i*7, k=1+Math.sin(i*1.4+time*2.3)*.12;
    dot(x,y,1.8,15*k,4,12*k,i%2?'#bce7db':'#e3f6de');
  }
}

/** Only used on the Canvas fallback, never on the WebGL HUD overlay. */
export function paintBlackSail(ctx:CanvasRenderingContext2D, ship:NonNullable<Game['pirateShip']>, time:number) {
  if (ship.sunk >= 1) return;
  const egg=(x:number,y:number,w:number,h:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);ctx.fill();
  };
  const pad=(x:number,y:number,w:number,h:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,Math.min(5,w/3,h/3));ctx.fill();
  };
  ctx.save();
  ctx.translate(ship.x,ship.y);
  ctx.globalAlpha *= 1-ship.sunk;
  ctx.translate(0,2*Math.sin(time*2.8)+ship.sunk*65);
  egg(0,1,154,68,'#633143');egg(0,-3,146,60,brass);egg(0,-4,132,51,'#c96d48');
  pad(-46,-6,37,32,ink);pad(-46,-11,41,20,ocean);
  for (const x of [-56,-45,-34]) pad(x,-8,6,10,butter);
  for(const x of [-37,-12,13,38]){egg(x,20,14,13,brass);egg(x,20,9,9,ink);}
  pad(-3,-36,5,71,ink);pad(10,-68,27,10,coral);
  pad(-3,-35,77,53,brass);pad(-3,-35,73,49,felt);
  ctx.strokeStyle=cream;ctx.lineWidth=1.2;ctx.setLineDash([4,4]);ctx.strokeRect(-34,-55,62,40);ctx.setLineDash([]);
  egg(-3,-35,35,29,cream);egg(-11,-36,5,6,ink);egg(5,-36,11,11,ink);
  egg(-3,-29,16,7,'#ffa343');pad(-4,-47,33,7,coral);egg(15,-48,8,8,coral);
  egg(58,-9,27,26,'#ffd353');egg(68,-5,15,7,'#ff8a3b');egg(61,-12,4,5,ink);egg(54,-20,22,9,ocean);
  egg(-4,-1,18,18,'#783046');egg(-4,-1,12,12,brass);
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(-4,-1);ctx.rotate(.12+i*Math.PI/3);pad(0,0,23,2.2,'#783046');ctx.restore();
  }
  egg(-4,-1,6,6,butter);
  if(ship.hp>0){
    ctx.fillStyle=ink; ctx.fillRect(-54,35,108,6);
    ctx.fillStyle='#ff876b'; ctx.fillRect(-52,36,104*ship.hp/ship.maxHp,4);
  }
  ctx.restore();
  if(ship.puff&&ship.puff.duration>0){
    const p=ship.puff;
    ctx.save();ctx.fillStyle='rgba(254,113,69,.25)';ctx.strokeStyle='#ff813f';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(p.x,p.y,54,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#fff3c2';ctx.beginPath();ctx.arc(p.x,p.y,54,0,Math.PI*2*(1-p.left/p.duration));ctx.stroke();ctx.restore();
  }
}
