import FeltSelect from './FeltSelect';
import { useState } from 'react';
import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, type AchievementId, type AchievementUnlocks } from '../game/achievements';
import { useLocale } from '../i18n';
import LobbyDialog from './LobbyDialog';
import { achievementStatusIcon, feltPatch } from '../game/felt-patch-icons';
import firstExtractIcon from '../assets/achievements/achievement-first-extract.webp?inline';
import quickExtractIcon from '../assets/achievements/achievement-quickextract.webp?inline';
import singleItemIcon from '../assets/achievements/achievement-singleitem.webp?inline';
import lowHealthIcon from '../assets/achievements/achievement-lowhealth.webp?inline';
import emptyLoadoutIcon from '../assets/achievements/achievement-emptyloadout.webp?inline';
import noKillsIcon from '../assets/achievements/achievement-nokills.webp?inline';
import redLootIcon from '../assets/achievements/achievement-redloot.webp?inline';
import bossExtractIcon from '../assets/achievements/achievement-bossExtract.webp?inline';

// Needle-felt companions to the eight original illustrations. Embed each badge
// directly so the gallery stays offline and each achievement keeps its own artwork.
import island_duet from '../assets/achievements/achievement-island-duet.webp?inline';
import harbor_home from '../assets/achievements/achievement-harbor-home.webp?inline';
import forge_friend from '../assets/achievements/achievement-forge-friend.webp?inline';
import park_pass from '../assets/achievements/achievement-park-pass.webp?inline';
import hatchery_trail from '../assets/achievements/achievement-hatchery-trail.webp?inline';
import oasis_hop from '../assets/achievements/achievement-oasis-hop.webp?inline';
import full_seams from '../assets/achievements/achievement-full-seams.webp?inline';
import patchwork_palette from '../assets/achievements/achievement-patchwork-palette.webp?inline';
import quiet_courier from '../assets/achievements/achievement-quiet-courier.webp?inline';
import outpost_pair from '../assets/achievements/achievement-outpost-pair.webp?inline';
import airbase_duo from '../assets/achievements/achievement-airbase-duo.webp?inline';
import palace_six from '../assets/achievements/achievement-palace-six.webp?inline';
import tidy_trove from '../assets/achievements/achievement-tidy-trove.webp?inline';
import million_haul from '../assets/achievements/achievement-million-haul.webp?inline';
import rainbow_run from '../assets/achievements/achievement-rainbow-run.webp?inline';
import matchbox from '../assets/achievements/achievement-matchbox.webp?inline';
import charged_home from '../assets/achievements/achievement-charged-home.webp?inline';
import early_post from '../assets/achievements/achievement-early-post.webp?inline';
import late_bell from '../assets/achievements/achievement-late-bell.webp?inline';
import threadbare from '../assets/achievements/achievement-threadbare.webp?inline';
import thin_thread from '../assets/achievements/achievement-thin-thread.webp?inline';
import swiftwing_express from '../assets/achievements/achievement-swiftwing-express.webp?inline';
import chestnut_stores from '../assets/achievements/achievement-chestnut-stores.webp?inline';
import hopper_light from '../assets/achievements/achievement-hopper-light.webp?inline';
import ironhead_steady from '../assets/achievements/achievement-ironhead-steady.webp?inline';
import ripple_rare from '../assets/achievements/achievement-ripple-rare.webp?inline';
import peep_leads from '../assets/achievements/achievement-peep-leads.webp?inline';
import sunny_crown from '../assets/achievements/achievement-sunny-crown.webp?inline';
import bare_badge from '../assets/achievements/achievement-bare-badge.webp?inline';
import silent_red from '../assets/achievements/achievement-silent-red.webp?inline';
import feather_kept from '../assets/achievements/achievement-feather-kept.webp?inline';
import ships_diary from '../assets/achievements/achievement-ships-diary.webp?inline';
import warm_core from '../assets/achievements/achievement-warm-core.webp?inline';
import golden_nest from '../assets/achievements/achievement-golden-nest.webp?inline';
import scarab_courier from '../assets/achievements/achievement-scarab-courier.webp?inline';
import button_crown from '../assets/achievements/achievement-button-crown.webp?inline';

import wheatfield_finish_new from '../assets/achievements/dec19/wheatfield-finish.webp?inline';
import rose_memory_new from '../assets/achievements/dec19/rose-memory.webp?inline';
import park_three_stops_new from '../assets/achievements/dec19/park-three-stops.webp?inline';
import town_bell_visitor_new from '../assets/achievements/dec19/town-bell-visitor.webp?inline';
import world_thread_trail_new from '../assets/achievements/dec19/world-thread-trail.webp?inline';
import rescue_reunion_new from '../assets/achievements/dec19/rescue-reunion.webp?inline';
import squad_together_new from '../assets/achievements/dec19/squad-together.webp?inline';
import wing_test_drive_new from '../assets/achievements/dec19/wing-test-drive.webp?inline';
import first_epilogue_new from '../assets/achievements/dec19/first-epilogue.webp?inline';
import back_to_the_pillow_new from '../assets/achievements/dec19/back-to-the-pillow.webp?inline';

const icons: Record<AchievementId, string> = {
  'first-extract': firstExtractIcon,
  'quick-extract': quickExtractIcon,
  'single-item': singleItemIcon,
  'low-health': lowHealthIcon,
  'empty-loadout': emptyLoadoutIcon,
  'no-kills': noKillsIcon,
  'red-loot': redLootIcon,
  'boss-extract': bossExtractIcon,
  'island-duet': island_duet,
  'harbor-home': harbor_home,
  'forge-friend': forge_friend,
  'park-pass': park_pass,
  'hatchery-trail': hatchery_trail,
  'oasis-hop': oasis_hop,
  'full-seams': full_seams,
  'patchwork-palette': patchwork_palette,
  'quiet-courier': quiet_courier,
  'outpost-pair': outpost_pair,
  'airbase-duo': airbase_duo,
  'palace-six': palace_six,
  'tidy-trove': tidy_trove,
  'million-haul': million_haul,
  'rainbow-run': rainbow_run,
  'matchbox': matchbox,
  'charged-home': charged_home,
  'early-post': early_post,
  'late-bell': late_bell,
  'threadbare': threadbare,
  'thin-thread': thin_thread,
  'swiftwing-express': swiftwing_express,
  'chestnut-stores': chestnut_stores,
  'hopper-light': hopper_light,
  'ironhead-steady': ironhead_steady,
  'ripple-rare': ripple_rare,
  'peep-leads': peep_leads,
  'sunny-crown': sunny_crown,
  'bare-badge': bare_badge,
  'silent-red': silent_red,
  'feather-kept': feather_kept,
  'ships-diary': ships_diary,
  'warm-core': warm_core,
  'golden-nest': golden_nest,
  'scarab-courier': scarab_courier,
  'button-crown': button_crown,
  'wheatfield-finish': wheatfield_finish_new,
  'rose-memory': rose_memory_new,
  'park-three-stops': park_three_stops_new,
  'town-bell-visitor': town_bell_visitor_new,
  'world-thread-trail': world_thread_trail_new,
  'rescue-reunion': rescue_reunion_new,
  'squad-together': squad_together_new,
  'wing-test-drive': wing_test_drive_new,
  'first-epilogue': first_epilogue_new,
  'back-to-the-pillow': back_to_the_pillow_new,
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
          <FeltSelect field="achievement-category" label={english ? 'Achievement category' : '成就分类'}
            value={selectedGroup} onChange={setSelectedGroup} choices={[
              {value:-1,label:(english?'All':'全部')+' · '+unlocked+'/'+ACHIEVEMENTS.length},
              ...ACHIEVEMENT_GROUPS.map((entry,value)=>({value,label:(english?entry.enName:entry.name)+' · '+entry.ids.filter(id=>unlocks[id]).length+'/'+entry.ids.length})),
            ]}/>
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
              <li key={id} className="pl-achievement-card min-w-0 rounded-lg px-3 py-2.5" data-achievement-id={id} data-unlocked={!!earnedAt}>
                <img className="pl-achievement-icon" src={feltPatch(id) ?? icons[id]} alt="" width={56} height={56} data-unlocked={!!earnedAt} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <h3 className="font-bold">{english ? enName : name}</h3>
                    <span className="pl-achievement-state inline-flex items-center gap-1 text-xs">
                      <img className="shrink-0" width={14} height={14} alt="" aria-hidden="true" src={earnedAt ? achievementStatusIcon.earned : achievementStatusIcon.locked} />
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
        {ACHIEVEMENTS.filter(({ id }) => ids.includes(id)).map(({ id, name, enName }) => <li key={id} data-achievement-unlocked={id}>{english ? enName : name}</li>)}
      </ul>
    </section>
  );
}
