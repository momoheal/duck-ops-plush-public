import aa12 from '../assets/weapon-icons/aa12.webp';
import ak from '../assets/weapon-icons/ak.webp';
import aug from '../assets/weapon-icons/aug.webp';
import awmlegend from '../assets/weapon-icons/awmlegend.webp';
import barrett from '../assets/weapon-icons/barrett.webp';
import blackstar from '../assets/weapon-icons/blackstar.webp';
import carnage from '../assets/weapon-icons/carnage.webp';
import dmr from '../assets/weapon-icons/dmr.webp';
import dusthowl from '../assets/weapon-icons/dusthowl.webp';
import famas from '../assets/weapon-icons/famas.webp';
import frostmp9 from '../assets/weapon-icons/frostmp9.webp';
import glock from '../assets/weapon-icons/glock.webp';
import hk416 from '../assets/weapon-icons/hk416.webp';
import ironbreaker from '../assets/weapon-icons/ironbreaker.webp';
import lmg from '../assets/weapon-icons/lmg.webp';
import m1911 from '../assets/weapon-icons/m1911.webp';
import m32 from '../assets/weapon-icons/m32.webp';
import m4legend from '../assets/weapon-icons/m4legend.webp';
import m79 from '../assets/weapon-icons/m79.webp';
import magnum from '../assets/weapon-icons/magnum.webp';
import mini14 from '../assets/weapon-icons/mini14.webp';
import minigun from '../assets/weapon-icons/minigun.webp';
import mp9 from '../assets/weapon-icons/mp9.webp';
import pistol from '../assets/weapon-icons/pistol.webp';
import qbz from '../assets/weapon-icons/qbz.webp';
import revolver from '../assets/weapon-icons/revolver.webp';
import rifle from '../assets/weapon-icons/rifle.webp';
import rpg from '../assets/weapon-icons/rpg.webp';
import s12k from '../assets/weapon-icons/s12k.webp';
import scraplauncher from '../assets/weapon-icons/scraplauncher.webp';
import shotgun from '../assets/weapon-icons/shotgun.webp';
import smg from '../assets/weapon-icons/smg.webp';
import sniper from '../assets/weapon-icons/sniper.webp';
import sphinxshot from '../assets/weapon-icons/sphinxshot.webp';
import sr25 from '../assets/weapon-icons/sr25.webp';
import teddy from '../assets/weapon-icons/teddy.webp';

const weaponIcons = new Map(Object.entries({
  aa12, ak, aug, awmlegend, barrett, blackstar,
  carnage, dmr, dusthowl, famas, frostmp9, glock,
  hk416, ironbreaker, lmg, m1911, m32, m4legend,
  m79, magnum, mini14, minigun, mp9, pistol,
  qbz, revolver, rifle, rpg, s12k, scraplauncher,
  shotgun, smg, sniper, sphinxshot, sr25, teddy,
}));

export function weaponIconUrl(id: string): string {
  return weaponIcons.get(id) ?? rifle;
}
