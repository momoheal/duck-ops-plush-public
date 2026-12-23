/** Small sewn illustrations with a readable silhouette at list size (24–26 px).
 * No raster texture/filter: channels keep their own inlays and stitch placement.
 */
type Patch = readonly [ground:string, dark:string, thread:string, art:string];
const PATCHES = {
 petalFan: ['#87566c','#4d2a42','#ffe6c7','<path d="M25 28Q12 27 13 39Q17 50 29 45Q38 56 49 49Q61 59 69 47Q85 48 85 34Q82 20 66 25Q55 14 45 23Q34 14 25 28Z" fill="#f4a6ba"/><path d="M22 33Q30 27 39 39M43 28Q49 29 52 39M68 31Q62 30 61 39M42 46L39 73Q47 79 54 73L55 48" stroke="#57283d" stroke-width="5"/><circle cx="49" cy="43" r="7" fill="#ffdfa1"/>'],
 moonBeacon: ['#4c617b','#24384c','#e9ddbf','<path d="M36 29V23Q48 10 60 23V29M28 33H68L72 66Q70 74 48 75Q26 74 24 66Z" fill="#9dc9df"/><path d="M58 37Q44 37 43 50Q43 62 56 63Q34 70 32 53Q32 35 58 37Z" fill="#fef0b8" stroke="none"/><path d="M63 43h7m-3.5-4v8" stroke="#3d5976" stroke-width="4"/>'],
 mintRay:['#276875','#173945','#e1fff1','<path d="M14 47L49 15L83 47L56 56L47 81L39 56Z" fill="#74efd3"/><path d="M36 40h4m16 0h4M44 47q4 5 8 0"/>'],
 ribbonKoi:['#974b53','#552c47','#ffeed0','<path d="M15 26L34 39Q62 13 83 49Q61 77 34 57L15 70L20 49Z" fill="#ff816c"/><path d="M42 35q-9 14 0 27M65 43h4"/>'],
 honeyHummer: ['#866242','#533a29','#ffe4b8','<path d="M33 38Q13 19 31 20Q40 20 47 39M52 39Q59 17 71 22Q83 29 63 41" fill="#fff4d2"/><path d="M16 51L28 47Q33 37 52 38Q74 37 79 50Q79 65 61 70Q40 76 28 61Z" fill="#f6be67"/><path d="M44 42Q40 52 44 65M57 42Q53 51 57 67" stroke-width="6"/><circle cx="69" cy="50" r="3.5" fill="#533a29" stroke="none"/>'],
 bandages: ['#785e63','#513946','#f5ddd0','<path d="M24 62L61 25Q69 17 76 23L82 29Q88 36 80 44L44 81Q37 87 29 80L23 74Q17 68 24 62Z" transform="translate(-4 -3)" fill="#edc694"/><rect x="37" y="36" width="24" height="23" rx="5" fill="#faf1dc" transform="rotate(-44 48 47)"/><path d="M30 61l4-4M59 35l4-4" stroke="#9e6951" stroke-width="3"/>'],
 medkits: ['#78594f','#50362e','#fff0d1','<path d="M36 34v-6q0-8 12-8t12 8v6M22 39q0-7 7-7h38q7 0 7 7v31q0 7-7 7H29q-7 0-7-7Z" fill="#e8a297"/><path d="M44 42h8v9h9v8h-9v9h-8v-9h-9v-8h9z" fill="#fff8df" stroke="none"/><path d="M29 68v3m38-3v3" stroke="#67443a" stroke-width="3"/>'],
 'full-seams': ['#52736c','#304a43','#f8e3b8','<path d="M32 36v-8q0-7 16-7t16 7v8M24 47q0-13 10-13h28q10 0 10 13v24q-2 7-9 7H33q-7 0-9-7Z" fill="#c7a975"/><path d="M32 52h32v15q0 4-5 4H37q-5 0-5-4Z" fill="#e8c79a"/><path d="M41 59H55M48 54v9" stroke="#76524a" stroke-width="4"/><path d="M75 28v12m-6-6h12M20 31v8m-4-4h8" stroke="#fff1c4" stroke-width="3"/>'],
 'patchwork-palette': ['#735d80','#45354f','#f4e2c7','<path d="M26 29h41v38H26z" fill="#ead3a6" transform="rotate(-12 47 48)"/><path d="M32 31h27v26H32z" fill="#eea29d"/><path d="M58 31h13v26H58z" fill="#95bcd0"/><path d="M32 57h27v16H32z" fill="#b8c488"/><path d="M58 57h13v16H58z" fill="#e4ba73"/><path d="M44 38v8m13 13-6 6m11-24 4 4m-4 17 5 0" fill="none" stroke="#fff4da" stroke-width="3"/>'],
 } satisfies Record<string,Patch>;
export type FeltPatchId=keyof typeof PATCHES;
const url=(body:string)=>'data:image/svg+xml,'+encodeURIComponent(body);
const cache=new Map<FeltPatchId,string>();
export function feltPatch(id:string): string|undefined {
 if(!Object.prototype.hasOwnProperty.call(PATCHES,id))return;
 const key=id as FeltPatchId, old=cache.get(key);
 if(old)return old;
 const [ground,dark,thread,art]=PATCHES[key];
 const value=url(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><linearGradient id="felt" x2=".2" y2="1"><stop stop-color="${ground}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><rect x="4" y="7" width="88" height="85" rx="22" fill="${dark}"/><rect x="4" y="3" width="88" height="85" rx="22" fill="url(#felt)" stroke="${dark}" stroke-width="2"/><rect x="10" y="9" width="76" height="73" rx="17" fill="none" stroke="${thread}" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round" opacity=".87"/><g stroke="${dark}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`);
 cache.set(key,value);return value;
}
const status=(ink:string,base:string,mark:string)=>url(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" stroke="${ink}" stroke-width="1.3" fill="${base}"/><path d="${mark}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
export const achievementStatusIcon={
 locked:status('#573d51','#ecdac7','M8 11V8.5a4 4 0 0 1 8 0V11M7 11h10v8H7z'),
 earned:status('#2c584f','#d0e9c9','m6.5 12 3.5 3.5 7.5-8'),
};
