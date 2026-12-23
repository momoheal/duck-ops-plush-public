/**
 * Duck Town railway station clocks. All ink, hands and raised dial layers
 * use one view-local frame; the rear dial is authored for its own viewer.
 */
type ClockShape = 'block' | 'drum' | 'distantBlock' | 'plushPanel' | 'distantRound';
type ClockStamp = (shape: ClockShape, x: number, y: number, height: number, width: number,
  thickness: number, depth: number, color: string, yaw?: number, alpha?: number, pitch?: number) => void;
type Side = 1 | -1;

const NAVY = '#263e42', BRASS = '#efc77d', IVORY = '#fff0cd', INK = '#24353b';

export const RAIL_CLOCK = {
  post: { diameter: 47, pitch: Math.PI * .442, height: 144 },
  hours: 10,
  minutes: 10,
} as const;

export function railClockFrame(x: number, y: number, z: number, side: Side, tilt: number) {
  const sin = Math.sin(tilt), cos = Math.cos(tilt);
  return {
    pitch: side * tilt,
    // u = right for this face's viewer; v = toward XII; n = out of the paper.
    at: (u: number, v: number, n: number): [number,number,number] =>
      [x + side*u, y + side*(-v*cos + n*sin), z + v*sin + n*cos],
    yaw: (du: number,dv: number) => Math.atan2(-side*dv,side*du),
  };
}

export function railClockHandEndpoints(diameter: number, hour: number = RAIL_CLOCK.hours, minute: number = RAIL_CLOCK.minutes) {
  const radius = diameter/2;
  const ah=Math.PI/2-(hour%12+minute/60)*Math.PI/6;
  const am=Math.PI/2-minute*Math.PI/30;
  return [
    {u: radius*.53*Math.cos(ah),v: radius*.53*Math.sin(ah),width:diameter*.063},
    {u: radius*.72*Math.cos(am),v: radius*.72*Math.sin(am),width:diameter*.043},
  ] as const;
}

const RAIL_NUMERALS = {
  I: [[0,-.50,0,.50]],
  V: [[-.40,.50,0,-.50],[0,-.50,.40,.50]],
  X: [[-.38,.50,.38,-.50],[-.38,-.50,.38,.50]],
} as const;

export function stampRailClockDial(stamp: ClockStamp, x: number, y: number, z: number,
  side: Side, diameter: number, tilt: number, alpha: number) {
  const frame=railClockFrame(x,y,z,side,tilt), r=diameter/2;
  const disc=(n:number,w:number,depth:number,color:string) =>
    stamp('drum',...frame.at(0,0,n),w,depth,w,color,0,alpha,frame.pitch);
  disc(-.05,diameter,3.8,NAVY);
  disc(1.23,diameter*.976,2.9,BRASS);
  disc(2.53,diameter*.883,2.02,NAVY);
  disc(3.55,diameter*.837,1.45,IVORY);
  const stroke=(u0:number,v0:number,u1:number,v1:number,n:number,w:number,color:string) => {
    const du=u1-u0,dv=v1-v0;
    stamp('distantBlock',...frame.at((u0+u1)/2,(v0+v1)/2,n),Math.hypot(du,dv)+w*.57,
      1.05,w,color,frame.yaw(du,dv),alpha,frame.pitch);
  };
  // Roman quarters plus small radial ticks. The glyph shapes stay unmirrored
  // because every endpoint, including each letter spacing, shares the frame.
  for(const [word,u,v] of [['XII',0,r*.678],['III',r*.665,0],['VI',0,-r*.66],['IX',-r*.665,0]] as const) {
    const h=diameter*.105, step=h*.55;
    for(let i=0;i<word.length;i++) {
      const l=word[i] as keyof typeof RAIL_NUMERALS, cx=u+(i-(word.length-1)/2)*step;
      for(const [x0,y0,x1,y1] of RAIL_NUMERALS[l])
        stroke(cx+x0*h*.62,v+y0*h,cx+x1*h*.62,v+y1*h,4.60,h*.165,INK);
    }
  }
  for(let h=1;h<12;h++){
    if(h%3===0)continue;
    const a=Math.PI/2-h*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    stroke(r*.69*c,r*.69*s,r*.78*c,r*.78*s,4.58,diameter*.019,INK);
  }
  const [hour,minute]=railClockHandEndpoints(diameter);
  stroke(-hour.u*.13,-hour.v*.13,hour.u,hour.v,5.58,hour.width,INK);
  stroke(-minute.u*.10,-minute.v*.10,minute.u,minute.v,5.77,minute.width,INK);
  disc(6.76,diameter*.119,1.5,BRASS);
}
