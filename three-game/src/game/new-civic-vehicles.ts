// Three original make-believe civilian toy vehicles. Forward is local -X,
 // matching the existing ground-vehicle renderer; no real brand marks.
type Shape = 'block'|'plushBlock'|'smooth'|'round'|'tankWheel'|'drum';
type Part = (shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,pitch?:number,opacity?:number,roll?:number,yaw?:number)=>void;
const felt='#f6dfb3', dark='#39454b', glass='#46636a', seam='#beaa84', tire='#363a38';
export function stampNewCivicVehicle(kind:string, paint:string|undefined, wreck:boolean, p:Part, shadow:(w:number,d:number)=>void):boolean {
  const bus=kind==='drive_buttonline', mail=kind==='drive_thimble_post', bug=kind==='drive_bramble_beetle';
  if (!bus&&!mail&&!bug) return false;
  const body=wreck?'#675b52':paint??(bus?'#a36691':mail?'#c87969':'#dba750');
  const cream=wreck?'#998d78':felt, windows=wreck?'#40484b':glass;
  const len=bus?94:mail?90:76, halfTrack=bug?19:20.5, axle=bug?25:28, wheel=bug?23:21;
  shadow(len+5,54);
  p('plushBlock',0,0,12,len-7,9,34,dark);
  for(const ax of [-axle,axle])for(const side of [-1,1]){
    p('tankWheel',ax,side*halfTrack,wheel/2,wheel,wheel,9,tire);
    p('tankWheel',ax,side*(halfTrack+4.7),wheel/2,11,11,2.1,cream);
    p('tankWheel',ax,side*(halfTrack+5.9),wheel/2,5.1,5.1,1.2,body);
    for(const z of [-5,5]) p('block',ax,side*(halfTrack+5.6),wheel/2+z,2.6,1,1.2,seam);
  }
  if(bus){
    p('plushBlock',0,0,24,90,22,41,body);
    p('plushBlock',0,0,42,86,21,39,cream);
    p('plushBlock',0,0,53,83,6,40,body);
    // Tall one-box silhouette: upholstered bullnose, split front glass, rounded side glazing.
    p('smooth',-43,0,28,10,18,36,cream);
    for(const side of [-1,1]){
      p('plushBlock',-42,side*9,43,3.8,14,14,windows);
      for(const u of [-25,-4,17,34])p('plushBlock',u,side*20,43,16,13,2.5,windows);
      p('block',-5,side*21.1,32,2,29,1.6,seam);
      p('block',-2,side*22,29,4.7,1.7,1.1,cream);
      p('smooth',-30,side*22.2,35,5,3,5,cream);
      p('block',0,side*21,32,62,1.5,1.6,cream);
      for(let u=-32;u<=32;u+=8)p('block',u,side*21.8,21,3,1.5,1.15,'#dec6a1');
      p('plushBlock',-43,side*15,26,4.5,8,8,cream);
      p('plushBlock',43,side*15,28,3.5,6,6,'#a14c4c');
    }
    p('plushBlock',-46,0,15,5,6,39,cream);
    p('plushBlock',46,0,15,5,6,39,cream);
    p('plushBlock',42.9,0,43,3,12,29,windows);
    p('block',44.4,0,43,1,12,1.8,cream);
    p('plushBlock',-31,0,57,20,4,17,cream); // soft route-card above the windshield
    for(const u of [-37,-31,-25])p('round',u,0,59,3.5,1.2,3.5,body);
    p('plushBlock',15,0,56,25,4,20,cream);
  } else if(mail){
    // Distinct split cab and taller, pale cargo panel with a sewn envelope seal.
    p('plushBlock',0,0,23,87,20,38,body);
    p('plushBlock',17,0,40,52,32,39,body);
    p('plushBlock',17,0,56,51,5,40,cream);
    p('plushBlock',-25,0,38,30,23,37,cream);
    p('smooth',-39,0,27,16,13,35,body);
    p('plushBlock',-38,0,42,4,12,29,windows);
    for(const side of [-1,1]){
      p('plushBlock',-27,side*19,40,17,13,2.3,windows);
      p('block',-17,side*19.8,30,1.7,15,1.4,seam);
      p('block',-19,side*20.7,30,4,1.4,1.1,cream);
      p('plushBlock',17,side*20.3,39,29,19,2.5,cream);
      p('block',17,side*22,44,25,1.2,1.1,seam);
      p('block',8,side*22,38,12,1.2,1.1,body,0,1,0,-.03);
      p('block',25,side*22,38,12,1.2,1.1,body,0,1,0,.03);
      p('round',17,side*22.3,38,7,7,2.5,body); // wax-button seal
      p('round',-43,side*13,26,5,8,8,cream);
      p('plushBlock',43,side*13,27,3,7,7,'#a14c4c');
      for(let u=-4;u<39;u+=7)p('block',u,side*20.8,23,3,1.2,1,'#f0c1a7');
    }
    p('block',44,0,39,1.3,29,32,seam);
    p('block',44.8,0,39,1.2,25,1.6,body);
    p('plushBlock',-46,0,14,4.5,5,35,cream);
    p('plushBlock',45,0,14,4.5,5,35,cream);
    // Visible stitched mail envelope on the roof (not a real postal logo).
    p('plushBlock',19,0,59,24,2.2,18,body);
    p('plushBlock',19,0,60,21,1.5,15,cream);
    p('block',15,-3.8,61.0,12,.9,1.25,body,0,1,0,.62);
    p('block',15,3.8,61.0,12,.9,1.25,body,0,1,0,-.62);
    p('round',21,0,61.1,4.6,1.2,4.6,body);
  } else {
    // Rounded vintage compact toy, puffed fenders and a flat wicker roof pouch.
    p('smooth',-3,0,23,75,24,37,body);
    p('smooth',0,0,36,46,31,34,body);
    p('smooth',-14,0,38,24,22,31,windows);
    p('smooth',15,0,38,19,21,31,windows);
    p('smooth',1,0,47,38,11,32,cream);
    for(const side of [-1,1]){
      p('plushBlock',-2,side*16.9,38,24,12,2.4,windows);
      p('block',0,side*18.3,37,2.2,14,1.3,body);
      p('block',-7,side*19.1,28,4,1.6,1.3,cream);
      for(const u of [-axle,axle])p('smooth',u,side*17,25,28,13,16,body);
      p('round',-37,side*12,27,7,10,10,cream);
      p('round',34,side*12,24,4,7,8,'#a14c4c');
      for(const u of [-12,-6,6,12])p('block',u,side*18.5,23,2.4,1.2,1,cream);
    }
    p('plushBlock',-38,0,16,5,6,30,cream);
    p('plushBlock',38,0,16,5,6,30,cream);
    p('plushBlock',2,0,52,22,6,19,'#ad7957');
    for(const u of [-6,10])p('plushBlock',u,0,55,2.5,2.2,20,cream);
  }
  return true;
}
