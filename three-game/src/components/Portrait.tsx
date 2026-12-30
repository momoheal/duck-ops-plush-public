import type { CharacterId, EnemyType } from '../game/data';
import { portraitArt } from './portrait-art';
import { usePlushAvatar } from './plush-avatars';
import { cn } from '../utils/cn';

export default function Portrait({ id, className }: { id: CharacterId | EnemyType; className?: string }) {
  const avatar = usePlushAvatar(id);
  const art = avatar ? { url: avatar, columns: 1, rows: 1, column: 0, row: 0 } : portraitArt(id);
  return <span aria-hidden="true"
    className={cn('block shrink-0 rounded-lg border border-white/15 bg-[#252925] bg-no-repeat bg-cover', className)}
    style={art ? {
      backgroundImage: `url("${art.url}")`,
      backgroundSize: art.columns === 1 ? 'cover' : `${art.columns * 100}% ${art.rows * 100}%`,
      backgroundPosition: art.columns === 1 ? 'center' : `${art.column / (art.columns - 1) * 100}% ${art.row * 100}%`,
      backgroundOrigin: 'padding-box',
    } : { backgroundImage: 'radial-gradient(circle at 50% 35%, #4a4a4a, #171c1a)' }}
  />;
}
