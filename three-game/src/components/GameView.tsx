import './raid-responsive.css';
import { millFlowSound, millPhase, millWheelAngle } from '../game/mill-branch';
import { frameLimit, frames } from '../game/frameBudget';
import { buildSceneSounds, nearestSceneSound, roofAt, type SceneSound } from '../game/scene-audio';
import { coastalWaterGain, hasCoastalWater } from '../game/soundscape';
import { LASER_WEAPONS, THROWABLE_IDS } from '../game/data';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Game, type RaidResult } from '../game/game';
import { Renderer } from '../game/render';
import { WorldRenderer3D } from '../game/render3d';
import { Input } from '../game/input';
import type { Sfx } from '../game/audio';
import { trackFor, type Music } from '../game/music';
import { RAID_TIME, type CharacterId, type CharacterUpgrades } from '../game/data';
import type { RaidMapId } from '../game/map';
import type { XpDeployment } from '../game/character-xp';
import type { RaidGear } from '../game/warehouse';
import { isCivilianVehicle, VEHICLES } from '../game/vehicles';

export type Screen = 'menu' | 'deploying' | 'playing' | 'paused' | 'gameover';

export interface PauseStats {
  time: number; value: number; kills: number; items: number;
  cabin?: 'postal' | 'pistol' | 'no-pistol';
  zone?: string; weapon?: string; touch?: boolean; controls?: 'foot' | 'ground' | 'airborne' | 'descending' | 'landed';
}

export interface GameHandle {
  startRaid(kit: string, training: boolean, mapId: RaidMapId, characterId: CharacterId, gear: RaidGear, upgrades: CharacterUpgrades, talents?: readonly string[], unlocked?: readonly CharacterId[], deployment?: XpDeployment, setup?: Parameters<Game['startRaid']>[9]): void;
  startRange(characterId: CharacterId, weapon?: RaidGear['weapon']): void;
  addRangeEnemies(): void;
  toMenu(): void;
  stats(): PauseStats;
}

interface Props {
  screen: Screen;
  sfx: Sfx;
  music: Music;
  onGameOver: (r: RaidResult) => void;
  onPause: () => void;
  onMute: () => void;
  onReady: () => void;
  onDeployFrame: (ready: boolean) => void;
}

type LightWorldRendererCtor = new (canvas: HTMLCanvasElement, light?: boolean) => WorldRenderer3D;
const createWorldRenderer = (canvas: HTMLCanvasElement, light?: boolean) =>
  new (WorldRenderer3D as unknown as LightWorldRendererCtor)(canvas, light);

const GameView = forwardRef<GameHandle, Props>(function GameView(props, ref) {
  const worldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [worldError, setWorldError] = useState(false);
  const gameRef = useRef<Game | null>(null);
  const hudRef = useRef<Renderer | null>(null);
  const inputRef = useRef<Input | null>(null);
  const needsDeployFrame = useRef(false);
  // Threat grace belongs to the current field session, not this mounted view.
  const combatHold = useRef(0);
  const wakeRef = useRef<(() => void) | null>(null);
  const screenRef = useRef<Screen>(props.screen);
  const propsRef = useRef(props);

  useEffect(() => {
    propsRef.current = props;
  });

  useEffect(() => {
    screenRef.current = props.screen;
    if (props.screen !== 'playing') props.sfx.stopFieldAudio(props.screen === 'gameover');
    const inp = inputRef.current;
    if (inp) {
      inp.reset();
      inp.enabled = props.screen === 'playing';
    }
    wakeRef.current?.();
  }, [props.screen]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const host = worldRef.current!;
    function newSurface() {
      const el = document.createElement('canvas');
      el.className = 'pointer-events-none fixed inset-0 block h-full w-full';
      el.setAttribute('aria-hidden', 'true');
      return el;
    }
    let surface = newSurface();
    let world: WorldRenderer3D;
    let attempts = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    host.replaceChildren(surface);
    try {
      world = createWorldRenderer(surface);
    } catch (error) {
      console.error('Failed to initialize Three.js', error);
      setWorldError(true);
      propsRef.current.onReady();
      return;
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const input = new Input(canvas);
    const game = new Game(propsRef.current.sfx, input);
    const renderer = new Renderer(canvas, true);
    game.groundFromScreen = (x, y) => world.screenToWorld(game, x, y);
    const project = (x: number, y: number, height?: number) => world.worldToScreen(game, x, y, height);
    renderer.bind(game);
    hudRef.current = renderer;
    gameRef.current = game;
    inputRef.current = input;
    (window as unknown as { __duck?: Game }).__duck = game;
    input.enabled = screenRef.current === 'playing';
    game.onGameOver = (r) => propsRef.current.onGameOver(r);
    input.onPause = () => propsRef.current.onPause();
    input.onMute = () => propsRef.current.onMute();

    let dirty=true;
    const resize = () => {
      dirty=true;
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      renderer.resize(w, h, game);
      world.resize(w, h);
      input.setSize(w, h);
      wakeRef.current?.();
    };
    const canvasResize = new ResizeObserver(resize);
    canvasResize.observe(canvas);
    let densityQuery: MediaQueryList | undefined;
    const watchDensity = () => {
      densityQuery?.removeEventListener('change', watchDensity);
      densityQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      densityQuery.addEventListener('change', watchDensity);
      resize();
    };
    watchDensity();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    let raf = 0;
    let last = performance.now();
    // Coast geometry contains hundreds of water strips: re-evaluate only on
    // actual listener movement (and always silence roofed interior positions).
    let coastMemo:{map:Game['map']; x:number;y:number;gain:number}|null=null;
    const fieldWater=()=>{
      const p=game.player,m=game.map;
      if(!hasCoastalWater(game.mapId)){coastMemo=null;return 0;}
      if(m.floors.some(f=>f.roofed&&p.x>=f.x&&p.x<=f.x+f.w&&p.y>=f.y&&p.y<=f.y+f.h)){coastMemo=null;return 0;}
      if(!coastMemo||coastMemo.map!==m||(p.x-coastMemo.x)**2+(p.y-coastMemo.y)**2>=64){
        coastMemo={map:m,x:p.x,y:p.y,gain:coastalWaterGain(game.mapId,m,p.x,p.y)};
      }
      return coastMemo.gain;
    };
    let sceneMap:Game['map']|null=null,sceneSources:SceneSound[]=[];
    let nextSceneCheck=0,sceneRoom:ReturnType<typeof roofAt>;
    let currentScene:ReturnType<typeof nearestSceneSound>;
    const getSceneSound=(now:number,room:ReturnType<typeof roofAt>)=>{
      if(sceneMap!==game.map){
        sceneMap=game.map;sceneSources=buildSceneSounds(game.mapId,game.map,game.worldInteractions?.points??[]);
        nextSceneCheck=0;currentScene=undefined;
      }
      if(now>=nextSceneCheck||sceneRoom!==room){
        sceneRoom=room;
        currentScene=nearestSceneSound(sceneSources,room,game.player.x,game.player.y);
        nextSceneCheck=now+100;
      }
      return currentScene;
    };
    let firstFrame = true;
    // Music stays in combat mode briefly after the last threat, so it doesn't flip-flop.

    const perf = { update: 0, render: 0, q: 2, staticCache: world.staticCacheMetrics, wheat: world.wheatMetrics, dirtyUpload: world.uploadMetrics, treeCache: world.treeCacheMetrics };
    (window as unknown as { __duckPerf?: typeof perf }).__duckPerf = perf;
    let previous:Screen|undefined, due=0;
    const loop = (now: number) => {
      raf=0;
      const scr=screenRef.current;
      if(document.hidden){last=now;dirty=true;return;}
      const changed=previous!==scr;
      previous=scr;
      // Static menu backdrop and pause frame. React and previews animate independently.
      if(!changed && !dirty && !firstFrame && (scr==='menu'||scr==='paused'||scr==='gameover')){last=now;return;}
      if(scr==='playing'){
        wake();
        const interval=1000/frameLimit;
        if(!changed && !dirty && now+.75<due)return;
        due=(changed||dirty||now-due>interval?now:due)+interval;
      }
      dirty=false;
      let dt = changed ? 1 / 60 : (now - last) / 1000;
      last = now;
      if (dt > 0.25) dt = 0.25;
      if (dt <= 0) dt = 0.001;

      if (scr === 'deploying') {
        // Prepaint the prepared map once, leaving the splash free to animate.
        if (needsDeployFrame.current) {
          needsDeployFrame.current = false;
          let ready = false;
          try {
            if (world.contextLost()) restoreSurface();
            world.render(game);
            renderer.renderOverlay(game, input, 'menu', dt, project);
            // Prepare only the chosen raid bed behind the existing load screen, without playing.
            if(!game.training&&game.mode==='raid')game.sfx.prepareMapSoundscape(game.mapId);
            ready = !world.contextLost();
          } catch (error) {
            console.error('First raid frame failed', error);
          }
          if (!ready && world.contextLost() && attempts < 2) {
            clearTimeout(retryTimer);
            retryTimer = setTimeout(() => {
              if (screenRef.current === 'deploying') {
                needsDeployFrame.current = true;
                wake();
              }
            }, ++attempts * 450);
            return;
          }
          attempts = 0;
          propsRef.current.onDeployFrame(ready);
        }
        return;
      }
      if(scr==='playing'&&!changed)world.samplePacing(dt,frameLimit);
      const step = Math.min(dt, 1 / 30);
      const t0 = performance.now();
      if (scr === 'playing') { game.sfx.cast.field(game); game.update(step); }
      else if (scr === 'menu') game.updateDemo(step);
      if (scr === 'playing' && !game.training && !game.ended && game.mode === 'raid' && game.mapId === 'spool' && game.map.w === 2848) {
        const {x,y}=game.player;
        const sound=millFlowSound(x,y);
        const phase=millPhase(game.map);
        const angle=phase===2&&!reducedMotion.matches ? millWheelAngle(game.realT,phase) : null;
        game.sfx.updateMillAudio(game.mapId,sound.distance,sound.x,angle);
      } else game.sfx.stopMillAudio();
      const t1 = performance.now();

      // --- background music: react to the current scene ---
      const music = propsRef.current.music;
      music.update(dt);
      music.setFocus(scr === 'playing' ? game.sfx.focusGain : 1);
      if (scr === 'playing' || scr === 'gameover') {
        const p = game.player;
        const nearbyThreat = game.enemies.some((e) =>
          !e.dead && e.state !== 'idle' && e.state !== 'search' &&
          (e.canSee || e.alertT > 0) && Math.hypot(e.x - p.x, e.y - p.y) < 1100);
        if (nearbyThreat) combatHold.current = 3.2;
        else combatHold.current = Math.max(0, combatHold.current - dt);
        const extracting = (!!game.exZone && game.exProg > 0) || (game.ended && game.outcome === 'extract');
        const bossType = game.boss && !game.boss.dead ? game.boss.type : null;
        if(scr==='playing'&&!game.training&&!game.ended&&game.mode==='raid'){
          const room=roofAt(game.map,p.x,p.y);
          game.sfx.updateMapSoundscape(game.mapId,combatHold.current>0,extracting,fieldWater(),!!room);
          game.sfx.updateSceneAudio(game.mapId,getSceneSound(now,room),combatHold.current>0||extracting,p.x);
        }else game.sfx.stopMapAudio();
        music.play(trackFor(game.mode, game.mapId, bossType, combatHold.current > 0, extracting));
      } else if (scr === 'menu') {
        music.play('menu');
      }

      const player = game.player;
      input.vehicleControls = game.activeVehicle
        ? (game.isPostPlane(game.activeVehicle) ? 'postal' : game.drivingSidearm ? 'sidearm' : VEHICLES[game.activeVehicle.kind].movement === 'air' ? 'air' : 'ground') : null;
      input.hasHealing = game.supplyCount('bandage') + game.supplyCount('medkit') > 0;
      let throwableKinds = 0;
      for (const id of THROWABLE_IDS) {
        if (game.supplyCount(id) > 0 && ++throwableKinds === 2) break;
      }
      input.hasGrenade = throwableKinds > 0;
      input.hasThrowableNext = throwableKinds > 1;
      const equipped = player.weapons[player.cur];
      input.hasLaser = !game.ended && !game.activeVehicle && !!equipped && LASER_WEAPONS.has(equipped.def.id);
      input.hasSidearm = game.sidearmSlot >= 0;
      input.weaponPanel = undefined;
      input.dropLowestEnabled = player.backpack.length > 0;
      const liveBag = game.bagOpen && !player.dead && !game.ended;
      // Pause covers the bag without closing it. Hit tests stay disabled until Resume.
      input.setBagVisibility(scr === 'playing' && liveBag, scr === 'paused' && liveBag);
      world.render(game);
      renderer.renderOverlay(game, input, scr, dt, project);
      frames.drawn++;
      if (firstFrame) {
        firstFrame = false;
        propsRef.current.onReady();
      }
      const t2 = performance.now();
      perf.update = perf.update * 0.95 + (t1 - t0) * 0.05;
      perf.render = perf.render * 0.95 + (t2 - t1) * 0.05;
      perf.q = renderer.quality;
    };
    function wake() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(loop);
    }
    wakeRef.current = wake;
    wake();

    const onVis = () => {
      dirty=true;
      last=performance.now();
      due=0;
      if (document.hidden) {
        game.sfx.stopFieldAudio();
        cancelAnimationFrame(raf);
        raf=0;
        if (screenRef.current === 'playing') propsRef.current.onPause();
      } else wake();
    };
    const onRestore = () => { dirty=true; wake(); };
    function restoreSurface() {
      const next = newSurface();
      const old = world;
      let nextWorld: WorldRenderer3D | undefined;
      try {
        nextWorld = createWorldRenderer(next, true);
        const rect = canvas.getBoundingClientRect();
        nextWorld.resize(rect.width, rect.height);
        if (nextWorld.contextLost()) throw new Error('WebGL still unavailable');
      } catch (err) {
        nextWorld?.dispose();
        throw err;
      }
      surface.removeEventListener('webglcontextrestored', onRestore);
      host.replaceChildren(next);
      surface = next;
      world = nextWorld;
      surface.addEventListener('webglcontextrestored', onRestore);
      Object.assign(perf, {
        staticCache: world.staticCacheMetrics,
        wheat: world.wheatMetrics,
        dirtyUpload: world.uploadMetrics,
        treeCache: world.treeCacheMetrics,
      });
      try { old.dispose(); } catch (err) { console.warn('Old renderer cleanup', err); }
    }
    surface.addEventListener('webglcontextrestored', onRestore);
    document.addEventListener('visibilitychange', onVis);
    const onBlur = () => {
      game.sfx.stopFieldAudio();
      if (screenRef.current === 'playing') propsRef.current.onPause();
    };
    window.addEventListener('blur', onBlur);
    const noGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', noGesture);

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current=null;
      clearTimeout(retryTimer);
      surface.removeEventListener('webglcontextrestored', onRestore);
      canvasResize.disconnect();
      densityQuery?.removeEventListener('change', watchDensity);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('gesturestart', noGesture);
      hudRef.current = null;
      input.destroy();
      game.sfx.stopFieldAudio();
      world.dispose();
    };
  }, []);

  useImperativeHandle(ref, () => ({
    startRaid: (kit: string, training: boolean, mapId: RaidMapId, characterId: CharacterId, gear: RaidGear, upgrades: CharacterUpgrades, talents?: readonly string[], unlocked?: readonly CharacterId[], deployment?: XpDeployment, setup?: Parameters<Game['startRaid']>[9]) => {
      inputRef.current?.reset();
      const game = gameRef.current;
      if (!game) throw new Error('Raid engine is unavailable');
      game.sfx.stopFieldAudio();
      game.startRaid(kit, training, mapId, characterId, gear, upgrades, talents, unlocked, deployment, setup);
      combatHold.current = 0;
      // Use the same deployment snapshot as Game.startRaid. Practice ignores mastery.
      if (hudRef.current) hudRef.current.aimMasteries = training || mapId === 'vehicleRange' ? {} : setup?.masteries ?? {};
      needsDeployFrame.current = true;
      wakeRef.current?.();
    },
    startRange: (characterId, weapon) => {
      inputRef.current?.reset();
      if (hudRef.current) hudRef.current.aimMasteries = {};
      gameRef.current?.sfx.stopFieldAudio();
      gameRef.current?.startRange(characterId, weapon);
      combatHold.current = 0;
    },
    addRangeEnemies: () => gameRef.current?.addRangeEnemies(),
    toMenu: () => {
      gameRef.current?.sfx.stopFieldAudio();
      gameRef.current?.startDemo();
      combatHold.current = 0;
    },
    stats: () => {
      const g = gameRef.current;
      if (!g) return { time: RAID_TIME, value: 0, kills: 0, items: 0 };
      const v = g.activeVehicle;
      let controls: PauseStats['controls'];
      if (!v) controls = 'foot';
      else if (VEHICLES[v.kind].movement === 'ground') controls = 'ground';
      else if (VEHICLES[v.kind].movement === 'air') {
        // Match the exit gate: switching off flight starts a descent.
        controls = v.flying ? 'airborne' : v.altitude > 1 ? 'descending' : 'landed';
      }
      return { time: g.timeLimit - g.t, value: g.lootValue, kills: g.stats.kills, items: g.player.backpack.length, zone: g.mapId, weapon: 'w_' + g.player.weapons[g.player.cur]?.def.id,
        cabin: g.isPostPlane(v) ? 'postal' : v && isCivilianVehicle(v.kind)
          ? (g.drivingSidearm ? 'pistol' : 'no-pistol') : undefined,
        touch: g.input.touchMode,
        controls };
    },
  }), []);

  return (
    <>
      <div ref={worldRef} aria-hidden="true" style={{ display: 'contents' }} />
      <canvas ref={canvasRef} className="fixed inset-0 block h-full w-full touch-none select-none" />
      {worldError && (
        <div role="alert" className="fixed inset-0 z-[100] grid place-items-center bg-[#0d0f12] p-6 text-center text-white">
          当前浏览器无法初始化 3D 画面。请启用硬件加速或换用支持 WebGL 2 的浏览器。
        </div>
      )}
    </>
  );
});

export default GameView;
