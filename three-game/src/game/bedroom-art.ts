type Shape='bedroomChild'|'bedroomQuilt'|'bedroomChristmasTrousers'|'plushPanel'|'plushRound'|'smooth'|'block'|'drum'|'pine';
type Draw=(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,pitch?:number,opacity?:number,roll?:number)=>void;
// One swatch per 80-unit parcel bay. Deterministic at every LOD, with no RNG
// consumption or new map data. Dark paper / box / lid / band / knot / highlight.
const wrappings = [
 ['#384c67','#596e94','#7c99b4','#f1c37a','#b34355','#e67372'],
 ['#7c3b52','#ad4d66','#da8590','#ffe2b1','#35806d','#72ac90'],
 ['#956036','#c58648','#e6ad67','#fae4c1','#a63c55','#df6773'],
 ['#315e59','#4d847a','#87b4a2','#e7b266','#a94254','#d76572'],
 ['#70425b','#996885','#ba8fa1','#f6cd93','#6c466c','#a46587'],
 ['#825743','#bc7664','#e09b79','#fff0cb','#3b7774','#65a99a'],
] as const;
const crumbSize=[8,5,9,5,4,7,4],crumbReach=[4,9,14,25,24,35,45];

export function drawBedroom(kind:string,p:Draw,cutaway=false,worldX=0):boolean {
 const cream='#fff0c9',gold='#dfac66',salmon='#c96974',red='#a94254',pink='#ed9a9d',green='#4d847a',mint='#87b4a2',blue='#526179',night='#3b374d',wood='#bb856b';
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>p('plushPanel',x,y,z,w,h,d,c);
 const s=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>p('plushRound',x,y,z,w,h,d,c);
 const stitch=(cx:number,y:number,z:number,w:number,n=9,c=cream)=>{for(let i=0;i<n;i++) b(cx+w*((i+.5)/n-.5),y,z,7,2.8,3,c)};
 const cookie=(x:number,y:number,z:number,r:number)=>{
   p('drum',x,y,z,r,7,r*.92,'#a8653f');
   p('drum',x,y,z+2,r*.96,6,r*.89,'#e7ad60');
   for(let i=0;i<5;i++){
     const a=i*2.39,dx=Math.cos(a)*r*(i===0?.06:.29),dy=Math.sin(a)*r*.27;
     s(x+dx,y+dy,z+5,r*.14,3.6,r*.14,i%2?'#774134':'#633743');
   }
 };
 switch(kind){
 case 'bedroom_window': {
  // A tiny winter theatre in the north wall. A continuous backing hides the
  // panel gaps; the drapes and timber mullions sit in front of the snowbanks.
  p('block',0,0,75,254,123,23,'#935162');
  p('block',0,12,75,237,114,12,'#f0c793');
  p('block',0,18,75,219,102,7,'#243750');
  p('block',0,22,74,211,94,5,'#354976');
  p('block',0,25,52,205,49,4,'#557893');
  s(51,26,103,24,25,5,'#ffe2a2');s(56,29,107,19,21,4,'#354976');
  for(const [dx,z] of [[-64,110],[-39,86],[23,89],[69,69],[-10,101],[79,114],[-59,75],[20,113]])
    s(dx,30,z,3.7,4.2,3,'#fff3ce');
  for(const [x,w,h,tone] of [[-63,97,32,'#98bace'],[23,126,39,'#83a7bf'],[80,92,43,'#accbd3']] as const)
    s(x,28,37,w,h,5,tone);
  for(const [x,y,h] of [[-75,31,36],[-57,30,29],[18,30,28],[67,31,39],[82,30,28]]){
    p('pine',x,y,41+h*.48,h*.68,h,5,'#305369');
    p('pine',x,y+2,41+h*.72,h*.45,h*.61,5,'#b9d6d9');
  }
  for(const [x,house] of [[-30,'#b25d71'],[42,'#9b5970']] as const){
    p('block',x,32,47,25,18,6,house);
    for(const a of [-1,1]){
      p('plushPanel',x+a*7,35,58,21,6,7,'#e2e5db',0,1,-a*.49);
      b(x+a*6,36,48,5,7,3,'#ffcd75');
    }
  }
  s(-32,34,31,139,22,9,'#e9e6d6');s(51,35,32,113,18,9,'#d7e4df');
  p('block',0,40,75,7,105,9,'#f6dbb2');
  p('block',0,40,79,215,7,9,'#f6dbb2');
  for(const side of [-1,1]){
    const xx=side*106;
    for(let i=-1;i<=1;i++){
      const tone=i===0?'#e47b80':i<0?'#b74d6c':'#c95c74';
      p('plushPanel',xx+i*15*side,34+i*2,101,20,68,22,tone,0,1,-side*(.01+.18*i));
      p('plushPanel',xx+i*14*side,33+i*2,43,23,61,23,tone,0,1,side*(.03+.20*i));
      s(xx+i*18*side,34+i*2,18,22,14,22,'#f3cda1');
    }
    p('block',xx,38,70,41,11,26,'#cd934f');
    s(xx,51,71,16,17,8,gold);
    s(xx,56,71,8,8,3,red);
    b(xx-side*11,49,58,4,19,4,gold);
    s(xx-side*11,49,47,9,11,8,cream);
    s(side*141,31,137,16,17,15,'#deaa62');
  }
  p('block',0,26,12,268,15,51,wood);
  p('block',0,38,19,259,6,34,'#f9d59f');
  p('block',0,31,137,279,9,17,red);
  break;
 }
 case 'bedroom_nightlight': {
  // A ceramic duck nested in a soft, scalloped plinth. Stay on the existing
  // light centre, leaving the full radius of extraction B unobstructed.
  p('drum',0,0,6,70,12,61,'#604c65');
  p('drum',0,0,11,68,8,60,gold);
  p('drum',0,0,15,63,9,57,'#467670');
  s(0,0,30,57,38,52,'#ffbd57');
  s(0,8,51,47,43,44,'#ffe391');
  for(const a of [-1,1]){
    s(a*24,2,33,16,23,34,'#f4ab44');
    s(a*9,26,58,5.5,7,4,'#67404c');
    s(a*14,25,51,8,5,5,'#ef9975');
    s(a*9,28,60,2,2.5,2,cream);
  }
  s(0,31,53,20,8,12,'#df7641');
  p('plushRound',-3,5,72,8,15,7,'#ffd873',0,1,.55);
  p('plushRound',4,6,72,8,12,7,'#ffe189',0,1,-.37);
  for(let i=0;i<7;i++){
    const a=Math.PI*i/6;s(Math.cos(a)*27,Math.sin(a)*21,18,13,10,13,cream);
  }
  break;
 }
 case 'bedroom_bed': {
  // Each post extends into the rails, but remains behind when the bedding lifts.
  for(const x of [-136,136])for(const y of [-82,82]){
    b(x,y,26,28,51,28,'#915d64');
    p('drum',x,y,8,32,12,32,'#69455b');
    p('drum',x,y,14,29,4,29,gold);
  }
  if(cutaway) break;
  for (const a of [-1,1]){
    const left=a<0, h=left?106:50, z=left?83:57;
    b(a*146,0,z,25,h,211,'#75405a');
    b(a*139,0,z+4,20,h-10,199,'#b06d85');
    s(a*146,0,z+h/2-1,27,18,209,left?'#cc8798':'#bc7587');
    for(const q of [-1,1]){
      const y=q*96, cap=z+h/2+2;
      b(a*144,y,cap/2+14,20,cap-23,22,'#895065');
      p('drum',a*144,y,cap-5,21,5,21,gold);
      s(a*144,y,cap+5,22,21,22,'#da969e');
    }
  }
  for(let i=-3;i<=3;i++)s(-128,i*25,118,6,7,7,gold);
  p('block',0,0,54,298,22,195,'#86495e');
  b(0,0,74,296,33,196,'#fae2ba');
  b(0,0,76,299,6,198,'#ce9782');
  // Visible apron follows the existing bed rail and lifts with it. A
  // contrast welt and running stitches make the softly stuffed rail read
  // from play height; the child/pillow/quilt meshes remain untouched.
  b(0,98,52,259,19,4,'#a85f7b');
  b(0,100,60,259,3.8,4,'#e7a99d');
  b(0,100,44,255,3,4,'#6e3c58');
  stitch(0,101.4,52,230,15,'#dca68f');
  // The contact pillow is already in the posed child mesh. Only the teddy needs this one.
  {
    const y=-47;
    b(-94,y,99,77,24,88,'#d3a394');
    b(-94,y,105,79,15,90,'#f0c399');
    b(-94,y,108,76,22,87,cream);
    s(-93,y,112,73,21,82,'#ffebc7');
    for(let i=-2;i<=2;i++)s(-60,y+i*12,114,3,3,5,'#d1a486');
  }
  // Bed-local axis: headboard at -X, toes at +X. Both ears, eyes and paws
  // straddle the Y axis; the sleepy face looks up, turned slightly to camera.
  // All the pieces disappear together when the player walks beneath the bed.
  const napY=-40, honey='#d88f55', cocoa='#593143', milk='#ffdb9f';
  s(-48,napY,130,62,32,47,'#ba704b');
  s(-41,napY+2,138,36,18,31,milk);
  for(const a of [-1,1]){
    const footY=napY+a*15;
    s(-25,footY,126,35,26,23,'#b26943');
    s(-14,footY,130,24,32,23,honey);
    s(-13,footY+3,143,17,10,16,milk);
    s(-15,footY+4,147,7,4,8,'#cd795e');
    for(const dy of [-3.6,3.6]) s(-9,footY+3+dy,147,3.2,3.8,3.3,'#cd795e');
    s(-51,napY+a*22,134,37,18,16,honey);
    s(-38,napY+a*20,137,18,15,16,'#e9aa68');
    s(-106,napY+a*20,138-a*7,22,21,22,'#b16a46');
    s(-106,napY+a*20+5,144-a*7,12,10,12,'#f4ac86');
  }
  s(-62,napY,137,14,24,44,'#ac414f');
  for(const a of [-1,1]) s(-59,napY+a*8,149,14,9,15,'#d8555e');
  s(-59,napY,151,9,8,9,gold);
  s(-89,napY,138,52,41,52,honey);
  for(const a of [-1,1]){
    s(-92,napY+13+a*9,154-a*6.2,3.9,6,10,cocoa);
    s(-86,napY+10+a*14,152-a*7.5,7,7,7,'#e88170');
  }
  s(-81,napY+15,153,18,15,19,milk);
  s(-84,napY+19,159,7,6,9,cocoa);
  // Named Blender meshes, authored together in one full sleeping pose.
  // Face and hands stay planted while the shoulder and quilt rise together.
  p('bedroomQuilt',0,0,100,1,1,1,'#ffffff');
  p('bedroomChild',0,0,0,1,1,1,'#ffffff');
  break;
 }
 case 'bedroom_desk': {
  for(const x of [-101,101])for(const y of [-62,62]){
    b(x,y,40,19,77,22,'#ab6e60');
    for(const z of [8,58])p('drum',x,y,z,25,10,25,'#87515b');
    p('drum',x,y,15,23,5,23,gold);
  }
  if(cutaway) break;
  // Carved apron and inset pair of drawers; the lamp and open book sit at z94.
  p('block',0,0,79,237,22,159,'#995f53');
  p('block',0,0,87,241,15,162,'#edc18c');
  b(0,0,92,230,5,154,'#f0cb9b');
  for(const x of [-48,48]){
    p('block',x,58,65,92,29,37,'#915958');
    p('block',x,76,65,87,23,7,'#c18269');
    b(x,80,65,73,15,4,'#dc9980');
    b(x,84,65,25,7,7,blue); s(x,87,65,16,8,6,'#edb96d');
  }
  stitch(0,81,86,207,16,'#fff0c7');
  // A leather writing pad and a little pencil crock on the unused side.
  p('block',-20,6,95,91,4,99,'#426f6c');
  p('block',-20,6,97,85,2,93,'#639989');
  for(const y of [-36,48])stitch(-20,y,98.4,78,8,'#e2d5a7');
  p('block',-26,0,99,49,3,61,cream);
  // Lower ruling and wax seal on the child's letter.
  for(const a of [-1,1])p('plushPanel',-26+11*a,18,101,21,2,2,'#d9b287');

  for(let i=0;i<4;i++) b(-29,-13+7*i,101,i===3?15:32,1.5,1.8,'#9b7882');
  s(-10,19,102,10,3,10,red);
  p('drum',28,-43,108,24,28,24,green);
  p('drum',28,-43,122,25,4,25,gold);
  p('drum',28,-43,124,21,2,21,'#513844');
  for(const i of [-1,0,1]){
    const h=i===-1?31:i===1?25:35;
    p('plushPanel',28+i*7,-43,122+h*.28,5.8,h,6,[salmon,blue,gold][i+1],0,1,-i*.19);
    s(28+i*9,-43,122+h*.78,5.5,6,5.5,cream);
  }
  // Keep every tabletop piece in the same prop batch. The reading lamp
  // and the open book now fade *with* the desk when walking behind it.
  // Lamp diffuser: world (671,240,135), aligned with the local pool.
  p('drum',-79,-35,98,47,7,41,'#385961');
  p('drum',-79,-35,102,43,5,38,mint);
  p('drum',-80,-36,106,22,5,22,gold);
  p('plushPanel',-79,-37,125,9,42,9,'#b97749',0,1,-.21);
  s(-74,-35,132,32,28,32,'#fff1ae');
  p('drum',-74,-38,136,66,12,59,'#ffe7a2');
  p('drum',-74,-38,143,68,5,60,'#ecb567');
  p('drum',-74,-38,147,64,9,56,'#ca5368');
  p('drum',-74,-38,154,56,13,50,'#ce5a6e');
  p('drum',-74,-38,163,49,10,43,'#d76c78');
  for(let i=-4;i<=4;i++){
    const a=i*.365;
    p('plushPanel',-74+Math.sin(a)*27,-38+Math.cos(a)*23,156,7,22,6,
       i%2?'#ef9082':'#df7379',-.26*Math.cos(a),1,.28*Math.sin(a));
  }
  p('drum',-74,-38,169,45,5,40,'#eabd7b');
  p('drum',-74,-38,172,37,3,33,'#a13e52');
  s(-74,-38,175,10,11,10,'#f3c97f');
  b(-55,-22,128,2,25,2,'#b37e47');s(-55,-22,115,7,9,7,'#ffe890');

  // A continuous book spine plus a moon-and-duck page.
  p('block',59,16,96,95,4,56,'#893e55');
  p('block',59,15,98,9,7,57,'#bc794f');
  for(const side of [-1,1]){
    p('block',59+side*22,16,99,45,5,53,'#c9946a',0,1,side*.09);
    p('block',59+side*22,16,103,44,5,51,'#ffe5ac',0,1,side*.09);
  }
  p('block',36,15,106,33,2,37,'#466b84',0,1,-.09);
  s(42,5,108,12,2.5,12,'#ffdab0');s(45,2,109,10,2,10,'#466b84');
  s(34,21,109,15,3,12,'#eaa346');s(37,16,109,9,3,9,'#fbc063');s(43,17,109,6,3,4,'#b85c41');
  for(let j=0;j<4;j++)p('plushPanel',82,2+j*7,107,25-j%3*4,2,2.5,'#ad7066',0,1,.09);
  b(59,16,105,5,3,52,'#e4b97e');
  p('block',86,34,108,6,2,24,'#bf586a');
  b(86,47,102,6,11,3,'#b44659');
  break;
 }
 case 'bedroom_chair': {
  for(const x of [-36,36])for(const y of [-35,35]){
    b(x,y,26,14,52,14,'#975e56');
    s(x,y,7,18,14,18,'#73455b');
    p('drum',x,y,14,16,4,16,gold);
  }
  b(0,0,43,101,15,96,'#ad7361');
  b(0,0,50,106,12,100,'#355d5b');
  b(0,0,56,103,7,99,'#c7ab7a');
  b(0,1,60,101,14,96,'#4d7f73');
  b(0,1,63,99,9,94,'#a6be9f');
  b(0,0,67,95,14,90,'#72a092');
  s(0,0,71,86,8.8,77,'#85aea1');
  for(const x of [-19,19])for(const y of [-18,18]){
    s(x,y,75.3,6.5,2.2,6.5,'#527c73');
    s(x-.2,y-.4,76.1,3.4,2.5,3.4,'#c6bd9a');
  }
  for(const x of [-40,40]){
    b(x,-43,78,14,67,16,'#85515b');
    s(x,-43,111,16,15,16,gold);
  }
  b(0,-45,88,83,52,16,'#446c65');
  b(0,-38,89,75,42,12,'#c99475');
  b(0,-34,89,68,36,11,'#cf7380');
  stitch(0,-27,89,48,4,'#f4ca9e');
  break;
 }
 case 'bedroom_castle': {
  // The broad opening and center are deliberately kept empty for loot and play.
  // All crenellations sit atop the perimeter walls, on their existing footprint.
  const plum='#874869', pearl='#ffdda9', sky='#68949d', berry='#b54661';
  b(0,-78,29,210,58,19,'#59708e');
  b(0,-78,55,202,11,26,sky);
  b(0,-78,8,209,15,24,'#514862');
  for(const x of [-103,103]){
    b(x,0,25,19,50,129,'#62878f');
    b(x,0,51,23,9,124,'#aed3bb');
    for(const y of [-33,0,33])b(x,y,59,21,17,14,'#ffdfb4');
  }
  for(const a of [-1,1]){
    const x=a*74;
    b(x,75,26,48,51,17,'#b67186');
    b(x,75,50,53,10,22,pink);b(x,75,7,53,12,22,plum);
    b(a*54,75,29,10,59,22,pearl);
    s(a*54,75,60,14,15,14,gold);
    b(a*70,85,33,14,30,4,berry);
    s(a*70,88,36,7,9,4,pearl);
    for(const j of [-1,1]) b(a*70+j*5,85,47,3,7,4,cream);
  }
  for(let i=-4;i<=4;i++)s(i*19,-78,62,14,16,19,i%2?cream:sky);
  // Clock with upholstered pendulum-house and rosy toggles on the rear wall.
  p('block',0,-78,55,54,85,23,plum);
  b(0,-67,57,47,76,11,'#ce7d84');
  b(0,-73,99,61,10,29,gold);
  for(const j of [-1,1])p('plushPanel',j*14,-74,108,39,12,30,berry,0,1,-j*.48);
  s(0,-74,122,13,15,13,pearl);
  s(0,-58,72,42,46,9,night);s(0,-55,72,38,42,8,gold);s(0,-52,72,33,37,6,cream);
  b(-4,-48,72,11,3.5,2,plum);b(0,-48,78,3.5,13,2,plum);
  s(0,-47,72,5,5,4,red);
  b(0,-59,34,7,33,5,'#8a4e57');s(0,-54,26,17,21,7,gold);
  for(const x of [-57,57]){
    b(x,-65,32,25,49,7,berry);b(x,-60,50,30,6,5,cream);
    b(x,-60,30,15,3,5,pearl);b(x,-60,30,4,18,5,pearl);
  }
  for(const x of [-101,101])for(const y of [-65,66]){
    const rear=y<0,left=x<0,top=(rear?105:77)+(left?6:0);
    const tone=left?'#c16b83':'#64919a', lip=left?'#edb5a4':'#a9c4ab';
    const dark=left?plum:'#385f7b';
    p('drum',x,y,top*.47,48,top*.94,47,tone);
    // A pair of saddle seams sunk into the front cushion of each tower.
    for (const z of [top*.25, top*.77]) {
      s(x-14,y+19,z,7.5,3.5,3.2,lip);
      s(x+14,y+19,z,7.5,3.5,3.2,lip);
    }
    p('drum',x,y,9,53,17,52,dark);p('drum',x,y,19,51,6,51,lip);
    p('drum',x,y,top-11,54,11,54,dark);
    p('drum',x,y,top-4,56,8,56,lip);
    // Glowing attic windows cut through deep, layered felt casings.
    const z=top*.52;
    b(x,y+21,z,22,32,8,pearl);b(x,y+23,z,18,28,7,dark);
    b(x,y+26,z,12,22,4,'#ffbc59');b(x,y+28,z,3,23,3,dark);b(x,y+28,z+3,13,3,3,dark);
    if(rear) {
      for(let i=0;i<4;i++){
        const d=62-i*12;
        s(x,y,top+6+i*10,d,22,d,dark);
        if(i!==3){
          // Tiny bias-tape welt shows where the padded roof overlaps the next tier.
          s(x,y,top+9+i*10,d-2,17,d-2,left?'#c8657c':'#5a8ba1');
          s(x,y+3,top+4+i*10,d-1,5,d-3,lip);
        }
      }
      p('drum',x,y,top+52,5,31,5,gold);
      b(x+14,y,top+58,26,16,4,red);s(x+11,y+2,top+58,7,7,4,cream);
      s(x,y,top+70,9,10,9,gold);
    }else{
      p('drum',x,y,top-1,41,6,42,dark);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        s(x+Math.cos(a)*21,y+Math.sin(a)*21,top+5,13,18,14,cream);
      }
    }
  }
  break;
 }
 case 'bedroom_toybox': {
  // A real open toy chest: lined floor, low front rail and a raised lid
  // on two hinges. The empty fleece cradle is where the duck used to sleep.
  const sea='#428387', ink='#30576a', binding='#91bfad', wool='#ffe2b9';
  b(0,0,8,154,16,117,ink);
  b(0,0,16,149,9,111,sea);
  b(0,-53,36,153,55,15,ink);
  b(0,0,19,139,11,99,'#d39c77');
  b(0,0,23,136,10,96,wool);
  for(const a of [-1,1]){
    b(a*70,0,28,15,45,114,sea);
    b(a*70,0,49,17,10,117,binding);
    b(a*64,-1,39,9,17,101,'#f5ca99');
    // Corner caps turn around the box rather than floating off the sides.
    for(const y of [-49,49]) b(a*70,y,23,16,36,17,ink);
    b(a*70,51,42,16,9,15,'#efbc70');
  }
  b(0,52,20,151,36,15,sea);
  b(0,53,37,150,10,17,binding);
  for(const side of [-1,1])stitch(side*41,61,33,48,5,wool);
  b(0,61,25,24,29,5,'#c17a46');b(0,62,27,21,24,6,'#ffce7d');
  s(0,65,29,9,10,4,ink);b(0,65,24,4,7,4,ink);
  // A dark embroidered lid with a little yellow duck and two stars.
  b(0,-59,94,156,88,18,ink);
  b(0,-54,96,149,80,15,sea);
  b(0,-48,97,133,67,11,binding);
  b(0,-43,97,125,60,7,'#446780');
  for(const z of [73,121])stitch(0,-39,z,106,10,wool);
  s(-4,-37,92,39,21,8,'#ffc754');
  s(8,-36,105,22,22,9,'#ffda6f');
  s(20,-31,103,12,6,5,'#f38245');
  s(11,-31,109,4.2,5,4,night);
  s(-9,-32,92,19,11,5,'#e59a41');
  for(const a of [-1,1]){
    b(a*41,-38,98,16,4,4,wool);b(a*41,-38,98,4,17,4,wool);
    s(a*41,-36,98,9,10,5,gold);
    b(a*47,-47,55,19,24,9,'#be7f54');
    b(a*47,-41,56,24,10,10,'#ffd38c');
    for(const z of [48,64])s(a*47,-42,z,5,5,4,ink);
  }
  s(29,3,28,72,14,84,'#e9b781');
  s(29,2,31,67,15,78,'#fff0cf');
  // A little sunken quilt with stitched pleats instead of a hard ring.
  b(29,2,35,44,8,55,'#f5c698');
  for(const a of [-1,1]){
    s(29+a*22,3,37,16,17,67,wool);
    s(29,3+a*28,37,49,14,19,wool);
  }
  for(const x of [22,36])for(const y of [-7,12])s(x,y,39,4,2,5,'#d29a80');
  // A single seated bear, both feet forward and arms resting on its tummy.
  const tx=-32;
  s(tx,0,47,43,45,32,'#bc6278');
  s(tx,12,47,31,32,18,wool);
  for(const a of [-1,1]){
    p('plushRound',tx+a*19,11,51,14,28,18,'#de7b8b',0,1,a*.32);
    s(tx+a*13,21,37,23,23,24,'#d77187');
    s(tx+a*13,30,41,16,15,9,'#ffc496');
    s(tx+a*17,-11,90,18,19,15,'#bd5570');
    s(tx+a*17,-5,92,11,11,8,'#ffa89e');
  }
  s(tx,-5,74,50,44,43,'#dd798a');
  s(tx,15,73,24,16,12,wool);
  for(const a of [-1,1]){
    s(tx+a*10,10,83,5.8,7,6,night);
    s(tx+a*10-1,12,85,2.4,2.4,2.6,cream);
    s(tx+a*16,10,76,7,6,6,'#ffb3a6');
    s(tx+a*7,15,59,14,11,10,green);
  }
  s(tx,21,76,9,7,6,night);s(tx,19,59,8,8,8,gold);
  break;
 }
 case 'bedroom_cup': {
  // Two upholstered laps make an unbroken handle, joined at both ends.
  p('drum',0,0,4,102,8,93,'#ae6472');
  p('drum',0,0,8,98,6,89,pink);
  p('drum',0,0,11,85,5,78,'#fbd1aa');
  p('drum',0,0,34,63,46,62,cream);
  p('drum',0,0,30,67,24,66,green);
  for(const z of [19,41])p('drum',0,0,z,68,4,67,'#b6d09f');
  for(const a of [-.68,.68])s(Math.sin(a)*32,Math.cos(a)*32,30,6,7,6,cream);
  for(let i=0;i<=10;i++){
    const a=-1.75+i*.35;
    s(33+Math.cos(a)*15,0,35+Math.sin(a)*15,11,10,10,cream);
  }
  for(const z of [20,50])s(31,0,z,14,13,13,'#ffc591');
  p('drum',0,0,57,67,7,66,'#af4e65');
  p('drum',0,0,60,62,4,61,'#f7c699');
  p('drum',0,0,62,52,3,51,'#713f38');
  p('drum',0,0,63,45,2.5,44,'#995d45');
  b(9,6,65,14,9,13,'#fff2d5');b(-5,11,65,12,10,12,'#ffe1b5');
  s(-10,-5,64,6,2,5,'#c6875f');s(-4,-10,64,4,2,3,'#dd9c72');
  // Little felt heart on the front of the sleeve.
  for(const a of [-1,1])p('plushRound',a*3,34,30,8,14,4,'#ffb5a5',0,1,-a*.5);
  break;
 }
 case 'bedroom_snacks': {
  // A scalloped cookie saucer with a smiling gingerbread bear.
  p('drum',0,0,4,125,8,99,'#365c62');
  p('drum',0,0,8,127,7,101,mint); p('drum',0,0,11,119,4,94,'#ffdb9e');
  p('drum',0,0,13,111,4,87,'#e8ab81');
  p('drum',0,0,15,104,4,83,'#f4d6ab');
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;s(57*Math.cos(a),45*Math.sin(a),13,6,3,6,cream);
  }
  cookie(19,11,20,49);cookie(21,-17,27,40);
  for(const a of [-1,1]) p('drum',-24+a*15,-19,21,17,8,16,'#bd763f');
  p('drum',-24,-4,20,45,8,42,'#a55b39');
  p('drum',-24,-4,23,42,6,39,'#e3a25e');
  for(const a of [-1,1]){
    s(-24+a*8,-8,26,5,4,5,'#663637');
    s(-24+a*13,-2,26,6,4,5,'#d36d5e');
  }
  s(-24,0,27,17,5,13,cream); s(-24,-2,30,7,4,5,'#6e3e39');
  break;
 }
 case 'bedroom_crumbs':
  for(let i=0;i<7;i++){
    const a=i*2.43, r=crumbReach[i];
    s(r*Math.cos(a),r*Math.sin(a)*.67,2.5,crumbSize[i],4,5+i%3,i%4===1?'#96644b':'#e4b36d');
  }
  break;
 case 'bedroom_stocking': {
  // A long, flat boot: the heel rounds the outside corner only. Keep the instep
  // clear so the stocking still reads as an L from the overhead camera.
  const berry='#c34450', piping='#913144', wool='#ffedcc', holly='#326d60';
  b(-14,-4,5,35,9,71,piping);
  b(-14,-6,6,34,10,66,berry);
  b(0,29,5,56,9,33,piping);
  b(0,27,6.5,55,10,32,berry);
  s(-22,32,6.5,24,12,28,wool);
  s(27,28,6.5,27,12,33,wool);
  b(17,28,9,4,6,29,holly);
  // Embroidered snow crystal and two rows of contrasting yarn.
  for(const y of [-19,9]) b(-14,y,11.1,32,2.3,3,wool);
  b(-14,-5,11.3,19,2.5,4,wool);b(-14,-5,11.5,4,2.5,19,wool);
  for(const dx of [-5,5])for(const dy of [-5,5])b(-14+dx,-5+dy,11.4,4,2.4,4,wool);
  s(-14,-5,13,6,3.5,6,gold);
  // The hanging tab wraps behind a folded fleece cuff with a recessed mouth.
  for(const y of [-45,-33]) b(-39,y,9,19,5,4,holly);
  b(-47,-39,9,4,5,14,holly);
  b(-14,-34,8,45,14,21,wool);
  s(-14,-39,14,42,7,15,'#ffe4bc');
  s(-14,-39,16.3,33,4,9,'#622d3b');
  for(let i=-2;i<=2;i++)s(-14+i*8,-29,13.5,10,6,12,wool);
  break;
 }
 case 'bedroom_christmas_pants': {
  // A single garment shell on the blue runner. The cuffs are fabric hems,
  // not separate limbs. All nap comes from the common world-scale felt.
  const spruce='#367b69', dark='#24574f', tuck='#438573',
    thread='#d4c391', wool='#f2dfb9', berry='#ad4857';
  p('bedroomChristmasTrousers',0,0,6.4,80,11,152,spruce);
  b(0,-65,11.2,65,3.5,10,dark);
  b(0,-68,13,59,2.5,2,thread);
  for(let j=-5;j<=5;j++)b(j*5,-62,13.2,2.6,1.6,2.6,'#6da38b');
  // Small twin half-curved pocket openings in matching wool, not rigid badges.
  for(const side of [-1,1]){
    const sx=side===1?17:-19;
    s(sx,-39,11.8,18,2.9,20,tuck);
    b(sx,-47,13,15,2,2,dark);
    for(let j=-2;j<=2;j++)b(sx+j*3,-45+j*j*.8,13.7,2.2,1.4,1.8,thread);
  }
  // Warm drawcord stitched along the waist; point no thicker than embroidery.
  s(0,-61,13.8,7.5,3.2,5.5,wool);
  s(-4,-56,13.2,4.3,2.4,10,wool);
  s(4,-57,13.2,4.3,2.4,8.7,wool);
  // A couple of subtle cloth folds stay inside unbroken trouser panels.
  s(-23,19,11.4,18,2,4,tuck); s(-24,23,11.3,17,2,2.5,dark);
  s(19,29,11.4,16,2,3.3,tuck); s(18,33,11.25,17,2,2.5,dark);
  // Softer contrast seam and a low-key cranberry stitch near each ankle.
  for(const x of [-20,16]){
    b(x,68,11.5,20,3.6,10,wool);
    b(x,65,13.1,17,1.6,2.3,berry);
    for(let j=-2;j<=2;j++)b(x+j*3,70,13.6,1.8,1.4,2,'#b79d76');
  }
  break;
 }
 case 'bedroom_santa_hat': {
  const berry='#ae3e50', felt='#d2565e', seam='#8f3549', fleece='#fff0d5';
  // Soft fold, with a low drooping tip off the crown and its separate pomp.
  s(-8,2,8,65,15,55,seam);
  s(-8,1,11,60,17,53,berry);
  s(-2,-16,11,50,15,46,felt);
  s(8,-25,11,43,14,35,felt);
  s(22,-24,10,33,13,29,berry);
  s(32,-17,9,27,12,22,felt);
  s(41,-9,7,21,10,17,berry);
  s(51,-4,10,22,15,22,'#e4c6ad');
  s(52,-5,13,19,14,19,fleece);
  // Raised fleece band: rounded ends and a restrained stitch row.
  b(-10,23,8,67,13,15,'#e4c6ad');
  s(-10,22,12,71,17,18,fleece);
  for(let i=0;i<7;i++)b(-36+i*8,24,20,3,2,2,'#dabf9e');
  break;
 }
 case 'bedroom_candy_cane': {
  const yarn=['#c95060','#fff0d2'];
  // The straight shaft joins the hook continuously; compact overlapping
  // rounded segments follow one curve with regular red/cream bands.
  const r=20, step=4, track:[number,number][]=[];
  for(let y=38;y>=-22;y-=step)track.push([-r/2,y]);
  const cy=-22,cx=r/2;
  for(let i=1;i<=13;i++){
    const a=Math.PI+i*Math.PI/13;
    track.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
  }
  track.push([cx+r,cy+5],[cx+r,cy+9]);
  for(let i=0;i<track.length;i++){
    const [x,y]=track[i];
    s(x,y,6,13,11,13,yarn[Math.floor(i/3)%2]);
  }
  // Ends have sewn, blunt caps rather than look like spikes.
  s(-r/2,39,5,12,10,12,'#c95060');
  break;
 }
 case 'bedroom_sweater': {
  // Flat-laid crewneck. The renderer's first optional rotation is pitch, not
  // yaw: connect tapered, horizontal sleeve panels rather than tipping them up.
  const pine='#276759', spruce='#35816d', wool='#fff1cf', berry='#bc4756';
  b(0,2,5,73,9,88,pine);
  b(0,-1,6,72,11,85,spruce);
  for(const side of [-1,1]){
    b(side*45,-26,5.5,44,10,34,pine);
    b(side*45,-27,6.1,42,10,32,spruce);
    b(side*69,-25,5.3,30,10,27,spruce);
    b(side*72,-25,6,6,10.5,27,berry);
    b(side*79,-25,6,4,10.5,26,wool);
    b(side*87,-25,5.8,14,11,24,'#e6c393');
    for(let j=-2;j<=2;j++)b(side*87,-25+j*4.6,9.7,13,5,4,wool);
  }
  b(0,33,7,70,10,6,berry);
  b(0,43,5.8,69,11,14,'#e6c393');
  for(let i=-6;i<=6;i++)b(i*5,43,10,4.4,5,13,wool);
  s(0,-42,10,40,10,24,wool);
  s(0,-43,13,29,6,16,'#1c403e');
  s(0,-40,15,21,3.5,7,pine);
  // A stitched red-nosed reindeer motif follows the chest, not a rigid badge.
  for(const side of [-1,1]){
    b(side*10,-16,12,4,3.5,16,'#efd093');
    b(side*14,-18,12,11,3.5,4,'#efd093');
    b(side*18,-20,12,4,3.5,8,'#efd093');
    s(side*15,-5,12.4,14,4,9,'#dfa469');
    for(const y of [-13,4,21])s(side*27,y,11.7,4,2.8,5,wool);
  }
  s(0,4,12,33,5,32,'#df985e');
  for(const side of [-1,1])s(side*7,1,14.8,4.5,3,6,night);
  s(0,12,14.5,21,4,14,wool);
  s(0,9,17,10,5,9,'#d83e4b');
  stitch(0,26,11.8,62,7,wool);
  break;
 }
 case 'bedroom_gift': {
  const index=Math.floor(Math.abs(worldX)/80)%wrappings.length;
  const [rim,body,lid,band,bow,trim]=wrappings[index];
  // A fabric band wraps both ways; the card hangs from the raised ties.
  p('block',0,0,28,92,56,87,body);
  p('block',0,0,53,95,9,89,rim);
  p('block',0,0,61,96,14,92,lid);
  p('block',0,0,69,15,5,94,band);p('block',0,0,69,97,5,14,band);
  p('block',0,42,29,15,57,7,band);p('block',0,45,61,15,18,6,band);
  for(const a of [-1,1]){
    p('block',a*45,0,29,6,56,14,band);
    p('block',a*46,0,61,7,18,14,band);
    p('plushRound',a*14,0,79,32,16,18,bow,0,1,a*.29);
    p('plushRound',a*15,-1,82,27,12,16,trim,0,1,a*.29);
    s(a*15,0,87,12,5,8,bow);
  }
  b(0,0,81,14,17,18,band);
  const card=index%2?-1:1;
  b(card*18,23,71,26,3,22,'#fae3b6');
  s(card*11,16,73,6,3,6,'#a16c48'); s(card*21,26,74,8,4,8,'#ce4d59');
  s(card*25,21,74,9,3,5,green);
  if(index%3===0){
    for(const a of [-1,1]){
      b(a*25,44,29,17,3,3,cream);b(a*25,44,29,3,17,3,cream);
      s(a*25,45,29,8,8,5,band);
    }
  }else if(index%3===1){
    for(const a of [-1,1]){
      s(a*25,44,26,12,9,4,cream);
      for(const j of [-1,0,1])s(a*25+j*6,44,j?33:36,5,5,4,cream);
    }
  }else{
    for(const a of [-1,1])for(const sign of [-1,1])
      p('plushRound',a*25+sign*3.5,44,31,10,16,4,cream,0,1,-sign*.52);
  }
  break;
 }
 case 'bedroom_open_gift': {
  // The gift box has become the cat's bed. Retain the three original walls
  // and keep the whole front open at paw height, including the search path.
  const coral='#df7f83', rose='#a04b6d', lining='#ffdbad', velvet='#823c61';
  s(0,0,3,184,9,161,velvet);
  s(0,-2,4,181,10,158,coral);
  s(0,0,6,168,9,151,lining);
  s(0,0,7,152,9,138,'#bb736c');
  s(0,0,8,143,9,130,'#ffd99b');
  for(const x of [-33,33])for(const y of [-18,15,35])s(x,y,11,5,3,5,'#bf7756');
  // A single large cat-shaped headrest with folded ears and embroidered
  // sleep marks. Taper the ears in padded layers, not hard-edged cones.
  s(0,-61,32,175,64,40,rose);
  for(const a of [-1,1]){
    const ear=a*51;
    p('plushPanel',ear,-65,84,51,51,25,coral,0,1,a*.57);
    p('plushPanel',ear,-57,85,40,40,19,lining,0,1,a*.57);
    p('plushPanel',ear,-51,85,30,30,13,'#e9888b',0,1,a*.57);
  }
  s(0,-60,58,157,88,44,coral);
  s(0,-53,56,138,78,45,'#ffe0b9');
  for(const a of [-1,1]){
    for(const q of [-1,1]) p('plushRound',a*21+q*4,-31,67,13,4.5,6,'#663c50',0,1,q*.29);
    s(a*32,-32,56,14,7,8,'#ec9389');
    for(const q of [-1,1]) p('plushRound',a*43,-33,57+q*5,18,3.2,6,'#975464',0,1,a*q*.18);
    s(a*6,-31,52,15,13,8,'#ffc88a');
  }
  s(0,-25,58,11,7,6,'#a34953');
  // Rolled fleece bolsters turn in at both ends. The liner sits well
  // below the roll so the central cushion reads as a soft hollow.
  for(const a of [-1,1]){
    s(a*72,-2,21,42,48,155,rose);
    s(a*73,-4,28,42,50,146,coral);
    s(a*66,-48,37,49,61,56,coral);
    s(a*63,40,17,49,36,62,coral);
    s(a*66,-4,32,34,45,137,lining);
    s(a*61,37,23,37,34,54,lining);
    s(a*56,-41,36,43,42,43,lining);
    s(a*52,51,19,38,30,35,'#ffdfb9');
    s(a*51,58,30,15,6,10,'#df7c80');
    for(const q of [-1,0,1])s(a*51+q*7,49,33,5,4,6,'#e7908d');
    for(let j=-2;j<=2;j++)s(a*85,j*17-7,48-j*j*1.05,3.5,4,9,'#ffcea5');
  }
  s(0,-40,22,114,26,35,lining);
  // A low food dish on a sea-glass placemat beside the nest, away from the
  // search lane. Its enamel rim surrounds a dark well of individual biscuits.
  const bx=139, by=39;
  s(bx,by,2,82,4,65,'#316365');
  s(bx,by,3,75,4,59,'#7eb7a5');
  p('drum',bx,by,6,62,8,56,'#295963');
  p('drum',bx,by,12,56,14,51,'#43968a');
  p('drum',bx,by,18,55,6,50,'#ffe5bd');
  p('drum',bx,by,20,45,3,41,'#804849');
  for(let i=0;i<11;i++){
    const a=i*2.4, r=5.1*Math.sqrt(i);
    s(bx+Math.cos(a)*r,by+Math.sin(a)*r,23+(i%3),9,6,8,['#de8d41','#b65d32','#f6ad60'][i%3]);
  }
  // Paw motif on the front of the bowl.
  s(bx,by+25,10,10,7,4,cream);
  for(let i=-1;i<=1;i++) s(bx+i*5,by+25,16-Math.abs(i)*2,3.8,4,4,cream);
  break;
 }
 default:return false;
 }
 return true;
}

