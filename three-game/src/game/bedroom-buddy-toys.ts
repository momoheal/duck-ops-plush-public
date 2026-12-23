import type { RescueId } from './rescue';

// One toy for every recruit. They are real bedroom scenery, never spawned
// operators: a fresh save still meets and rescues the actual companions later.
type Toy = { id: RescueId; x: number; y: number; z: number; radius: number; yaw: number; cloth: string; };
export const BEDROOM_BUDDY_TOYS: readonly Toy[] = [
  { id:'pilot',   x:84, y:440, z:38, radius:11.2, yaw:1.14, cloth:'#ce8a63' },
  { id:'tank',    x:85, y:505, z:38, radius:15.2, yaw:1.44, cloth:'#8ca79b' },
  { id:'scout',   x:87, y:570, z:38, radius:10.2, yaw:1.00, cloth:'#78a8be' },
  { id:'hamster', x:84, y:635, z:38, radius:12.0, yaw:1.35, cloth:'#c89967' },
  { id:'rabbit',  x:88, y:700, z:38, radius:10.8, yaw:1.15, cloth:'#c586a4' },
  { id:'gull',    x:84, y:765, z:38, radius:13.1, yaw:1.28, cloth:'#749eaa' },
  { id:'chick',   x:87, y:830, z:38, radius:8.8, yaw:1.09, cloth:'#c6b46d' },
];

