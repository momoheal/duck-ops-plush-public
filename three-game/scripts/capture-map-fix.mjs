/**
 * Usage: node scripts/capture-map-fix.mjs <final|measure|cover-before|cover-after|interior-before|interior-after> [Vite URL]
 * Pass room names after the Vite URL to limit an interior capture.
 * Uses an isolated Chrome profile and the real 3D renderer. Simulation is frozen.
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile, mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const stage = process.argv[2] || 'final';
const source = new URL(process.argv[3] || 'http://localhost:5174/');
const interior = stage === 'interior-before' || stage === 'interior-after';
const selectedRooms = new Set(process.argv.slice(4));
const out = resolve(root, 'docs/art-ui-pass/map-fix', interior ? 'interior' : '');
const nameSuffix = process.env.DUCK_MAP_CAPTURE_SUFFIX || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const profile = await mkdtemp(resolve(tmpdir(), 'duck-map-fix-'));
const chrome = spawn(process.env.DUCK_ART_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--window-size=1280,720', '--hide-scrollbars', '--no-first-run', '--disable-extensions',
  '--mute-audio', '--enable-unsafe-swiftshader', '--force-device-scale-factor=1', '--no-default-browser-check', '--disable-component-update', 'about:blank',
], { stdio: 'ignore', windowsHide: true });

const errors = [], warnings = [];
let ws;
try {
  await mkdir(out, { recursive: true });
  let port;
  for (let i = 0; i < 300 && !port; i++) {
    try { port = Number((await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch {}
    if (!port) await sleep(150);
  }
  if (!port) throw new Error('Chrome DevToolsActivePort missing');
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    try { target = (await (await fetch(`http://localhost:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
    if (!target) await sleep(150);
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const m = JSON.parse(event.data);
    if (m.id) { const p = pending.get(m.id); pending.delete(m.id); if (p) m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description ?? m.params.exceptionDetails?.text);
    else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) {
      const text = m.params.args.map(a => a.value ?? a.description).join(' ');
      (m.params.type === 'error' ? errors : warnings).push(text);
    }
  };
  const send = (method, params = {}) => new Promise((ok, bad) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); bad(new Error('CDP timeout ' + method)); }, 30000);
    pending.set(n, { resolve: v => { clearTimeout(timer); ok(v); }, reject: e => { clearTimeout(timer); bad(e); } });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const evaluate = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };

  const views = {
    island: [2465, 700, .82],
    harbor: [929, 970, .72],
    foundry: [850, 390, .76],
    hatchery: [1835, 775, .78],
    outpost: [1650, 1150, .78],
    airbase: [1740, 861, .78],
    mausoleum: [1700, 1190, .64],
    desert: [1450, 1000, .78],
    playland: [1200, 900, .78],
    vehicleRange: [1950, 1040, .78],
    training: [1040, 380, .78],
  };
  const maps = stage === 'measure' || stage === 'all' ? Object.keys(views) : stage.startsWith('cover-') ? ['airbase'] :
    ['island', 'harbor', 'mausoleum', 'airbase'];
  const rooms = [
    { id: 'island', name: 'warehouse', view: [2500, 1060, 2.25], player: [2500, 1060] },
    { id: 'island', name: 'loot-crates', view: [1425, 294, 2.4], player: [1440, 292] },
    { id: 'island', name: 'city-hall', view: [1415, 1010, 2.2], player: [1415, 1015] },
    { id: 'island', name: 'vending-store', view: [2628, 316, 2.9], player: [2645, 332] },
    { id: 'foundry', name: 'control-room', view: [1355, 735, 2.15], player: [1380, 760] },
    { id: 'foundry', name: 'foundry-sorting', view: [782, 803, .92], player: [790, 800] },
    { id: 'foundry', name: 'foundry-casting', view: [1425, 850, 1.25], player: [1380, 760] },
    { id: 'foundry', name: 'foundry-power', view: [2798, 416, 2], player: [2800, 432] },
    { id: 'hatchery', name: 'furniture', view: [900, 712, 2], player: [961, 580] },
    { id: 'harbor', name: 'canteen', view: [1545, 575, 2.25], player: [1500, 444] },
    { id: 'desert', name: 'desert-west-pyramid', view: [990, 200, 1.55], player: [860, 187] },
    { id: 'desert', name: 'desert-east-pyramid', view: [1400, 200, 1.55], player: [1540, 187] },
    { id: 'mausoleum', name: 'mausoleum-frost-interior', view: [540, 2380, .96], player: [540, 2390] },
  ];
  // 窗户只开在南墙，这里按“屋顶完整”的实机视角取景；贩卖机则进屋取景（屋顶自动剖切）。
  const closeups = {
    barricade: [
      { id: 'airbase', name: 'barricade-air1', view: [1120, 748, 3.2] },
      { id: 'airbase', name: 'barricade-air2', view: [1580, 748, 3.2] },
      { id: 'outpost', name: 'barricade-outpost', view: [2110, 1362, 3.2] },
      { id: 'airbase', name: 'barricade-wide', view: [1330, 790, 1.3] },
    ],
    windows: [
      { id: 'island', name: 'win-store', view: [2630, 330, 2.6] },
      { id: 'island', name: 'win-barn', view: [1430, 300, 1.9] },
      { id: 'harbor', name: 'win-warehouse', view: [1215, 305, 2.6] },
      { id: 'foundry', name: 'win-control', view: [2130, 1145, 2.7] },
      { id: 'outpost', name: 'win-hangar', view: [880, 740, 1.9] },
      { id: 'airbase', name: 'win-hangar', view: [2160, 430, 1.9] },
    ],
    containers: [
      { id: 'harbor', name: 'duck-harbor-west', view: [540, 740, 3.1] },
      { id: 'harbor', name: 'duck-harbor-quay', view: [700, 240, 3.3] },
      { id: 'island', name: 'duck-island-yard', view: [640, 250, 3.1] },
      { id: 'outpost', name: 'duck-outpost-yard', view: [550, 760, 3.1] },
    ],
    // 盐雾货港：泊位毛绒锚 + 三道灯串的实机目检机位。
    'harbor-overview': [{ id: 'harbor', name: 'harbor', view: [929, 970, .72] }],
    'harbor-dress': [
      { id: 'harbor', name: 'harbor-anchor', view: [700, 420, 2] },
      { id: 'harbor', name: 'harbor-lights-main', view: [1550, 850, 1.7] },
      { id: 'harbor', name: 'harbor-lights-west', view: [1056, 900, 2.6] },
    ],
    // 赤炉工厂：全景 + 炉前广场的坩埚/齿轮组特写。
    'foundry-overview': [{ id: 'foundry', name: 'foundry', view: [1540, 880, .42] }],
    'foundry-dress': [
      { id: 'foundry', name: 'foundry-plaza', view: [1850, 880, 1.6] },
      { id: 'foundry', name: 'foundry-south', view: [1520, 1290, 1.5] },
      { id: 'foundry', name: 'foundry-crucible', view: [1540, 1290, 2.4] },
      { id: 'foundry', name: 'foundry-gears', view: [1900, 760, 2.4] },
      { id: 'foundry', name: 'foundry-gears-east', view: [2230, 940, 2.4] },
    ],
    // 霜锋哨站：全景 + 两个首领擂台的地标特写。
    'outpost-overview': [{ id: 'outpost', name: 'outpost', view: [1600, 1100, .4] }],
    'airbase-overview': [{ id: 'airbase', name: 'airbase', view: [1350, 900, .47] }],
    'hatchery-overview': [{ id: 'hatchery', name: 'hatchery', view: [1500, 1050, .42] }],
    // 金砂绿洲：全景（2900x2000，zoom .44 正好装下）。
    'desert-overview': [{ id: 'desert', name: 'desert', view: [1450, 1000, .44] }],
    // 绒云乐园：全景（2400x1800，zoom .47 正好装下）。
    'playland-overview': [{ id: 'playland', name: 'playland', view: [1200, 900, .47] }],
    // 鸭王王宫：全景（3400x3200，zoom .32 正好装下）+ 旗庭南半 / 御花园。
    'mausoleum-overview': [
      { id: 'mausoleum', name: 'mausoleum-wide', view: [1700, 1600, .32] },
      { id: 'mausoleum', name: 'mausoleum-south', view: [1700, 2050, .7] },
      { id: 'mausoleum', name: 'mausoleum-garden', view: [1700, 330, .9] },
    ],
    // 鸭王王宫：金鸭喷泉 / 皇家马车两个新地标特写 + 中轴顺序带（凯旋门→夹道旗→喷泉→高旗→金阶）+ 南入口夹道旗。
    'mausoleum-dress': [
      { id: 'mausoleum', name: 'mausoleum-fountain', view: [1700, 1800, 1.8] },
      { id: 'mausoleum', name: 'mausoleum-carriage', view: [1130, 2060, 2.2] },
      { id: 'mausoleum', name: 'mausoleum-axis', view: [1700, 1800, .5] },
      { id: 'mausoleum', name: 'mausoleum-flags', view: [1700, 2300, 1.2] },
    ],
    'mausoleum-round2-details': [
      { id: 'mausoleum', name: 'mausoleum-frost-roof', view: [540, 2260, .98] },
      { id: 'mausoleum', name: 'mausoleum-guard-roof', view: [2860, 2280, .98] },
      { id: 'mausoleum', name: 'mausoleum-flame-roof', view: [2875, 1490, .98] },
      { id: 'mausoleum', name: 'mausoleum-radar-roof', view: [525, 1260, .98] },
    ],
    'harbor-round2-details': [
      { id: 'harbor', name: 'harbor-parking', view: [850, 1380, 1.3] },
    ],
    // 绒云乐园：充气城堡 / 气球拱门两个新地标特写 + 南北拱门与城堡的主次轴 + 南侧熊与小火车。
    'playland-dress': [
      { id: 'playland', name: 'playland-castle', view: [1200, 830, 1.5] },
      { id: 'playland', name: 'playland-arch', view: [1200, 440, 1.8] },
      { id: 'playland', name: 'playland-axis', view: [1200, 805, .9] },
      { id: 'playland', name: 'playland-rides', view: [1200, 561, .9] },
      { id: 'playland', name: 'playland-south', view: [1450, 1500, 1.1] },
    ],
    'playland-round2-details': [
      { id: 'playland', name: 'playland-train', view: [1210, 1520, 1.68] },
      { id: 'playland', name: 'playland-train-turned', view: [1210, 1520, 1.68], animTime: 9 },
      { id: 'playland', name: 'playland-parking', view: [380, 1470, 1.24] },
      { id: 'playland', name: 'playland-sign', view: [397, 300, 3] },
    ],
    // 腐叶孵化场：巨蛋 / 蘑菇屋两个新地标特写 + 巢穴区层级带。
    'hatchery-dress': [
      { id: 'hatchery', name: 'hatchery-egg', view: [1740, 1005, 2.2] },
      { id: 'hatchery', name: 'hatchery-mushroom', view: [1760, 1815, 2.2] },
      { id: 'hatchery', name: 'hatchery-nest', view: [1640, 1120, .8] },
    ],
    'hatchery-round2-details': [
      { id: 'hatchery', name: 'hatchery-fields', view: [305, 1285, 1.18] },
      { id: 'hatchery', name: 'hatchery-fuel', view: [2700, 1295, 1.75] },
    ],
    // 金砂绿洲：骆驼 / 陶罐堆两个新地标特写 + 南缘补给线层级带。
    'desert-dress': [
      { id: 'desert', name: 'desert-camel', view: [2300, 1720, 2.0] },
      { id: 'desert', name: 'desert-pots', view: [2570, 610, 2.4] },
      { id: 'desert', name: 'desert-south', view: [2100, 1760, .8] },
    ],    // 冰火空军基地：塔台 / 火盆两个新地标特写 + 南部冰火分区带。
    'airbase-dress': [
      { id: 'airbase', name: 'airbase-tower', view: [1530, 525, 2.4] },
      { id: 'airbase', name: 'airbase-brazier', view: [520, 1515, 2.6] },
      { id: 'airbase', name: 'airbase-fireice', view: [1340, 1480, .55] },
    ],
    'airbase-round2-details': [
      { id: 'airbase', name: 'airbase-radar', view: [1260, 185, 1.2] },
      { id: 'airbase', name: 'airbase-radar-turned', view: [1260, 185, 1.2], animTime: 7 },
      { id: 'airbase', name: 'airbase-east-radar', view: [2330, 1375, 1.18] },
    ],
    'outpost-dress': [
      { id: 'outpost', name: 'outpost-west', view: [1280, 850, 1.5] },
      { id: 'outpost', name: 'outpost-east', view: [2200, 1180, 1.15] },
      { id: 'outpost', name: 'outpost-snowman', view: [1415, 730, 2.4] },
      { id: 'outpost', name: 'outpost-iceduck', view: [2033, 1160, 2.6] },
      { id: 'outpost', name: 'outpost-steps', view: [2540, 1050, 2.4] },
    ],
    'outpost-round2-details': [
      { id: 'outpost', name: 'outpost-watch', view: [2800, 345, 1.45] },
      { id: 'outpost', name: 'outpost-airstrip', view: [2878, 1200, .84] },
      { id: 'outpost', name: 'outpost-gunship-volley', view: [2660, 1050, 1.65], gunship: true },
    ],
    // 十图交付：十张地图各自的代表机位（文件名与逐图记录里引用的完全一致），一次拍完两套尺寸。
    // 注意：`all` / `measure` 用的是 `views` 里的标准机位，会覆盖 harbor / foundry / hatchery / outpost /
    // airbase / desert / playland 这七个同名文件；要恢复全景机位就跑这个 stage。
    ten: [
      { id: 'vehicleRange', name: 'range-overview', view: [1410, 1075, .62] },
      { id: 'island', name: 'island-overview', view: [1600, 1200, .5] },
      { id: 'harbor', name: 'harbor', view: [1460, 805, .42] },
      { id: 'foundry', name: 'foundry', view: [1540, 880, .41] },
      { id: 'hatchery', name: 'hatchery', view: [1500, 1050, .42] },
      { id: 'outpost', name: 'outpost', view: [1600, 1100, .4] },
      { id: 'airbase', name: 'airbase', view: [1350, 900, .47] },
      { id: 'desert', name: 'desert', view: [1450, 1000, .44] },
      { id: 'playland', name: 'playland', view: [1200, 830, .47] },
      { id: 'mausoleum', name: 'mausoleum-wide', view: [1700, 1600, .31] },
    ],
    // 已完成四张图的当前俯视图（改动后实机），一次拍完用于交付检查。
    overviews: [
      { id: 'vehicleRange', name: 'range-overview', view: [1410, 1075, .62] },
      { id: 'island', name: 'island-overview', view: [1600, 1200, .5] },
      { id: 'harbor', name: 'harbor', view: [929, 970, .72] },
      { id: 'foundry', name: 'foundry', view: [1540, 880, .42] },
    ],
    vending: [
      { id: 'island', name: 'vend-store', view: [2640, 330, 2.7], player: [2680, 360] },
      { id: 'harbor', name: 'vend-shelter', view: [400, 655, 2.9], player: [400, 690] },
      { id: 'foundry', name: 'vend-control', view: [2130, 1140, 2.8], player: [2100, 1140] },
      { id: 'hatchery', name: 'vend-clutch', view: [1580, 600, 2.7], player: [1590, 600] },
      { id: 'outpost', name: 'vend-freezer', view: [950, 650, 2.4], player: [980, 700] },
      { id: 'airbase', name: 'vend-wing', view: [2210, 400, 2.5], player: [2220, 400] },
    ],
    // 鸭鸭岛：全景 + 五个分区各一张，用来看毛绒风车/稻草鸭与布局重排后的实机效果。
    island: [
      { id: 'island', name: 'island-overview', view: [1600, 1200, .5] },
      { id: 'island', name: 'island-town', view: [1650, 1250, 1.25] },
      { id: 'island', name: 'island-cityhall', view: [1415, 990, 1.4] },
      { id: 'island', name: 'island-mall', view: [1875, 1060, 2] },
      { id: 'island', name: 'island-farm', view: [1700, 560, 1.2] },
      { id: 'island', name: 'island-windmill', view: [1640, 575, 2.4] },
      { id: 'island', name: 'island-scarecrow', view: [260, 150, 3] },
      { id: 'island', name: 'island-lake', view: [430, 400, 1.3] },
      { id: 'island', name: 'island-village', view: [720, 1210, 1.15] },
      { id: 'island', name: 'island-gas', view: [2700, 560, 1.2] },
      { id: 'island', name: 'island-warehouse', view: [2620, 1250, 1.05] },
      { id: 'island', name: 'island-yard', view: [1500, 2010, 1.15] },
    ],
    // 载具试验场：全景 + 五个分区各一张，用来看新地标与布局重排后的实机效果。
    range: [
      { id: 'vehicleRange', name: 'range-overview', view: [1410, 1075, .62] },
      { id: 'vehicleRange', name: 'range-targets', view: [2250, 1010, 1.45] },
      { id: 'vehicleRange', name: 'range-armor', view: [1210, 1610, 1.25] },
      { id: 'vehicleRange', name: 'range-pool', view: [420, 1170, 1.3] },
      { id: 'vehicleRange', name: 'range-artillery', view: [2150, 1500, 1.4] },
      { id: 'vehicleRange', name: 'range-flight', view: [1150, 620, 1.05] },
      { id: 'vehicleRange', name: 'range-tanks', view: [640, 1880, 1.25] },
    ],
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: new URL('/package.json', source).href });
  for (let i = 0; i < 100; i++) {
    if (await evaluate('location.pathname === "/package.json" && document.readyState === "complete"')) break;
    await sleep(100);
  }
  await evaluate(`(async () => {
    document.body.replaceChildren();
    document.body.style.cssText = 'margin:0;overflow:hidden;background:#2a3026';
    const [{Game}, {Sfx}, {Input}, {WorldRenderer3D}] = await Promise.all([
      import('/src/game/game.ts'), import('/src/game/audio.ts'), import('/src/game/input.ts'), import('/src/game/render3d.ts'),
    ]);
    let seed = 1203;
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    document.body.append(canvas);
    const game = new Game(new Sfx(), new Input(canvas));
    const world = new WorldRenderer3D(canvas);
    window.captureMap = async ({ id, view, width, height, measure, player, gunship, animTime = 0 }) => {
      seed = 1203;
      if (id === 'vehicleRange') game.startRange();
      else game.startRaid('assault', id === 'training', id);
      if (player) {
        // Match the normal roof cutaway while hiding the player in the survey shot.
        Object.assign(game.player, { x: player[0], y: player[1], dead: true });
        game.vehicles.length = 0;
        game.chick = undefined;
      } else {
        game.mode = 'demo';
      }
      game.enemies.length = 0;
      game.realT = animTime;
      if (gunship) {
        const vehicle = game.vehicles.find(candidate => candidate.kind === 'gunshipHelicopter');
        if (!vehicle) throw new Error('Outpost gunship is missing');
        game.enterVehicle(vehicle);
        Object.assign(vehicle, { flying: true, altitude: 118, aim: Math.PI });
        game.player.aim = Math.PI;
        const firing = game.input.firing;
        game.input.firing = () => true;
        try {
          for (let frame = 0; frame < 22; frame++) {
            game.updateVehicles(1 / 60);
            game.updateBullets(1 / 60);
          }
        } finally {
          game.input.firing = firing;
        }
        if (game.bullets.filter(bullet => bullet.shape === 'rocket').length !== 3 || vehicle.shotCd < 1) {
          throw new Error('Expected three visible rockets followed by a gunship firing pause');
        }
      }
      Object.assign(game.cam, { x: view[0], y: view[1], zoom: view[2], sx: 0, sy: 0, kx: 0, ky: 0 });
      world.resize(width, height);
      const gl = world.gl.getContext();
      for (let i = 0; i < 4; i++) { world.render(game); gl.finish(); }
      const times = [];
      if (measure) {
        for (let i = 0; i < 15; i++) {
          const start = performance.now();
          world.render(game);
          gl.finish();
          times.push(performance.now() - start);
        }
        times.sort((a, b) => a - b);
      }
      const { calls, triangles } = world.gl.info.render;
      return { calls, triangles, medianFrameMs: times[7], png: measure ? undefined : canvas.toDataURL('image/png').split(',')[1] };
    };
  })()`);
  for (const [width, height] of stage === 'final' || stage === 'all' || interior || closeups[stage] ? [[1280, 720], [844, 390]] : [[1280, 720]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    const scenes = closeups[stage] || (interior ? rooms.filter(room => !selectedRooms.size || selectedRooms.has(room.name)) : maps.map(id => ({
      id, name: stage.startsWith('cover-') ? stage : id,
      view: stage.startsWith('cover-') ? [1540, 933, 1.18] : views[id],
    })));
    for (const { id, name, view: camera, player, gunship, animTime } of scenes) {
      const view = [...camera];
      if (height === 390) view[2] *= .7;
      const { png, ...stats } = await evaluate(`captureMap(${JSON.stringify({ id, view, width, height, measure: stage === 'measure', player, gunship, animTime })})`);
      if (png) {
        const prefix = interior ? stage.slice('interior-'.length) + '-' : '';
        await writeFile(resolve(out, `${prefix}${width}x${height}-${name}${nameSuffix}.png`), Buffer.from(png, 'base64'));
      }
      console.log(JSON.stringify({ id, name, width, height, ...stats }));
    }
  }
  if (errors.length) {
    console.error(errors);
    process.exitCode = 1;
  }
} finally {
  ws?.close();
  chrome.kill();
}
