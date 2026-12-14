export type PlushRoomWall = 'n' | 's' | 'e' | 'w';
export type PlushRoomFixture = {
  kind: 'console' | 'locker' | 'cabinet' | 'shelf' | 'bench' | 'crate' | 'plant' | 'banquet' | 'banner' | 'window';
  wall?: PlushRoomWall;
  at?: number;
  tint?: string;
};
export type PlushRoomStyle = {
  base:string; accent:string; light:string; dark:string;
  pattern:'runner' | 'grid' | 'bands' | 'tiles' | 'medallion';
  motif:'leaf' | 'gear' | 'wing' | 'crown' | 'moon' | 'gem' | 'crate' | 'egg';
  fixtures: readonly PlushRoomFixture[];
};
