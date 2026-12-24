import { RARITY_COLORS, WEAPONS, armorById } from '../game/data';
import { weaponIconDataUrl, weaponListIcon } from '../game/gear-icons';
import { cn } from '../utils/cn';

const armorImages = import.meta.glob<string>('../assets/ready-room/armor*.webp', { eager: true, query: '?url', import: 'default' });

export default function GearIcon({ id, className, label, compact }: { id: string; className?: string; label?: string; compact?: boolean }) {
  const weaponId = id.startsWith('w_') ? id.slice(2) : id;
  const weapon = WEAPONS[weaponId];

  const armor = armorById(id);
  if (compact && weapon) return <img className="gear-list-patch" width="26" height="26"
    src={weaponListIcon(weaponId)} alt={label ?? ''} draggable={false} />;
  const crimson = id === 'armor7';
  const image = armor ? armorImages[`../assets/ready-room/${crimson ? 'armor6' : id}.webp`] : weapon && weaponIconDataUrl(weaponId);
  return <span className={cn('ready-gear-icon relative block shrink-0', className)}
    style={{ '--gear-color': RARITY_COLORS[armor?.rarity ?? weapon?.rarity ?? 0] } as React.CSSProperties}>
    {image && <img className="absolute inset-0 h-full w-full object-contain" src={image} alt={label ?? ''} style={crimson ? { filter: 'sepia(.65) saturate(2.8) hue-rotate(315deg)' } : undefined} draggable={false} />}
  </span>;
}
