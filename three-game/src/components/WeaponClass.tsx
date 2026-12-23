import { weaponCategory } from '../game/data';
import { isToy, type ToyId } from '../game/plush-toys';
import { translate, useLocale } from '../i18n';
import './weapon-class.css';

// Use the same classes as the inventory filters, not guesses from the display name.
const shortEnglish: Record<string, string> = {
  手枪: 'Pistol', 霰弹枪: 'Shotgun', 冲锋枪: 'SMG', 突击步枪: 'AR',
  精确射手: 'DMR', 狙击枪: 'Sniper', 机枪: 'MG', 发射器: 'Launcher',
};
// The toys share one inventory filter, but not one play style.
const toyRoles: Record<ToyId, [string, string]> = {
  bubbleWhale: ['减速玩具', 'Slow toy'],
  mendBunny: ['治疗玩具', 'Heal toy'],
  starLoom: ['连击玩具', 'Combo toy'],
  petalFan: ['散射玩具', 'Fan toy'],
  moonBeacon: ['穿透玩具', 'Beam toy'],
  mintRay:['星群玩具','Star spray'],
  ribbonKoi:['快针玩具','Needle toy'],
  honeyHummer: ['蓄势玩具', 'Wind-up toy'],
};

export function weaponClassLabel(id: string, english: boolean) {
  if (isToy(id)) return toyRoles[id][english ? 1 : 0];
  const category = weaponCategory(id);
  return english ? shortEnglish[category] ?? translate(category) : category;
}

export default function WeaponClass({ id }: { id: string }) {
  const label = weaponClassLabel(id, useLocale() === 'en');
  const category = translate(weaponCategory(id));
  return <span className="gear-class" data-weapon={id} title={isToy(id) ? category + ' · ' + label : category}>{label}</span>;
}
