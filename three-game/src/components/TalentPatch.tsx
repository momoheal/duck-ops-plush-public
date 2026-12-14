import type { TalentNode, TalentStat, UpgradeKey } from '../game/data';

type Patch = TalentStat | UpgradeKey | 'crown' | 'medal' | 'ribbon' | 'compass' | 'feather' | 'parcel' | 'mail';

// Embroidered stat symbols use the same small palette on every character.
// Rank changes the motif within a family, not the meaning of the link.
export function talentPatch(node: TalentNode): Patch {
  if (node.requires) return 'crown';
  if (node.id === 'pilot_mail') return 'mail';
  const stat = Object.keys(node.effects)[0] as TalentStat;
  if (node.tier === 2 && (stat === 'armor' || stat === 'damage' || stat === 'hp')) return 'medal';
  if (stat === 'capacity' && node.tier === 2) return 'parcel';
  if (stat === 'moveSpeed' && node.tier !== 1) return 'feather';
  if (stat === 'damage' && node.tier === 0) return 'compass';
  if (stat === 'rollCd' && node.tier === 2) return 'ribbon';
  return stat;
}

export default function TalentPatch({ icon }: { icon: Patch }) {
  const honey = '#f6bc54', cream = '#fff4cc', red = '#ef8664', blue = '#77babe', green = '#80bb87';
  let shape;
  switch (icon) {
    case 'capacity':
      shape = <><path d="M17 14V9q0-4 4-4h6q4 0 4 4v5" fill="none"/>
        <rect x="8" y="10" width="32" height="32" rx="9" fill={honey}/>
        <rect x="12" y="25" width="24" height="13" rx="4" fill={red}/><path d="M12 30h24M17 19h14M25 30v3"/></>;
      break;
    case 'parcel':
      shape = <><rect x="6" y="11" width="36" height="31" rx="5" fill={honey}/>
        <path d="M6 22h36M19 11v31h10V11Z" fill={cream}/><path d="m24 10-7-6q-8-3-8 6zm0 0 7-6q8-3 8 6z" fill={red}/></>;
      break;
    case 'mail':
      shape = <><rect x="4" y="10" width="40" height="28" rx="5" fill={cream}/><path d="m6 13 18 14 18-14M7 36l13-12m21 12L28 24" fill="none"/>
        <circle cx="24" cy="27" r="5" fill={red}/></>;
      break;
    case 'armor':
    case 'insurance':
      shape = <><path d="m24 4 17 6v13q-1 13-17 21Q8 36 7 23V10z" fill={blue}/>
        <path d="m24 10 11 4v9q0 8-11 14Z" fill={cream} stroke="none"/>
        <path d="m15 23 6 6 12-13" strokeWidth="4.5" fill="none"/></>;
      break;
    case 'fieldAid':
    case 'hp':
      shape = <><path d="M24 42C-8 22 6-3 24 13 42-3 56 22 24 42Z" fill={red}/>
        <path d="M21 16h6v6h6v6h-6v6h-6v-6h-6v-6h6Z" fill={cream} stroke="none"/></>;
      break;
    case 'damage':
    case 'breakRush':
      shape = <><path d="M28 4 6 28h14l-3 16 25-28H27Z" fill={honey}/><path d="m9 9 4 5m23 19 5 4M8 19l-5-1" fill="none"/></>;
      break;
    case 'medal':
      shape = <><path d="M15 25 8 44l10-4 5 5 6-18m3-1 8 18-9-4-4 4-5-16" fill={red}/>
        <circle cx="24" cy="19" r="15" fill={honey}/><path d="m24 9 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill={cream} strokeWidth="1.8"/></>;
      break;
    case 'lootSpeed':
      shape = <><path d="m28 28 13 13" strokeWidth="8"/><path d="m28 28 13 13" stroke={honey} strokeWidth="3"/>
        <circle cx="19" cy="19" r="14" fill={blue}/><path d="M11 19q0-8 8-8" fill="none" stroke={cream}/></>;
      break;
    case 'crown':
      shape = <><path d="M5 13 15 20 24 7 33 20 43 13 38 36H10Z" fill={honey}/>
        <rect x="9" y="33" width="30" height="7" rx="3" fill={cream}/><path d="m24 18 5 6-5 6-5-6Z" fill={red} strokeWidth="2"/>
        {[5,24,43].map(x=><circle key={x} cx={x} cy={x===24?7:13} r="3" fill={cream} strokeWidth="2"/>)}</>;
      break;
    case 'compass':
      shape = <><circle cx="24" cy="24" r="19" fill={cream}/><circle cx="24" cy="24" r="14" stroke={honey} fill="none"/>
        <path d="m14 34 6-14 14-6-6 14z" fill={red}/><path d="m14 34 6-14 8 8Z" fill={blue}/></>;
      break;
    case 'reload':
    case 'rollCd':
      shape = <><path d="M36 16a15 15 0 1 0 1 18" strokeWidth="9" fill="none"/>
        <path d="M36 16a15 15 0 1 0 1 18" stroke={green} strokeWidth="4" fill="none"/>
        <path d="m41 6 2 16-16-2Z" fill={honey}/><circle cx="22" cy="24" r="5" fill={cream}/></>;
      break;
    case 'feather':
      shape = <><path d="M11 35C5 14 26 0 42 6c0 5-1 9-4 13l-7 3 4 2c-4 8-13 12-24 11Z" fill={green}/><path d="M5 43 31 15M18 30l1-9" fill="none"/></>;
      break;
    default:
      shape = <><path d="M6 16h24c10 0 10-13 1-12q-5 0-5 4M4 25h33c10 0 9-11 4-12M8 34h18q10 1 7 7-3 4-9 1" fill="none" strokeWidth="5"/></>;
  }
  return <svg aria-hidden="true" className="loom-emblem" viewBox="0 0 48 48" fill="none" stroke="#674230"
    strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">{shape}</svg>;
}
