import type { EnemyType } from './data';
import i0_0 from '../assets/boss-museum/cookieCat-front.webp?inline';
import i0_1 from '../assets/boss-museum/cookieCat-left45.webp?inline';
import i0_2 from '../assets/boss-museum/cookieCat-right45.webp?inline';
import i1_0 from '../assets/boss-museum/harvest-front.webp?inline';
import i1_1 from '../assets/boss-museum/harvest-left45.webp?inline';
import i1_2 from '../assets/boss-museum/harvest-right45.webp?inline';
import i2_0 from '../assets/boss-museum/goose-front.webp?inline';
import i2_1 from '../assets/boss-museum/goose-left45.webp?inline';
import i2_2 from '../assets/boss-museum/goose-right45.webp?inline';
import i3_0 from '../assets/boss-museum/blackSail-front.webp?inline';
import i3_1 from '../assets/boss-museum/blackSail-left45.webp?inline';
import i3_2 from '../assets/boss-museum/blackSail-right45.webp?inline';
import i4_0 from '../assets/boss-museum/harborBoss-front.webp?inline';
import i4_1 from '../assets/boss-museum/harborBoss-left45.webp?inline';
import i4_2 from '../assets/boss-museum/harborBoss-right45.webp?inline';
import i5_0 from '../assets/boss-museum/foundryBoss-front.webp?inline';
import i5_1 from '../assets/boss-museum/foundryBoss-left45.webp?inline';
import i5_2 from '../assets/boss-museum/foundryBoss-right45.webp?inline';
import i6_0 from '../assets/boss-museum/broodQueen-front.webp?inline';
import i6_1 from '../assets/boss-museum/broodQueen-left45.webp?inline';
import i6_2 from '../assets/boss-museum/broodQueen-right45.webp?inline';
import i7_0 from '../assets/boss-museum/frostMarshal-front.webp?inline';
import i7_1 from '../assets/boss-museum/frostMarshal-left45.webp?inline';
import i7_2 from '../assets/boss-museum/frostMarshal-right45.webp?inline';
import i8_0 from '../assets/boss-museum/ironGuard-front.webp?inline';
import i8_1 from '../assets/boss-museum/ironGuard-left45.webp?inline';
import i8_2 from '../assets/boss-museum/ironGuard-right45.webp?inline';
import i9_0 from '../assets/boss-museum/flameAce-front.webp?inline';
import i9_1 from '../assets/boss-museum/flameAce-left45.webp?inline';
import i9_2 from '../assets/boss-museum/flameAce-right45.webp?inline';
import i10_0 from '../assets/boss-museum/radarWarden-front.webp?inline';
import i10_1 from '../assets/boss-museum/radarWarden-left45.webp?inline';
import i10_2 from '../assets/boss-museum/radarWarden-right45.webp?inline';
import i11_0 from '../assets/boss-museum/pharaohFalcon-front.webp?inline';
import i11_1 from '../assets/boss-museum/pharaohFalcon-left45.webp?inline';
import i11_2 from '../assets/boss-museum/pharaohFalcon-right45.webp?inline';
import i12_0 from '../assets/boss-museum/teddyBear-front.webp?inline';
import i12_1 from '../assets/boss-museum/teddyBear-left45.webp?inline';
import i12_2 from '../assets/boss-museum/teddyBear-right45.webp?inline';
import i13_0 from '../assets/boss-museum/duckKing-front.webp?inline';
import i13_1 from '../assets/boss-museum/duckKing-left45.webp?inline';
import i13_2 from '../assets/boss-museum/duckKing-right45.webp?inline';

export const BOSS_VIEWS = ['front', 'left45', 'right45'] as const;
export type BossView = typeof BOSS_VIEWS[number];
type Exhibit = { id:EnemyType; en:string; detail:readonly [string,string]; images:readonly [string,string,string] };
export const BOSS_MUSEUM: readonly Exhibit[] = [
  { id:"cookieCat",en:"Chonk, King of Cookies",detail:["纽扣眼、焦糖色绒毛和短胡须。","Button eyes, caramel felt and little whisker stitches."],images:[i0_0,i0_1,i0_2] },
  { id:"harvest",en:"Harvest Scarecrow",detail:["草编宽檐下藏着两缕麦色眉线。","Wheat-gold stitches peek out under the broad straw brim."],images:[i1_0,i1_1,i1_2] },
  { id:"goose",en:"Goose Boss",detail:["墨镜下沿有低调的橄榄金线。","Olive-gold stitching traces the dark lenses."],images:[i2_0,i2_1,i2_2] },
  { id:"blackSail",en:"Captain Black Sail",detail:["深蓝帽下，一边是纽扣眼，一边是绣边眼罩。","A button eye and a stitched patch sit below the navy hat."],images:[i3_0,i3_1,i3_2] },
  { id:"harborBoss",en:"Captain Ironhook",detail:["海蓝帽檐下是贝壳色的短针脚。","Shell-colored stitches sit below the sea-blue brim."],images:[i4_0,i4_1,i4_2] },
  { id:"foundryBoss",en:"Furnace Foreman",detail:["铜色短针沿护面罩向外展开。","Copper tacks mark the outer edges of the visor."],images:[i5_0,i5_1,i5_2] },
  { id:"broodQueen",en:"Broodqueen",detail:["花叶头冠配花瓣色的面颊绣线。","Petal-colored cheek embroidery echoes her leafy crown."],images:[i6_0,i6_1,i6_2] },
  { id:"frostMarshal",en:"Frostfeather Marshal",detail:["冰蓝绒帽下是霜白针脚。","Pale frost stitches sit beneath the blue cap."],images:[i7_0,i7_1,i7_2] },
  { id:"ironGuard",en:"Ironwall Commander",detail:["深色面罩上压着三枚黄铜色短针。","Brass tacks add a fabric edge to the dark faceguard."],images:[i8_0,i8_1,i8_2] },
  { id:"flameAce",en:"Flame Ace",detail:["琥珀风镜下是暖橙色面颊绣线。","Warm orange stitches sit beneath the amber goggles."],images:[i9_0,i9_1,i9_2] },
  { id:"radarWarden",en:"Frost Radar Warden",detail:["浅青色短针沿宽幅风镜排列。","Ice-green stitching follows the wide visor."],images:[i10_0,i10_1,i10_2] },
  { id:"pharaohFalcon",en:"Pharaoh Falcon",detail:["金色针脚沿鹰眼下缘排开。","Gold thread runs along the lower edge of the falcon eye."],images:[i11_0,i11_1,i11_2] },
  { id:"teddyBear",en:"Teddy King",detail:["红心冠下是暖色纽扣眼和浅奶油绣线。","Warm button eyes and cream thread sit beneath a heart crown."],images:[i12_0,i12_1,i12_2] },
  { id:"duckKing",en:"Duck King",detail:["紫金王冠下是暖金色面颊绣线。","Warm gold cheek stitches echo the purple-and-gold crown."],images:[i13_0,i13_1,i13_2] },
];
