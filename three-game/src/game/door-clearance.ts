import type { GameMap, RaidMapId, Solid } from './map';

type Move = readonly [kind: Solid['kind'], x:number, y:number, w:number, h:number, dx:number, dy:number];

// Authored doorway cleanup. These are exact obstacle placements from the
// affected maps, not a generic wall removal pass. Gate and water geometry are
// unchanged. Keep the visible prop or loot tied to its collision footprint.
const doorMoves: Partial<Record<RaidMapId, readonly Move[]>> = {
  island: [
    ["asset", 1213.9, 472.9, 72.2, 34.199999999999996, 6, 31], // 红色谷仓
    ["tree", 271.66008061543107, 1222.994796589017, 0, 0, 5, 24], // 民居A
    ["asset", 476, 1148, 28, 24, -22, -9], // 民居B
    ["asset", 3026, 1480, 68, 40, 32, 0], // 二号仓库
    ["container", 454, 1974, 34, 22, -11, 11], // 工具棚
    ["asset", 603.9, 1962.9, 72.2, 34.199999999999996, 24, 0], // 工具棚
  ],
  harbor: [
    ["container", 1235, 592, 44, 34, 88, 50], // 港区办公室
  ],
  foundry: [
    ["asset", 1381.6, 1122.1, 96.80000000000001, 19.8, -6, -15], // 炉前控制室
    ["barrel", 2150, 952, 0, 0, -13, -20], // 主控室
    ["container", 1710, 235, 30, 26, -6, -15], // 机车库
  ],
  playland: [
    ["container", 2418, 1273, 34, 30, 3, 16], // 汉堡店
  ],
  hatchery: [
    ["container", 1103, 1566, 36, 24, -9, -13], // 纽扣帽店
    ["asset", 1156.5, 1707.9, 51, 44.199999999999996, -39, 46], // 纽扣帽店
  ],
  desert: [
    ["cargo", 760, 520, 190, 58, 23, -23], // 绿洲商栈
    ["rack", 360, 1180, 190, 24, 43, 103], // 法老墓室
  ],
  outpost: [
    ["rack", 700, 1430, 180, 22, 0, 96], // 补给仓
    ["wall", 1630, 1390, 20, 160, 9, 13], // 指挥所
    ["asset", 2400, 1460, 40, 44, 62, 62], // 南机修库
    ["container", 1310, 1816, 30, 26, -13, 9], // 雪下军械库
  ],
};
const equal = (p:number,q:number) => Math.abs(p-q)<.002;
export function clearAuthoredDoorApproaches(map: GameMap, id: RaidMapId): GameMap {
  for (const [kind,x,y,w,h,dx,dy] of doorMoves[id] ?? []) {
    const solid=map.solids.find(s=>s.kind===kind&&equal(s.x,x)&&equal(s.y,y)&&equal(s.w,w)&&equal(s.h,h));
    if (!solid) continue;
    const cx=solid.t===0?solid.x+solid.w/2:solid.x,cy=solid.t===0?solid.y+solid.h/2:solid.y;
    if(kind==='asset') {
      const p=map.props.find(p=>equal(p.x,cx)&&equal(p.y,cy));
      if(!p)continue;
      p.x+=dx;p.y+=dy;
    } else if(kind==='container') {
      const c=map.containers.find(c=>equal(c.x,cx)&&equal(c.y,cy));
      if(!c)continue;
      c.x+=dx;c.y+=dy;
    } else if(kind==='tree') {
      const t=map.trees.find(t=>equal(t.x,cx)&&equal(t.y,cy));
      if(!t)continue;
      t.x+=dx;t.y+=dy;
    }
    solid.x+=dx;solid.y+=dy;
  }
  return map;
}
