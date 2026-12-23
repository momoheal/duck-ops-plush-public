/**
 * Small upholstery panels for the boss roster, in the actor's existing local
 * space (+x faces forward, +z is up). Reuse shared stamp families; no hit
 * volumes, entity allocation, texture fetches, or animation clocks.
 */
type Kind = 'smooth' | 'round' | 'heroFur';
type Stamp=(shape:Kind,x:number,y:number,z:number,w:number,h:number,d:number,ink:string,yaw?:number,pitch?:number)=>void;
type Mark = 'wheat'|'chevron'|'anchor'|'shell'|'bobbin'|'petal'|'flake'|'rivet'|'flame'|'radar'|'sun'|'ticket'|'crown';
type Pad=readonly [x:number,z:number,width:number,height:number,base:string,cloth:string,thread:string,mark:Mark];
const pads:Readonly<Partial<Record<string,Pad>>> = {
  harvest: [-.98,.97,.91,.67,'#665934','#a47c42','#ffe0a0','wheat'],
  goose: [-1.29,.89,.89,.64,'#273b34','#527151','#ead390','chevron'],
  blackSail: [-1.16,1.03,1.07,.76,'#222740','#344c67','#fbd58c','anchor'],
  harborBoss: [-1.37,1.00,.86,.68,'#254357','#426e7f','#ffdfb0','shell'],
  foundryBoss: [-1.44,1.48,.95,.74,'#5f3e35','#965d43','#ffc47b','bobbin'],
  broodQueen: [-1.40,1.10,1.01,.75,'#3e5542','#67865d','#f9d89b','petal'],
  frostMarshal: [-1.31,1.02,1.01,.79,'#4d7183','#638c9f','#e1f9f5','flake'],
  ironGuard: [-1.17,.94,1.16,.71,'#4d292d','#7f3e43','#f3c286','rivet'],
  flameAce: [-1.04,1.41,.88,.74,'#703930','#9c4e3c','#ffd27e','flame'],
  radarWarden: [-1.23,1.29,.95,.73,'#315168','#466b84','#b7f1e0','radar'],
  pharaohFalcon: [-1.06,.95,1.05,.72,'#4f6760','#528b82','#ffe1a1','sun'],
  teddyBear: [-1.12,.91,.99,.71,'#6b4842','#a46363','#ffe0a7','ticket'],
  duckKing: [-1.07,1.10,1.11,.76,'#503961','#764c8b','#ffe1a1','crown'],
};
export const BOSS_UPHOLSTERY_TYPES=Object.freeze(Object.keys(pads));

// Emblems use negative space, low pile and a dark welt. The panel face sits
// just below its piping, so the short stitch ends are visibly buried.
export function stampBossUpholstery(part:Stamp,type:string) {
  const p=pads[type]; if(!p) return;
  const [x,z,w,h,base,cloth,ink,mark]=p;
  part('heroFur',x+.13,0,z,.47,h,w,base);
  part('smooth',x-.055,0,z,.15,h*.83,w*.86,cloth);
  const yscale=w*.40,zscale=h*.37;
  const dot=(y:number,v:number,r=.070,c=ink)=>part('round',x-.125,y*yscale,z+v*zscale,.075,r,r,c);
  const line=(y0:number,z0:number,y1:number,z1:number,c=ink,width=.045)=>{
    const ay=y0*yscale,az=z0*zscale, by=y1*yscale,bz=z1*zscale,dy=by-ay,dz=bz-az;
    // Both y and z extents independently survive the high raid camera.
    const along=Math.hypot(dy,dz);
    const yaw=dy<0?-Math.PI/2:Math.PI/2;
    part('smooth',x-.121,(ay+by)*.5,z+(az+bz)*.5,along+width,width,.061,c,yaw,Math.atan2(dz,Math.abs(dy)));
  };
  for(const sign of [-1,1])for(const t of [-.52,0,.52])dot(sign*.88,t,.05);
  switch(mark) {
    case 'wheat':
      line(0,-.70,0,.66);
      for(const s of [-1,1])for(const i of [-1,0,1])line(0,i*.29-.14,s*.37,i*.29+.18);
      break;
    case 'chevron':
      for(const v of [-.31,.18]){line(-.58,v,.0,v+.29);line(0,v+.29,.58,v);} break;
    case 'anchor':
      line(0,-.70,0,.47);dot(0,.60,.12);
      line(-.36,.33,.36,.33);line(-.64,-.16,-.44,-.49);line(-.44,-.49,0,-.65);
      line(0,-.65,.44,-.49);line(.44,-.49,.64,-.16);break;
    case 'shell':
      for(const s of [-1,-.5,0,.5,1])line(0,-.64,s*.63,.51-Math.abs(s)*.2);
      line(-.24,-.58,.24,-.58); break;
    case 'bobbin':
      line(-.54,-.57,.54,-.57);line(-.54,.57,.54,.57);
      for(const j of [-.31,0,.31])line(j-.14,-.43,j+.14,.43);break;
    case 'petal':
      for(let i=0;i<5;i++){ const a=i*Math.PI*.4;dot(.40*Math.sin(a),.58*Math.cos(a),.143); }
      dot(0,0,.123,'#c07058'); break;
    case 'flake':
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
        line(0,0,.60*c,.77*s);dot(.60*c,.77*s,.080);
      } break;
    case 'rivet':
      for(const ys of [-.41,.41])for(const zs of [-.41,.41]){
        dot(ys,zs,.146,'#ba793f');dot(ys,zs,.070);
      } break;
    case 'flame':
      line(-.42,-.35,-.43,.03);line(-.43,.03,.09,.76);
      line(.09,.76,.47,.04);line(.47,.04,.39,-.38);
      line(.39,-.38,0,-.69);line(0,-.69,-.42,-.35);dot(0,-.14,.132);break;
    case 'radar':
      line(-.60,.02,0,.49);line(0,.49,.60,.02);
      line(-.38,-.14,0,.16);line(0,.16,.38,-.14);dot(0,-.52,.14);break;
    case 'sun':
      dot(0,0,.235);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;dot(.61*Math.cos(a),.73*Math.sin(a),.075);}
      break;
    case 'ticket':
      line(-.56,-.55,.56,-.55);line(-.56,.55,.56,.55);
      for(const v of [-.3,0,.3])dot(0,v,.095);
      break;
    case 'crown':
      line(-.62,-.42,.62,-.42);
      line(-.62,-.42,-.68,.37);line(-.68,.37,-.25,.05);line(-.25,.05,0,.68);
      line(0,.68,.25,.05);line(.25,.05,.68,.37);line(.68,.37,.62,-.42);break;
  }
}
