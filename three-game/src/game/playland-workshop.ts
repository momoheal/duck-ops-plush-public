/** A silent, raid-local flourish. No loose screws are collectible. */
export const WORKSHOP_BOX = {x:2298,y:491,item:'magnet'} as const;
export const SCREW_TRAY = {x:2335,y:455} as const;
const START=[[-27,-15,.36],[-2,-29,-.61],[26,-15,.78]] as const;
export const SCREW_COLORS=['#879b9b','#c6a87b','#92a9a8'] as const;
export function screwPose(i:number, elapsed:number, reduced:boolean) {
  const [sx,sy,yaw]=START[i];
  const raw=elapsed<0 ? 0 : reduced ? 1 : Math.max(0,Math.min(1,(elapsed-i*.075)/.49));
  const t=raw*raw*(3-2*raw);
  return {x:SCREW_TRAY.x + sx*(1-t) + (i-1)*10*t,
    y:SCREW_TRAY.y + sy*(1-t) + (i===1?-1:1)*t,
    z:2.6 + 2.8*t + 6*Math.sin(Math.PI*t),
    yaw:yaw + (i===1?-1:1)*t*.86};
}
