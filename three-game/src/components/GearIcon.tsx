import { RARITY_COLORS, WEAPONS, armorById } from '../game/data';
import { weaponIconDataUrl } from '../game/gear-icons';
import { cn } from '../utils/cn';

const armorImages = import.meta.glob<string>('../assets/ready-room/armor*.webp', { eager: true, query: '?url', import: 'default' });

export default function GearIcon({ id, className, label }: { id: string; className?: string; label?: string }) {
  const weaponId = id.startsWith('w_') ? id.slice(2) : id;
  const weapon = WEAPONS[weaponId];

  const armor = armorById(id);
  const image = armor ? armorImages[`../assets/ready-room/${id}.webp`] : weapon && weaponIconDataUrl(weaponId);
  return <span className={cn('ready-gear-icon relative block shrink-0', className)}
    style={{ '--gear-color': RARITY_COLORS[armor?.rarity ?? weapon?.rarity ?? 0] } as React.CSSProperties}>
    {image && <img className="absolute inset-0 h-full w-full object-contain" src={image} alt={label ?? ''} draggable={false} />}
  </span>;
}
