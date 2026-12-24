import { useCallback, useMemo, useState } from 'react';
import { translate, useLocale } from '../i18n';
import ZoneReel, { recommendedBudget } from './ZoneReel';
import { ENEMIES, RAID_TIME, fmtMoney, fmtTime } from '../game/data';
import { difficultyEnemy, type RaidDifficulty } from '../game/raid-difficulty';
import { raidTimeLimit } from '../game/raid-balance';
import type { RaidMapDef, RaidMapId } from '../game/map';
import type { SaveData } from '../game/storage';
import { onBedroomPath } from '../game/bedroom-route';
import { CAMPAIGN_ZONES as zones, zoneLocked } from '../game/origin-progress';
import { requiresCampaignRescue } from '../game/campaign-rescue';
import { VEHICLES, type VehicleKind } from '../game/vehicles';
import MapPreview3D, { MAP_MARKER_COLORS } from './MapPreview3D';
import Portrait from './Portrait';
import FlipCard from './FlipCard';
import PageControls from './PageControls';


/** 可驾驶载具的型号（去重），用于取代「几个点位」的计数说法。 */
function driveableVehicles(map: ReturnType<RaidMapDef['build']>) {
  const kinds: VehicleKind[] = [];
  for (const spot of map.vehicleSpots ?? []) {
    if (spot.hostile || kinds.includes(spot.kind)) continue;
    kinds.push(spot.kind);
  }
  return kinds;
}

function BossBriefing({ bosses, zoneName, defeatedBosses, difficulty }: { bosses: readonly (keyof typeof ENEMIES)[]; zoneName: string; defeatedBosses: readonly string[]; difficulty: RaidDifficulty }) {
  const en = useLocale() === 'en';
  const [page, setPage] = useState(0);
  if(!bosses.length)return <p>{en ? 'Free exploration · No bosses' : '轻松探索 · 无首领巡逻'}</p>;
  const boss = difficultyEnemy(ENEMIES[bosses[page]], difficulty);
  const revealed = defeatedBosses.includes(boss.id);
  return (
    <section className="zone-boss-section" aria-label="战区首领">
      <h4 className="zone-boss-caption">战区首领<span>{zoneName}</span></h4>
      <article className="zone-boss-briefing" aria-live="polite">
        <Portrait id={boss.id} className="zone-briefing-portrait" />
        <div>
          <h5>{revealed ? boss.name : '???'}</h5>
          <p>{(en ? 'HP ' : '生命值 ') + (revealed ? boss.hp : '?') + (en ? ' · Armor ' : ' · 护甲 ') + (revealed ? boss.armor : '?')}</p>
          <p>{revealed ? translate(boss.encounter?.warning ?? '') : en ? 'Defeat the boss to unlock intel.' : '击败首领后解锁情报'}</p>
        </div>
      </article>
      <PageControls page={page} pages={bosses.length} onPage={setPage} />
    </section>
  );
}

/** 翻转卡背面：把推荐预算/战利品/载具型号等情报从地图卡正面挪进来，给地图腾出空间。 */
function ZoneIntel({ zone, vehicles, bosses, defeatedBosses, difficulty, duration }: {
  zone: RaidMapDef;
  vehicles: readonly VehicleKind[];
  bosses: readonly (keyof typeof ENEMIES)[];
  defeatedBosses: readonly string[];
  difficulty: RaidDifficulty;
  duration: number;
}) {
  const english = useLocale() === 'en';
  return (
    <>
      <header className="pl-flip-heading zone-intel-heading"><h3>{zone.name}</h3><p>{zone.theme}</p></header>
      <dl className="zone-intel-list">
        <div data-field="difficulty"><dt>{english ? 'Map threat' : '地图威胁'}</dt><dd>{zone.difficulty} · {fmtTime(duration)}</dd></div>
        <div data-field="budget"><dt>推荐预算</dt><dd>¥{fmtMoney(recommendedBudget(zone))}</dd></div>
        <div data-field="loot"><dt>战利品</dt><dd>{zone.loot}</dd></div>
        <div data-field="vehicle">
          <dt>可驾驶载具</dt>
          <dd>{vehicles.length ? vehicles.map((kind) => VEHICLES[kind].name).join(' · ') : '无载具站'}</dd>
        </div>
      </dl>
      <BossBriefing key={zone.id} zoneName={zone.name} bosses={bosses} defeatedBosses={defeatedBosses} difficulty={difficulty} />
    </>
  );
}

export default function LevelPicker({ selected, save, gentle, difficulty, onPick }: { selected: RaidMapId; save: SaveData; gentle: boolean; difficulty: RaidDifficulty; onPick: (id: RaidMapId) => void }) {
  const { defeatedBosses, linearClears } = save;
  const english = useLocale() === 'en';
  const isLocked = useCallback((level: RaidMapDef) => zoneLocked(level, save), [save]);
  const [markers, setMarkers] = useState(true);
  const activeIndex = Math.max(0, zones.findIndex((level) => level.id === selected && !isLocked(level)));
  const active = zones[activeIndex];
  const bosses = active.bosses ?? [active.boss];
  const hasRoyalPair = bosses.includes('duckKing') && bosses.includes('broodQueen') && defeatedBosses.includes('duckKing') && defeatedBosses.includes('broodQueen');
  const map = useMemo(() => {
    const area = active.build();
    return gentle && active.id === 'bedroom'
      ? { ...area, enemySpots: area.enemySpots.filter(spot => !onBedroomPath(spot)) } : area;
  }, [active, gentle]);
  // Match in-game vehicle interaction eligibility and exclude hostile emplacements.
  const vehicles = useMemo(() => driveableVehicles(map), [map]);
  const hint = !save.debugMode && !linearClears.includes(active.id)
    ? requiresCampaignRescue(active.id)
      ? english ? 'Defeat the boss, rescue your buddy, then extract.' : '击败首领、救出同伴，再成功撤离'
      : english ? 'Defeat the boss, then extract.' : '击败首领后成功撤离'
    : active.theme;

  return (
    <div className="war-table">
      <FlipCard mode="fade" className="war-table-chart" frontLabel="翻回战区地图" backLabel="查看战区情报"
        back={<ZoneIntel key={active.id} zone={active} vehicles={vehicles} bosses={bosses} defeatedBosses={defeatedBosses} difficulty={difficulty} duration={raidTimeLimit(active.id,difficulty,map.raidTime??RAID_TIME)} />}
        front={(visible) => <>
        <header className="pl-flip-heading"><h3>{active.name} · {linearClears.length}/{zones.length}</h3><p>{hint}</p></header>
        <div className="radar-screen">
          <MapPreview3D map={map} level={active} showMarkers={markers} revealedBosses={defeatedBosses} visible={visible} />
          <span className="radar-crosshair" aria-hidden="true" />
        </div>
        <div className="zone-map-controls">
          <label className="radar-toggle"><input type="checkbox" role="switch" checked={markers}
            onChange={(event) => setMarkers(event.currentTarget.checked)} /><span>战术标记</span></label>
          {markers && (
            <ul className="zone-map-legend" aria-label="战术标记图例">
              {([
                ['enemy', '普通敌人'], ['boss', '首领'],
                ['royal', '鸭王与孵巢鸭后'], ['exit', '候选撤离点'],
              ] as const).filter(([kind]) => kind !== 'royal' || hasRoyalPair).map(([kind, label]) => (
                <li key={kind}><i data-marker={kind} style={{ backgroundColor: MAP_MARKER_COLORS[kind] }} />{label}</li>
              ))}
            </ul>
          )}
        </div>
        </>} />
      <ZoneReel zones={zones} completed={linearClears} activeIndex={activeIndex} isLocked={isLocked} onPick={onPick} />
    </div>
  );
}
