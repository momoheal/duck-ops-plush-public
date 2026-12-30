// Ported from legacy release stage 3 (avatar-game):
// 22 animated plush avatars (8 operators + 14 bosses) + 6x6 canvas spritesheets with prefers-reduced-motion fallback.
import { useSyncExternalStore, type ImgHTMLAttributes } from 'react';
import type { CharacterId, EnemyType } from '../game/data';
import { operatorArt } from './operator-art';

export type AnimatedAvatarId = CharacterId | EnemyType;

export const plushAnimated: Partial<Record<AnimatedAvatarId, string>> = {
  // 8 operators
  duck: new URL('../assets/avatars-anim/plush-avatar-duck-anim.webp', import.meta.url).href,
  pilot: new URL('../assets/avatars-anim/plush-avatar-pilot-anim.webp', import.meta.url).href,
  tank: new URL('../assets/avatars-anim/plush-avatar-tank-anim.webp', import.meta.url).href,
  scout: new URL('../assets/avatars-anim/plush-avatar-scout-anim.webp', import.meta.url).href,
  hamster: new URL('../assets/avatars-anim/plush-avatar-hamster-anim.webp', import.meta.url).href,
  rabbit: new URL('../assets/avatars-anim/plush-avatar-rabbit-anim.webp', import.meta.url).href,
  gull: new URL('../assets/avatars-anim/plush-avatar-gull-anim.webp', import.meta.url).href,
  chick: new URL('../assets/avatars-anim/plush-avatar-chick-anim.webp', import.meta.url).href,
  // 14 bosses
  cookieCat: new URL('../assets/avatars-anim/plush-avatar-cookieCat-anim.webp', import.meta.url).href,
  goose: new URL('../assets/avatars-anim/plush-avatar-goose-anim.webp', import.meta.url).href,
  harborBoss: new URL('../assets/avatars-anim/plush-avatar-harborBoss-anim.webp', import.meta.url).href,
  foundryBoss: new URL('../assets/avatars-anim/plush-avatar-foundryBoss-anim.webp', import.meta.url).href,
  broodQueen: new URL('../assets/avatars-anim/plush-avatar-broodQueen-anim.webp', import.meta.url).href,
  frostMarshal: new URL('../assets/avatars-anim/plush-avatar-frostMarshal-anim.webp', import.meta.url).href,
  ironGuard: new URL('../assets/avatars-anim/plush-avatar-ironGuard-anim.webp', import.meta.url).href,
  duckKing: new URL('../assets/avatars-anim/plush-avatar-duckKing-anim.webp', import.meta.url).href,
  flameAce: new URL('../assets/avatars-anim/plush-avatar-flameAce-anim.webp', import.meta.url).href,
  radarWarden: new URL('../assets/avatars-anim/plush-avatar-radarWarden-anim.webp', import.meta.url).href,
  pharaohFalcon: new URL('../assets/avatars-anim/plush-avatar-pharaohFalcon-anim.webp', import.meta.url).href,
  teddyBear: new URL('../assets/avatars-anim/plush-avatar-teddyBear-anim.webp', import.meta.url).href,
  harvest: new URL('../assets/avatars-anim/plush-avatar-harvest-anim.webp', import.meta.url).href,
  blackSail: new URL('../assets/avatars-anim/plush-avatar-blackSail-anim.webp', import.meta.url).href,
};

export const plushSheets: Partial<Record<AnimatedAvatarId, string>> = {
  // 8 operators
  duck: new URL('../assets/avatars-anim/plush-avatar-duck-sheet.webp', import.meta.url).href,
  pilot: new URL('../assets/avatars-anim/plush-avatar-pilot-sheet.webp', import.meta.url).href,
  tank: new URL('../assets/avatars-anim/plush-avatar-tank-sheet.webp', import.meta.url).href,
  scout: new URL('../assets/avatars-anim/plush-avatar-scout-sheet.webp', import.meta.url).href,
  hamster: new URL('../assets/avatars-anim/plush-avatar-hamster-sheet.webp', import.meta.url).href,
  rabbit: new URL('../assets/avatars-anim/plush-avatar-rabbit-sheet.webp', import.meta.url).href,
  gull: new URL('../assets/avatars-anim/plush-avatar-gull-sheet.webp', import.meta.url).href,
  chick: new URL('../assets/avatars-anim/plush-avatar-chick-sheet.webp', import.meta.url).href,
  // 14 bosses
  cookieCat: new URL('../assets/avatars-anim/plush-avatar-cookieCat-sheet.webp', import.meta.url).href,
  goose: new URL('../assets/avatars-anim/plush-avatar-goose-sheet.webp', import.meta.url).href,
  harborBoss: new URL('../assets/avatars-anim/plush-avatar-harborBoss-sheet.webp', import.meta.url).href,
  foundryBoss: new URL('../assets/avatars-anim/plush-avatar-foundryBoss-sheet.webp', import.meta.url).href,
  broodQueen: new URL('../assets/avatars-anim/plush-avatar-broodQueen-sheet.webp', import.meta.url).href,
  frostMarshal: new URL('../assets/avatars-anim/plush-avatar-frostMarshal-sheet.webp', import.meta.url).href,
  ironGuard: new URL('../assets/avatars-anim/plush-avatar-ironGuard-sheet.webp', import.meta.url).href,
  duckKing: new URL('../assets/avatars-anim/plush-avatar-duckKing-sheet.webp', import.meta.url).href,
  flameAce: new URL('../assets/avatars-anim/plush-avatar-flameAce-sheet.webp', import.meta.url).href,
  radarWarden: new URL('../assets/avatars-anim/plush-avatar-radarWarden-sheet.webp', import.meta.url).href,
  pharaohFalcon: new URL('../assets/avatars-anim/plush-avatar-pharaohFalcon-sheet.webp', import.meta.url).href,
  teddyBear: new URL('../assets/avatars-anim/plush-avatar-teddyBear-sheet.webp', import.meta.url).href,
  harvest: new URL('../assets/avatars-anim/plush-avatar-harvest-sheet.webp', import.meta.url).href,
  blackSail: new URL('../assets/avatars-anim/plush-avatar-blackSail-sheet.webp', import.meta.url).href,
};

const plushMotion: MediaQueryList | null =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

export function prefersReducedMotion(): boolean {
  return plushMotion?.matches ?? false;
}

const plushSubscribe = (fn: () => void) => {
  if (!plushMotion) return () => {};
  if (plushMotion.addEventListener) {
    plushMotion.addEventListener('change', fn);
    return () => plushMotion.removeEventListener('change', fn);
  }
  plushMotion.addListener(fn);
  return () => plushMotion.removeListener(fn);
};

export function usePlushAvatar(id: AnimatedAvatarId): string | undefined {
  const still = useSyncExternalStore(plushSubscribe, prefersReducedMotion, () => false);
  const fallback = id in operatorArt ? operatorArt[id as CharacterId] : undefined;
  return still ? fallback : plushAnimated[id] ?? fallback;
}

export interface PlushAvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  operator: CharacterId;
}

export function PlushAvatar({ operator, onError, ...props }: PlushAvatarProps) {
  const src = usePlushAvatar(operator);
  return (
    <img
      {...props}
      src={src}
      onError={(event) => {
        const fallback = operatorArt[operator];
        if (fallback && event.currentTarget.src !== fallback) {
          event.currentTarget.src = fallback;
        }
        onError?.(event);
      }}
    />
  );
}
