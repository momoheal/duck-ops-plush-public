
type Shape = 'plushRound'|'plushPanel'|'smooth'|'block'|'pine'|'round';
type Part = (shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,roll?:number)=>void;

export function stitchBedroomRoach(p:Part, t:number, walk:number) {
  p('plushRound',-4,0,9,33,16,25,'#a96a54');
  p('plushRound',11,0,10,15,14,20,'#72443e');
  p('smooth',-4,0,17,27,2,3,'#663b3c');
  for(const s of [-1,1]){
    p('plushRound',-7,5*s,11,24,13,10,'#ba8061');
    for(const d of [-11,0,9]){
      const k=Math.sin(walk+d*.64)*3;
      p('smooth',d+k,12*s,5,4,4,16,'#6b4843',.35*k);
      p('smooth',d+k,19*s,3,7,4,7,'#cf9070');
    }
    p('smooth',16,5*s,15,4,5,4,'#302127');
    p('smooth',21,6*s,15,12,2,3,'#aa785e', .45);
    p('smooth',26,8*s,19+Math.sin(t*12)*2,7,3,4,'#e5b38a');
  }
}
