/**
 * The Duck King's state apartments. Local origin = middle of the south stair
 * landing; the south-facing façade leaves the original 216-wide gate visible.
 * All dimensions below are decorative: no obstacles, loot or room data here.
 */
type Part = 'distantBlock' | 'distantRound' | 'plushPanel' | 'drum' | 'round' | 'gable' | 'roofLeft' | 'roofRight' | 'crown';
type Stamp = (shape:Part,x:number,y:number,z:number,w:number,h:number,d:number,color:string,
  angle:number,alpha:number,pitch?:number,roll?:number)=>void;
type Flag = (x:number,y:number,z:number,angle:number,scale:number,opacity:number)=>void;

const stone='#f1d39a', porcelain='#fff1c8', shadow='#b88764', brick='#bb6654', garnet='#8e4251';
const slate='#38476d', slateLight='#4a6387', midnight='#273357', gold='#efb044', light='#ffe694';
const glass='#305074', reflection='#6ab4be', plum='#663772', velvet='#a53357';

export function stampStatePalace(cx:number,south:number,zoom:number,open:boolean,alpha:number,stamp:Stamp,flag:Flag,wing:-1|0|1=0){
  const sides=[-1,1], detail=zoom>=.59, near=zoom>=.9;
  const piece=(kind:Part,x:number,y:number,z:number,w:number,h:number,d:number,c:string,
    pitch=0,roll=0,yaw=0,opacity=alpha)=>stamp(kind,cx+x,south+y,z,w,h,d,c,yaw,opacity,pitch,roll);
  const rect=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,roll=0,pitch=0)=>
    piece('distantBlock',x,y,z,w,h,d,c,pitch,roll);
  const round=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>
    piece('distantRound',x,y,z,w,h,d,c);

  // Low embroidered parterres, aligned with the two existing fountains. Keep
  // the red processional aisle, game props and approach lanes passable.
  const inlay=(x:number,y:number,z:number,w:number,d:number,c:string,rotation=0)=>
    piece('distantBlock',x,y,z,w,.42,d,c,0,0,rotation,1);
  // The treasury wings share the state apartments' slate, arcade and goldwork.
  // Their only entrance faces the central garden, never the decorative façade.
  if(wing){
    const cloth=wing<0?plum:'#1f6c72', gem=wing<0?'#c795ef':'#7fded1';
    const landing=-wing*350;
    inlay(landing,-137,1.1,58,100,gold);
    inlay(landing,-137,1.45,58,91,cloth);
    for(const s of sides)inlay(landing+s*22,-137,1.8,3,91,light);
    inlay(landing,-137,1.9,22,22,gold,Math.PI/4);
    inlay(landing,-137,2.3,13,13,gem,Math.PI/4);
    if(open){
      // This gallery is stitched to the visible cutaway's north wall. It is
      // shallow decoration; the lamp line and room furniture remain separate.
      const wall=-277;
      const pip=wing<0?'#b7909f':'#7da8a5';
      const shade=wing<0?'#604260':'#365e63';
      const field=wing<0?'#87617d':'#507e81';
      const stitching='#d5b17e';
      rect(0,wall-1,11,620,7,4,'#b88e70');
      rect(0,wall,14,620,2,4,'#dfbd91');
      for(const x of [-270,-127,127,270]){
        const wide=Math.abs(x)<200;
        const w=wide?132:61;
        rect(x,wall,32,w+4,29,4,'#c59e77');
        piece('distantRound',x,wall+2,32,w,27,4,shade,Math.PI/2);
        rect(x,wall+3,28,w-8,17,3,field);
        rect(x,wall+5,20,w-10,2,2,pip);
        rect(x,wall+5,37,w-18,2,2,pip);
        for(const offset of (wide?[-42,-21,0,21,42]:[-16,0,16])){
          rect(x+offset,wall+5,29,offset===0?7:5,offset===0?7:5,2,stitching,Math.PI/4);
        }
      }
      return;
    }

    rect(0,-153,79,648,53,300,brick);
    rect(0,-2,47,648,92,8,brick);
    for(const [z,h,tint] of [[8,15,shadow],[20,9,porcelain],[92,6,gold]] as const)
      rect(0,4,z,648,h,13,tint);
    mansard(0,-154,102,641,287,38,10);
    for(const s of sides){
      for(let i=0;i<3;i++)arcade(s*(120+i*46),5,24,28,61);
      for(let i=0;i<4;i++)column(s*(97+i*46),9,17,78,10);
      // A clipped corner pavilion, like the two turrets on the south elevation.
      const x=s*271;
      rect(x,-80,65,108,130,178,stone);
      rect(x,10,65,93,90,6,garnet);
      for(const k of sides){
        column(x+k*44,16,10,114,13);
        arcade(x+k*18,15,25,28,74);
      }
      rect(x,15,111,103,6,12,gold);
      mansard(x,-84,126,107,192,42,3);
      piece('drum',x,-67,187,38,10,38,gold);
      round(x,-67,195,37,27,37,slateLight);
      round(x,-67,209,10,11,10,light);
      // Two jambs make the side gate legible even from the birds-eye view.
      column(-wing*327,-137+s*59,0,87,12);
    }
    rect(-wing*327,-137,91,28,9,135,stone);
    rect(-wing*327,-137,97,28,4,135,gold);

    rect(0,-107,74,181,148,237,garnet);
    rect(0,14,72,168,112,8,cloth);
    rect(0,19,13,185,12,16,porcelain);
    rect(0,18,130,180,7,16,gold);
    for(const s of sides)for(const x of [57,80])column(s*x,23,18,118,13);
    // A stuffed escutcheon: metal binding, enamel seal and keyhole.
    piece('drum',0,23,77,87,12,87,gold,Math.PI/2);
    piece('drum',0,29,77,74,10,74,midnight,Math.PI/2);
    rect(0,36,77,40,40,6,gem,Math.PI/4);
    round(0,41,82,17,17,6,midnight);
    rect(0,41,71,9,17,5,midnight);
    mansard(0,-107,145,182,235,50,4);
    piece('drum',0,-83,213,105,9,90,gold);
    piece('drum',0,-83,225,89,19,75,cloth);
    for(let i=-2;i<=2;i++)piece('drum',44*Math.sin(i*.66),-83+37*Math.cos(i*.66),225,6,20,6,porcelain);
    piece('drum',0,-83,236,99,7,84,gold);
    round(0,-83,240,92,46,81,slateLight);
    round(0,-83,264,14,14,14,light);
    flag(cx,south-83,268,.06,.72,alpha);
    return;
  }

  inlay(0,115,.42,396,215,shadow);
  inlay(0,115,.68,382,210,stone);
  inlay(0,175,.96,145,160,gold);
  inlay(0,175,1.23,133,160,velvet);
  for(const side of sides){
    inlay(side*55,173,1.55,4,149,light);
    for(const offset of [247,341,435]) {
      inlay(side*(offset+8),112,.4,110,200,'#e1c695');
      inlay(side*offset,106,.7,95,182,'#f4dfae');
    }
    const x=side*350;
    // The narrow cream walks frame the rosettes. These aren't collision hedges.
    for (const [y,w,d] of [[284,310,200],[743,266,437]]) {
      inlay(x,y,.44,w+18,d+18,'#997b62');
      inlay(x,y,.78,w+9,d+9,'#eed8a4');
      inlay(x,y,1.08,w,d,'#407463');
      inlay(x,y,1.38,w-19,d-19,'#82a95d');
      for (const polarity of sides) {
        const u=x+polarity*w*.245;
        inlay(u,y,1.72,w*.36,d*.76,'#346956');
        inlay(u,y,2.04,w*.314,d*.70,'#70a257');
        for(const end of sides){
          const v=y+end*d*.205;
          inlay(u,v,2.38,52,52,'#e8c985',Math.PI/4);
          inlay(u,v,2.69,43,43,'#b34a65',Math.PI/4);
          if(detail)for(let i=0;i<4;i++){
            const t=i*Math.PI/2;
            piece('distantRound',u+12*Math.sin(t),v+12*Math.cos(t),4.7,16,7,16,
              i%2?'#fc9c7d':'#f8a7a1',0,0,0,1);
          }
          piece('distantRound',u,v,6,15,7,15,'#ffd586',0,0,0,1);
        }
      }
    }
  }

  // Every roof ornament lifts at either threshold; the two seats stay in view.
  if(open){
    // The real throne and royal nests stay in place. Backdrops hug the north
    // wall, well away from the two doors and the middle of the boss arena.
    for(const side of sides){
      const x=side<0?-260:270;
      const colour=side<0?'#256c77':plum;
      inlay(x,-475,1.22,184,136,gold);
      inlay(x,-475,1.56,174,127,colour);
      inlay(x,-475,1.88,157,111,light);
      inlay(x,-475,2.20,150,104,side<0?'#4f9181':velvet);
      // Tall details sit within the thickness of the back wall; no new
      // objects or collision silhouettes on the combat floor.
      const trim=(shape:Part,u:number,v:number,z:number,w:number,h:number,d:number,c:string,r=0)=>
        piece(shape,x+u,-565+v,z,w,h,d,c,0,r,0,1);
      trim('plushPanel',0,0,66,162,121,15,gold);
      trim('plushPanel',0,4,67,151,112,14,colour);
      trim('plushPanel',0,10,72,120,94,8,side<0?'#438779':velvet);
      trim('distantBlock',0,16,20,148,10,16,gold);
      for(const s of sides){
        trim('drum',s*80,10,58,12,116,12,porcelain);
        trim('drum',s*80,10,111,17,6,17,gold);
        trim('round',s*80,10,123,14,17,14,light);
        for(let i=0;i<3;i++){
          trim('plushPanel',s*(41+5*i),18,61+13*i,10,20,4,gold,s*(.87-i*.37));
        }
      }
      if(side>0){
        for(const k of [-1,0,1]){
          trim('distantBlock',k*18,18,84-4*Math.abs(k),13,30,7,gold,-k*.25);
          trim('round',k*22,19,98-4*Math.abs(k),11,11,8,light);
        }
        trim('distantBlock',0,18,67,52,10,8,gold);
        trim('round',0,23,72,12,14,6,'#74ddd3');
      }else{
        trim('round',0,17,78,44,55,14,gold);
        trim('round',0,23,79,37,49,11,porcelain);
        for(const k of [-1,0,1])trim('round',k*9,29,81-k*k*3,7,8,4,'#57ac9a');
      }
    }
    return;
  }

  function arcade(x:number,y:number,bottom:number,w:number,h:number,tint=glass){
    const radius=w*.45, spring=bottom+h-radius;
    rect(x,y,bottom+(h-radius)/2,w,h-radius+1,7,porcelain);
    round(x,y,spring,w,radius*2,8,porcelain);
    rect(x,y+4,bottom+(h-radius)/2+2,w-7,h-radius-2,6,tint);
    round(x,y+4,spring,w-7,radius*2-7,7,tint);
    if(detail){
      rect(x,y+8,bottom+h*.45,w-11,3,2,reflection);
      rect(x,y+8,bottom+h*.5,2.6,h-7,2,stone);
      rect(x,y+8,bottom+2,w+7,4,10,stone);
      if(near)rect(x,y+8,spring,w-9,2.4,2,light);
    }
  };
  function column(x:number,y:number,z:number,h:number,w:number,color=porcelain){
    rect(x,y,z+4,w*1.46,9,w*1.46,stone);
    piece('drum',x,y,z+h/2,w,h-10,w,color);
    rect(x,y,z+h-6,w*1.4,10,w*1.4,porcelain);
    if(detail)for(const dz of [11,h-13])piece('drum',x,y,z+dz,w*1.16,4,w*1.16,gold);
  }
  // A slate mansard is stepped back from a gilded cornice; softly pitched
  // roof panels, brass ridges and tiny dormers keep the silhouette legible.
  function mansard(x:number,y:number,z:number,w:number,d:number,rise:number,ribs:number){
    rect(x,y,z-4,w+15,12,d+16,porcelain);
    rect(x,y,z+3,w+14,5,d+15,gold);
    rect(x,y,z+10,w+10,12,d+12,midnight);
    const run=Math.min(d*.23,46), pitch=Math.atan2(rise,run), span=Math.hypot(rise,run);
    rect(x,y,z+rise*.57,w-18,rise,d-2*run,slate);
    for(const end of sides) {
      const face=y+end*(d-run)/2;
      rect(x,face,z+rise/2+11,w+1,14,span+7,end===1?slateLight:slate,0,end*pitch);
      if(end>0&&detail)for(let i=1;i<ribs;i++){
        rect(x+w*(i/ribs-.5),face+4,z+rise/2+16,4,7,span+6,slate,0,pitch);
      }
      rect(x,y+end*(d/2-run),z+rise+15,w-6,7,8,gold);
    }
    rect(x,y,z+rise+10,w-8,10,d-2*run+8,slate);
    if(ribs>3)for(let i=1;i<ribs;i+=2){
      const px=x+w*(i/ribs-.5),py=y+d/2-run*.45;
      rect(px,py,z+rise*.5+14,34,rise*.65,34,stone);
      rect(px,py+17,z+rise*.5+14,22,rise*.5,5,glass);
      rect(px,py,z+rise*.825+15,42,7,39,gold);
      if(detail)rect(px,py+20,z+rise*.5+14,3,rise*.5,3,porcelain);
    }
  };

  // The long rear gallery and two glazed roof courts replace the blank slab.
  rect(0,-299,79,1448,27,594,midnight);
  rect(0,-317,94,1440,11,551,shadow);
  rect(0,-485,119,1436,46,203,brick);
  mansard(0,-489,141,1440,199,53,20);
  for(const side of sides){
    rect(side*621,-281,123,210,76,468,brick);
    mansard(side*622,-320,153,206,393,40,3);
    for (const y of [-530,-307]) {
      const x=side*587;
      rect(x,y,201,38,82,41,brick);
      rect(x,y,235,45,10,48,stone);
      rect(x,y,242,40,7,42,slate);
    }
    const x=side*342;
    rect(x,-290,103,368,17,200,porcelain);
    rect(x,-290,115,358,16,194,midnight);
    rect(x,-290,123,344,11,176,reflection);
    for(const edge of sides)rect(x,-290+edge*85,129,344,8,9,gold);
    for(let i=-4;i<=4;i++)rect(x+41*i,-290,131,7,8,187,slate);
    rect(x,-290,131,343,7,9,slate);
  }
  // Three projecting pavilions join the two full-length, two-storey wings.
  for(const side of sides){
    const x=side*364;
    rect(x,-98,71,386,142,204,brick);
    for(const [z,h,c] of [[7,13,shadow],[16,8,stone],[68,9,porcelain],[77,4,gold],[142,9,stone]] as const)
      rect(x,6,z,388,h,15,c);
    for(let i=0;i<6;i++){
      const u=side*(217+i*58);
      arcade(u,7,19,32,44);
      arcade(u,7,82,33,52,i%3===1?'#547d92':glass);
    }
    for(let i=0;i<=6;i++)column(side*(188+i*58),15,12,128,12);
    mansard(x,-96,145,381,209,50,6);
    const wing=side*635;
    rect(wing,-108,84,186,168,256,stone);
    rect(wing,21,82,165,154,8,brick);
    for(const [z,h] of [[9,15],[78,10],[156,9]])rect(wing,25,z,193,h,21,porcelain);
    for(const offset of [-49,0,49]){
      arcade(wing+offset,25,17,35,53);
      arcade(wing+offset,25,88,36,60);
    }
    for(const end of sides)column(wing+end*81,31,12,148,18);
    mansard(wing,-110,168,194,265,64,4);
    rect(wing,-104,249,80,9,77,midnight);
    rect(wing,-104,254,71,6,67,gold);
    piece('drum',wing,-104,266,45,19,44,stone);
    round(wing,-104,276,56,38,55,slateLight);
    piece('drum',wing,-104,293,11,16,11,gold);
    round(wing,-104,304,14,14,14,light);
  }

  // Central state balcony. Ground-level paired columns sit outside ±108,
  // never across the locked grille, gold steps or the open doorway.
  rect(0,-135,145,371,120,313,brick);
  for(const side of sides){
    rect(side*149,-91,47,79,94,202,stone);
    rect(side*147,11,48,59,92,4,garnet);
    for(const dx of [120,164])column(side*dx,23,0,96,17,brick);
    rect(side*145,24,63,24,52,4,plum);
    rect(side*145,28,39,24,5,5,gold);
    round(side*145,28,65,15,12,6,gold);
  }
  rect(0,30,93,370,11,60,porcelain);
  rect(0,37,101,376,6,54,gold);
  for(const dx of [-137,-69,0,69,137])arcade(dx,23,106,43,76);
  for(const dx of [-173,-104,-35,35,104,173])column(dx,34,103,87,14);
  for(let i=-8;i<=8;i++){
    piece('drum',i*20,60,114,6,24,6,porcelain);
    if(i%2===0)round(i*20,60,126,9,8,9,light);
  }
  rect(0,60,124,344,6,7,gold);
  mansard(0,-131,195,379,312,69,6);
  // Deep triangular pediment, outlined in cream with an enamel clock.
  rect(0,27,194,393,15,49,porcelain);
  for(const kind of ['gable','roofLeft','roofRight'] as const)
    piece(kind,0,19,234,389,75,57,kind==='gable'?garnet:slate);
  for(const s of sides){
    rect(s*97,51,235,217,10,12,porcelain,-s*.37);
    rect(s*97,55,228,209,4,5,gold,-s*.37);
    for(let j=0;j<3;j++){
      rect(s*(46+21*j),54,221-j*4,22,7,6,gold,-s*.18);
    }
  }
  piece('drum',0,55,233,75,12,75,midnight,Math.PI/2);
  piece('drum',0,62,233,69,10,69,gold,Math.PI/2);
  piece('drum',0,69,233,58,8,58,porcelain,Math.PI/2);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    rect(23*Math.sin(t),74,233+23*Math.cos(t),2.8,i%3?4:7,3,slate,-t);
  }
  rect(6,76,240,19,4,3,midnight,.83);
  rect(-9,76,239,24,3,3,midnight,-.57);
  round(0,78,233,7,6,5,gold);
  // Gold toy crest and embroidered purple flag bind this palace to the King.
  for(let i=-2;i<=2;i++){
    const x=i*10,z=284-Math.abs(i)*4;
    rect(x,49,z,9,27,10,gold,-i*.18);
    round(x+i*2,49,z+13,11,11,11,light);
  }
  rect(0,49,271,54,9,12,gold);
  // The highest pavilion is capped with a fabric lantern, not a flat pad.
  piece('drum',0,-131,279,140,11,113,midnight);
  piece('drum',0,-131,285,135,9,110,gold);
  piece('drum',0,-131,300,118,25,97,glass);
  for(let i=-3;i<=3;i++){
    const a=i*.48;
    piece('drum',58*Math.sin(a),-131+47*Math.cos(a),299,8,25,8,porcelain);
  }
  piece('drum',0,-131,313,129,8,109,gold);
  round(0,-131,318,125,64,106,slateLight);
  round(0,-131,350,20,20,20,light);
  flag(cx,south-131,352,.03,1.32,alpha);
}
