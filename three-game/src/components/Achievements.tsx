import { useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, type AchievementId, type AchievementUnlocks } from '../game/achievements';
import { useLocale } from '../i18n';
import LobbyDialog from './LobbyDialog';
import firstExtractIcon from '../assets/achievements/achievement-first-extract.webp?inline';
import quickExtractIcon from '../assets/achievements/achievement-quickextract.webp?inline';
import singleItemIcon from '../assets/achievements/achievement-singleitem.webp?inline';
import lowHealthIcon from '../assets/achievements/achievement-lowhealth.webp?inline';
import emptyLoadoutIcon from '../assets/achievements/achievement-emptyloadout.webp?inline';
import noKillsIcon from '../assets/achievements/achievement-nokills.webp?inline';
import redLootIcon from '../assets/achievements/achievement-redloot.webp?inline';
import bossExtractIcon from '../assets/achievements/achievement-bossExtract.webp?inline';

// Small inline appliqué emblems. No external fetches, fonts, or sprite dependencies.
function patchBadge(color: string, path: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">
    <circle cx="32" cy="34" r="29" fill="#613f32"/>
    <circle cx="32" cy="31" r="29" fill="#fff1ce" stroke="#663e2f" stroke-width="1.8"/>
    <circle cx="32" cy="31" r="25.5" fill="${color}"/>
    <circle cx="32" cy="31" r="22.8" fill="none" stroke="#fff4d4" stroke-width="1.4" stroke-dasharray="3 3" stroke-linecap="round"/>
    <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path}" stroke="#452d30" opacity=".46" transform="translate(0 1.5)"/>
      <path d="${path}" stroke="#fff7df"/>
    </g>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const icons: Record<AchievementId, string> = {
  'first-extract': firstExtractIcon,
  'quick-extract': quickExtractIcon,
  'single-item': singleItemIcon,
  'low-health': lowHealthIcon,
  'empty-loadout': emptyLoadoutIcon,
  'no-kills': noKillsIcon,
  'red-loot': redLootIcon,
  'boss-extract': bossExtractIcon,
  'island-duet': patchBadge('#eb9d3e', 'M19 36q1-7 7-7 5-1 5-6 0-7-8-6-6 1-6 7l-6 3 6 3M22 39q12 8 22-2l4-8-14 5M32 20l9-3v11m-9-5v7'),
  'harbor-home': patchBadge('#3b97ae', 'M31 18a5 5 0 1 0 2 0M32 28v18M23 31h18M16 37q16 20 32 0M16 37v6M48 37v6'),
  'forge-friend': patchBadge('#bd5e48', 'M32 14q0 11-10 16-8 7-1 15t20 0q10-8-1-20l-2 8q-6-4-6-19M31 45q-4-3 1-8 5 5 1 8'),
  'park-pass': patchBadge('#cc7298', 'M15 21h34v7q-8 4 0 8v7H15v-7q8-4 0-8zM38 24v3m0 4v3m0 4v2M25 32h6m-3-3v6'),
  'hatchery-trail': patchBadge('#5d9d79', 'M31 47V26q1-9 12-10 0 11-12 12M31 40q-1-16-15-14 0 12 15 14M33 44q2-13 15-12-2 10-15 12'),
  'oasis-hop': patchBadge('#bd854b', 'M24 29Q14 10 24 15q5 1 7 12h2q5-18 10-12 4 4-3 14 13 17-8 19-21-2-8-19M26 36v1m12-1v1m-8 5h4'),
  'full-seams': patchBadge('#8b719d', 'M22 25v-4q10-9 20 0v4M18 43V28q0-5 5-5h18q5 0 5 5v15q0 4-4 4H22q-4 0-4-4M25 44V34h14v10M31 28h2'),
  'patchwork-palette': patchBadge('#43887d', 'M17 19h12v12H17zM35 19h12v12H35zM17 37h12v10H17zM35 37h12v10H35z'),
  'quiet-courier': patchBadge('#5c86b9', 'M15 21h34v23H15zM16 23l16 12 16-12M16 43l10-10m22 10L38 33'),
  'outpost-pair': patchBadge('#457397', 'M22 17l3 7 8 1-6 5 2 8-7-4-7 4 2-8-5-5 7-1zM41 25l3 7 7 1-6 5 2 8-6-4-7 4 2-8-5-5 7-1z'),
  'airbase-duo': patchBadge('#ae575b', 'M23 20v24M14 26l18 12m0-12L14 38M41 17q0 8-4 13-8 14 5 16 11-2 6-14z'),
  'palace-six': patchBadge('#79518c', 'M16 23l8 7 8-13 8 13 8-7-4 18H20zM21 46h22M32 31v3'),
  'tidy-trove': patchBadge('#c27746', 'M32 14l15 14-15 20-15-20zM17 28h30M26 28l6-14 6 14-6 20z'),
  'million-haul': patchBadge('#c7943d', 'M15 22q17-10 34 0v20q-17 9-34 0zM15 22q17 10 34 0M15 32q17 10 34 0'),
  'rainbow-run': patchBadge('#a75b96', 'M14 40a18 18 0 0 1 36 0M20 40a12 12 0 0 1 24 0M26 40a6 6 0 0 1 12 0'),
  'matchbox': patchBadge('#4a8e86', 'M16 19h32v27H16zM21 24h22M28 31h8M28 38h8'),
  'charged-home': patchBadge('#468b6b', 'M31 46Q10 33 16 23q6-9 16 0 10-9 16 0 6 10-17 23zM24 32h16m-8-6v12'),
  'early-post': patchBadge('#7295ad', 'M16 22h32v21H16zM16 22l16 12 16-12M10 26h6m-8 6h8m-6 6h6'),
  'late-bell': patchBadge('#814e7e', 'M17 38l4-14q2-11 11-11t11 11l4 14zM28 44q4 6 8 0M31 20v6'),
  'threadbare': patchBadge('#ac6d40', 'M30 17q2 3 4 0M16 26q16-13 32 0l-3 17q-13 9-26 0zM25 34h14m-7-5v10'),
  'thin-thread': patchBadge('#b55859', 'M19 26l13-10 13 10-13 17zM14 47h36M21 23l-4-6m26 6 4-6'),
  'swiftwing-express': patchBadge('#53938a', 'M14 34l24-16-6 10h16L24 46l6-12z'),
  'chestnut-stores': patchBadge('#926d4b', 'M19 34q-2-14 12-12 14-2 13 12L32 48zM17 28q15-13 30 0M31 20l4-6'),
  'hopper-light': patchBadge('#9f7296', 'M22 31q-6-8-1-11m15 6q9-11 9-3t-6 11M19 39q11-11 17-2t-4 11q-13 1-13-9'),
  'ironhead-steady': patchBadge('#45778b', 'M32 15l15 5v12q-1 9-15 16-14-7-15-16V20zM24 31l6 6 10-12'),
  'ripple-rare': patchBadge('#49759f', 'M14 26q5-5 10 0t10 0q5-5 10 0t6 0M14 35q5-5 10 0t10 0q5-5 10 0t6 0M22 44q5-5 10 0t10 0'),
  'peep-leads': patchBadge('#b5684d', 'M19 45V16q9-2 14 1t13 1v17q-7 2-13-1t-14-1M15 46h10'),
  'sunny-crown': patchBadge('#ad783c', 'M15 24l8 6 9-12 9 12 8-6-5 19H20zM29 36h6'),
  'bare-badge': patchBadge('#6c7592', 'M16 18h32v28H16zM24 31l6 6 11-12'),
  'silent-red': patchBadge('#875984', 'M15 32q17-22 34 0-17 22-34 0zM28 32a4 4 0 1 0 8 0 4 4 0 1 0-8 0M18 46l28-28'),
  'feather-kept': patchBadge('#7c994a', 'M15 47l24-24m-18 17q-4-10 4-17t21-7q-1 12-7 17t-18 7M30 30l-1-8m2 9 9 1'),
  'ships-diary': patchBadge('#477eaf', 'M15 18h24q8 0 8 7v21H23q-8 0-8-7zM23 18v28M31 27h8m-8 7h6'),
  'warm-core': patchBadge('#ae654f', 'M18 22l14-8 14 8v16l-14 9-14-9zM25 31a7 7 0 1 0 14 0 7 7 0 1 0-14 0'),
  'golden-nest': patchBadge('#ab8250', 'M17 35q0-12 15-21 15 9 15 21 0 13-15 13T17 35M23 32l5-4 5 4 5-4 4 4'),
  'scarab-courier': patchBadge('#588178', 'M25 21q7-8 14 0m-20 9a13 13 0 1 1 26 0v5q0 13-13 13T19 35zM32 25v21M13 20l6 6m-7 10 7-2m-4 11 6-6m30-19-6 6m7 10-7-2m4 11-6-6'),
  'button-crown': patchBadge('#9d6690', 'M19 32a13 13 0 1 0 26 0 13 13 0 1 0-26 0M27 28v1m10-1v1M27 36v1m10-1v1M20 21l-4-7m28 7 4-7'),
};

export function AchievementPanel({ unlocks, onClose }: { unlocks: AchievementUnlocks; onClose: () => void }) {
  const english = useLocale() === 'en';
  const [selectedGroup, setSelectedGroup] = useState(-1);
  const [lockedOnly, setLockedOnly] = useState(false);
  const group = ACHIEVEMENT_GROUPS[selectedGroup];
  const visible = ACHIEVEMENTS.filter(({id}) => (!group || group.ids.includes(id)) && (!lockedOnly || !unlocks[id]));
  const unlocked = ACHIEVEMENTS.filter(({ id }) => unlocks[id]).length;
  const dateFormat = new Intl.DateTimeFormat(english ? 'en' : 'zh-CN', { dateStyle: 'medium' });
  return (
    <LobbyDialog title={english ? 'Achievements' : '成就'} onClose={onClose}>
      <div className="grid gap-3 p-4 sm:p-5">
        <p className="text-sm text-white/75">
          {english ? `${unlocked} of ${ACHIEVEMENTS.length} unlocked · Standard raids outside debug mode` : `已解锁 ${unlocked} / ${ACHIEVEMENTS.length} · 仅限正式行动，调试模式不计`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <select className="lobby-button" aria-label={english ? 'Achievement category' : '成就分类'}
            value={selectedGroup} onChange={event => setSelectedGroup(Number(event.currentTarget.value))}>
            <option value={-1}>{english ? 'All' : '全部'} · {unlocked}/{ACHIEVEMENTS.length}</option>
            {ACHIEVEMENT_GROUPS.map((entry, index) => (
              <option key={entry.enName} value={index}>
                {english ? entry.enName : entry.name} · {entry.ids.filter(id => unlocks[id]).length}/{entry.ids.length}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={lockedOnly} onChange={event => setLockedOnly(event.currentTarget.checked)} />
            {english ? 'Locked only' : '只看未解锁'}
          </label>
        </div>
        {!visible.length && <p role="status">{english ? 'All unlocked in this selection!' : '当前分类已全部解锁！'}</p>}
        <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
          {visible.map(({ id, name, description, enName, enDescription }) => {
            const earnedAt = unlocks[id];
            return (
              <li key={id} className="pl-achievement-card min-w-0 rounded-lg px-3 py-2.5" data-unlocked={!!earnedAt}>
                <img className="pl-achievement-icon" src={icons[id]} alt="" width={56} height={56} data-unlocked={!!earnedAt} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <h3 className="font-bold">{english ? enName : name}</h3>
                    <span className="pl-achievement-state text-xs">
                      {earnedAt ? dateFormat.format(earnedAt) : english ? 'Locked' : '未解锁'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-white/80">{english ? enDescription : description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </LobbyDialog>
  );
}

export function NewAchievements({ ids }: { ids?: readonly AchievementId[] }) {
  const english = useLocale() === 'en';
  if (!ids?.length) return null;
  return (
    <section aria-live="polite" className="pl-unlocks">
      <h3>{english ? 'Achievements unlocked' : '解锁成就'}</h3>
      <ul>
        {ACHIEVEMENTS.filter(({ id }) => ids.includes(id)).map(({ id, name, enName }) => <li key={id}>{english ? enName : name}</li>)}
      </ul>
    </section>
  );
}
