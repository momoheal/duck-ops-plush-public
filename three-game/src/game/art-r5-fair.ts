type Shape='drum'|'plushRound'|'plushPanel';
type Part=(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:string,
    pitch?:number,alpha?:number,roll?:number)=>void;

// Decorative inset for the original well's lower plinth and contact shadow.
// All upper parts remain within the original x/y silhouette and z ceiling.
const crown: ReadonlyArray<readonly [Shape,number,number,number,number,number,number,string]> = [
  ['drum',0,0,15,54,5,48,'#668ab0'],
  ['drum',0,0,17,48,3,42,'#34798b'],
  ['drum',0,-2,18,38,2,35,'#78bfc4'],
  ['plushRound',0,-3,26,15,17,15,'#b8839f'],
  ['plushRound',0,-3,34,31,13,27,'#efb4b1'],
  ['drum',0,-3,40,23,4,21,'#b56287'],
  ['plushRound',0,-3,47,12,15,12,'#ffce83'],
  ['plushPanel',0,-2,48,3.2,10,2.4,'#fff0c2'],
  ['plushRound',-18,6,19,8,2.6,4,'#c4e6d8'],
  ['plushRound',-11,14,19,10,2.5,4,'#d6e9ce'],
  ['plushRound',2,17,19,12,2.5,4,'#d6e9ce'],
  ['plushRound',16,8,19,9,2.6,4,'#c4e6d8'],
];

export function stampPlaylandWishWell(part:Part, buttonAge=-1):void {
  for (const [s,x,y,z,w,h,d,c] of crown) part(s,x,y,z,w,h,d,c);
  // A small cloth four-hole button crosses the front-right rim, then contacts
  // the basin at z=20.4. The original world ripple is its only landing effect.
  const f=buttonAge/.32;
  if(!(f>=0&&f<1))return;
  const x=20-7*f, y=25-14*f, z=35-14.6*f+3.5*Math.sin(Math.PI*f);
  const a=.12+f*1.8, c=Math.cos(a), s=Math.sin(a);
  part('drum',x,y,z,15.6,2.8,15.6,'#8d4f69');
  part('drum',x,y,z+1.28,13.15,1.18,13.15,'#ea9f9e');
  for(const u of [-2.6,2.6])for(const v of [-2.6,2.6]){
    const px=x+u*c-v*s, py=y+u*s+v*c;
    part('drum',px,py,z+1.93,2.72,.14,2.72,'#59364d');
  }
}
