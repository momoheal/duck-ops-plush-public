import type { CharacterId } from '../game/data';

// 角色选择页使用的战术头像；结算横幅、营救提示等复用同一套图，避免各处头像风格不一致。
export const operatorArt: Record<CharacterId, string> = {
  pilot: new URL('../assets/plush-avatar-pilot-wool.webp', import.meta.url).href,
  hamster: new URL('../assets/plush-avatar-hamster.webp', import.meta.url).href,
  rabbit: new URL('../assets/plush-avatar-rabbit.webp', import.meta.url).href,
  gull: new URL('../assets/plush-avatar-gull.webp', import.meta.url).href,
  chick: new URL('../assets/plush-avatar-chick.webp', import.meta.url).href,
  duck: new URL('../assets/plush-avatar-duck.webp', import.meta.url).href,
  tank: new URL('../assets/plush-avatar-tank.webp', import.meta.url).href,
  scout: new URL('../assets/plush-avatar-scout.webp', import.meta.url).href,
};
