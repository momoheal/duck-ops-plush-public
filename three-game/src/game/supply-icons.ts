import { keepsakeIcon } from './keepsake-icons';
import { feltPatch } from './felt-patch-icons';

const art = {
  black_key: new URL('../assets/skerries/black_key.svg', import.meta.url).href,
  gold_captain_hat: new URL('../assets/skerries/gold_captain_hat.svg', import.meta.url).href,
  lost_airmail: new URL('../assets/skerries/lost_airmail.svg', import.meta.url).href,
  pirate_chart: new URL('../assets/skerries/pirate_chart.svg', import.meta.url).href,
  sunset_pearl: new URL('../assets/skerries/sunset_pearl.svg', import.meta.url).href,
  bandages: new URL('../assets/supply-bandage.webp', import.meta.url).href,
  medkits: new URL('../assets/supply-medkit.webp', import.meta.url).href,
  grenade: new URL('../assets/supply-grenade.webp', import.meta.url).href,
  smoke: new URL('../assets/supply-smoke.webp', import.meta.url).href,
  flash: new URL('../assets/supply-flash.webp', import.meta.url).href,
  fire: new URL('../assets/supply-fire.webp', import.meta.url).href,
};

const legacyIcons: Record<string, keyof typeof art> = {
  '🩹': 'bandages', '💉': 'medkits', '💣': 'grenade', '🌫️': 'smoke', '✨': 'flash', '🔥': 'fire',
};

export function supplyIcon(id?: string): string | undefined {
  if (id?.startsWith('snug:')) return keepsakeIcon(id.slice(5));
  if (!id) return;
  const key = legacyIcons[id] ?? id;
  return (key === 'bandages' || key === 'medkits' ? feltPatch(key) : undefined) ?? art[key as keyof typeof art];
}
