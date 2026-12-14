export const handheld = typeof window !== 'undefined' &&
  (!!window.matchMedia?.('(pointer: coarse)').matches || (typeof navigator!=='undefined' && navigator.maxTouchPoints>0));
const key='duckops:frame-limit';
function readLimit(){
  try {
    const n=Number(localStorage.getItem(key));
    if(n===30||n===45||n===60)return n;
  } catch { /* private browsing */ }
  return handheld?45:60;
}
export let frameLimit=readLimit();
export function setFrameLimit(value:number) {
  if(value!==30&&value!==45&&value!==60)return;
  frameLimit=value;
  try{localStorage.setItem(key,String(value))}catch{ /* session only */ }
}
export const frames={drawn:0};
