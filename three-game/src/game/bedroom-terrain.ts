import { BEDROOM_RUGS } from './bedroom-map';

const TAU=Math.PI*2;
function star(c:CanvasRenderingContext2D,x:number,y:number,r:number,rot=0) {
  c.beginPath();
  for(let i=0;i<10;i++){
    const a=Math.PI*(i/5-.5)+rot,d=i%2?r*.44:r;
    c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
  }
  c.closePath();
}
function wash(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string,amount:number,a=0) {
  c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
  const g=c.createRadialGradient(0,0,.06,0,0,1);
  g.addColorStop(0,'rgba('+color+','+amount+')');
  g.addColorStop(.51,'rgba('+color+','+(amount*.6)+')');
  g.addColorStop(1,'rgba('+color+',0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function rounded(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number) {
  c.beginPath();c.roundRect(x,y,w,h,r);
}


// Flat appliqués are baked once on the terrain texture. Neither motif is a
// new obstacle or a route marker. The rails use the train's local frame.
function nurseryAppliques(c:CanvasRenderingContext2D) {
  c.save();c.translate(465,1080);c.rotate(-.08);c.lineCap='round';
  const point=(x:number,side:number)=>{
    const end=x>163?x-163:x< -137?x+137:0,a=Math.atan(-.012*end);
    return [x-side*Math.sin(a),-.006*end*end+side*Math.cos(a),a] as const;
  };
  for(let i=-12;i<=15;i++){
    const [x,y,a]=point(i*18,0);
    c.save();c.translate(x,y);c.rotate(a);
    rounded(c,-4,-25,12,53,4);c.fillStyle='rgba(79,47,47,.35)';c.fill();
    rounded(c,-5,-27,10,53,4);c.fillStyle=i%2?'#ad6d59':'#b8785d';c.fill();
    c.strokeStyle='#d59671';c.lineWidth=1.4;c.stroke();
    c.restore();
  }
  for(const side of [-18,18]){
    c.beginPath();
    for(let x=-221;x<=275;x+=2){
      const [u,v]=point(x,side);c.lineTo(u,v);
    }
    c.strokeStyle='#705061';c.lineWidth=9;c.stroke();
    c.strokeStyle='#dfb87e';c.lineWidth=5;c.stroke();
    c.setLineDash([4,10]);c.strokeStyle='#ffe0a9';c.lineWidth=2;c.stroke();c.setLineDash([]);
  }
  c.restore();

  c.save();c.translate(1250,355);
  // Keep the threshold low and straight so the doorway and chest read clearly.
  rounded(c,-100,-71,200,153,10);c.fillStyle='#7b5975';c.fill();
  rounded(c,-89,-65,178,139,10);c.fillStyle='#966f86';c.fill();
  rounded(c,-38,-58,76,184,9);c.fillStyle='#743c57';c.fill();
  rounded(c,-35,-58,70,181,8);c.fillStyle='#d9ac7e';c.fill();
  rounded(c,-30,-54,60,172,7);c.fillStyle='#a94b60';c.fill();
  c.setLineDash([4,5]);c.lineWidth=1.6;c.strokeStyle='#ebbc93';c.stroke();c.setLineDash([]);
  for(const side of [-1,1])for(const dy of [-23,22]) {
    star(c,side*65,dy,9,side*.27);c.fillStyle='#d5a688';c.fill();
  }
  star(c,0,84,16);c.fillStyle='#eabe84';c.fill();
  c.lineWidth=2;c.strokeStyle='#e9c29c';
  for(let x=-30;x<=30;x+=5){
    c.beginPath();c.moveTo(x,121);c.lineTo(x+1,129+x%3);c.stroke();
  }
  c.restore();
  // Contact under the desk, bed, chair and loose gifts is hand-shaped rather
  // than cast from another shadow pass. Leave the under-bed lane navigable.
  for(const [x,y,w,h] of [[370,347,203,128],[745,295,151,95],[789,435,77,60],[949,365,72,60],[1406,571,79,63]])
    wash(c,x+5,y+5,w,h,'66,39,55',.36);
  for(const [x,y] of [[240,808],[649,545],[879,878],[1473,826],[1392,418],[1055,219]]){
    rounded(c,x-34,y-29,80,69,11);c.fillStyle='rgba(78,47,59,.20)';c.fill();
  }
  wash(c,1515,284,187,173,'255,212,124',.52);
}

export function paintBedroom(c:CanvasRenderingContext2D,w:number,h:number) {
  c.save();
  const dye=['#a9705d','#b47b62','#bc896c','#aa755e','#c18e71','#b17c68','#c39576'];
  for(let row=0;row*54<h;row++) {
    const y=row*54;
    for(let i=-1;i<w/238+1;i++){
      const x=i*238+(row%3)*79;
      // A soft saw-cut fabric plank with a raised, warm seam and an
      // asymmetric grain. All the fabric loft is baked, not new draw calls.
      c.fillStyle='#946252';c.fillRect(x,y,238,54);
      rounded(c,x+1,y+.8,236,52.2,4.2);
      c.fillStyle=dye[((row*17+i*11)%7+7)%7];c.fill();
      const nap=c.createLinearGradient(x,y,x+14,y+54);
      nap.addColorStop(0,'rgba(255,225,183,.34)');
      nap.addColorStop(.14,'rgba(255,223,180,.12)');
      nap.addColorStop(.47,'rgba(255,218,171,0)');
      nap.addColorStop(.84,'rgba(93,51,47,.03)');
      nap.addColorStop(1,'rgba(80,44,49,.28)');
      c.fillStyle=nap;c.fill();
      c.lineWidth=1.9;c.strokeStyle='rgba(255,211,164,.40)';
      c.beginPath();c.moveTo(x+7,y+2.6);c.lineTo(x+230,y+2.6);c.stroke();
      const bend=Math.sin(row*5.13+i*6.79)*8;
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(x+13+j*8,y+9+j*10);
        c.bezierCurveTo(x+74,y+7+j*11+bend,x+153,y+18+j*9-bend,x+224-j*6,y+7+j*11);
        c.lineWidth=j%2?1.25:1.7;
        c.strokeStyle=j%2?'rgba(255,211,166,.17)':'rgba(121,66,51,.23)';c.stroke();
      }
      if((row*7+i*3)%7===1){
        const k=x+70+((i*31+330)%89);
        c.beginPath();c.ellipse(k,y+27,23,4,-.04,0,TAU);
        c.lineWidth=1.4;c.strokeStyle='rgba(113,66,57,.25)';c.stroke();
      }
    }
  }

  // A stitched runner connects the east play alcove to the old castle rug.
  c.save();
  rounded(c,1648,152,304,866,45);
  c.fillStyle='#436272'; c.fill();
  rounded(c,1655,159,290,852,39);
  c.fillStyle='#679392'; c.fill();
  if (w >= 2032) {
    // The dollhouse stands on the existing rug: weave a small inset doorstep
    // into its corner, without expanding the floor or adding a world object.
    c.save();
    rounded(c,1655,159,290,852,39); c.clip();
    c.beginPath();c.rect(1808,196,135,142);c.clip();
    const seam=c.createLinearGradient(1808,0,1943,0);
    seam.addColorStop(0,'#46516c00');seam.addColorStop(.56,'#515a7182');seam.addColorStop(1,'#4b566349');
    c.fillStyle=seam;c.beginPath();c.moveTo(1820,261);
    c.bezierCurveTo(1830,237,1854,212,1887,217);
    c.bezierCurveTo(1911,216,1942,234,1948,262);
    c.bezierCurveTo(1943,290,1921,302,1884,301);
    c.bezierCurveTo(1855,301,1832,288,1820,261);c.fill();
    const flax=c.createLinearGradient(1849,268,1914,304);
    flax.addColorStop(0,'#d2b48e53');flax.addColorStop(.39,'#e7c897b8');flax.addColorStop(1,'#ad886e9c');
    c.fillStyle=flax;c.beginPath();c.moveTo(1862,273);
    c.bezierCurveTo(1875,268,1919,267,1933,277);
    c.bezierCurveTo(1928,303,1883,318,1856,293);
    c.bezierCurveTo(1850,288,1853,279,1862,273);c.fill();
    c.strokeStyle='#f8dfbbae';c.lineWidth=1.5;c.setLineDash([3,4]);
    c.beginPath();c.moveTo(1858,287);c.bezierCurveTo(1879,310,1914,302,1927,284);c.stroke();
    c.restore();
  }
  c.strokeStyle='#f7d8a4'; c.lineWidth=3; c.setLineDash([9,7]);
  rounded(c,1667,171,266,828,32); c.stroke();
  for (let y=220;y<980;y+=64) {
    c.fillStyle='#e9c283';
    for (const x of [1690,1910]) {
      if (w >= 2032 && x === 1910 && y === 284) continue; // hidden by the new doorstep weave
      c.beginPath(); c.moveTo(x,y-10); c.lineTo(x+7,y); c.lineTo(x,y+10); c.lineTo(x-7,y); c.fill();
    }
  }
  c.restore();

  const left=BEDROOM_RUGS[0],right=BEDROOM_RUGS[1];
  const x=left.x-12,y=left.y-31,bw=left.w+36,bh=left.h+40;
  rounded(c,x+8,y+13,bw,bh,52);c.fillStyle='rgba(82,52,55,.50)';c.fill();
  rounded(c,x,y,bw,bh,52);c.fillStyle='#315d60';c.fill();
  rounded(c,x+4,y+4,bw-8,bh-9,49);
  const border=c.createLinearGradient(x,y,x+102,y+bh);
  border.addColorStop(0,'#b3c5aa');border.addColorStop(.35,'#82ae9b');border.addColorStop(1,'#54867e');
  c.fillStyle=border;c.fill();
  rounded(c,x+10,y+11,bw-20,bh-23,44);c.fillStyle='#4f8580';c.fill();
  rounded(c,x+14,y+15,bw-28,bh-31,40);c.fillStyle='#3d706b';c.fill();
  rounded(c,x+19,y+20,bw-38,bh-41,36);c.fillStyle='#628e82';c.fill();
  c.save();rounded(c,x+26,y+27,bw-52,bh-55,32);c.clip();
  // The quilt is a real diamond lattice. Former overlapping rows erased
  // neighbours' seams. Every edge now meets its partner exactly once.
  const patch=['#6e9e92','#69998c','#7fa999','#86aa97','#6a9189'];
  const rw=58,rh=48;
  c.lineJoin='round';
  for(let j=0;j<=13;j++)for(let i=-1;i<=7;i++){
    const cx=x+i*rw*2+(j%2)*rw,cy=y+j*rh;
    const diamond=(u:number,v:number)=>{
      c.beginPath();c.moveTo(cx,cy-v);c.lineTo(cx+u,cy);
      c.lineTo(cx,cy+v);c.lineTo(cx-u,cy);c.closePath();
    };
    diamond(rw+.6,rh+.6);
    const index=((i*7+j*3)%5+5)%5;
    c.fillStyle=patch[index];c.fill();
    // Soft directional loft along the upper seam, tight at each tuft.
    const nap=c.createLinearGradient(cx-22,cy-rh,cx+23,cy+rh);
    nap.addColorStop(0,'rgba(245,236,201,.38)');
    nap.addColorStop(.34,'rgba(226,227,189,.09)');
    nap.addColorStop(.69,'rgba(33,72,68,0)');
    nap.addColorStop(1,'rgba(26,61,72,.35)');
    c.fillStyle=nap;c.fill();
    diamond(rw-1,rh-1);
    c.lineWidth=3.1;c.strokeStyle='rgba(32,69,68,.34)';c.stroke();
    diamond(rw-5,rh-5);
    c.setLineDash([4,6]);c.strokeStyle='rgba(245,230,190,.49)';c.lineWidth=1.55;c.stroke();c.setLineDash([]);
    if(index===3||index===1) {
      star(c,cx+1,cy+2,10,.12);c.fillStyle='rgba(32,66,68,.27)';c.fill();
      star(c,cx,cy,10,.12);c.fillStyle='rgba(234,203,152,.76)';c.fill();
      star(c,cx-.5,cy-.65,7,.12);c.lineWidth=.9;c.strokeStyle='rgba(255,235,192,.55)';c.stroke();
    }
    wash(c,cx,cy-rh,7,5,'41,78,74',.39);
  }
  c.restore();
  rounded(c,x+23,y+24,bw-46,bh-49,34);c.lineWidth=2.8;c.strokeStyle='rgba(37,81,74,.66)';c.stroke();
  rounded(c,x+23,y+23,bw-46,bh-49,34);c.setLineDash([5,7]);c.strokeStyle='#edd5a0';c.lineWidth=2.05;c.stroke();c.setLineDash([]);
  for(let i=28;i<bw-27;i+=8){
    c.strokeStyle=i%3===0?'#658779':'#c1c49c';c.lineWidth=2.2;
    c.beginPath();c.moveTo(x+i,y+bh-4);c.lineTo(x+i-2,y+bh+5+(i%7));c.stroke();
  }

  const cx=right.x+right.w*.5,cy=right.y+right.h*.5,rx=right.w*.50+30,ry=right.h*.50+12;
  const oval=(xx:number,yy:number,a:number,b:number)=>{
    c.beginPath();c.ellipse(xx,yy,a,b,0,0,TAU);
  };
  oval(cx+7,cy+10,rx,ry);c.fillStyle='rgba(70,41,54,.47)';c.fill();
  oval(cx,cy,rx,ry);c.fillStyle='#76495f';c.fill();
  oval(cx,cy,rx-4,ry-4);
  const welt=c.createLinearGradient(cx-80,cy-ry,cx+100,cy+ry);
  welt.addColorStop(0,'#f0beb0');welt.addColorStop(.53,'#c99190');welt.addColorStop(1,'#a76379');
  c.fillStyle=welt;c.fill();
  oval(cx,cy,rx-18,ry-18);c.fillStyle='#895970';c.fill();
  oval(cx,cy,rx-30,ry-30);c.fillStyle='#bc7f88';c.fill();
  oval(cx,cy,rx-25,ry-25);c.setLineDash([5,7]);c.lineWidth=2.15;c.strokeStyle='#e9bfa2';c.stroke();c.setLineDash([]);
  // Flat saddle stitch, following the curved piping, rather than floating
  // pearl dots at the edge of the rug.
  c.lineCap='round';
  for(let i=0;i<62;i++){
    const a=i*TAU/62, rx0=rx-10,ry0=ry-10;
    const xx=cx+rx0*Math.cos(a),yy=cy+ry0*Math.sin(a);
    const tangent=Math.atan2(ry0*Math.cos(a),-rx0*Math.sin(a));
    c.save();c.translate(xx,yy);c.rotate(tangent+.31);
    c.beginPath();c.moveTo(-3.3,.8);c.lineTo(3.3,.8);
    c.lineWidth=3.05;c.strokeStyle='rgba(112,62,73,.42)';c.stroke();
    c.beginPath();c.moveTo(-3.3,0);c.lineTo(3.3,0);
    c.lineWidth=2.05;c.strokeStyle=i%4?'#ead1ae':'#ffe3ba';c.stroke();c.restore();
  }
  // Padded rose velvet, with the direction of its nap turning at the piping.
  // Keep contrast low inside: boss windups must still read as the foreground.
  c.save();
  oval(cx,cy,rx-28,ry-28);c.clip();
  const rose=c.createRadialGradient(cx-26,cy-43,8,cx,cy,rx-28);
  rose.addColorStop(0,'rgba(255,204,172,.16)');rose.addColorStop(.84,'rgba(253,202,159,.06)');
  rose.addColorStop(.97,'rgba(85,42,71,.10)');rose.addColorStop(1,'rgba(78,36,64,.36)');
  c.fillStyle=rose;c.fill();
  for(let i=0;i<32;i++){
    const a=TAU*(i+.5)/32,ax=rx-49,ay=ry-49;
    c.save();c.translate(cx+Math.cos(a)*ax,cy+Math.sin(a)*ay);
    c.rotate(Math.atan2(ay*Math.cos(a),-ax*Math.sin(a)));
    // Tone-on-tone quilt scallops. Baked highlights on the curved nap read
    // as a plush inset, not a second collision border or objective marker.
    c.beginPath();c.moveTo(-26,-9);c.quadraticCurveTo(0,16,26,-9);
    c.strokeStyle='rgba(113,57,74,.26)';c.lineWidth=4.4;c.stroke();
    c.setLineDash([3.6,5.2]);c.lineWidth=1.7;c.strokeStyle='rgba(251,215,177,.62)';c.stroke();
    c.setLineDash([]);
    if(i%4===0){
      c.beginPath();c.ellipse(0,12,4.1,2.2,0,0,TAU);
      c.fillStyle='rgba(236,195,169,.59)';c.fill();
    }
    c.restore();
  }
  c.restore();
  // Stitched snowflake medallion leaves the center combat warnings readable.
  for(const [dx,dy,size] of [[-126,-130,25],[110,-155,29],[-145,121,27],[110,126,25],[0,0,43]]){
    c.save();c.translate(cx+dx,cy+dy);c.globalAlpha=.47;
    c.lineWidth=3;c.lineCap='round';c.strokeStyle='#f6dbbf';
    for(let j=0;j<6;j++){
      c.rotate(Math.PI/3);
      c.beginPath();c.moveTo(0,0);c.lineTo(0,-size);
      c.moveTo(-size*.23,-size*.55);c.lineTo(0,-size*.75);c.lineTo(size*.23,-size*.55);c.stroke();
    }
    c.restore();
  }

  nurseryAppliques(c);
  // Ground the loose cloth and toys which deliberately have no collider.
  // Two close, rotated ellipses follow the foot and calf, not a rectangular
  // dark card behind the whole stocking. These are baked only once at load.
  for(const [u,v,size,angle] of [[262,152,1.18,.22],[483,817,1,-.25],[1164,140,.93,-.18]]){
    c.save();c.translate(u+3,v+5);c.rotate(angle);c.scale(size,size);
    wash(c,-14,-5,31,64,'66,33,48',.43);
    wash(c,2,28,52,27,'66,33,48',.40);c.restore();
  }
  // The only sweater lies beside the north pillow. No ghost shadow on the rug.
  c.save();c.translate(557,189);c.rotate(.22);c.scale(1.15,1.15);
  wash(c,0,3,58,73,'49,38,53',.43);wash(c,0,-24,126,27,'47,42,49',.38);c.restore();
  // Soft contacts for the cat bed, bowl and open toy chest. Baked once.
  wash(c,1086,782,120,99,'76,29,53',.49);
  wash(c,1223,816,54,45,'67,31,49',.59);
  wash(c,449,712,116,84,'41,42,46',.45);
  for(const [u,v,r] of [[130,412,53],[855,1093,94],[465,1096,156],[1572,969,45]]){
    wash(c,u+4,v+4,r,31,'59,33,47',.48);
  }
  // A traced pearl scallop nestles the duck night light beside the exit.
  // It does not mimic a search or damage ring.
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    wash(c,1572+Math.cos(a)*35,965+Math.sin(a)*31,19,17,'246,194,116',.36);
  }
  const shade=c.createLinearGradient(0,55,0,222);
  shade.addColorStop(0,'rgba(62,49,79,.48)');shade.addColorStop(.51,'rgba(62,49,79,.16)');shade.addColorStop(1,'rgba(62,49,79,0)');
  c.fillStyle=shade;c.fillRect(40,50,w-80,173);
  wash(c,537,133,444,172,'75,67,100',.21,.09);
  wash(c,717,323,320,262,'209,223,247',.35,.31);
  // Wide soft panes from the north window, baked through the base color. No post-process.
  c.save();
  const moon=c.createLinearGradient(0,86,0,560);
  moon.addColorStop(0,'rgba(209,230,255,.39)');moon.addColorStop(.64,'rgba(225,232,254,.12)');moon.addColorStop(1,'rgba(225,232,254,0)');
  for(const d of [-65,4]){
    c.beginPath();c.moveTo(747+d,78);c.lineTo(798+d,78);c.lineTo(958+d,499);c.quadraticCurveTo(925+d,537,870+d,524);c.closePath();c.fillStyle=moon;c.fill();
  }
  c.restore();
  wash(c,668,322,197,146,'255,205,123',.48,-.16);
  wash(c,1512,1007,265,143,'255,220,142',.59,.15);
  wash(c,140,1024,219,133,'240,176,117',.32,-.4);
  wash(c,60,459,104,392,'71,53,76',.26,.02);
  wash(c,w-54,501,116,420,'71,53,76',.28,.02);

  // Narrow sewn tracks stop at the real exit rings rather than inventing a new doorway.
  for(const [xx,yy] of [[140,1091],[1510,1086]]){
    rounded(c,xx-40,yy-27,80,100,13);c.fillStyle='rgba(111,75,83,.59)';c.fill();
    rounded(c,xx-34,yy-20,68,86,9);
    c.strokeStyle='#e8ba91';c.setLineDash([4,6]);c.lineWidth=1.5;c.stroke();c.setLineDash([]);
    for(const q of [0,1,2]){star(c,xx,yy+q*20-5,7,.14);c.fillStyle='#ddad88';c.fill();}
  }
  c.restore();
}

export function paintBedroomApron(c:CanvasRenderingContext2D,w:number,h:number) {
  const shade=c.createRadialGradient(w*.5,h*.54,w*.08,w*.5,h*.54,w*.62);
  shade.addColorStop(0,'#947168');shade.addColorStop(.5,'#684f5a');shade.addColorStop(1,'#42394e');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=12){
    c.strokeStyle=y%24?'rgba(242,199,166,.085)':'rgba(44,33,56,.22)';
    c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();
  }
}

