import * as THREE from 'three';

/** One cut piece of felt. An open inseam in the outline, no joined cylinders. */
export function makeChristmasTrouserShell() {
  const c=new THREE.Shape();
  const x=(v:number)=>v/80, z=(v:number)=>v/152;
  const curve=(a:number,b:number,d:number,e:number,f:number,g:number)=>
    c.bezierCurveTo(x(a),z(b),x(d),z(e),x(f),z(g));
  c.moveTo(x(-32),z(-70));
  curve(-20,-73,22,-73,32,-70);
  curve(34,-65,34,-61,35,-56);
  curve(39,-48,39,-33,37,-23);
  curve(35,4,32,29,28,57);
  curve(28,66,27,71,24,73);
  curve(20,75,12,75,7,72);
  curve(5,65,6,58,6,48);
  curve(5,18,4,1,0,-11);
  curve(-5,-10,-7,18,-8,40);
  curve(-9,52,-9,65,-10,71);
  curve(-15,74,-23,74,-29,71);
  curve(-31,65,-31,55,-32,46);
  curve(-36,20,-37,-2,-38,-24);
  curve(-40,-38,-39,-49,-35,-56);
  curve(-34,-61,-34,-66,-32,-70);
  c.closePath();
  const felt=new THREE.ExtrudeGeometry(c,{
    depth:.59, bevelEnabled:true, bevelThickness:.135, bevelSize:.029,
    bevelSegments:3, curveSegments:4, steps:1,
  });
  return felt.rotateX(Math.PI/2).translate(0,.295,0);
}

