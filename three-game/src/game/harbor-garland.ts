/**
 * Two existing dockside ropes share one accepted signal. No emitters,
 * point lights, extra state, sounds, or gameplay objects are created.
 */
export const HARBOR_GARLAND_CUE='dock-lights';
export function harborGarlandIndex(x:number,y:number):0|1|undefined {
  return y!==830 ? undefined : x===1400 ? 0 : x===1700 ? 1 : undefined;
}
const QUIET_TINTS=['#bca783','#ae8179','#8eaea1','#c3b49a'] as const;
const WARM_TINTS=['#edbf70','#e5ab93','#bbd1a1','#f0d7a1'] as const;
export function harborLampColor(rope:0|1,slot:number,age:number) {
  if(rope===1&&slot===7) return '#69616b';
  const count=rope*9+slot-1;
  const lit=age>=.04+count*.048 && age<1.17;
  return (lit ? WARM_TINTS : QUIET_TINTS)[slot%4];
}
