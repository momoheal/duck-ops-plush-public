import type { RaidDifficulty } from './game/raid-difficulty';
import { squadRoster, squadUnlocked } from './game/squad';
import { extractedRoster } from './game/rescue';
import { awardExtractionXp, staleDeployment, xpDeployment } from './game/character-xp';
import { purchaseTalent } from './game/talent-purchases';
import { claimCheckin } from './game/daily-checkin';
import { settleRaidEconomy } from './game/raid-economy';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LoadingTip from './components/LoadingTip';
import { CampaignOverlay } from './components/StoryOverlay';
import { OPENING_BEATS, settleOrigin, suggestedZone, zoneLocked, type CampaignObjectives } from './game/origin-progress';
import { getLocale } from './i18n';
import RaidResultFlow from './components/RaidResultFlow';
import GameView, { type GameHandle, type Screen } from './components/GameView';
import { DebugOverlay } from './components/SettingsTools';
import { PauseMenu, StartScreen, type GameOverData } from './components/Menus';
import RangeControls from './components/RangeControls';
import FpsIndicator from './components/FpsIndicator';
import { TapTapLogin, useTapTapLogin } from './components/TapTapLogin';
import { Sfx } from './game/audio';
import { Music } from './game/music';
import { EMPTY_LOADOUT, ENEMIES, LOADOUTS, findLoadout, THROWABLE_IDS } from './game/data';
import { achievementsForRaid, EPILOGUE_ACHIEVEMENT, recordAchievementMap } from './game/achievements';
import type { RaidResult } from './game/game';
import { getRaidMap, type RaidMapId } from './game/map';
import { insertScore, loadSave, writeSave, type SaveData, type ScoreEntry } from './game/storage';
import {
  ARMOR_TUNE_TYPES, CONSUMABLE_LIMITS, WAREHOUSE_KIT, availableGear, armorModSlots, armorModsOf, changeStock, changeSupply,
  clampCarryToStock, emptyConsumables, gearDef, gearMods, gearSellPrice, changeWeaponMods,
  moveSupplies, normalizeConsumables, normalizeSupplies, raidGearItems, sameGear, stockOf, supplyDef,
  supplySellPrice, tuningPrice, warehouseLoadout, type RaidGear, type SupplyKey, type SupplyStock,
} from './game/warehouse';
import type { WarehouseAction } from './components/Armory';
import coverPortrait from './assets/plush-cover-portrait.webp';
import loadingArt from './assets/plush-cover.webp';
import deployArt from './assets/plush-deploy.webp';
import deployPortraitArt from './assets/plush-deploy-portrait.webp';

const deploymentMessages: Record<DeployFailure,string> = {
  '关卡准备失败':'Could not prepare the mission.',
  '战区画面初始化失败':'Could not display the map.',
  '战区首帧等待超时':'The map took too long to appear.',
};
const DEPLOY_DURATION_MS = 1900;
const DEPLOY_TIMEOUT_MS = 8000;
const DEPLOY_PORTRAIT_MEDIA = '(orientation: portrait)';
const TAPTAP_H5 = import.meta.env.MODE === 'taptap-h5';
type DeployFailure = '关卡准备失败' | '战区画面初始化失败' | '战区首帧等待超时';

function affordableLoadout(id: string, stash: number) {
  const kit = findLoadout(id);
  return kit && kit.cost <= stash ? kit : LOADOUTS[0];
}

export default function App() {
  const tapTapLogin = useTapTapLogin();
  const sfx = useMemo(() => new Sfx(), []);
  const music = useMemo(() => new Music(), []);
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const saveRef = useRef(save);
  const [screen, setScreen] = useState<Screen>('menu');
  const [loadingArtReady, setLoadingArtReady] = useState(false);
  const [mountWorld, setMountWorld] = useState(false);
  const [worldReady, setWorldReady] = useState(false);
  const [deployFailure, setDeployFailure] = useState<DeployFailure | null>(null);
  const [deployPortraitFailed, setDeployPortraitFailed] = useState(false);
  const screenRef = useRef<Screen>('menu');
  const [kit, setKit] = useState(() => save.kit === WAREHOUSE_KIT ? save.kit : affordableLoadout(save.kit, save.stash).id);
  const [mapId, setMapId] = useState<RaidMapId>(() => suggestedZone(save));
  const [openingRaid, setOpeningRaid] = useState<{ withoutGear: boolean } | null>(null);
  // Retain the choice on retry without writing a challenge flag into old saves.
  const [difficulty, setDifficulty] = useState<RaidDifficulty>('normal');
  const [over, setOver] = useState<(GameOverData & { campaignObjectives?: CampaignObjectives; nextCampaignMap?: RaidMapId }) | null>(null);
  const [redeploy, setRedeploy] = useState<{ withoutGear: boolean; campaignNext?: RaidMapId; prepareKit?: boolean } | null>(null);
  const [pauseStats, setPauseStats] = useState({ time: 0, value: 0, kills: 0, items: 0 });
  const gameRef = useRef<GameHandle>(null);
  const [briefing,setBriefing]=useState<{zone:RaidMapId;weapon?:string}>();
  const pendingRaid = useRef<(() => () => void) | null>(null);
  const deployFrameReady = useRef<((ready: boolean) => void) | null>(null);
  const overAt = useRef(0);
  const sessionMode = useRef<'raid' | 'training' | 'range'>('raid');
  const sessionWithoutGear = useRef(false);

  useEffect(() => {
    if (!loadingArtReady) return;
    // Give the splash a paint before initializing WebGL on the main thread.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setMountWorld(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [loadingArtReady]);

  const transition = useCallback((next: Screen) => {
    screenRef.current = next;
    setScreen(next);
  }, []);

  useEffect(() => {
    if (!worldReady) return;
    const image = new Image();
    image.src = window.matchMedia(DEPLOY_PORTRAIT_MEDIA).matches ? deployPortraitArt : deployArt;
    if (typeof image.decode === 'function') void image.decode().catch(() => {});
  }, [worldReady]);

  useEffect(() => {
    if (screen !== 'deploying') return;
    let finishRaid: (() => void) | undefined;
    let mapPainted = false;
    let delayElapsed = false;
    let settled = false;
    const fail = (reason: DeployFailure) => {
      if (settled) return;
      settled = true;
      setDeployFailure(reason);
    };
    const reveal = () => {
      if (settled || !mapPainted || !delayElapsed) return;
      settled = true;
      finishRaid?.();
      music.setPaused(false);
      transition('playing');
    };
    deployFrameReady.current = (ready) => {
      if (!ready) {
        fail('战区画面初始化失败');
        return;
      }
      mapPainted = true;
      reveal();
    };
    const timer = window.setTimeout(() => {
      delayElapsed = true;
      reveal();
    }, DEPLOY_DURATION_MS);
    const timeout = window.setTimeout(() => fail('战区首帧等待超时'), DEPLOY_TIMEOUT_MS);
    let frame = requestAnimationFrame(() => {
      // Give the loading shell a paint even if the art has not decoded.
      frame = requestAnimationFrame(() => {
        const start = pendingRaid.current;
        pendingRaid.current = null;
        if (settled) return;
        try {
          if (!start) throw new Error('Missing raid request');
          finishRaid = start();
        } catch (error) {
          console.error('Raid setup failed', error);
          fail('关卡准备失败');
        }
      });
    });
    return () => {
      deployFrameReady.current = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
    };
  }, [music, screen, transition]);

  const commit = useCallback((s: SaveData) => {
    saveRef.current = s;
    setSave(s);
    writeSave(s);
  }, []);

  useEffect(() => {
    sfx.setMuted(save.muted);
    music.setMuted(save.muted);
  }, [sfx, music, save.muted]);

  useEffect(() => {
    sfx.setVolume(save.volume / 100);
    music.setVolume(save.volume / 100);
  }, [sfx, music, save.volume]);

  // Browsers only allow audio after a user gesture. Let React paint the
  // interaction result before constructing WebAudio, which can block mobile
  // WebViews during the first touch.
  useEffect(() => {
    let started = false;
    let frame = 0;
    const start = () => {
      if (started) return;
      started = true;
      frame = requestAnimationFrame(() => {
        // The first frame is for the click's UI update; initialize audio only
        // after that frame has had a chance to paint.
        frame = requestAnimationFrame(() => {
          music.unlock();
          music.play('menu');
        });
      });
    };
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, [music]);

  useEffect(() => {
    if (!TAPTAP_H5) return;
    const unlock = () => {
      if (screenRef.current !== 'playing') return;
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
      sfx.unlock();
      music.unlock();
    };
    window.addEventListener('pointerup', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [music, sfx]);

  const toggleMute = useCallback(() => {
    const s = saveRef.current;
    commit({ ...s, muted: !s.muted });
  }, [commit]);

  const changeWarehouse = (action: WarehouseAction) => {
    const s = saveRef.current;
    const { items, selected } = s.warehouse;
    const stock = normalizeSupplies(s.warehouse.supplies);
    const isSupplyKey = (id: string): id is SupplyKey => id === 'bandages' || id === 'medkits' || (THROWABLE_IDS as string[]).includes(id);
    const apply = (next: RaidGear, nextItems = items, nextStock: SupplyStock = stock, nextStash = s.stash) => {
      const editing = action.type === 'select' || action.type === 'consumable' || action.type === 'setConsumables' || action.type === 'buyAndPack' || (action.type==='buy' && action.equip);
      const nextKit = editing || s.kit === WAREHOUSE_KIT ? WAREHOUSE_KIT : affordableLoadout(s.kit, nextStash).id;
      setKit(nextKit);
      commit({ ...s, stash: nextStash, kit: nextKit, warehouse: { items: nextItems, supplies: nextStock, selected: next } });
    };

    if (action.type === 'select') {
      const next: RaidGear = {
        weapon: items.find((item) => sameGear(selected.weapon, item)),
        armor: items.find((item) => sameGear(selected.armor, item)),
        consumables: clampCarryToStock(normalizeConsumables(selected.consumables), stock),
      };
      const item = action.gear;
      if (item && (gearDef(item.id)?.kind !== action.slot || !items.some((row) => sameGear(item, row)))) return;
      next[action.slot] = item && { id: item.id, tuned: item.tuned, ...(gearMods(item).length ? { mods: gearMods(item) } : {}), ...(armorModsOf(item).length ? { armorMods: armorModsOf(item) } : {}) };
      apply(next);
      return;
    }
    if (action.type === 'setConsumables') {
      const carry = clampCarryToStock(normalizeConsumables(action.value), stock);
      apply({ ...selected, consumables: carry });
      return;
    }
    if (action.type === 'consumable') {
      const c = clampCarryToStock(normalizeConsumables(selected.consumables), stock);
      if (action.delta > 0 && stockOf(stock, action.key) - stockOf(c, action.key) < action.delta) return;
      if (action.key === 'bandages') c.bandages += action.delta;
      else if (action.key === 'medkits') c.medkits += action.delta;
      else c.throwables[action.key] = (c.throwables[action.key] ?? 0) + action.delta;
      apply({ ...selected, consumables: normalizeConsumables(c) });
      return;
    }
    if (action.type === 'talent' || action.type === 'upgrade' || action.type === 'weaponMastery') {
      const next = purchaseTalent(s, action);
      if (next) commit(next);
      return;
    }
    if (action.type === 'buyAndPack') {
      const carry = normalizeConsumables(action.value);
      let nextStock = stock, cost = 0;
      for (const key of ['bandages','medkits',...THROWABLE_IDS] as SupplyKey[]) {
        const missing = Math.max(0, stockOf(carry,key)-stockOf(stock,key));
        cost += missing * supplyDef(key).value;
        if(missing) nextStock=changeSupply(nextStock,key,missing);
      }
      if (!Number.isFinite(action.maxCost) || cost > action.maxCost || cost > s.stash || stockOf(nextStock,'bandages')>9999 || stockOf(nextStock,'medkits')>9999 || THROWABLE_IDS.reduce((sum,key)=>sum+stockOf(nextStock,key),0)>9999) return;
      apply({...selected, consumables:carry},items,nextStock,s.stash-cost);
      return;
    }
    if (action.type === 'buy') {
      const quantity = action.quantity ?? 1;
      if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) return;
      if (isSupplyKey(action.id)) {
        const def = supplyDef(action.id);
        const cost = def.value * quantity;
        if (s.stash < cost || stockOf(stock, action.id) + quantity > 9999) return;
        const nextStock = changeSupply(stock, action.id, quantity);
        const totalThrows = THROWABLE_IDS.reduce((sum, id) => sum + stockOf(nextStock,id), 0);
        if (totalThrows > 9999) return;
        let next = selected;
        if (action.equip) {
          const carry = clampCarryToStock(normalizeConsumables(selected.consumables),stock);
          const current = stockOf(carry,action.id);
          const room = action.id==='bandages'||action.id==='medkits' ? CONSUMABLE_LIMITS[action.id]-current :
            Math.min(CONSUMABLE_LIMITS.perThrowable-current,CONSUMABLE_LIMITS.totalThrowables-THROWABLE_IDS.reduce((sum,key)=>sum+stockOf(carry,key),0));
          next={...selected,consumables:normalizeConsumables(changeSupply(carry,action.id,Math.min(quantity,Math.max(0,room))))};
        }
        apply(next, items, nextStock, s.stash - cost);
        return;
      }
      const def = gearDef(action.id);
      if (!def || action.id === 'armor7' || s.stash < def.value * quantity) return;
      const purchased = { id: action.id, tuned: false };
      const next = action.equip ? {...selected,[def.kind==='armor'?'armor':'weapon']:purchased} : selected;
      apply(next, changeStock(items, purchased, quantity), stock, s.stash - def.value * quantity);
      return purchased;
    }
    if (action.type === 'sell') {
      if (action.target.kind === 'supply') {
        const key = action.target.key;
        if (stockOf(stock, key) <= 0) return;
        const nextStock = changeSupply(stock, key, -1);
        const carry = clampCarryToStock(normalizeConsumables(selected.consumables), nextStock);
        apply({ ...selected, consumables: carry }, items, nextStock, s.stash + supplySellPrice(key));
        return;
      }
      const gear = action.target.gear;
      // Equipped gear cannot be sold — it is already reserved for the next raid.
      if (sameGear(selected.weapon, gear) || sameGear(selected.armor, gear)) return;
      if (!items.some((item) => sameGear(gear, item))) return;
      apply(selected, changeStock(items, gear, -1), stock, s.stash + gearSellPrice(gear));
      return;
    }
    if (action.type === 'tuneArmor') {
      const base = gearDef(action.gear.id);
      if (!base || base.kind !== 'armor' || !ARMOR_TUNE_TYPES.includes(action.mod)) return;
      const mods = armorModsOf(action.gear);
      if (mods.includes(action.mod) || mods.length >= armorModSlots(action.gear.id)) return;
      const cost = tuningPrice(base, action.mod);
      const source = items.find((item) => sameGear(action.gear, item));
      if (s.stash < cost || !source) return;
      const tuned = { id: source.id, tuned: true, armorMods: [...mods, action.mod] };
      const next = sameGear(selected.armor, source) ? { ...selected, armor: tuned } : selected;
      apply(next, changeStock(changeStock(items, source, -1), tuned, 1), stock, s.stash - cost);
      return tuned;
    }
    const source = items.find((item) => sameGear(action.gear, item));
    if (!source) return;
    const base = gearDef(source.id);
    if (!base || base.kind !== 'weapon') return;
    const tuned = changeWeaponMods(source, action);
    const cost = action.type === 'tune' ? tuningPrice(base, action.mod) : 0;
    if (!tuned || s.stash < cost) return;
    const next = sameGear(selected.weapon, source) ? { ...selected, weapon: tuned } : selected;
    apply(next, changeStock(changeStock(items, source, -1), tuned, 1), stock, s.stash - cost);
    return tuned;
  };

  const deploy = useCallback((kitId: string, training = false, withoutGear = false, targetMap: RaidMapId = mapId) => {
    const game = gameRef.current;
    if (!game || screenRef.current === 'playing' || screenRef.current === 'deploying') return;
    const s = saveRef.current;
    if (!training && zoneLocked(getRaidMap(targetMap), s)) return;
    if (!training && targetMap === 'bedroom' && !s.debugMode && !s.originWake) {
      // The training report can also lead straight into a first mission.
      // Bring up the same lobby-mounted book before reserving any gear.
      if (screenRef.current === 'gameover') {
        game.toMenu();
        setOver(null);
        transition('menu');
      }
      setOpeningRaid({ withoutGear });
      return;
    }
    if (!training) setMapId(targetMap);
    setBriefing(training ? undefined : {
      zone:targetMap,
      weapon:!withoutGear && kitId===WAREHOUSE_KIT ? availableGear(s.warehouse).weapon?.id : undefined,
    });
    setDeployFailure(null);
    setDeployPortraitFailed(false);
    if (!TAPTAP_H5) {
      try {
        const de = document.documentElement;
        if (window.matchMedia('(pointer: coarse)').matches && !document.fullscreenElement && de.requestFullscreen) void de.requestFullscreen().catch(() => {});
      } catch { /* fullscreen unsupported */ }
      try {
        const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<unknown> } };
        if (nav.wakeLock) void nav.wakeLock.request('screen').catch(() => {});
      } catch { /* wake lock unsupported */ }
    }
    pendingRaid.current = () => {
      if (!TAPTAP_H5) {
        sfx.unlock();
        music.unlock();
      }
      const empty = !training && withoutGear;
      const useOwned = !training && !empty && kitId === WAREHOUSE_KIT;
      let gear = useOwned ? availableGear(s.warehouse) : {};
      let k = empty ? EMPTY_LOADOUT : useOwned ? warehouseLoadout(gear) : affordableLoadout(kitId, s.stash);
      if (k.cost > s.stash) {
        // Custom supplies must never drive the stash negative — fall back to a free run.
        gear = {};
        k = LOADOUTS[0];
      }
      game.startRaid(k.id, training, targetMap, s.characterId, gear, s.upgrades, s.talents[s.characterId], s.unlockedCharacters, training ? undefined : xpDeployment(s), {
        difficulty, squadIds: !training && squadUnlocked(s.unlockedCharacters) ? s.squadIds : undefined, masteries: s.weaponMasteries,
        townIntro: !training && targetMap === 'island' && s.linearClears.includes('spool') &&
          !s.linearClears.includes('island') && !s.debugMode ? getLocale() : undefined,
        bedroomIntro: !training && targetMap === 'bedroom' && s.originPending && !s.debugMode ? getLocale() : undefined,
      });
      return () => {
        sessionMode.current = training ? 'training' : 'raid';
        sessionWithoutGear.current = empty;
        if (!training) {
          const current = saveRef.current;
          const items = raidGearItems(gear).reduce((stock, item) => changeStock(stock, item, -1), current.warehouse.items);
          const supplies = moveSupplies(normalizeSupplies(current.warehouse.supplies), gear.consumables ?? emptyConsumables(), -1);
          commit({ ...current, stash: current.stash - k.cost, kit: empty ? current.kit : k.id, raids: current.raids + 1, firstRun: false, warehouse: { ...current.warehouse, items, supplies } });
          if (!empty) setKit(k.id);
        }
        setOver(null);
      };
    };
    transition('deploying');
  }, [commit, mapId, difficulty, sfx, music, transition]);

  const startRange = useCallback(() => {
    const game = gameRef.current;
    if (!game || screenRef.current === 'deploying' || (screenRef.current === 'playing' && sessionMode.current !== 'range')) return;
    const current = saveRef.current;
    sfx.unlock();
    music.unlock();
    music.setPaused(false);
    sessionMode.current = 'range';
    setOver(null);
    game.startRange(current.characterId, availableGear(current.warehouse).weapon);
    transition('playing');
  }, [music, sfx, transition]);

  const pause = useCallback(() => {
    if (screenRef.current !== 'playing') return;
    const st = gameRef.current?.stats();
    if (st) setPauseStats(st);
    sfx.play('uiPause');
    music.setPaused(true);
    transition('paused');
  }, [sfx, music, transition]);

  const resume = useCallback(() => {
    sfx.unlock();
    music.setPaused(false);
    sfx.play('uiResume');
    transition('playing');
  }, [sfx, music, transition]);

  const toMenu = useCallback(() => {
    setRedeploy(null);
    gameRef.current?.toMenu();
    music.setPaused(false);
    setOver(null);
    transition('menu');
  }, [music, transition]);

  const onGameOver = useCallback((r: RaidResult) => {
    if (screenRef.current === 'gameover' || staleDeployment(saveRef.current, r)) return;
    transition('gameover');
    const s = saveRef.current;
    if (r.mode === 'range') {
      setOver({ r, rank: -1, stashBefore: s.stash, stashAfter: s.stash });
      overAt.current = performance.now();
      return;
    }
    const ok = r.outcome === 'extract';
    if (r.training) {
      const firstCompletion = ok && !s.trainingCompleted;
      const reward = firstCompletion ? r.value : 0;
      if (firstCompletion) commit({ ...s, stash: s.stash + reward, trainingCompleted: true, firstRun: false });
      setOver({ r, rank: -1, stashBefore: s.stash, stashAfter: s.stash + reward });
      overAt.current = performance.now();
      return;
    }
    const unlockedCharacters = extractedRoster(s.unlockedCharacters, r);
    const squadJustUnlocked = !squadUnlocked(s.unlockedCharacters) && squadUnlocked(unlockedCharacters);
    const economy = settleRaidEconomy(s.warehouse,r);
    const stash = s.stash + economy.cashValue;
    if (economy.overflowCash) r={...r,cashValue:economy.cashValue};
    let list = s.scores;
    let rank = -1;
    if (r.score > 0) {
      const entry: ScoreEntry = {
        score: r.score, outcome: r.outcome, value: ok ? r.value : 0, kills: r.kills, time: Math.round(r.time), date: Date.now(), kit: r.kit, mapId: r.mapId,
        characterId: r.characterId,
        best: ok ? r.best?.name : undefined, bestIcon: ok ? r.best?.icon : undefined, bestR: ok ? r.best?.rarity : undefined,
      };
      const res = insertScore(s.scores, entry);
      list = res.list;
      rank = res.rank;
    }
    const defeatedBosses = [...new Set([...s.defeatedBosses,
      ...Object.keys(r.killsBy).filter((id) => r.killsBy[id] > 0 && ENEMIES[id as keyof typeof ENEMIES]?.boss),
    ])];
    const { characterXp, lastXpRaid, receipt } = awardExtractionXp(s, r);
    const { progress, scenes, objectives: campaignObjectives, next: nextCampaignMap } = settleOrigin(s, r);
    const achievementMaps = recordAchievementMap(r,s.achievementMaps,s.debugMode);
    const newAchievements = achievementsForRaid(r,s.achievements,s.debugMode,{ ...s, ...progress, unlockedCharacters, achievementMaps });
    const achievements = { ...s.achievements };
    const earnedAt = Date.now();
    for (const id of newAchievements) achievements[id] = earnedAt;
    const extracts = s.extracts + (ok ? 1 : 0);
    if (scenes.length) setMapId(suggestedZone({ ...s, ...progress }));
    commit({ ...s, ...progress, characterXp, lastXpRaid, stash, scores: list, extracts, bestValue: Math.max(s.bestValue, ok ? r.value : 0), warehouse: economy.warehouse, achievements, achievementMaps, defeatedBosses, unlockedCharacters });
    setOver({ r, storyBeats: scenes, campaignObjectives, nextCampaignMap, squadJustUnlocked, newCharacters: unlockedCharacters.filter(id => !s.unlockedCharacters.includes(id)), rank, stashBefore: s.stash, stashAfter: stash, newAchievements, xp: receipt, debugMode: s.debugMode || r.deployment?.debugMode });
    overAt.current = performance.now();
  }, [commit, transition]);

  const onEpilogue = useCallback((chapter: RaidMapId) => {
    const current = saveRef.current;
    if (current.debugMode || current.achievements[EPILOGUE_ACHIEVEMENT] || !current.linearClears.includes(chapter)) return;
    commit({ ...current, achievements: { ...current.achievements, [EPILOGUE_ACHIEVEMENT]: Date.now() } });
    if (screenRef.current === 'gameover') {
      setOver(report => report?.debugMode || !report ? report : {
        ...report, newAchievements: [...(report.newAchievements ?? []),EPILOGUE_ACHIEVEMENT],
      });
    }
  },[commit]);

  const retry = useCallback(() => {
    const r = over?.r;
    const prepareKit = r?.mode === 'raid' && r.outcome !== 'extract' && !r.training &&
      r.difficulty === 'hero' && r.kit === WAREHOUSE_KIT && !r.startedWithoutGear &&
      r.usedGear.some(item => !saveRef.current.warehouse.items.some(row => row.count > 0 && sameGear(item, row)));
    if (r?.mode === 'range') startRange();
    else if (over && !over.r.training && (over.r.outcome === 'extract' || prepareKit)) {
      // Open the existing picker. Spending still happens only on confirmed deployment.
      if (prepareKit || (over.campaignObjectives && !over.campaignObjectives.cleared)) setMapId(over.r.mapId);
      toMenu();
      setRedeploy({ withoutGear: over.r.startedWithoutGear, prepareKit });
    }
    else deploy(kit, !!over?.r.training && over.r.outcome !== 'extract', over?.r.startedWithoutGear);
  }, [deploy, kit, over, startRange, toMenu]);

  const nextCampaign = useCallback(() => {
    const next = over?.nextCampaignMap;
    if (!next || !over?.campaignObjectives?.cleared) return;
    setMapId(next);
    toMenu();
    // A previous gearless run is not a decision for the next chapter.
    setRedeploy({ withoutGear: false, campaignNext: next });
  }, [over, toMenu]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.defaultPrevented || document.querySelector('dialog[data-story][open]') || document.activeElement?.closest('dialog[open]')) return;
      const c = e.code;
      if ((c === 'Enter' || c === 'Space') && e.target instanceof HTMLElement && e.target.closest('button, select')) return;
      const current = screenRef.current;
      if (current === 'playing') {
        if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); pause(); }
      } else if (current === 'paused') {
        if (e.target instanceof HTMLElement && e.target.closest('dialog[open]')) return;
        if (c === 'Escape' || c === 'KeyP' || c === 'Enter') { e.preventDefault(); resume(); }
      } else if (current === 'gameover') {
        const scores = document.querySelector('[data-raid-result-scores]');
        if (scores) {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          if (c === 'Escape') {
            e.preventDefault();
            scores.querySelector<HTMLButtonElement>('[data-raid-scores-back]')?.click();
          } else if (c === 'Enter' || c === 'Space' || c === 'KeyR') {
            e.preventDefault();
          }
          return;
        }
        const opening = document.querySelector<HTMLButtonElement>('[data-show-report]');
        if (opening) {
          if (c === 'Enter' || c === 'Space' || c === 'KeyR' || c === 'Escape') { e.preventDefault(); opening.click(); }
          return;
        }
        if (performance.now() - overAt.current < 700) return;
        if (c === 'Enter' || c === 'Space' || c === 'KeyR') {
          const primary = document.querySelector<HTMLButtonElement>('.h-stage[data-ready=false] .h-skip') ??
            document.querySelector<HTMLButtonElement>('[data-raid-primary]');
          e.preventDefault();
          if (primary) primary.click();
          else retry();
        }
        else if (c === 'Escape') toMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pause, resume, retry, toMenu]);

  const gear = availableGear(save.warehouse);
  const kitObj = kit === WAREHOUSE_KIT ? warehouseLoadout(gear) : affordableLoadout(kit, save.stash);

  return (
    <div className="plush-ui fixed inset-0 overflow-hidden bg-[#6b4a30] text-white">
      {screen === 'playing' && save.showFps && <FpsIndicator />}
      {save.debugMode && <DebugOverlay playing={screen === 'playing'} />}
      {mountWorld && <GameView ref={gameRef} screen={screen} sfx={sfx} music={music} onGameOver={onGameOver} onPause={pause} onMute={toggleMute}
        onReady={() => setWorldReady(true)} onDeployFrame={(ready) => deployFrameReady.current?.(ready)} />}
      {!worldReady && (
        <div className="game-loading" role="status">
          <div className="game-loading-art">
            <picture className="boot-picture">
              <source media={DEPLOY_PORTRAIT_MEDIA} srcSet={coverPortrait} />
              <img src={loadingArt} alt="" onLoad={() => setLoadingArtReady(true)} onError={() => setLoadingArtReady(true)} />
            </picture>
            <span className="game-loading-wordmark" lang="en">QUACKHAUL</span>
          </div>
          <div className="boot-status">
            <div className="game-loading-label">正在载入行动</div>
            <LoadingTip raid={save.raids} />
          </div>
        </div>
      )}
      {screen === 'deploying' && (
        <div className="deploy-loading">
          <picture key={deployPortraitFailed ? 'fallback' : 'responsive'}>
            {!deployPortraitFailed && <source media={DEPLOY_PORTRAIT_MEDIA} srcSet={deployPortraitArt} />}
            <img className="deploy-loading-image" src={deployArt} alt="" data-landscape-fallback={deployPortraitFailed}
              onError={({ currentTarget: { currentSrc } }) => {
                const portraitSrc = new URL(deployPortraitArt, document.baseURI).href;
                if (!deployPortraitFailed && (currentSrc === portraitSrc ||
                  (!currentSrc && window.matchMedia(DEPLOY_PORTRAIT_MEDIA).matches))) {
                  setDeployPortraitFailed(true);
                }
              }} />
          </picture>
          <span className="game-loading-wordmark deploy-loading-wordmark" lang="en">QUACKHAUL</span>
          <div className="deploy-loading-status">
            {!deployFailure && <LoadingTip raid={save.raids} deploy briefing={briefing} />}
            <span id="deployment-state" role={deployFailure ? 'alert' : 'status'} aria-atomic="true">
              {getLocale()==='en' ? (deployFailure ? deploymentMessages[deployFailure] : 'Deploying to drop zone') : (deployFailure ?? '正在空降战区')}
            </span>
            {deployFailure
              ? <button autoFocus type="button" className="lobby-button deploy-recovery" aria-describedby="deployment-state" onClick={toMenu}>
                  {getLocale()==='en'?'Back to lobby':'返回大厅'}
                </button>
              : <div className="deploy-loading-track" aria-hidden="true">
                  <span style={{ animationDuration: `${DEPLOY_DURATION_MS}ms` }} />
                </div>}
          </div>
        </div>
      )}
      {worldReady && screen === 'menu' && (
        <StartScreen
          redeploy={redeploy}
          save={save}
          account={TAPTAP_H5 ? <TapTapLogin login={tapTapLogin} /> : undefined}
          sfx={sfx}
          kit={kitObj}
          mapId={mapId}
          onMap={setMapId}
          difficulty={difficulty} onDifficulty={setDifficulty}
          onWarehouse={changeWarehouse}
          onCheckin={() => {
            const current = saveRef.current;
            // Reopening the game or another stale tab must not claim the same day twice.
            const stored = loadSave();
            if (stored.checkin.dates.length > current.checkin.dates.length) {
              commit(stored);
              return false;
            }
            const next = claimCheckin(current);
            if (!next) return false;
            sfx.unlock(); sfx.play('ui');
            commit(next);
            return true;
          }}
          onEpilogue={onEpilogue}
          onUseWarehouse={() => {
            if (saveRef.current.kit === WAREHOUSE_KIT && kit === WAREHOUSE_KIT) return;
            setKit(WAREHOUSE_KIT); commit({ ...saveRef.current, kit: WAREHOUSE_KIT });
          }}
          onSquad={(ids) => {
            const current = saveRef.current;
            if (!squadUnlocked(current.unlockedCharacters)) return;
            sfx.unlock(); sfx.play('ui');
            commit({ ...current, squadIds: squadRoster(ids, current.characterId, current.unlockedCharacters) });
          }}
          onCharacter={(characterId) => {
            const current = saveRef.current;
            if (characterId !== 'duck' && !current.unlockedCharacters.includes(characterId)) return;
            // Switching captains changes the active lineup, not the saved companions.
            sfx.unlock(); sfx.play('ui'); commit({ ...current, characterId });
          }}
          onDeploy={(withoutGear) => deploy(kit, false, withoutGear)}
          onTraining={() => deploy(kit, true)}
          onRange={startRange}
          onDebugMode={(enabled) => {
            const current = saveRef.current;
            commit({ ...current, debugMode: enabled });
            const normal = { ...current, debugMode: false };
            if (!enabled && zoneLocked(getRaidMap(mapId), normal)) setMapId(suggestedZone(normal));
          }}
          onAddStash={(amount) => {
            const current = saveRef.current;
            commit({ ...current, stash: Math.max(0, Math.min(999_999_999, current.stash + amount)) });
          }}
          muted={save.muted}
          onMute={toggleMute}
          onVolume={(volume) => commit({ ...saveRef.current, volume })}
          onShowFps={(showFps) => commit({ ...saveRef.current, showFps })}
        />
      )}
      {screen === 'menu' && openingRaid && (
        <CampaignOverlay beats={OPENING_BEATS} completed={save.originClears} onFinish={() => {
          setOpeningRaid(null);
          commit({ ...saveRef.current, originWake: true });
          deploy(kit, false, openingRaid.withoutGear);
        }} />
      )}
      {screen === 'playing' && sessionMode.current === 'range' && (
        <RangeControls onReset={startRange} onAddEnemies={() => gameRef.current?.addRangeEnemies()} />
      )}
      {screen === 'paused' && (
        <PauseMenu
          stats={pauseStats}
          onResume={resume}
          training={sessionMode.current === 'training'}
          range={sessionMode.current === 'range'}
          onRestart={() => {
            if (sessionMode.current === 'range') startRange();
            else deploy(kit, sessionMode.current === 'training', sessionWithoutGear.current);
          }}
          onQuit={toMenu}
          onSkipTraining={() => {
            const current = saveRef.current;
            if (!current.trainingCompleted && !current.trainingSkipped) commit({ ...current, trainingSkipped: true });
            toMenu();
          }}
          muted={save.muted}
          onMute={toggleMute}
        />
      )}
      {screen === 'gameover' && over && (
        <RaidResultFlow data={over} scores={save.scores} completed={save.linearClears} onEpilogue={onEpilogue} onRetry={retry} onMenu={toMenu} canRetryKit={kitObj.id === kit}
          campaignObjectives={over.campaignObjectives} nextCampaignMap={over.nextCampaignMap}
          onNextCampaign={over.nextCampaignMap ? nextCampaign : undefined} />
      )}
    </div>
  );
}
