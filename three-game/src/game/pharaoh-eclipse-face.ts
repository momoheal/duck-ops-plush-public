// Match the existing painted sunspot cooling moment, without changing it.
export const pharaohEclipseAt = (phase:number) => phase ? 3.1 : 2.6;

export function pharaohEclipseSquint(phase:number, link:{id:string;age:number}|undefined, quiet:boolean):number {
  if (quiet || link?.id !== 'pharaohFalcon') return 0;
  const elapsed=link.age-pharaohEclipseAt(phase);
  if (!(elapsed>0 && elapsed<.38)) return 0;
  const u=elapsed/.38;
  // Tight feather on the eclipse, then a slower return to the familiar eye.
  const angled=u<.32 ? u/.32 : (1-u)/.68;
  return angled*angled*(3-2*angled);
}
