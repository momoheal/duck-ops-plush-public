import type { CharacterId } from '../game/data';

// 角色选择页使用的战术头像；结算横幅、营救提示等复用同一套图，避免各处头像风格不一致。
export const operatorArt: Record<CharacterId, string> = {
  hamster: new URL('../assets/operator-hamster.webp', import.meta.url).href,
  rabbit: new URL('../assets/operator-rabbit.webp', import.meta.url).href,
  gull: new URL('../assets/operator-gull.webp', import.meta.url).href,
  chick: new URL('../assets/operator-chick.webp', import.meta.url).href,
  duck: new URL('../assets/operator-duck.webp', import.meta.url).href,
  tank: new URL('../assets/operator-tank.webp', import.meta.url).href,
  scout: new URL('../assets/operator-scout.webp', import.meta.url).href,
};
