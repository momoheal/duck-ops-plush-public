// Small keepsakes around the room, drawn through the same instanced felt batches as the furniture.
// Coordinates are in the prop's frame; height is the third coordinate.
type Shape = 'plushPanel' | 'plushRound' | 'plushCanopy' | 'drum' | 'horizontalDrum';
type Draw = (shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, pitch?: number, opacity?: number, roll?: number) => void;
type Shadow = (width: number, depth: number) => void;

const cream='#fff0cc', honey='#ffc362', berry='#c73e55', coral='#ed7a73', mint='#7cc5ab',
  pine='#287265', petrol='#30596c', ink='#382b3b', cinnamon='#b87753', biscuit='#edb887';
const baubles = [berry, '#fce298', '#71c2d7', coral, cream, '#df6687'];
// Broadest skirt first. Each row's larger scallops sit behind the ornaments, not in front of them.
const tiers = [
  [74, 55, 10, '#246252', '#2d7a5c'],
  [61, 91, 9, '#267460', '#34926b'],
  [46, 124, 8, '#348764', '#4b9d76'],
  [30, 154, 6, '#459775', '#62b183'],
] as const;

function fir(p: Draw, shadow: Shadow) {
  shadow(156, 140);
  p('drum',0,0,2,166,4,160,cream);
  p('drum',0,0,4,156,4,150,berry);
  p('drum',0,0,19,29,31,29,cinnamon);
  for (let t=0;t<tiers.length;t++) {
    const [r,z,n,base,leaf] = tiers[t];
    p('plushCanopy',0,0,z+8,1.67*r,.92*r+21,1.67*r,base);
    for (let i=0;i<n;i++) {
      const a=(i+t*.42)*2*Math.PI/n, x=Math.sin(a), y=Math.cos(a);
      // Tip the stuffed scales down and out; rotate the next tier to stagger the seams.
      p('plushRound',x*.60*r,y*.60*r,z,.65*r,.88*r+19,.63*r,leaf,
        -Math.atan2(.72*y,1),1,Math.asin(.584*x));
      if (y<-.42) continue;
      const size=10+r*.062, bx=x*(r+1), by=y*(r+1);
      p('drum',bx,by,z-5,5,7,5,honey);
      p('plushRound',bx,by,z-12,size,size+1,size,baubles[(i+2*t)%baubles.length]);
      p('plushRound',bx-size*.21,by+size*.34,z-9,3.5,4,3.5,cream);
    }
    // A strand of soft gold beads between the baubles. No point lights.
    const count = Math.ceil(r*.37);
    for (let i=0;i<=count;i++) {
      const a=Math.PI*(i/count-.5), wave=Math.cos(n*a-t*.84*Math.PI);
      const radius=r*(.93+.045*wave);
      p('plushRound',Math.sin(a)*radius,Math.cos(a)*radius,z+4+3.3*wave,
        5.6,5.6,5.6,i%3 ? honey : cream);
    }
  }
  // The felt star leans a hair to the left, as in the wish exchange.
  const tilt=-.56, lean=-.105;
  for (let i=0;i<5;i++) {
    const a=i*2*Math.PI/5+lean, h=13*Math.cos(a);
    p('plushCanopy',13*Math.sin(a),h*Math.sin(tilt),194+h*Math.cos(tilt),
      13,23,12,'#ffca48',tilt,1,-a);
  }
  p('plushRound',0,2,195,26,26,15,'#ffda6f',tilt);
  for (const s of [-1,1]) {
    p('plushRound',s*5,8,201,3.4,4,3.2,ink,tilt);
    p('plushRound',s*7,9,197,5,3,2.8,coral,tilt);
    // Knotted ribbon and two folds, held against the topmost tier.
    p('plushRound',s*9,26,157,23,17,12,berry,tilt,1,.23*s);
    p('plushPanel',s*7,30,145,10,18,6,berry,tilt,1,.28*s);
    p('plushRound',s*8,32,159,8,4,3,coral,tilt,1,.24*s);
  }
  p('plushRound',0,10,198,5,3.4,4,'#dc793e',tilt);
  p('plushRound',0,33,155,13,13,12,honey);
  // Mini gift parcels tied to the skirt, deliberately smaller than interactive crates.
  for (const [x,y,h,box,ribbon] of [[-45,48,20,mint,cream],[31,58,25,berry,honey],[57,38,15,honey,berry]] as const) {
    p('plushPanel',x,y,6+h/2,31,h,26,box);
    p('plushPanel',x,y,6+h/2,6,h+2,28,ribbon);
    p('plushPanel',x,y,6+h,32,3,5,ribbon);
    for (const s of [-1,1]) p('plushRound',x+s*5,y,10+h,12,6,7,ribbon,0,1,s*.4);
  }
}

// A bitten, chocolate-chip "ticket" on the rails. Overlapping short strips
// create a true missing bite at the right rim without cutting the floor texture.
function cookieTicket(p: Draw) {
  const x=144;
  for (const [y,lo,hi] of [[-14,-10,10],[-9,-15,15],[-4,-17,7],[1,-17,5],[6,-16,10],[11,-13,13],[15,-7,7]]) {
    p('plushPanel',x+(lo+hi)/2,y,4,hi-lo,8,7.5,'#d79957');
    p('plushPanel',x+(lo+hi)/2,y,7,hi-lo-1,4.5,7.3,'#f2bc76');
  }
  for(const [dx,y] of [[-6,-10],[4,-9],[-11,0],[-1,2],[-3,11],[6,9]])
    p('plushRound',x+dx,y,9.5,5,3,5,'#794235');
  p('plushPanel',x+13,-3,2.8,5,5,6,biscuit);
  p('plushPanel',x+18,3,2,4,4,3,cinnamon);
}

function train(p: Draw, shadow: Shadow) {
  shadow(226,58);
  p('plushPanel',-15,0,12,133,6,9,cinnamon);
  for (const [x,w,body] of [[-80,54,mint],[-18,54,honey],[62,86,berry]] as const) {
    p('plushPanel',x,0,18,w,11,39,body);
    if (x<0) {
      p('plushPanel',x,0,27,w-2,16,37,body);
      p('plushPanel',x,0,36,w,5,39,cream);
      for (let i=-2;i<=2;i++) p('plushRound',x+8*i,18.9,29,4.2,2.5,2.3,cream);
    }
    for (const s of [-1,1]) for (const side of [-1,1]) {
      const axle=x+s*(w*.5-14);
      p('horizontalDrum',axle,side*19,11,22,22,7,petrol);
      if (side>0) {
        p('horizontalDrum',axle,23,11,14,14,4,honey);
        p('horizontalDrum',axle,25,11,7,7,3,berry);
      }
    }
  }
  // Felt building blocks in the rear, referred to if the castle came first.
  for (const s of [-1,1]) {
    const x=-80+11*s;
    p('plushPanel',x,0,46,20,22,23,s===1?coral:petrol,0,1,s*.13);
    p('plushPanel',x,10,47,13,12,4,cream,0,1,s*.13);
    p('plushRound',x,12,47,7,7,4,s===1?berry:pine);
    p('drum',x-s,0,58,11,4,11,s===1?honey:mint,0,1,s*.13);
  }
  p('plushPanel',42,0,38,36,37,36,berry);
  p('plushPanel',42,18,44,25,19,4,cream);
  p('plushPanel',42,20,44,19,14,3,petrol);
  p('plushPanel',42,22,44,3,14,2,honey);
  p('plushPanel',42,0,58,47,5,46,honey);
  p('plushPanel',42,0,63,46,9,45,pine);
  for(let i=-2;i<=2;i++)p('plushRound',42+i*7,16,67,4,2.8,2.4,cream);
  p('plushPanel',42,-2,68,27,4,23,'#49917b');
  p('plushPanel',42,-2,70,19,2,15,petrol);
  p('drum',81,0,35,30,45,30,petrol,0,1,Math.PI/2);
  for (const x of [67,99]) p('drum',x,0,35,32,5,32,honey,0,1,Math.PI/2);
  p('plushRound',104,0,35,12,22,22,cream);
  p('plushRound',73,0,50,15,17,16,honey);
  p('drum',89,0,56,13,22,13,berry);
  p('drum',89,0,63,17,6,17,coral);
  p('drum',89,0,67,21,7,21,honey);
  p('drum',89,0,71,13,2,13,ink);
  p('plushPanel',105,0,16,15,10,45,coral);
  p('plushPanel',62,25,11,57,4,4,cream);
  for (const x of [33,91]) p('horizontalDrum',x,27,11,6,6,4,berry);
  cookieTicket(p);
}

function pony(p: Draw, shadow: Shadow) {
  shadow(124,53);
  for (const side of [-1,1]) {
    const y=side*17;
    // Paired curved rocker rails and contrasting booties on each foot.
    // Segments follow a shallow arc. Round end caps share the rail's tangent.
    for(let i=-3;i<=3;i++) {
      const x=i*18;
      p('plushPanel',x,y,5+x*x*.0035,22,9,10,petrol,0,1,Math.atan(.007*x));
    }
    for (const end of [-1,1]) {
      p('plushRound',end*64,y,19,12,12,11,honey);
      if(side>0)p('plushRound',end*64,y+5,19,6,6,4,berry);
      p('plushPanel',end*28,y,28,13,42,13,biscuit,0,1,end*.24);
      p('plushPanel',end*32,y,14,16,12,15,cinnamon);
    }
  }
  p('plushRound',0,0,48,85,40,45,biscuit);
  p('plushRound',0,0,55,56,27,51,pine);
  p('plushPanel',0,20,52,42,25,11,berry,.28);
  p('plushRound',0,0,63,48,15,49,honey);
  p('plushRound',0,0,67,40,11,43,'#db6c55');
  for(const x of [-15,-8,8,15])p('plushRound',x,24,48,4,2.5,4,cream);
  p('plushRound',0,26,51,12,12,4,honey);
  p('plushRound',0,28,51,6,6,3,cream);
  p('plushPanel',-35,0,66,29,57,30,biscuit,0,1,.4);
  p('plushRound',-46,0,89,42,35,35,biscuit);
  p('plushRound',-62,0,80,34,25,30,cream);
  for (const y of [-9,9]) p('plushRound',-45,y,106,11,21,10,cinnamon,0,1,.18);
  p('plushRound',-52,15,92,7,8,5,ink);
  p('plushRound',-46,16,85,11,6,5,coral);
  p('plushRound',-53,17,94,2,2,2,cream);
  p('plushRound',-70,12,83,4,4,3,cinnamon);
  p('plushRound',-59,0,84,8,28,33,berry,0,1,.32);
  p('horizontalDrum',-36,0,79,6,6,57,honey);
  // Layered locks taper toward the shoulder and curl at the tail.
  for (let i=0;i<5;i++) {
    p('plushRound',-36+i*5,0,103-i*7,21-i,18,30-i,petrol,0,1,.4);
    p('plushRound',-32+i*5,9,105-i*7,13,12,10,'#447b86',0,1,.52);
  }
  p('plushRound',42,0,55,23,23,21,petrol);
  p('plushRound',50,0,49,20,30,19,petrol,0,1,.56);
  p('plushRound',59,0,36,19,24,17,petrol,0,1,.98);
  p('plushRound',63,0,43,12,18,13,'#467c84',0,1,.95);
  p('plushRound',44,1,54,10,23,24,berry,0,1,.6);
}

function rabbit(p: Draw, shadow: Shadow) {
  shadow(80,60);
  p('plushRound',0,0,33,58,61,46,cream);
  p('plushRound',0,15,34,38,45,19,'#ffc8ac');
  for (const s of [-1,1]) {
    p('plushRound',s*24,4,37,19,40,20,cream,0,1,-s*.4);
    p('plushRound',s*20,16,14,28,25,36,cream);
    p('plushRound',s*20,31,17,16,15,9,coral);
    const a=s>0?-.25:.47;
    p('plushRound',s*23,-5,110,21,65,19,cream,0,1,a);
    p('plushRound',s*23,2,111,12,48,9,'#ef9893',0,1,a);
  }
  p('plushRound',0,0,68,72,59,56,cream);
  for (const s of [-1,1]) {
    p('plushRound',s*14,24,75,7,8,6,ink);
    p('plushRound',s*14-1,26,77,2.3,2.3,2.3,cream);
    p('plushRound',s*21,22,68,11,6,5,'#ee938b');
    p('plushRound',s*4,27,66,11,10,7,'#ffe1b7');
    p('plushRound',s*10,25,47,23,13,15,pine,0,1,s*.4);
  }
  p('plushRound',0,31,70,8,6,6,berry);
  p('plushRound',0,30,48,11,12,10,honey);
}

export function drawChristmasCorner(kind: string, p: Draw, shadow: Shadow): boolean {
  switch (kind) {
    case 'bedroom_xmas_tree': fir(p,shadow); return true;
    case 'bedroom_toy_train': train(p,shadow); return true;
    case 'bedroom_rocking_horse': pony(p,shadow); return true;
    case 'bedroom_bunny': rabbit(p,shadow); return true;
    default: return false;
  }
}

