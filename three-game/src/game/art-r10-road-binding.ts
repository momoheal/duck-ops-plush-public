// R10 textile road shoulders: dye and embroider only the existing union silhouette.
// Called during texture bake, not the animation loop. No new raster layer, draw pass, or mask.
type RGB=readonly [number,number,number];
type Binding=readonly [hem:RGB, welt:RGB, thread:RGB, step:number];
const palette:Readonly<Record<string,Binding>>={
  island:[[126,111,80],[232,201,149],[238,211,166],17],
  skerries:[[116,119,94],[227,192,141],[240,218,177],20],
  spool:[[146,117,78],[237,193,145],[244,217,168],17],
  harbor:[[112,128,122],[174,166,146],[230,219,188],22],
  foundry:[[126,107,93],[194,171,131],[223,197,152],21],
  hatchery:[[119,82,99],[155,173,146],[252,223,181],18],
  outpost:[[102,145,164],[154,187,197],[219,235,237],23],
  mausoleum:[[136,114,103],[198,168,119],[235,210,156],20],
  airbase:[[107,121,119],[153,161,151],[218,217,194],24],
  desert:[[141,90,64],[204,147,99],[242,201,153],19],
  playland:[[156,104,106],[224,163,142],[247,219,181],18],
};

/** Omit on training, to keep instructional course markings the same. */
export function r10RoadBinding(id?:string):Binding|undefined { return id ? palette[id] : undefined; }

const cap=(n:number)=>n<0?0:n>1?1:n;
const band=(z:number,mid:number,r:number)=>cap(1-Math.abs(z-mid)/r);

export function paintR10ShoulderPixel(data:Uint8ClampedArray,i:number,z:number,along:number,across:number,
  shade:Binding,promenade:boolean):void {
  // Alpha belongs to the original path. Center lanes, overlaps, and the landscape stay untouched.
  if(z>=24 || !data[i+3])return;
  const [hem,welt,thread,d]=shade;
  const edge=band(z,3.7,4.8)*(promenade?.27:.53);
  const piping=band(z,8.4,2.2)*(promenade?.38:.58);
  const lower=band(z,7,1.75)*.14;
  const phase=(along+across*.24)%d;
  const stitch=phase>d*.19&&phase<d*.61
    ? band(z,12.6+(phase-d*.4)*.23,1.8)*.72 : 0;
  // Very low-contrast facing, broken by a larger repeat so the eye does not read a lane marker.
  const rib=band(z,17.1,6.2)*.13*((Math.floor((along+across*.11)/13)&1)?1:.26);
  for(let k=0;k<3;k++){
    let c=data[i+k];
    c+=(hem[k]-c)*edge;
    c+=(hem[k]-c)*lower;
    c+=(welt[k]-c)*(piping+rib);
    data[i+k]=c+(thread[k]-c)*stitch;
  }
}
