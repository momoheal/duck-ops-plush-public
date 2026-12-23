// Same cleared path on the deployment model and in the first normal-difficulty raid.
export const BEDROOM_START = { x: 145, y: 624, chick: [623, 616] as [number, number] };

export function onBedroomPath(spot: { x: number; y: number; type: string }) {
  return spot.type !== 'cookieCat' && Math.hypot(spot.x - BEDROOM_START.x, spot.y - BEDROOM_START.y) < 520;
}
