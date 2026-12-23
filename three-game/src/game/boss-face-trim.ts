/**
 * Tactile facial trim seated on existing head meshes. Only authored boss ids
 * are admitted; ordinary desert raptors and shared duck faces remain untouched.
 * No new textures, rig channels, timers, or effects batches.
 */
type Stamp=(shape:'round',x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw?:number)=>void;
type Surface = readonly [number,number,number,number,number,number,number?];
type Bead = readonly [number,number,number,number,number,number,string,number?];
const defaultHead:Surface=[.36,0,1.55,1.34,1.35,1.35];
const cheek:Surface=[.757,.39,1.43,.51,.374,.47];
const birdMarks={
  harvest: ['#8b562f','#ffdd83',.119,.104,'sun'],
  harborBoss: ['#50484b','#e8c999',.112,.101,'spray'],
  broodQueen: ['#6b493e','#efb29d',.123,.111,'petal'],
  frostMarshal: ['#415966','#c8ddd7',.107,.102,'snow'],
  flameAce: ['#77483d','#ffbf86',.116,.105,'sparks'],
  teddyBear: ['#785043','#ffe0b6',.113,.105,'bear'],
  duckKing: ['#70464d','#ebbb78',.109,.109,'crown'],
} as const;
// Vector is (forward, lateral, up); native face ellipsoids are seated at
// exactly their renderer transforms. Solve the front ray once at module load.
function seat(s:Surface,y:number,z:number,depth:number,height:number,width:number,ink:string,yaw=0):Bead {
  const [x0,y0,z0,w,h,d,a=0]=s,c=Math.cos(a),sn=Math.sin(a),Y=y-y0,Z=z-z0;
  const wx=4/(w*w),dw=4/(d*d),u=c*c*wx+sn*sn*dw;
  const v=2*c*sn*(wx-dw)*Y,k=(sn*sn*wx+c*c*dw)*Y*Y+4*Z*Z/(h*h)-1;
  const front=(-v+Math.sqrt(Math.max(0,v*v-4*u*k)))/(2*u);
  // Bias into the surface to avoid floating side-profile dots; the visible
  // ridge is limited to roughly half of the short 0.035–0.065 local X depth.
  return [x0+front-depth*.11,y,z,depth,height,width,ink,yaw];
}
const marks:Record<string,Bead[]>={};
function add(id:string,s:Surface,y:number,z:number,depth:number,h:number,w:number,col:string,yaw=0){
  (marks[id]??=[]).push(seat(s,y,z,depth,h,w,col,yaw));
}
function pair(id:string,s:Surface,y:number,z:number,depth:number,h:number,w:number,col:string){
  for(const side of [-1,1]) add(id,[s[0],s[1]*side,s[2],s[3],s[4],s[5],(s[6]??0)*side],y*side,z,depth,h,w,col);
}
for(const [id,[brow,thread,width,,mark]] of Object.entries(birdMarks)){
  // Two tapered brow knots follow the sphere, clear of the button pupil.
  for(const side of [-1,1]){
    add(id,defaultHead,side*.354,1.927,.063,.070,.120,brow);
    add(id,defaultHead,side*.452,1.945-(id==='harvest'?.012:0),.061,.055,.108,brow);
  }
  // Eight primary color treatments deliberately use different spacing/length.
  const pattern:Record<typeof mark,readonly (readonly [number,number,number,number])[]>={
    sun:    [[.413,1.472,width,.046],[.487,1.432,.058,.044]],
    spray:  [[.386,1.427,.046,.045],[.474,1.441,.054,.059]],
    petal:  [[.411,1.445,width,.056],[.477,1.496,.049,.059]],
    snow:   [[.413,1.424,.069,.055],[.484,1.470,.047,.041]],
    sparks: [[.412,1.426,width,.061],[.481,1.471,.064,.049]],
    bear:   [[.380,1.417,.054,.051],[.452,1.426,.051,.047]],
    crown:  [[.409,1.454,.077,.065],[.484,1.439,.058,.045]]
  };
  for(const [y,z,diam,v] of pattern[mark]) pair(id,cheek,y,z,.046,v,diam,thread);
}
const gooseLens:Surface=[1.02,.34,2.34,.28,.29,.43,-.25];
pair('goose',gooseLens,.246,2.26,.046,.041,.093,'#7c8e78');
pair('goose',gooseLens,.326,2.245,.046,.043,.098,'#b1aa7d');
pair('goose',gooseLens,.413,2.26,.046,.045,.078,'#756f56');
const piratePatch:Surface=[1.12,.39,1.75,.22,.44,.49];
for(const [y,z] of [[.28,1.879],[.38,1.931],[.49,1.88],[.53,1.775],[.46,1.632],[.345,1.632]])
  add('blackSail',piratePatch,y,z,.048,.065,.063,'#a28a69');
const pirateCheek:Surface=[.75,-.32,1.57,.78,.94,.84];
add('blackSail',pirateCheek,-.53,1.6,.054,.058,.09,'#ca8c72');
add('blackSail',pirateCheek,-.61,1.56,.052,.048,.07,'#e5a58c');
// Guard's front is flat: thin stitch tips just cross the x=1.015 plate.
for(const side of [-1,1])for(const i of [0,1,2])
  (marks.ironGuard??=[]).push([1.014,side*(.236+i*.08),1.705+.023*i,.052,.048,.072,i===1?'#b89063':'#85604c']);
// Foundry's raised cloth visor hides the common brow/cheek area.
// Work on its own front strip instead of moving buried eye marks outwards.
for(const side of [-1,1])for(const i of [0,1,2]){
  const y=side*(.261+i*.065);
  (marks.foundryBoss??=[]).push([.925,y,2.23+.027*i,.063,.059,.078,
    i===2?'#f6bd76':'#b77953']);
}
const radarLens:Surface=[.92,0,1.92,.23,.25,.92];
pair('radarWarden',radarLens,.275,1.867,.049,.049,.095,'#cbe3c7');
pair('radarWarden',radarLens,.359,1.873,.045,.041,.081,'#6fc3ba');
pair('radarWarden',radarLens,.205,1.835,.045,.041,.062,'#87aeb1');
const pharaohEye:Surface=[.72,.44,1.73,.21,.2,.19];
pair('pharaohFalcon',pharaohEye,.405,1.664,.038,.045,.055,'#e6b54b');
pair('pharaohFalcon',pharaohEye,.453,1.65,.038,.042,.059,'#f5d680');
pair('pharaohFalcon',pharaohEye,.503,1.679,.038,.042,.053,'#ad8541');

export const BOSS_FACE_TYPES=Object.freeze(Object.keys(marks));
export function stampBossFaceTrim(part:Stamp,id:string,rage:boolean,visorTravel=0) {
  const m=marks[id];if(!m)return;
  // No ivory catchlight or decorative brow across the enlarged red rage eyes.
  const start=id==='teddyBear'&&rage?4:0;
  if(id==='foundryBoss'&&visorTravel!==0) {
    for(let i=start;i<m.length;i++){
      const [x,y,z,w,h,d,c]=m[i];
      part('round',x,y,z-visorTravel,w,h,d,c);
    }
  } else for(let i=start;i<m.length;i++)part('round',...m[i]);
}
