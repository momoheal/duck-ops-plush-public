import { stampNewCivicVehicle } from './new-civic-vehicles';
import { ApacheAttitude, drawApacheHelicopter } from './apache-helicopter';
import { createRicochetVfxPool, updateRicochetVfx, clearRicochetVfx, disposeRicochetVfx, type RicochetVfxPool } from './ricochet-vfx';
import { createOrdnanceVfxPool, syncOrdnanceFrame, updateOrdnanceVfx, clearOrdnanceVfx, disposeOrdnanceVfx, type OrdnanceVfxPool } from './ordnance-vfx';
import { DirtyRangePlanner } from './dirty-upload-ranges';
import { captureStaticRanges, replayStaticRanges, type StaticRanges } from './static-render-ranges';
import { drawSkerriesBeachProp, skerriesBeachBounds } from './skerries-beaches';
import { drawAviationIslandProp, aviationPropFootprint } from './aviation-island-art';
import { paintWheatVolume } from './meadow-fields';
import { WheatInstanceWriter } from './wheat-instance-writer';
import { stampMillFlow, stampMillBranch, stampLegacyWheatProp, millPhase, MILL_GATE_KIND } from './mill-branch';
import { drawReefProp, REEF_BEACON } from './reef-branch';
import { makeChristmasTrouserShell } from './bedroom-trousers-model';
import { ScenicRideClock } from './scenic-ride-clock';
import { SCREW_COLORS, SCREW_TRAY, screwPose } from './playland-workshop';
import { DISTRICT_FIXTURE, getRaidDistrict } from './raid-districts';
import { drawLandmark, FOUNDRY_HALLMARK_CUE } from './east-landmarks';
import { stampSpoolWicket } from './art-spool-wicket';
import { HARBOR_GARLAND_CUE, harborGarlandIndex, harborLampColor } from './harbor-garland';
import { stampAirbaseRelay } from './art-airbase-relay';
import { StampTransform } from './stamp-transform';
import { ART_PASS } from './art-pass';
import { stampR7Exterior } from './art-r7-exterior';
import { stampR8Loot } from './art-r8-loot';
import { stampR9Understory } from './art-r9-understory';
import { stampR13RoomFixtures } from './art-r13-rooms';
import { stampThemedRoom } from './themed-room-scenes';
import { stampCivicR11 } from './art-r11-civic';
import { stampExtractionR12 } from './art-r12-extraction';
import { stampPlaylandWishWell } from './art-r5-fair';
import { stampQuiltedBarricade } from './art-r5-sandbags';
import { drawCoastProp } from './art-r5-coast';
import { drawRuralProp } from './art-r5-rural';
import { drawR5IndustryProp, stampR5AirDishStand, stampR5AirDishRim } from './art-r5-industry';
import { drawFantasyProp } from './art-r5-fantasy';
import { stampHatcheryRoseGarden } from './hatchery-rose-garden';
import { townFountain } from './art-r4-town';
import { drawPlaylandRideArt } from './art-r4-playland';
import { carouselCanCoverX } from './playland-carousel';
import { drawSkerriesProp } from './art-r4-skerries';
import { stampOutpostRoof, stampOutpostProp } from './art-r4-outpost';
import { bossKeepsake } from './boss-keepsakes';
import { RoomLighting } from './room-lighting';
import { drawBedroom } from './bedroom-art';
import { bedroomBreath, makeBedroomChild, makeBedroomQuilt } from './bedroom-child-model';
import { drawCrownLocks, makeCrownLock } from './hero-crown-locks';
import { drawChristmasCorner } from './bedroom-christmas';
import { drawIronheadCoat, drawIronheadHelmet } from './ironhead-felt';
import { showBedroomStage } from './bedroom-stage';
import { stampBedroomTunnel } from './bedroom-tunnel';
import { bedroomCompanionVignette } from './bedroom-companion-vignettes';
import { COASTER_ART_BOUNDS } from './park-coaster';
import { drawParkCoasterArt } from './park-coaster-art';
import { chestnutReliefPose, HeroActorMotion, type HeroPose } from './hero-actor-motion';
import { stampFieldBossDetail } from './boss-detail-field';
import { nurseryCradle, stampRoyalBossDetail } from './boss-detail-royal';
import { ironShieldZ, stampSnowBossDetail } from './boss-detail-snow';
import { FrostCellReaction } from './frost-ice-cell-reaction';
import { ParrotStartle, stampStartledParrot } from './black-sail-parrot';
import { stampBossUpholstery } from './boss-upholstery';
import { bossKeepsakeSettle, BossChoreography, teddyParadePose, type BossPose } from './boss-choreography';
import { samplePlushBoss, type BossJoint } from './plush-boss-rig';
import { BossRigManager, hasArticulatedBoss } from './boss-rig/registry';
import { ensureBossModelsRegistered } from './boss-rig/all-models';
import { BossVfxSystem } from './boss-vfx';
import { poseGoose } from './goose-reach';
import { FlameMesh } from './plush-flame-mesh';
import { plushFieldFx } from './plush-field-fx';
import { plushCritter } from './plush-critter-models';
import { isCritter } from './plush-critters';
import { TOY_COATS, cargoPatch, coverCarPatch, drivePatch, fleetPatch, planePatch, enemyThreads } from './plush-livery';
import { foundryShell } from './plush-foundry-shell';
import { showQueenHouse, showEggEye } from './queen-promenade';
import { stampStatePalace } from './plush-state-palace';
import { townCivic, townClockTower, townFacade, townPostProp, townRoof, townRoofColour, townRoom } from './duck-town-art';
import { stampRailwayQuilt, stampPlaylandWelcome } from './campaign-art-r16-r18';
import { RAIL_CLOCK, stampRailClockDial } from './railway-station-clock';
import { showPlushRoomFixtures } from './plush-room-interiors';
import { meadowProp, meadowRoof } from './meadow-stitches';
import { showHaunt } from './playland-haunt';
import { stitchBedroomRoach } from './bedroom-enemies-art';
import { applyCookieCatTabby, extractCookieCatSockets, stitchCookieCat } from './cookie-cat-rig';
import { stampBossFaceTrim } from './boss-face-trim';
import { foundryValveTravel } from './foundry-valve-visual';
import { pharaohEclipseSquint } from './pharaoh-eclipse-face';
import { CAT_BAIT_R, CAT_GIFT_R, CAT_LEAP_R, COOKIE_R, catStep, catVisible, type CatFight } from './cookie-cat-fight';
import { parkStorePalette, parkBadge, parkAwning, parkPlanter, parkGarden } from './plush-park-stores';
import { stampBlackSail } from './plush-black-sail';
import { BLACK_SAIL_DEBRIS, blackSailMotion, type BlackSailSection } from './plush-black-sail-sink';
import { handheld } from './frameBudget';
import { SightFog3D } from './fog3d';
import { RESCUE_KITS } from './rescue';
import { EXTRACT_TIME, getCharacter } from './data';
import * as THREE from 'three';
import { stitchLoot } from './stitched-loot';
import { winterLivery, winterRoof } from './winter-assets';
import { StaticTreeRangeCache } from './static-tree-ranges';
import { stampTrialRoof, stampTrialWay } from './palace-trail';
import { stampCastThreads, stampHitThreads, stampReleaseFiber, stampSkillStitch, stampWarningSeam } from './boss-primary-fx';
import type { BossBurst, FireZone, Game } from './game';
import { sampleHeroCelebration, sampleHeroExtractCountdown } from './hero-celebration';
import { EXTRACT_CELEBRATION_TIME, FEATHER_COLORS, P_CASING, P_DUST, P_FIRE, P_MUZZLE, P_RING, P_SMOKE, P_SPARK, TAU } from './game';
import type { Decor, Floor, RaidMapId, SceneryProp, Solid } from './map';
import { belongsToPyramidChamber, pyramidChamberAt, propBox, FIELD_INSET, exteriorDoors, fieldRows } from './map';
import { BARRIER_FINISH, LOOT_BOX_FINISH, paintParkSign, parkRailPose, ROWBOAT_FINISH, ROWBOAT_LENGTH, ROWBOAT_OUTLINE, ROWBOAT_WIDTH, sandDuneSeamY, STORAGE_RACK_FINISH, STORAGE_RACK_STOCK, TOY_TRAIN_COLORS, toyTrainCarX, VENDING_FINISH, VENDING_STOCK_COLORS } from './scenery';
import { americanTruck } from './truck-scenery';
import { PROJECTILES, PROJECTILE_CORE, PROJECTILE_EDGE, PROJECTILE_INNER, projectileFrame, type ProjectileShape, type ProjectileVisual } from './projectiles';
import type { Enemy } from './game';
import { createTerrain, disposeTerrain } from './terrain3d';
import { BOSS_SIGNATURE_COLORS, BURN_COLOR, GULL_BEAK, GULL_FEATHERS, OPERATOR_EQUIPMENT_COLORS, RAD_COLOR, QUAKE_STEPS, RAPTOR_ART, SKILL_BASE, type CharacterId } from './data';
import { gunGeometry, gunMaterial, placeGunInstance } from './gun-instances';
import { CEL_OUTLINE_COLOR, CEL_OUTLINE_PIXELS, createCelGradient } from './cel-shading';
import {
  PLUSH_ART, PLUSH_BIOME, createContactShadowTexture, createPileTexture, makeFeltMaterial,
  makeFurBrush, makeFurCards, makeFurMaterial, plushShapes,
} from './style-plush';
import { modsKey, type TuneType } from './warehouse';
import { isMainBattleTank, VEHICLES, type MainBattleTankKind, type Vehicle, type VehicleFragment, type VehicleKind } from './vehicles';

const elevation=39*Math.PI/180;
const tilt=Math.sin(elevation), heightScale=Math.cos(elevation);
function gableGeometry() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -.5,-.5,.5, .5,-.5,.5, 0,.5,.5,
    -.5,-.5,-.5, 0,.5,-.5, .5,-.5,-.5,
  ],3));
  geometry.computeVertexNormals();
  return geometry;
}
function roofSlopeGeometry(side: -1 | 1) {
  const geometry = new THREE.BufferGeometry();
  const positions = side < 0 ? [
    -.5,-.5,.5, 0,.5,.5, 0,.5,-.5,
    -.5,-.5,.5, 0,.5,-.5, -.5,-.5,-.5,
  ] : [
    0,.5,.5, .5,-.5,.5, .5,-.5,-.5,
    0,.5,.5, .5,-.5,-.5, 0,.5,-.5,
  ];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geometry.computeVertexNormals();
  return geometry;
}
function chestLidGeometry() {
  const section = new THREE.Shape();
  section.moveTo(-.5, -.5);
  for (let i = 1; i <= 8; i++) {
    const angle = Math.PI * (1 - i / 8);
    section.lineTo(.5 * Math.cos(angle), Math.sin(angle) - .5);
  }
  section.closePath();
  return new THREE.ExtrudeGeometry(section, { depth: 1, bevelEnabled: false })
    .translate(0, 0, -.5).rotateY(Math.PI / 2);
}
function hangarRoofGeometry() {
  const positions: number[] = [];
  const segments = 8;
  for (let i = 0; i < segments; i++) {
    const a = i / segments, b = (i + 1) / segments;
    const ax = a - .5, bx = b - .5;
    const ay = Math.sin(a * Math.PI) - .5, by = Math.sin(b * Math.PI) - .5;
    positions.push(ax,ay,.5, bx,by,.5, bx,by,-.5, ax,ay,.5, bx,by,-.5, ax,ay,-.5);
    positions.push(ax,-.5,.5, bx,-.5,.5, bx,by,.5, ax,-.5,.5, bx,by,.5, ax,ay,.5);
    positions.push(bx,-.5,-.5, ax,-.5,-.5, ax,ay,-.5, bx,-.5,-.5, ax,ay,-.5, bx,by,-.5);
  }
  const roof = new THREE.BufferGeometry();
  roof.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roof.computeVertexNormals();
  return roof;
}

// Coordinates follow the 2D sprites: negative length is the nose.
function aircraftPanel(points: [number, number][], thickness: number, vertical = false) {
  const outline = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  outline.closePath();
  const panel = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
  panel.translate(0, 0, -thickness / 2);
  return vertical ? panel.rotateY(-Math.PI / 2) : panel.rotateX(Math.PI / 2);
}

function aircraftHull(stations: [number, number][]) {
  return new THREE.LatheGeometry(stations.map(([length, radius]) => new THREE.Vector2(radius, length)), 16)
    .rotateX(Math.PI / 2);
}

function brokenWing(transport: boolean, side: number) {
  const outline: [number, number][] = transport
    ? [[17,-23],[39,-23],[82,-17],[86,-14],[84,0],[39,10],[15,11],[22,5],[16,-2],[24,-10]]
    : [[15,-8],[18,-8],[58,22],[57,31],[20,23],[13,24],[22,16],[15,10],[20,3]];
  return aircraftPanel(outline.map(([x, y]) => [(x - (transport ? 52 : 35)) * side, y]), transport ? 5 : 3);
}
type BoatVertex = [number, number, number];
// A shared perimeter keeps the rim of the hull flush with the open cockpit.
const BOAT_OUTLINE: [number, number][] = [
  [0, -.5], [.26, -.37], [.44, -.18], [.5, 0], [.43, .18], [.26, .37],
  [0, .5], [-.26, .37], [-.43, .18], [-.5, 0], [-.44, -.18], [-.26, -.37],
];
const boatOpening = (outline: [number, number][]) => outline.map(([x, z]): BoatVertex => [x * .84, .39, z * .9]);

function boatHullGeometry(outline = BOAT_OUTLINE) {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const triangle = (a: BoatVertex, b: BoatVertex, c: BoatVertex) => {
    positions.push(...a, ...b, ...c, ...c, ...b, ...a);
  };
  const quad = (a: BoatVertex, b: BoatVertex, c: BoatVertex, d: BoatVertex) => {
    triangle(a, b, c); triangle(a, c, d);
  };
  // Double-ended perimeter: pointed bow and stern, broad amidships.
  const rim = outline.map(([x, z]): BoatVertex => [x, .39, z]);
  const innerRim = boatOpening(outline);
  const keel = outline.map(([x, z]): BoatVertex => [x * .16, -.5, z * .92]);
  for (let i = 0; i < rim.length; i++) {
    const next = (i + 1) % rim.length;
    quad(rim[i], keel[i], keel[next], rim[next]);
    quad(rim[i], rim[next], innerRim[next], innerRim[i]);
  }
  const keelCenter: BoatVertex = [0, -.5, 0];
  for (let i = 0; i < keel.length; i++) triangle(keelCenter, keel[i], keel[(i + 1) % keel.length]);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function boatInteriorGeometry(outline = BOAT_OUTLINE) {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const triangle = (a: BoatVertex, b: BoatVertex, c: BoatVertex) => {
    positions.push(...a, ...b, ...c, ...c, ...b, ...a);
  };
  const quad = (a: BoatVertex, b: BoatVertex, c: BoatVertex, d: BoatVertex) => {
    triangle(a, b, c); triangle(a, c, d);
  };
  const opening = boatOpening(outline);
  const floor = outline.map(([x, z]): BoatVertex => [x * .43, -.16, z * .55]);
  for (let i = 0; i < opening.length; i++) {
    const next = (i + 1) % opening.length;
    quad(opening[i], floor[i], floor[next], opening[next]);
  }
  const floorCenter: BoatVertex = [0, -.16, 0];
  for (let i = 0; i < floor.length; i++) triangle(floorCenter, floor[i], floor[(i + 1) % floor.length]);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function flameGeometry() {
  const points = [[.22, -.5], [.48, -.32], [.33, -.02], [.19, .22], [.075, .39], [0, .5]];
  const mesh = new THREE.LatheGeometry(points.map(([radius, height]) => new THREE.Vector2(radius, height)), 7);
  const vertices = mesh.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const height = vertices.getY(i) + .5;
    vertices.setX(i, vertices.getX(i) + .32 * height * height);
  }
  mesh.computeVertexNormals();
  return mesh;
}

function groundPatchGeometry() {
  const mesh = new THREE.CircleGeometry(.5, 32).rotateX(-Math.PI / 2);
  const vertices = mesh.getAttribute('position');
  for (let i = 1; i < vertices.count; i++) {
    const a = Math.atan2(vertices.getZ(i), vertices.getX(i));
    const radius = .92 + Math.sin(a * 5) * .055 + Math.cos(a * 9) * .025;
    vertices.setXYZ(i, vertices.getX(i) * radius, 0, vertices.getZ(i) * radius);
  }
  return mesh;
}

function mushroomCap(profile: [number, number][]) {
  return new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 10);
}

function tankArmorGeometry() {
  const mesh = new THREE.BoxGeometry(1, 1, 1);
  const vertices = mesh.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getY(i) < 0) continue;
    vertices.setX(i, vertices.getX(i) * .74 + .085);
    vertices.setZ(i, vertices.getZ(i) * .76);
  }
  mesh.computeVertexNormals();
  return mesh;
}

function tankTrackGeometry() {
  const section = new THREE.Shape();
  section.moveTo(-.5, -.13);
  section.lineTo(-.40, -.5);
  section.lineTo(.41, -.5);
  section.lineTo(.5, -.16);
  section.lineTo(.5, .24);
  section.lineTo(.40, .5);
  section.lineTo(-.38, .5);
  section.lineTo(-.5, .22);
  section.closePath();
  return new THREE.ExtrudeGeometry(section, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
}

function amphibiousHullGeometry(bowWidth: number, bowSlope: number) {
  const mesh = new THREE.BoxGeometry(1, 1, 1);
  const vertices = mesh.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const bow = vertices.getX(i) < 0, top = vertices.getY(i) > 0;
    vertices.setX(i, bow ? (top ? -.5 : -.5 + bowSlope) : (top ? .5 : .43));
    vertices.setZ(i, vertices.getZ(i) * (bow ? bowWidth : 1) * (top ? 1 : .78));
  }
  mesh.computeVertexNormals();
  return mesh;
}

const ARCH_STONES = 11;
function archStoneGeometry() {
  const halfAngle = Math.PI / ARCH_STONES / 2 - .007;
  const section = new THREE.Shape();
  section.moveTo(-Math.sin(halfAngle), Math.cos(halfAngle));
  section.lineTo(0, 1);
  section.lineTo(Math.sin(halfAngle), Math.cos(halfAngle));
  const inner = .72;
  section.lineTo(inner * Math.sin(halfAngle), inner * Math.cos(halfAngle));
  section.lineTo(0, inner);
  section.lineTo(-inner * Math.sin(halfAngle), inner * Math.cos(halfAngle));
  section.closePath();
  return new THREE.ExtrudeGeometry(section, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
}

function archSpandrelGeometry() {
  const sides = [-1, 1].map(side => {
    const section = new THREE.Shape();
    section.moveTo(side * 1.34, 0);
    for (let i = 0; i <= ARCH_STONES; i++) {
      const angle = i * Math.PI / (2 * ARCH_STONES);
      section.lineTo(side * .97 * Math.cos(angle), .97 * Math.sin(angle));
    }
    section.lineTo(0, 1.01);
    section.lineTo(side * 1.34, 1.01);
    section.closePath();
    return section;
  });
  return new THREE.ExtrudeGeometry(sides, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
}

function flutedColumnGeometry() {
  const column = new THREE.LatheGeometry([new THREE.Vector2(.50, -.5), new THREE.Vector2(.41, .5)], 48);
  const vertices = column.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i);
    const flute = .96 + Math.cos(Math.atan2(z, x) * 12) * .04;
    vertices.setXYZ(i, x * flute, vertices.getY(i), z * flute);
  }
  column.computeVertexNormals();
  return column;
}

function projectileGeometry(): Record<ProjectileShape, THREE.BufferGeometry> {
  const shapes = {} as Record<ProjectileShape, THREE.BufferGeometry>;
  for (const shape of Object.keys(PROJECTILES) as ProjectileShape[]) {
    shapes[shape] = shape === 'sphere' || shape === 'oval'
      ? new THREE.SphereGeometry(.5, 14, 10)
      : aircraftPanel(PROJECTILES[shape].outline, 1);
  }
  return shapes;
}

const baseGeometry = () => ({
  ...projectileGeometry(),
  ...plushShapes(),
  block: new THREE.BoxGeometry(1,1,1),
  bud: new THREE.SphereGeometry(.5,7,5),
  round: new THREE.SphereGeometry(.5,12,8),
  /** M1：主角头身用的细分球，描边和明暗过渡更圆润。 */
  smooth: new THREE.SphereGeometry(.5,20,14),
  drum: new THREE.CylinderGeometry(.5,.5,1,12),
  // Closed revolved bell wall: concave inner throat, rounded lip and flared skirt.
  stationBell: new THREE.LatheGeometry([
    [0,.31],[.125,.31],[.188,.265],[.233,.18],[.265,.04],[.302,-.13],
    [.355,-.267],[.423,-.401],[.443,-.464],[.457,-.493],[.477,-.5],
    [.494,-.479],[.5,-.441],[.49,-.405],[.464,-.372],[.424,-.313],
    [.377,-.211],[.345,-.096],[.321,.042],[.299,.184],[.264,.302],
    [.216,.394],[.15,.459],[.082,.49],[0,.5],
  ].map(([r,y]) => new THREE.Vector2(r,y)), 32),
  horizontalDrum: new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI / 2),
  crown: new THREE.IcosahedronGeometry(.5,0),
  pine: new THREE.ConeGeometry(.5, 1, 7),
  archStone: archStoneGeometry(),
  archSpandrel: archSpandrelGeometry(),
  flutedColumn: flutedColumnGeometry(),
  fountainBowl: new THREE.LatheGeometry([[0, -.5], [.23, -.5], [.33, -.34], [.46, .02], [.5, .32],
    [.50, .5], [.45, .5], [.445, .32], [.40, .10], [.18, -.24], [0, -.24]]
    .map(([r,y]) => new THREE.Vector2(r,y)), 24),
  mushroomDome: mushroomCap([[0, -.5], [.39, -.5], [.5, -.28], [.43, .12], [.27, .41], [0, .5]]),
  mushroomBell: mushroomCap([[0, -.5], [.5, -.5], [.43, -.33], [.31, .19], [.17, .43], [0, .5]]),
  mushroomShelf: mushroomCap([[0, -.48], [.38, -.47], [.5, -.23], [.47, .08], [.32, .22], [.16, .5], [0, .39]]),
  tankArmor: tankArmorGeometry(),
  tankTrack: tankTrackGeometry(),
  tankWheel: new THREE.CylinderGeometry(.5, .5, 1, 10).rotateX(Math.PI / 2),
  truckTire: new THREE.CylinderGeometry(.5, .5, 1, 12).rotateZ(Math.PI / 2),
  tankBarrel: new THREE.CylinderGeometry(.5, .5, 1, 8).rotateZ(Math.PI / 2),
  aavHull: amphibiousHullGeometry(.93, .15),
  btrHull: amphibiousHullGeometry(.64, .23),
  ring: new THREE.TorusGeometry(.5,.012,5,56).rotateX(-Math.PI/2),
  originHoop: new THREE.TorusGeometry(.445,.057,8,48),
  originDisc: new THREE.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2),
  flame: flameGeometry(),
  groundPatch: groundPatchGeometry(),
  chestLid: chestLidGeometry(),
  hangarRoof: hangarRoofGeometry(),
  gable: gableGeometry(),
  roofLeft: roofSlopeGeometry(-1),
  roofRight: roofSlopeGeometry(1),
  boatHull: boatHullGeometry(),
  boatInterior: boatInteriorGeometry(),
  rowboatHull: boatHullGeometry(ROWBOAT_OUTLINE),
  rowboatInterior: boatInteriorGeometry(ROWBOAT_OUTLINE),
  rowboatPiping: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    ROWBOAT_OUTLINE.map(([x,z]) => new THREE.Vector3(x*.91,.414,z*.95)),true),56,.026,6,true),
  fighterHull: aircraftHull([[-60,0],[-53,3],[-36,8],[-15,10],[3,11],[37,8],[53,5],[53,0]]),
  fighterGlove: aircraftPanel([[0,-22],[14,-19],[28,-3],[24,28],[16,43],[-16,43],[-24,28],[-28,-3],[-14,-19]], 3.8),
  fighterWing: aircraftPanel([[0,-10],[18,-8],[58,22],[57,31],[20,23],[0,26],[-20,23],[-57,31],[-58,22],[-18,-8]], 3),
  fighterWingLeft: brokenWing(false, -1),
  fighterWingRight: brokenWing(false, 1),
  fighterWingRoot: aircraftPanel([[0,-10],[15,-8],[20,3],[15,10],[22,16],[13,24],[0,26],[-13,24],[-22,16],[-15,10],[-20,3],[-15,-8]], 3),
  fighterTail: aircraftPanel([[0,34],[10,33],[31,50],[29,54],[9,49],[0,47],[-9,49],[-29,54],[-31,50],[-10,33]], 2.6),
  fighterFin: aircraftPanel([[32,0],[53,0],[48,17],[39,17]], 2.9, true),
  cargoHull: aircraftHull([[-81,0],[-77,8],[-65,14],[-48,17],[34,17],[55,14],[73,8],[81,3],[81,0]]),
  cargoWing: aircraftPanel([[0,-24],[39,-23],[82,-17],[86,-14],[84,0],[39,10],[0,12],[-39,10],[-84,0],[-86,-14],[-82,-17],[-39,-23]], 5),
  cargoWingLeft: brokenWing(true, -1),
  cargoWingRight: brokenWing(true, 1),
  cargoWingRoot: aircraftPanel([[0,-24],[17,-23],[24,-10],[16,-2],[22,5],[15,11],[0,12],[-15,11],[-22,5],[-16,-2],[-24,-10],[-17,-23]], 5),
  cargoTail: aircraftPanel([[0,53],[15,54],[39,66],[38,73],[0,68],[-38,73],[-39,66],[-15,54]], 3.4),
  cargoFin: aircraftPanel([[45,0],[77,0],[69,28],[59,28]], 4, true),
  /** Upright glow volume for fixtures and existing telegraphs. */
  disc: new THREE.CylinderGeometry(.5,.5,1,20).rotateX(-Math.PI/2),
  dish: new THREE.LatheGeometry([
    [0, -.04], [.16, -.01], [.34, .14], [.5, .38], [.5, .43], [.34, .19], [.16, .04], [0, .01],
  ].map(([radius, height]) => new THREE.Vector2(radius, height)), 32),
});
/** 绒毛卡片几何：只给树冠和角色身体做，轮廓才真正“炸毛”。 */
function geometry() {
  const shapes = baseGeometry();
  return {
    ...shapes,
    squarePyramid: new THREE.ConeGeometry(Math.SQRT1_2,1,4).rotateY(Math.PI/4),
    crownLock: makeCrownLock(),
    bedroomChild: makeBedroomChild(),
    bedroomQuilt: makeBedroomQuilt(),
    bedroomChristmasTrousers: makeChristmasTrouserShell(),
    cookieCatBody: shapes.plushRound.clone(),
    cookieCatHead: shapes.plushRound.clone(),
    canopyFur: makeFurCards(shapes.plushCanopy, 820),
    cheekFur: makeFurCards(shapes.plushRound, 640, true),
    heroFur: makeFurCards(shapes.plushRound, 640),
    duckFur: makeFurCards(shapes.plushRound, 260),
  };
}
type Shape = keyof ReturnType<typeof geometry>;

/**
 * 基础形体 → 毛绒形体的全局映射。所有方块走大圆角盒，球/柱走更圆润的细分，
 * 树冠走“上窄下宽”的梨形球，松树走圆钝锥体。
 */
const PLUSH_SHAPE_MAP: Partial<Record<string, Shape>> = {
  block: 'plushBlock',
  drum: 'plushDrum',
  horizontalDrum: 'plushHorizontalDrum',
  round: 'plushRound',
  smooth: 'plushRound',
  crown: 'plushCanopy',
  pine: 'plushCone',
};

/** 角色模型的显示倍率（只影响画面，不影响碰撞与命中）。 */
const ACTOR_VISUAL_SCALE = 1.3;
const ACTOR_VISUAL_SCALE_BOSS = 1.2;
/** L3：角色外轮廓粗细（像素）。场景物件仍是 CEL_OUTLINE_PIXELS。 */
const ACTOR_OUTLINE_PIXELS = 2.0;

/** M3：技能残留贴花（GPT-01b 生成的 128² 透明 PNG，打包时内联）。 */
type DecalKind = 'crack' | 'crater' | 'nest' | 'anchor';
const DECAL_URLS: Record<DecalKind, string> = {
  crack: new URL('../assets/decals/decal-crack.png', import.meta.url).href,
  crater: new URL('../assets/decals/decal-crater.png', import.meta.url).href,
  nest: new URL('../assets/decals/decal-nest.png', import.meta.url).href,
  anchor: new URL('../assets/decals/decal-anchor.png', import.meta.url).href,
};
interface GroundDecal { kind: DecalKind; x: number; y: number; size: number; rot: number; t: number; life: number; tint: string; alpha: number }
interface ImpactFx { x: number; y: number; r: number; t: number; color: string }
/** M3：每个 BOSS 的预警配色。warn 主色，accent 高光，dark 地面暗部，tint 贴花染色。 */
const BOSS_THEME: Record<string, { warn: string; accent: string; dark: string; tint: string }> = {
  harvest:{warn:'#d6ed57',accent:'#ffde75',dark:'#763619',tint:'#f4c953'},
  goose:        { warn: '#ff9c61', accent: '#ffd36a', dark: '#6b4524', tint: '#ffffff' },
  blackSail: {warn:'#62e8ff',accent:'#ffc767',dark:'#192a43',tint:'#fff4ce'},
  harborBoss:   { warn: '#3d8fc4', accent: '#d7a64a', dark: '#1d3f5c', tint: '#c9d8e6' },
  foundryBoss:  { warn: '#ff7a2a', accent: '#ffc85a', dark: '#4a2016', tint: '#e0a080' },
  broodQueen:   { warn: '#a7c75a', accent: '#efe6c8', dark: '#4a4522', tint: '#d6dcb0' },
  frostMarshal: { warn: '#7fd8ef', accent: '#e8f8ff', dark: '#2a5f7a', tint: '#d8f0ff' },
  ironGuard:    { warn: '#a9b4bf', accent: '#ff6a4a', dark: '#3a4048', tint: '#c8ccd0' },
  flameAce:     { warn:'#ff623a', accent:'#ffdb76', dark:'#712839', tint:'#ffba91' },
  radarWarden:  { warn:'#48e6ff', accent:'#f6ffff', dark:'#224184', tint:'#92d7ff' },
  pharaohFalcon:{ warn:'#ffaa18', accent:'#fff6b5', dark:'#5f355c', tint:'#ffca66' },
  teddyBear:    { warn:'#ef4770', accent:'#ffe3ac', dark:'#682e48', tint:'#ffc5bf' },
  duckKing:     { warn: '#ffcc4a', accent: '#fff0b0', dark: '#6a4a10', tint: '#f0e0b0' },
};
const DEFAULT_THEME = { warn: '#ff9c61', accent: '#ffd36a', dark: '#5a3a24', tint: '#ffffff' };

/** 角色动作输入：全部来自游戏已有状态，渲染端只读。 */
interface BirdMotion {
  bossPose?: BossPose;
  bossActor?: Enemy;
  blackSailParrot?:number;
  heroPose?: HeroPose;
  critter?: Enemy['critter'];
  /** 用来记住该角色上一帧朝向的对象（玩家或敌人本身）。 */
  key: object;
  pirate?:boolean;
  shieldUp?: boolean;
  vx: number; vy: number;
  aimAngle?: number;
  /** 开火后坐量，开枪瞬间等于武器 kick，随后快速衰减。 */
  kick: number;
  /** 受击闪白强度，0–1。 */
  hit: number;
  /** 翻滚进度 0–1；不在翻滚时为 -1。 */
  rollP: number; rollDx: number; rollDy: number;
  /** M3：冲锋起跑蓄力 0–1，身体下蹲。 */
  crouch?: number;
  /** M2：BOSS 阶段（0/1）与变身演出剩余比例（1→0，持续 0.6 秒）。 */
  phase?: number;
  transform?: number;
  raptor?: boolean;
  /** D：击杀倒地进度 0–1，身体以脚为支点朝 rollDx/rollDy 方向倒下。 */
  fall?: number;
  celebration?: { time: number; height: number };
  extracting?: { time: number; progress: number };
}
/** D：击杀后的表现层残影（敌人已从逻辑里移除，这里只画它被击退、倒地、淡出）。 */
type DeathGhost = { e: Enemy; x: number; y: number; dx: number; dy: number; t: number; walk: number };
const HIT_STOP_MS = 40;
type Batch = { mesh: THREE.InstancedMesh; outline?: THREE.InstancedMesh; used: number };
const BEDROOM_STATIC_PROP_KINDS = new Set<string>([
  'bedroom_window','bedroom_nightlight','bedroom_bed','bedroom_chair','bedroom_castle',
  'bedroom_cup','bedroom_snacks','bedroom_crumbs','bedroom_stocking','bedroom_christmas_pants',
  'bedroom_santa_hat','bedroom_candy_cane','bedroom_sweater','bedroom_gift','bedroom_open_gift',
]);

/** 串联两个 onBeforeCompile：毛毡着色器先跑，货架标记后跑。 */
function chainShaders(
  first: THREE.Material['onBeforeCompile'],
  second: THREE.Material['onBeforeCompile'],
) {
  return function (this: THREE.Material, shader: THREE.WebGLProgramParametersWithUniforms, renderer: THREE.WebGLRenderer) {
    first?.call(this, shader, renderer);
    second?.call(this, shader, renderer);
  };
}

const SCENE_BG: Record<string,string> = {
  skerries:'#347786', spool:'#406b67', island: '#435d3e', harbor: '#294f57', foundry: '#5c352f',
  hatchery: '#46552b', outpost: '#476a78', mausoleum: '#48394f',
  airbase: '#454b3a', vehicleRange: '#50523a', bedroom: '#4d3c50',
  desert: PLUSH_BIOME.desert[1], playland: PLUSH_BIOME.playland[1],
};
// Roofs keep the wall's hue; a small linear-light value reduction separates the planes.
const CARGO_FINISHES = [
  { body: '#29648a', rib: '#477fa0', frame: '#24475e' },
  { body: '#993f37', rib: '#bd6454', frame: '#663934' },
  { body: '#477152', rib: '#6b9565', frame: '#354e3b' },
  { body: '#997140', rib: '#bf965b', frame: '#665137' },
] as const;
const FENCE_COLORS: Record<RaidMapId, [string, string]> = {
  desert: ['#9b714d','#dac292'], playland: ['#8c7593','#e5b4b9'],
  skerries:['#7e6351','#f4c78c'], spool:['#8d7168','#e7ad82'], island: ['#9c835d', '#ad9166'], harbor: ['#566f70', '#91a8a2'],
  foundry: ['#6c5550', '#a36a50'], hatchery: ['#6c6545', '#a58b59'],
  outpost: ['#687c83', '#aebfc2'], airbase: ['#5b6661', '#9da69d'],
  mausoleum: ['#71685d', '#b49b70'],
  vehicleRange: ['#63705d', '#9f9a7d'], bedroom: ['#986a65','#e2b28a'],
};

type ModelPart = (shape: Shape, dx: number, dy: number, z: number, w: number, h: number,
  d: number, color: string, pitch?: number, opacity?: number, roll?: number) => void;

const VEHICLE_MODEL: Record<VehicleKind, SceneryProp['kind']> = {
  tank: 'outpost_tank', range_t90: 'range_t90', range_leopard2: 'range_leopard2',
  range_challenger2: 'range_challenger2', range_type99: 'range_type99', range_k2: 'range_k2',
  aav: 'outpost_aav', btr: 'outpost_btr', fighter: 'fighter_jet',
  gunshipHelicopter: 'gunship_helicopter',
  transport: 'transport_plane', howitzer: 'range_howitzer', antiair: 'range_antiair',
  pickupF150: 'drive_f150', pickupSilverado: 'drive_silverado',
  sedanCrownVic: 'drive_crown_vic', sedanCharger: 'drive_charger',
  buttonlineBus: 'drive_buttonline', thimblePostVan: 'drive_thimble_post', brambleBeetle: 'drive_bramble_beetle',
};

// Main garment, trim and body proportions. The head keeps its feather color.
const BOSS_OUTFITS: Partial<Record<Enemy['type'], {
  coat: string; trim: string; length: number; width: number; height: number;
}>> = {
  pharaohFalcon: { coat:'#386d76', trim:'#cea762', length:2.28,width:1.66,height:1.61 },
  teddyBear: { coat:'#a9687e',trim:'#905d56',length:2.1,width:2.2,height:1.8 },
  harvest:{coat:'#407b78',trim:'#c64732',length:2.2,width:1.6,height:1.3},
  goose:        { coat: '#294736', trim: '#87723b', length: 2.14, width: 1.64, height: 1.62 },
  blackSail:{coat:'#192c43',trim:'#da9c3c',length:2.06,width:1.84,height:1.6},
  harborBoss:   { coat: '#254963', trim: '#326d7b', length: 2.48, width: 2.12, height: 1.82 },
  foundryBoss:  { coat: '#64332a', trim: '#a65b31', length: 2.72, width: 2.32, height: 1.92 },
  broodQueen:   { coat: '#536f39', trim: '#86964c', length: 2.31, width: 1.81, height: 1.28 },
  frostMarshal: { coat: '#3e647b', trim: '#81afba', length: 1.98, width: 1.60, height: 1.71 },
  ironGuard:    { coat: '#38252b', trim: '#8d302a', length: 2.33, width: 1.98, height: 1.66 },
  duckKing:     { coat: '#5b366d', trim: '#97713c', length: 2.24, width: 1.73, height: 1.73 },
  flameAce:     { coat: '#643326', trim: '#c65d32', length: 1.91, width: 1.42, height: 1.46 },
  radarWarden:  { coat: '#315364', trim: '#66939e', length: 2.08, width: 1.63, height: 1.62 },
};

// The two rack surfaces use signs in their instance colors as flags. This
// keeps the mesh and bright shelf edge in the existing block draw batch.
function applyRackSurfaces(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRackSurface;')
    .replace('#include <color_vertex>', `#include <color_vertex>
      vRackSurface = position;
      #ifdef USE_INSTANCING_COLOR
        if (instanceColor.r < 0.0) {
          vRackSurface.xy *= vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
        }
      #endif
    `);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRackSurface;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      if (diffuseColor.r < 0.0) {
        diffuseColor.r = -diffuseColor.r;
        vec2 cell = abs(fract(vec2(vRackSurface.x + vRackSurface.y, vRackSurface.x - vRackSurface.y) * .16) - .5);
        diffuseColor.rgb *= mix(.55, 1.0, smoothstep(.055, .15, min(cell.x, cell.y)));
      }
      if (diffuseColor.g < 0.0) {
        diffuseColor.g = -diffuseColor.g;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.57, .66, .69), step(.32, vRackSurface.z));
      }
    `);
}

/**
 * 路障斜纹板：整块板面画进一张 canvas，再贴到板子正面。
 * 斜纹靠贴图裁切天然被板面边界截断，不会再像台阶块那样溢出板外。
 */
let barricadeBoardTexture: THREE.CanvasTexture | undefined;
function barricadeBoard() {
  if (barricadeBoardTexture) return barricadeBoardTexture;
  const W = 512, H = 213, px = W / 44.6;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('barricade board: no 2d context');
  ctx.fillStyle = '#2b3339';
  ctx.fillRect(0, 0, W, H);
  // 45° 黄黑斜纹：带宽 5.8、周期 11.6 个世界单位，按板面尺寸换算后才是真正的 45°
  const band = 5.8 * px, period = 11.6 * px;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 4);
  // 竖面比顶面吃光少，贴图里的黄要比 BARRIER_FINISH.yellow 亮一档才不至于发浊
  ctx.fillStyle = '#ffdd58';
  for (let i = -5; i <= 5; i++) ctx.fillRect(i * period - band / 2, -H * 2, band, H * 4);
  ctx.restore();
  // 面漆质感：上沿高光、下沿压暗、几道刮痕，别让它看起来像一张纯色贴纸
  const sheen = ctx.createLinearGradient(0, 0, 0, H);
  sheen.addColorStop(0, 'rgba(255,255,255,.12)');
  sheen.addColorStop(.24, 'rgba(255,255,255,0)');
  sheen.addColorStop(.8, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,.2)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.11)';
  ctx.lineWidth = 1.7;
  for (const [x0, y0, x1, y1] of [[36, 184, 98, 152], [148, 46, 206, 33], [330, 197, 404, 170], [428, 62, 472, 45]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.22)';
  ctx.lineWidth = 2.4;
  for (const [x0, y0, x1, y1] of [[188, 170, 214, 160], [404, 96, 428, 88]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  barricadeBoardTexture = texture;
  return texture;
}

// Authored scenery geometry is static; camera/player tests remain per frame.
function staticPropFootprint(prop: SceneryProp) {
  const beach = skerriesBeachBounds(prop);
  if (beach) return beach;
  const aviation = aviationPropFootprint(prop.kind,prop.scale);
  if (aviation) return aviation;
  if (prop.kind === 'mill_branch_works') return {margin:305,width:230,depth:138,height:133};
  if (prop.kind === 'mill_branch_rice') return {margin:250,width:128,depth:254,height:18};
  if (prop.kind === 'mill_branch_rows') return {margin:245,width:154,depth:270,height:22};
  if (prop.kind === 'reef_wreck') return {margin:235,width:230,depth:134,height:125};
  if (prop.kind === 'reef_survey_lamp') return {margin:130,width:52,depth:42,height:96};
  if (prop.kind.startsWith('reef_')) return {margin:100,width:48,depth:40,height:8};
  if (prop.kind === 'hatchery_rose_garden') return { margin: 245, width: 310, depth: 152, height: 35 };
  if (prop.kind === 'park_roller_coaster') {
    const { halfWidth: w, halfDepth: d, height } = COASTER_ART_BOUNDS;
    const c=Math.abs(Math.cos(prop.rot)), s=Math.abs(Math.sin(prop.rot)), sc=prop.scale;
    return {margin:Math.max(w,d)*sc+117,width:(w*c+d*s)*2*sc,depth:(w*s+d*c)*2*sc,height:height*sc};
  }
  const arch = prop.kind === 'triumphal_arch';
  const truck = prop.americanRig ? americanTruck(prop.kind) : undefined;
  const halfW = truck ? Math.abs(Math.cos(prop.rot)) * truck.footprint[0] + Math.abs(Math.sin(prop.rot)) * truck.footprint[1] : 0;
  const halfH = truck ? Math.abs(Math.sin(prop.rot)) * truck.footprint[0] + Math.abs(Math.cos(prop.rot)) * truck.footprint[1] : 0;
  const landmark = prop.kind.startsWith('park_') || prop.kind.startsWith('harbor_') || prop.kind.startsWith('plant_') || prop.kind === 'pyramid_portal' || prop.kind.endsWith('_plush') || ['oasis_tent','plush_toy_bear','plush_toy_fish','plush_ferris','plush_carousel','toy_train_shelf','desert_market','obelisk_plush','cotton_candy','candy_stand','plush_bouncy_castle','balloon_arch'].includes(prop.kind);
  const bounds = landmark ? propBox(prop) : undefined;
  const railReach = prop.railLoop ? prop.railLoop.straight / 2 + prop.railLoop.radius + 30 : undefined;
  const rideHeight = prop.kind === 'park_sky_tower' ? 312 : prop.kind === 'park_flying_swing' ? 180 :
    prop.kind === 'park_pirate_ship' || prop.kind === 'park_pendulum' ? 220 : 0;
  const margin = railReach ?? (rideHeight ? rideHeight * prop.scale / .713 : bounds ? Math.max(bounds.hw,bounds.hh)+110 : truck ? Math.max(halfW, halfH) * prop.scale + 70 : arch ? 240 : 120);
  const height = prop.kind === 'sand_dune_plush' || prop.kind === 'toy_train_plush' ? 28 * prop.scale :
    rideHeight ? rideHeight * prop.scale : prop.kind === 'plush_ferris' ? 205 * prop.scale : bounds ? 140 * prop.scale : arch ? 221 : 70;
  const width = bounds ? bounds.hw*2 : (truck ? halfW * 2 : arch ? 252 : 100) * prop.scale;
  const depth = bounds ? bounds.hh*2 : (truck ? halfH * 2 : arch ? 76 : 100) * prop.scale;
  return { margin, width, depth, height };
}

function isBloomDecor(crop: Decor) {
  return crop.s >= 2 && (crop.t === 0 || crop.t === 1 || crop.t === 6);
}

export class WorldRenderer3D {
  private readonly propFootprints = new WeakMap<SceneryProp, ReturnType<typeof staticPropFootprint>>();
  private readonly harborPickupFront = new WeakMap<SceneryProp, number>();
  private decorSource?: Decor[];
  private decorCount = 0;
  private decorBlooms = false;
  private crops: Decor[] = [];
  private readonly plushHover = new ApacheAttitude(typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : undefined);
  private readonly roomLighting = new RoomLighting();
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private readonly flames = new FlameMesh(this.scene);
  private camera = new THREE.OrthographicCamera(-1,1,1,-1,1,9000);
  private shapes = geometry();
  private viewZoom=1;
  private resolution=1.3;
  private sampleSeconds=0;
  private sampleFrames=0;
  private celGradient = createCelGradient();
  private material = new THREE.MeshToonMaterial({gradientMap:this.celGradient});
  private batches = new Map<string,Batch>();
  private readonly staticTrees = new StaticTreeRangeCache();
  readonly treeCacheMetrics = this.staticTrees.metrics;
  private readonly wheatWriter=new WheatInstanceWriter();
  readonly wheatMetrics=this.wheatWriter.metrics;
  // Immutable per-prop instance ranges, not a second render path. Keeping the
  // original batch and insertion order also keeps transparency and depth ties.
  private bedroomStatic = new WeakMap<SceneryProp, Map<string, StaticRanges>>();
  private bedroomStageStatic?: { width: number; height: number; alpha: number; lodZoom: number;
    queries: readonly [number, number, number, boolean][]; ranges: StaticRanges };
  private previousStaticZoom = NaN;
  private staticZoomStable = false;
  readonly staticCacheMetrics = { enabled: true, hits: 0, misses: 0, fallback: 0, compiledInstances: 0, replayedInstances: 0 };

  private translucent = new Map<number,THREE.MeshToonMaterial>();
  private blockMaterials = new Map<number, THREE.MeshToonMaterial>();
  /** 毛绒风格：毛毡材质（按缝线类型分三桶）+ 绒毛卡片材质。 */
  private feltPlainMaterials = new Map<number, THREE.Material>();
  private sleeperFeltMaterials = new Map<number, THREE.Material>();
  private catBodyFeltMaterials = new Map<number, THREE.Material>();
  private catHeadFeltMaterials = new Map<number, THREE.Material>();
  private feltSeamMaterials = new Map<number, THREE.Material>();
  private furMaterials = new Map<number, THREE.Material>();
  private pileTexture = createPileTexture();
  private heroFurMaterials = new Map<number, THREE.Material>();
  private heroBrush = makeFurBrush(true);
  private furBrush = makeFurBrush();
  private outlineMaterial = new THREE.MeshToonMaterial({
    color:CEL_OUTLINE_COLOR, side:THREE.BackSide, depthWrite:false,
    gradientMap:this.celGradient,
  });
  /** L3：角色专用的粗描边（只画外轮廓，其他物件仍用 CEL_OUTLINE_PIXELS）。 */
  private actorOutlineMaterial = new THREE.MeshToonMaterial({
    color:CEL_OUTLINE_COLOR, side:THREE.BackSide, depthWrite:false,
    gradientMap:this.celGradient,
  });
  /** 路障斜纹板：每帧重建的一小批竖立贴图面（整块板面一张贴图，不用台阶块拼斜纹）。 */
  private marks = new Map<'road' | 'park', { mesh: THREE.InstancedMesh; used: number }>();
  private failedMarks = new Set<'road' | 'park'>();
  // M3：地面贴花与落地冲击（只在渲染端记录，不回写游戏状态）。
  private decalMeshes = new Map<DecalKind, { mesh: THREE.InstancedMesh; alpha: THREE.InstancedBufferAttribute; tint: THREE.InstancedBufferAttribute; used: number; ready: boolean }>();
  private decals: GroundDecal[] = [];
  private impacts: ImpactFx[] = [];
  private readonly skillStitchTrace = new WeakMap<Enemy,{wind:boolean; last:number; release:number; count:number}>();
  private castMemory = new WeakMap<object, { special: string | null; skill: string | null; echo: number }>();
  private mapId = '';
  /** M3：渲染端镜头抖动（只动画面相机，不动 g.cam，也不影响瞄准换算）。 */
  private shake = 0;
  // M2：BOSS 阶段变化记录与变身时飞出的护甲碎片（渲染端粒子）。
  private phaseMemory = new WeakMap<object, { phase: number; t: number }>();
  private shards: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; color: string; size: number; spin: number }[] = [];
  private outlineResolution = new THREE.Vector2(1,1);
  /** Emissive glow batches (fire, sparks, telegraphs) drawn with additive blending. */
  private glowBatches = new Map<string,Batch>();
  private glowMaterial = new THREE.MeshBasicMaterial({transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false});
  private glowOpacities = new Map<number,THREE.MeshBasicMaterial>();
  private colors = new Map<string,THREE.Color>();
  /** 每种武器一个 InstancedMesh：合并枪模几何，按武器 id 批渲染。 */
  private gunBatches = new Map<string,{mesh:THREE.InstancedMesh;outline:THREE.InstancedMesh;muzzle:THREE.Vector3;used:number}>();
  private gunMat = this.roomLighting.bind(gunMaterial());
  private actorAlpha = 1;
  // D：顿帧 / 击杀击退 / 受伤红边，全部只在表现层。
  private hitStopUntil = 0;
  private hitStopReady = 0;
  private lastEnemies: Enemy[] = [];
  private ghosts: DeathGhost[] = [];
  private hitHold = new WeakMap<object, { flash: number; until: number; x: number; y: number; walk: number }>();
  private lastHurtT = 0;
  private feedbackPlayer?: Game['player'];
  /** 空袭载具是哪只 BOSS 派的（用航线终点匹配 BOSS 的 lines 得出，只做一次）。 */
  private strikeOwner = new WeakMap<object, string>();
  /** 前摇期间记下每只 BOSS 的航线（bossNew 结算后会清空 lines，载具出生时就查不到了）。 */
  private recentLines: { e: Enemy; lines: readonly { x1: number; y1: number }[] }[] = [];
  private hurtGlow = 0;
  private hurtScene = new THREE.Scene();
  private hurtCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private hurtMat = new THREE.ShaderMaterial({
    uniforms: { uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'uniform float uAlpha; varying vec2 vUv; void main(){ vec2 q=abs(vUv*2.-1.); float e=max(smoothstep(.78,1.,q.x),smoothstep(.7,1.,q.y)); e=max(e*e,smoothstep(1.05,1.42,length(q))); gl_FragColor=vec4(.86,.08,.06,e*uAlpha); }',
    transparent: true, depthTest: false, depthWrite: false,
  });
  /** 角色动作的渲染端状态：上一帧身体朝向、随机相位，均按角色对象弱引用保存。 */
  private bodyYaw = new WeakMap<object, number>();
  private actorSeed = new WeakMap<object, number>();
  private tintCache = new Map<string, string>();
  private bodyQ = new THREE.Quaternion();
  private bodyQ2 = new THREE.Quaternion();
  private bodyAxis = new THREE.Vector3();
  private bodyV = new THREE.Vector3();
  private frameDt = 1 / 60;
  private transform = new THREE.Object3D();
  private readonly sceneryTransform = new StampTransform();
  private fragmentRotation = new THREE.Quaternion();
  private readonly blackSailRot = {
    stern: new THREE.Quaternion(), bow: new THREE.Quaternion(), rig: new THREE.Quaternion(), wake: new THREE.Quaternion(),
  };
  private fragmentEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private fragmentOffset = new THREE.Vector3();
  private color = new THREE.Color();
  private width = 1;
  private height = 1;
  private terrain?: ReturnType<typeof createTerrain>;
  private readonly softFill = new THREE.HemisphereLight('#fff6e7', '#97839a', 1.94);
  private readonly keyLight = new THREE.DirectionalLight('#ffe4bb', 1.62);
  private readonly sightFog = new SightFog3D();
  private map?: Game['map'];
  private animT = 0;
  private readonly scenicRideClock = new ScenicRideClock();
  private readonly bobbinClock = new ScenicRideClock();
  private bobbinMap?: object;
  private bobbinOrigin = 0;
  private scenicRideT = 0;
  private readonly bedroomBreath = { value: 0 };
  private readonly bedroomReducedMotion = typeof window === 'undefined' ? undefined : window.matchMedia?.('(prefers-reduced-motion: reduce)');
  /** 接触阴影贴花：建筑、树木、角色、箱子脚下共用一批柔和暗部。 */
  private shadowMesh?: THREE.InstancedMesh;
  private shadowAlpha?: THREE.InstancedBufferAttribute;
  private shadowUsed = 0;
  private readonly bossRigs = new BossRigManager();
  private readonly bossVfx: BossVfxSystem;
  private readonly ricochetVfx: RicochetVfxPool;
  private readonly ordnanceVfx: OrdnanceVfxPool;

  constructor(canvas: HTMLCanvasElement, light = false) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: !light && !handheld, alpha: false, powerPreference: 'default' });
    this.gl.setPixelRatio(light ? 1 : Math.min(window.devicePixelRatio || 1, handheld ? this.resolution : 1.75));
    ensureBossModelsRegistered();
    this.bossVfx = new BossVfxSystem(this.scene);
    this.ricochetVfx = createRicochetVfxPool(this.scene, { lowBudget: light || handheld });
    this.ordnanceVfx = createOrdnanceVfxPool(this.scene, { lowBudget: light || handheld });
    if(handheld){
      this.shapes.canopyFur.setDrawRange(0,96*6);
      this.shapes.duckFur.setDrawRange(0,48*6);
    }
    this.gl.getDrawingBufferSize(this.outlineResolution);
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.gl.toneMapping = THREE.NeutralToneMapping;
    this.gl.toneMappingExposure = 1;
    const hurtQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.hurtMat);
    hurtQuad.frustumCulled = false;
    this.hurtScene.add(hurtQuad);
    const outlineShader = (pixels: number, depthBias = 0) => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.outlineResolution = {value:this.outlineResolution};
      shader.uniforms.outlinePixels = {value:pixels};
      shader.uniforms.outlineDepthBias = {value:depthBias};
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec2 outlineResolution;\nuniform float outlinePixels;\nuniform float outlineDepthBias;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec3 outlineViewNormal = normalize(mat3(modelViewMatrix * instanceMatrix) * objectNormal);
          vec2 outlineDirection = normalize(outlineViewNormal.xy);
          if (dot(outlineDirection, outlineDirection) > 0.0) {
            gl_Position.xy += outlineDirection * (outlinePixels * 2.0 / outlineResolution) * gl_Position.w;
          }
          gl_Position.z -= outlineDepthBias * gl_Position.w;`);
    };
    this.outlineMaterial.onBeforeCompile = outlineShader(CEL_OUTLINE_PIXELS);
    // 45° 俯视下，角色下沿外侧的地面比角色边缘离镜头更近，会把外壳挡掉，所以角色描边整体朝镜头提前约 48 个世界单位。
    // 代价：角色站在矮墙后 48 单位以内时，轮廓会压在墙上，可当作“透视提示”接受。
    this.actorOutlineMaterial.onBeforeCompile = outlineShader(ACTOR_OUTLINE_PIXELS, 48 * 2 / (this.camera.far - this.camera.near));
    this.initDecals();
    this.scene.background = new THREE.Color(SCENE_BG.island);
    this.scene.add(this.sightFog.mesh);
    // 毛绒质感：强天光把暗部托起来（棉花是透光的），主光偏暖但不刺眼。
    this.keyLight.position.set(-435,650,345);
    this.scene.add(this.softFill,this.keyLight);
  }

  resize(width: number,height: number) {
    this.width = Math.max(1,width); this.height = Math.max(1,height);
    this.gl.setSize(this.width,this.height,false);
    this.outlineResolution.set(this.width * this.gl.getPixelRatio(),this.height * this.gl.getPixelRatio());
  }

  contextLost() {
    return this.gl.getContext().isContextLost();
  }

  screenToWorld(g: Game,sx: number,sy: number) {
    const c = g.cam;
    return {x:c.x+c.kx+(sx-this.width/2-c.sx)/c.zoom, y:c.y+c.ky+(sy-this.height/2-c.sy)/(c.zoom*tilt)};
  }

  worldToScreen(g: Game,x: number,y: number,height=0) {
    const c=g.cam;
    return {x:this.width/2+c.sx+(x-c.x-c.kx)*c.zoom, y:this.height/2+c.sy+((y-c.y-c.ky)*tilt-height*heightScale)*c.zoom};
  }

  private removeTerrain() {
    if (!this.terrain) return;
    this.scene.remove(this.terrain);
    disposeTerrain(this.terrain);
    this.terrain=undefined;
  }

  private compileBedroomRanges(draw: () => void) {
    const snapshot = new Map<string, number>();
    for (const [key, batch] of this.batches) snapshot.set(key, batch.used);
    draw();
    const ranges = captureStaticRanges(this.batches, snapshot);
    this.staticCacheMetrics.misses++;
    if (ranges) this.staticCacheMetrics.compiledInstances += ranges.instances;
    return ranges;
  }

  private replayBedroomRanges(ranges: StaticRanges) {
    if (!replayStaticRanges(this.batches, ranges)) {
      this.staticCacheMetrics.fallback++;
      return false;
    }
    this.staticCacheMetrics.hits++;
    this.staticCacheMetrics.replayedInstances += ranges.instances;
    return true;
  }

  private bedroomStage(g: Game, visible: (x:number,y:number,margin?:number)=>boolean) {
    // Mobile has zoom-dependent mesh and fur choices. Cache only a stable
    // exact zoom; every changing zoom takes the original path, without churn.
    const draw = (test: typeof visible) => showBedroomStage((...args)=>this.stamp(...args), test,
      g.player.x, g.player.y, g.map.w, g.map.h);
    if (!this.staticCacheMetrics.enabled || (handheld && !this.staticZoomStable)) { draw(visible); return; }
    const lodZoom=handheld?this.viewZoom:0;
    const last = this.bedroomStageStatic;
    if (last && last.width===g.map.w && last.height===g.map.h && last.alpha===this.actorAlpha && last.lodZoom===lodZoom &&
        last.queries.every(([x,y,r,seen])=>visible(x,y,r)===seen)) {
      if (this.replayBedroomRanges(last.ranges)) return;
      draw(visible); return;
    }
    const queries: [number,number,number,boolean][] = [];
    const ranges = this.compileBedroomRanges(() => draw((x,y,r=100)=>{
      const seen=visible(x,y,r); queries.push([x,y,r,seen]); return seen;
    }));
    this.bedroomStageStatic = ranges ? {width:g.map.w,height:g.map.h,alpha:this.actorAlpha,lodZoom,queries,ranges} : undefined;
  }

  private bedroomProp(prop: SceneryProp, under: boolean) {
    // Only the reviewed deterministic drawBedroom cases. Animated companion
    // anchor props, shadow emitters and changing mobile LOD stay original.
    const draw = () => this.lowPolyProp(prop,undefined,false,undefined,under);
    if (!this.staticCacheMetrics.enabled || (handheld && !this.staticZoomStable) || !BEDROOM_STATIC_PROP_KINDS.has(prop.kind) ||
        (prop.kind==='bedroom_gift' && prop.x===649 && prop.y===545)) { draw(); return; }
    let variants=this.bedroomStatic.get(prop);
    if(!variants) { variants=new Map(); this.bedroomStatic.set(prop, variants); }
    const key=`${prop.kind}|${prop.x}|${prop.y}|${prop.scale}|${prop.rot}|${this.actorAlpha}|${under}|${handheld?this.viewZoom:0}`;
    const cached=variants.get(key);
    if(cached){ if(!this.replayBedroomRanges(cached)) draw(); return; }
    const ranges=this.compileBedroomRanges(draw);
    // Two visibility modes plus one cutaway; bounded even if an authored prop
    // is repositioned. Map replacement also clears all ownership.
    if(ranges) { if(variants.size>=4) variants.clear(); variants.set(key,ranges); }
  }

  /** Acquire (or grow) an instanced batch for shape+opacity in the given bucket. */
  private batchFor(buckets: Map<string,Batch>, materials: Map<number,THREE.Material>, makeMaterial: () => THREE.Material,
    shape: Shape, opacity: number, renderOrder = 0, outlined = opacity >= 1, outlineMaterial = this.outlineMaterial, keySuffix = ''): Batch {
    const key = `${shape}|${opacity}|${renderOrder}${keySuffix}`;
    let batch=buckets.get(key);
    if (!batch || batch.used === batch.mesh.instanceMatrix.count) {
      let material=materials.get(opacity);
      if(!material) {
        material=makeMaterial(); materials.set(opacity,material);
      }
      const mesh = new THREE.InstancedMesh(this.shapes[shape],material,batch ? batch.used*2 : 128);
      mesh.frustumCulled = false;
      mesh.renderOrder = renderOrder;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const outline = outlined ? new THREE.InstancedMesh(this.shapes[shape],outlineMaterial,batch ? batch.used*2 : 128) : undefined;
      if (outline) {
        outline.frustumCulled = false;
        outline.renderOrder = renderOrder - .5;
        outline.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      }
      if(batch) {
        (mesh.instanceMatrix.array as Float32Array).set(batch.mesh.instanceMatrix.array);
        mesh.setColorAt(0,this.color);
        (mesh.instanceColor!.array as Float32Array).set(batch.mesh.instanceColor!.array);
        this.scene.remove(batch.mesh); batch.mesh.dispose();
        if (batch.outline) {
          (outline!.instanceMatrix.array as Float32Array).set(batch.outline.instanceMatrix.array);
          this.scene.remove(batch.outline); batch.outline.dispose();
        }
      }
      batch = {mesh,outline,used:batch?.used ?? 0}; buckets.set(key,batch);
      if (outline) this.scene.add(outline);
      this.scene.add(mesh);
    }
    return batch;
  }

  /** 竖立在板面上的贴图面：平面法线朝南（+y），尺寸按世界单位给。 */
  private stampMark(x: number, y: number, z: number, w: number, h: number, angle: number, kind: 'road' | 'park' = 'road') {
    if (this.failedMarks.has(kind)) return;
    let marks = this.marks.get(kind);
    if (!marks) {
      let texture: THREE.Texture;
      if (kind === 'park') {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 160;
        const ctx = canvas.getContext('2d');
        if (!ctx) { this.failedMarks.add(kind); return; }
        paintParkSign(ctx, canvas.width, canvas.height);
        texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
      } else {
        try { texture = barricadeBoard(); } catch { this.failedMarks.add(kind); return; }
      }
      const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, 24);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.scene.add(mesh);
      marks = { mesh, used: 0 };
      this.marks.set(kind, marks);
    }
    if (marks.used >= marks.mesh.instanceMatrix.count) return;
    marks.mesh.setMatrixAt(marks.used++, this.sceneryTransform.set(x,z,y,w,h,1,-angle));
  }

  /** 程序化接触阴影：在物体落地点铺一片柔和暗部，消除“悬空贴图”感。 */
  private softShadow(x: number, y: number, w: number, d: number, alpha = .42, angle = 0, offsetX = 2, offsetY = 3) {
    if (!this.shadowMesh) {
      const capacity = 2048;
      const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const alphaAttr = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
      alphaAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aShadowAlpha', alphaAttr);
      const material = new THREE.ShaderMaterial({
        uniforms: { map: { value: createContactShadowTexture() } },
        vertexShader: `attribute float aShadowAlpha; varying vec2 vShadowUv; varying float vShadowAlpha;
          void main() { vShadowUv = uv; vShadowAlpha = aShadowAlpha;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform sampler2D map; varying vec2 vShadowUv; varying float vShadowAlpha;
          void main() { float a = texture2D(map, vShadowUv).a * vShadowAlpha;
            if (a < .004) discard;
            gl_FragColor = vec4(vec3(.13, .115, .095), a);
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false,
      });
      const mesh = new THREE.InstancedMesh(geo, material, capacity);
      mesh.frustumCulled = false;
      mesh.renderOrder = -.5;
      mesh.count = 0;
      this.scene.add(mesh);
      this.shadowMesh = mesh;
      this.shadowAlpha = alphaAttr;
    }
    if (this.shadowUsed >= this.shadowMesh.instanceMatrix.count) return;
    const i = this.shadowUsed++;
    this.shadowMesh.setMatrixAt(i, this.sceneryTransform.set(x+offsetX,.32,y+offsetY,w,1,d,-angle));
    this.shadowAlpha!.setX(i, Math.min(1, alpha));
  }

  private stamp(shape: Shape,x: number,y: number,z: number,w: number,h: number,d: number,color: string,angle=0,alpha=this.actorAlpha,
    pitch=0,roll=0,parentRotation?: THREE.Quaternion,renderOrder=0) {
    const opacity = Math.min(1, Math.round(alpha * 8) / 8);
    if (opacity <= 0) return;
    // 毛绒风格：全局把基础形体换成塞棉花的圆润版本，材质换成毛毡。
    // 一次改动覆盖全部地图、全部道具和角色。
    const catVolume = shape === 'cookieCatBody' || shape === 'cookieCatHead';
    const pile = shape === 'cookieCatBody' ? 'heroFur' : shape === 'cookieCatHead' ? 'cheekFur' :
      shape === 'heroFur' || shape === 'cheekFur' ? shape : undefined;
    const fluffy = !!pile;
    shape = catVolume ? shape : fluffy ? 'plushRound' : PLUSH_SHAPE_MAP[shape] ?? shape;
    const pixels=Math.max(w,h,d)*this.viewZoom;
    if(handheld&&!fluffy){
      if(shape==='plushRound'&&pixels<115)shape='distantRound';
      else if(shape==='plushCanopy'&&pixels<190)shape='distantCanopy';
      else if(shape==='plushBlock'&&pixels<110)shape='distantBlock';
      else if(shape==='plushPanel'&&pixels<300)shape='distantPanel';
    }
    const sleeperMesh = shape === 'bedroomChild' || shape === 'bedroomQuilt';
    const bucket = sleeperMesh ? this.sleeperFeltMaterials :
      shape === 'cookieCatBody' ? this.catBodyFeltMaterials : shape === 'cookieCatHead' ? this.catHeadFeltMaterials :
      shape === 'plushCanopy' || shape==='distantCanopy' ? this.feltSeamMaterials : this.feltPlainMaterials;
    const stitch = shape === 'plushCanopy' || shape==='distantCanopy' ? 'meridian' : 'none';
    const batch = this.batchFor(this.batches, bucket, () => {
      const m = makeFeltMaterial(opacity, this.pileTexture, stitch);
      if (sleeperMesh) {
        m.vertexColors = true;
        m.onBeforeCompile = chainShaders(m.onBeforeCompile, shader => {
          // The very small embroidered face needs finer contrast than a cushion.
          shader.fragmentShader = shader.fragmentShader.replace('relief*1.13', 'relief*.53');
          shader.uniforms.sleepBreath = this.bedroomBreath;
          shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float sleepBreath;\nattribute float bedroomBreathWeight;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sleepBreath * bedroomBreathWeight;');
        });
        m.customProgramCacheKey = () => shape === 'bedroomQuilt' ? 'felt-blender-quilt' : 'felt-blender-child';
      }
      if (catVolume) {
        m.onBeforeCompile = chainShaders(m.onBeforeCompile, shader => applyCookieCatTabby(shader, shape === 'cookieCatHead'));
        m.customProgramCacheKey = () => 'felt-' + shape;
      }
      if (shape === 'plushBlock'||shape==='distantBlock') m.onBeforeCompile = chainShaders(m.onBeforeCompile, applyRackSurfaces);
      return this.roomLighting.bind(m);
    }, shape, opacity, renderOrder, false, this.outlineMaterial);
    const matrix = this.sceneryTransform.set(x,z,y,w,h,d,-angle,pitch,roll,parentRotation);
    batch.mesh.setMatrixAt(batch.used,matrix);
    batch.outline?.setMatrixAt(batch.used,matrix);
    let linear=this.colors.get(color);
    if(!linear) {
      const css=color.replace(/^rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)$/,'rgb($1,$2,$3)');
      if (color === 'rack-grid') {
        linear = new THREE.Color(STORAGE_RACK_FINISH.back);
        linear.r *= -1;
      } else if (color === 'rack-shelf-edge') {
        linear = new THREE.Color(STORAGE_RACK_FINISH.shelf);
        linear.g *= -1;
      } else {
        linear = new THREE.Color().setStyle(css, THREE.SRGBColorSpace);
      }
      this.colors.set(color, linear);
    }
    batch.mesh.setColorAt(batch.used++,linear);
    // 树冠与角色身体额外撒一层绒毛卡片：只有它们需要真正“炸毛”的轮廓。
    if (opacity === 1) {
      const furShape = fluffy ? pile : shape === 'plushCanopy'||(shape==='distantCanopy'&&pixels>54) ? 'canopyFur' : shape === 'plushRound' ? 'duckFur' : undefined;
      if (furShape && (!handheld||pixels>=14) && Math.max(w, h, d) >= (fluffy ? 6 : 12)) {
        const fur = this.batchFor(this.batches, fluffy ? this.heroFurMaterials : this.furMaterials,
          () => this.roomLighting.bind(makeFurMaterial(fluffy ? this.heroBrush : this.furBrush, fluffy)),
          furShape, 1, renderOrder, false);
        fur.mesh.setMatrixAt(fur.used,matrix);
        fur.mesh.setColorAt(fur.used++, linear);
      }
    }
  }

  private stampLayer(shape: Shape,x: number,y: number,z: number,w: number,h: number,d: number,color: string,
    renderOrder: number,angle=0,alpha=this.actorAlpha,pitch=0,roll=0) {
    this.stamp(shape,x,y,z,w,h,d,color,angle,alpha,pitch,roll,undefined,renderOrder);
  }

  /** 手持枪械：按武器及改装组合批渲染合并后的低多边形枪模。 */
  private stampGun(id: string, gx: number, gy: number, height: number, angle: number, size: number, mods?: readonly TuneType[], elevation = 0, flash = 0, toyFlashSize = 0, toyFlashHeight = 0) {
    const key = `${id}|${modsKey(mods)}`;
    let batch = this.gunBatches.get(key);
    if (!batch || batch.used >= batch.mesh.instanceMatrix.count) {
      const { geometry, muzzle } = gunGeometry(id, mods);
      const capacity = batch ? batch.used * 2 : 8;
      const mesh = new THREE.InstancedMesh(geometry,this.gunMat,capacity);
      mesh.frustumCulled = false;
      const outline = new THREE.InstancedMesh(geometry,this.outlineMaterial,capacity);
      outline.frustumCulled = false;
      outline.renderOrder = -.5;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      outline.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if (batch) {
        (mesh.instanceMatrix.array as Float32Array).set(batch.mesh.instanceMatrix.array);
        (outline.instanceMatrix.array as Float32Array).set(batch.outline.instanceMatrix.array);
        this.scene.remove(batch.mesh); batch.mesh.dispose();
        this.scene.remove(batch.outline); batch.outline.dispose();
      }
      batch = { mesh, outline, muzzle, used: batch?.used ?? 0 };
      this.gunBatches.set(key, batch); this.scene.add(outline); this.scene.add(mesh);
    }
    const matrix = placeGunInstance(this.transform,gx,gy,height,angle,size,elevation);
    // 模型局部 +X 为枪口；游戏世界 x/y 为地面，z 为高度。scale 按角色半径换算“米”。
    batch.mesh.setMatrixAt(batch.used,matrix);
    batch.outline.setMatrixAt(batch.used,matrix);
    batch.used++;
    if (flash > 0) {
      const tip = this.bodyV.copy(batch.muzzle).applyMatrix4(matrix);
      if (toyFlashSize > 0) {
        this.stampGlow('round', tip.x, tip.z, tip.y, toyFlashSize, toyFlashHeight, toyFlashSize, '#ffdc66', angle, flash);
        return;
      }
      this.stampGlow('crown', tip.x, tip.z, tip.y, size * 1.5, size * 1.8, size * 1.5, '#ffbd48', angle, flash);
      this.stampGlow('round', tip.x, tip.z, tip.y, size * .65, size * .8, size * .65, '#fff3b7', angle, flash);
    }
  }

  /** Emissive additive stamp — fire, sparks, telegraph discs and glow rings. */
  private catGift(x:number,y:number,a:number,z:number,color:string,r:number, lid:number) {
    this.stamp('plushBlock',x,y,z+r*.84,r*2,r*1.60,r*2,color,a,1);
    this.stamp('plushPanel',x,y,z+r*1.72+lid,r*2.16,r*.27,r*2.16,color,a,1,0,-lid*.024);
    this.stamp('plushPanel',x,y,z+r*1.91+lid,r*2.11,r*.14,r*.39,'#ffdd93',a,1);
    this.stamp('plushPanel',x,y,z+r*1.92+lid,r*.42,r*.14,r*2.11,'#ffca83',a,1);
    this.stamp('plushRound',x+4,y-4,z+r*2+lid,r*.6,r*.29,r*.59,'#ffe6a4',a+.28,1);
  }

  // Short, raised stitches stay legible on the pink rug without blowing out
  // the warning. The arc and rails use the simulation's actual half-width.
  private catStitch(x:number,y:number,a:number,len:number,hot:boolean) {
    this.stamp('plushRound',x,y,3.6,len+2.4,2.4,5.4,hot?'#9d2941':'#914537',a,1);
    this.stamp('plushRound',x,y,5,len,2.5,3.5,hot?'#ffa349':'#ffe396',a,1);
  }

  private catSeam(x:number,y:number,a:number,from:number,to:number,offset:number,hot:boolean) {
    const count=Math.max(1,Math.ceil((to-from)/20)), gap=(to-from)/count, c=Math.cos(a),sn=Math.sin(a);
    for(let i=0;i<count;i++) {
      const d=from+(i+.5)*gap;
      this.catStitch(x+c*d-sn*offset,y+sn*d+c*offset,a,gap*.66,hot);
    }
  }

  private catHem(x:number,y:number,r:number,a:number,wide:number,hot:boolean) {
    const count=Math.ceil(2*r*wide/18), step=2*wide/count;
    for(let i=0;i<count;i++) {
      const q=a-wide+step*(i+.5);
      this.catStitch(x+Math.cos(q)*r,y+Math.sin(q)*r,q+Math.PI/2,r*step*.64,hot);
    }
  }

  private catPrint(x:number,y:number,a:number,size:number,hot:boolean) {
    const c=Math.cos(a), sn=Math.sin(a);
    const pad=(dx:number,dy:number,w:number,d:number)=>{
      const px=x+(dx*c-dy*sn)*size,py=y+(dx*sn+dy*c)*size;
      this.stamp('plushRound',px,py,3.8,w*size+3.5,3,d*size+3.5,'#853342',a,1);
      this.stamp('plushRound',px,py,5.7,w*size,3,d*size,hot?'#ff9964':'#ffe397',a,1);
    };
    pad(-6,0,20,24);
    pad(6,-12,9,8); pad(12,-4.5,10,8); pad(12,4.5,10,8); pad(6,12,9,8);
  }

  private cookieCatFight(s:CatFight) {
    const {x,y,angle:a,range,wide,step}=s, f=catStep(s), c=Math.cos(a), sn=Math.sin(a);
    if(s.move==='volley'){
      // Flying biscuits have no path decals. A cream seam and three chocolate
      // dots keep the silhouette legible against the rose-coloured rug.
      const d=COOKIE_R*2;
      for(const b of s.cookies??[]) {
        const turn=s.elapsed*8+b.dx, z=20+Math.sin(turn)*3;
        this.softShadow(b.x,b.y,d*1.25,d,.47);
        this.stampGlow('block',b.x-b.dx*17,b.y-b.dy*17,z,29,4,6,'#ffb763',Math.atan2(b.dy,b.dx),.6);
        this.stamp('plushRound',b.x,b.y,z-4,d,9,d,'#b85831',turn,1);
        this.stamp('plushRound',b.x,b.y,z,d*.94,7,d*.94,'#fff1bb',turn,1);
        this.stamp('plushRound',b.x,b.y,z+4,d,10,d,'#ffa347',turn,1);
        for(let i=0;i<3;i++) {
          const ang=turn+i*2.094;
          this.stamp('round',b.x+Math.cos(ang)*6,b.y+Math.sin(ang)*6,z+8,4.9,3,4.9,'#632f32',ang,1);
        }
      }
    } else if(s.move==='pounce') {
      const tx=x+c*range, ty=y+sn*range, r=CAT_LEAP_R;
      if(step==='wind'||step==='act') {
        const hot=f>.72||step==='act';
        for(const side of [-1,1])this.catSeam(x,y,a,s.slide,range,r*side,hot);
        this.catHem(tx,ty,r,a,Math.PI*.5,hot);
        this.catPrint(tx,ty,a,hot?1.26:1.07,hot);
        if(step==='wind'){
          const travel=range*f, dx=x+c*travel, dy=y+sn*travel;
          for(const j of [-1,1])this.catStitch(dx-j*sn*5,dy+j*c*5,a-j*.64,15,hot);
        }
      } else {
        this.stampGlow('ring',x+c*s.slide,y+sn*s.slide,3,72+56*f,3,72+56*f,'#ffcb75',0,.8*(1-f));
      }
    } else if(s.move==='box'||s.move==='swipe'){
      const telegraph=step==='wind', strike=step==='act';
      if(telegraph||strike) {
        const hot=strike||f>.66;
        this.catHem(x,y,range,a,wide,hot);
        for(const side of [-1,1])this.catSeam(x,y,a+wide*side,30,range,0,hot);
        if(s.move==='box'&&telegraph){
          this.catPrint(x+c*range*.72,y+sn*range*.72,a,hot?1.25:1,hot);
        }
      }
      if(s.move==='swipe'&&strike){
        for(const offset of [-11,0,11]){
          const q=a+wide*(.78-f*1.65), r=range-16+offset;
          this.stampGlow('block',x+Math.cos(q)*r,y+Math.sin(q)*r,22+offset*.72,48,5,5,'#fff4ca',q+1.34,1-f*.63);
        }
      }
      if(telegraph&&s.move==='box'){
        for(const p of s.decoys) this.catGift(p.x,p.y,.17,0,'#667d9c',28,0);
        if(f>.24) {
          const twitch=Math.sin(s.elapsed*29)*(3+f*5);
          this.catGift(x,y,a,0,'#a95371',44,2+twitch*.33);
          for(let k=0;k<5;k++) this.stamp('plushRound',x-c*(42+k*5)-sn*twitch,y-sn*(42+k*5)+c*twitch,9+k*3,
            16-k*1.55,15-k*1.55,16-k*1.55,k===4?'#ffe1ae':k%2===0?'#be805e':'#995942',a,.95);
        }
      }
    } else if(s.move==='toy') {
      const r=CAT_GIFT_R, shift=s.slide, remaining=range-shift, bx=x+c*shift, by=y+sn*shift;
      if(remaining>4 && step!=='recover'){
        const mx=bx+c*remaining/2, my=by+sn*remaining/2;
        this.stampGlow('groundPatch',mx,my,2,remaining,2,r*2,'#f18d6e',a,step==='wind'? .23+f*.12:.23);
        const hot=step==='act'||f>.72;
        for(const j of [-1,1])this.catSeam(x,y,a,shift,range,r*j,hot);
        for(let d=shift+54;d<range-4;d+=79){
          for(const j of [-1,1])this.catStitch(x+c*d-sn*j*5,y+sn*d+c*j*5,a-j*.65,15,hot);
        }
      }
      const lift=step==='act'?Math.abs(Math.sin(shift*.09))*3:step==='wind'?f*3:0;
      this.catGift(bx,by,a+Math.sin(s.elapsed*(step==='act'?21:12))*.16,lift,'#c36f46',r*(step==='recover'?1-f*.82:1),0);
    } else {
      const show=step==='lure'||step==='approach';
      if(show) {
        if(step==='lure')for(const p of s.decoys) {
          this.stamp('plushRound',p.x,p.y,4,49,7,49,'#647a91',0,1);
          this.stamp('plushRound',p.x,p.y,8,23,7,24,'#af889d',.6,1);
          for(const j of [-1,1])this.stamp('plushPanel',p.x,p.y,13,28,3,4,'#e3bdce',j*.8,1);
        }
        this.stamp('plushRound',x,y,5,56,9,56,'#43947c',0,1);
        this.stamp('plushRound',x,y,11,34,9,34,'#eebb65',0,1);
        for(const q of [.35,2.37,4.55])this.stamp('round',x+Math.cos(q)*8,y+Math.sin(q)*8,15.7,4.8,2.5,4.8,'#694335',0,1);
        this.stampGlow('ring',x,y,2.4,CAT_BAIT_R*2,3.5,CAT_BAIT_R*2,'#fff09b',0,.75);
        for(let i=0;i<3;i++){
          const q=(s.elapsed*.52+i/3)%1;
          this.stampGlow('round',x+Math.cos(q*8+i*2)*10,y+Math.sin(q*8+i*2)*10,19+q*31,3.5,3.5,3.5,'#ffd681',0,(1-q)*.85);
        }
      } else {
        this.stamp('plushRound',x,y,4,54,7,54,'#43947c',0,1);
        for(let i=0;i<5;i++){
          const q=(s.elapsed*.84+i*.21)%1;
          this.stamp('plushRound',x+Math.cos(i*2)*q*25,y+Math.sin(i*2)*q*25,6+Math.sin(q*Math.PI)*17,4,4,4,'#efbf75',i,1-q);
        }
      }
    }
  }

  private stampGlow(
    shape: Shape, x: number, y: number, z: number, w: number, h: number, d: number,
    color: string, angle = 0, alpha = 1, pitch = 0, roll = 0, parentRotation?: THREE.Quaternion,
  ) {
    // Animated alpha must reuse the same small set of materials across frames.
    const opacity = Math.min(1, Math.round(alpha * 12) / 12);
    if (opacity <= 0) return;
    const batch = this.batchFor(this.glowBatches,this.glowOpacities,()=>{
      const m=this.glowMaterial.clone(); m.opacity=opacity; return m;
    },shape,opacity,0,false);
    batch.mesh.setMatrixAt(batch.used, this.sceneryTransform.set(x,z,y,w,h,d,-angle,pitch,roll,parentRotation));
    let linear=this.colors.get(color);
    if(!linear) {
      const css=color.replace(/^rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)$/,'rgb($1,$2,$3)');
      linear=new THREE.Color().setStyle(css,THREE.SRGBColorSpace); this.colors.set(color,linear);
    }
    batch.mesh.setColorAt(batch.used++,linear);
  }

  private behindPlayer(g:Game,x:number,y:number,w:number,d:number,height:number) {
    const p=g.player;
    return g.mode!=='demo' && Math.abs(p.x-x)<w/2+p.r && p.y<y+d/2+p.r && p.y>y-height*heightScale/tilt-d/2-p.r;
  }

  private harborParkedPickupCannotCover(g:Game,prop:SceneryProp) {
    const p=g.player;
    if(g.mapId!=='harbor' || g.training || g.activeVehicle || g.ended || p.dead || p.rollT>0 ||
      prop.kind!=='pickup_truck' || !prop.americanRig || prop.x!==1325 || prop.y!==974 ||
      prop.rot!==0 || Math.abs(prop.scale-1.47)>.0001) return false;
    let projection=this.harborPickupFront.get(prop);
    if(projection===undefined) {
      const rig=americanTruck(prop.kind);
      if(!rig) return false;
      projection=Infinity;
      // Front-most projected corner of the actual rigid parts, not the product
      // of the deepest collider point and the highest part at a different Y.
      for(const [,dy,z,,h,depth] of rig.parts) {
        const groundY=prop.y+(dy-depth/2)*prop.scale;
        const top=(z+h/2)*prop.scale;
        projection=Math.min(projection, groundY-top*heightScale/tilt);
      }
      this.harborPickupFront.set(prop,projection);
    }
    // This one-sided proof deliberately leaves a real or uncertain cover fade
    // untouched. The actor's ground ring is not part of its body silhouette.
    return p.y+p.r+.24 < projection;
  }

  // Use one cutaway for both doors, including the threshold where the arch covers the player.
  private openHaunt(g:Game) {
    if (g.mapId !== 'playland' || g.mode === 'demo') return;
    const {x, y} = g.player;
    return g.map.floors.find(f => f.name === '缝影鬼屋' && x >= f.x && y >= f.y &&
      x <= f.x + f.w + (f.wallInset ?? 0) && y <= f.y + f.h + (f.wallInset ?? 0));
  }

  private cover(s: Solid,g:Game) {
    if (s.dead || (g.mapId==='bedroom' && s.kind==='wall') || ['bound','water','tree','container','asset',MILL_GATE_KIND].includes(s.kind)) return;
    const art = PLUSH_ART[g.mapId] ?? PLUSH_ART.island;
    const x=s.x+(s.t===0?s.w/2:0),y=s.y+(s.t===0?s.h/2:0);
    if (s.kind === 'raid_gate') {
      const alpha = this.behindPlayer(g, x, y, s.w, s.h, 80) ? .25 : 1;
      const metal = s.v === 4 ? '#504054' : '#42484b';
      const vertical = s.h > s.w, span = Math.max(s.w, s.h), depth = Math.min(s.w, s.h);
      const rail = (shape: Shape, offset: number, front: number, z: number, w: number, h: number, d: number, color: string) =>
        this.stamp(shape, x + (vertical ? -front : offset), y + (vertical ? offset : front),
          z, w, h, d, color, vertical ? Math.PI / 2 : 0, alpha);
      for (const side of [-1, 1]) {
        rail('block', side * (span / 2 - 5), 0, 41, 10, 82, depth + 4, '#8d7868');
      }
      const cells = Math.max(6, Math.round(span / 17));
      for (let column = 1; column < cells; column++) {
        const dx = (column / cells - .5) * span;
        rail('block', dx, 0, 38, 6, 75, 9, metal);
        rail('crown', dx, 0, 77, 8, 10, 9, '#ad8d5d');
      }
      for (const z of [17, 54, 70]) rail('block', 0, 0, z, span, 6, 11, metal);
      for (const face of [-1, 1]) {
        rail('block', 0, face * 7, 42, 28, 24, 7, '#b89a61');
        rail('block', 0, face * 12, 42, 5, 9, 3, '#574353');
      }
      return;
    }
    if (s.kind === 'train') { this.trainCar(s,g,x,y); return; }
    if (s.kind === 'range_target') {
      this.stamp('block', x, y, 3, 48, 6, 34, '#565e55');
      this.stamp('block', x, y, 17, 5, 29, 5, '#68736a');
      for (const side of [-1, 1]) {
        this.stamp('drum', x, y + side * 2.5, 34, 43, 4, 43, '#f0e8cd', 0, 1, Math.PI / 2);
        this.stamp('drum', x, y + side * 5, 34, 30, 2, 30, '#ba5438', 0, 1, Math.PI / 2);
        this.stamp('drum', x, y + side * 6.5, 34, 13, 1.2, 13, '#f3d68c', 0, 1, Math.PI / 2);
      }
      return;
    }
    if(s.t===1) {
      this.stamp('drum',x,y,9,s.r*2,18,s.r*2,s.kind==='barrel'?'#b9573f':'#786549');
      this.stamp('drum',x,y,14,s.r*2+.5,3,s.r*2+.5,'#4d5148'); return;
    }
    const castle = s.kind === 'castle_wall';
    const wall = s.kind === 'wall' || castle;
    const [fencePost, fenceRail] = FENCE_COLORS[g.mapId];
    const isCargo = s.kind === 'cargo';
    const isSandbag = s.kind === 'sandbag';
    const color = castle ? '#614179' : wall ? art.wall : s.kind === 'fence' ? '#9e9273' : '#818779';
    const haunt = wall && s.w > s.h && g.mapId === 'playland' ? this.openHaunt(g) : undefined;
    const front = haunt && x >= haunt.x && x <= haunt.x+haunt.w && y >= haunt.y+haunt.h && y <= haunt.y+haunt.h+(haunt.wallInset ?? 0);
    const h = front ? 9 : castle ? 68 : wall ? 48 : isCargo ? 36 : isSandbag ? 22 : s.kind === 'rack' ? 25 : s.kind === 'fence' ? 34 : 21;
    this.stamp('block', x + h * .12, y - h * .12, .35, s.w + h * .24, .45, s.h + h * .24, '#35402e', 0, .25);
    const alpha = this.behindPlayer(g, x, y, s.w, s.h, h) ? .2 : 1;
    const angle = s.w >= s.h ? 0 : Math.PI / 2;
    if (s.kind === 'car') {
      this.parkedCover(x, y, s.w >= s.h ? Math.PI / 2 : 0, Math.min(s.w, s.h), Math.max(s.w, s.h), 1, alpha);
      return;
    }
    if (isCargo) {
      this.shippingContainer(x, y, angle, Math.max(s.w, s.h), Math.min(s.w, s.h), h, 0, s.v, alpha);
      return;
    }
    if (isSandbag) {
      this.sandbagWall(x, y, angle, Math.max(s.w, s.h), Math.min(s.w, s.h), h, alpha);
      return;
    }
    if (s.kind === 'rack') {
      const length = Math.max(s.w, s.h), depth = Math.min(s.w, s.h);
      const { top, brace } = STORAGE_RACK_FINISH;
      const shift = Math.min(4.5, length * .1);
      const shelfZ = h * .31;
      const rackPart = (u: number, v: number, z: number, w: number, height: number, d: number, color: string) =>
        this.stamp('block', x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle),
          z, w, height, d, color, angle, alpha);
      if(g.mapId==='foundry' && s.x===1175 && s.y===1550 && s.w===195 && s.h===24){
        // Slag Yard sorting rack: fixed fabric samples, not loose stock or reward boxes.
        // Keep the same solid and translucent depth; all trim stays inside its footprint.
        rackPart(0,-8,13,length,24,5,'#65474b');
        rackPart(0,-.6,5,length-2,7,21,'#664f49');
        rackPart(0,4.7,10,length-2,2.8,13.6,'#ad7653');
        rackPart(0,-6,25.15,length,2.4,10,'#c99867');
        for(const edge of [-94,94]){
          rackPart(edge,1,12.7,5,24.4,18,'#8e624f');
          rackPart(edge,8.5,14,3,20.3,1.3,'#e2b07b');
        }
        for(let i=0;i<4;i++){
          const u=(i-1.5)*44;
          const dye=['#b77f5b','#8a8177','#b58264','#777972'][i];
          rackPart(u,-3.7,15.5,37,13,3,'#7c5353');
          rackPart(u,-1.4,15.5,32,10.3,2,dye);
          rackPart(u,2.2,12,34,3.2,3,'#c59668');
          // Varied low-contrast cast stencils sewn flat into the back, never pull handles.
          const thread=i%2?'#b98e75':'#805a55';
          if(i===0){
            for(const [dx,z,w] of [[-4,15.7,13],[0,18,17],[4,20.2,9]])
              rackPart(u+dx,1.1,z,w,1.7,1.15,thread);
          }else if(i===1){
            for(const [dx,z,w,h] of [[-4,17.3,4,5.2],[2,18.3,4,7],[8,17,4,4.5]])
              rackPart(u+dx,1.1,z,w,h,1.15,thread);
          }else if(i===2){
            rackPart(u-4,1.1,17.4,12,5.7,1.15,thread);
            rackPart(u+5,1.1,17.4,4,2.7,1.15,thread);
          }else{
            rackPart(u-6,1.1,18,5.5,5.5,1.15,thread);
            rackPart(u+3,1.1,18,5.5,5.5,1.15,thread);
          }
          for(const j of [-1,0,1])
            rackPart(u+j*8,4,11.4,4,1.15,.8,'#ead1a7');
          if(i<3)rackPart(u+22,2.5,16,2.1,15,5,'#8b624e');
        }
        return;
      }
      rackPart(0, -depth * .43, h * .52, length, h * .96, depth * .12, 'rack-grid');
      rackPart(0, -depth * .26, h + .6, length, 2.4, depth * .48, top);
      rackPart(0, depth * .095, shelfZ, length, 2.2, depth * .81, 'rack-shelf-edge');
      for (const side of [-1, 1]) rackPart(side * (length / 2 - shift), depth * .25, h / 2, 4, h, depth * .34, brace);
      for (const item of STORAGE_RACK_STOCK) {
        rackPart(item.u * length, item.v * depth, shelfZ + 1.1 + item.height / 2, Math.min(29, length * item.width),
          item.height, depth * item.depth, item.color);
      }
      return;
    }
    this.actorAlpha=alpha;
    this.stamp('block',x,y,h/2,s.w,h,s.h,color,0,alpha);
    this.stamp('block',x,y,h+1,s.w+1,2,s.h+1,castle?'#e0b95e':wall?art.trim:'#b3b29b',0,alpha);
    if (castle) {
      this.stamp('block', x, y, 7, s.w + 3, 14, s.h + 3, '#3f2e51');
      this.stamp('block', x, y, 47, s.w + 2, 3, s.h + 2, '#b78d48');
    }
    if(s.kind==='fence') {
      const alongX=s.w>s.h, length=Math.max(s.w,s.h), count=Math.max(2,Math.floor(length/20));
      for(let i=0;i<=count;i++) {
        const offset=-length/2+length*i/count;
        this.stamp('block',x+(alongX?offset:0),y+(alongX?0:offset),h*.58,alongX?3.5:3,h*1.15,alongX?3:3.5,fencePost);
      }
      for(const z of [h*.35,h*.88])this.stamp('block',x,y,z,alongX?length:4,3,alongX?4:length,fenceRail);
    }
    this.actorAlpha=1;
  }

  private vendingMachine(x: number, y: number, width: number, depth: number, height: number, rot: number, alpha: number, searchable: boolean) {
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const panel = (u: number, v: number, z: number, w: number, h: number, d: number, color: string) =>
      this.stamp('block', x + u * cos - v * sin, y + u * sin + v * cos, z, w, h, d, color, rot, alpha,
        0, 0, undefined, searchable ? 3 : 0);
    const face = depth / 2;
    panel(0, 0, height / 2, width, height, depth, VENDING_FINISH.body);
    panel(-width * .09, face + .35, height * .62, width * .79, height * .58, .8, VENDING_FINISH.frame);
    panel(-width * .09, face + .85, height * .62, width * .73, height * .53, .85, '#213940');
    for (const [i, color] of VENDING_STOCK_COLORS.entries()) {
      panel(width * (-.30 + i * .17), face + 1.3, height * .59, width * .108, height * .24, .8, color);
    }
    if (searchable) {
      panel(-width * .09, face + 1.4, height * .85, width * .65, 2, 1.1, '#d1dfb8');
      panel(width * .34, face + 1, height * .39, width * .16, 3.2, 1.3, '#eac47e');
    } else {
      this.stamp('block', x, y + 1, .42, width + 5, .55, depth + 5, '#393630', rot, .25);
    }
  }

  private shippingContainer(x: number, y: number, angle: number, length: number, depth: number,
    height: number, base: number, variant: number, alpha: number) {
    const { body, rib, frame } = CARGO_FINISHES[Math.abs(variant) % CARGO_FINISHES.length];
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const part = (shape: Shape, u: number, v: number, z: number, w: number, h: number, d: number, color: string) =>
      this.stamp(shape, x + u * cos - v * sin, y + u * sin + v * cos, base + z, w, h, d, color, angle, alpha);

    part('block', 0, 0, height / 2, length - 3, height - 2, depth - 3, body);
    part('block', 0, 0, height - 2, length - 5, 2, depth - 5, body);
    for (const side of [-1, 1]) {
      for (const z of [2, height - 2]) part('block', 0, side * (depth / 2 - 2), z, length, 4, 4, frame);
      for (const end of [-1, 1]) {
        part('block', end * (length / 2 - 2.5), side * (depth / 2 - 2.5), height / 2, 5, height, 5, frame);
      }
    }
    for (const end of [-1, 1]) for (const side of [-1, 1]) {
      const u = end * (length / 2 - 3.5), v = side * (depth / 2 - 3.5);
      part('block', u, v, height - 2, 7, 5, 7, '#667078');
      part('block', u, v, height + .65, 3.1, .55, 3.1, '#313d44');
      part('block', u, v, 3, 7, 6, 7, '#56616a');
    }
    const ribCount = Math.ceil((length - 12) / 8);
    for (let i = 1; i < ribCount; i++) {
      const u = (i / ribCount - .5) * (length - 12);
      for (const side of [-1, 1]) part('block', u, side * (depth / 2 - 1), height / 2, 3, height - 7, 2.5, rib);
      part('block', u, 0, height - .55, 2.6, 1.5, depth - 9, rib);
    }
    for (const end of [-1, 1]) {
      const u = end * (length / 2 - 1);
      for (const z of [2, height - 2]) part('block', u, 0, z, 2, 4, depth, frame);
      part('block', u, 0, height / 2, 2, height - 8, 1.8, frame);
      for (const side of [-1, 1]) {
        const v = side * depth * .25;
        part('block', u + end, v, height / 2, 1.8, height - 8, 1.7, '#b9c1b8');
        part('block', u + end, v - side * 2, height * .39, 2.4, 2.3, 5, '#d2bc83');
      }
    }

    for (const side of [-1, 1]) {
      const spot = side * length * .27;
      part('block', spot, side * (depth / 2 + .35), height * .24, 6, 2.4, .8, '#92533c');
      part('block', spot + 3, side * (depth / 2 + .35), height * .19, 2.6, 3.5, .8, '#764735');
      part('block', -spot, side * (depth / 2 - 6), height + .15, 4, .8, 2.5, '#a16648');
    }

    cargoPatch(part,length,depth,height,variant);
    const badgeWidth = Math.min(39, length * .49);
    // 只做侧面彩绘：顶面盖一枚 logo，俯视下就成了每只箱子顶上的污点。
    // 参考实物橡胶鸭：亮明黄身体、橙扁嘴、纯黑小圆眼（无眼白）。暖褐细描边保留 45° 俯视下的可读性。
    const cream = '#eadbb5', duck = '#ffd21f', duckLit = '#ffe58a', outline = '#c08c1c', bill = '#ff9e2c', eye = '#171717';
    for (const side of [-1, 1]) {
      const face = side * (depth / 2 + .65), v = face + side * 1.55, z = height * .53;
      part('block', 0, face, z, badgeWidth, height * .62, 1.7, frame);
      part('block', 0, face + side, z, badgeWidth - 3, height * .62 - 3, .7, cream);
      // 小黄鸭：浅暖色细描边 → 亮黄身体与大圆头 → 小高光 → 橙扁嘴 → 纯黑眼珠（无眼白）
      part('round', -3.5, v, z - 1.4, 16, 8.6, 1.2, outline);
      part('round', 4.5, v, z + 2.4, 9.2, 8.6, 1.2, outline);
      part('round', -3.5, v + side * .6, z - 1.4, 15, 7.6, 1.2, duck);
      part('round', 4.5, v + side * .6, z + 2.4, 8, 7.6, 1.2, duck);
      part('round', -5.8, v + side * .72, z + .2, 4.6, 1.7, 1.2, duckLit);
      part('round', 9.6, v + side * .6, z + 1.2, 7, 3.1, 1.2, bill);
      part('round', 5.8, v + side * .78, z + 3.9, 2.1, 2.1, 1, eye);
    }
  }

  private sandbagWall(x: number, y: number, angle: number, length: number, depth: number, height: number, alpha: number) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    stampQuiltedBarricade(this.mapId, length, depth, height, (shape,u,v,z,w,h,d,color) =>
      this.stamp(shape,x+u*cos-v*sin,y+u*sin+v*cos,z,w,h,d,color,angle,alpha));
  }

  private plushBodyPaint(kind: keyof typeof TOY_COATS, original: string | undefined, wreck: boolean) {
    if (wreck) return '#514d47';
    const base = TOY_COATS[kind].base;
    return original ? this.tintToward(original, base, .75) : base;
  }

  private parkedCover(x: number, y: number, rot: number, width: number, length: number, scale: number, alpha: number) {
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const vertical = Math.min(scale, 46 / 33);
    const part = (shape: Shape, u: number, v: number, z: number, w: number, h: number, d: number, color: string) =>
      this.stamp(shape, x + u * width * cos - v * length * sin, y + u * width * sin + v * length * cos,
        z * vertical, w * width, h * vertical, d * length, color, rot, alpha);
    for (const side of [-1, 1]) {
      for (const ax of [-.31, .31]) part('drum', side * .51, ax, 7, .34, 12, .27, '#262b2e');
      part('block', side * .29, -.46, 17, .19, 4, .065, '#f3e3ae');
      part('block', side * .33, .46, 15, .12, 3.5, .06, '#b85847');
      part('block', side * .426, -.07, 26, .025, 7, .24, '#698995');
    }
    part('block', 0, 0, 14.5, 1, 14, .89, '#d7934f');
    part('block', 0, -.07, 25.5, .85, 11, .37, '#37717a');
    part('block', 0, -.263, 26, .75, 7, .028, '#789aa5');
    part('block', 0, .12, 26, .72, 7, .028, '#4e6c78');
    part('block', 0, -.07, 31.1, .87, 2.6, .39, '#5a9a9e');
    coverCarPatch(part);
  }

  /** Rail solids reuse the reference boxcar asset; long spans become coupled cars. */
  private trainCar(s: Solid, g: Game, x: number, y: number) {
    this.actorAlpha = this.behindPlayer(g, x, y, s.w, s.h, 42) ? .2 : 1;
    const rot = s.w >= s.h ? 0 : Math.PI / 2;
    const len = Math.max(s.w, s.h), width = Math.min(s.w, s.h);
    const count = Math.max(1, Math.round(len / 150));
    const gap = 8;
    const scale = Math.min(len / (count * 166 + (count - 1) * gap), width / 42);
    const liveries = ['#825344', '#3f6573', '#556447', '#8a5a3c'];
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * (166 * scale + gap);
      this.lowPolyProp({
        kind: i % 2 ? 'freight_flatcar' : 'freight_boxcar',
        x: x + offset * Math.cos(rot), y: y + offset * Math.sin(rot),
        rot, scale, paint: liveries[(Math.abs(Math.round(s.v)) + i) % liveries.length],
      });
    }
    this.actorAlpha = 1;
  }

  private lowPolyProp(prop: SceneryProp, vehicle?: Vehicle, openPyramidPortal = false, hover?: ApacheAttitude, bedroomCutaway = false, garlandAge = -1, saddleBellAge = -1, wishButtonAge = -1, reefLit = false, millBranchPhase = 0) {
    const {x,y,scale,rot,kind}=prop;
    const altitude = vehicle?.altitude ?? 0;
    const cos = Math.cos(rot), sin = Math.sin(rot);
    let assembly = rot, pivotX = 0, pivotY = 0;
    let cosAssembly = cos, sinAssembly = sin, originX = x, originY = y;
    const aimTurret = (dx: number, dy: number) => {
      if (!vehicle) return;
      pivotX = dx; pivotY = dy;
      assembly = vehicle.aim + Math.PI;
      cosAssembly = Math.cos(assembly);
      sinAssembly = Math.sin(assembly);
      originX = x + scale * (dx * cos - dy * sin);
      originY = y + scale * (dx * sin + dy * cos);
    };
    const block=(dx:number,dy:number,z:number,w:number,h:number,d:number,color:string,angle=rot)=>
      this.stamp('block',x+dx*cos-dy*sin,y+dx*sin+dy*cos,z,w*scale,h*scale,d*scale,color,angle);
    const part = (shape: Shape, dx: number, dy: number, z: number, w: number, h: number, d: number, color: string, pitch = 0, opacity = 1, roll = 0, yaw = 0) => {
      const localX = dx - pivotX, localY = dy - pivotY;
      if (hover) {
        const p = hover.point.set(scale * (localX * cosAssembly - localY * sinAssembly),
          (z - 27) * scale, scale * (localX * sinAssembly + localY * cosAssembly));
        p.applyQuaternion(hover.tilt).add(hover.offset);
        this.stamp(shape, originX + p.x, originY + p.z, altitude + 27 * scale + p.y,
          w * scale, h * scale, d * scale, color, assembly + yaw, this.actorAlpha * opacity, pitch, roll, hover.tilt);
        return;
      }
      this.stamp(shape, originX + scale * (localX * cosAssembly - localY * sinAssembly),
        originY + scale * (localX * sinAssembly + localY * cosAssembly),
        z * scale + altitude, w * scale, h * scale, d * scale, color, assembly + yaw, this.actorAlpha * opacity, pitch, roll);
    };
    const contactShadow = (w: number, d: number) =>
      this.softShadow(x, y, w * scale * 1.18, d * scale * 1.18, .4, rot);
    if (this.mapId === 'outpost' && stampOutpostProp(kind, part, contactShadow)) return;
    if (this.mapId === 'skerries' && drawSkerriesBeachProp(kind,part,contactShadow)) return;
    if (this.mapId === 'skerries' && kind.startsWith('aviation_') &&
      drawAviationIslandProp(kind,part,contactShadow,this.bedroomReducedMotion?.matches ? 0 : this.animT)) return;
    if (this.mapId === 'skerries' && drawReefProp(kind, part, contactShadow, reefLit)) {
      if (kind === 'reef_survey_lamp' && reefLit)
        this.stampGlow('round',x,y,63*scale,31*scale,30*scale,31*scale,'#ffe29d',0,.24*this.actorAlpha);
      return;
    }
    if (drawCoastProp(this.mapId,kind,prop,part,block,contactShadow)) return;
    if (kind.startsWith('mill_branch_') && stampMillBranch(kind,part,contactShadow,millBranchPhase,
      this.bedroomReducedMotion?.matches ? 0 : this.animT)) return;
    if (drawRuralProp(this.mapId, kind, x, y, part, contactShadow)) return;
    if (drawR5IndustryProp(this.mapId, kind, part, contactShadow, this.animT)) return;
    if (this.mapId === 'hatchery' && stampHatcheryRoseGarden(kind,part)) return;
    if (drawFantasyProp(this.mapId, prop, part, contactShadow, this.animT)) return;
    if (this.mapId === 'skerries' && drawSkerriesProp(kind, prop, part, contactShadow)) {
      if (kind === 'harbor_beacon') this.stampGlow('round',x,y,157.5*scale,33.5*scale,16*scale,33.5*scale,'#ef963d',0,.17);
      return;
    }
    if ((this.mapId === 'playland' || kind === 'plush_carousel')
      && drawPlaylandRideArt(kind, part, contactShadow, this.mapId === 'playland' ? this.scenicRideT : this.animT, 126 * scale * this.viewZoom >= 300)) return;
    if (ART_PASS >= 11 && stampCivicR11(this.mapId, kind, part)) {
      if (kind === 'street_lamp') this.stampGlow('disc',x+10*scale,y,54*scale,15*scale,6,15*scale,'#ffe9a8',rot,.65);
      return;
    }
    if(kind.startsWith('bedroom_')) {
      const corner = drawChristmasCorner(kind,part,contactShadow);
      if (corner || drawBedroom(kind,part,bedroomCutaway,x)) {
        if (corner || !bedroomCutaway) bedroomCompanionVignette(kind,x,y,this.animT,part);
        return;
      }
    }
    if (ART_PASS >= 9 && stampR9Understory(this.mapId,kind,x,y,scale,this.viewZoom,part,contactShadow)) return;
    if (kind==='park_flowerbed'||kind==='park_garden_shrub'||kind==='park_garden_tree') {
      const draw=(shape:'plushPanel'|'plushRound'|'smooth'|'block'|'drum',dx:number,dy:number,z:number,w:number,h:number,d:number,col:string,roll=0)=>part(shape,dx,dy,z,w,h,d,col,0,1,roll);
      const seed=Math.abs(Math.round(x*7+y*13));
      if(kind==='park_flowerbed')parkPlanter(draw,seed);
      else {
        const tall=kind==='park_garden_tree';
        contactShadow(tall?54:41,tall?39:27);
        parkGarden(draw,tall,seed);
      }
      return;
    }
    if (kind === 'park_ghost_portal') {
      // The opening sits over the existing 104-unit door gap. Teeth and lips are visual only.
      const skin='#50305e', lips='#995482', inside='#2a1e41';
      for (const k of [-1,1]) {
        part('plushRound',k*95,0,31,88,62,61,skin);
        part('plushRound',k*72,9,45,32,88,37,lips);
        part('plushRound',k*93,24,58,14,15,13,'#a7695e');
        part('smooth',k*93,32,59,7,10,5,'#ffca83');
        part('smooth',k*78,16,25,14,44,13,inside);
        for (let h=0;h<4;h++) part('block',k*(102+h*4),27,19+h*8,7,2,3,'#dc9abb',0,1,k*.55);
      }
      const arch = [[-76,57],[-61,82],[-38,101],[-10,110],[17,106],[45,96],[65,79],[76,57]];
      for (const [dx,z] of arch) {
        part('plushRound',dx,8,z,45,29,41,lips);
        part('smooth',dx,27,z+8,13,2.8,2.8,'#e4abc2',0,1,-dx*.012);
      }
      for (const [dx,z] of [[-48,81],[-25,94],[-1,98],[26,93],[52,78]]) {
        part('pine',dx,20,z,16,26,18,'#e9d9b9',Math.PI);
      }
      return;
    }
    if (kind === 'park_roller_coaster') {
      const rideStamp=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,col:string,yaw:number,slope=0)=>
        this.stamp(shape,x+(dx*cos-dy*sin)*scale,y+(dx*sin+dy*cos)*scale,z*scale,
          w*scale,h*scale,d*scale,col,rot+yaw,this.actorAlpha,0,slope);
      drawParkCoasterArt(rideStamp,contactShadow,this.scenicRideT,scale*this.viewZoom>=1.78);
      return;
    }
    if (kind === 'park_flying_swing') {
      const rim='#bd789e', cream='#ffdfaf', teal='#76aaa9', gold='#f5b95f';
      const t=this.scenicRideT, spin=t*1.27, count=8;
      const swingPart=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,col:string,yaw:number,roll=0)=>
        this.stamp(shape,x+(dx*cos-dy*sin)*scale,y+(dx*sin+dy*cos)*scale,z*scale,
          w*scale,h*scale,d*scale,col,rot+yaw,this.actorAlpha,0,roll);
      contactShadow(152,152);
      part('drum',0,0,6,152,12,152,rim);
      part('drum',0,0,13,143,6,143,cream);
      part('drum',0,0,70,16,112,16,teal);
      for(let i=0;i<4;i++) part('drum',0,0,29+i*21,19,7,19,cream);
      part('plushRound',0,0,137,106,32,106,rim);
      part('plushRound',0,0,151,39,20,39,'#eab07f');
      part('drum',0,0,162,13,8,13,cream);
      part('plushRound',0,0,167,12,11,12,gold);
      for(let i=0;i<count;i++){
        const a=spin+i*TAU/count, u=Math.cos(a),v=Math.sin(a);
        const model=i%2===0?'#b66f9f':'#ffe1bd';
        const lean=.39+.072*Math.sin(t*2.15+i*1.4), rope=52;
        const reach=rope*Math.sin(lean), z=125-rope*Math.cos(lean);
        const cx=(48+reach)*u, cy=(48+reach)*v;
        swingPart('plushRound',41*u,41*v,136,28,22,35,model,a,-.16);
        swingPart('plushRound',53*u,53*v,126,10,8,12,gold,a);
        for (const side of [-1,1]){
          const off=side*5.4;
          swingPart('block',(48+reach/2)*u-off*v,(48+reach/2)*v+off*u,(125+z)/2,
            1.7,rope,1.7,'#a77c67',a,lean);
        }
        swingPart('plushPanel',cx,cy,z,13,5,17,i%2===0?teal:rim,a);
        swingPart('plushPanel',cx+5*u,cy+5*v,z+5,4,13,17,i%2===0?teal:rim,a);
        swingPart('round',cx+4*u,cy+4*v,z+7,5,6,8,cream,a);
      }
      return;
    }
    if (kind === 'harbor_freighter') {
      part('smooth',0,0,31,478,43,140,'#354e58');
      part('smooth',0,0,38,472,22,135,'#a35e47');
      part('smooth',0,0,53,450,23,119,'#b9a783');
      part('block',-123,0,78,85,47,79,'#e0d6b6');
      part('block',-134,0,103,66,25,72,'#c5cbb9');
      part('block',-109,0,107,26,11,58,'#415e66');
      for (const dx of [-177,-154]) {
        part('drum',dx,9,113,17,45,17,'#9a6451');
        part('drum',dx,9,137,20,7,20,'#403d39');
      }
      const cargo=['#b17859','#62868c','#caab69','#8c785e'];
      for (let i=0;i<4;i++) for (const dy of [-23,23]) {
        const dx=-57+i*62;
        part('block',dx,dy,69,57,28,40,cargo[(i+(dy>0?1:0))%cargo.length]);
        for (const line of [-17,0,17]) part('block',dx+line,dy,84,2,3,39,'#dfc99e');
      }
      for (const dy of [-59,59]) part('block',40,dy,58,274,4,5,'#f0dbb1');
      block(-126,74,25,78,4,3,'#d5c299',1.3);
      block(156,72,25,74,4,3,'#d5c299',1.88);
      return;
    }
    if (kind === 'harbor_beacon') {
      part('drum',0,0,9,63,18,63,'#897b63');
      for (let i=0;i<5;i++) part('drum',0,0,26+i*24,45-i*3,25,45-i*3,i%2?'#d8c3a0':'#9d594c');
      part('drum',0,0,145,42,13,42,'#574b43');
      part('drum',0,0,159,28,21,28,'#ffd989');
      for(let i=0;i<6;i++) part('block',16*Math.cos(i*Math.PI/3),16*Math.sin(i*Math.PI/3),159,3,23,3,'#5a4340');
      // Keep the Harbor lens bright, but below the roof lip (z=166.5).
      this.stampGlow('round',x,y,157*scale,32*scale,15*scale,32*scale,'#ffc458',0,.38);
      part('plushCone',0,0,179,42,25,42,'#a3604c');
      return;
    }
    if (kind === 'harbor_gantry') {
      for (const dx of [-113,113]) for (const dy of [-45,45]) {
        part('block',dx,dy,74,17,148,18,'#bd894e');
        part('block',dx,dy,7,29,14,29,'#655e51');
      }
      for (const dy of [-45,45]) part('block',0,dy,143,256,20,20,'#cc9e60');
      part('block',28,0,133,31,20,106,'#776751');
      part('block',28,0,101,4,58,4,'#594b41');
      part('block',28,0,64,30,14,18,'#d5ae74');
      return;
    }
    if (kind === 'plant_stack') {
      part('drum',0,0,11,67,22,67,'#928171');
      part('drum',0,0,86,47,151,47,'#a57261');
      for (const z of [62,105,145]) part('drum',0,0,z,51,11,51,'#d7ad82');
      part('drum',0,0,162,55,13,55,'#635449');
      for (let i=0;i<4;i++) {
        const f=(this.animT*.24+i/4)%1;
        part('smooth',32*f,-12*f,172+83*f,24+31*f,19+24*f,24+31*f,'#7e7e78',0,.39*(1-f));
      }
      return;
    }
    if (kind === 'plant_console') {
      part('block',0,0,16,74,32,39,'#675a4a');
      part('block',0,-6,35,79,25,29,'#8b7e62');
      part('block',0,8,47,62,10,7,'#355a57');
      for (const dx of [-24,0,24]) part('block',dx,12,49,14,5,5,'#a0d4b1');
      for (const dx of [-22,-11,0,11,22]) part('block',dx,14,36,6,4,8,dx===0?'#c38561':'#d2be91');
      return;
    }
    if (kind === 'factory_conveyor') {
      contactShadow(144, 48);
      for (const dx of [-56, 0, 56]) {
        for (const dy of [-15, 15]) part('block', dx, dy, 13, 9, 26, 11, '#63524b');
      }
      part('block', 0, 0, 28, 144, 13, 45, '#63544e');
      for (let dx = -64; dx <= 64; dx += 16) part('block', dx, 0, 35, 12, 5, 34, '#a9a095');
      for (const dy of [-20, 20]) part('block', 0, dy, 38, 140, 8, 7, '#cea561');
      for (const dx of [-47, 23, 48]) part('block', dx, 0, 44, 16, 14, 22, '#9e6750');
      return;
    }
    if (kind === 'factory_press') {
      contactShadow(88, 70);
      part('block', 0, 0, 9, 88, 18, 70, '#695a50');
      for (const dx of [-34, 34]) part('block', dx, 0, 48, 17, 80, 59, '#987660');
      part('block', 0, 0, 89, 86, 20, 60, '#bd845a');
      part('drum', 0, -5, 65, 24, 34, 24, '#b6a996');
      part('block', 0, -4, 47, 32, 11, 35, '#70645a');
      part('block', 0, 4, 28, 49, 14, 49, '#8b8880');
      for (const dx of [-28, -14, 0, 14, 28]) part('block', dx, 30, 90, 7, 7, 3, '#e5c38e', 0, 1, -.4);
      return;
    }
    if (kind === 'factory_switchboard') {
      contactShadow(68, 44);
      part('block', 0, 0, 34, 65, 68, 35, '#625f52');
      part('block', 0, 18, 44, 60, 39, 7, '#9a876b');
      for (const dx of [-17, 17]) {
        part('round', dx, 22, 54, 17, 15, 5, '#d8c39e');
        part('block', dx, 25, 54, 2, 10, 2, '#584e43', 0, 1, .45);
      }
      for (const dx of [-21, -7, 7, 21]) part('round', dx, 23, 34, 6, 6, 5, dx > 0 ? '#ad6555' : '#92a781');
      return;
    }
    if (kind === 'pyramid_portal') {
      if (!openPyramidPortal) part('block',0,-18,44,116,88,5,'#473628');
      for (const dx of [-65,65]) {
        part('block',dx,0,42,22,84,25,'#cba166');
        part('block',dx,13,44,6,67,3,'#e9d687');
      }
      part('block',0,0,87,151,21,28,'#d9af72');
      for (const dx of [-45,-23,0,23,45]) part('block',dx,15,89,9,8,3,'#78a398');
      for (let i=0;i<3;i++) part('block',0,19+12*i,3-i*.5,130+6*i,5-i,12,'#b89061');
      return;
    }
    if (kind === 'pyramid_plush') {
      const width=168, height=123;
      contactShadow(width,width);
      part('squarePyramid',0,0,height/2,width,height,width,'#ce9e65');
      for(let row=0; row<7; row++) {
        const z=8+row*14, span=width*(1-z/height);
        for(const side of [-1,1]) {
          part('block',0,side*span/2,z,span,1.5,2,'#a77a4d');
          part('block',side*span/2,0,z,2,1.5,span,'#b68a56');
          for(let i=-2;i<=2;i++) part('block',i*span*.18,side*(span/2-2),z+4,1.1,7,2,'#e3b77f');
        }
      }
      part('squarePyramid',0,0,height-8,23,17,23,'#efc453');
      return;
    }
    if (kind === 'desert_market') {
      part('block',0,0,43,124,6,68,'#b66d58');
      for(let stripe=-2;stripe<=2;stripe++) part('block',stripe*23,0,47,13,3,69,'#ecce99');
      for(const xx of [-52,52]) for(const yy of [-25,25]) part('drum',xx,yy,20,5,40,5,'#755346');
      part('block',0,11,18,96,7,32,'#9d6b4f');
      for(const [i,col] of ['#c77a46','#d4a45d','#9e9b5f','#c78465'].entries()) {
        part('round',i*22-36,12,29,15,19,15,col);
        part('drum',i*22-36,12,37,8,4,8,'#efc890');
      }
      part('block',-26,-17,8,48,3,20,'#9a6171');
      return;
    }
    if (kind === 'obelisk_plush') {
      part('block',0,0,4,36,8,36,'#c48f5c');
      part('block',0,0,39,21,64,21,'#d7af7c');
      part('squarePyramid',0,0,75,22,13,22,'#e8c677');
      for(let i=0;i<5;i++) part('block',i%2?2:-3,11,18+i*9,5,3,1.5,'#87644b');
      return;
    }
    if(this.mapId==='spool' && (kind==='cropBed' || kind==='spool_bloom' || kind==='spool_tower')){
      meadowProp(part,contactShadow,kind,x,y,this.animT);
      return;
    }
    if(kind==='cropBed'){
      const flowers=x>1300;
      for(let j=-1;j<=1;j++){
        part('block',0,j*31,2,178,5,29,flowers?(j?'#639344':'#74a844'):(j?'#bc793c':'#cf9047'));
        for(let i=-3;i<=3;i++){
          const h=12+4*Math.cos(i*3+j+x);
          part('bud',i*25,j*31,h,29,h*2,26,flowers?'#599040':'#ecb036');
          part('bud',i*25+3,j*31,h*2,21,16,20,flowers?['#f45973','#ffc642','#b788ee','#fff4d9'][Math.floor(y/126)%4]:'#ffdb64');
          if(flowers)part('bud',i*25+3,j*31,h*2+7,9,7,9,'#ffd97a');
        }
      }
      return;
    }
    if(kind==='silo'){
      contactShadow(122,122);
      part('drum',0,0,87,101,174,101,'#ffdf9a');
      for(const h of [9,52,96,140,171])part('drum',0,0,h,106,9,106,'#c8623d');
      part('round',0,0,177,112,73,112,'#427f80');
      for(const dx of [-11,11])block(dx,53,90,5,175,5,'#734e40');
      for(let i=1;i<=9;i++)block(0,54,i*18,26,4,5,'#fff0ca');
      return;
    }
    if(kind==='farmCart'){
      contactShadow(138,84);
      block(0,0,34,110,40,51,'#d84637');block(-27,0,68,48,45,48,'#84c9d1');
      block(-27,0,94,61,9,60,'#f9e4b6');block(30,12,69,9,50,9,'#524340');
      for(const side of [-1,1])for(const dx of [-37,42]){
        const r=dx<0?30:21;
        part('drum',dx,side*31,r,r*2,17,r*2,'#44383b',Math.PI/2);
        part('drum',dx,side*40,r,r,6,r,'#ffbd42',Math.PI/2);
        block(55,side*16,43,8,12,12,'#ffe595');
      }
      return;
    }
    if(kind==='coop'||kind==='apiary'){
      const k=kind==='coop'?2:1;
      contactShadow(60*k,44*k);
      for(let i=0;i<4;i++)block(0,0,7+13*i,49*k,14,36*k,i%2?'#edac40':'#ffe095');
      block(0,18*k,20,15*k,16*k,5,'#613c32');
      for(const s of [-1,1])part('block',0,s*10*k,51+4*k,57*k,9,26*k,k===2?'#c74b35':'#478e86',s*.42);
      if(k===2)part('round',0,35,19,24,30,22,'#fff4da');
      return;
    }
    if(kind==='trellis'){
      const side=x<1650?1:-1;
      contactShadow(45,44);
      for(const dy of [-14,14])block(0,dy,65,10,130,10,'#fff1c5');
      for(let i=0;i<=6;i++){
        const a=i*Math.PI/12,dx=side*91*(1-Math.cos(a)),z=125+58*Math.sin(a);
        part('round',dx,0,z,34,31,45,'#49844a');
        part('round',dx,18,z+7,20,20,20,i%2?'#f96a79':'#ffc971');
      }
      return;
    }
    if(kind==='spool_tower'){
      contactShadow(122,114);
      for(const z of [10,139]) {
        part('drum',0,0,z,116,20,116,'#b47150');
        part('drum',0,0,z+7,113,9,113,'#ffe1a6');
      }
      for(let i=0;i<10;i++)part('drum',0,0,25+i*11,97-(i%3)*2,14,97-(i%3)*2,i%3===1?'#ffe4ca':scale>1?'#ed887f':'#678bc3');
      part('drum',0,0,153,37,10,37,'#955e4f');
      part('drum',0,0,159,21,4,21,'#553c41');
      return;
    }
    if(kind==='spool_bloom'){
      contactShadow(74,70);
      part('drum',0,0,7,73,14,73,'#468979');
      part('drum',0,0,36,13,60,13,'#477760');
      for(let i=0;i<8;i++)part('smooth',28*Math.cos(i*.785),28*Math.sin(i*.785),65,29,22,29,x%3?'#fff1c6':'#f6a597');
      part('drum',0,0,75,40,15,40,'#efa536');
      for(const u of [-7,7])for(const v of [-7,7])part('round',u,v,83,7,4,7,'#965740');
      return;
    }
    const sweets = ['#ef8298','#ffd17a','#8ccdc2','#baa0df','#fff0cc'];
    if (kind==='park_wishing_pool'||kind==='park_teacup'||kind==='park_ribbon_tree'||kind==='park_popcorn'||kind==='park_macaron'||kind==='park_bell') {
      contactShadow(66,52);
      part('drum',0,0,5,62,10,56,'#b07389');
      part('drum',0,0,11,60,6,54,sweets[4]);
      if(kind==='park_wishing_pool'){
        stampPlaylandWishWell(part, this.mapId==='playland'&&x===810&&y===864 ? wishButtonAge : -1);
      } else if(kind==='park_teacup'){
        part('smooth',20,0,32,27,24,10,sweets[1]);
        part('smooth',-4,0,31,49,39,49,sweets[3]);
        part('drum',-4,0,44,52,7,52,sweets[4]);
        part('drum',-4,0,48,44,3,44,'#a96750');
        for(const x of [-12,3,10])part('plushBlock',x,0,51,9,7,9,sweets[4]);
      } else if(kind==='park_ribbon_tree'){
        for(let i=-2;i<=2;i++){
          part('block',i*6,0,39,2,62,2,sweets[4],0,1,-i*.19);
          part('smooth',i*12,i%2*10,72-Math.abs(i)*7,24,32,24,sweets[i+2]);
          part('smooth',i*12-4,i%2*10+10,79-Math.abs(i)*7,5,8,4,sweets[4]);
        }
        for(const i of [-1,1])part('smooth',i*9,6,25,21,14,12,sweets[0]);
      } else if(kind==='park_popcorn'){
        part('plushBlock',0,0,33,45,40,37,sweets[0]);
        for(const i of [-16,0,16])part('plushBlock',i,18,33,7,39,4,sweets[4]);
        for(let i=0;i<15;i++)part('smooth',i%5*10-20,Math.floor(i/5)*12-12,54+i%3*4,16,16,17,sweets[i%2?1:4]);
      } else if(kind==='park_macaron'){
        for(let i=0;i<3;i++)for(const d of [-1,0,1])part('drum',i%2*6-3,0,24+i*19+d*6,49,7,46,sweets[d?i:4]);
        part('round',0,0,82,14,14,14,'#db4561');
      } else {
        for(const i of [-1,1])part('drum',i*23,0,41,8,60,8,sweets[2]);
        part('plushBlock',0,0,72,61,11,16,sweets[0]);
        part('smooth',0,0,51,33,40,33,sweets[1]);
        part('drum',0,0,39,39,8,39,'#efa146');
        part('round',0,0,31,11,11,11,'#976052');
      }
      return;
    }
    if (kind === 'oasis_tent' || kind === 'candy_stand') {
      if(kind==='candy_stand')for(const i of [-1,1]){
        part('block',i*20,0,42,4,50,4,sweets[4]);
        part('smooth',i*20,0,69,24,24,10,sweets[i+1]);
        part('smooth',i*20,5,69,13,13,5,sweets[4]);
      }
      const width = kind === 'oasis_tent' ? 84 : 54;
      const depth = width * .75;
      const palette = kind === 'oasis_tent' ? ['#aa6355','#cf8770','#eedbb5'] : ['#a47798','#e0a3ad','#f4d7bc'];
      contactShadow(width,depth);
      for (let i=0;i<4;i++) {
        const fraction = 1 - i * .205, h = 12;
        part('block',0,0,h*(i+.5),width*fraction,h+1,depth*fraction,palette[i%3]);
        for (let stitch=-2;stitch<=2;stitch++)
          part('smooth',stitch*width*fraction/7,depth*fraction/2,h*(i+.74),5,1.4,1.7,'#f7dfb3');
      }
      return;
    }
    if (kind === 'sand_dune_plush') {
      contactShadow(172, 82);
      part('smooth', 0, 0, .55, 184, 54, 88, '#dfaf72');
      for (let i = -8; i <= 8; i++) {
        const u = i / 10;
        const dy = sandDuneSeamY(u);
        const z = .55 + 27 * Math.sqrt(1 - u * u - (dy / 44) ** 2);
        part('smooth', 92 * u, dy, z + .65, 5.5, 2.2, 2.4, '#f7deb0');
      }
      return;
    }
    if (kind === 'cactus_plush' || kind === 'palm_plush') {
      const cactus=kind==='cactus_plush';
      part('smooth',0,0,25,16,52,17,cactus?'#70945c':'#af8559');
      if (cactus) for (const side of [-1,1]) {
        part('smooth',side*11,0,21+side*4,26,10,9,'#8aaa65');
        part('smooth',side*20,0,28+side*4,9,20,9,'#8aaa65');
      } else for(let n=0;n<6;n++) {
        const a=n*Math.PI/3;
        part('smooth',Math.cos(a)*21,Math.sin(a)*21,52,33,8,23,n%2?'#7caa60':'#5d8a50');
      }
      return;
    }
    if (kind === 'park_sky_tower') {
      contactShadow(150,150);
      part('drum',0,0,8,140,16,140,'#9174ac');
      part('drum',0,0,18,128,8,128,sweets[4]);
      part('drum',0,0,114,38,190,38,'#66b8b4');
      for(let i=0;i<5;i++) part('drum',0,0,40+i*33,41,9,41,sweets[4]);
      // Panoramic cabin with a scalloped cap and stitched window dividers.
      part('smooth',0,0,196,150,43,150,sweets[1]);
      part('drum',0,0,221,122,41,122,'#436582');
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6, u=Math.cos(a), v=Math.sin(a);
        part('block',60*u,60*v,221,7,41,7,sweets[4]);
        part('smooth',45*u,45*v,245,56,33,56,i%2?sweets[0]:sweets[4]);
        part('round',65*u,65*v,202,8,8,8,sweets[4]);
      }
      part('smooth',0,0,254,110,35,110,sweets[0]);
      part('drum',0,0,280,6,38,6,sweets[4]);
      part('smooth',0,0,300,23,23,23,sweets[1]);
      return;
    }
    if (kind === 'park_pendulum' || kind === 'park_pirate_ship') {
      const ship=kind==='park_pirate_ship', width=ship?296:186;
      const cream=sweets[4], gold=sweets[1], trim=ship?'#578ba1':'#9875b5';
      const beam=(x1:number,z1:number,x2:number,z2:number,v:number,r:number,c:string)=>
        part('block',(x1+x2)/2,v,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),r,r,c,0,1,Math.atan2(z2-z1,x2-x1));
      contactShadow(width,122);
      part('block',0,0,8,width,16,120,trim);
      part('block',0,0,17,width-10,6,110,cream);
      for(let i=ship?-8:-6;i<=(ship?8:6);i++) part('round',i*14,60,9,8,6,6,gold);
      const pivot=0;
      for(const side of [-1,1]){
        beam(pivot+side*77,20,pivot,202,-36,17,trim);
        part('smooth',pivot+side*77,-36,24,36,23,36,gold);
      }
      part('horizontalDrum',pivot,0,202,31,31,112,trim);
      part('round',pivot,57,202,30,30,14,gold);
      // Keep the base, braces and axle at rest. Rotate every suspended piece
      // (both its centre and its local roll) about that same fixed axle.
      const swing=ship ? .22*Math.sin(this.scenicRideT*2*Math.PI/6.6+1.15)
        : .54*Math.sin(this.scenicRideT*2*Math.PI/5.2+.45);
      const swingCos=Math.cos(swing), swingSin=Math.sin(swing);
      const movingPart: typeof part = (shape, px, py, pz, w, h, d, color, pitch=0, opacity=1, roll=0) => {
        const dx=px-pivot, dz=pz-202;
        part(shape,pivot+dx*swingCos-dz*swingSin,py,202+dx*swingSin+dz*swingCos,
          w,h,d,color,pitch,opacity,roll+swing);
      };
      const movingBeam: typeof beam = (x1,z1,x2,z2,v,r,c) =>
        movingPart('block',(x1+x2)/2,v,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),r,r,c,0,1,Math.atan2(z2-z1,x2-x1));
      if(ship){
        for(const side of [-1,1]){
          movingBeam(0,202,side*102,92,-10,9,gold);
          movingBeam(side*70,62,side*131,95,10,34,'#ac575e');
          movingBeam(side*70,78,side*136,113,10,9,gold);
          movingPart('smooth',side*134,10,113,26,26,52,gold);
        }
        movingPart('smooth',0,10,60,245,68,85,'#b85765');
        movingPart('block',0,10,80,166,10,80,gold);
        for(let i=-3;i<=3;i++){
          movingPart('horizontalDrum',i*23,46,60,17,17,13,cream);
          movingPart('horizontalDrum',i*23,54,60,11,11,5,'#494263');
        }
        movingPart('drum',0,13,140,8,120,8,'#905465');
        movingPart('block',0,19,133,82,62,10,'#494263');
        movingPart('round',0,26,138,35,31,8,cream);
        movingPart('block',0,26,123,20,11,6,cream);
        for(const side of [-1,1]) movingPart('round',side*7,30,139,8,10,4,'#494263');
        movingPart('block',22,13,184,44,18,8,sweets[0]);
      } else {
        // A centered vertical arm defines a true zero angle. The complete rig is
        // rotated at map placement, so its visual and swept footprint axes agree.
        movingBeam(pivot,202,pivot,101,0,20,sweets[0]);
        movingBeam(pivot,202,pivot,101,12,6,cream);
        movingPart('horizontalDrum',pivot,0,101,78,78,34,trim);
        const spin=this.scenicRideT*.56;
        for(let i=0;i<10;i++){
          const a=i*TAU/10+spin;
          movingPart('plushPanel',pivot+37*Math.cos(a),0,101+37*Math.sin(a),16,17,33,sweets[i%4],0,1,a);
        }
        for(const side of [-1,1]){
          movingPart('horizontalDrum',pivot,side*21,101,50,50,11,cream);
          movingPart('smooth',pivot,side*28,101,33,33,13,gold);
        }
      }
      return;
    }
    if (kind === 'plush_ferris') {
      const radius=88, center=110;
      contactShadow(184, 42);
      for(let i=0;i<12;i++)part('smooth',80*Math.cos(i*Math.PI/6),7,110+80*Math.sin(i*Math.PI/6),7,7,6,sweets[i%5]);
      part('block',0,0,7,184,13,42,'#a67e9f');
      for(const side of [-1,1]) for(let j=0;j<9;j++) {
        const t=j/8;
        part('smooth',side*(55-55*t),-9,12+center*t,13,17,12,'#d8bd91');
      }
      for(let j=0;j<48;j++) {
        const a=j*Math.PI/24;
        part('smooth',Math.cos(a)*radius,0,center+Math.sin(a)*radius,12,12,8,j%4?'#ede1be':'#e2a6ae');
      }
      const motion=this.scenicRideT*.19;
      for(let seat=0;seat<8;seat++) {
        const a=motion+seat*Math.PI/4;
        for(let j=1;j<8;j++) {
          const distance=radius*j/8;
          part('smooth',Math.cos(a)*distance,0,center+Math.sin(a)*distance,12,11,5,'#bd8db1');
        }
        const dx=Math.cos(a)*radius,z=center+Math.sin(a)*radius;
        part('block',dx,0,z-4,4,13,4,'#d0a67b');
        part('block',dx,0,z-18,24,17,19,['#d08792','#9ab7a3','#e5b877','#a496bd'][seat%4]);
        part('block',dx,0,z-12,24,3,19,'#f6dbb7');
      }
      part('round',0,0,center,24,24,13,'#dbad75');
      return;
    }
    if (kind === 'park_welcome_sign') {
      contactShadow(152, 32);
      stampPlaylandWelcome(part);
      if (this.actorAlpha > .5) this.stampMark(x-11.4*scale*sin,y+11.4*scale*cos,55*scale,142*scale,36*scale,rot,'park');
      return;
    }
    if (kind === 'park_icecream_cart') {
      contactShadow(123,55);
      part('block',0,0,21,105,33,48,'#d887a2');
      part('block',0,0,31,105,8,48,'#f5d5a0');
      part('block',-49,0,29,22,15,41,'#9ec4b4');
      part('block',-41,0,41,26,20,37,'#7c9fa6');
      for (const dx of [-34,36]) for (const side of [-1,1]) {
        part('horizontalDrum',dx,side*24,12,18,18,7,'#594957',0,1,Math.PI/2);
        part('round',dx,side*27,12,9,9,4,'#ecd5ac');
      }
      for(const side of [-1,1]) {
        part('block',11,side*24.5,21,53,14,2,'#9cc6b6');
        part('smooth',29,side*26,21,13,14,2,'#f8dfa9');
      }
      part('block',19,0,57,3,55,3,'#946f63');
      part('drum',19,0,80,75,5,72,'#ce7a97');
      part('smooth',19,0,84,70,17,69,'#f7dfa8');
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        part('smooth',19+Math.cos(a)*26,Math.sin(a)*26,85,14,13,14,i%2?'#f0c589':'#d1819f');
      }
      part('round',19,0,93,9,9,9,'#c9758d');
      return;
    }
    if (kind === 'park_toy_stall' || kind === 'park_snack_stall') {
      const toy = kind === 'park_toy_stall';
      const accent = toy ? '#7ba9ae' : '#d7889e';
      contactShadow(122,68);
      part('block',0,-2,16,104,32,52,'#ba8667');
      part('block',0,14,35,112,8,32,'#f0c79d');
      part('block',0,-27,31,108,50,5,accent);
      for(const side of [-1,1]) for(const back of [-1,1])
        part('block',side*53,back*27,36,7,72,7,'#bf8d6a');
      for(let i=0;i<9;i++) {
        part('smooth',-51+i*12.75,-5,70,15,10,70,i%2?'#f4dbae':accent);
        part('smooth',-51+i*12.75,29,65,15,15,10,i%2?'#f4dbae':accent);
      }
      for (let i=0;i<5;i++) {
        const dx=-39+i*19.5;
        if(toy) {
          const fur=['#c39067','#d7b6cb','#83a8a6','#ca956c','#e4c178'][i];
          part(i===2?'block':'round',dx,19,43,12,11,11,fur);
          if(i%2===0&&i!==2) for(const ear of [-1,1])
            part('round',dx+ear*3.8,19,48,5,6,5,fur);
        } else {
          part('drum',dx,19,43,10,11,10,i%2?'#dd9a65':'#eed79d');
          part('round',dx,19,49,10,6,10,i%2?'#f0c674':'#d18ca2');
        }
      }
      return;
    }
    if (kind === 'toy_train_shelf' || kind === 'toy_train_plush') {
      const shelf = kind === 'toy_train_shelf';
      const loop = prop.railLoop;
      if (shelf) {
        part('block',0,0,12,166,25,166,'#677984');
        part('block',0,0,26,168,5,168,'#b4b7ac');
        for(let i=0;i<48;i++) {
          const a=i*Math.PI/24;
          for(const radius of [54,65]) part('round',Math.cos(a)*radius,Math.sin(a)*radius,30,8,3,8,'#d3ae76');
        }
      } else if (!loop) contactShadow(108, 22);
      const lift = shelf ? 0 : -30;
      for (let car = 0; car < TOY_TRAIN_COLORS.length; car++) {
        const phase = this.animT * .36 - car * .36;
        const pose = loop ? parkRailPose(loop, this.animT * 36 + loop.straight - car * 23 * scale) : undefined;
        const u = pose ? pose.x / scale : shelf ? Math.cos(phase) * 60 : toyTrainCarX(car);
        const v = pose ? pose.y / scale : shelf ? Math.sin(phase) * 60 : 0;
        const tangent = pose?.angle ?? (shelf ? phase + Math.PI / 2 : 0);
        if (pose) this.softShadow(x + pose.x, y + pose.y, 28, 18, .26, pose.angle);
        const along = Math.cos(tangent), across = Math.sin(tangent);
        const wagon = (shape: Shape, fore: number, side: number, z: number, w: number, h: number, d: number, color: string) => {
          const dx = u + fore * along - side * across;
          const dy = v + fore * across + side * along;
          this.stamp(shape, x + scale * (dx * cos - dy * sin), y + scale * (dx * sin + dy * cos),
            (z + lift) * scale, w * scale, h * scale, d * scale, color, rot + tangent, this.actorAlpha);
        };
        wagon('block', 0, 0, 36, 18, 8, 15, TOY_TRAIN_COLORS[car]);
        if (car < TOY_TRAIN_COLORS.length - 1) wagon('block', -10, 0, 35, 6, 2, 3, '#50454d');
        for (const side of [-1, 1]) for (const fore of [-5, 5])
          wagon('round', fore, side * 7, 33, 5, 5, 3, '#514853');
        if (car === 0) {
          wagon('horizontalDrum', 2, 0, 44, 13, 10, 10, '#b75f55');
          wagon('block', -5, 0, 46, 7, 16, 12, '#ead3a5');
          wagon('drum', 6, 0, 50, 5, 10, 5, '#443b48');
        } else if (car === 1 || car === 2) {
          const plush = car === 1 ? '#bf8b6a' : '#e9d8c6';
          wagon('round', 0, 0, 45, 12, 12, 12, plush);
          wagon('smooth', 5, 0, 44, 4, 3, 6, car === 1 ? '#edd1ab' : '#fff0dd');
          wagon('smooth', 6.2, 0, 45, 2, 2, 2, car === 1 ? '#645054' : '#cf92a1');
          for (const side of [-1, 1]) {
            wagon('smooth', 0, side * 3, car === 1 ? 51 : 54, 4, car === 1 ? 5 : 10, 4, plush);
            wagon('smooth', 4.5, side * 2.3, 46, 2, 2, 2, '#5b4345');
          }
        } else if (car === 3) {
          wagon('block', -3, 1, 44, 6, 8, 7, '#a55e64');
          wagon('block', 3, -1, 48, 6, 16, 7, '#e7c872');
        } else wagon('round', 0, 0, 46, 11, 11, 11, '#da9eb3');
      }
      return;
    }
    if (kind === 'sphinx_plush') {
      const sand='#efc486', gold='#f6ba53', lapis='#326182';
      part('smooth',-20,0,25,131,51,62,'#dca66e');
      part('smooth',27,0,40,54,67,53,sand);
      part('smooth',26,0,72,58,60,72,lapis);
      for(const side of [-1,1]){
        part('smooth',-49,side*20,21,61,42,33,'#cc9565');
        part('smooth',44,side*21,12,78,25,24,sand);
        for(const d of [-7,0,7]) part('smooth',80,side*21+d,8,16,16,9,'#f6d19a');
        part('smooth',37,side*28,55,25,54,18,lapis);
        for(const z of [39,50,61,72]) part('smooth',38,side*28,z,26,5,19,gold);
        part('smooth',34,side*23,93,13,21,15,sand);
        part('smooth',40,side*23,94,5,13,9,'#bc7452');
      }
      part('smooth',43,0,71,45,46,49,sand);
      part('smooth',39,0,88,47,9,54,gold);
      part('smooth',62,0,90,9,16,10,lapis);
      for(const d of [-1,1]){
        part('round',63,d*10,74,6,8,7,'#382936');
        part('round',66,d*10,76,2,2,2,'#fff6dd');
        part('smooth',64,d*6,63,15,14,16,'#ffe0ac');
      }
      part('smooth',71,0,67,8,7,11,'#925138');
      part('smooth',58,0,49,12,21,12,lapis);
      return;
    }
    if (kind === 'plush_toy_bear' || kind === 'plush_toy_fish' || kind === 'cotton_candy') {
      if (kind === 'plush_toy_bear') {
        part('smooth',0,0,26,72,56,63,'#c99077');
        part('smooth',0,0,65,64,56,60,'#dbab91');
        for(const side of [-1,1]) {
          part('smooth',3,side*23,86,17,19,17,'#bd816b');
          part('smooth',26,side*11,69,6,7,6,'#44342d');
        }
        part('smooth',30,0,58,12,14,23,'#f1ccb0');
      } else if (kind === 'plush_toy_fish') {
        part('smooth',8,0,23,91,44,47,'#9abcb6');
        for(const side of [-1,1]) part('smooth',-42,side*12,22,29,17,20,'#638d9b');
      } else {
        part('drum',0,0,18,5,35,5,'#ebd5a5');
        part('crown',0,0,41,41,39,39,'#ebb2c6');
      }
      return;
    }
    if (stampNewCivicVehicle(kind, prop.paint, !!vehicle?.wreck, part, contactShadow)) return;
    const truck = prop.americanRig ? americanTruck(kind) : undefined;
    if (truck) {
      part('round', 2, 5, .35, truck.footprint[0] * 2, .5, truck.footprint[1] * 2, '#30392c', 0, .25);
      for (const [dx, dy, z, w, h, d, color, shape = 'block'] of truck.parts)
        part(shape, dx, dy, z, w, h, d, color);
      return;
    }
    switch (kind) {
      case 'drive_f150':
      case 'drive_silverado': {
        const silverado = kind === 'drive_silverado';
        const paint = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const trim = silverado ? '#c3c2b6' : '#606c70';
        const glass = '#283d47';
        const tire = '#202528';
        part('round', 0, 0, .26, 119, .38, 72, '#282e2d', 0, .3);
        part('block', 0, 0, 14, 101, 10, 39, '#393f40');
        for (const axle of [-33, 34]) for (const side of [-1, 1]) {
          part('tankWheel', axle, side * 24, 13, 24, 24, 8, tire);
          part('tankWheel', axle, side * 28.3, 13, 10.8, 10.8, 1.7, silverado ? '#aeb4b2' : '#9ba8ad');
          part('drum', axle, side * 29.4, 13, 4.4, 2.1, 4.4, '#4b5458');
        }
        part('block', 0, 20, 21, 96, 14, 4, paint);
        part('block', 0, -20, 21, 96, 14, 4, paint);
        part('block', 0, 0, 22, 91, 15, 39, paint);
        // Tall pickup cab with blue gray glass, separate hood and open cargo bed.
        part('block', -7, 0, 34, 39, 12, 37, paint);
        part('block', -8, 0, 42, 33, 3, 34, silverado ? '#555b5b' : '#303e43');
        part('block', -24, 0, 38, 5, 7, 30, glass, 0, 1, -.3);
        for (const side of [-1, 1]) {
          part('block', -7, side * 19.1, 36, 21, 7, 1.2, glass);
          part('block', 3, side * 19.5, 34, 2, 9, 1.2, trim);
          part('block', -8, side * 20.2, 28.5, 2, 2, 1.5, '#c9c5ab');
        }
        part('block', -34, 0, 29, 30, 8, 39, paint);
        part('block', 31, 0, 27, 33, 6, 39, paint);
        part('block', 32, 0, 30.5, 29, 1.4, 33, silverado ? '#353c38' : '#3d4441');
        for (const side of [-1, 1]) part('block', 31, side * 18, 32, 34, 3, 3, paint);
        part('block', 49, 0, 28, 3, 8, 40, trim);
        part('block', -50, 0, 21, 4, 5, 44, silverado ? '#bac0bd' : '#68787e');
        part('block', -50, 0, 27, 2, 8, 19, silverado ? '#303a3d' : '#27353a');
        for (const side of [-1, 1]) {
          part('block', -49, side * 14.5, 29, 2.5, 5, 8, '#f3d47e');
          part('block', 49, side * 14.5, 28, 2.5, 4, 7, '#d74738');
        }
        // Mirrors and door pulls break up the cab silhouette at low-poly scale.
        for (const side of [-1, 1]) {
          part('block', -25, side * 22, 34, 4, 3, 2.5, trim);
          part('block', 1, side * 20, 30, 5, 1.3, 1.2, silverado ? '#e1d5bd' : '#bdc3c1');
        }
        if(!vehicle?.wreck) drivePatch(part,kind);
        return;
      }
      case 'drive_crown_vic':
      case 'drive_charger': {
        const crown = kind === 'drive_crown_vic';
        const paint = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const trim = crown ? '#dedbcf' : '#7e3231';
        const glass = crown ? '#26373c' : '#202c32';
        const tire = '#1e2225';
        part('round', 0, 0, .25, 119, .38, 70, '#282e2d', 0, .3);
        part('block', 0, 0, 13, 101, 9, 38, '#343a3a');
        for (const axle of [-32, 31]) for (const side of [-1, 1]) {
          part('tankWheel', axle, side * 23.5, 12, crown ? 22.8 : 21, crown ? 22.8 : 21, 7.5, tire);
          part('tankWheel', axle, side * 27.5, 12, crown ? 9 : 10.5, crown ? 9 : 10.5, 1.5, crown ? '#afb2ad' : '#9c9c99');
          part('drum', axle, side * 28.6, 12, 4, 1.8, 4, '#4d5455');
        }
        part('block', 0, 0, 21, 98, 14, 43, paint);
        // Sedan silhouettes: separate hood, four door cabin, and trunk deck.
        part('block', -31, 0, 27, crown ? 36 : 38, 8, 42, paint);
        part('block', 1, 0, 31, crown ? 42 : 38, 15, crown ? 36 : 35, paint);
        part('block', 1, 0, crown ? 40 : 41, crown ? 36 : 33, 3.4, crown ? 32 : 31, crown ? '#303b3e' : '#202a30');
        part('block', -14, 0, 35, crown ? 5 : 6, 8, 29, glass, 0, 1, -.32);
        part('block', 16, 0, 35, 5, 8, 29, glass, 0, 1, .3);
        for (const side of [-1, 1]) {
          part('block', 0, side * (crown ? 19 : 18), 34, 24, 8, 1.3, glass);
          part('block', 2, side * 20, 33, 2, 10, 1.5, trim);
          part('block', -12, side * 20, 29, 2, 8, 1.4, paint);
          part('block', 8, side * 20, 29, 2, 8, 1.4, paint);
          part('block', -1, side * 20.5, 29, 4, 1.4, 1.3, crown ? '#f0e8cb' : '#c7bca2');
        }
        part('block', 32, 0, 26, crown ? 26 : 23, 7, 42, paint);
        part('block', -51, 0, 22, 3.2, 5, 43, crown ? '#c5c6c0' : '#373a3c');
        part('block', 47, 0, 22, 3, 5, 44, crown ? '#aaa9a1' : '#373a3c');
        for (const side of [-1, 1]) {
          part('block', -49, side * 15, 29, 2.3, 4.5, 8, '#f5d782');
          part('block', 46, side * 15, 28, 2.5, 4, 8, '#d84339');
        }
        if (crown) {
          // Crown Victoria police package lightbar, small enough not to read as a roof rack.
          part('block', 0, 0, 43.5, 13, 2.4, 7, '#394349');
          part('block', 0, -4, 44.8, 5.5, 2, 3.2, '#386bd0');
          part('block', 0, 4, 44.8, 5.5, 2, 3.2, '#d2453e');
          part('block', -48, 0, 25, 1.8, 1.5, 15, '#d7d8d2');
        } else {
          part('block', -34, 0, 31.7, 22, 1.2, 29, '#37383b');
          part('block', -51, 0, 26, 2.5, 4, 18, '#272c30');
        }
        if(!vehicle?.wreck) drivePatch(part,kind);
        return;
      }
      case 'wall_rubble':
        part('groundPatch', 0, 0, .4, 72, 1, 49, '#625947', 0, .62);
        for (const [dx, dy, h, color] of [[-22, -9, 13, '#777264'], [-13, 7, 16, '#a29680'],
          [-1, -5, 24, '#8c826d'], [12, 13, 10, '#8a826f'], [24, -7, 9, '#a89b85']] as const) {
          part('crown', dx, dy, h * .33, h * 1.4, h, h * .93, color);
        }
        return;
      case 'outpost_aav': {
        const paint = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const trim = '#3b4840', panel = '#8d9b82';
        part('round', 0, 0, .28, 125, .45, 77, '#425357', 0, .31);
        for (const side of [-1, 1]) {
          part('tankTrack', 0, side * 26, 9.5, 106, 19, 15, '#282f2d');
          for (let wheel = 0; wheel < 6; wheel++) {
            const axle = (wheel - 2.5) * 14.5;
            part('tankWheel', axle, side * 33.2, 8.5, 11.2, 11.2, 2.8, '#788475');
            part('tankWheel', axle, side * 34.75, 8.5, 4.3, 4.3, 1.1, '#495548');
          }
          part('block', 3, side * 27.7, 24, 88, 2, 3.5, trim);
          for (const end of [-1, 1]) part('block', end * 36, side * 29.7, 28.2, 10, 6, 2.3, '#83907b');
        }
        part('aavHull', 0, 0, 28.5, 118, 26, 62, paint);
        // The wide bow ramp follows the forward rake of the hull.
        part('block', -51, 0, 29, 1.5, 24, 45, '#78846a', 0, 1, .59);
        for (const side of [-1, 1]) {
          part('block', -51.6, side * 18, 29, 2, 22, 2.1, trim, 0, 1, .59);
          part('block', -56, side * 23, 36, 4, 3, 5, '#d6d7a7');
        }
        part('block', 23, 0, 42.1, 51, 2.8, 39, trim);
        part('block', 24, -10, 44, 45, 1.6, 15, panel);
        part('block', 24, 10, 44, 45, 1.6, 15, '#758468');
        for (const side of [-1, 1]) part('block', 48, side * 26, 43, 12, 4, 9, '#bbc3ae');
        if (vehicle?.wreck) return;
        fleetPatch(part,kind);
        aimTurret(-20, -5);
        part('drum', -20, -5, 43, 25, 3, 25, trim);
        part('tankArmor', -21, -5, 47, 22, 9, 22, paint);
        part('tankBarrel', -39, -5, 47, 27, 2.5, 2.5, '#35423c');
        return;
      }
      case 'outpost_btr': {
        const paint = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const trim = '#49514a', hatch = '#808b7d';
        part('round', 0, 0, .27, 126, .45, 80, '#425357', 0, .31);
        part('block', 0, 0, 11, 91, 11, 34, '#4a5654');
        for (const side of [-1, 1]) {
          for (const axle of [-41, -16, 13, 39]) {
            part('tankWheel', axle, side * 31, 10.3, 20.6, 20.6, 12.5, '#252c2e');
            part('tankWheel', axle, side * 37.65, 10.3, 11.7, 11.7, 1.2, '#5b6761');
            part('tankWheel', axle, side * 38.5, 10.3, 5.1, 5.1, .9, '#9ba498');
          }
          part('block', 17, side * 25.8, 24, 23, 5, 2, trim);
        }
        part('btrHull', 0, 0, 20, 121, 17.5, 58, trim);
        part('tankArmor', 2, 0, 28, 110, 12, 56, paint);
        part('block', -34, 0, 32.29, 12, 1.1, 24, hatch, 0, 1, .46);
        for (const side of [-1, 1]) {
          part('block', 26, side * 10, 34.4, 18, 1.4, 13, '#bdc1ac');
          part('block', -36.3, side * 7, 32, 5.6, 1, 6, '#3c4c4f', 0, 1, .46);
          part('block', -54, side * 15, 26, 3, 3, 4, '#e0d3a8');
        }
        part('block', 40, 0, 34.6, 9, 1.1, 29, trim);
        if (vehicle?.wreck) return;
        fleetPatch(part,kind);
        aimTurret(-9, 0);
        part('drum', -9, 0, 34, 25, 3, 25, trim);
        part('tankArmor', -9, 0, 39.25, 24, 10, 24, paint);
        part('tankBarrel', -28, 0, 39, 24, 3.1, 3.1, '#46534e');
        return;
      }
      case 'outpost_tank': {
        const paint = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const armorShade = '#51615d', panel = '#b5c3be', track = '#262f34';
        part('round', 0, 0, .32, 122, .5, 76, '#425357', 0, .34);
        for (const side of [-1, 1]) {
          part('tankTrack', 0, side * 26, 10, 108, 20, 16, track);
          for (let i = 0; i < 6; i++) {
            const axle = (i - 2.5) * 15;
            part('tankWheel', axle, side * 34.4, 9.1, 13.2, 13.2, 3.5, '#596769');
            part('tankWheel', axle, side * 36.2, 9.1, 5.2, 5.2, 1.3, '#899a96');
          }
          for (const end of [-1, 1]) part('tankWheel', end * 47, side * 34, 12, 10, 10, 2, '#697773');
          for (let i = 0; i < 4; i++) {
            const axle = (i - 1.5) * 23;
            part('block', axle, side * 33.7, 18.6, 21, 6, 3.2, i % 2 ? armorShade : paint);
          }
          for (let i = 0; i < 11; i++) {
            part('block', (i - 5) * 8.8, side * 26, 19.7, 1.9, 1.1, 12, '#596063');
          }
        }
        // Sloped hull and turret sit above a pair of visible track assemblies.
        part('tankArmor', 0, 0, 24, 108, 16, 61, paint);
        part('block', 32, 0, 32.1, 27, 1.1, 37, armorShade);
        part('block', -19, -13, 32.25, 17, .8, 12, panel);
        part('block', -19, 13, 32.25, 17, .8, 12, '#6e8380');
        for (const offset of [-11, -4, 4, 11]) part('block', 35, offset, 33.1, 19, 1, 1.3, '#34464b');
        if (vehicle?.wreck) return;
        fleetPatch(part,kind);
        aimTurret(7, 0);
        part('drum', 7, 0, 33.5, 36, 4, 36, '#424e50');
        part('tankArmor', 5, 0, 41.5, 53, 16, 44, paint);
        part('block', 8, -11, 50, 21, 1.3, 10, '#d6ded9');
        part('drum', 14, 9, 50.6, 13, 3.8, 12, armorShade);
        part('block', 17, 9, 53, 4.2, 1.5, 3, panel);
        part('block', 28, -13, 42.5, 11, 7, 9, armorShade);
        part('block', 28, 13, 42.5, 11, 7, 9, '#758884');
        part('block', -18, 0, 43, 9, 11, 16, armorShade);
        part('tankBarrel', -46, 0, 43.6, 54, 5.6, 5.6, '#46565a');
        part('tankBarrel', -50, 0, 43.6, 22, 7.2, 7.2, '#8b9d9a');
        part('tankBarrel', -76, 0, 43.6, 12, 8, 8, '#566969');
        part('tankBarrel', -81.7, 0, 43.6, 1, 4.8, 4.8, '#283439');
        return;
      }
      case 'range_howitzer': {
        // The wheels, split trails and barrel all use the same carriage rotation.
        part('block', 8, 0, 13, 64, 9, 18, '#596257');
        part('block', 42, 0, 10, 30, 5, 11, '#6c7568');
        part('tankWheel', 13, -31, 17, 31, 31, 9, '#343b39');
        part('tankWheel', 13, -31, 17, 15, 15, 10, '#8c9384');
        part('tankWheel', 13, 31, 17, 31, 31, 9, '#343b39');
        part('tankWheel', 13, 31, 17, 15, 15, 10, '#8c9384');
        part('block', -9, 0, 24, 32, 11, 27, '#777d70');
        part('block', -7, -18, 26, 21, 18, 3, '#9ba08c');
        part('block', -7, 18, 26, 21, 18, 3, '#9ba08c');
        part('drum', -11, 0, 34, 29, 15, 29, '#555e55');
        part('tankArmor', -14, 0, 42, 29, 13, 27, '#89907b');
        part('block', -18, 0, 49, 23, 2, 31, '#b5b69d');
        // Trail legs angle out behind the gun and finish in broad spades.
        for (const side of [-1, 1]) {
          this.stamp('block', x + cos * 32 - sin * side * 22,
            y + sin * 32 + cos * side * 22, 7, 58 * scale, 7 * scale, 8 * scale,
            '#62695d', rot + side * .32);
          this.stamp('block', x + cos * 59 - sin * side * 34,
            y + sin * 59 + cos * side * 34, 6, 15 * scale, 5 * scale, 27 * scale,
            '#4a5149', rot + side * .32);
        }
        part('block', -27, 0, 47, 16, 18, 35, '#a4a58e');
        part('block', -34, 0, 54, 8, 7, 19, '#b7b79d');
        part('tankBarrel', -51, 0, 57, 77, 7.5, 7.5, '#4a5149', 0, 1, -.34);
        part('tankBarrel', -88, 0, 69, 11, 13, 13, '#62695c', 0, 1, -.34);
        part('block', -94, 0, 71, 5, 5, 14, '#343b36');
        part('block', -21, -11, 55, 5, 8, 5, '#c5b990');
        return;
      }
      case 'range_antiair': {
        // Oerlikon GDF: twin 35 mm barrels on a rotating pedestal and four-leg trailer.
        part('block', 4, 0, 7, 100, 7, 13, '#43534d');
        for (const side of [-1, 1]) {
          this.stamp('tankWheel', x + cos * 3 - sin * side * 35,
            y + sin * 3 + cos * side * 35, 13 * scale,
            24 * scale, 24 * scale, 9 * scale, '#252e2d', rot);
          this.stamp('tankWheel', x + cos * 3 - sin * side * 35,
            y + sin * 3 + cos * side * 35, 13 * scale,
            12 * scale, 12 * scale, 10 * scale, '#829087', rot);
          this.stamp('block', x + cos * 35 - sin * side * 23,
            y + sin * 35 + cos * side * 23, 6, 59 * scale, 6 * scale, 7 * scale,
            '#718077', rot + side * .32);
          this.stamp('block', x + cos * 60 - sin * side * 36,
            y + sin * 60 + cos * side * 36, 4, 16 * scale, 4 * scale, 23 * scale,
            '#4e5c55', rot + side * .32);
        }
        part('drum', 0, 0, 15, 43, 17, 43, '#758378');
        part('drum', 0, 0, 24, 33, 7, 33, '#3d4944');
        aimTurret(0, 0);
        part('tankArmor', 7, 0, 36, 37, 16, 35, '#546b61');
        part('block', 14, 0, 46, 24, 4, 29, '#a2aa91');
        part('block', 15, -13, 37, 23, 14, 3, '#899486');
        part('block', 15, 13, 37, 23, 14, 3, '#899486');
        for (const side of [-1, 1]) {
          // Two full-length, visibly separated barrels with stepped flash suppressors.
          part('tankBarrel', -24, side * 8, 50, 60, 5.8, 5.8, '#303c39', 0, 1, -.57);
          part('tankBarrel', -53, side * 8, 67, 12, 9, 9, '#738077', 0, 1, -.57);
          part('block', -58, side * 8, 69, 4, 4, 10, '#25302c');
        }
        part('block', 23, 0, 53, 13, 8, 15, '#414e48');
        part('round', 26, 0, 60, 9, 9, 9, '#a9b39e');
        part('block', 27, -8, 50, 8, 6, 4, '#d1c28a');
        return;
      }
      case 'range_t90':
      case 'range_leopard2':
      case 'range_challenger2':
      case 'range_type99':
      case 'range_k2': {
        const model = kind;
        const { dark, accent } = this.rangeTankTurretColors(model);
        const green = this.plushBodyPaint(kind, prop.paint, !!vehicle?.wreck);
        const wheelCount = model === 'range_leopard2' ? 7 : 6;
        const wheelPitch = wheelCount === 7 ? 13.2 : 15.5;
        const track = model === 'range_leopard2' ? '#272a28' : '#222927';
        const coat = TOY_COATS[kind];
        const skirt = vehicle?.wreck ? [dark,green,dark,green] : [coat.border,green,coat.trim,coat.border];
        part('round', 0, 0, .4, 130, .5, 84, '#353c39', 0, .3);
        for (const side of [-1, 1]) {
          part('tankTrack', 0, side * 27, 10, 110, 20, 17, track);
          for (let i = 0; i < wheelCount; i++) {
            const axle = (i - (wheelCount - 1) / 2) * wheelPitch;
            const wheelColor = i % 2 ? '#646b5e' : '#73796b';
            part('tankWheel', axle, side * 35.5, 10, 14.3, 14.3, 3.8, wheelColor);
            part('tankWheel', axle, side * 37.45, 10, 7.2, 7.2, 1.45, accent);
            part('tankWheel', axle, side * 38.25, 10, 2.8, 2.8, .8, '#343a36');
          }
          for (const end of [-1, 1]) {
            const axle = end * 47;
            part('tankWheel', axle, side * 35.5, 10, 17, 17, 4, dark);
            part('tankWheel', axle, side * 37.7, 10, 8.2, 8.2, 1.5, accent);
          }
          // Individual side skirt plates, with raised seams and fasteners like the M1 model.
          for (let i = 0; i < 4; i++) {
            const axle = (i - 1.5) * 22.5;
            part('tankArmor', axle, side * 31.5, 20, 20, 7.5, 4.1, skirt[i]);
            part('block', axle, side * 33.75, 16.1, 19.5, 1.2, 1.5, dark);
            for (const bolt of [-7, 7]) part('round', axle + bolt, side * 34, 22, 1.6, 1.6, 1.6, '#b4ad8b');
          }
          // Repeating tread cleats and outer guide teeth make the tracks read at a glance.
          for (let i = 0; i < 12; i++) {
            const linkX = (i - 5.5) * 8.8;
            part('block', linkX, side * 26.2, 19.7, 2.1, 1.1, 12.8, '#74796b');
            part('block', linkX, side * 35.8, 9.5, 1.7, 2.2, 1.1, '#92917e');
          }
        }
        // Faceted hull, glacis, engine deck, driver station, lamps and rear stores.
        part('tankArmor', -2, 0, 25, 108, 20, 61, green);
        part('block', -37, 0, 31, 31, 10, 53, accent, 0, 1, -.15);
        part('block', 38, 0, 31, 26, 7, 49, dark);
        part('block', -39, 0, 36.7, 17, 1.5, 31, model === 'range_leopard2' ? '#a58f5e' : green);
        part('drum', -37, 0, 37.9, 10, 2, 11, dark);
        part('block', -38, 0, 39.1, 5, .8, 5, '#91a899');
        part('block', 31, 0, 34.1, 30, 2.2, 49, dark);
        for (let i = 0; i < 7; i++) {
          const ventY = (i - 3) * 6;
          part('block', 31, ventY, 35.5, 22, 1.1, 1.7, i % 2 ? accent : '#77806c');
        }
        for (const side of [-1, 1]) {
          part('block', -51, side * 15, 29, 2.6, 5, 7, '#f2d881');
          part('block', -51, side * 8, 28.5, 2.2, 4, 3, '#d0d2bc');
          part('block', 48, side * 17, 27, 3, 5, 7, '#bd4737');
          part('block', 43, side * 24, 30, 11, 9, 8, skirt[(side + 1) % 4]);
          part('block', 47, side * 29, 27, 7, 6, 3, dark);
          part('block', -49, side * 6, 14, 4, 5, 4, '#515b50');
        }
        part('block', 45, 0, 20, 5, 6, 47, dark);
        part('drum', 43, -13, 35, 8, 5, 8, '#595f54');
        part('drum', 43, 13, 35, 8, 5, 8, '#595f54');
        for (const side of [-1, 1]) part('block', 10, side * 30, 27, 20, 5, 2, skirt[(side + 2) % 4]);
        if(!vehicle?.wreck) fleetPatch(part,kind);
        switch (model) {
          case 'range_t90':
            for (const dx of [-17, -5, 7, 19]) part('block', dx, -25, 27, 8, 12, 3, '#78846b');
            break;
          case 'range_leopard2':
            for (const dx of [-29, -3, 23]) part('block', dx, 0, 36, 9, 2, 64, dark);
            break;
          case 'range_challenger2':
            for (const dx of [-34, -14, 6, 26]) part('block', dx, 0, 33, 12, 3, 67, dx % 2 ? '#4a5646' : '#756d50');
            break;
          case 'range_type99':
            for (const dx of [-23, -8, 7, 22]) part('block', dx, 0, 32, 8, 3, 61, dx % 2 ? '#4c5c42' : '#9a9565');
            break;
          case 'range_k2':
            for (const dx of [-26, -7, 12, 31]) part('block', dx, 0, 32, 8, 3, 62, dx % 2 ? '#495545' : '#9f9468');
            break;
        }
        part('drum', 5, 0, 35.5, 46, 3, 46, '#353d39');
        if (vehicle?.wreck) return;
        aimTurret(5, 0);
        this.rangeTankTurret(model, part, green, dark, accent);
        return;
      }
      case 'royal_flagpole':
        part('drum', 0, 0, 4, 20, 8, 20, '#8c7d72');
        part('drum', 0, 0, 9, 14, 4, 14, '#c9ab73');
        this.royalFlag(x, y, 11 * scale, rot, scale, this.actorAlpha);
        return;
      case 'castle_steps': {
        const length = prop.len ?? 60;
        const width = prop.width ?? 100;
        const gold = prop.paint;
        const steps = Math.ceil(length / 13);
        const depth = length / steps;
        for (let i = 0; i < steps; i++) {
          const height = 2 + (steps - i - 1) * 1.45;
          const stepX = -length / 2 + (i + .5) * depth;
          const tread = gold ? (i % 2 ? '#bd8734' : gold) : (i % 2 ? '#a69b8e' : '#b8ac9e');
          part('block', stepX, 0, height / 2, depth, height, width, tread);
          part('block', stepX + depth / 2 - 1, 0, height, 2, .8, width, gold ? '#ffdc79' : '#d9c9ae');
          for (const side of [-1, 1]) part('block', stepX, side * (width / 2 - 3), height + 1,
            depth, 2, 6, gold ? '#e4aa42' : '#97764d');
        }
        return;
      }
      case 'freight_boxcar':
      case 'freight_flatcar': {
        // Both kinds share the reference boxcar silhouette; `paint` supplies the livery variant.
        const color = prop.paint ?? (kind === 'freight_boxcar' ? '#825344' : '#536963');
        part('block', 0, 0, 9, 154, 8, 36, '#403a33');
        for (const axle of [-54, -41, 41, 54]) {
          part('block', axle, 0, 5, 4, 4, 27, '#4d4941');
          for (const side of [-1, 1]) part('drum', axle, side * 11, 5, 10, 4, 10, '#353333', Math.PI / 2);
        }
        for (const side of [-1, 1]) part('block', side * 78, 0, 9, 10, 6, 7, '#53453b');
        part('block', 0, 0, 28, 145, 34, 38, color);
        part('block', 0, 0, 46, 151, 4, 42, '#616357');
        for (const side of [-1, 1]) {
          part('block', 0, side * 19, 28, 40, 31, 2, '#513d33');
          part('block', 0, side * 20, 28, 34, 27, 2, color);
          part('block', 0, side * 21, 29, 25, 2, 2, '#aa8a59');
          for (const dx of [-59, -36, 36, 59]) part('block', dx, side * 19, 28, 3, 32, 3, '#674a3e');
        }
        // Roof vents sit on the centre line, not scattered across the deck.
        for (const dx of [-38, 38]) {
          part('block', dx, 0, 50, 22, 8, 14, '#4a4d48');
          part('block', dx, 0, 55, 15, 4, 9, '#6f7167');
        }
        return;
      }
      case 'checkpoint_gate': {
        const red = '#ad3732', white = '#eee3c9';
        part('block', -49, 0, 4, 24, 8, 26, '#4a4842');
        part('block', -49, 0, 20, 15, 29, 16, red);
        part('block', -49, 0, 35, 15, 6, 16, '#5e5346');
        part('block', 49, 0, 15, 6, 29, 8, '#514b42');
        for (let i = 0; i < 9; i++) {
          part('block', -48 + i * 12, 0, 31, 12, 6, 5, i % 2 ? red : white);
        }
        return;
      }
      case 'water_barrier':
      case 'striped_barricade': {
        const { metal, edge, yellow, black } = BARRIER_FINISH;
        if (kind === 'water_barrier') {
          part('block', 0, 0, 3, 70, 6, 26, edge);
          part('block', 0, 0, 11, 70, 10, 22, metal);
          part('block', 0, 0, 18, 68, 5, 15, metal);
        } else {
          // 铸铁底座 + 竖立斜纹板。旧版是两根悬空横梁、条纹刷在横梁顶面上，
          // 俯视下就是一条 64 长的黄黑横杠，两端立柱又细，看着像一辆横放的皮卡。
          const boardBottom = 9.5, boardTop = 31;
          const faceBottom = boardBottom + 1.5, faceHeight = 18.5, faceWidth = 44.6;
          const faceZ = faceBottom + faceHeight / 2, faceV = 2.55;
          for (const side of [-1, 1]) {
            // 底座：宽铸铁板向前后探出，压住板子并“钉”在地上；上面再加一块亮色安装板
            part('block', side * 25.6, 1.5, 2.3, 13, 4.6, 20, edge);
            part('block', side * 25.6, 1.5, 5.2, 10, 1.8, 14, '#93a8b2');
            for (const dx of [-4, 4]) for (const dy of [-5, 5]) {
              part('block', side * 25.6 + dx, 1.5 + dy, 6.5, 2.4, .8, 2.4, '#4a5b64');
            }
            // 立柱 + 柱帽（立在板子两端外沿，俯视下能看到两条竖边）
            part('block', side * 25.6, 0, (boardTop + 5) / 2, 5.8, boardTop - 5, 5.8, metal);
            part('block', side * 25.6, 0, boardTop + 1, 7.6, 2, 7.6, edge);
            part('block', side * 25.6, 0, boardTop + 2.3, 4.4, 1.2, 4.4, '#a8bcc4');
          }
          // 板体：深色外框 → 内嵌板面（贴图盖在上面）→ 顶沿亮边 + 底沿暗边
          part('block', 0, 0, (boardTop + boardBottom) / 2, 49, boardTop - boardBottom, 4.6, edge);
          part('block', 0, faceV - .85, faceZ, faceWidth, faceHeight, 1.4, '#262f35');
          part('block', 0, 0, boardTop - .7, 49, 1.5, 4.9, '#a8bcc4');
          part('block', 0, 0, boardBottom + .8, 49, 1.6, 4.9, '#44555f');
          // 斜纹：整块板面一张 canvas 贴图贴在板面前方——斜纹被贴图边界裁掉，不会再溢出到板外
          if (this.actorAlpha >= .9) {
            const localX = -pivotX, localY = faceV - pivotY;
            this.stampMark(
              originX + scale * (localX * cosAssembly - localY * sinAssembly),
              originY + scale * (localX * sinAssembly + localY * cosAssembly),
              faceZ * scale + altitude, faceWidth * scale, faceHeight * scale, assembly);
          }
        }
        // 水马仍是顶面刷黄黑条；拒马自带上斜纹板，不再叠这一层。
        if (kind === 'water_barrier') {
          for (let i = 0; i < 8; i++) {
            const color = i % 2 ? yellow : black;
            part('block', (i - 3.5) * 7.5, 0, 20.8, 7.5, .7, 13, color);
            for (const side of [-1, 1]) part('block', (i - 3.5) * 7.5, side * 7.65, 18.5, 7.5, 4, .3, color);
          }
        }
        return;
      }
      case 'royal_flowerbed': {
        part('block', 0, 0, 4, 108, 8, 50, '#766959');
        part('block', 0, 0, 8, 101, 2, 43, '#564532');
        for (const side of [-1, 1]) {
          part('block', 0, side * 23, 9, 108, 4, 4, '#c3b391');
          part('block', side * 52, 0, 9, 4, 4, 46, '#c3b391');
        }
        const blooms = ['#e99ac5', '#f1d480', '#b870b2', '#f5b0a5', '#eee2bd'];
        for (let row = 0; row < 3; row++) {
          for (let column = 0; column < 6; column++) {
            const dx = (column - 2.5) * 15 + (row === 1 ? 3 : 0);
            const dy = (row - 1) * 12;
            const height = 13 + (row + column) % 3;
            part('crown', dx, dy, 10.5, 14, 6, 12, (row + column) % 2 ? '#698755' : '#456f4d');
            part('round', dx, dy, height, 8.5, 5.4, 8.5, blooms[(row * 2 + column) % blooms.length]);
            part('round', dx, dy, height + 2.4, 2.8, 1.6, 2.8, '#f5ce69');
          }
        }
        return;
      }
      case 'palace_fountain': {
        part('drum', 0, 0, 1.5, 150, 3, 110, '#a4916c');
        part('drum', 0, 0, 3, 145, 2, 105, '#748258');
        part('drum', 0, 0, 5, 116, 5, 88, '#ada18b');
        part('fountainBowl', 0, 0, 12, 114, 13, 86, '#d3c4a5');
        part('drum', 0, 0, 16.6, 101, 1, 74, '#569395');
        part('flutedColumn', 0, 0, 23, 27, 16, 27, '#ccbea2');
        part('fountainBowl', 0, 0, 32, 55, 14, 55, '#e0d2b4');
        part('drum', 0, 0, 37.7, 49, 1, 49, '#77aeb0');
        part('flutedColumn', 0, 0, 42, 14, 12, 14, '#d3c4a5');
        part('fountainBowl', 0, 0, 50, 27, 10, 27, '#e0d2b4');
        part('drum', 0, 0, 54, 24, 1, 24, '#83b4b0');
        const cycle = this.animT * 1.3;
        for (let i = 0; i < 4; i++) {
          const angle = Math.PI / 4 + i * Math.PI / 2;
          const dx = Math.cos(angle) * 25, dy = Math.sin(angle) * 25;
          part('drum', dx, dy, 27, 1.8, 21, 1.8, '#c6ebe4', 0, .55);
          const ripple = ((cycle * .48 + i / 4) % 1);
          part('ring', dx, dy, 17.3, 5 + ripple * 14, 1.4, 5 + ripple * 14, '#cbede4', 0, (1 - ripple) * .8);
          const phase = (cycle + i / 4) % 1;
          part('round', Math.cos(angle) * phase * 11, Math.sin(angle) * phase * 11,
            55 + 48 * phase * (1 - phase), 2.3, 5, 2.3, '#d7f1ec');
        }
        return;
      }
      case 'greek_column':
        part('block', 0, 0, 3, 48, 6, 48, '#ac9a80');
        part('block', 0, 0, 8, 40, 5, 40, '#d1c1a6');
        part('drum', 0, 0, 12, 34, 4, 34, '#dfd0b2');
        part('flutedColumn', 0, 0, 46, 29, 66, 29, '#e0d2b6');
        part('drum', 0, 0, 79.5, 27, 3, 27, '#bcac90');
        part('drum', 0, 0, 83, 34, 5, 34, '#d9cbae');
        part('block', 0, 0, 88, 37, 5, 37, '#e5d8bc');
        return;
      case 'triumphal_arch': {
        const stone = '#d6c6a9', trim = '#eadbbe', shade = '#aa967b';
        for (const side of [-1, 1]) {
          const pier = side * 94;
          part('block', pier, 0, 4, 64, 8, 76, shade);
          part('block', pier, 0, 11, 58, 6, 70, trim);
          for (let i = 0; i < 5; i++) {
            part('block', pier, 0, 21.6 + i * 15.7, 54, 15.2, 58, i % 2 ? '#c3b394' : stone);
          }
          for (const face of [-1, 1]) {
            part('block', pier, face * 31, 16, 30, 7, 10, trim);
            part('flutedColumn', pier, face * 31, 51, 21, 65, 17, trim);
            part('block', pier, face * 31, 85, 29, 6, 13, trim);
          }
          part('block', pier, 0, 90, 57, 5, 65, shade);
        }
        part('archSpandrel', 0, 0, 91, 92, 92, 54, stone);
        for (let i = 0; i < ARCH_STONES; i++) {
          const angle = (i - (ARCH_STONES - 1) / 2) * Math.PI / ARCH_STONES;
          const keystone = i === (ARCH_STONES - 1) / 2;
          part('archStone', 0, 0, 91, 92, 92, keystone ? 67 : 58,
            keystone ? trim : i % 2 ? '#c0ae92' : stone, 0, 1, angle);
        }
        part('block', 0, 0, 188, 244, 12, 62, shade);
        part('block', 0, 0, 204, 242, 22, 62, stone);
        part('block', 0, 0, 218, 252, 6, 71, trim);
        for (const face of [-1, 1]) {
          part('block', 0, face * 31.5, 204, 91, 15, 3, '#99846b');
          part('block', 0, face * 33.5, 204, 85, 10, 2, '#c5b08d');
          for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
            part('block', side * (61 + 15 * i), face * 31.5, 209, 6, 7, 3, trim);
          }
        }
        return;
      }
      case 'fountain': {
        part('drum', 0, 0, 3, 84, 6, 72, '#626962');
        part('drum', 0, 0, 9, 78, 8, 66, '#8d8f81');
        part('drum', 0, 0, 13, 82, 4, 70, '#c4bfaa');
        part('drum', 0, 0, 15, 71, 1.8, 59, '#408595');
        part('drum', 0, 0, 16, 62, .8, 50, '#61a9b2');
        const cycle = this.animT * .62 + (x % 97) / 97;
        for (const offset of [0, .5]) {
          const phase = (cycle + offset) % 1;
          const diameter = 23 + phase * 39;
          part('ring', 0, 0, 16.8, diameter, 2, diameter * .79, '#d2f3e9', 0, (1 - phase) * .76);
        }
        part('drum', 0, 0, 19, 22, 10, 20, '#8b9081');
        part('drum', 0, 0, 24, 25, 3, 22, '#c2baa3');
        part('round', 0, 2, 30, 19, 12, 20, '#e9ba43');
        part('round', 0, 8, 37, 13, 13, 12, '#ffdb66');
        part('round', 0, 14, 34, 8, 3, 6, '#ce7535');
        for (const side of [-1, 1]) part('round', side * 3, 12, 39, 1.8, 2.2, 1.8, '#332822');
        for (let stream = 0; stream < 4; stream++) {
          const angle = (stream + .5) * Math.PI / 2;
          for (const delay of [0, .34, .68]) {
            const phase = (cycle * 2 + delay + stream * .09) % 1;
            const reach = 9 + phase * 17;
            const height = 23 - phase * 6 + 35 * phase * (1 - phase);
            part('round', Math.cos(angle) * reach, Math.sin(angle) * reach, height,
              2.8 - phase, 3.6 - phase, 2.8 - phase, '#bde8ed', 0, .85 - phase * .24);
          }
        }
        return;
      }
      case 'duck_king_statue':
        part('block', 0, 0, 3, 62, 6, 62, '#5f594d');
        part('block', 0, 0, 11, 51, 10, 51, '#807563');
        part('block', 0, 0, 17, 57, 4, 57, '#c4b69a');
        part('block', 0, 26, 11, 23, 7, 1, '#ad8948');
        part('block', 0, 26.7, 11, 14, 1.1, .6, '#dfc48b');
        part('crown', 0, -16, 29, 20, 17, 17, '#a8792a');
        part('round', 0, -4, 31, 40, 26, 34, '#c39638');
        for (const side of [-1, 1]) {
          part('round', side * 16, -1, 33, 11, 17, 21, '#e3b54e');
          part('round', side * 8, 16, 51, 3.1, 3.3, 3.1, '#654722');
          part('round', side * 9, 18, 22, 11, 4, 10, '#b97a2c');
        }
        part('round', 0, 8, 49, 26, 25, 22, '#edc15a');
        part('round', 0, 20, 46, 15, 6, 12, '#ad6428');
        part('drum', 0, 8, 61, 25, 5, 22, '#a46d24');
        part('drum', 0, 8, 63, 24, 2, 21, '#ebba46');
        for (const dx of [-9, 0, 9]) part('crown', dx, 9, dx ? 67 : 70, 9, dx ? 11 : 16, 9, '#ffdb6d');
        part('crown', 0, 18, 64, 5, 6, 3, '#994943');
        return;
      case 'royal_lantern':
        part('block', 0, 0, 4, 18, 8, 18, '#756452');
        part('drum', 0, 0, 18, 6, 22, 6, '#633e2c');
        part('block', 0, 0, 35, 16, 19, 16, '#ef9740');
        for (const dx of [-7, 7]) for (const dy of [-7, 7]) part('block', dx, dy, 35, 2, 22, 2, '#713c2d');
        part('crown', 0, 0, 47, 23, 10, 23, '#ad542e');
        return;
      case 'king_vault_gate':
        for (const dx of [-52, 52]) {
          part('block', dx, 0, 20, 16, 40, 14, '#625846');
          part('block', dx, -7, 24, 6, 35, 2, '#b99752');
        }
        part('block', 0, 0, 45, 120, 10, 17, '#817057');
        part('block', 0, 0, 51, 116, 4, 20, '#d5b86e');
        part('drum', 0, 0, 56, 11, 6, 11, '#edd28a');
        return;
      case 'rune_pillar':
        part('block', 0, 0, 5, 29, 10, 29, '#665f57');
        part('block', 0, 0, 30, 18, 44, 18, '#91877b');
        part('crown', 0, 0, 54, 22, 15, 22, '#b4936d');
        for (const z of [22, 32, 42]) part('block', 0, 9.5, z, 9, 2, 1, '#dbaaeb');
        return;
      case 'stone_lion':
        part('block', 0, 0, 5, 32, 10, 50, '#777166');
        part('round', 0, -5, 21, 24, 23, 35, '#aaa08d');
        part('crown', 0, 10, 32, 25, 25, 21, '#817763');
        part('crown', 0, 15, 32, 17, 17, 17, '#c1b29a');
        for (const side of [-1, 1]) {
          part('crown', side * 10, 11, 42, 10, 10, 10, '#918774');
          part('round', side * 5, 22, 39, 3.5, 4, 3, '#373630');
        }
        part('crown', 0, 23, 35, 11, 8, 8, '#c1b29a');
        part('round', 0, 28, 36, 3.8, 2.8, 3.8, '#51483d');
        for (const dx of [-8, 8]) part('block', dx, 15, 13, 8, 7, 14, '#b4a694');
        return;
      case 'rope_coil':
        for (const z of [3, 6, 9]) part('ring', 0, 0, z, 35 - z, 12, 33 - z, '#bb925d');
        part('block', 9, 8, 2, 19, 3, 4, '#8f683f');
        return;
      case 'buoy':
        part('drum', 0, 0, 5, 23, 10, 23, '#813f32');
        part('crown', 0, 0, 15, 20, 22, 20, '#cf5b3e');
        part('drum', 0, 0, 21, 12, 4, 12, '#f6dda7');
        return;
      case 'pipe_run':
        for (const dy of [-5, 5]) {
          part('block', 0, dy, 8, 88, 7, 7, '#756452');
          for (const dx of [-35, 0, 35]) part('block', dx, dy, 7, 5, 12, 8, '#bd8659');
        }
        return;
      case 'cargo_net':
        // The net sits over a small load, with visible rope crossing the crown.
        part('block', 0, 0, 5, 48, 5, 39, '#584a37');
        part('block', -8, -3, 13, 21, 16, 25, '#657153');
        part('block', 9, 3, 12, 22, 14, 25, '#746345');
        part('crown', 0, 0, 19, 32, 13, 29, '#8b7753');
        for (const dx of [-17, -9, 0, 9, 17]) part('block', dx, 0, 25.5, 2.2, 2, 37, '#c3a36b');
        for (const dy of [-13, -6, 2, 10, 16]) part('block', 0, dy, 25.5, 49, 2, 2.2, '#c3a36b');
        // Two diagonal lashings make the woven cover readable at game scale.
        this.stamp('block', x, y, 27, 2.6 * scale, 2.2 * scale, 55 * scale, '#d3b37a', rot + Math.PI / 4);
        this.stamp('block', x, y, 27, 2.6 * scale, 2.2 * scale, 55 * scale, '#d3b37a', rot - Math.PI / 4);
        return;
      case 'water_bucket':
        part('drum', 0, 0, 8, 22, 15, 22, '#815a37');
        part('drum', 0, 0, 16, 25, 6, 25, '#9b7147');
        part('ring', 0, 0, 19, 24, 2, 24, '#8e9891');
        part('drum', 0, 0, 20, 16, 1.2, 16, '#355e67');
        for (const z of [5, 15]) part('ring', 0, 0, z, z === 5 ? 23 : 25, 1.4, z === 5 ? 23 : 25, '#b5a17a');
        for (const dx of [-8, 8]) part('block', dx, 0, 11, 2, 14, 2, '#d1b07a');
        return;
      case 'trash_bin':
        part('drum', 0, 0, 13, 24, 25, 24, '#3d6862');
        part('drum', 0, 0, 26, 28, 5, 28, '#314b48');
        part('block', 0, -3, 29, 11, 1.5, 7, '#202f2c');
        part('block', -10, 0, 8, 2, 9, 2, '#b9a888');
        part('block', 10, 0, 8, 2, 9, 2, '#b9a888');
        return;
      case 'mailbox':
        part('drum', 0, 2, 10, 5, 20, 5, '#5c5140');
        part('block', 0, 0, 26, 25, 20, 21, '#3d7180');
        part('crown', 0, -1, 37, 27, 5, 23, '#547f87');
        part('block', 0, -10.5, 27, 12, 2, 2, '#263a3c');
        part('block', 14, 0, 28, 8, 2, 2, '#a94a3c');
        part('block', 14, 0, 34, 2, 11, 2, '#c65442');
        return;
      case 'bench_park':
        for (const dy of [-7, 0, 7]) part('block', 0, dy, 17, 54, 3, 5, dy === 0 ? '#a87e4e' : '#916940');
        for (const dx of [-21, 21]) {
          part('block', dx, 5, 7, 4, 14, 4, '#4c4b3d');
          part('block', dx, -7, 16, 4, 23, 4, '#554a39');
        }
        for (const dy of [-11, -4]) part('block', 0, dy, 31, 54, 4, 4, '#a77b49');
        return;
      case 'wood_bridge': {
        const length = prop.len ?? 180, width = prop.width ?? 70;
        part('block', 0, 0, 4, length, 7, width, '#60442c');
        const plankCount = Math.max(8, Math.floor(length / 13));
        const plankSpacing = length / plankCount;
        for (let i = 0; i < plankCount; i++) {
          const dx = -length / 2 + plankSpacing * (i + .5);
          const tone = i % 3 === 0 ? '#aa8050' : i % 3 === 1 ? '#987147' : '#b28a55';
          part('block', dx, 0, 9, plankSpacing - 1.5, 3, width - 8, tone);
          part('block', dx, 0, 10.8, 1, .7, width - 8, '#c49c66');
        }
        for (const side of [-1, 1]) {
          part('block', 0, side * (width / 2 - 3), 11, length, 6, 6, '#6f4e31');
          for (let dx = -length / 2 + 16; dx < length / 2; dx += 42)
            part('block', dx, side * (width / 2 - 3), 14, 5, 12, 6, '#775638');
        }
        return;
      }
        return;
      case 'ingot_stack':
        for (const dy of [-10, 0, 10]) part('block', 0, dy, 4, 44, 8, 9, '#666968');
        for (const dy of [-5, 5]) part('block', 0, dy, 11, 35, 6, 9, '#a7a49a');
        return;
      case 'spore_pod':
        for (const dx of [-9, 0, 9]) {
          part('drum', dx, dx * .4, 8, 4, 16, 4, '#767440');
          part('crown', dx, dx * .4, dx ? 14 : 22, 14, dx ? 16 : 25, 14, '#9d803c');
          part('round', dx, dx * .4, dx ? 20 : 30, 4, 4, 4, '#dfd978');
        }
        return;
      case 'cattail':
        for (const dx of [-9, 0, 8]) {
          part('drum', dx, dx * .45, 10, 2, 20, 2, '#738655');
          part('drum', dx, dx * .45, 22 + dx * .3, 4, 10, 4, '#815c3a');
        }
        return;
      case 'well':
        part('drum', 0, 0, 10, 48, 20, 48, '#8c8981');
        part('drum', 0, 0, 21, 42, 4, 42, '#b2a796');
        part('drum', 0, 0, 24, 34, 2, 34, '#395960');
        for (const dx of [-17, 17]) part('block', dx, 0, 34, 4, 29, 4, '#795639');
        part('block', 0, 0, 48, 41, 5, 6, '#a4774e');
        return;
      case 'bus_stop':
        for (const dx of [-32, 32]) part('block', dx, -12, 22, 5, 44, 5, '#546565');
        part('block', 0, -13, 25, 64, 28, 3, '#6c8c88');
        part('block', 0, 0, 45, 76, 6, 36, '#526e70');
        part('block', 0, 3, 16, 49, 5, 11, '#aa895b');
        part('block', 29, 15, 26, 12, 12, 3, '#eacb74');
        // 站牌：蓝底 + 暖色线路条，俯视下也容易辨认
        part('drum', 30, -16, 20, 4, 40, 4, '#3e4a4c');
        part('block', 30, -16, 37, 19, 18, 3, '#285b6b');
        part('block', 30, -16, 39, 13, 4, 3.5, '#f2d995');
        part('block', 30, -16, 32, 9, 3, 3.5, '#9fd8e0');
        return;
      case 'signpost': {
        part('drum', 0, 0, 3, 13, 6, 13, '#665b46');
        part('block', 0, 0, 27, 5, 52, 5, '#79694e');
        const boards = [
          { z: 46, dy: 9, w: 50, h: 11, col: '#2e7d72' },
          { z: 34, dy: -11, w: 42, h: 10, col: '#a56f3c' },
        ];
        for (const board of boards) {
          part('block', 0, board.dy, board.z, board.w, board.h, 3, board.col);
          block(-board.w / 2 - 3, board.dy, board.z, 10, 10, 3, board.col, rot + Math.PI / 4);
          block(board.w / 2 + 3, board.dy, board.z, 10, 10, 3, board.col, rot + Math.PI / 4);
          part('block', 0, board.dy, board.z + 1.8, board.w * .55, 2.6, 3.5, '#e8d7a4');
        }
        return;
      }
      case 'laundry_line':
        for (const dx of [-30, 30]) part('block', dx, 0, 18, 4, 36, 4, '#6d553c');
        part('block', 0, 0, 34, 62, 1.5, 1.5, '#b79a72');
        for (const [dx, color] of [[-16, '#e3cfaa'], [0, '#a6584b'], [17, '#92ada0']] as const)
          part('block', dx, 0, 27, 12, 15, 2, color);
        return;
      case 'lava_pool':
      case 'lava_fissure': {
        const pool = kind === 'lava_pool';
        const width = pool ? 134 : 118, depth = pool ? 98 : 35;
        part('groundPatch', 0, 0, .8, width + 20, 1, depth + 23, '#272124');
        part('groundPatch', 0, 0, 1.3, width, 1, depth, '#87361e');
        part('groundPatch', 0, 0, 1.6, width * .91, 1, depth * .83, '#de5425');
        const drift = this.animT * 1.25 + x * .03;
        this.stampGlow('groundPatch', x, y, 2.05, width * scale * .93, 1, depth * scale * .85,
          '#ff6330', rot, .12 + .06 * Math.sin(drift));
        const fragments = pool ? 10 : 7;
        for (let i = 0; i < fragments; i++) {
          const a = i * Math.PI * 2 / fragments;
          part('crown', Math.cos(a) * width * .46, Math.sin(a) * depth * .44,
            2.5, 11 + i % 3 * 5, 7 + i % 3 * 3, pool ? 12 : 8, i % 2 ? '#493335' : '#29252a');
        }
        for (let i = 0; i < (pool ? 6 : 3); i++) {
          const a = i * 2.4 + drift * .22;
          const dx = Math.cos(a) * width * .27, dy = Math.sin(a) * depth * .26;
          part('groundPatch', dx, dy, 2.2, 14 + 5 * (i % 3), 1, 5 + Math.sin(drift + i) * 1.8, '#ffc45e');
          if (i % 2) continue;
          const progress = (drift * .47 + i * .39) % 1;
          this.stampGlow('crown', x + dx * scale + progress * 11, y + dy * scale - progress * 7, 4 + progress * 29,
            2.7, 2.7, 2.7, '#ff9b4a', 0, (1 - progress) * .85);
        }
        if (pool) for (let i = 0; i < 5; i++) {
          const a = i * 2.39996 + .38;
          part('groundPatch', Math.cos(a) * width * .36, Math.sin(a) * depth * .34,
            2.5, 21 + i * 2, 1, 8 + i * 2, i % 2 ? '#74402d' : '#4f302a');
        }
        return;
      }
      case 'basalt_spires': {
        part('groundPatch', 0, 0, .8, 75, 1, 56, '#2e272b');
        for (let i = 0; i < 5; i++) {
          const a = i * 2.39996;
          const r = i ? 17 : 0;
          const height = [39, 22, 30, 16, 25][i];
          part('drum', Math.cos(a) * r, Math.sin(a) * r, height * .47, 16, height, 16,
            i % 2 ? '#53464a' : '#39363d');
          part('crown', Math.cos(a) * r, Math.sin(a) * r, height - 2, 16, 9, 16, '#5b4c4f');
        }
        return;
      }
      case 'steam_vent': {
        part('groundPatch', 0, 0, .9, 46, 1, 37, '#30282a');
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5;
          part('crown', Math.cos(a) * 11, Math.sin(a) * 9, 3, 11, 9, 9, '#5b4240');
        }
        for (let i = 0; i < 4; i++) {
          const age = (this.animT * .43 + i / 4 + (x % 71) / 71) % 1;
          part('round', age * 35, age * 17, 5 + age * 68, 9 + age * 24, 8 + age * 15, 11 + age * 20,
            '#9d8780', 0, (1 - age) * .42);
        }
        return;
      }
    }
    if(['delivery_truck','pickup_truck','dump_truck','container_truck','flatbed'].includes(kind)) {
      const cargo=kind==='dump_truck'?'#bd942c':kind==='pickup_truck'?'#3679ad':kind==='delivery_truck'?'#d8d2c0':'#7e7969';
      const truckW=kind==='pickup_truck'?46:54, truckL=kind==='flatbed'?104:124;
      for(const side of [-1,1]) for(const along of [-.31,.31]) {
        const wheel=side*truckW*.48, offset=along*truckL;
        this.stamp('drum',x+wheel*cos-offset*sin,y+wheel*sin+offset*cos,7,14*scale,12*scale,20*scale,'#292b2b',rot);
      }
      block(0,kind==='flatbed'?17:0,13,truckW,16,truckL,cargo);
      block(0,-truckL*.28,24,truckW*.82,15,truckL*.34,kind==='container_truck'?'#677b68':kind==='delivery_truck'?'#eee5cc':'#477eae');
      block(0,-truckL*.39,32,truckW*.68,11,3,'#263642');
      if (kind === 'container_truck') {
        this.shippingContainer(x - sin * 24 * scale, y + cos * 24 * scale, rot + Math.PI / 2,
          72 * scale, 48 * scale, 28 * scale, 19, Math.round(x), this.actorAlpha);
      }
      if(kind==='dump_truck')block(0,truckL*.22,28,truckW*.72,12,truckL*.36,'#c8982d');
      block(-truckW*.36,-truckL*.28,12,4,8,truckL*.48,'#ece3cb');
      block(truckW*.36,-truckL*.28,12,4,8,truckL*.48,'#ece3cb');
      return;
    }
    if (this.mapId==='hatchery' && kind==='egg_nest' && x===3240 && y===1086 && !prop.solid) {
      // Keep all original shells and resting positions. The two nested bands
      // are only soft woven walls, not a new object or an interaction marker.
      contactShadow(54,39);
      this.stamp('round',x,y,4,54*scale,7,39.15*scale,'#8b5942',rot);
      part('smooth',0,0,7.1,43,5.8,29,'#cfaa75');
      for(let j=0;j<9;j++){
        const a=(j+.15)*Math.PI*2/9, ca=Math.cos(a),sa=Math.sin(a);
        const tangent=Math.atan2(14*ca,-21*sa);
        part('smooth',21*ca,14*sa,8.8,16,6,6.6,j%2?'#af7347':'#ba8150',0,1,0,tangent);
        part('smooth',21*ca,14*sa,11.4,16,4.5,5.2,j%2?'#d0a374':'#c69460',0,1,0,tangent+.20);
      }
      for (const [u,v,a] of [[-12,12,-.55],[-6,13.6,-.28],[0,14,.02],[6,13.6,.32],[12,12,.55]]) {
        part('block',u,v,13.8,3.7,.8,1.15,'#e2b87e',0,1,0,a);
      }
      const radius=27*scale;
      for(let i=0;i<3;i++)this.stamp('round',x+(i-1)*radius*.4,y+((i%2)-.5)*radius*.22,13,13*scale,18*scale,11*scale,'#f1dfad');
      return;
    }
    if(kind==='egg_nest'||kind==='nest_cluster') {
      const radius=(kind==='egg_nest'?27:48)*scale;
      this.stamp('round',x,y,4,radius*2,7,radius*1.45,'#725638',rot);
      for(let i=0;i<7;i++) {
        const a=i*Math.PI*2/7, px=x+Math.cos(a)*radius*.68,py=y+Math.sin(a)*radius*.48;
        this.stamp('drum',px,py,8,5*scale,8*scale,24*scale,'#957047',a);
      }
      for(let i=0;i<3;i++)this.stamp('round',x+(i-1)*radius*.4,y+((i%2)-.5)*radius*.22,13,13*scale,18*scale,11*scale,'#f1dfad');
      if (kind === 'egg_nest') {
        contactShadow(54, 39);
        part('block', -12, 11, 10.2, 13, 1, 2.3, '#c69d63', 0, 1, .17);
        part('block', 12, 9, 10.2, 12, 1, 2.1, '#bb905a', 0, 1, -.2);
      }
      return;
    }
    if(kind==='barrels') { for(let i=0;i<3;i++)this.stamp('drum',x+(i-1)*15*scale,y+(i%2)*7*scale,11,15*scale,23*scale,15*scale,i===1?'#52615c':'#934e3a',rot); return; }
    if (kind === 'gunship_helicopter') {
      const spin = vehicle ? vehicle.propeller : .42;
      const turning = !!vehicle && (vehicle.flying || altitude > 1);
      const glowPart = (dx: number, dy: number, z: number, w: number, h: number, d: number, color: string, alpha = 0.85) => {
        const localX = dx - pivotX, localY = dy - pivotY;
        if (hover) {
          const p = hover.point.set(scale * (localX * cosAssembly - localY * sinAssembly),
            (z - 27) * scale, scale * (localX * sinAssembly + localY * cosAssembly));
          p.applyQuaternion(hover.tilt).add(hover.offset);
          this.stampGlow('round', originX + p.x, originY + p.z, altitude + 27 * scale + p.y,
            w * scale, h * scale, d * scale, color, assembly, this.actorAlpha * alpha, 0, 0, hover.tilt);
          return;
        }
        this.stampGlow('round', originX + scale * (localX * cosAssembly - localY * sinAssembly),
          originY + scale * (localX * sinAssembly + localY * cosAssembly),
          z * scale + altitude, w * scale, h * scale, d * scale, color, assembly, this.actorAlpha * alpha);
      };
      drawApacheHelicopter(part, glowPart, contactShadow, prop.paint, altitude, spin, turning, !!vehicle?.wreck);
      return;
    }
    if (kind === 'fighter_jet' || kind === 'fighter_jet_parked') {
      const parked = kind === 'fighter_jet_parked' || (vehicle !== undefined && altitude < 10);
      const hull = vehicle?.wreck ? '#534740' : '#ffebbc';
      const wing = vehicle?.wreck ? '#49423c' : '#328d9c';
      this.stamp('round', x, y + 3, .45, 110 * scale, .7, 102 * scale, '#303b3c', rot, this.actorAlpha * .32);
      part('fighterHull', 0, 0, 16, 1, .78, 1, hull);
      part('fighterGlove', 0, 0, 16, 1, 1, 1, hull);
      part(vehicle?.wreck ? 'fighterWingRoot' : 'fighterWing', 0, 0, 15, 1, 1, parked && !vehicle?.wreck ? .81 : 1, wing);
      part('fighterTail', 0, 0, 14, 1, 1, 1, wing);
      part('round', 0, -25, 23, 14, 12, 33, '#344c58');
      part('round', -1.7, -29, 28, 5, 2, 22, '#799ca5');
      for (const side of [-1, 1]) {
        part('round', side * 10.5, 28, 14, 16, 13, 53, '#69777c');
        part('block', side * 11, 1, 15, 10, 7, 3, '#333f45');
        part('drum', side * 10.5, 49, 14, 12, 10, 12, '#525b5b', Math.PI / 2);
        part('drum', side * 10.5, 54, 14, 8, 2, 8, '#303334', Math.PI / 2);
        part('fighterFin', side * 11.5, 0, 18, 1, 1, 1, vehicle?.wreck ? '#59696e' : '#ee7357');
        if (!vehicle?.wreck) part('block', side * 49, parked ? 19 : 25, 17, 6, 1.8, 4, side < 0 ? '#a84b3b' : '#4e785f');
        part('block', side * 14, 21, 7, 2.5, 10, 3, '#687073');
        part('drum', side * 14, 21, 3.6, 7, 3, 7, '#303738', 0, Math.PI / 2);
      }
      part('block', 0, -31, 7, 2.5, 10, 3, '#687073');
      part('drum', 0, -31, 3.4, 6, 3, 6, '#303738', 0, Math.PI / 2);
      if(!vehicle?.wreck) planePatch(part,parked,false);
      return;
    }
    if (kind==='rowboat') {
      const f=ROWBOAT_FINISH, w=ROWBOAT_WIDTH, l=ROWBOAT_LENGTH;
      part('rowboatHull',0,0,8,w,15,l,f.hull);
      part('rowboatInterior',0,0,8,w,15,l,f.cockpit);
      part('rowboatPiping',0,0,8,w,15,l,f.piping);
      for (const x of [-7,0,7]) part('smooth',x,0,6.7,6.3,1.2,58,f.deck);
      for (const y of [-9,15]) part('smooth',0,y,12,36,4,8,f.seat);
      part('smooth',0,15,14,28,3,6.4,f.cushion);
      part('smooth',0,13.4,15.3,19,1,1,f.piping);
      for (const side of [-1,1]) {
        part('smooth',side*15,0,14.4,2.1,2.2,46,f.oar);
        part('smooth',side*15,24,14.2,6.2,2.2,10,f.piping);
      }
      for (const [x,z] of ROWBOAT_OUTLINE)
        part('smooth',x*w*.96,z*l*.97,14.2,2,1.15,2.6,f.piping);
      part('ring',0,-39,12.6,10,2,5.8,f.rope);
      return;
    }
    if(kind==='fishing_boat'||kind==='speedboat') {
      // Keep the former 38x93 footprint while replacing the slab with a low-poly,
      // double-pointed shell and a recessed cockpit shared by the motorboats.
      const hullW=Math.max(18/scale,38), hullL=Math.max(54/scale,93);
      const hullColor=kind==='fishing_boat'?'#496c70':'#d1d4ca';
      const insideColor=kind==='fishing_boat'?'#263f43':'#263b43';
      part('boatHull',0,0,7,hullW,12,hullL,hullColor);
      part('boatInterior',0,0,7,hullW,12,hullL,insideColor);
      if(kind==='fishing_boat') {
        // Small raised helm cabin, pale roof and windshield distinguish the work boat.
        part('block',0,-16,13,15,10,19,'#3e5e61');
        part('block',0,-16,18.5,17,2,21,'#b8b7a1');
        part('block',0,-6.5,15,11,5,2.2,'#91b8bd');
        part('block',0,12,9,24,3,3,'#b28d5c');
        part('block',-14,0,8,2,1.5,42,'#c3a06a');
        part('block',14,0,8,2,1.5,42,'#c3a06a');
      } else {
        // Sport-boat cockpit and bright twin pinstripes, with a low front screen.
        for(const side of [-1,1])part('block',side*13,0,8,2.2,1.5,46,'#c1493a');
        part('block',0,-15,12,15,7,17,'#263e49');
        part('block',0,-8.5,17,14,5,2.4,'#86bac4');
        part('block',0,3,9,13,2.5,6,'#647c80');
      }
      return;
    }
    if(kind==='hangar' && this.mapId==='skerries'){
      contactShadow(140,92);
      part('plushBlock',0,0,23,128,46,80,'#e4ba80');
      part('hangarRoof',0,0,63,141,40,92,'#39878c');
      for(let i=-2;i<=2;i++)part('hangarRoof',0,i*21,65,144,40,6,'#8ed4ca');
      part('plushBlock',0,40,20,97,40,6,'#46566a');
      for(const side of [-1,1]){
        part('plushBlock',side*45,43,20,19,42,5,'#bd6446');
        part('plushBlock',side*55,44,36,9,9,6,'#ffdb74');
      }
      part('plushBlock',0,44,45,110,6,9,'#fff0cb');
      return;
    }
    if(kind==='hangar') {
      // Arch-roof hangar: tall shell, ribbed roof segments and a lit door mouth.
        const w=128,d=80,wallH=52;
      block(0,0,wallH/2,w,wallH,d,'#7d838a');
      const ribs=5;
      for(let i=0;i<ribs;i++) {
        const f=(i+.5)/ribs;
        block(0,0,wallH+Math.sin(Math.PI*f)*34*scale,w*(1/ribs),10*scale,d,'#5f666e');
      }
      block(0,-d*.48,wallH*.4,w*.7,wallH*.8,6,'#33383d');
      this.stampGlow('disc',x,y-d*.46,2,w*.62,4,w*.5,'#ffe9a8',rot,.35);
      return;
    }
    if(kind==='furnace_vent') {
      this.stamp('drum',x,y,16,30*scale,32*scale,30*scale,'#3d3330',rot);
      this.stamp('drum',x,y,34,20*scale,8*scale,20*scale,'#6e4a3a',rot);
      const flicker=.55+.4*Math.sin(this.animT*9+x);
      this.stampGlow('disc',x,y,40*scale,26*scale,10*scale,26*scale,'#ff7b2e',rot,flicker);
      return;
    }
    if(kind==='frost_pylon') {
      this.stamp('crown',x,y,scale*20,scale*26,scale*64,scale*26,'#a8d8e8',rot);
      this.stamp('crown',x,y,scale*52,scale*14,scale*22,scale*14,'#d7f4ff',rot);
      this.stampGlow('disc',x,y,3,34*scale,3,34*scale,'#7fd8ef',rot,.3);
      return;
    }
    if(kind==='snow_drift') {
      part('distantRound',0,0,4,86,9,58,'#a7c5e4');
      part('round',-6,0,9,69,18,55,'#e9f9ff');
      part('distantRound',20,4,7,48,14,39,'#d2ebff');
      return;
    }
    if(kind==='stone_bridge' && this.mapId==='skerries'){
      const length=prop.len!,width=prop.width!,n=Math.ceil(length/34),span=length/n;
      part('block',0,0,3,length,6,width,'#736d71');
      for(let i=0;i<n;i++){
        const dx=(i-(n-1)/2)*span;
        // Offset the seams of the two padded masonry courses.
        const seam=i%2?13:-13;
        for(const side of [-1,1]){
          const run=width/2-5-side*seam;
          part('plushBlock',dx,seam+side*run/2,6,span+.45,7,run,
            (i+side+1)%3===0?'#b7adb2':i%2?'#d5bfa6':'#e6d4b9');
        }
        for(const side of [-1,1]){
          const edge=side*(width/2-6);
          part('plushBlock',dx,edge,12,span-.5,19,16,i%2?'#928793':'#a39aa0');
          part('plushBlock',dx,edge,22,span,6,18,'#f3e1c3');
          part('smooth',dx,edge-side*12,10,12,2,3,'#aa8266');
          if(i===0||i===n-1){
            part('smooth',dx,edge,21,23,36,23,'#82768a');
            part('round',dx,edge,42,18,19,18,'#ffcd72');
            part('smooth',dx,edge,51,20,5,20,'#7e625a');
          }
        }
      }
      return;
    }
    if(kind==='stone_bridge') {
      const length = prop.len ?? 270, width = prop.width ?? 80;
      part('block', 0, 0, 3, length, 6, width, '#9c9487');
      const slabs = Math.ceil(length / 15);
      for (let i = 0; i < slabs; i++) {
        part('block', ((i + .5) / slabs - .5) * length, 0, 6, length / slabs - .75, 1.5,
          width - 10, i % 2 ? '#b6ad9b' : '#c3b9a6');
      }
      for (const side of [-1, 1]) {
        part('block', 0, side * (width / 2 - 3), 9, length, 8, 5, '#897e71');
        part('block', 0, side * (width / 2 - 3), 13, length, 2, 6, '#cfc1aa');
      }
      return;
    }
    if (kind === 'large_radar_dish') {
      contactShadow(105, 86);
      if (this.mapId === 'airbase') stampR5AirDishStand(part);
      else {
        part('block', 0, 0, 5, 85, 10, 85, '#777d78');
        part('drum', 0, 0, 34, 22, 56, 22, '#5c7375');
        for (const dx of [-23, 23]) {
          part('block', dx, 0, 26, 11, 53, 12, '#92a5a3', 0, 1, dx > 0 ? .42 : -.42);
        }
        part('drum', 0, 0, 63, 31, 17, 31, '#bcc6b8');
      }
      const yaw = (x * .013 + y * .02) % TAU + this.animT * (.14 + (x % 7) * .01);
      const tilt = .94, radius = 132 * scale, centerHeight = 80 * scale;
      const mount = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
      this.stamp('dish', x, y, centerHeight, radius, radius * .40, radius, this.mapId === 'airbase' ? '#8eaeaa' : '#a5bcbb', 0, this.actorAlpha, tilt, 0, mount);
      const c = Math.cos(yaw), s = Math.sin(yaw);
      if (this.mapId === 'airbase') stampR5AirDishRim((px,py,pz,w,h,d,color)=>
        this.stamp('ring',px,py,pz,w,h,d,color,0,this.actorAlpha,tilt,0,mount),x,y,centerHeight,c,s,tilt,radius);
      const feedOffset = 35 * Math.sin(tilt) * scale;
      const feedHeight = centerHeight + 35 * Math.cos(tilt) * scale;
      this.stamp('drum', x - s * feedOffset / 2, y + c * feedOffset / 2, (centerHeight + feedHeight) / 2,
        5 * scale, 35 * scale, 5 * scale, '#596d70', 0, this.actorAlpha, tilt, 0, mount);
      this.stamp('round', x - s * feedOffset, y + c * feedOffset, feedHeight, 15 * scale, 13 * scale, 15 * scale, '#d6ba77');
      return;
    }
    if(kind==='radar_station') {
      block(0,0,18,46*scale,36*scale,46*scale,'#5b626a');
      this.stamp('drum',x,y,44,7*scale,34*scale,7*scale,'#464d55',rot);
      const sweep=this.animT*(prop.sweepRate ?? 1.4) + (prop.sweepRate === undefined ? 0 : rot);
      this.stamp('block',x+Math.cos(sweep)*16,y+Math.sin(sweep)*16,66,34*scale,5*scale,26*scale,'#c9d4da',sweep);
      this.stampGlow('disc',x+Math.cos(sweep)*30,y+Math.sin(sweep)*30,66,16*scale,5,16*scale,'#7fd8ef',sweep,.5);
      return;
    }
    if(kind==='missile_rack') {
      block(0,0,10,40*scale,20*scale,30*scale,'#54595f');
      for(let i=0;i<3;i++)this.stamp('drum',x+(i-1)*11*scale,y,26,8*scale,26*scale,8*scale,'#6e7a4f',rot+Math.PI/12);
      return;
    }
    if (kind === 'sandbag_wall') {
      this.sandbagWall(x, y, rot, 68 * scale, 40 * scale, 26 * scale, this.actorAlpha);
      return;
    }
    if (kind === 'fuel_tank') {
      part('block', 0, 0, 2, 44, 4, 52, '#555955');
      for (const dy of [-15, 15]) {
        part('block', 0, dy, 8, 32, 10, 7, '#4a514d');
        part('horizontalDrum', 0, dy, 25, 37, 37, 3, '#62685e');
      }
      part('horizontalDrum', 0, 0, 25, 35, 35, 40, '#929982');
      for (const side of [-1, 1]) {
        part('round', 0, side * 19, 25, 35, 35, 14, '#a7ac93');
        // Diagonal hazard placard on each visible side of the tank.
        part('block', side * 17.25, 0, 25, 1.6, 11, 11, '#494534', Math.PI / 4);
        part('block', side * 18.25, 0, 25, 1.2, 8.3, 8.3, '#edb43d', Math.PI / 4);
        part('block', side * 19, 0, 26.4, .9, 4, 1.4, '#483c31');
        part('block', side * 19, 0, 22.9, .9, 1.4, 1.4, '#483c31');
      }
      part('drum', 0, -7, 43, 12, 3, 12, '#555e54');
      part('drum', 0, -7, 45, 9, 2, 9, '#cdba7c');
      part('drum', 0, 10, 44, 4, 8, 4, '#68726c');
      part('drum', 0, 10, 48, 9, 2, 9, '#aa4d39');
      return;
    }
    if(kind==='antenna_mast') {
      if(this.mapId==='airbase' && stampAirbaseRelay(prop,part)) return;
      this.stamp('drum',x,y,44,4*scale,88*scale,4*scale,'#9aa0a8',rot);
      for(let i=1;i<=3;i++) {
        const z=18*i;
        block(0,0,z,34*scale-i*8*scale,3,4*scale,'#7e858d',rot);
        block(0,0,z,4*scale,3,34*scale-i*8*scale,'#7e858d',rot);
      }
      const blink=(Math.sin(this.animT*4+x)>0)?1:.15;
      this.stampGlow('round',x,y,92*scale,7,7,7,'#ff5a4a',rot,blink);
      return;
    }
    if(kind==='street_lamp') {
      this.stamp('drum',x,y,26,6*scale,52*scale,6*scale,'#5a6068',rot);
      block(6*scale,0,52*scale,16*scale,5*scale,4*scale,'#5a6068',rot);
      this.stampGlow('disc',x+10*scale,y,54*scale,15*scale,6,15*scale,'#ffe9a8',rot,.65);
      return;
    }
    if (kind === 'transport_plane') {
      const postal = this.mapId === 'skerries' && !!vehicle && !vehicle.wreck && !vehicle.hostile && !vehicle.airstrike;
      const body = vehicle?.wreck ? '#514740' : postal ? '#ffe9bc' : '#ffca77';
      const wing = vehicle?.wreck ? '#49423c' : postal ? '#329da6' : '#b84c68';
      this.stamp('round', x, y + 4, .45, 147 * scale, .7, 151 * scale, '#303b38', rot, this.actorAlpha * .34);
      part('cargoHull', 0, 0, 25, 1, .90, 1, body);
      part(vehicle?.wreck ? 'cargoWingRoot' : 'cargoWing', 0, 0, 37, 1, 1, 1, wing);
      part('cargoTail', 0, 0, 35, 1, 1, 1, wing);
      part('cargoFin', 0, 0, 34, 1, 1, 1, postal ? '#ee6e51' : '#64716b');
      if (!postal && !vehicle?.wreck) planePatch(part,false,true);
      if (postal) {
        // 奶油色的玩具机身，珊瑚色软鼻，机翼两侧缝上同款空邮信封贴布。
        part('round', 0, -72, 23, 25, 19, 18, '#ee7752');
        for (const s of [-1, 1]) {
          part('plushBlock', s * 48, -8, 39.5, 18, 3, 12, '#ffeab3');
          for (const d of [-1, 1]) {
            assembly = rot - d * .55;
            part('block', s * 48 + d * 4, -10, 41.2, 10, 1, 1.8, '#d9694d');
          }
          assembly = rot;
          for (const py of [-40, -28, -16]) part('round', s * 10, py, 33, 9, 8, 8, '#32657b');
        }
      }
      part('round', 0, -65, 32, 22, 8, 18, '#3b5057');
      part('block', 0, -67, 36.3, 2, 1, 13, body);
      part('block', 0, 60, 20, 10, 2, 26, '#5f6d64', .29);
      for (const side of [-1, 1]) {
        if (!vehicle?.wreck) for (const [dx, dy] of [[34, -19], [63, -16]]) {
          part('round', side * dx, dy, 33, 13, 13, 34, postal ? '#ed7453' : '#626f6b');
          part('drum', side * dx, dy - 18, 33, 7, 8, 7, '#425252', Math.PI / 2);
          const spin = vehicle?.propeller ?? 0;
          part('block', side * dx, dy - 22, 33, 26, 2, 2, '#3b4546', 0, 1, spin);
          part('block', side * dx, dy - 22, 33, 2, 26, 2, '#3b4546', 0, 1, spin);
          for (const tip of [-1, 1]) part('block', side * dx + tip * Math.cos(spin) * 12, dy - 22,
            33 + tip * Math.sin(spin) * 12, 3, 2, 2.5, '#b39a5e', 0, 1, spin);
        }
        part('round', side * 14, 12, 15, 12, 13, 37, '#69746a');
        for (const dy of [9, 20]) part('drum', side * 13, dy, 5, 10, 5, 10, '#333a39', 0, Math.PI / 2);
        if (!vehicle?.wreck) part('block', side * 83, -11, 38, 5, 2.5, 4, side === 1 ? '#4f826e' : '#9d4f41');
      }
      part('block', 0, -49, 8, 3, 12, 4, '#727971');
      part('drum', 0, -49, 4.5, 9, 5, 9, '#333a39', 0, Math.PI / 2);
      return;
    }
    if (kind === 'parked_jeep') {
      this.parkedCover(x, y, rot, 34 * scale, 58 * scale, scale, this.actorAlpha);
      return;
    }
    if (kind === 'ice_block') {
      // 冰砖堆：三只半透明冰箱错落叠放，顶面压雪、正面压一道深冰（配色照抄 2D 的三只冰箱）。原来
      // ice_block / ice_crystal 共用一个 crown 团块，摆在冰霜雪原上读成「淡青色毛球」，和 2D 完全对不上。
      contactShadow(52, 36);
      const ice = '#9bd1d8', iceTop = '#d4f3f6', iceDeep = '#5c9fb3';
      const crate = (dx: number, dy: number, z: number, w: number, h: number, d: number) => {
        part('block', dx, dy, z, w, h, d, ice);
        part('block', dx, dy, z + h / 2, w - 3, 2.4, d - 3, iceTop);
        part('block', dx, dy + d / 2 - 1.2, z, w - 4, h - 5, 2.4, iceDeep);
      };
      crate(-9, -7, 17, 24, 34, 20);
      crate(10, -2, 15, 25, 30, 21);
      crate(-1, 9, 13, 23, 26, 18);
      return;
    }
    if (kind === 'ice_crystal') {
      // 冰晶簇：三根高低不一的冰棱 + 一圈雪底（配色照抄 2D 的三片冰棱）。
      contactShadow(50, 34);
      part('smooth', 0, 2, 3, 44, 6, 30, '#e9f6fa');
      part('pine', -11, -5, 21, 17, 42, 17, '#92dae8');
      part('pine', 10, -7, 26, 19, 52, 19, '#a6e6ef');
      part('pine', 1, 9, 17, 15, 34, 15, '#7fc8dc');
      return;
    }
    if (kind === 'crate_stack') {
      // 橄榄绿毡布军用箱：奶油缝线 + 四颗黄铜纽扣，不再是美漫金属箱。
      const felt = '#5c704a', thread = '#dfd0a9', button = '#d9c89d';
      contactShadow(76, 32);
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 22, z = 10 + (i === 1 ? 18 : 0);
        block(dx, 0, z, 30, 22, 28, felt);
        for (const side of [-1, 1]) block(dx + side * 12, 0, z, 3, 24, 30, thread);
        block(dx, 0, z + 11, 31, 3, 29, '#72865b');
        for (let u = -9; u <= 9; u += 6) block(dx + u, 0, z + 13, 2.2, 1, 3, thread);
        for (const side of [-1, 1]) part('drum', dx + side * 8, 0, z + 13.4, 3.4, 1.2, 3.4, button);
      }
      return;
    }
    if(kind==='hay_bale') {
      part('block', 0, 0, 11, 72, 22, 36, '#b18b3f');
      part('block', 0, 0, 23, 69, 4, 34, '#d5ae58');
      for (const dx of [-16, 16]) {
        part('block', dx, 0, 25, 2.4, 2, 36, '#74603a');
        for (const side of [-1, 1]) part('block', dx, side * 18, 12, 2.4, 24, 1.5, '#74603a');
      }
      for (let straw = 0; straw < 6; straw++)
        part('block', (straw % 3 - 1) * 21, (straw < 3 ? -.6 : .5) * 18, 25.2, 12, .7, 1.2, '#ecce7d');
      return;
    }
    if (kind === 'plush_target') {
      // 毛绒靶标：软垫底座 + 立柱 + 双面同心环靶，耳朵让它读作玩具而不是铁牌。
      contactShadow(60, 32);
      part('drum', 0, 0, 5, 36, 10, 36, '#7d6b55');
      part('drum', 0, 0, 36, 9, 54, 9, '#8d775c');
      part('round', 0, 0, 72, 64, 64, 12, '#f1ead8');
      for (const side of [-1, 1]) {
        part('round', 0, side * 2.5, 72, 46, 46, 9, '#d9584a');
        part('round', 0, side * 4.5, 72, 29, 29, 7, '#f1ead8');
        part('round', 0, side * 6, 72, 13, 13, 6, '#e9b93f');
      }
      for (const dx of [-22, 22]) part('round', dx, 0, 103, 15, 15, 9, '#f1ead8');
      return;
    }
    if (kind === 'tire_stack_plush') {
      // 轮胎堆：两摞叠放的毛绒轮胎，浅色轮毂从端面透出来。
      contactShadow(76, 44);
      const rubber = '#4a4a47', tread = '#66665f', rim = '#b3a37c';
      for (let i = 0; i < 4; i++) {
        const z = 9 + i * 15;
        part('drum', -14, 0, z, 50, 15, 50, i % 2 ? tread : rubber);
        part('drum', -14, 0, z, 26, 15.6, 26, rim);
      }
      for (let i = 0; i < 2; i++) {
        const z = 9 + i * 15;
        part('drum', 22, 6, z, 44, 15, 44, i % 2 ? tread : rubber);
        part('drum', 22, 6, z, 22, 15.6, 22, rim);
      }
      return;
    }
    if (kind === 'windmill_plush') {
      // 毛绒风车：逐层收窄的毛毡塔身 + 红色锥顶 + 四片缓慢转动的帆叶。
      // 帆叶立在 X-高度 平面内，用 roll 绕世界 y 轴转，所以要同时给出旋转后的中心点。
      if (this.mapId === 'spool' && stampLegacyWheatProp(x,part,contactShadow,
        this.bedroomReducedMotion?.matches ? 0 : this.animT)) return;
      contactShadow(118, 62);
      part('drum', 0, 0, 7, 112, 14, 112, '#b9a783');
      part('drum', 0, 0, 16, 100, 8, 100, '#cdbb97');
      const tiers: [number, number, number, string][] = [
        [34, 96, 36, '#f1e6cf'], [70, 84, 36, '#eadcc0'], [104, 72, 34, '#f1e6cf'], [135, 60, 30, '#eadcc0'],
      ];
      const leafMill = !!prop.paint;
      for (const [z, d, h, c] of tiers) part('drum', 0, 0, z, d, h, d, leafMill ? '#dace9e' : c);
      part('drum', 0, 0, 87, 79, 8, 79, leafMill ? '#b29a58' : '#e2a6ae');
      part('drum', 0, 0, 121, 67, 7, 67, leafMill ? '#87935d' : '#9ab7a3');
      // 门（朝南，正对镜头）与两扇小窗
      part('block', 0, 47, 28, 26, 34, 6, '#8d6b4a');
      part('round', 0, 47, 45, 26, 14, 6, '#8d6b4a');
      part('round', 0, 44, 45, 8, 8, 6, '#e9b93f');
      part('round', -18, 40, 104, 15, 15, 6, '#7d8f9a');
      part('round', 18, 40, 104, 15, 15, 6, '#7d8f9a');
      // 锥顶与顶球
      part('pine', 0, 0, 173, 80, 46, 80, prop.paint ?? '#d9584a');
      part('round', 0, 0, 198, 15, 15, 15, '#e9b93f');
      // 轮毂与四片帆叶
      const hubZ = 174, hubY = 63;
      part('block',0,36,hubZ,12,12,55,'#926e49');
      part('round', 0, hubY, hubZ, 26, 26, 16, '#f6efe0');
      part('round', 0, hubY + 5, hubZ, 13, 13, 8, '#b9a783');
      const spin = this.animT * 0.55;
      for (let i = 0; i < 4; i++) {
        const a = spin + i * Math.PI / 2;
        const cx = Math.cos(a), sz = Math.sin(a);
        part('block', cx * 50, hubY, hubZ + sz * 50, 96, 5, 6, '#8d6b4a', 0, 1, a);
        part('block', cx * 58 - sz * 10, hubY, hubZ + sz * 58 + cx * 10, 76, 16, 4,
          leafMill ? (i % 2 ? '#bdc388' : '#e4cc95') : (i % 2 ? '#f6efe0' : '#f3e3c2'), 0, 1, a);
      }
      return;
    }
    if (kind === 'scarecrow_duck') {
      // 稻草鸭守望者：十字木架上绑着一只戴草帽的毛毡小鸭，脚下是稻草裙。
      contactShadow(58, 30);
      part('drum', 0, 0, 8, 44, 16, 44, '#d9b865');
      part('drum', 0, 0, 17, 34, 8, 34, '#c7a552');
      part('block', 0, 0, 44, 6, 62, 6, '#8d6b4a');
      part('block', 0, 0, 58, 62, 6, 6, '#8d6b4a');
      // 身体、头、扁嘴、豆豆眼
      part('smooth', 0, 2, 42, 34, 34, 30, '#f6efe0');
      part('smooth', 0, 4, 68, 28, 26, 26, '#f6efe0');
      part('block', 0, 17, 66, 15, 6, 12, '#e9a23f');
      for (const side of [-1, 1]) part('round', side * 8, 15, 72, 5, 5, 4, '#3c3a36');
      // 草帽
      part('drum', 0, 3, 81, 42, 5, 42, '#d9b865');
      part('drum', 0, 3, 87, 26, 12, 26, '#c7a552');
      part('drum', 0, 3, 84, 27, 4, 27, '#d9584a');
      // 袖子与稻草手
      for (const side of [-1, 1]) {
        part('block', side * 27, 0, 58, 12, 9, 9, '#9ab7a3');
        part('round', side * 33, 0, 58, 9, 9, 9, '#d9b865');
      }
      return;
    }
    if (kind === 'plush_anchor') {
      // 毛绒锚：圆木底座 + 立着的锚干 + 顶部横杆和锚环 + 底部两条外翻上扬的锚臂和尖爪。
      // 锚臂用 roll 在 X-高度 平面内转；正 roll 把 +X 端抬高，所以左臂给负 roll。
      contactShadow(92, 92);
      const body = '#5f7f92', trim = '#86a3b3', dark = '#405a6b';
      part('drum', 0, 0, 8, 86, 16, 86, '#8a7a5f');
      part('drum', 0, 0, 18, 72, 8, 72, '#a08d6c');
      // 锚干与顶部横杆
      part('block', 0, 0, 62, 18, 96, 18, body);
      part('block', 0, 0, 62, 11, 96, 11, trim);
      part('block', 0, 0, 98, 66, 12, 14, body);
      for (const side of [-1, 1]) part('round', side * 33, 0, 98, 14, 14, 14, trim);
      // 锚环：横放的鼓面正对镜头，中间挖一个深色洞
      part('horizontalDrum', 0, 0, 124, 34, 34, 10, body);
      part('horizontalDrum', 0, 0, 124, 16, 16, 12, dark);
      // 两条锚臂 + 尖爪
      for (const side of [-1, 1]) {
        part('block', side * 27, 0, 32, 50, 14, 16, body, 0, 1, side * .5);
        part('pine', side * 48, 0, 52, 22, 30, 20, trim);
      }
      // 缠在锚干上的缆绳
      part('drum', 0, 0, 70, 28, 9, 28, '#c9a96e');
      part('drum', 0, 0, 80, 28, 9, 28, '#b08f58');
      return;
    }
    if (kind === 'dock_light_string') {
      // 码头灯串：两根木杆之间拉一条下垂的灯线，彩灯挂在下面。不登记碰撞体，可以从下面走人。
      contactShadow(150, 22);
      const pole = '#6b5a45', cap = '#8d775c', wire = '#3c3a36';
      for (const side of [-1, 1]) {
        part('drum', side * 62, 0, 30, 9, 60, 9, pole);
        part('drum', side * 62, 0, 5, 15, 10, 15, '#8a7a5f');
        part('round', side * 62, 0, 62, 12, 12, 12, cap);
      }
      const bulbs = ['#e9b93f', '#d9584a', '#7fb7a6', '#f1ead8'];
      const rope=this.mapId==='harbor' ? harborGarlandIndex(prop.x,prop.y) : undefined;
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, x = -55 + t * 110;
        const z = 58 - 14 * (1 - (2 * t - 1) ** 2);
        part('block', x, 0, z, 12, 3, 3, wire);
        if (i > 0 && i < 10) {
          if(rope === undefined) part('round', x, 0, z - 8, 11, 11, 11, bulbs[i % 4]);
          else {
            part('drum',x,0,z-4,6.5,4.6,6.5,'#68594d');
            part('round',x,0,z-10,9.8,13.3,15.3,harborLampColor(rope,i,garlandAge));
          }
        }
      }
      return;
    }
    if (kind === 'plush_crucible') {
      // 毛绒坩埚：砖砌底座 + 下窄上宽的三段铸铁锅身 + 厚锅沿 + 朝南的浇口 + 翻滚的钢水。
      // 钢水上的光用 stampGlow 的发光鼓面做，和炉口火光是同一套写法。
      contactShadow(104, 100);
      const brick = '#8f6f5c', brickLight = '#a98670', iron = '#4d423d', ironMid = '#5c4f48', ironTop = '#6b5c54', rim = '#7f6d64';
      part('drum', 0, 0, 7, 92, 14, 92, brick);
      part('drum', 0, 0, 16, 84, 8, 84, brickLight);
      part('drum', 0, 0, 28, 64, 18, 64, iron);
      part('drum', 0, 0, 44, 76, 18, 76, ironMid);
      part('drum', 0, 0, 60, 86, 18, 86, ironTop);
      part('drum', 0, 0, 71, 92, 8, 92, rim);
      // 浇口：朝南伸出的槽，槽里淌着钢水
      part('block', 0, 41, 69, 26, 12, 18, rim);
      part('block', 0, 44, 73, 16, 6, 14, '#ff8a3c');
      // 钢水：三层由深到亮的熔融面
      part('drum', 0, 0, 74, 80, 4, 80, '#ff7b2e');
      part('drum', 0, 0, 76, 58, 3, 58, '#ffb347');
      part('drum', 0, 0, 77, 30, 3, 30, '#ffe9a8');
      // 锅身两道铆钉带，都贴着当层的锅面半径
      for (const [dx, dy] of [[-26, 30], [-9, 39], [9, 39], [26, 30]]) part('round', dx, dy, 46, 8, 8, 8, '#c9a96e');
      for (const [dx, dy] of [[-30, 33], [-10, 44], [10, 44], [30, 33]]) part('round', dx, dy, 62, 8, 8, 8, '#d9b865');
      const flicker = .55 + .4 * Math.sin(this.animT * 7 + x);
      this.stampGlow('drum', x, y, 79 * scale, 88 * scale, 4 * scale, 88 * scale, '#ff7b2e', rot, flicker * .7);
      return;
    }
    if (kind === 'gear_cluster') {
      // 毛绒齿轮组：木底座 + 背后三根支架 + 三只互相咬合的立式齿轮。齿圈用 roll 在 X-高度 平面内转，
      // 相邻齿轮按齿数反比反向慢转，齿与齿才能对咬。齿轮立着正对镜头，纵深只有 9。
      contactShadow(90, 40);
      const wood = '#6b5a45', woodLight = '#8a775c', steel = '#8d9499', steelDark = '#5d6469', brass = '#c9a96e';
      part('block', 0, 0, 5, 84, 10, 30, wood);
      part('block', 0, 0, 11, 76, 4, 24, woodLight);
      const spin = this.animT * .8;
      const gear = (cx: number, cz: number, radius: number, teeth: number, ratio: number, phase: number, color: string) => {
        part('block', cx, -9, (13 + cz) / 2, 7, cz - 13, 6, steelDark);
        const a0 = spin * ratio + phase;
        part('horizontalDrum', cx, 0, cz, radius * 2, radius * 2, 9, color);
        part('horizontalDrum', cx, 0, cz, radius * 1.15, radius * 1.15, 11, steelDark);
        part('horizontalDrum', cx, 0, cz, radius * .5, radius * .5, 13, brass);
        for (let i = 0; i < teeth; i++) {
          const a = a0 + i * Math.PI * 2 / teeth;
          part('block', cx + Math.cos(a) * radius * 1.06, 0, cz + Math.sin(a) * radius * 1.06, radius * .36, radius * .3, 9, color, 0, 1, a);
        }
      };
      gear(-17, 37, 20, 10, 1, 0, steel);
      gear(13, 58, 15, 8, -1.25, 3.36, '#a3aab0');
      gear(30, 38, 10, 6, 1.667, 2.276, '#b9c0c4');
      return;
    }
    if (kind === 'frost_watchtower') {
      contactShadow(78, 78);
      const timber = '#807060', metal = '#647779', snow = '#d4e7e9';
      for (const dx of [-27, 27]) for (const dy of [-26, 26]) {
        part('block', dx, dy, 4, 17, 8, 17, '#a8b6b6');
        part('block', dx, dy, 57, 9, 110, 9, timber);
      }
      for (const dy of [-26, 26]) for (const sign of [-1, 1]) {
        part('block', 0, dy, 47, 87, 5, 5, metal, 0, 1, sign * .91);
      }
      part('block', 0, 0, 108, 70, 8, 70, timber);
      for (const side of [-1, 1]) {
        part('block', side * 33, 0, 120, 7, 20, 69, metal);
        part('block', 0, side * 33, 123, 69, 6, 5, metal);
        part('block', side * 31, -29, 137, 5, 37, 5, timber);
      }
      part('block', 0, -6, 155, 76, 12, 65, snow);
      for (const dx of [-9, 9]) part('block', dx, 34, 54, 4, 107, 4, timber);
      for (let z = 9; z <= 105; z += 12) part('block', 0, 35, z, 20, 3, 4, '#b4a286');
      return;
    }
    if (kind === 'frost_bunker') {
      contactShadow(124, 92);
      part('round', 0, 0, 5, 124, 12, 92, '#cbdde1');
      part('block', 0, 0, 17, 108, 33, 73, '#7d8b89');
      part('block', 0, -3, 34, 116, 13, 81, '#acbdbf');
      part('round', 0, -8, 42, 117, 15, 79, '#dcecef');
      for (const dx of [-29, 29]) {
        part('block', dx, 36, 22, 31, 11, 5, '#596663');
        part('block', dx, 39, 24, 24, 4, 4, '#384947');
      }
      return;
    }
    if (kind === 'plush_snowman') {
      // 毛绒雪人：雪堆底座 + 三颗由大到小的雪球 + 礼帽 + 红围巾 + 胡萝卜鼻 + 煤球眼和纽扣 + 树枝手臂。
      // 雪人正对镜头（朝南），手臂用 roll 在 X-高度 平面里斜出去；鼻子用 pitch 把圆锥放倒朝南。
      contactShadow(88, 72);
      const snow = '#f3f6f9', snowShade = '#dfe7ee', coal = '#3a3a3c', scarf = '#c9483f', scarfDark = '#a83a33', twig = '#6b5a45';
      part('smooth', 0, 0, 5, 84, 12, 68, snowShade);
      part('round', 0, 0, 34, 58, 58, 58, snow);
      part('round', 0, 0, 70, 42, 42, 42, snow);
      part('round', 0, 0, 101, 31, 31, 31, snow);
      part('drum', 0, 0, 88, 36, 9, 36, scarf);
      part('block', 11, 18, 76, 10, 24, 7, scarfDark);
      part('drum', 0, 0, 116, 34, 4, 34, coal);
      part('drum', 0, 0, 126, 22, 16, 22, '#4a4640');
      part('drum', 0, 0, 120, 23, 4, 23, scarf);
      part('pine', 0, 16, 100, 9, 22, 9, '#e8843a', 1.7);
      for (const dx of [-7, 7]) part('round', dx, 13, 107, 6, 6, 6, coal);
      for (const z of [62, 74]) part('round', 0, 21, z, 6, 6, 6, coal);
      for (const side of [-1, 1]) {
        part('block', side * 30, 0, 76, 26, 5, 5, twig, 0, 1, side * .45);
        part('block', side * 38, 0, 87, 12, 4, 4, twig, 0, 1, side * 1.1);
      }
      return;
    }
    if (kind === 'ice_duck') {
      // 冰雕鸭：三层冰砖底座 + 一只侧身朝东的冰鸭（身体、翘尾、脖子、头、扁嘴）。通体冰蓝，底座压一层深冰。
      contactShadow(64, 56);
      const iceDeep = '#7fb4cf', ice = '#a8d4ea', iceLight = '#d6eef8', iceWhite = '#eef9fd', beak = '#e8771a';
      part('block', 0, 0, 6, 62, 12, 54, iceDeep);
      part('block', 0, 0, 17, 52, 10, 44, ice);
      part('block', 0, 0, 26, 42, 8, 36, iceLight);
      part('smooth', 0, 0, 49, 44, 38, 36, ice);
      part('pine', -18, 0, 62, 16, 22, 16, iceLight, 0, 1, -.7);
      part('drum', 10, 2, 74, 14, 26, 14, iceLight);
      part('round', 12, 2, 90, 22, 20, 20, ice);
      part('block', 24, 4, 87, 14, 7, 12, beak);
      part('round', 16, 11, 93, 5, 5, 5, '#2f3b46');
      part('pine', -24, 20, 16, 10, 20, 10, iceLight);
      part('pine', 25, 21, 12, 8, 14, 8, iceWhite);
      this.stampGlow('drum', x, y, 4 * scale, 70 * scale, 4 * scale, 60 * scale, '#9fd8f2', rot, .2);
      return;
    }
    if (kind === 'plush_tower') {
      // 毛绒塔台：水泥基座 + 两段收分的塔身（中间一道红色警示带、朝南开门和窗）+ 加宽的玻璃指挥舱
      //（一圈八根立柱）+ 钢圈屋顶 + 红色锥顶 + 天线和呼吸闪烁的信标。指挥舱比塔身宽，才读得出是塔台。
      contactShadow(64, 58);
      const concrete = '#8a857a', concreteLight = '#a6a193', wall = '#e8e1cf', wallShade = '#d5cdb9';
      const postal = this.mapId === 'skerries';
      const glass = postal ? '#6fe5e0' : '#7fc8dc', roofRed = postal ? '#ef7852' : '#c9483f', steel = '#4d5861', steelLight = '#68737c';
      part('block', 0, 0, 6, 56, 12, 52, concrete);
      part('block', 0, 0, 13.5, 50, 3, 46, concreteLight);
      part('drum', 0, 0, 32, 38, 36, 38, wall);
      part('drum', 0, 0, 66, 34, 32, 34, wallShade);
      part('drum', 0, 0, 50, 37, 6, 37, roofRed);
      part('block', 0, 18, 26, 12, 24, 4, steel);
      part('block', 0, 16, 70, 10, 8, 4, glass);
      part('drum', 0, 0, 85, 44, 6, 44, steel);
      part('drum', 0, 0, 97, 46, 18, 46, glass);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        part('block', Math.cos(a) * 22, Math.sin(a) * 22, 97, 4, 18, 4, steelLight);
      }
      part('drum', 0, 0, 109, 50, 6, 50, steel);
      part('pine', 0, 0, 121, 44, 18, 44, roofRed);
      part('block', 0, 0, 139, 3, 18, 3, steel);
      part('round', 0, 0, 151, 8, 8, 8, '#ffd989');
      if (postal) {
        // 小风袋：奶油、珊瑚色绒圈沿同一条曲线接缝，顶灯仍可读。
        part('block', -7, 0, 140, 15, 2.6, 2.6, steel);
        for (let i = 0; i < 6; i++) {
          const sway = i * .68 * Math.sin(this.animT * 2.1 - i * .52);
          part('round', -15 - i * 6, 0, 140 - i * 1.4 + sway, 10, 14 - i * 1.6, 14 - i * 1.6, i % 2 ? '#fff0c7' : roofRed);
        }
      }
      const blink = .5 + .5 * Math.sin(this.animT * 3 + x);
      this.stampGlow('drum', x, y, 151 * scale, 22 * scale, 22 * scale, 22 * scale, '#ffd989', rot, .2 + .5 * blink);
      return;
    }
    if (kind === 'plush_brazier') {
      // 毛绒火盆：三根铁腿 + 束腰 + 立柱 + 收口的铁盆 + 炭床 + 三簇跳动的火苗。火苗高度用 animT 做呼吸，
      // 盆口压一层橙色辉光，和熔岩区的熔池（贴地扁片）区分开。
      contactShadow(48, 44);
      const iron = '#4a4640', ironLight = '#6b665e', ember = '#e26e3d', flame = '#ffb347', flameHot = '#ffe9a8';
      for (const a of [.524, 2.618, 4.712]) part('block', Math.cos(a) * 14, Math.sin(a) * 13, 16, 7, 32, 7, iron);
      part('drum', 0, 0, 16, 26, 5, 26, ironLight);
      part('drum', 0, 0, 26, 14, 14, 14, iron);
      part('drum', 0, 0, 40, 44, 14, 44, iron);
      part('drum', 0, 0, 48, 40, 4, 40, ironLight);
      part('drum', 0, 0, 50, 33, 4, 33, ember);
      const flick = .88 + .14 * Math.sin(this.animT * 9 + x);
      part('pine', 0, 0, 66, 26, 36 * flick, 26, flame);
      part('pine', 10, 5, 58, 15, 22 * flick, 15, flameHot);
      part('pine', -10, -5, 57, 15, 20 * flick, 15, flameHot);
      this.stampGlow('drum', x, y, 50 * scale, 56 * scale, 4 * scale, 52 * scale, '#ff7b2e', rot, .22);
      return;
    }
    if (kind === 'plush_giant_egg') {
      // A single curious eye peeks through an embroidered shell.
      contactShadow(124, 92);
      const nestDark = '#6b4f33', straw = '#957047', strawLight = '#b08a55';
      const shell = '#f6e7bd', shellShade = '#e0c995', spot = '#c8995a', smallEgg = '#fbf2d8';
      part('smooth', 0, 0, 6, 116, 12, 86, nestDark);
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9 + .35;
        this.stamp('drum', x + Math.cos(a) * 48 * scale, y + Math.sin(a) * 34 * scale, 13 * scale,
          11 * scale, 16 * scale, 30 * scale, i % 2 ? straw : strawLight, rot + a);
      }
      part('round', 0, 0, 46, 74, 60, 68, shellShade);
      part('round', 0, 0, 74, 66, 62, 60, shell);
      part('round', 0, 0, 98, 46, 40, 42, shell);
      for (const [u,v,z,r] of [[-17,26,55,10],[7,31,49,8],[25,21,61,10],[-21,13,99,8]]) {
        part('round',u,v,z,r,r*.85,r*.6,spot);
      }
      showEggEye(this.animT, part);
      part('round', -41, 20, 24, 18, 24, 16, smallEgg);
      part('round', 39, 22, 22, 16, 22, 14, smallEgg);
      return;
    }
    if (kind === 'plush_mushroom_house') {
      // 蘑菇小屋：奶白菌柄屋身（拱门 + 圆窗）+ 一顶带白斑的红伞盖 + 伞盖顶的小烟囱 + 门口踏石。
      // 伞盖比屋身宽出一圈，屋身才读得出是「从伞盖底下长出来的」。
      contactShadow(92, 80);
      const stem = '#f3e8d2', stemShade = '#dccdb0', capRed = '#c9483f', capDark = '#a63a33', capSpot = '#fbf3e4';
      const door = '#7a5a3a', knob = '#f0c869', glass = '#7fc8dc', stone = '#9a958b';
      part('smooth', 0, 0, 5, 84, 10, 72, stemShade);
      part('drum', 0, 0, 32, 56, 46, 52, stem);
      part('drum', 0, 0, 58, 62, 8, 58, stemShade);
      part('round', 0, 0, 70, 94, 30, 82, capDark);
      part('round', 0, 0, 78, 92, 52, 80, capRed);
      for (const [dx, dy, z, w] of [[26, 24, 88, 22], [-28, 20, 84, 18], [4, 34, 80, 16], [-14, 30, 96, 13], [30, -6, 92, 15]]) {
        part('round', dx, dy, z, w, w * .7, w * .6, capSpot);
      }
      part('drum', 0, 0, 106, 20, 16, 20, stemShade);
      part('drum', 0, 0, 115, 24, 4, 24, '#8a7a66');
      part('block', 0, 26, 24, 18, 30, 5, door);
      part('round', 0, 27, 44, 18, 10, 5, door);
      part('round', 5, 29, 22, 5, 5, 4, knob);
      part('round', -19, 20, 40, 12, 12, 6, glass);
      part('round', -19, 21, 40, 6, 6, 4, '#e9f6fa');
      part('block', 12, 34, 3, 24, 6, 12, stone);
      return;
    }
    if (kind === 'hatchery_fuel_shop') {
      contactShadow(170, 111);
      part('block', 0, 0, 6, 161, 12, 93, '#7e6c50');
      part('block', 0, -2, 33, 148, 54, 80, '#cbbc8c');
      part('block', 0, -4, 64, 166, 15, 93, '#827348');
      for (const dx of [-49, 47]) {
        part('block', dx, 39, 35, 39, 31, 7, '#71684e');
        part('block', dx, 43, 36, 29, 22, 4, '#adbaa0');
        part('block', dx, 45, 36, 3, 22, 4, '#d9ce9f');
      }
      part('block', 0, 41, 24, 31, 42, 6, '#726a4c');
      part('block', 0, 45, 33, 23, 17, 4, '#a6b6a1');
      for (let i = -4; i <= 4; i++) {
        part('block', i * 18, 44, 51, 18, 7, 24, i % 2 ? '#cab477' : '#87925e', .22);
      }
      part('round', 0, 38, 67, 26, 20, 10, '#dfc788');
      part('pine', 0, 44, 68, 11, 15, 9, '#72804e', 0, 1, -.45);
      return;
    }
    if (kind === 'hatchery_fuel_pumps') {
      contactShadow(130, 46);
      part('block', 0, 0, 4, 130, 8, 43, '#a69470');
      for (const dx of [-34, 34]) {
        part('block', dx, 0, 26, 30, 44, 26, '#817d53');
        part('block', dx, 0, 49, 32, 17, 27, '#b8a56e');
        part('block', dx, 14, 46, 20, 11, 4, '#586353');
        part('block', dx, 17, 46, 10, 4, 3, '#d9d3a8');
        part('block', dx + 18, 0, 25, 5, 34, 5, '#635842');
        part('round', dx + 14, 0, 8, 12, 8, 6, '#635842');
        part('block', dx + 19, 2, 41, 6, 12, 8, '#b88d5c');
      }
      return;
    }
    if (kind === 'plush_camel') {
      // 毛绒骆驼（面朝东）：四条腿 + 圆滚的驼身 + 两个驼峰 + 斜向上的脖子和脑袋 + 两侧的补给驮包。
      // 沙地和沙丘都是浅金砂色，骆驼用深焦糖色才读得出轮廓；驮包挂在驼峰两侧的驼身侧面，
      // 驼峰才读得出是「从驮包中间鼓出来的」。
      contactShadow(124, 48);
      const body = '#b9723c', bodyShade = '#96562b', hump = '#c98548', hoof = '#4f3320';
      const pack = '#3f6f85', packLight = '#6a9cb0', strap = '#f0c869', eye = '#2a1c12', nose = '#6e4226';
      for (const [dx, dy] of [[-34, -12], [-34, 12], [22, -12], [22, 12]]) {
        part('block', dx, dy, 19, 14, 38, 13, bodyShade);
        part('block', dx, dy, 4, 16, 8, 15, hoof);
      }
      part('round', -12, 0, 56, 82, 44, 38, body);
      part('round', -12, 0, 42, 76, 16, 36, bodyShade);
      part('round', -30, 0, 88, 26, 38, 26, hump);
      part('round', 2, 0, 88, 26, 38, 26, hump);
      for (const side of [-1, 1]) {
        part('round', -14, side * 19, 58, 30, 24, 12, pack);
        part('block', -14, side * 19, 70, 34, 4, 13, strap);
        part('round', -14, side * 20, 60, 14, 12, 8, packLight);
      }
      if (this.mapId==='desert' && x===2300 && y===1770) {
        // The existing saddle strap anchors the same bell in normal and quiet
        // play. Only the accepted, current inspect reaction winds it briefly.
        part('smooth',-14,25.2,68.3,4.8,6,3,'#907449');
        const phase=saddleBellAge/.62;
        const tilt=phase>0&&phase<1 ? .78*Math.sin(phase*Math.PI*2)*Math.sin(phase*Math.PI)**2 : 0;
        const sn=Math.sin(tilt),cs=Math.cos(tilt);
        const swing=(shape:Shape, drop:number, w:number,h:number,d:number,tint:string) =>
          part(shape,-14+drop*sn,28,67-drop*cs,w,h,d,tint,0,1,tilt);
        swing('block',2.55,2.3,5.1,2.4,'#7d5840');
        swing('smooth',6.15,7.4,6.7,5,'#c69955');
        swing('drum',9.2,9.3,2.5,6.9,'#dfb46a');
        swing('drum',10.55,7,1.3,5,'#74513c');
        swing('smooth',11.55,2.2,2.2,2.2,'#d0a660');
      }
      part('block', 38, 0, 88, 18, 44, 17, body, 0, 1, -.3);
      part('round', 47, 0, 110, 28, 20, 20, body);
      part('round', 56, 0, 106, 13, 13, 15, bodyShade);
      part('round', 60, 0, 105, 6, 7, 8, nose);
      part('round', 49, 10, 113, 5, 5, 4, eye);
      part('round', 40, -5, 120, 9, 11, 5, bodyShade);
      part('block', -56, 0, 64, 6, 26, 6, bodyShade, 0, 1, .25);
      return;
    }    if (kind === 'pot_stack') {
      // 陶罐堆：木托盘上三只大陶罐 + 两只叠在上面的小罐 + 一只蓝釉小罐，罐腰一圈金砂色腰带。
      // 叠放的两只压在下面两只的罐口上，罐口比罐肚窄，才读得出是「摞起来的」。
      contactShadow(84, 72);
      const clay = '#c9744a', clayDark = '#a85a38', clayLight = '#dd8f62', rim = '#eab893';
      const wood = '#b08a5c', woodDark = '#8f7049', gold = '#f0c869', glaze = '#4f7c8c';
      part('block', 0, 0, 6, 80, 4, 68, wood);
      for (const dx of [-30, 0, 30]) part('block', dx, 0, 2, 8, 4, 70, woodDark);
      const jar = (dx: number, dy: number, z: number, s: number, paint: string) => {
        part('round', dx, dy, z + 13 * s, 28 * s, 26 * s, 28 * s, paint);
        part('drum', dx, dy, z + 13 * s, 29 * s, 5 * s, 29 * s, gold);
        part('drum', dx, dy, z + 27 * s, 16 * s, 8 * s, 16 * s, paint);
        part('drum', dx, dy, z + 32 * s, 20 * s, 4 * s, 20 * s, rim);
      };
      jar(-22, -14, 8, 1.1, clay);
      jar(20, -16, 8, 1, clayLight);
      jar(-4, 14, 8, 1.05, clayDark);
      jar(-22, -14, 45, .82, clayLight);
      jar(-4, 14, 43, .78, clay);
      jar(28, 20, 8, .7, glaze);
      return;
    }
    if (kind === 'plush_bouncy_castle') {
      // 充气城堡（乐园广场主角）：奶油色充气底座 + 粉色弹跳面 + 四角塔楼（奶油接缝圈 + 三层收分锥顶 + 顶球）+
      // 中央主楼（腰线 + 檐口 + 三层收分尖顶 + 小旗）+ 朝南的拱门和两扇圆窗。
      // 整体 160x130、旗顶约 160 高；配色全用乐园的粉 / 蓝 / 黄 / 紫，底座用最浅的奶油色压住。
      // 锥顶一律用逐层收分的 drum / block 叠出来：plushCone（pine）在这个渲染器里是里外翻的，
      // 俯视只看得到一圈环和底面，塔顶会漏出塔身（城堡第一版就是这么塌的）。
      contactShadow(162, 126);
      for(const side of [-1,1])for(let i=0;i<4;i++)part('smooth',side*(24+i*10),65,16,11,11,9,sweets[i]);
      const cream = '#f8e2b8', creamDark = '#e6c99a', bounce = '#f4a9bd';
      const blue = '#8fc4d8', yellow = '#f6d67a';
      const purple = '#b9a2e0', purpleDark = '#9c84cc', pink = '#e88fa8', pinkDark = '#d1708e';
      const dark = '#5f4d6e', glass = '#f6e7bd';
      part('block', 0, 0, 11, 160, 22, 130, cream);
      part('block', 0, 0, 9, 164, 9, 134, pink);
      part('block', 0, 0, 23, 146, 6, 116, bounce);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const tower = sx * sy > 0 ? blue : yellow;
        part('drum', sx * 62, sy * 46, 44, 36, 88, 36, tower);
        part('drum', sx * 62, sy * 46, 30, 38, 5, 38, cream);
        part('drum', sx * 62, sy * 46, 62, 38, 5, 38, cream);
        part('drum', sx * 62, sy * 46, 93, 44, 10, 44, pink);
        part('drum', sx * 62, sy * 46, 103, 32, 10, 32, pink);
        part('drum', sx * 62, sy * 46, 113, 20, 10, 20, pinkDark);
        part('round', sx * 62, sy * 46, 123, 10, 10, 10, yellow);
      }
      part('block', 0, -8, 60, 78, 80, 64, purple);
      part('block', 0, -8, 58, 82, 7, 68, purpleDark);
      part('block', 0, -8, 104, 86, 9, 72, creamDark);
      part('block', 0, -8, 114, 70, 12, 58, pink);
      part('block', 0, -8, 126, 50, 12, 42, pink);
      part('block', 0, -8, 138, 30, 12, 26, pinkDark);
      part('block', 0, -8, 150, 4, 16, 4, '#c9a96e');
      part('block', 13, -8, 155, 22, 12, 3, yellow);
      part('block', 0, 23, 38, 44, 38, 10, dark);
      part('round', 0, 23, 57, 44, 22, 10, dark);
      part('block', 0, 27, 70, 56, 6, 8, cream);
      for (const dx of [-20, 20]) part('round', dx, 22, 82, 12, 13, 5, glass);
      return;
    }    if (kind === 'balloon_arch') {
      // 毛绒气球拱门（广场南北两个入口的门户）：两根立柱 + 柱脚配重 + 柱顶彩带 + 九只彩色毛绒气球排成拱形。
      // 拱下不登记碰撞体（和货港的灯串一样），玩家和敌人可以从拱下穿过；总高约 110，比城堡矮一截。
      contactShadow(178, 30);
      for(const side of [-1,1])for(const dx of [-1,1])part('smooth',side*74+dx*9,7,43,21,14,12,sweets[dx+1],0,1,dx*.45);
      const pole = '#d8bd91', poleDark = '#b08a5c';
      const balloons = ['#e88fa8', '#8fc4d8', '#f6d67a', '#a8d5a2', '#b9a2e0'];
      for (const side of [-1, 1]) {
        part('block', side * 74, 0, 5, 22, 10, 22, poleDark);
        part('block', side * 74, 0, 30, 7, 50, 7, pole);
        part('round', side * 74, 0, 56, 14, 9, 14, '#e88fa8');
      }
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        part('round', -74 + 148 * t, i % 2 ? 3 : -3, 58 + 36 * Math.sin(Math.PI * t), 28, 32, 26, balloons[i % balloons.length]);
      }
      return;
    }
    if (kind === 'golden_duck_fountain') {
      // 金鸭喷泉（旗庭正中的主角）：三层石阶 + 椭圆大水池 + 中央立柱与上层小盆 + 池顶戴王冠的金鸭（朝南）+
      // 四道水柱、水面涟漪和飞溅的水滴。整体 176x140、冠顶约 150 高，是旗庭里最高也最大的摆件，
      // 比两侧的青绿喷泉（85 高）高出一截，主次一眼分明。
      contactShadow(176, 140);
      const stone = '#e2d3b4', stoneDark = '#b09a72', stoneMid = '#cfc0a0', moss = '#8a9a70';
      const water = '#4a9fa3', waterLight = '#7cc0be', jet = '#c6ebe4', drop = '#d7f1ec';
      const gold = '#f2c144', goldLight = '#ffe07a', goldDark = '#c88f2a', beak = '#d9792b', eye = '#4a3520';
      part('drum', 0, 0, 2, 176, 4, 140, stoneDark);
      part('drum', 0, 0, 5.5, 168, 3, 132, moss);
      part('drum', 0, 0, 8, 152, 5, 118, stoneMid);
      part('fountainBowl', 0, 0, 16, 150, 14, 116, stone);
      part('drum', 0, 0, 21.5, 134, 1.2, 100, water);
      part('drum', 0, 0, 22.3, 118, .8, 84, waterLight);
      part('flutedColumn', 0, 0, 31, 34, 20, 34, stoneMid);
      part('fountainBowl', 0, 0, 43, 74, 14, 74, stone);
      part('drum', 0, 0, 48.5, 66, 1, 66, water);
      part('flutedColumn', 0, 0, 55, 22, 12, 22, stoneMid);
      part('drum', 0, 0, 63, 56, 8, 48, stoneDark);
      // 金鸭：圆滚的身子 + 两侧翅膀 + 尾 + 朝南的头、喙和眼睛 + 王冠。
      // 俯视 45° 下高度会往北投影，头抬得太高会把身子整个盖住（第一版就是一颗头），所以身子做长做矮、头压低并往南推。
      part('round', 0, -12, 82, 72, 44, 70, gold);
      for (const side of [-1, 1]) {
        part('round', side * 30, -8, 86, 16, 26, 34, goldLight);
        part('round', side * 16, 22, 66, 16, 6, 14, goldDark);
        part('round', side * 14, 43, 111, 4.6, 4.8, 4.6, eye);
      }
      part('round', 0, -40, 90, 24, 20, 18, goldDark);
      part('round', 0, 30, 106, 36, 34, 32, goldLight);
      part('round', 0, 48, 100, 22, 8, 16, beak);
      part('drum', 0, 30, 125, 28, 6, 25, '#b8862b');
      part('drum', 0, 30, 128, 26, 3, 23, gold);
      for (const dx of [-9, 0, 9]) part('crown', dx, 30, dx ? 133 : 136, 11, dx ? 13 : 18, 11, goldLight);
      part('crown', 0, 42, 129, 6, 7, 4, '#c0483f');
      // 四道水柱从上层小盆落进大水池，水面一圈圈涟漪，柱顶溅起水滴。
      const cycle = this.animT * 1.3;
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI / 4 + i * Math.PI / 2;
        const dx = Math.cos(angle) * 32, dy = Math.sin(angle) * 32;
        part('drum', dx, dy, 35, 3.2, 25, 3.2, jet, 0, .55);
        const ripple = ((cycle * .48 + i / 4) % 1);
        part('ring', dx, dy, 22.8, 6 + ripple * 20, 1.4, 6 + ripple * 20, '#cbede4', 0, (1 - ripple) * .8);
        const phase = (cycle + i / 4) % 1;
        part('round', Math.cos(angle) * (30 + phase * 14), Math.sin(angle) * (30 + phase * 14),
          50 - 26 * phase + 40 * phase * (1 - phase), 3, 6, 3, drop);
      }
      return;
    }
    if (kind === 'royal_carriage') {
      // 皇家马车（旗庭西南角停靠）：四个立着的车轮（tankWheel 的轴沿车宽）+ 木底盘 + 奶油车厢（金腰线 + 金檐口）+
      // 朝南的车门与两侧车窗 + 红丝绒车顶 + 车顶金冠 + 御者座上一只戴礼帽的毛绒鸭。车头朝 +x，由 rot 决定朝向。
      contactShadow(118, 74);
      const body = '#f4e3bd', gold = '#f0c24a', goldLight = '#ffe07a', goldDark = '#c8922e';
      const velvet = '#b8374a', velvetDark = '#8f2638', wood = '#7a5a3c', wheel = '#6b4a2e';
      const glass = '#cfeaf2', duck = '#fdf6e6', beak = '#e07a2b', eye = '#2a1c12', hat = '#2f2a3a';
      for (const side of [-1, 1]) for (const axle of [-32, 32]) {
        part('tankWheel', axle, side * 31, 17, 34, 34, 7, wheel);
        part('tankWheel', axle, side * 34, 17, 22, 22, 3, gold);
        part('tankWheel', axle, side * 35, 17, 9, 9, 2, goldDark);
      }
      part('block', 0, 0, 14, 104, 6, 40, wood);
      part('block', -8, 0, 35, 78, 34, 56, body);
      part('block', -8, 0, 21, 82, 6, 60, gold);
      part('block', -8, 0, 54, 84, 5, 62, goldDark);
      for (const side of [-1, 1]) for (const dx of [-30, 14]) part('block', dx, side * 28.5, 40, 20, 18, 2, glass);
      part('block', -8, 28.8, 32, 22, 28, 2, goldLight);
      part('block', -8, 0, 61, 72, 10, 52, velvet);
      part('block', -8, 0, 67, 56, 6, 40, velvetDark);
      part('drum', -8, 0, 73, 22, 8, 22, gold);
      for (const dx of [-7, 0, 7]) part('crown', -8 + dx, 0, dx ? 80 : 83, 9, dx ? 11 : 15, 9, goldLight);
      part('block', 40, 0, 31, 20, 8, 44, wood);
      part('block', 40, 0, 37, 18, 6, 40, velvet);
      part('round', 40, 2, 47, 20, 18, 20, duck);
      part('round', 40, 8, 59, 16, 15, 15, duck);
      part('round', 50, 8, 57, 8, 4, 7, beak);
      part('round', 45, 14, 62, 2.6, 2.8, 2.6, eye);
      part('drum', 40, 8, 66.5, 17, 2, 17, gold);
      part('drum', 40, 8, 68, 16, 5, 16, hat);
      part('drum', 40, 8, 70.5, 21, 2, 21, hat);
      part('block', 54, 0, 22, 12, 5, 6, wood);
      return;
    }
    if (kind === 'wood_table' || kind === 'wood_bench' || kind === 'metal_workbench') {
      const metal = kind === 'metal_workbench';
      contactShadow(57, 35);
      block(0, 0, 17, 52, 7, 31, metal ? '#697274' : '#8f7049');
      for (const side of [-1, 1]) for (const along of [-1, 1]) block(side * 21, along * 11, 7, 4, 15, 4, '#514330');
      if (metal) {
        block(6, 0, 20.7, 1.3, .65, 28, '#465259');
        block(-9, -5, 21.4, 15, 1.8, 3.1, '#bdc8c8', rot - .37);
        block(0, 15.7, 18.9, 49, 1.4, .8, '#aeb9ba');
      } else {
        block(0, -5, 20.7, 44, .7, 1.3, '#bd9567');
        block(2, 4, 20.7, 39, .6, 1.5, '#665038');
        block(0, 15.7, 18.9, 49, 1.35, .8, '#bea278');
      }
      return;
    }
    if (kind === 'wood_chair' || kind === 'bar_stool') {
      const chair = kind === 'wood_chair';
      contactShadow(40, 34);
      this.stamp('crown', x, y, 13, 42 * scale, 23 * scale, 32 * scale, chair ? '#95754b' : '#805f40', rot);
      if (chair) {
        part('block', 0, -10, 26, 30, 12, 3, '#9e7a51');
        part('block', 0, 4, 23, 26, 1, 1.1, '#c39a66');
        part('block', 0, 11, 21, 26, 1, 1.1, '#6b5137');
      } else {
        part('crown', 0, 0, 23, 30, 4, 26, '#aa6851');
        part('block', 0, 6, 25.15, 22, .8, 1.25, '#ca8c6b');
        part('block', 0, 10, 11, 26, 2, 2.5, '#475057');
      }
      return;
    }
    if(kind==='duck_throne') {
      if(this.mapId!=='mausoleum'||x!==1970||y!==677){
        block(0,0,12,45,15,35,'#633b83');block(0,-17,30,47,40,10,'#7d4aa5');
        block(0,-23,54,35,9,6,'#edcc57');return;
      }
      // Cardinal plush chair, sharing the old non-solid footprint and world height.
      // part() scales height coordinates too; retain the former world z envelope.
      const pad=(shape:Shape,u:number,v:number,z:number,w:number,h:number,d:number,c:string,roll=0)=>
        part(shape,u,v,z/scale,w,h,d,c,0,1,roll);
      const hem='#e5b56d', gilt='#b88758';
      pad('plushBlock',0,-.5,6,44,7.2,35,'#493553');
      pad('plushBlock',0,-.2,12,42,4.2,32,gilt);
      pad('plushPanel',0,1.5,18,40,8.6,30,'#603479');
      pad('plushPanel',0,3.4,23,34,5.6,23,'#a34f86');
      // Small welt, convex back and inset velvet. Existing tapestry stays dominant.
      pad('plushRound',0,-16,36,46,32,12,'#5e396e');
      pad('plushRound',0,-13,38,40,29,9,gilt);
      pad('plushRound',0,-10.5,38,36,25.5,7,'#843e83');
      pad('smooth',0,-16,55,23,5.8,6,hem);
      for(const side of [-1,1]){
        pad('plushBlock',side*18.5,9.4,21,6.4,12.8,8,'#633c67');
        pad('smooth',side*18,-.1,29,9.5,5.4,24,'#9c5686');
        pad('smooth',side*18,10.1,29.1,8,4.2,5.2,hem);
        pad('distantRound',side*8,-7.1,35.7,2.6,2.15,1.5,'#d69d88');
        pad('distantRound',side*5,-7.1,41,2.55,2.15,1.5,'#d69d88');
      }
      // An embroidered crown silhouette, much smaller than the room emblem.
      pad('distantBlock',0,-6.85,45.25,9.2,1.2,1.1,hem);
      for(const [u,z,roll] of [[-3.7,47,.55],[0,48,0],[3.7,47,-.55]] as const)
        pad('distantBlock',u,-6.85,z,1.1,2.7,1.1,hem,roll);
      return;
    }
    if(kind==='ice_beacon') { this.stamp('drum',x,y,17,21*scale,37*scale,21*scale,'#7fc8dc',rot);this.stamp('crown',x,y,42*scale,16*scale,33*scale,16*scale,'#d7ffff',rot);return; }
    if (kind === 'vending_machine') {
      this.vendingMachine(x, y, 37 * scale, 30 * scale, 37 * scale, rot, this.actorAlpha, false);
      return;
    }
    if(['billboard','bedside_cabinet','bed','table_field_kit','table_map_cup'].includes(kind)) {
      const color=kind==='billboard'?'#855d3c':kind==='bed'?'#777c83':'#8b714d';
      block(0,0,15,kind==='bed'?56:37,kind==='bed'?9:29,kind==='bed'?78:30,color);
      if (kind === 'bed') {
        contactShadow(61, 82);
        block(0, -24, 22, 53, 9, 24, '#ddd6c5');
        block(0, 15, 21, 52, 3, 42, '#838f77');
        block(0, 6, 22.7, 50, .7, 2, '#adb59b');
        block(0, 31, 22.7, 50, .7, 1.35, '#596650');
      } else if (kind === 'bedside_cabinet') {
        contactShadow(42, 34);
        block(0, 15.3, 20, 32, .9, 1, '#5c4734');
        block(0, 16.1, 23.5, 10, 2.4, 2, '#c4a677');
        block(0, -3, 30, 32, 1.1, 2, '#b68f63');
      }
      else if(kind==='billboard')block(0,-8,35,32,17,3,'#d6bb77');
      else for(const side of [-1,1])block(side*12,0,5,3,11,3,'#504a3b');
      return;
    }
    if(kind==='crane'||kind==='bollard') {
      this.stamp('drum',x,y,28,kind==='crane'?20:9,54,kind==='crane'?20:9,'#bd9d54',rot);
      if(kind==='crane'){block(24,-9,47,66,8,8,'#c2a45a');block(51,-7,23,3,34,3,'#4a4b45');}
      return;
    }
    if (kind === 'palace_topiary') {
      part('drum', 0, 0, 3, 29, 6, 29, '#736b58');
      part('drum', 0, 0, 6.5, 26, 3, 26, '#a3977c');
      part('crown', 0, 0, 15, 28, 18, 27, '#344a3a');
      part('crown', 0, 0, 24, 23, 16, 23, '#53694c');
      part('crown', -3, -3, 30, 13, 11, 13, '#7c8864');
      return;
    }
    if (kind === 'berry_bush') {
      for (const [dx, dy, z, color] of [[-10,-5,12,'#41663d'], [10,-6,13,'#597940'],
        [-9,7,13,'#527a41'], [10,7,14,'#6c8b48'], [0,1,20,'#79994e']] as const) {
        part('crown', dx, dy, z, 22, 20, 21, color);
      }
      for (const [dx, dy, z] of [[-12,8,21], [-7,11,20], [2,3,29], [8,6,25], [13,8,22], [9,-9,21]]) {
        part('round', dx, dy, z, 5.5, 5.5, 5.5, '#bf5345');
      }
      return;
    }
    if(['thorn_bush','potted_flower'].includes(kind)) {
      for(let i=0;i<5;i++)this.stamp('crown',x+Math.cos(i*1.257)*14*scale,y+Math.sin(i*1.257)*11*scale,13+i%2*5,18*scale,17*scale,17*scale,kind==='thorn_bush'?'#46543b':kind==='potted_flower'?'#627f49':'#64854b',i);
      if (kind === 'potted_flower') {
        contactShadow(36, 29);
        part('drum', 0, 0, 5, 22, 9, 22, '#93644a');
        part('crown', 0, 2, 24, 10, 4, 9, '#dcb86a');
      }
      return;
    }
    if (kind === 'stone_steps' || kind === 'wood_steps') {
      // 石阶/木阶：四级台阶朝北递升，每级前沿压一道浅色高光（配色与 2D 兜底一致）。以前这两个 kind 没有
      // 3D 分支，会落到兜底画成一团 plushCanopy，摆在擂台边上完全认不出是台阶。
      contactShadow(58, 50);
      const stone = kind === 'stone_steps';
      const tints = stone ? ['#8b887b', '#a09d90', '#b0ac9d', '#bcb8a9'] : ['#8a6a44', '#9c7a50', '#ae8a5c', '#be9a69'];
      const lip = stone ? '#d6d2c4' : '#d6b488';
      for (let i = 0; i < 4; i++) {
        const w = 56 - i * 8, d = 50 - i * 10;
        part('block', 0, -i * 5, 4 + i * 6, w, 8, d, tints[i]);
        part('block', 0, -i * 5 + d / 2 - 2.5, 8.5 + i * 6, w - 5, 1.4, 3, lip);
      }
      return;
    }    const palettes:Record<string,string>={stone_steps:'#817f76',wood_steps:'#98764c',duck_king_statue:'#b19c65',king_vault_gate:'#867352',lava_pool:'#e26e3d',lava_fissure:'#ed6f3c',ice_beacon:'#71b7d1'};
    const color=palettes[kind]??'#8e7955';
    this.stamp('crown',x,y,13,42*scale,23*scale,32*scale,color,rot);
  }

  private royalFlag(x: number, y: number, base: number, angle: number, scale: number, opacity: number) {
    const purple = '#683482', gold = '#e6bb59';
    const cloth = (shape: Shape, dx: number, dy: number, height: number, w: number, h: number,
      d: number, color: string, yaw = 0) => this.stamp(shape,
      x + scale * (dx * Math.cos(angle) - dy * Math.sin(angle)),
      y + scale * (dx * Math.sin(angle) + dy * Math.cos(angle)),
      base + height * scale, w * scale, h * scale, d * scale, color, angle + yaw, opacity);
    cloth('drum', 0, 0, 42, 3.5, 84, 3.5, '#685442');
    cloth('round', 0, 0, 85, 7, 7, 7, gold);
    const wave = (distance: number) => Math.sin(this.animT * 4 - distance * .18 + x * .018) * distance * .085;
    for (let i = 0; i < 7; i++) {
      const dx = 3 + i * 5;
      const dy = wave(dx);
      const slope = Math.atan2(wave(dx + 2.5) - wave(dx - 2.5), 5);
      const height = i >= 5 ? 22 - (i - 4) * 2.5 : 22;
      cloth('block', dx, dy, 67, 5.7, height, 1.25, purple, slope);
      for (const side of [-1, 1]) cloth('block', dx, dy, 67 + side * height / 2, 5.7, 1.8, 1.55, gold, slope);
    }
    for (const face of [-1, 1]) {
      const dy = wave(16) + face;
      cloth('round', 15, dy, 65, 12, 6, 1.1, gold);
      cloth('round', 19, dy, 70, 5.5, 6, 1.1, gold);
      cloth('block', 22, dy, 69, 3.5, 1.6, 1.1, '#f4a548');
      for (const dx of [17.8, 19.3, 20.8]) cloth('crown', dx, dy, 74, 1.8, 3, 1.2, gold);
    }
  }

  private castleRoof(floor: Floor, g: Game, x: number, y: number, inside: boolean) {
    const rim = floor.wallInset ?? 18;
    const south = floor.y + floor.h + rim;
    const faded = this.behindPlayer(g,x,y,floor.w+2*rim+22,floor.h+2*rim+24,372);
    const threshold = g.mode!=='demo' && Math.abs(g.player.x-x)<115 &&
      g.player.y>=floor.y-rim && g.player.y<=south;
    stampStatePalace(x, south, this.viewZoom, inside || threshold, faded ? .25 : 1,
      (...a) => this.stamp(...a), (...a) => this.royalFlag(...a));
  }

  private civicBuilding(floor: Floor, g: Game, x: number, y: number, inside: boolean) {
    if (inside) {
      const shop = floor.name === '购物中心';
      for(const side of [-1,1]){
        const px=x+side*77;
        this.stamp('drum',px,y+91,9,20,18,20,'#b86a51',0);
        this.stamp('smooth',px,y+91,24,30,24,29,'#79ad7a',0);
        this.stamp('plushBlock',px,y-87,9,62,18,24,'#ac7956',0);
        this.stamp('plushBlock',px,y-87,19,65,7,26,shop?'#ffdfa4':'#739caf',0);
        if(shop) ['#ff8882','#79bbaa','#e9a34c'].forEach((c,i)=>this.stamp('plushBlock',px+18*(i-1),y-87,29,15,13,15,c,0));
        else this.stamp('plushBlock',px,y-97,26,65,24,8,'#5d8099',0);
      }
      return;
    }
    const art = PLUSH_ART[g.mapId] ?? PLUSH_ART.island;
    const cityHall = floor.name === '市政厅';
    const width = floor.w, depth = floor.h, south = depth / 2;
    const top = cityHall ? 330 : 208;
    this.softShadow(x, y, width + 56, depth + 52, .38);
    const opacity = this.behindPlayer(g, x, y, width + 40, depth + 40, top) ? .25 : 1;
    const part = (shape: Shape, dx: number, dy: number, z: number, w: number, h: number, d: number,
      color: string, angle = 0, pitch = 0, roll = 0) =>
      this.stamp(shape, x + dx, y + dy, z, w, h, d, color, angle, opacity, pitch, roll);
    if (!g.training) townCivic(floor,part);
    // 方形窗：奶白窗框 + 蓝灰玻璃 + 中竖框，45° 俯视下才读得出是窗而不是圆点。
    const win = (px: number, dy: number, z: number, w: number, h: number) => {
      part('block', px, dy, z, w + 7, h + 7, 4, '#fbf6ea');
      part('block', px, dy + 1.4, z, w, h, 4, '#7fa3b0');
      part('block', px, dy + 2.4, z, 2.6, h, 4, '#fbf6ea');
    };

    if (cityHall) {
      // 多层市政厅：墙体由墙体系统画到 z=48，这里往上叠第二、三层，再压红瓦屋顶和钟楼。
      // 三层从下往上逐层收分，腰线把层数读出来；屋顶比墙面小一圈，不让屋面吃掉立面。
      part('block', 0, 0, 48, width + 12, 5, depth + 12, '#d8c7a4');
      part('block', 0, 0, 67, width, 38, depth, '#f6eedb');
      part('block', 0, 0, 86, width + 8, 5, depth + 8, '#d8c7a4');
      part('block', 0, 0, 103, width - 14, 34, depth - 14, '#efe3cb');
      part('block', 0, 0, 121, width - 6, 6, depth - 6, '#c9b48d');
      // 红色屋顶：和岛上其它建筑同色（art.roof / art.rib 灯芯绒条纹 + 浅橙檐口包边 + 针脚）
      part('block', 0, 0, 128, width - 4, 10, depth - 4, art.ridge);
      part('block', 0, 0, 132, width - 30, 6, depth - 30, art.roof);
      const ribs = Math.max(5, Math.round((depth - 30) / 26));
      for (let i = 0; i < ribs; i++) {
        part('block', 0, ((i + .5) / ribs - .5) * (depth - 30), 135.6, width - 36, 3,
          (depth - 30) / ribs * .94, i % 3 === 1 ? art.rib : art.roof);
        if (i > 0) part('block', 0, (i / ribs - .5) * (depth - 30), 137.4, width - 44, 1.6, 2.4, '#f7e6c4');
      }
      // 四角壁柱：给立面一条竖向节奏
      for (const side of [-1, 1]) {
        part('block', side * (width / 2 - 9), south + 1, 60, 13, 116, 4, '#fbf6ea');
        part('block', side * (width / 2 - 16), south - 6, 103, 12, 34, 4, '#fbf6ea');
      }
      // 钟楼：塔身 + 钟层 + 阶梯红尖顶 + 金球 + 旗
      townClockTower(part);
      // 三层窗（底层正门那一跨留空）
      for (let i = -3; i <= 3; i++) {
        if (i !== 0) win(i * 44, south + 1, 26, 20, 26);
        win(i * 44, south + 1, 67, 20, 24);
      }
      for (let i = -2; i <= 2; i++) win(i * 44, south - 7, 103, 20, 22);
      // 正门：台阶 + 立柱 + 门楣 + 敞开的门洞（门扇向外开在两侧，读得出「可以走进去」）
      part('block', 0, south + 13, 3, 132, 6, 26, '#d8c7a4');
      for (const side of [-1, 1]) {
        part('drum', side * 58, south + 11, 27, 17, 54, 17, '#fbf5e6');
        part('block', side * 58, south + 11, 56, 24, 6, 24, '#e2d3b0');
      }
      part('block', 0, south + 9, 62, 138, 8, 24, '#e2d3b0');
      part('block', 0, south + 9, 71, 104, 12, 22, '#d8c7a4');
      part('block', 0, south + 1, 23, 76, 46, 4, '#4a443c');
      for (const side of [-1, 1]) {
        part('block', side * 40, south + 12, 23, 6, 46, 24, '#8d6b4a');
        part('round', side * 40, south + 22, 24, 5, 5, 3, '#e9b93f');
      }
      return;
    }

    // 购物中心：两层 + 平屋顶 + 玻璃门面 + 条纹雨棚 + 金色招牌带（招牌不带任何文字）
    part('block', 0, 0, 67, width, 38, depth, '#f4ecdc');
    part('block', 0, 0, 48, width + 10, 5, depth + 10, '#d8c7a4');
    part('block', 0, 0, 88, width + 8, 8, depth + 8, '#7fa3a8');
    part('block', 0, 0, 94, width - 8, 5, depth - 8, '#cfc6b0');
    part('block', -78, -42, 103, 44, 14, 32, '#aeb4b6');
    part('block', 72, 34, 102, 50, 12, 36, '#aeb4b6');
    part('block', 0, south + 2, 24, width - 56, 40, 5, '#8fb7c4');
    for (let i = -3; i <= 3; i++) part('block', i * 40, south + 3, 24, 4, 40, 5, '#f4ecdc');
    part('block', 0, south + 3, 22, 52, 44, 6, '#6f8f9a');
    for (let i = -2; i <= 2; i++) part('block', i * 38, south + 13, 50, 38, 6, 24, i % 2 ? '#e2a6ae' : '#f6efe0');
    part('block', 0, south + 3, 62, width - 40, 12, 6, '#e9b93f');
    for (let i = -3; i <= 3; i++) win(i * 42, south + 1, 72, 18, 16);
  }

  private roofRadar(x: number, y: number, roofHeight: number, opacity: number) {
    const angle = this.animT * .21 + 1.28;
    this.stamp('block', x, y, roofHeight + 3, 51, 12, 44, '#343f42', 0, opacity);
    this.stamp('drum', x, y, roofHeight + 12, 31, 13, 31, '#879da0', 0, opacity);
    this.stamp('drum', x, y, roofHeight + 23, 12, 19, 12, '#435a61', angle, opacity);
    const part = (dx: number, dy: number, height: number, w: number, h: number, d: number, color: string, pitch = 0) => {
      const c = Math.cos(angle), s = Math.sin(angle);
      this.stamp('block', x + dx * c - dy * s, y + dx * s + dy * c, roofHeight + height,
        w, h, d, color, angle, opacity, pitch);
    };
    // The reflector, cross braces and feed horn rotate together on the pedestal.
    for (let i = -3; i <= 3; i++) {
      const edge = Math.abs(i) === 3;
      part(i * 11, i * i * .9, 48, 3, edge ? 27 : 36, 4, '#b9d0c8', -.24);
    }
    for (const row of [-1, 0, 1]) {
      const height = 48 + row * 12;
      part(0, -row * 3, height, 68, row === 0 ? 3 : 4, 3, row === 0 ? '#6f9fa7' : '#e0ebdf');
    }
    part(0, 13, 48, 4, 5, 30, '#65777a');
    part(0, 25, 48, 10, 10, 8, '#90d2ce');
    const blink = (.28 + .65 * Math.max(0, Math.cos(this.animT * 4))) * opacity;
    this.stampGlow('round', x - 19, y + 13, roofHeight + 11, 6, 6, 6, '#f85d43', 0, blink);
  }

  private mausoleumHallRoof(floor: Floor, g: Game, x: number, y: number,
    theme: Exclude<NonNullable<Floor['theme']>, 'royal'>) {
    const width = floor.w + 50, depth = floor.h + 50;
    const peak = { frost: 230, guard: 106, air: 181, radar: 224 }[theme];
    const opacity = this.behindPlayer(g, x, y, width, depth, peak) ? .25 : 1;
    const part = (shape: Shape, dx: number, dy: number, z: number,
      w: number, h: number, d: number, color: string, yaw = 0, pitch = 0) =>
      this.stamp(shape, x + dx, y + dy, z, w, h, d, color, yaw, opacity, pitch);
    const wallAboveGate = (top: number, color: string) => {
      const face = (floor.h + 2 * (floor.wallInset ?? 0)) / 2;
      const doorWidth = floor.doors?.[0]?.width ?? 152;
      const flankWidth = (width - doorWidth) / 2;
      for (const side of [-1, 1]) {
        part('block', side * (doorWidth + flankWidth) / 2, face, (48 + top) / 2, flankWidth, top - 48, 13, color);
      }
      part('block', 0, face, (82 + top) / 2, doorWidth + 8, top - 82, 15, color);
      part('block', 0, -face, (48 + top) / 2, width, top - 48, 13, color);
      for (const side of [-1, 1])
        part('block', side * (width / 2 - 9), 0, (48 + top) / 2, 13, top - 48, depth - 18, color);
    };
    this.softShadow(x, y, width, depth, .38);
    if (opacity===1) stampTrialRoof((shape,dx,dy,z,w,h,d,color,yaw=0) =>
      this.stamp(shape,x+dx,y+dy,z,w,h,d,color,yaw,1),theme);

    if (theme === 'frost') {
      const ice = '#c4e0e4', blue = '#6999ac', shade = '#51798e';
      const gable = (span: number, length: number, eaves: number, rise: number, crosswise: boolean) => {
        const yaw = crosswise ? Math.PI / 2 : 0;
        const z = eaves + rise / 2;
        part('roofLeft', 0, 0, z, span, rise, length, blue, yaw);
        part('roofRight', 0, 0, z, span, rise, length, shade, yaw);
        for (const side of [-1, 1]) {
          part('gable', crosswise ? side * length / 2 : 0, crosswise ? 0 : side * length / 2,
            z, span - 5, rise, 4, ice, yaw);
          part('block', crosswise ? 0 : side * span / 2, crosswise ? side * span / 2 : 0,
            eaves, 12, 15, length + 5, ice, yaw);
        }
        for (let at = -length * .45; at <= length * .45; at += 36) {
          part('roofLeft', crosswise ? at : 0, crosswise ? 0 : at, z + 2, span + 2, rise, 4, ice, yaw);
          part('roofRight', crosswise ? at : 0, crosswise ? 0 : at, z + 2, span + 2, rise, 4, ice, yaw);
        }
        part('block', 0, 0, eaves + rise + 4, 16, 15, length + 12, ice, yaw);
      };
      gable(width, depth, 53, 102, false);
      gable(depth * .49, width * .85, 103, 76, true);
      for (const dx of [-width * .37, 0, width * .37]) {
        part('squarePyramid', dx, 0, 193, 25, dx ? 31 : 48, 25, '#e6f6f3');
      }
      return;
    }

    if (theme === 'guard') {
      const iron = '#53675f', seam = '#ada07c';
      part('block', 0, 0, 60, width, 28, depth, '#424e48');
      part('block', 0, 0, 76, width - 20, 12, depth - 20, iron);
      for (const side of [-1, 1]) {
        part('block', side * (width / 2 - 9), 0, 81, 18, 23, depth, '#68786c');
        part('block', 0, side * (depth / 2 - 9), 81, width - 19, 23, 18, '#68786c');
        for (let dx = -width * .44; dx <= width * .44; dx += 43) {
          part('block', dx, side * (depth / 2 - 10), 96, 29, 17, 25, iron);
          part('block', dx, side * (depth / 2 - 10), 105, 30, 3, 25, seam);
        }
      }
      for (const dx of [-width * .26, 0, width * .26]) {
        part('block', dx, 0, 87, 29, 14, depth * .76, '#798477');
        for (const dy of [-depth * .27, 0, depth * .27])
          part('round', dx, dy, 95, 12, 5, 12, seam);
      }
      return;
    }

    if (theme === 'air') {
      const copper = '#a55449', brass = '#e7ad72';
      const rise = 88, eaves = 88, yaw = Math.PI / 2;
      wallAboveGate(eaves, '#9c6659');
      part('hangarRoof', 0, 0, eaves + rise / 2, depth, rise, width, copper, yaw);
      for (let dx = -width * .47; dx <= width * .47; dx += 58) {
        part('hangarRoof', dx, 0, eaves + rise / 2 + 2, depth + 6, rise, 8, brass, yaw);
      }
      for (const side of [-1, 1]) {
        part('block', 0, side * depth / 2, eaves, width + 8, 11, 15, '#cd805e');
        part('block', side * (width / 2 - 13), 0, eaves + 40, 27, 44, 77, '#774d4c');
        part('block', side * (width / 2 - 13), 0, eaves + 65, 32, 8, 81, brass);
      }
      part('block', 0, 0, eaves + rise + 2, width * .87, 9, 14, '#d69665');
      return;
    }

    const pitch = .15, top = 130;
    const pitchedDepth = depth / Math.cos(pitch);
    const roofHeight = (dy: number) => top - dy * Math.tan(pitch);
    wallAboveGate(91, '#657d79');
    part('block', 0, -depth / 2 + 11, 128, width - 12, 80, 11, '#657d79');
    part('plushBlock', 0, 0, top, width, 14, pitchedDepth, '#527979', 0, pitch);
    for (let dx = -width * .46; dx <= width * .46; dx += 28) {
      part('block', dx, 0, top + 8, 4, 4, pitchedDepth - 32, '#92aba4', 0, pitch);
    }
    const monitor = -depth * .33, z = roofHeight(monitor);
    part('block', 0, monitor, z + 8, width * .75, 23, 40, '#36565b');
    part('block', 0, monitor + 21, z + 15, width * .69, 20, 4, '#a9c6b9');
    for (let dx = -width * .34; dx <= width * .35; dx += 47)
      part('block', dx, monitor + 24, z + 15, 4, 22, 5, '#557b79');
    part('block', 0, monitor, z + 24, width * .79, 7, 44, '#7faaa2');
    this.roofRadar(x + width * .22, y + depth * .05, roofHeight(depth * .05) + 9, opacity);
  }

  private parkMonsterShell(floor: Floor, g: Game, x: number, y: number, inside: boolean) {
    if (inside) {
      showHaunt(x, y, this.animT, (...a) => this.stamp(...a), (...a) => this.behindPlayer(g, ...a));
      return;
    }
    const alpha = this.behindPlayer(g, x, y, floor.w+42, floor.h+38, 180) ? .25 : 1;
    const pad = (shape: Shape, dx:number,dy:number,z:number,w:number,h:number,d:number,color:string,pitch=0,roll=0,rot=0) =>
      this.stamp(shape,x+dx,y+dy,z,w,h,d,color,rot,alpha,pitch,roll);
    const base='#4c325e', shade='#33263f', violet='#704c7e', seam='#d596ba';
    this.softShadow(x,y,floor.w+88,floor.h+66,.46);
    // Soft, off-centre roof slabs, separated by a jagged seam instead of a normal ridge.
    pad('smooth',-82,5,65,280,69,251,base,0,-.10,-.05);
    pad('smooth',87,-11,78,244,83,232,violet,0,.15,.11);
    pad('plushPanel',-99,-3,96,198,20,193,'#5d376c',.12,-.35,.11);
    pad('plushPanel',91,-21,118,193,22,195,'#805484',-.12,.32,-.18);
    const split=[[-11,-109],[4,-82],[-8,-56],[10,-25],[-4,3],[13,35],[2,62],[20,86],[11,107]];
    for(let i=0;i<split.length;i++){
      const [dx,dy]=split[i], z=116-Math.abs(dy)*.15;
      pad('smooth',dx,dy,z,25,12,39,shade);
      if(i!==2 && i!==5) pad('block',dx,dy,z+7,26,3,4,seam,0,0,i%2?.19:-.22);
    }
    // One bent witch-hat tower, and one curled plush horn, give it a lopsided skyline.
    for(const [dx,dz,w] of [[-139,77,76],[-146,112,64],[-159,143,53],[-176,170,43]]) {
      pad('smooth',dx,-56,dz,w,55,w,'#59386a',0,-.38);
    }
    pad('pine',-191,-51,195,80,74,72,'#3b2a51',0,-.53);
    pad('smooth',-200,-55,216,18,22,20,'#fed19b');
    pad('smooth',130,-48,126,51,67,47,'#886293',0,.26);
    pad('pine',159,-46,160,64,82,61,'#5d3f72',0,.5);
    // A sewn face is on the south approach, above the door; do not stamp a solid across it.
    for(const [dx,z,size,roll] of [[-92,98,54,-.34],[94,117,67,.31]]) {
      pad('smooth',dx,109,z,size+15,43,23,shade,0,roll);
      pad('smooth',dx,120,z,size,29,15,'#ffba86',0,roll);
      pad('smooth',dx+(dx<0?8:-10),127,z,12,23,6,'#4b2c56',0,roll);
      pad('block',dx,116,z+23,size+7,6,12,'#56305b',0,roll);
    }
    for(const dx of [-145,152]) {
      for(let i=0;i<3;i++) pad('smooth',dx+(dx<0?-1:1)*i*9,90+i*5,34+i*9,61-i*10,38-i*5,48,'#4d345d',0,dx<0?-.35:.35);
    }
  }


  private house(floor:Floor,g:Game) {
    if(!floor.roofed)return;
    const x = floor.x + floor.w / 2, y = floor.y + floor.h / 2;
    const winter = g.mapId==='outpost' || (g.mapId==='airbase' && floor.name==='冰封雷达站');
    const town = g.mapId === 'island' && !g.training;
    const p = g.player, art = town ? {...PLUSH_ART.island,...townRoofColour(floor)} : winter ? {...PLUSH_ART.outpost,...winterLivery(floor)} : g.mapId==='skerries' ? {...PLUSH_ART.island,...(
      floor.name==='空邮机库'?{roof:'#348e9c',rib:'#397985',ridge:'#ffdda1'}:
      floor.name==='灯塔值班室'?{roof:'#35858c',ridge:'#ffdfab'}:
      floor.name==='帆船工坊'?{roof:'#53779a',rib:'#416282',ridge:'#e5d49f'}:
      {roof:'#d25141',rib:'#b53a37',ridge:'#ffc582'})} : g.mapId==='spool' ? {...PLUSH_ART.island,...(floor.type==='wood'?
      {roof:'#ce4940',rib:'#a63732'}:{roof:'#8bddd4',rib:'#ffefcb'})} : g.mapId==='playland' ? {...PLUSH_ART.playland,...parkStorePalette(floor.name)} : PLUSH_ART[g.mapId] ?? PLUSH_ART.island;
    const inside = g.mode !== 'demo' && p.x >= floor.x && p.x <= floor.x + floor.w
      && p.y >= floor.y && p.y <= floor.y + floor.h;
    if (town && inside) townRoom(floor,(shape,u,v,z,w,h,d,col,yaw,pitch,roll)=>
      this.stamp(shape,x+u,y+v,z,w,h,d,col,yaw,1,pitch,roll));
    if (g.mapId === 'hatchery') {
      const villa = floor.name === '鸭后别墅';
      const atDoor = villa && g.mode !== 'demo' && floor.doors?.some(d =>
        Math.abs(p.x-d.x) <= d.hw && Math.abs(p.y-d.y) <= d.hh);
      const rim = villa ? (floor.wallInset ?? 18) + 10 : 0;
      const open = inside || atDoor || this.behindPlayer(g, x, y, floor.w+2*rim, floor.h+2*rim, villa ? 200 : 130);
      if (showQueenHouse(floor, open, (...a) => this.stamp(...a))) return;
    }
    if (g.mapId === 'playland' && floor.name === '缝影鬼屋') {
      this.parkMonsterShell(floor, g, x, y, !!this.openHaunt(g));
      return;
    }
    if (g.mapId === 'desert') {
      const opacity = this.behindPlayer(g,x,y,floor.w,floor.h,65) ? .25 : 1;
      const south = floor.y + floor.h;
      if (!inside) {
        this.stamp('block',x,y,52,floor.w+30,18,floor.h+29,'#c39866',0,opacity);
        this.stamp('block',x,y,63,floor.w+12,8,floor.h+12,'#e6bc83',0,opacity);
        this.stamp('block',x,south-4,53,floor.w+28,11,18,'#ba8957',0,opacity);
        const bays = Math.max(3,Math.floor(floor.w/63));
        for(let i=0;i<bays;i++) {
          const px=floor.x+(i+.5)*floor.w/bays;
          this.stamp('block',px,south+3,2,19,4,23,'#d1a474',0,opacity);
          this.stamp('drum',px,south+3,23,12,42,12,'#dbb582',0,opacity);
          this.stamp('block',px,south+3,45,18,5,17,'#efd3a0',0,opacity);
          this.stamp('block',px,south+6,54,4,5,2,i%2?'#496f70':'#9b643f',0,opacity);
        }
      }
      return;
    }
    if (g.mapId === 'island' && (floor.name === '市政厅' || floor.name === '购物中心')) {
      this.civicBuilding(floor, g, x, y, inside);
      return;
    }
    if (g.mapId === 'mausoleum' && (floor.name === '王家西宝库' || floor.name === '王家东宝库')) {
      const rim = floor.wallInset ?? 18;
      const threshold = g.mode !== 'demo' && floor.doors?.some(d =>
        Math.abs(g.player.x - d.x) <= d.hw && Math.abs(g.player.y - d.y) <= d.hh);
      const faded = this.behindPlayer(g, x, y, floor.w + 2*rim + 18, floor.h + 2*rim + 26, 282);
      stampStatePalace(x, floor.y + floor.h + rim, this.viewZoom, inside || !!threshold, faded ? .25 : 1,
        (...a) => this.stamp(...a), (...a) => this.royalFlag(...a), floor.name === '王家西宝库' ? -1 : 1);
      return;
    }
    if (g.mapId === 'mausoleum' && floor.name === '王座大厅') {
      this.castleRoof(floor, g, x, y, inside);
      return;
    }
    const hall = g.mapId === 'mausoleum' && floor.theme !== 'royal' ? floor.theme : undefined;
    const overhang = g.mapId === 'mausoleum' ? 54 : 40;
    const roofWidth = floor.w + overhang, roofDepth = floor.h + overhang;
    const eaves = floor.roofStyle === 'sawtooth' ? 81 : floor.roofStyle === 'flat' ? 63 : 51;
    const span = roofWidth / 2, rise = Math.max(25, Math.min(115, roofWidth * art.rise));
    const ridgeHeight = eaves + rise;
    const isHangar = floor.roofStyle === 'rounded' || (g.mapId === 'airbase' && floor.name.endsWith('机库'));
    if (!inside && hall) {
      const atGate=g.mode!=='demo' && floor.doors?.some(d=>Math.abs(p.x-d.x)<=d.hw && Math.abs(p.y-d.y)<=d.hh);
      if(!atGate)this.mausoleumHallRoof(floor, g, x, y, hall);
    }
    if (!inside && !hall) {
      // 整栋房子作为一块厚绒布压在草毡上，脚下留一圈柔和的接触阴影。
      this.softShadow(x, y, roofWidth, roofDepth, .38);
      const dx = Math.abs(p.x - x);
      const crossSection = Math.max(0, 1 - dx / span);
      const roofHeightAtPlayer = floor.roofStyle === 'flat' ? eaves + 18
        : floor.roofStyle === 'sawtooth' ? eaves + 50
        : eaves + rise * (isHangar ? Math.sin(crossSection * Math.PI / 2) : crossSection);
      const coversPlayer = g.mode !== 'demo' && dx < span + p.r
        && p.y < y + roofDepth / 2 - roofHeightAtPlayer + p.r * 2
        && p.y > y - roofDepth / 2 - roofHeightAtPlayer - p.r;
      const snowFade = winter && p.y < y+roofDepth/2-eaves*.55 && this.behindPlayer(g,x,y,roofWidth+10,roofDepth+12,ridgeHeight+28);
      const opacity = coversPlayer || snowFade ? .25 : 1;
      if (g.mapId==='playland' && ['冰淇淋店','汉堡店','乐园售票处','糖果茶会厅'].includes(floor.name)) {
        parkBadge((shape,dx,dy,z,w,h,d,c,roll=0)=>this.stamp(shape,x+dx,y+dy,z,w,h,d,c,0,opacity,0,roll),floor.name,ridgeHeight-1,1.13);
        const door=floor.name==='糖果茶会厅'?floor.doors?.find(d=>d.y>y):floor.doors?.[0], side=door && door.y<y ? -1 : 1;
        const facade=side<0?floor.y:floor.y+floor.h, aw=Math.min(floor.w*.52,floor.name==='糖果茶会厅'?150:92);
        parkAwning((shape,dx,dy,z,w,h,d,c,roll=0)=>
          this.stamp(shape,(door?.x??x)+dx,facade+dy,z,w,h,d,c,0,opacity,0,roll),floor.name,aw,side);
      }
      if (g.mapId === 'foundry' && floor.name !== '发电厂') {
        const fade = this.behindPlayer(g,x,y,roofWidth,roofDepth,floor.name==='炉前控制室'?295:148) ? .23 : opacity;
        const link = g.mode==='demo' || Math.abs(p.x-1115)>130 || Math.abs(p.y-945)>120;
        foundryShell((shape,dx,dy,z,w,h,d,color,pitch=0,yaw=0,roll=0,alpha=1) =>
          this.stamp(shape,x+dx,y+dy,z,w,h,d,color,yaw,fade*alpha,pitch,roll),
          floor,roofWidth,roofDepth,this.animT,link);
      } else if (floor.roofStyle === 'flat') {
        this.stamp('plushBlock', x, y, eaves + 4, roofWidth, 13, roofDepth, winter ? art.roof : g.mapId === 'hatchery' ? '#888151' : '#82736a', 0, opacity);
        for (const side of [-1, 1]) {
          this.stamp('plushBlock', x + side * (roofWidth - 16) / 2, y, 55, 10, 18, roofDepth - 12, art.wall, 0, opacity);
          this.stamp('plushBlock', x, y + side * (roofDepth - 16) / 2, 55, roofWidth - 12, 18, 10, art.wall, 0, opacity);
          this.stamp('plushBlock', x + side * (span - 6), y, eaves + 12, 12, 14, roofDepth, art.ridge, 0, opacity);
          this.stamp('plushBlock', x, y + side * (roofDepth / 2 - 6), eaves + 12, roofWidth - 12, 14, 12, art.ridge, 0, opacity);
        }
        for (const offset of [-.24, .24]) {
          this.stamp('plushBlock', x, y + offset * roofDepth, eaves + 13, roofWidth * .53, 9, 34, '#a99d8b', 0, opacity);
          this.stamp('plushBlock', x, y + offset * roofDepth, eaves + 18, roofWidth * .48, 4, 25, '#8aafaf', 0, opacity);
        }
      } else if (floor.roofStyle === 'sawtooth') {
        for (const side of [-1, 1]) {
          this.stamp('plushBlock', x + side * (roofWidth - 16) / 2, y, 62, 11, 40, roofDepth - 12, art.wall, 0, opacity);
          this.stamp('plushBlock', x, y + side * (roofDepth - 16) / 2, 62, roofWidth - 12, 40, 11, art.wall, 0, opacity);
        }
        const bays = Math.max(2, Math.round(roofDepth / 185));
        const bayDepth = roofDepth / bays;
        const peak = Math.min(50, bayDepth * .32);
        const pitch = -Math.atan2(peak, bayDepth);
        for (let bay = 0; bay < bays; bay++) {
          const cy = y - roofDepth / 2 + (bay + .5) * bayDepth;
          const glazedEdge = cy + bayDepth / 2 - 5;
          this.stamp('plushPanel', x, cy, eaves + peak / 2, roofWidth, 12, Math.hypot(bayDepth, peak), art.roof, 0, opacity, pitch);
          this.stamp('plushBlock', x, glazedEdge, eaves + peak / 2, roofWidth - 8, peak, 9, '#93b4b5', 0, opacity);
          for (let dx = -span + 16; dx <= span - 10; dx += 54) {
            this.stamp('plushBlock', x + dx, glazedEdge + 3, eaves + peak / 2, 5, peak, 7, '#dfb993', 0, opacity);
          }
          this.stamp('plushBlock', x, glazedEdge, eaves + peak, roofWidth + 4, 9, 13, art.ridge, 0, opacity);
        }
      } else if (isHangar) {
        this.stamp('hangarRoof', x, y, eaves + rise / 2, roofWidth, rise, roofDepth, art.roof, 0, opacity);
        if (g.mapId === 'skerries' && floor.name === '空邮机库') {
          // 软信封门牌；对称缝边从两侧指向中央封蜡纽扣。
          this.stamp('plushBlock',x,y,ridgeHeight+3,72,10,51,'#db6245',0,opacity);
          this.stamp('plushBlock',x,y,ridgeHeight+8,63,5,42,'#fff0c4',0,opacity);
          for (const s of [-1,1]) this.stamp('block', x+s*14,y-7,ridgeHeight+11,36,2,3,'#d97955',s*-.59,opacity);
          this.stamp('drum', x,y+3,ridgeHeight+13,12,5,12,'#c75542',0,opacity);
        }
        const ribs = 6;
        for (let i = 0; i <= ribs; i++) {
          const offset = (i / ribs - .5) * roofDepth * .95;
          this.stamp('hangarRoof', x, y + offset, eaves + rise / 2 + 1.5, roofWidth + 2, rise,
            5, art.ridge, 0, opacity);
        }
      } else {
      this.stamp('roofLeft',x,y,eaves+rise/2,roofWidth,rise,roofDepth,art.rib,0,opacity);
      this.stamp('roofRight',x,y,eaves+rise/2,roofWidth,rise,roofDepth,art.rib,0,opacity);
      const slopeAngle = Math.atan2(rise, span);
      const slopeLength = Math.hypot(span, rise);
      // 灯芯绒屋顶：一根根圆滚滚的绒条顺着坡面从屋脊铺到屋檐。
      // 每根都是独立的圆角盒，条与条之间自然形成暗沟——参考图里那片红屋顶就是这么“缝”出来的。
      const ribs = Math.max(5, Math.round(roofDepth / 26));
      const ribWidth = roofDepth / ribs;
      // 同色压边覆盖两坡与檐口的拼缝。
      const slopeStitch = (px:number,py:number,pz:number,roll:number) =>
        this.stamp('plushBlock',px,py,pz-3,slopeLength*1.04,10,10,art.rib,0,opacity,0,roll);
      const alongStitch = (px:number,py:number,pz:number) =>
        this.stamp('plushBlock',px,py,pz-4,10,9,roofDepth+7,art.rib,0,opacity);
      for (const side of [-1, 1]) {
        const roll = side < 0 ? slopeAngle : -slopeAngle;
        const cx = x + side * span * .5;
        const cz = eaves + rise * .5 + 4.4;
        for (let i = 0; i < ribs; i++) {
          const dy = ((i + .5) / ribs - .5) * roofDepth * .99;
          // 每三根换一档深浅；绒条加粗，条间只留一道窄沟。
          const tone = i % 3 === 1 ? art.rib : art.roof;
          this.stamp('plushPanel', cx, y + dy, cz,
            slopeLength * 1.02, 12.5, ribWidth * 1.09, tone, 0, opacity, 0, roll);
        }
        // 加粗的浅橙檐口包边 + 檐口针脚 + 奶油色山墙。
        this.stamp('plushBlock', x + side * span, y, eaves + 1, 13, 13, roofDepth + 7, art.ridge, 0, opacity);
        alongStitch(x + side * span, y, eaves + 9.5);
        this.stamp('gable', x, y + side * (roofDepth / 2 - 3), eaves + rise / 2, roofWidth - 9, rise, 2, art.wall, 0, opacity);
        if (g.mapId === 'mausoleum') this.stamp('crown', x, y + side * roofDepth / 2, ridgeHeight + 6, 18, 22, 17, art.trim, 0, opacity);
        // 山墙斜边也压一圈缝线，和檐口的缝在转角处汇合。
        slopeStitch(cx, y + side * (roofDepth / 2 - 8), cz + 7.4, roll);
      }
      // 屋脊：更粗的浅橙绒条，两侧各一排针脚。
      this.stamp('plushBlock', x, y, ridgeHeight + 4.6, 18, 15, roofDepth + 11, art.ridge, 0, opacity);
      alongStitch(x - 9, y, ridgeHeight + 13.5);
      alongStitch(x + 9, y, ridgeHeight + 13.5);
      // 四个转角：圆钝的布角盖收口。针脚在盖前停住，不在角上交叉。
      for (const end of [-1, 1]) {
        const cy = y + end * (roofDepth / 2 + 2);
        this.stamp('plushRound', x, cy, ridgeHeight + 5, 15, 15, 15, art.ridge, 0, opacity);
        for (const side of [-1, 1]) {
          this.stamp('plushRound', x + side * span, cy, eaves + 2, 12, 12, 12, art.ridge, 0, opacity);
        }
      }
      }
      if (town && opacity === 1) {
        const extra = floor.name==='红色谷仓'?100:42;
        const overhead = this.behindPlayer(g,x,y-roofDepth*.45,roofWidth,roofDepth*.33,ridgeHeight+extra);
        townRoof(floor,roofWidth,roofDepth,eaves,rise,(shape,u,v,z,w,h,d,col,yaw,pitch,roll)=>
          this.stamp(shape,x+u,y+v,z,w,h,d,col,yaw,overhead?.25:1,pitch,roll));
        townFacade(floor,(shape,u,v,z,w,h,d,col,yaw,pitch,roll)=>
          this.stamp(shape,x+u,y+v,z,w,h,d,col,yaw,1,pitch,roll));
      }
      if (winter && opacity === 1) {
        (g.mapId==='outpost' ? stampOutpostRoof : winterRoof)((shape,u,v,z,w,h,d,color,a=0,alpha=1,pitch=0,roll=0) =>
          this.stamp(shape,x+u,y+v,z,w,h,d,color,a,alpha,pitch,roll),floor,roofWidth,roofDepth,eaves,rise);
      }
      if(g.mapId==='spool') {
        meadowRoof((shape,dx,dy,z,w,h,d,color,pitch=0,alpha=1,roll=0)=>
          this.stamp(shape,x+dx,y+dy,z,w,h,d,color,0,opacity*alpha,pitch,roll),
          floor.type==='wood',roofWidth,roofDepth,eaves,rise,this.animT);
      }
      if(g.map.seascape){
        const front=y+roofDepth/2+6;
        const porthole=isHangar?'#ffa449':'#40768a';
        this.stamp('plushRound',x,front,eaves+15,35,35,8,'#ffe3a6',0,opacity);
        this.stamp('round',x,front+4,eaves+15,24,24,7,porthole,0,opacity);
        for(const side of [-1,1]){
          this.stamp('plushBlock',x+side*9,front+8,eaves+17,15,4,4,'#fff3ce',0,opacity,0,side*.52);
          this.stamp('plushBlock',x+side*floor.w*.35,front-13,26,14,17,12,'#ffcb68',0,opacity);
        }
      }
      if (g.mapId === 'airbase' && floor.name === '冰封雷达站') {
        const offset = floor.w * .26;
        this.roofRadar(x + offset, y + floor.h * .23, eaves + rise * (1 - offset / span) + (opacity===1?18:0), opacity);
      }
    }
    if (g.training) return;
    const wallOffset = floor.wallInset ?? (g.mapId === 'island' ? 0 : 18);
    const opacity = this.behindPlayer(g, x, y, floor.w + wallOffset * 2, floor.h + wallOffset * 2, 48) ? .25 : 1;
    const doors = exteriorDoors(floor);
    if (g.mapId==='spool')
      stampSpoolWicket(floor,opacity,(shape,xx,yy,z,w,h,d,c,alpha)=>this.stamp(shape,xx,yy,z,w,h,d,c,0,alpha));
    if (ART_PASS >= 7 && !inside && !g.training) stampR7Exterior(g.mapId,floor,doors,(kind,xx,yy,zz,w,h,d,col,yaw=0)=>
      this.stamp(kind,xx,yy,zz,w,h,d,col,yaw,opacity));
    // 正交相机固定从正南 45° 俯视：北墙被屋脊挡住、东西墙在屏幕上只剩一条线。
    // 过去四面都开窗，实际只有南面看得见，另外三面只是给墙根添了几道竖线；
    // 现在只朝镜头这一面开窗，并把整扇窗压在屋檐遮挡线以下（南墙 z≈26 以下），保证完整露出来。
    const face = y + floor.h / 2 + wallOffset;
    // 一栋楼只用一种窗色：以前按窗格随机亮灯，同一面墙上冷蓝和暖黄挨着，像补丁。
    const litWindows = Math.abs(Math.round(floor.x / 7) * 31 + Math.round(floor.y / 13) * 17 + Math.round(floor.w)) % 3 === 0;
    const glassTop = winter ? '#fff3ba' : litWindows ? '#e9c887' : '#9dbfc6';
    const glassBottom = winter ? '#ffad49' : litWindows ? '#a8732f' : '#527782';
    const southWalls = g.map.solids.filter(s => !s.dead && s.t === 0
      && ['wall', 'castle_wall', 'rack'].includes(s.kind) && Math.abs(s.y + s.h - face) < .1);
    const addWindow = (wx: number) => {
      const windowWidth = 32;
      if (doors.some(({ door, side: doorSide, face: doorFace }) => doorSide === 1 &&
        door.horizontal && Math.abs(doorFace - face) < 1 &&
        Math.abs(wx - door.x) < door.width / 2 + windowWidth / 2 + 8)) return;
      const wall = southWalls.find(s =>
        wx - windowWidth / 2 >= s.x && wx + windowWidth / 2 <= s.x + s.w);
      if (!wall) return;
      const wallTop = wall.kind === 'rack' ? 25 : 48;
      // 墙面只有 48 高，窗做成「窗楣 + 玻璃 + 窗台」三层：上下各留一圈墙，窗才不像被挤扁。
      const height = Math.min(26, wallTop - 18);
      const center = 14 + height / 2;
      const plate = (w: number, h: number, z: number, off: number, thick: number, color: string, layer: number, dx = 0) =>
        this.stamp('block', wx + dx, face + off, z, w, h, thick, color, 0, opacity, 0, 0, undefined, layer);
      // 深色窗套 → 上亮下暗的玻璃 → 米白窗棂 → 窗台与台下投影。不做窗楣：它会把矮墙上的窗压扁。
      plate(windowWidth + 8, height + 8, center, .7, 1.4, '#7a5a44', 2);
      plate(windowWidth, height * .52, center + height * .22, 1.7, 1.2, glassTop, 3);
      plate(windowWidth, height * .48, center - height * .24, 1.7, 1.2, glassBottom, 3);
      plate(2, height, center, 2.2, 1, '#f8f1e2', 4);
      plate(windowWidth, 2, center + 1, 2.2, 1, '#f8f1e2', 4);
      plate(windowWidth + 11, 2.6, center - height / 2 - 2.6, 1.5, 2.6, '#f2e8d2', 4);
      plate(windowWidth + 15, 1.2, center - height / 2 - 4.6, 1.2, .9, '#9a8468', 3);
      if(winter && wallTop===48) {
        for (const side of [-1,1]) plate(8,28,center,2.2,3,art.roof,3,side*24);
        this.stamp('distantRound',wx,face+4,center+height/2+3,59,7,10,'#e7f7ff',0,opacity);
      }
    };
    // 南墙被门洞切成若干段，每段按宽度排 1~2 扇窗，天然避开门口。
    for (const segment of southWalls) {
      const usable = segment.w - 20;
      if (usable < 52) continue;
      const count = usable >= 230 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        addWindow(segment.x + 10 + usable * ((i + .5) / count));
      }
    }
    if (g.mapId === 'skerries' && floor.name === '空邮机库') {
      // 门边红白软包、引导灯和展开的双扇门均在通道外；入内收起门楣，避免遮住玩家。
      for (const door of floor.doors ?? []) {
        const {x:dx, y:dy, horizontal:across, width} = door;
        const trim = (u:number, z:number, w:number, h:number, d:number, color:string) =>
          this.stamp('plushBlock', dx+(across?u:0),dy+(across?0:u),z,across?w:d,h,across?d:w,color,0,opacity);
        for (const side of [-1,1]) {
          const edge = side*(width*.5+6);
          trim(edge, 21, 12, 42, 22, '#e76f4c');
          for (const z of [11,28]) trim(edge, z, 13, 6, 24, '#ffeabd');
          trim(edge, 45, 12, 7, 21, '#ffce65');
          if (across) for (const step of [17,29,41,53]) trim(side*(width*.5+step), 21, 12, 41, 21, step%24===5?'#83c5ba':'#69adaf');
        }
        if (!inside) trim(0, 46, width+4, 9, 19, '#ffce86');
      }
      // 北面货架上的邮包，地面的 L 形虚线连接两道门。
      for (const side of [-1,1]) for (let i=0; i<3; i++) {
        const px=x+side*(39+i*17), py=floor.y+13;
        this.stamp('plushBlock',px,py,31,16,14,16,['#e78958','#ffce73','#4ba8ad'][i],0,opacity);
        this.stamp('block',px,py,31,3,15,17,'#fff0c2',0,opacity);
      }
      for (let u=0;u<120;u+=16) {
        this.stamp('plushBlock',x-u,y,1.4,10,1.2,4,'#f8bd52');
        if (u>0&&u<90) this.stamp('plushBlock',x,y+u,1.4,4,1.2,10,'#f8bd52');
      }
    }
    if (g.mapId === 'island' && floor.name === '车站') this.trainStation(floor, g, ridgeHeight);
  }

  /** 鸭岛车站：站台、雨棚、长椅、站牌和楼前时钟，让火车站有明确的车站轮廓。 */
  private trainStation(floor: Floor, g: Game, roofTop: number) {
    const cx = floor.x + floor.w / 2;
    const south = floor.y + floor.h;
    const alpha = this.behindPlayer(g, cx, south + 30, floor.w + 60, 86, 88) ? .28 : 1;
    // Open roof belfry. The separate south/north platform clock is still below.
    const towerX = cx, towerY = floor.y + floor.h * .42;
    const railStamp: Parameters<typeof stampRailClockDial>[0] =
      (shape, x, y, z, w, h, d, tint, yaw, opacity, pitch) =>
        this.stamp(shape, x, y, z, w, h, d, tint, yaw, opacity, pitch);
    const bell = (shape: Shape, dx: number, dy: number, z: number,
      w: number, h: number, d: number, color: string) =>
      this.stamp(shape, towerX + dx, towerY + dy, roofTop + z, w, h, d, color, 0, alpha);
    bell('plushPanel', 0, 0, 6, 63, 12, 48, '#34574e');
    bell('plushPanel', 0, 0, 11, 58, 3, 42, '#d4a66a');
    for (const side of [-1, 1]) {
      bell('plushBlock', side * 25.5, 4, 30, 6.5, 35, 9, '#3a6056');
      bell('plushPanel', side * 25.5, 5, 19, 7.8, 2.7, 10, '#d3aa75');
    }
    bell('plushPanel', 0, 4, 48, 57, 6, 13, '#41685a');
    bell('plushPanel', 0, 4, 51, 60, 2.8, 14, '#e5be83');
    bell('drum', 0, 7, 42, 8, 10, 8, '#c88c32');
    bell('stationBell', 0, 7, 29.5, 40, 25, 40, '#ffd074');
    bell('drum', 0, 7, 19, 3.2, 11, 3.2, '#91622d');
    bell('distantRound', 0, 7, 16.5, 6.4, 6.4, 6.4, '#bf8132');
    // Concrete platform and yellow safety line before the rails.
    this.stamp('block', cx, south + 28, 3, floor.w + 48, 6, 50, '#a49a80', 0, alpha);
    this.stamp('block', cx, south + 49, 6.6, floor.w + 42, 1.5, 3.5, '#e6c46d', 0, alpha);
    stampRailwayQuilt((shape,x,y,z,w,h,d,color,pitch=0,opacity=1,roll=0)=>
      this.stamp(shape,cx+x,south+y,z,w,h,d,color,0,alpha*opacity,pitch,roll),floor.w);
    // Platform lamps and a station clock on a post.
    for (const dx of [-.46, .46]) {
      const lx = cx + dx * floor.w;
      this.stamp('block', lx, south + 38, 58, 4, 116, 4, '#4b4f49', 0, alpha);
      this.stampGlow('round', lx, south + 38, 118, 14, 14, 14, '#ffe4a4', 0, alpha * .75);
    }
    // 站钟：表盘竖直朝向站台（原来用 drum 平躺，表盘朝天，俯视像块饼，读不出是钟）。
    // 钟立在雨棚外沿、背对空地，表盘竖直朝站台，剪影不被棚顶和墙面吃掉。
    const clockX = cx - floor.w * .64, clockY = south + 34;
    const postDial = RAIL_CLOCK.post, postY = clockY + 11, postZ = postDial.height;
    this.stamp('block', clockX, clockY, 72, 7, 144, 7, '#3b4340', 0, alpha);
    this.stamp('block', clockX, clockY + 6, 135, 8, 7, 18, '#333b38', 0, alpha);
    this.stamp('drum', clockX, postY, postZ, 48, 10, 48, '#354943', 0, alpha, Math.PI / 2);
    for (const side of [1, -1] as const) {
      stampRailClockDial(railStamp, clockX, postY + side * 5.7, postZ,
        side, postDial.diameter, postDial.pitch, alpha);
    }
    this.stamp('distantRound', clockX, postY, 170, 6, 6, 6, '#c8b27a', 0, alpha);
    // A couple of luggage carts at the platform ends.
    for (const side of [-1, 1]) {
      const lx = cx + side * (floor.w * .42);
      this.stamp('block', lx, south + 12, 13, 30, 5, 18, '#6f6b5b', 0, alpha);
      this.stamp('block', lx, south + 12, 18, 24, 6, 14, '#8d7954', 0, alpha);
      for (const wx of [-9, 9]) this.stamp('drum', lx + wx, south + 12, 5, 8, 4, 8, '#343635', 0, alpha, Math.PI / 2);
    }
  }

  private corpseDuck(c:Game['containers'][number],alpha:number) {
    const r=Math.max(12,c.w/2),ca=Math.cos(c.angle),sa=Math.sin(c.angle);
    const [body,wing]=FEATHER_COLORS[c.etype??'chicken'];
    const point=(dx:number,dy:number)=>({x:c.x+dx*ca-dy*sa,y:c.y+dx*sa+dy*ca});
    const part=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,color:string,angle=c.angle)=>{
      const p=point(dx,dy); this.stamp(shape,p.x,p.y,z,w,h,d,color,angle,alpha);
    };
    this.stamp('round',c.x+2,c.y-2,.35,r*2.25,.5,r*1.52,'#454b3d',0,.24);
    if (isCritter(c.etype)) {
      plushCritter((shape,x,y,z,w,h,d,color,rot=0) =>
        part(shape,x*r,y*r,1+z*r*.29,w*r,h*r*.29,d*r,color,c.angle+rot), c.etype,0,0);
      return;
    }
    part('round',-.12*r,0,3.2,r*2.02,4.6,r*1.4,body);
    part('round',-.12*r,-.47*r,4.2,r*1.25,3.2,r*.55,wing);
    part('round',-.12*r,.47*r,4.2,r*1.25,3.2,r*.55,wing);
    part('round',.69*r,0,5.1,r*.93,4.8,r*.9,body);
    part('crown',1.16*r,0,4.5,r*.44,3.3,r*.4,'#ec9639');
    for(const side of [-1,1]) {
      part('round',-1.05*r,side*.27*r,3.2,r*.42,2.2,r*.23,'#d88535');
      const eye=point(.69*r,side*.23*r),eyeSize=Math.max(4.5,r*.23);
      // 死鸭的 X 眼直接画在头上，不垫白色眼底
      this.stamp('block',eye.x,eye.y,9,eyeSize,1.7,1.6,'#302a26',c.angle+Math.PI/4,alpha);
      this.stamp('block',eye.x,eye.y,9,eyeSize,1.7,1.6,'#302a26',c.angle-Math.PI/4,alpha);
    }
    for(const side of [-1,1])part('round',-1.02*r,side*.25*r,5.2,r*.4,2,r*.28,wing);
    if (c.etype === 'hen') {
      // A few shared-palette feathers and a low comb keep the fallen thrower distinct.
      for (let i = -2; i <= 2; i++) {
        const fan = i / 2;
        part('crown', -1.3 * r - Math.abs(fan) * r * .04, fan * r * .39, 3.6,
          r * .54, 2.2, r * .25, i % 2 === 0 ? FEATHER_COLORS.hen[2] : body, c.angle + fan * .22);
      }
      part('round', .70 * r, 0, 8.0, r * .38, 1.6, r * .32, FEATHER_COLORS.hen[2]);
    }
  }

  /** 把颜色向目标色混合（受击闪白用），混合比例量化为 8 档并缓存，避免每帧产生新字符串。 */
  private tintToward(color:string,target:string,t:number) {
    const step=Math.round(Math.min(1,Math.max(0,t))*8);
    if(step<=0)return color;
    const key=`${color}|${target}|${step}`;
    let out=this.tintCache.get(key);
    if(!out) {
      const css=color.replace(/^rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)$/,'rgb($1,$2,$3)');
      out='#'+new THREE.Color().setStyle(css,THREE.SRGBColorSpace).lerp(new THREE.Color().setStyle(target,THREE.SRGBColorSpace),step/8).getHexString(THREE.SRGBColorSpace);
      this.tintCache.set(key,out);
    }
    return out;
  }

  /**
   * 鸭形角色（玩家、杂兵、BOSS 共用）。
   * motion 只读取游戏已有的状态（速度、后坐、受击、翻滚），所有姿态变化都只发生在渲染端，
   * 不影响碰撞、命中与 AI。
   */
  // ---------------- M3：地面贴花 ----------------
  private initDecals() {
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    for (const kind of Object.keys(DECAL_URLS) as DecalKind[]) {
      const capacity = 96;
      const texture = new THREE.Texture();
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      const material = new THREE.ShaderMaterial({
        uniforms: { map: { value: texture } },
        vertexShader: `attribute float aAlpha; attribute vec3 aTint; varying vec2 vUv; varying float vAlpha; varying vec3 vTint;
          void main() { vUv = uv; vAlpha = aAlpha; vTint = aTint; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vAlpha; varying vec3 vTint;
          void main() { vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * vTint, c.a * vAlpha);
          #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false,
      });
      const mesh = new THREE.InstancedMesh(geo, material, capacity);
      const alpha = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
      const tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      alpha.setUsage(THREE.DynamicDrawUsage); tint.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aAlpha', alpha); geo.setAttribute('aTint', tint);
      const entry = { mesh, alpha, tint, used: 0, ready: false };
      // 每种贴花各一份几何体：实例属性挂在几何体上，不能共用。
      mesh.geometry = geo.clone();
      mesh.geometry.setAttribute('aAlpha', alpha); mesh.geometry.setAttribute('aTint', tint);
      mesh.frustumCulled = false;
      mesh.renderOrder = -1;
      mesh.count = 0;
      this.scene.add(mesh);
      this.decalMeshes.set(kind, entry);
      // 用 Image 而不是 TextureLoader：小游戏适配层只补了全局 Image。
      const image = new Image();
      image.onload = () => { texture.image = image; texture.needsUpdate = true; entry.ready = true; };
      image.src = DECAL_URLS[kind];
    }
    geo.dispose();
  }

  private beginDecals() {
    for (const d of this.decalMeshes.values()) d.used = 0;
    const dt = this.frameDt;
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const d = this.decals[i];
      d.t += dt;
      if (d.t >= d.life) { this.decals.splice(i, 1); continue; }
      const fade = Math.min(1, d.t / .1) * Math.min(1, (d.life - d.t) / .7);
      this.decal(d.kind, d.x, d.y, d.size * (1 + .06 * Math.min(1, d.t / .25)), d.rot, d.alpha * fade, d.tint);
    }
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const sh = this.shards[i];
      sh.t += dt;
      if (sh.t >= 1.6) { this.shards.splice(i, 1); continue; }
      if (sh.z > 1) {
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.z += sh.vz * dt; sh.vz -= 900 * dt;
        if (sh.z <= 1) { sh.z = 1; sh.vx *= .25; sh.vy *= .25; }
      }
      const fade = Math.min(1, (1.6 - sh.t) / .5);
      this.stamp('block', sh.x, sh.y, sh.z + sh.size * .3, sh.size, sh.size * .45, sh.size * .7, sh.color, sh.spin * sh.t * (sh.z > 1 ? 1 : 0) + sh.spin, fade);
    }
    for (let i = this.impacts.length - 1; i >= 0; i--) {
      const fx = this.impacts[i];
      fx.t += dt;
      if (fx.t >= .45) { this.impacts.splice(i, 1); continue; }
      const k = fx.t / .45;
      // 落地冲击：一圈快速外扩的尘土环 + 中心闪光，0.45 秒内消失。
      this.stampGlow('ring', fx.x, fx.y, 3, fx.r * 2 * (.35 + .75 * k), 8, fx.r * 2 * (.35 + .75 * k), fx.color, 0, (1 - k) * .85);
      this.stamp('ring', fx.x, fx.y, 2, fx.r * 2 * (.25 + .6 * k), 10, fx.r * 2 * (.25 + .6 * k), '#d8c9a8', 0, (1 - k) * .5);
      if (k < .25) this.stampGlow('round', fx.x, fx.y, 3, fx.r * .9, 2, fx.r * .9, '#fff4d0', 0, (1 - k / .25) * .45);
    }
  }

  private decal(kind: DecalKind, x: number, y: number, size: number, rot: number, alpha: number, tint = '#ffffff') {
    const d = this.decalMeshes.get(kind);
    if (!d || !d.ready || alpha <= .01 || d.used >= d.alpha.count) return;
    d.mesh.setMatrixAt(d.used, this.sceneryTransform.set(x,1.1,y,size,1,size,-rot));
    d.alpha.setX(d.used, Math.min(1, alpha));
    this.color.set(tint);
    d.tint.setXYZ(d.used, this.color.r, this.color.g, this.color.b);
    d.used++;
  }

  // Compare the active prefix with the last actual WebGL upload. A skipped
  // draw must not advance the mirror. Uint32 keeps -0 and NaN payloads intact.
  private readonly uploadPlanner = new DirtyRangePlanner();
  readonly uploadMetrics = { enabled: true, originalWords: 0, plannedWords: 0,
    plannedRanges: 0, splitAttributes: 0, mainMatrixWords: 0, mainColorWords: 0,
    otherWords: 0 };
  private readonly uploads = new WeakMap<THREE.BufferAttribute, {
    live: Uint32Array; sent: Uint32Array; valid: number; pending: number;
  }>();
  private uploadUsedInstances(attribute: THREE.BufferAttribute, used: number, kind: 'matrix'|'color'|'other' = 'other') {
    if (!used) {
      // A previously culled draw can still flush when the count reaches
      // zero. Its old range cannot certify any of the current CPU data.
      const record=this.uploads.get(attribute);
      if(record)record.pending=0;
      return;
    }
    const size=used*attribute.itemSize;
    let start=0,end=size;
    let mirror: {live:Uint32Array;sent:Uint32Array;valid:number}|undefined;
    const data=attribute.array;
    if(data instanceof Float32Array){
      let record=this.uploads.get(attribute);
      if(!record || record.live.buffer!==data.buffer || record.live.byteOffset!==data.byteOffset || record.live.length!==data.length){
        const live=new Uint32Array(data.buffer,data.byteOffset,data.length);
        const snapshot={live,sent:new Uint32Array(data.length),valid:0,pending:0};
        attribute.onUpload(()=>{
          snapshot.sent.set(live.subarray(0,snapshot.pending));
          snapshot.valid=snapshot.pending;
        });
        this.uploads.set(attribute,snapshot);
        record=snapshot;
      }
      const {live,sent,valid}=record;
      mirror=record;
      record.pending=size;
      const limit=Math.min(size,valid);
      while(start<limit && live[start]===sent[start])start++;
      if(start===size)return;
      if(size<=valid)while(end>start && live[end-1]===sent[end-1])end--;
    }
    attribute.clearUpdateRanges();
    const metrics=this.uploadMetrics;
    const span=end-start;
    const plan=mirror && kind!=='other'
      ? this.uploadPlanner.plan(attribute,mirror.live,mirror.sent,start,end,mirror.valid,metrics.enabled && this.mapId==='bedroom')
      : (attribute.addUpdateRange(start,span), {words:span,ranges:1});
    metrics.originalWords+=span; metrics.plannedWords+=plan.words; metrics.plannedRanges+=plan.ranges;
    if(plan.ranges>1)metrics.splitAttributes++;
    if(kind==='matrix')metrics.mainMatrixWords+=plan.words;
    else if(kind==='color')metrics.mainColorWords+=plan.words;
    else metrics.otherWords+=plan.words;
    attribute.needsUpdate=true;
  }

  private endDecals() {
    for (const d of this.decalMeshes.values()) {
      d.mesh.count = d.used;
      this.uploadUsedInstances(d.mesh.instanceMatrix, d.used);
      this.uploadUsedInstances(d.alpha, d.used);
      this.uploadUsedInstances(d.tint, d.used);
    }
  }

  private addDecal(kind: DecalKind, x: number, y: number, size: number, life: number, tint = '#ffffff', alpha = .9) {
    if (this.decals.length > 60) this.decals.shift();
    this.decals.push({ kind, x, y, size, rot: (x * 12.9898 + y * 78.233) % TAU, t: 0, life, tint, alpha });
  }

  /** 从 e.special 的前后变化推断“招式刚刚落地”，在渲染端留下贴花和冲击，不改游戏状态。 */
  private readonly bossChoreo = new BossChoreography();
  private readonly frostCellReaction = new FrostCellReaction();
  private readonly parrotStartle = new ParrotStartle();
  private readonly bossMementoBirth = new WeakMap<object,number>();
  private readonly heroMotion = new HeroActorMotion();
  private readonly buddyWalk = new WeakMap<object,number>();

  private trackBossCast(e: Enemy) {
    const prev = this.castMemory.get(e);
    const cur = e.special;
    if (prev && prev.special !== cur) {
      const theme = BOSS_THEME[e.type] ?? DEFAULT_THEME;
      const range = e.def.encounter?.phases[e.skillPhase]?.range ?? 290;
      const vr = e.r * ACTOR_VISUAL_SCALE_BOSS;
      if (prev.special === 'honkWind' && (prev.skill === 'slam' || prev.skill === 'quake')) {
        this.addDecal('crack', e.x, e.y, Math.min(320, range * 1.15), 2.4, theme.tint, .7);
        this.impacts.push({ x: e.x, y: e.y, r: Math.min(260, range * .8), t: 0, color: theme.warn });
        this.shake = Math.max(this.shake, 1);
      } else if (prev.special === 'honkWind' && cur !== 'heatWave') {
        this.shake = Math.max(this.shake, .55);
        this.impacts.push({ x: e.x, y: e.y, r: Math.min(320, range), t: 0, color: theme.warn });
      } else if (prev.special === 'charge') {
        this.addDecal('crater', e.x, e.y, vr * 4.2, 2.2, theme.tint);
        this.impacts.push({ x: e.x, y: e.y, r: vr * 2.4, t: 0, color: theme.warn });
        this.shake = Math.max(this.shake, .8);
      } else if (prev.special === 'summonWind') {
        this.addDecal('nest', e.x, e.y, vr * 4.4, 2.8, theme.tint);
      }
    }
    // H1 三段震地：同一次 honkWind 内 echo 递增，每一段落地各留一圈冲击和裂纹。
    if (prev && cur === 'honkWind' && e.castSkill === 'quake' && (e.echo ?? 0) > prev.echo) {
      const theme = BOSS_THEME[e.type] ?? DEFAULT_THEME;
      const range = (e.def.encounter?.phases[e.skillPhase]?.range ?? 290) * (QUAKE_STEPS[prev.echo] ?? 1);
      this.addDecal('crack', e.x, e.y, Math.min(320, range * 1.15), 2, theme.tint, .55);
      this.impacts.push({ x: e.x, y: e.y, r: range, t: 0, color: theme.warn });
      this.shake = Math.max(this.shake, .5 + prev.echo * .2);
    }
    this.castMemory.set(e, { special: cur, skill: e.castSkill, echo: e.echo ?? 0 });
  }

  /** M3：各招式蓄力期的地面语言。只画画面，读的是已有的 special/specialT/castSkill。 */
  private bossWarningSeam(type: Enemy["type"], x: number, y: number, radius: number, progress: number, alpha: number, varied = 0) {
    stampWarningSeam((shape, sx, sy, z, w, h, d, color, yaw, opacity) =>
      this.stamp(shape, sx, sy, z, w, h, d, color, yaw, opacity),
    type, x, y, radius, progress, alpha, varied);
  }

  private bossTelegraph(e: Enemy, signature: boolean) {
    const enc = e.def.encounter;
    const phase = enc?.phases[e.skillPhase];
    const theme = BOSS_THEME[e.type] ?? DEFAULT_THEME;
    const windup = e.special === 'chargeWind' ? phase?.windup ?? .75 : phase?.windup ?? .6;
    const progress = Math.max(0, Math.min(1, windup > 0 ? 1 - e.specialT / windup : 1));
    const vr = e.r * ACTOR_VISUAL_SCALE_BOSS;
    if(e.type==='blackSail' && e.tideTarget && e.special==='honkWind'){
      const alpha=.56+.42*progress;
      if(e.castSkill==='dropAnchor'){
        const {x,y}=e.tideTarget;
        this.stamp('disc',x,y,2,178,2,178,'#69494b',0,.12);
        this.bossWarningSeam(e.type,x,y,89,progress,.85);
        this.stampGlow('ring',x,y,3,178,5,178,'#ff753d',0,alpha);
        this.stamp('ring',x,y-39,4,28,4,28,'#ffe497');
        this.stamp('block',x,y+7,4,8,3,70,'#ffe497');
        this.stamp('block',x,y-12,4,52,3,7,'#ffe497');
        for(const side of [-1,1])this.stamp('block',x+side*19,y+29,4,51,3,9,'#ffe497',-side*.67);
      }
      // Surf and the high tide band share the two renderers' projected layer.
      return;
    }
    if (e.special === 'chargeWind') return; // Project once in drawSignatureFx.
    if (signature) return;
    const range = phase?.range ?? 290;
    if (e.special === 'honkWind' && e.castSkill === 'quake') {
      // H1 三段震地：三道同心台阶环，当前这一段高亮收紧，已落的段变暗，脚下三颗计数灯。
      const step = e.echo ?? 0, t = step ? Math.max(0, Math.min(1, 1 - e.specialT / .45)) : progress;
      for (let k = 0; k < QUAKE_STEPS.length; k++) {
        const rr = range * QUAKE_STEPS[k] * 2;
        const alpha = k < step ? .18 : k === step ? .6 + .3 * t : .32;
        this.stamp('ring', e.x, e.y, 1.5 + k * .1, rr, k === step ? 7 : 4, rr, k === step ? theme.warn : theme.dark, 0, alpha);
      }
      const cur = range * (QUAKE_STEPS[step] ?? 1);
      this.bossWarningSeam(e.type,e.x,e.y,cur,t,.92,step);
      this.decal('crack', e.x, e.y, Math.min(320, cur * 1.15) * (.35 + .65 * t), e.x * .37 + step, .35 + .45 * t, theme.warn);
      this.stampGlow('ring', e.x, e.y, 2, cur * 2 * (1.3 - .3 * t), 5, cur * 2 * (1.3 - .3 * t), theme.accent, 0, .15 + .3 * t);
      for (let k = 0; k < QUAKE_STEPS.length; k++) {
        const a = -Math.PI / 2 + (k - 1) * .5;
        this.stampGlow('round', e.x + Math.cos(a) * vr * 1.9, e.y + Math.sin(a) * vr * 1.9, 3, 16, 8, 16, k <= step ? theme.accent : theme.dark, 0, k <= step ? .9 : .3);
      }
    } else if (e.special === 'honkWind' && e.castSkill === 'slam') {
      // 震地：裂纹从脚下向外蔓延，外圈收紧到落点范围。
      this.stamp('ring', e.x, e.y, 1.5, range * 2, 4, range * 2, theme.warn, 0, .55 + .3 * progress);
      this.bossWarningSeam(e.type,e.x,e.y,range,progress,.93);
      this.decal('crack', e.x, e.y, Math.min(320, range * 1.15) * (.35 + .65 * progress), e.x * .37, .35 + .45 * progress, theme.warn);
      this.stampGlow('ring', e.x, e.y, 2, range * 2 * (1.25 - .25 * progress), 4, range * 2 * (1.25 - .25 * progress), theme.accent, 0, .12 + .25 * progress);
    } else if (e.special === 'honkWind') {
      // 炉齿边缘标出热浪最大距离。
      this.stamp('ring',e.x,e.y,2,range*2,6,range*2,theme.warn,0,.9);
      this.bossWarningSeam(e.type,e.x,e.y,range,progress,.98);
      this.stampGlow('ring',e.x,e.y,2,range*2*progress,6,range*2*progress,theme.accent,0,.7);
    } else if (e.special === 'summonWind') {
      const count=e.type==='broodQueen'?0:(e.def.encounter?.summon?.counts[e.skillPhase]??4);
      for(let i=0;i<count;i++){
        const a=i*TAU/count;
        this.stamp('bud',e.x+119*Math.cos(a),e.y+119*Math.sin(a),10+progress*11,33,42,42,'#e1ff9e',a,.92);
      }
      this.decal('nest', e.x, e.y, vr * 4.4 * (.4 + .6 * progress), e.x * .21, .5 + .45 * progress, theme.tint);
    }
  }

  /** H1：六个专属新招在蓄力期叠加的“一眼可辨”标识。只读 castSkill/lines/marks/specialT。 */
  private newMoveTelegraph(e: Enemy, progress: number) {
    const skill = e.castSkill, theme = BOSS_THEME[e.type] ?? DEFAULT_THEME, t = this.animT;
    if (skill === 'slagRain') {
      // 熔渣雨：三条平行带上空悬着熔渣滴，随蓄力下坠变亮。
      for (const line of e.lines) for (let k = 0; k < 6; k++) {
        const c = (k + .5) / 6, drop = (t * 1.4 + k * .37) % 1;
        const x = line.x0 + (line.x1 - line.x0) * c, y = line.y0 + (line.y1 - line.y0) * c;
        const z = 30 + (1 - drop) * (160 - 120 * progress);
        this.stamp('round', x, y, z, 16, 22, 16, '#ff9a3a', 0, .85);
        this.stampGlow('round', x, y, z, 26, 30, 26, '#ffd27a', 0, .35 + .3 * progress);
        this.stampGlow('round', x, y, 2, 30 * (.6 + .4 * drop), 2, 30 * (.6 + .4 * drop), '#ff6a1a', 0, .2 + .3 * drop);
      }
    } else if (skill === 'sporeSplit') {
      // 孢子囊分裂：三颗孢子囊沿扇形航线外飞，飞到一半裂成两颗。
      for (const line of e.lines) {
        const c = .06 + progress * .22;
        const x = line.x0 + (line.x1 - line.x0) * c, y = line.y0 + (line.y1 - line.y0) * c;
        const ang = Math.atan2(line.y1 - line.y0, line.x1 - line.x0), split = Math.max(0, progress - .45) * 60;
        for (const side of split > 0 ? [-1, 1] : [0]) {
          const px = x + Math.cos(ang + Math.PI / 2) * side * split, py = y + Math.sin(ang + Math.PI / 2) * side * split;
          this.stamp('round', px, py, 60 + Math.sin(t * 6) * 6, 34, 30, 34, '#7f9a4a', ang, .95);
          this.stamp('round', px, py, 66, 20, 14, 20, '#c8f07a', ang, .9);
          this.stampGlow('round', px, py, 2, 46, 2, 46, '#9bd65a', 0, .3);
        }
      }
    } else if (skill === 'gunRun') {
      // 扫射突击：交叉点打一个 X 准星，BOSS 身前一条冲锋虚线指向它。
      if (e.lines.length >= 2) {
        const [a, b] = e.lines, cx = (a.x0 + a.x1 + b.x0 + b.x1) / 4, cy = (a.y0 + a.y1 + b.y0 + b.y1) / 4;
        for (const r of [0, Math.PI / 2]) this.stamp('block', cx, cy, 1.6, 90, 1, 10, theme.accent, Math.PI / 4 + r, .85);
        this.stamp('ring', cx, cy, 1.5, 120 - 30 * progress, 5, 120 - 30 * progress, theme.accent, 0, .7);
        const len = Math.hypot(cx - e.x, cy - e.y), ang = Math.atan2(cy - e.y, cx - e.x);
        for (let d = 60; d < len - 40; d += 70) {
          const x = e.x + Math.cos(ang) * d, y = e.y + Math.sin(ang) * d;
          this.stamp('block', x, y, 1.4, 38, 1, 12, theme.warn, ang, .35 + .5 * progress);
        }
      }
    } else if (skill === 'iceBox') {
      // 冰墙围合：三面墙的位置先长出冰棱，蓄力越满越高。
      for (const line of e.lines) {
        const len = Math.hypot(line.x1 - line.x0, line.y1 - line.y0), n = Math.max(4, Math.round(len / 45));
        for (let k = 0; k < n; k++) {
          const c = (k + .5) / n, h = (18 + (k % 3) * 10) * (.3 + .9 * progress);
          this.stamp('crown', line.x0 + (line.x1 - line.x0) * c, line.y0 + (line.y1 - line.y0) * c, h * .5, 22, h, 22, k % 2 ? '#bfe8f5' : '#e8f8ff', k * .9, .8);
        }
        this.stampGlow('block', (line.x0 + line.x1) / 2, (line.y0 + line.y1) / 2, 2, len, 2, line.w * 1.6, '#7fd8ef', Math.atan2(line.y1 - line.y0, line.x1 - line.x0), .2 + .2 * progress);
      }
    } else if (skill === 'anchorRing' && e.marks.length > 2) {
      // 锚雷环阵：所有锚雷之间拉一圈黄铜锚链，链环沿圈转动。
      let cx = 0, cy = 0;
      for (const m of e.marks) { cx += m.x; cy += m.y; }
      cx /= e.marks.length; cy /= e.marks.length;
      const rr = Math.hypot(e.marks[0].x - cx, e.marks[0].y - cy);
      this.stamp('ring', cx, cy, 1.4, rr * 2, 5, rr * 2, '#d7a64a', 0, .45 + .35 * progress);
      for (let k = 0; k < 24; k++) {
        const a = k * TAU / 24 + t * .8;
        this.stamp('ring', cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 6, 16, 4, 10, '#b8893a', a, .9);
      }
      this.stampGlow('ring', cx, cy, 2, rr * 2 * (1.25 - .25 * progress), 4, rr * 2 * (1.25 - .25 * progress), '#3d8fc4', 0, .15 + .25 * progress);
    }
  }

  /** 地雷触发范围：一圈危险环 + 中心小光点（原来是整片加色光斑，会把地面洗白）。 */
  private mineZone(x: number, y: number, r: number, armed: boolean, pulse: number, color: string) {
    this.stamp('ring', x, y, 1.3, r * 2, 3, r * 2, color, 0, armed ? .45 + pulse * .3 : .2);
    this.stampGlow('ring', x, y, 1.6, r * 2 * (.96 + pulse * .06), 4, r * 2 * (.96 + pulse * .06), color, 0, armed ? .2 + pulse * .2 : .08);
    this.stampGlow('round', x, y, 14, 10 + pulse * 4, 6, 10 + pulse * 4, color, 0, armed ? .5 + pulse * .3 : .2);
  }

  private mineStyle() {
    return this.mapId === 'harbor' ? 'anchor' : this.mapId === 'hatchery' ? 'egg' : 'frost';
  }

  /** 腐叶孵化场的敌方燃烧区画成孢子毒雾（判定与伤害不变，仍是 fires）。 */
  private sporeGround(f: FireZone) {
    const fade = Math.min(1, Math.max(.18, (f.t + .12) / .25), Math.max(0, (f.dur - f.t) / .8));
    if (fade <= 0) return;
    const seed = f.x * .041 + f.y * .063;
    this.decal('crater', f.x, f.y, f.r * 2.3, seed, .55 * fade, '#9fb070');
    this.stamp('groundPatch', f.x, f.y, .9, f.r * 2, 1, f.r * 2, '#2f3a1c', seed, fade * .42);
    this.stamp('ring', f.x, f.y, 1.5, f.r * 2, 2.5, f.r * 2, '#9bd65a', 0, fade * .4);
    const count = 9;
    for (let i = 0; i < count; i++) {
      const angle = seed + i * 2.39996;
      const radius = Math.sqrt((i + .5) / count) * f.r * .75;
      const phase = this.animT * (.5 + i % 3 * .12) + i * 1.73 + seed;
      const rise = phase - Math.floor(phase);
      const x = f.x + Math.cos(angle) * radius + Math.sin(phase * 2) * 4, y = f.y + Math.sin(angle) * radius;
      const size = (18 + i % 4 * 6) * (.7 + rise * .6) * (.7 + fade * .3);
      this.stamp('round', x, y, 8 + rise * 34, size, size * .75, size, i % 2 ? '#7f9a4a' : '#a9c46a', seed + i, fade * (1 - rise) * .7);
      if (i % 3 === 0) this.stampGlow('round', x, y, 6 + rise * 20, size * .45, size * .35, size * .45, '#c8f07a', 0, fade * (1 - rise) * .5);
    }
  }

  /** M2：从 e.phase 的变化推断“刚进入二阶段”，返回变身演出剩余比例（1→0）。只读游戏状态。 */
  private trackPhase(e: Enemy) {
    const mem = this.phaseMemory.get(e);
    if (!mem) { this.phaseMemory.set(e, { phase: e.phase, t: 0 }); return 0; }
    if (e.phase > mem.phase) {
      mem.phase = e.phase; mem.t = .6;
      this.shake = Math.max(this.shake, 1);
      const theme = BOSS_THEME[e.type] ?? DEFAULT_THEME;
      const outfit = BOSS_OUTFITS[e.type];
      const vr = e.r * ACTOR_VISUAL_SCALE_BOSS;
      this.impacts.push({ x: e.x, y: e.y, r: vr * 4, t: 0, color: theme.warn });
      // 护甲碎片向四周崩飞，落地后停留约 1 秒再淡出。
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + Math.random() * .4, sp = 110 + Math.random() * 120;
        this.shards.push({ x: e.x, y: e.y, z: vr * (1 + Math.random()), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          vz: 180 + Math.random() * 160, t: 0, color: k % 3 ? outfit?.trim ?? theme.dark : outfit?.coat ?? theme.dark,
          size: 6 + Math.random() * 6, spin: Math.random() * 6 });
      }
    } else if (e.phase < mem.phase) mem.phase = e.phase;
    mem.t = Math.max(0, mem.t - this.frameDt);
    return mem.t / .6;
  }

  /** M2：每个 BOSS 的专属轮廓件。p2 为二阶段：部分护甲在 bird() 里被拿掉，这里的件也会相应变化。 */
  private bossSignature(
    part: (shape: Shape, dx: number, dy: number, z: number, w: number, h: number, d: number, col: string, extraAngle?: number) => void,
    glow: (dx: number, dy: number, z: number, w: number, h: number, d: number, col: string, alpha?: number) => void,
    type: Enemy['type'], p2: boolean, ironShieldScale = 1,
  ) {
    const shine = (dx: number, dy: number, z: number, w: number, d: number) => glow(dx, dy, z, w, .05, d, '#ffffff', .3);
    const beat = .5 + .5 * Math.sin(this.animT * 5);
    if (type === 'harborBoss') {
      // 铁钩船长：左臂换成一只大铁钩（护腕 + 钩杆 + 回弯 + 钩尖），金属高光。
      part('smooth', .1, -1.04, 1.06, .5, .46, .46, '#2f3e48');
      part('drum', .34, -1.06, 1.06, .3, .22, .3, '#b99148');
      part('block', .7, -1.06, 1.06, .74, .16, .16, '#9aa6ae');
      part('block', 1.06, -.9, 1.06, .16, .16, .46, '#9aa6ae');
      part('block', .9, -.7, 1.06, .42, .16, .16, '#9aa6ae');
      part('crown', .66, -.72, 1.08, .2, .22, .2, '#d4dde2');
      shine(.72, -1.06, 1.16, .56, .08);
    } else if (type === 'foundryBoss') {
      // 炉心监工：背上熔炉开一道炉门，里面的火光随呼吸明灭；二阶段炉门大开、火更旺。
      part('block', -1.42, 0, 1.36, .1, .62, .86, '#2a1e1a');
      glow(-1.47, 0, 1.34, .06, p2 ? .56 : .4, p2 ? .78 : .6, '#ff7a2a', .5 + .35 * beat + (p2 ? .15 : 0));
      glow(-1.5, 0, 1.3, .04, .2, .36, '#ffe08a', .6);
    } else if (type === 'broodQueen') {
      // 孵巢鸭后：身后拖一串渐小的蛋囊，囊壁有筋络，里面透出绿光。
      const sway = Math.sin(this.animT * 2.2) * .08;
      const sacs: [number, number, number, number][] = [[-1.4, 0, .74, .95], [-2.02, .1 + sway, .6, .74], [-2.5, .18 + sway * 2, .48, .54]];
      for (const [dx, dy, z, size] of sacs) {
        part('smooth', dx, dy, z, size, size * .8, size * .9, '#e6d8a8');
        part('block', dx, dy, z + size * .38, size * .8, .05, .06, '#a98d5a', .5);
        glow(dx, dy, z + size * .1, size * .5, size * .4, size * .5, '#c8f07a', (p2 ? .45 : .28) + .15 * beat);
      }
    } else if (type === 'frostMarshal') {
      // 霜羽元帅：披风下摆长出一排冰晶，尖端发光；二阶段冰晶更长。
      for (let k = -2; k <= 2; k++) {
        const len = (.78 - Math.abs(k) * .12) * (p2 ? 1.3 : 1);
        part('crown', -1.2 - Math.abs(k) * .04, k * .3, 1.0 + len * .3, .32, len, .28, '#bfe8f5', k * .2);
        glow(-1.22, k * .3, 1.0 + len * .75, .14, .14, .14, '#e8fbff', .55);
      }
    } else if (type === 'ironGuard') {
      // 铁壁统领：左手一面塔盾，红色徽记 + 金属高光；二阶段盾牌上半截崩掉，露出红色裂口。
      const h = p2 ? 1.35 : 2.2, z = (v:number)=>ironShieldZ(v,ironShieldScale);
      part('block', 1.14, -.62, z(.1 + h / 2), .22, h*ironShieldScale, 1.42, '#4d535b');
      part('block', 1.26, -.62, z(.1 + h / 2), .06, (h - .3)*ironShieldScale, 1.18, '#6c737b');
      if (!p2) {
        part('block', 1.3, -.62, z(1.45), .05, .46*ironShieldScale, .46, '#a83a30', Math.PI / 4);
        shine(1.28, -.42, z(1.95), .1, .8);
      } else {
        glow(1.27, -.62, z(.1 + h), .06, .1, 1.2, '#ff4a3a', .7);
      }
    }
  }

  /**
   * M1：三名主角的造型。Q 版头身比约 1:1；眼睛在头顶前侧，45° 俯视也能看到；
   * 有脖子、上翘尾羽，持枪时两翼前伸抱枪。三人剪影各不相同：
   * 小黄圆润带背包，铁头宽肩带肩甲和护目镜，快羽修长带围巾飘带。
   * 布料用平涂色；金属件加亮色条和一点白色高光，读作“亮面”。
   */
  private heroDuck(
    part: (shape: Shape, dx: number, dy: number, z: number, w: number, h: number, d: number, col: string, extraAngle?: number, liftAngle?: number) => void,
    glow: (dx: number, dy: number, z: number, w: number, h: number, d: number, col: string, alpha?: number) => void,
    hero: CharacterId, body: string, gear: string, holding: boolean, walk: number, moving: number,
    aimPart = part, aimGlow = glow, gripPart = aimPart, pose?: HeroPose,
  ) {
    const aviator=hero==='pilot';
    body=aviator?'#ffe0a1':hero==='duck'?body:this.tintToward(body,'#fff0cc',hero==='gull' ? .06 : .14);
    const tank = hero === 'tank', scout = hero === 'scout', gull = hero === 'gull';
    const equipment = OPERATOR_EQUIPMENT_COLORS[hero];
    const bw = tank ? 1.58 : scout ? 1.1 : 1.4;   // 身宽：铁头最宽，快羽最窄
    const bl = scout ? 1.66 : 1.48;               // 身长：快羽最修长
    const bh = scout ? 1.06 : 1.16;
    const shade = gull ? GULL_FEATHERS[1] : this.tintToward(body, '#2c2418', .3);
    const belly = gull ? GULL_FEATHERS[2] : this.tintToward(body, '#ffffff', .38);
    // 身体与浅色肚皮
    if (tank) drawIronheadCoat(part,body,gear);
    else {
      part('heroFur', -.1, 0, .74, bl, bh, bw, body);
      part('heroFur', .26, 0, .66, .86, .78, bw * .7, belly);
    }
    const rabbit = hero === 'rabbit', mammal = rabbit || hero === 'hamster';
    const tailWag = pose?.tailWag ?? 0;
    const tailLift = pose?.tailLift ?? 0;
    if (mammal) {
      const puff = rabbit ? .62 : .39;
      part('heroFur', -.93, tailWag * .18, .82 + tailLift, puff, puff, puff, belly, tailWag);
    } else {
      part('heroFur', -.84, tailWag * .16, 1 + tailLift, .56, .42, .64, body, tailWag);
      for (const side of [-1, 1]) part('heroFur', -1, side * .15 + tailWag * .24, 1.13 + tailLift, .42, .35, .29, belly, side * .45 + tailWag);
    }
    part('heroFur', .14, 0, 1.3, .74, .52, .74, body);
    const hz = aviator?1.95:1.91;
    const face = gull ? GULL_FEATHERS[2] : body;
    aimPart('cheekFur', .22, 0, hz, aviator?1.67:1.54, aviator?1.48:1.4, tank ? 1.72 : aviator?1.76:1.63, face);
    drawCrownLocks(aimPart,hero,hz,this.animT,moving);
    if (mammal) {
      for(const side of [-1,1]) {
        // 一长一折的兔耳，或露出帽沿的圆耳
        const folded = rabbit && side < 0;
        const z = rabbit ? (folded ? 2.86 : 3.04) : 2.66;
        const y = side * (rabbit ? .48 : .64);
        const h = rabbit ? (folded ? .93 : 1.33) : .64;
        const x = folded ? .21 : .04;
        aimPart('heroFur', x, y, z, .44, h, rabbit ? .42 : .61, body);
        aimPart('smooth', x+.17, y, z+.04, .16, h*.73, rabbit ? .24 : .37, '#ed9b98');
        if (folded) aimPart('heroFur', .4, y, z+.31, .63, .38, .44, body);
        aimPart('heroFur', .92, side*.17, 1.65, .42, .34, .39, belly);
      }
      aimPart('smooth', 1.12, 0, 1.79, .18, .16, .21, rabbit ? '#b96768' : '#633937');
    } else if (gull) {
      aimPart('smooth',1.02,0,hz-.23,.84,.26,.40,GULL_BEAK);
      aimPart('smooth',1.33,0,hz-.29,.22,.29,.24,GULL_BEAK,0,-.27);
      aimPart('smooth',1.06,0,hz-.37,.64,.13,.29,'#d98925');
    } else if (hero === 'chick') {
      aimPart('smooth',1.02,0,hz-.24,.42,.25,.31,'#e6a052');
    } else if(aviator) {
      part('smooth',-.64,.56,1.01,.71,.71,.45,'#8d5031');
      part('smooth',-.64,.71,1.14,.72,.39,.26,'#c38144');
      part('smooth',-.64,.85,1.09,.38,.23,.05,'#fff0ce');
      part('round',-.64,.89,1.1,.1,.1,.04,'#d34032');
      // Padded mandibles sandwich a recessed smile.
      aimPart('smooth',1.11,0,hz-.255,.61,.14,.56,'#bc5a25');
      aimPart('smooth',1.17,0,hz-.177,.59,.062,.64,'#833b26');
      aimPart('smooth',1.14,0,hz-.11,.68,.215,.74,'#f69632');
      for(const side of [-1,1]){
        aimPart('smooth',1.23,side*.128,hz-.013,.072,.024,.043,'#aa551f',side*.23);
        aimPart('smooth',1.05,side*.26,hz-.106,.32,.157,.24,'#ffa640',side*.34);
      }
    } else {
    aimPart('smooth', .98, 0, hz - .22, .76, .24, .66, '#f49b37');
    aimPart('smooth', .9, 0, hz - .36, .6, .16, .52, '#d07022');
    }
    // 鼓起的颊囊和腮红跟随头部转向
    for (const side of [-1, 1]) {
      const full = hero === 'hamster';
      aimPart('heroFur', .63, side*.48, 1.69, full ? .83 : .66, full ? .69 : .53, full ? .78 : .63, mammal ? belly : face);
      if(aviator){
        aimPart('smooth',.87,side*.65,hz-.13,.17,.12,.265,'#f9a080',side*.65);
        aimPart('smooth',.904,side*.381,hz+.077,.284,.327,.312,'#ad7043');
        aimPart('smooth',.958,side*.386,hz+.089,.274,.302,.291,'#27161b');
        aimPart('smooth',1.03,side*.40,hz+.09,.175,.193,.21,'#120f15');
        aimGlow(1.075,side*.39-.047,hz+.178,.081,.081,.081,'#fffaf0',1);
        aimPart('round',1.095,side*.39+.047,hz+.078,.041,.041,.041,'#c49765');
        continue;
      }
      aimPart('smooth', full ? .96 : .89, side*.63, 1.76, .13, .105, .25, '#f28e81', side*.55);
      // Recessed button with a cocoa welt, a dark core and a second catchlight.
      aimPart('smooth', .825,side*.35,hz,.35,.396,.365,'#81503b');
      aimPart('smooth', .889,side*.35,hz+.026,.327,.36,.33,'#231821');
      aimPart('round',1.03,side*.35+.049,hz+.035,.044,.044,.044,'#cd9c65');
      aimGlow(1, side*.35-.045, hz+.107, .105, .105, .105, '#fffaf0', 1);
    }
    // 翅膀：持枪时前伸抱枪（右翼托枪身、左翼横过胸前扶枪），空手时贴在身侧
    if (holding) {
      const rw=pose?.right, lw=pose?.left, back=pose?.handBack??0, dip=pose?.handDip??0;
      gripPart('heroFur', .44+(rw?.forward??0)*.43-back*.58, .64-(rw?.inwards??0)*.45,
        .98+(rw?.lift??0)*.53-dip*.54,.94,.36,.42,shade,.55+(rw?.yaw??0),(rw?.pitch??0)*.6);
      if (pose?.gesture === 'extract' && lw) {
        // Extraction countdown: free left wing waves high & wide to signal evac while right wing holds gear.
        part('heroFur', -.12+lw.forward, -(bw*.50-lw.inwards), .90+lw.lift,
          .98,.62,.34,shade,-.1+lw.yaw,lw.pitch);
      } else {
        gripPart('heroFur', .52+(lw?.forward??0)*.51-back*.58, -.24+(lw?.inwards??0)*.44,
          1.02+(lw?.lift??0)*.54-dip*.52,.88,.32,.38,shade,-.8+(lw?.yaw??0),(lw?.pitch??0)*.6);
      }
      gripPart('heroFur', .86-back, .48, .98-dip, .26,.24,.26,shade);
    } else {
      for(const side of [-1,1]) {
        const w=side<0?pose?.left:pose?.right;
        part('heroFur',-.18+(w?.forward??0),side*(bw*.47-(w?.inwards??0)),.86+(w?.lift??0),
          .98,.62,.34,shade,side*.1+(w?.yaw??0),w?.pitch??0);
      }
    }
    if(pose?.gesture==='heal' && pose.handDip>.09) {
      gripPart('smooth',.60,.15,.91,.38,.23,.31,'#f1e0c6',-.25,.09);
      gripPart('smooth',.72,.15,1.012,.16,.037,.23,'#c98b7c',-.25,.09);
    }
    if (gull) for (const side of [-1,1]) {
      const holdingWing = holding;
      part('smooth',holdingWing?.01:-.42,side*(bw*.51),holdingWing?.96:.9,.58,.21,.12,GULL_FEATHERS[3],side*.16);
    }
    // Head ornaments rotate with the face, including when strafing.
    if(hero==='duck'){
      aimPart('heroFur',-.06,0,hz+.38,1.46,.79,1.6,'#2f4a5c');
      aimPart('heroFur',-.02,0,hz+.86,.5,.48,.5,'#e0b356');
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        aimPart('smooth',.39-.106*Math.cos(a),.126*Math.sin(a),hz+.76+.056*Math.cos(a),.32,.117,.145,'#ffce52',-a,.38);
      }
    } else if (aviator) {
      const leather='#674534', brass='#d69747', olive='#797144';
      // Three-piece flight cap with shearling edge and raised amber goggles.
      aimPart('smooth',.052,0,hz+.422,1.65,.913,1.82,olive);
      aimPart('smooth',.034,0,hz+.377,1.714,.65,1.89,leather);
      aimPart('smooth',.07,0,hz+.506,1.632,.807,1.81,olive);
      aimPart('smooth',.068,0,hz+.535,1.64,.797,.34,'#928456');
      aimPart('smooth',.69,0,hz+.555,.198,.152,.74,leather);
      for(const side of [-1,1]){
        aimPart('smooth',-.012,side*.799,hz+.032,.66,.84,.235,leather);
        aimPart('smooth',.013,side*.857,hz+.07,.552,.665,.187,olive);
        aimPart('smooth',-.05,side*.949,hz+.02,.287,.32,.068,brass);
        aimPart('smooth',.386,side*.675,hz+.496,.622,.209,.152,leather,-side*.61);
        aimPart('smooth',.533,side*.36,hz+.614,.662,.416,.695,leather,0,-.59);
        aimPart('smooth',.577,side*.36,hz+.687,.607,.305,.625,brass,0,-.59);
        aimPart('smooth',.61,side*.36,hz+.728,.527,.246,.532,'#603528',0,-.59);
        aimPart('smooth',.641,side*.36,hz+.76,.469,.195,.47,'#ae6228',0,-.59);
        aimPart('smooth',.655,side*.36-.071,hz+.881,.17,.028,.207,'#ffe7ab',.32,-.54);
        for(let i=0;i<4;i++)aimPart('smooth',-.4+i*.194,side*.222,hz+.91-.38*(-.45+i*.194)**2,.089,.025,.031,'#ecce98');
      }
      const sway=Math.sin(this.animT*4+walk*.6)*(.04+moving*.19);
      part('smooth',.046,0,1.25,1.79,.485,1.91,'#ac2432');
      part('smooth',.09,0,1.34,1.82,.38,1.93,'#e44032');
      part('smooth',.184,.789,1.235,.5,.39,.483,'#ce232e');
      for(const i of [0,1]){
        part('plushPanel',-.486,.948+i*.126,1.188+i*.17,1.36-i*.28,.165,.36,i?'#dc2b28':'#b3222c',-.245+sway,.16-i*.22);
      }
    } else if (scout) {
      for (const side of [-1,1]) {
        aimPart('smooth', -.09, side*.53, hz+.55, .78,.24,.31,'#ffffec',-side*.65,-.24);
        aimPart('smooth', -.19, side*.42, hz+.64, .72,.22,.24,'#d6f9ed',-side*.39,-.28);
      }
    } else if (rabbit) {
      for (const side of [-1,1])
        aimPart('smooth', .5, -.42+side*.23, hz+.79, .43,.34,.46,'#b51c40',side*.4);
      aimPart('smooth', .56,-.42,hz+.84,.26,.28,.23,'#f54c66');
    } else if (hero === 'hamster') {
      aimPart('smooth', .58,-.28,hz+.74,.42,.29,.32,'#ffbb52');
      aimPart('smooth', .42,-.28,hz+.82,.24,.28,.39,'#673b28');
      aimPart('smooth', .29,-.45,hz+.82,.43,.14,.22,'#98bf42',.7);
    } else if (hero === 'chick') {
      for (const side of [-1,1])
        aimPart('smooth', .18+side*.19,-.37,hz+1.02,.53,.19,.29,'#86c93d',0,side*.58);
      aimPart('drum', .18,-.37,hz+.87,.09,.38,.09,'#689337');
    } else if (gull) {
      aimPart('drum', .15,0,hz+.47,1.58,.105,1.68,'#fff9e3');
      aimPart('smooth', .68,0,1.25,.32,.31,.37,'#eb4933');
    }
    if(!aviator && hero!=='duck'){
      // Contrast piping on the pack and a distinct stitched badge for each operator.
      const trim=tank?'#f6bc67':scout?'#ffdb84':rabbit?'#fb86a6':gull?'#75bbc5':mammal?'#ed8842':'#95ca63';
      const dy=tank ? .64 : scout ? .46 : .5;
      for(const sign of [-1,1]){
        part('smooth',tank?-.78:-.61,dy*sign,1.2,.29,.28,.084,'#624132');
        part('smooth',tank?-.78:-.61,(dy+.031)*sign,1.2,.233,.23,.08,trim);
      }
      if(scout)aimPart('smooth',.075,0,hz+.685,.52,.18,.48,'#ffecd3');
      if(rabbit)aimPart('round',.61,-.42,hz+.92,.145,.128,.166,'#ffd990');
      if(hero==='hamster')for(const sign of [-1,1])aimPart('smooth',.8,sign*.52,hz+.28,.29,.083,.12,'#805135',.4*sign);
      if(hero==='chick')aimPart('smooth',.28,0,hz-.28,1.34,.22,1.52,'#faad38');
    }
    if (tank) {
      drawIronheadHelmet(aimPart,hz);
    } else if (scout) {
      // 快羽：红围巾 + 两条随风飘动的长飘带 + 红头带（在眼睛上方，绕头顶）+ 轻背包
      const flap = Math.sin(this.animT * 9 + walk) * (.12 + .22 * moving);
      part('drum', .14, 0, 1.38, .94, .2, .92, '#d6403a');
      part('smooth', .52, .24, 1.3, .26, .24, .24, '#b52f2a');
      part('block', -.78, .18, 1.42, 1.4, .08, .26, '#d6403a', -.2 + flap);
      part('block', -.7, -.12, 1.32, 1.1, .07, .22, '#b52f2a', .14 - flap * .8);
      // 头带：按头围直径绕在额头（眼睛之上、颅顶之下），脑后在右后方打结并垂两条短带
      aimPart('drum', .2, 0, hz + .3, 1.46, .15, 1.56, '#d6403a');
      aimPart('drum', .2, 0, hz + .23, 1.5, .04, 1.6, '#b52f2a');
      aimPart('smooth', -.44, .34, hz + .3, .26, .24, .3, '#b52f2a');
      for (const side of [-1, 1]) aimPart('block', -.72, .34 + side * .12, hz + .18, .5, .07, .14, '#d6403a', side * .4 + flap * .4);
      // 轻背包：砂色包体 + 深色翻盖，俯视能看清是个包（不是一条带）
      part('smooth', -.74, 0, 1.14, .5, .8, .92, '#e8d8b4');
      part('block', -.82, 0, 1.5, .34, .12, .9, '#a8895f');
      part('block', -.98, 0, 1.2, .12, .3, .26, '#8a6f45');
      // 轻装：只留一条腰带，不再用整块胸板（整块胸板在俯视下读成肚子上的黑方块）
      part('drum', -.1, 0, .66, bl * .98, .12, bw * 1.02, gear);
    } else if (equipment) {
      const { helmet, brim, stitch, vest } = equipment;
      const width = rabbit ? 1.55 : 1.65;
      if (gull) {
        // 海军帽上的救生圈布章
        aimPart('drum', .12, 0, hz+.84, .65, .09, .65, '#fff3d9');
        aimPart('drum', .12, 0, hz+.89, .33, .04, .33, helmet);
        for (const side of [-1, 1]) {
          aimPart('block', .12+side*.24, 0, hz+.89, .16, .035, .13, '#eb6045');
          aimPart('block', .12, side*.24, hz+.89, .13, .035, .16, '#eb6045');
        }
      }
      aimPart('heroFur',.15,0,hz+.45,1.55,.79,width,helmet);
      aimPart('smooth',.19,0,hz+.33,1.53,.15,width+.04,brim);
      aimPart('smooth',.59,0,hz+.32,.81,.12,width*.71,helmet);
      for (const side of [-1,1]) {
        aimPart('smooth',-.02,side*width*.45,hz+.13,.59,.35,.15,helmet);
        for (const x of [-.38,-.2,-.02,.16,.34,.52])
          aimPart('smooth',x,side*width*.40,hz+.30,.099,.042,.05,stitch);
        part('block',-.32,side*.46,1.37,.68,.09,.12,brim);
        part('block',-.17,side*.45,1.43,.14,.07,.14,stitch);
      }
      part('smooth',-.54,0,1.04,.69,.87,1.04,vest);
      part('smooth',-.72,0,1.47,.52,.21,.92,brim);
      part('block',.58,-.39,.76,.24,.33,.24,vest);
    } else {
      // Flight pack with a leather front pocket and brass clasp.
      part('plushPanel',-1.06,0,1.21,.22,.54,.76,'#aa7748');
      part('block',-1.18,0,1.32,.06,.2,.19,'#edb550');
      part('smooth', -.8, 0, 1.14, .58, 1.0, 1.04, '#8d7448');       // 包体
      part('block', -.86, 0, 1.6, .58, .16, 1.0, '#5e5236');         // 翻盖
      part('block', -.88, 0, 1.42, .52, .1, .94, '#a98a55');         // 包口亮边
      for (const side of [-1, 1]) part('block', -.42, side * .44, 1.48, .5, .09, .14, '#5e5236'); // 肩带
      part('smooth', -.86, 0, 1.82, .4, .34, .92, '#c2a874');        // 睡袋卷
      for (const side of [-1, 1]) part('block', -.86, side * .42, 1.82, .4, .34, .06, '#5e5236');
      part('block', .48, -.52, .6, .28, .3, .22, gear);              // 腰包
    }
  }

  private bird(x:number,y:number,r:number,angle:number,body:string,gear:string,armed:boolean,walk:number,boss:boolean,chicken:boolean,_legacyFlash:boolean,_legacyRoll:boolean,bossType?:Enemy['type'],hero?:CharacterId,weaponId?:string,mods?:readonly TuneType[],motion?:BirdMotion) {
    // 显示尺寸放大：只放大模型，碰撞半径 r 在游戏逻辑里保持不变。
    r*=boss?ACTOR_VISUAL_SCALE_BOSS:ACTOR_VISUAL_SCALE;
    const m=motion;
    const aimAngle=m?.aimAngle ?? angle;
    const celebration = m?.celebration;
    const extracting = !celebration ? m?.extracting : undefined;
    const gesture = hero && celebration ? sampleHeroCelebration(hero, celebration.time, EXTRACT_CELEBRATION_TIME) : undefined;
    const extractPose = hero && extracting ? sampleHeroExtractCountdown(hero, extracting.time, extracting.progress) : undefined;
    const tf=m?.transform??0;
    if(tf>0) r*=1+.16*Math.sin(Math.PI*(1-tf));
    const p2=boss&&(m?.phase??0)>0;
    const bossPose=boss && !(m?.fall) ? m?.bossPose : undefined;
    const heroPose=hero&&!boss?(gesture?.pose ?? extractPose ?? m?.heroPose):undefined;
    const extractingAnim = !!celebration || !!extracting || heroPose?.gesture === 'extract';
    const speed=m?Math.hypot(m.vx,m.vy):0;
    const moving=Math.min(1,speed/160);
    const rollP=m&&m.rollP>=0?Math.min(1,m.rollP):-1;
    const rolling=rollP>=0;
    const hit=m?Math.min(1,Math.max(0,m.hit)):0;
    const kickN=m?Math.min(1,Math.max(0,m.kick)/8):0;
    // 转身过渡：身体朝向以约 60ms 的时间常数追随瞄准方向；枪口始终指向真实瞄准方向。
    let yaw=angle;
    if(m) {
      const prev=this.bodyYaw.get(m.key);
      // 游戏暂停（frameDt 为 0）时直接对齐，避免暂停期间身体停在旧朝向。
      if(prev!==undefined && this.frameDt>0) {
        const diff=Math.atan2(Math.sin(angle-prev),Math.cos(angle-prev));
        yaw=prev+diff*Math.min(1,this.frameDt*16);
      }
      this.bodyYaw.set(m.key,yaw);
    }
    yaw+=gesture?.yaw ?? 0;
    const ca=Math.cos(yaw),sa=Math.sin(yaw),bob=Math.sin(walk)*r*.075*(rolling?0:1);
    const height=(celebration?.height??0)+(gesture?.hop??0)*r;
    // 身体整体旋转：移动前倾、开火后仰、翻滚整圈前翻。
    const q=this.bodyQ.identity();
    let pivotZ=0;
    if(m) {
      if((m.fall??0)>0) {
        const fl=Math.hypot(m.rollDx,m.rollDy)||1;
        this.bodyAxis.set(m.rollDy/fl,0,-m.rollDx/fl);
        q.setFromAxisAngle(this.bodyAxis,(m.fall??0)*1.45);
      } else if(rolling) {
        const rl=Math.hypot(m.rollDx,m.rollDy)||1;
        this.bodyAxis.set(m.rollDy/rl,0,-m.rollDx/rl);
        q.setFromAxisAngle(this.bodyAxis,rollP*Math.PI*2);
        pivotZ=r*.95;
      } else {
        if(speed>1) {
          this.bodyAxis.set(m.vy/speed,0,-m.vx/speed);
          q.setFromAxisAngle(this.bodyAxis,.26*moving);
        }
        if(kickN>0) {
          this.bodyAxis.set(Math.sin(aimAngle),0,-Math.cos(aimAngle));
          q.premultiply(this.bodyQ2.setFromAxisAngle(this.bodyAxis,-.17*kickN));
        }
        // Genuine 3D body pitch & roll tilt for extraction countdown / celebration (no squash-stretch).
        const bp = heroPose?.bodyPitch ?? 0, br = heroPose?.bodyRoll ?? 0;
        if (Math.abs(bp) > .001) {
          this.bodyAxis.set(-sa, 0, ca);
          q.premultiply(this.bodyQ2.setFromAxisAngle(this.bodyAxis, bp));
        }
        if (Math.abs(br) > .001) {
          this.bodyAxis.set(ca, 0, sa);
          q.premultiply(this.bodyQ2.setFromAxisAngle(this.bodyAxis, br));
        }
      }
    }
    const hasHeroTilt = Math.abs(heroPose?.bodyPitch ?? 0) > .001 || Math.abs(heroPose?.bodyRoll ?? 0) > .001;
    const turned=m!==undefined&&(rolling||speed>1||kickN>0||(m.fall??0)>0||hasHeroTilt);
    // 挤压拉伸：撤离倒计时与庆祝动画禁用上下缩放，改用真实肢体与骨骼旋转。
    const seed=m?(this.actorSeed.get(m.key)??this.actorSeed.set(m.key,Math.random()*6.28).get(m.key)!):0;
    const stretch=m&&!rolling&&!extractingAnim?moving*.075*Math.sin(walk*2)+(1-moving)*.028*Math.sin(this.animT*3.1+seed)-hit*.1-(m.crouch??0)*.18:0;
    const sv=rolling?.8:extractingAnim?1:1+stretch, sh=rolling?.86:extractingAnim?1:1-stretch*.5;
    // 后坐让身体沿瞄准反方向后退；受击带短促抖动。
    const back=kickN*.16*r;
    const jx=-Math.cos(aimAngle)*back+Math.sin(this.animT*97+seed)*hit*.12*r;
    const jy=-Math.sin(aimAngle)*back+Math.cos(this.animT*83+seed)*hit*.12*r;
    const tint=(col:string)=>{
      let c=col;
      if(p2)c=this.tintToward(c,'#1c0f16',.3);          // 二阶段整体压暗
      if(tf>0)c=this.tintToward(c,'#ffffff',.7*tf);     // 变身闪白
      return hit>0?this.tintToward(c,'#ffffff',.78*hit):c;
    };
    const foundryValve=bossType==='foundryBoss'&&m?.bossActor&&!m.bossActor.dead
      ? foundryValveTravel(m.bossActor.link,this.bedroomReducedMotion?.matches??false) : 0;
    if (boss && bossType && m?.bossActor && hasArticulatedBoss(bossType)) {
      const actor = m.bossActor;
      const quiet = !!this.bedroomReducedMotion?.matches;
      const alive = !actor.dead && actor.stunT <= 0 && actor.special !== 'stun';
      const eclipseSquint = bossType === 'pharaohFalcon' && alive
        ? pharaohEclipseSquint(actor.skillPhase, actor.link, quiet) : 0;
      const ironShieldScale = bossType === 'ironGuard' && !actor.dead && actor.armor <= 0 ? 0.64 : 1;
      const nurseryCradleVal = bossType === 'broodQueen' && alive
        ? nurseryCradle(actor.link, quiet) : 0;
      const windupDur = actor.def.encounter?.phases[actor.skillPhase]?.windup ?? 0.75;
      this.stamp('round', x + 2, y + 3, .2, r * 2.1, .9, r * 1.55, '#1b1d17', 0, .5 * this.actorAlpha);
      this.bossRigs.render({
        enemy: actor,
        x: x + jx,
        y: y + jy,
        z: height,
        yaw,
        scale: r,
        walk,
        alpha: this.actorAlpha,
        time: this.animT,
        dt: this.frameDt,
        windupDuration: windupDur,
        quiet,
        armed: armed && !rolling,
        weaponId,
        deathProgress: m.fall ?? 0,
        deathDx: m.rollDx,
        deathDy: m.rollDy,
        custom: {
          eclipseSquint,
          foundryValve,
          ironShieldScale,
          nurseryCradle: nurseryCradleVal,
          parrotStartle: m.blackSailParrot ?? 0,
          frostBrace: bossPose?.frostCellBrace ?? 0,
        },
        sink: {
          stamp: (shape, sx, sy, sz, sw, sh, sd, col, ang, alp, pt, rl, pr, ro) =>
            this.stamp(shape, sx, sy, sz, sw, sh, sd, col, ang, alp, pt, rl, pr, ro),
          stampGlow: (shape, sx, sy, sz, sw, sh, sd, col, ang, alp, pt, rl, pr) =>
            this.stampGlow(shape, sx, sy, sz, sw, sh, sd, col, ang, alp, pt, rl, pr),
          stampGun: (wid, gx, gy, gz, gyaw, gscale, geval, gmuzzle) =>
            this.stampGun(wid, gx, gy, gz, gyaw, gscale, mods, geval, gmuzzle),
          tint,
        },
      });
      return;
    }
    const v=this.bodyV;
    const outfit = boss && bossType ? BOSS_OUTFITS[bossType] : undefined;
    const rig=m?.bossActor&&bossPose&&outfit?
      samplePlushBoss(m.bossActor,bossPose,yaw,walk,this.animT,outfit.width,r,jx,jy):undefined;
    const goose=rig&&m?.bossActor&&bossType==='goose'&&armed&&!rolling&&weaponId==='chicago'?
      poseGoose(rig,m.bossActor,yaw,aimAngle,walk,this.animT):undefined;
    const foundryVisor=.137*foundryValve;
    let bind:BossJoint|undefined, partRotation:THREE.Quaternion|undefined;
    const place=(dx:number,dy:number,z:number) => {
      if(rig){
        const joint=bind??(goose&&z<=1.69?rig.chest:rig.costume(dx,dy,z));
        partRotation=joint.turn;
        joint.place(v,dx,dy,z).multiplyScalar(r);
        v.y=Math.max(.2,v.y);
        return v;
      }
      if(bossPose){
        // Body-local soft rig: sole stays planted while every piece of the
        // costume above it follows the same deformation field.
        const lift=THREE.MathUtils.smoothstep(z,.20,1.44);
        const yawTop=bossPose.twist*lift;
        const c=Math.cos(yawTop),s=Math.sin(yawTop);
        const xx=dx*c-dy*s, yy=dx*s+dy*c;
        dx=xx+bossPose.tip*lift;
        dy=yy*(1+bossPose.spread*lift);
        z+=lift*(bossPose.z+bossPose.bend*z)-xx*bossPose.tip*.14*lift;
      } else if(heroPose) {
        const body=Math.max(0,z-.32);
        dx+=heroPose.lean*body;
        if (!extractingAnim) z-=heroPose.squash*body;
      }
      v.set(r*(dx*ca-dy*sa)*sh,Math.max(.2,(z+bob/r)*r)*sv-pivotZ,r*(dx*sa+dy*ca)*sh);
      if(turned)v.applyQuaternion(q);
      return v;
    };
    const part=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,col:string,extraAngle=0,liftAngle=0) => {
      const p=place(dx,dy,z);
      if(rig) this.stamp(shape,x+jx+p.x,y+jy+p.z,p.y,w*r,h*r,d*r,tint(col),extraAngle,this.actorAlpha,0,liftAngle,partRotation);
      else this.stamp(shape,x+jx+p.x,y+jy+p.z,height+pivotZ+p.y,w*r*sh,h*r*sv,d*r*sh,tint(col),yaw+extraAngle,this.actorAlpha,0,liftAngle,turned?q:undefined);
    };
    /** 自发光部件（喷口火光、指示灯等），与 part 同一局部坐标系。 */
    const glow=(dx:number,dy:number,z:number,w:number,h:number,d:number,col:string,alpha=1) => {
      const p=place(dx,dy,z);
      this.stampGlow('round',x+jx+p.x,y+jy+p.z,height+pivotZ+p.y,w*r,h*r,d*r,col,yaw,alpha*this.actorAlpha);
    };
    // L3：投影改为半透明深色，跟随地面颜色变暗，不再是一块带描边的橄榄色饼。
    this.stamp('round',x+2,y+3,.2,r*2.1*(rolling?.8:1),.9,r*1.55*(rolling?.8:1),'#1b1d17',0,.5*this.actorAlpha);
    // 脚：前后迈步并交替抬起。
    if (!hero && isCritter(bossType)) {
      plushCritter(part,bossType,walk,moving,m?.critter);
      return;
    }
    const foot=rig?0:Math.sin(walk)*.16*(bossPose?.stride??1);
    const liftL=m&&!rig?Math.max(0,Math.sin(walk))*.26*moving:0, liftR=m&&!rig?Math.max(0,-Math.sin(walk))*.26*moving:0;
    const pharaoh = bossType === 'pharaohFalcon';
    const raptor = motion?.raptor || pharaoh;
    const plume = RAPTOR_ART;
    if(goose)goose.sew((joint,...args)=>{bind=joint;part(...args);});
    else if(rig)rig.sew((joint,...args)=>{bind=joint;part(...args);},outfit!.trim,(BOSS_THEME[bossType!]??DEFAULT_THEME).accent);
    if (raptor) {
      for(const side of [-1,1]) for(let toe=-1;toe<=1;toe++) {
        bind=rig?.sides[side<0?0:1].foot;
        part('smooth',.25+side*foot,side*.40+toe*.10,.16+(side===1?liftL:liftR),.42,.16,.11,plume.gold,toe*.25);
        part('smooth',.46+side*foot,side*.40+toe*.13,.12,.14,.12,.09,'#43332a',toe*.25);
      }
    } else if(!rig?.bear) {
      const fL = heroPose?.footL, fR = heroPose?.footR;
      bind=rig?.sides[0].foot;
      part('round',.1+(fL?fL.fwd:foot),-.42-(fL?.splay??0),.12+(fL?fL.lift:liftL),.72,.24,.35,'#da893c');
      bind=rig?.sides[1].foot;
      part('round',.1+(fR?fR.fwd:-foot),.42+(fR?.splay??0),.12+(fR?fR.lift:liftR),.72,.24,.35,'#da893c');
    }
    bind=rig?.chest;
    const heroModel = !!hero && !boss;
    if (heroModel) {
      const delta = m?.aimAngle === undefined ? 0 : aimAngle-yaw;
      const c = Math.cos(delta), s = Math.sin(delta);
      const aimPart: typeof part = (shape,dx,dy,z,w,h,d,color,extra=0,lift=0) =>
        part(shape,dx*c-dy*s,dx*s+dy*c,z,w,h,d,color,extra+delta,lift);
      const aimGlow: typeof glow = (dx,dy,z,w,h,d,color,alpha) =>
        glow(dx*c-dy*s,dx*s+dy*c,z,w,h,d,color,alpha);
      const headYaw=delta+(heroPose?.headYaw??0), hc=Math.cos(headYaw), hs=Math.sin(headYaw), dip=heroPose?.headDip??0, hRoll=heroPose?.headRoll??0;
      const headPart: typeof part=(shape,dx,dy,z,w,h,d,col,extra=0,lift=0)=>
        part(shape,dx*hc-dy*hs,dx*hs+dy*hc,z-dip,w,h,d,col,extra+headYaw,lift+hRoll);
      const headGlow: typeof glow=(dx,dy,z,w,h,d,col,alpha)=>
        glow(dx*hc-dy*hs,dx*hs+dy*hc,z-dip,w,h,d,col,alpha);
      this.heroDuck(part, glow, hero!, body, gear, armed && !rolling, walk, moving,
        heroPose?headPart:aimPart,heroPose?headGlow:aimGlow,aimPart,heroPose);
    } else {
      part(boss?'heroFur':'round',-.04,0,.76 + Math.max(0, (outfit?.height ?? 1.42) - 1.55) / 2,
        outfit?.length ?? 1.98,outfit?.height ?? 1.42,outfit?.width ?? 1.53,outfit?.coat ?? body);
      if(!rig)for (const side of [-1, 1]) {
        part('round',-.43,side*(outfit ? outfit.width*.38 : .53),.79,1.02,.85,.46,outfit?.trim ?? gear);
      }
      // M2：鹅老大的长脖子——头整体抬高 0.55、前移 0.12。
      const gooseNeck=bossType==='goose', headZ=gooseNeck?2.1:1.55, headX=gooseNeck?.48:.36;
      bind=rig?.neck;
      if(gooseNeck) {
        part('round',.36,0,1.5,.62,.9,.6,body);
        part('round',.44,0,1.86,.5,.7,.5,body);
      }
      bind=rig?.head;
      if (raptor) {
        const wing = pharaoh ? 1.2 : 1;
        for (const side of [-1,1]) {
          const arm=rig?.sides[side<0?0:1];
          bind=arm?.upper;
          part('smooth',-.58,side*.66,1.08,1.48,.4,.53,plume.feather,side*(arm?-.34:.37));
          for (let feather=0;feather<4;feather++) {
            bind=feather<2?arm?.fore:arm?.tip;
            part('smooth',-.66-feather*.14,side*(.68+feather*.14)*wing,1.05-feather*.09,
              1.12,arm?.24:.18,arm?.40:.31,feather%2?plume.featherLight:plume.featherDark,
              side*(arm?-.20-feather*.105:.42));
          }
          bind=rig?.head;
          for (let feather=0;feather<3;feather++)
            part('smooth',headX+.25-feather*.19,side*(.36+feather*.08),headZ-.42-feather*.14,.52,.45,.27,plume.throat,side*.39);
        }
        bind=rig?.chest;
        part('smooth',-.96,0,.67,.98,.3,.52,plume.featherDark);
        bind=rig?.head;
        part('round',headX,0,headZ,1.1,1.26,1.04,plume.throat);
      } else {
        part(boss?'cheekFur':'round',headX,0,headZ,1.34,1.35,1.35,body);
        const muzzleColor=this.tintToward(body,'#ffdfb1',.27);
        for (const side of [-1,1]){
          part('smooth',headX+.397,side*.39,headZ-.12,.51,.374,.47,muzzleColor);
          if(!boss||bossType==='teddyBear')part('smooth',headX+.599,side*.447,headZ-.079,.115,.096,.173,'#e78b74',side*.52);
        }
      }
      if(boss){
        const thread=(BOSS_THEME[bossType!]??DEFAULT_THEME).accent;
        for(const side of [-1,1]){
          bind=(rig?.bear||rig?.king||goose)?rig?.chest:rig?.sides[side<0?0:1].upper;
          const offset=side*((outfit?.width??1.53)*.38+.219);
          part('smooth',-.43,offset,.8,.44,.39,.077,'#623e34');
          part('smooth',-.43,offset+side*.037,.8,.355,.307,.07,thread);
          for(const dx of [-.055,.055])part('smooth',-.43+dx,offset+side*.074,.8,.057,.067,.027,'#56342f');
        }
      }
      bind=rig?.head;
      if (bossType === 'teddyBear') {
        part('drum', .31,0,2.2,.75,.2,.75,'#efa82b');
        for (let i=0;i<5;i++) {
          const a=i*Math.PI*.4;
          part('crown',.31+.29*Math.cos(a),.29*Math.sin(a),2.38,.21,.4,.21,'#ffcb44');
        }
        part('round',.67,0,2.28,.16,.21,.21,'#c11a42');
        for (const side of [-1,1]) part('round',.77,-.44+side*.055,1.54,.13,.18,.14,'#d9294a');
        part('round',.77,-.44,1.46,.12,.14,.14,'#d9294a');
        for(const side of [-1,1]) part('smooth',headX-.12,side*.53,headZ+.55,.42,.45,.42,'#d9a38a');
        part('smooth',headX+.54,0,headZ-.18,.42,.39,.75,'#ebbea4');
        part('smooth',headX+.76,0,headZ-.08,.18,.18,.24,'#64433b');
      } else {
        if (raptor) {
          const actor=m?.bossActor;
          const squint=pharaoh && actor && !actor.dead && actor.stunT<=0 && actor.special!=='stun'
            ? pharaohEclipseSquint(actor.skillPhase,actor.link,this.bedroomReducedMotion?.matches??false)
            : 0;
          part('smooth',headX+.49,0,headZ-.06,.47,.28,.38,plume.goldLight);
          part('smooth',headX+.73,0,headZ-.19,.24,.39,.27,plume.gold,0,-.65);
          part('smooth',headX+.73,0,headZ-.38,.19,.19,.17,plume.featherDark);
          for (const side of [-1,1]) {
            part('smooth',headX+.15,side*.47,headZ+.1,.66,.27,.19,plume.cheek,side*.32);
            part('round',headX+.36,side*.44,headZ+.18-.014*squint,.21,.20*(1-.51*squint),.19,plume.eye);
            part('smooth',headX+.39,side*.49,headZ+.23-.056*squint,.078,.065*(1-.46*squint),.067,plume.goldLight);
            part('smooth',headX+.09,side*.42,headZ+.34-.047*squint,.67,.20,.23,plume.throat,side*.22);
            part('smooth',headX-.4,side*.30,headZ+.39,.74,.24,.22,plume.featherDark,side*.27);
          }
          part('round',headX-.22,0,headZ+.48,pharaoh?1.19:.8,pharaoh?.61:.28,pharaoh?1.35:.84,plume.hood);
          part('smooth',headX+.23,0,headZ+.65,.36,.15,pharaoh?1.18:.78,plume.gold);
          for (const side of [-1,1]) {
            part('smooth',headX-.29,side*.58,headZ-.11,.87,pharaoh?1.32:.8,.32,plume.hood,side*.15);
            for (let stripe=0;stripe<(pharaoh?4:2);stripe++)
              part('smooth',headX-.27,side*(.62+stripe*.013),headZ+.24-stripe*.26,.83,.095,.35,plume.gold,side*.15);
          }
          part('smooth',.5,0,1.02,.6,.28,pharaoh?1.6:1.14,plume.gold);
          part('smooth',.63,0,1.19,.52,.22,pharaoh?1.33:.95,plume.inset);
          part('round',.79,0,1.26,.29,.24,.31,plume.goldLight);
          part('round',.88,0,1.28,.18,.155,.19,plume.jewel);
          if (pharaoh) {
            part('drum',headX-.24,0,headZ+.88,.58,.12,.58,plume.gold);
            part('round',headX-.24,0,headZ+.98,.39,.24,.39,plume.jewel);
          }
          if (pharaoh) {
            for (const side of [-1,1]) for (let feather=0;feather<3;feather++) {
              part('smooth',headX+.2-feather*.085,side*(.22+feather*.2),headZ+.78+feather*.05,
                .29,.11,.32,feather===1?plume.inset:plume.goldLight,side*.47);
              part('smooth',.66,side*(.26+feather*.16),1.21,.34,.12,.078,plume.goldLight,side*.2);
            }
            part('round',headX+.36,0,headZ+.83,.32,.27,.32,plume.gold);
            part('crown',headX+.52,0,headZ+.77,.14,.2,.14,plume.jewel);
          }
        } else {
          if(rig?.jaw)bind=rig.jaw;
          part('smooth',headX+.656,0,headZ-.218,.622,.17,.6,'#bc5c29');
          bind=rig?.head;
          part('smooth',headX+.697,0,headZ-.15,.646,.081,.665,'#73371d');
          part('smooth',headX+.65,0,headZ-.068,.764,.232,.752,'#f9a543');
        }
      }
      if (!raptor && bossType !== 'goose') {
        for(const side of [-1,1]) {
          const rage=p2&&bossType==='teddyBear';
          part('round',.819,side*.404,1.741,rage?.31:.233,rage?.28:.263,.207,rage?'#ff3340':'#231720');
          if(!rage)part('round',.903,side*.414-.019,1.808,.064,.061,.059,'#fff7e1');
          if(rage) glow(.77,side*.52,1.75,.28,.20,.12,'#ff4141',.92);
        }
      }
    }
    bind=undefined; // outfit-specific attachment bands
    if(chicken && !raptor) {
      for(let i=0;i<3;i++)part('round',.05+i*.21,0,2.19,.28,.39,.22,'#d84e3d');
    } else if(boss) {
      // 每个 boss 独立的整套行头：头饰 + 身体衣物 + 背负装饰，不再共用"王冠"。
      if(bossType==='harvest'){
        part('drum',.35,0,2.27,2.44,.17,2.44,'#ffc955');
        part('drum',.35,0,2.56,1.48,.54,1.48,'#eaa644');
        part('drum',.35,0,2.43,1.52,.19,1.52,'#c54532');
        for (const side of [-1,1]) {
          part('heroFur',-.68,side*.676,1.049,.56,.47,.35,'#ac7447',side*.22);
          for (let j=-1;j<=1;j++)
            part('smooth',-.71+j*.122,side*(.79+j*.027),1.21,.152,.92+.1*j,.149,j===0?'#d8a451':'#f6c66d',j*.14,-.22);
          part('smooth',-.61,side*.888,1.103,.49,.13,.13,'#8d5639',side*.17);
        }
      } else if(bossType==='goose') {
        for (let i=0;i<3;i++)
          part('smooth',.28-i*.11,(i-1)*.16,2.72,.7,.24,.21,'#fff1cd',.26*(1-i),-.47);
        // 露出鹅头轮廓，宽版飞行员墨镜搭配单侧通讯耳机。
        part('block',1.05,0,2.37,.13,.075,.61,'#232728');
        part('round',.31,-.59,2.32,.30,.37,.18,'#42433b');
        part('block',.25,-.60,2.56,.065,.43,.065,'#5d6958');
        for(const side of [-1,1]) {
          part('round',1.02,side*.34,2.34,.28,.29,.43,'#171c21',-side*.25);
          part('block',1.13,side*.35,2.39,.055,.043,.22,'#6c7f79',-side*.25);
          part('block',.69,side*.44,2.35,.55,.07,.09,'#1a2027',side*.25);
          if(!p2)part('block',-.20,side*.68,1.27,.68,.14,.31,'#b18c46');   // 二阶段：肩章脱落
          part('block',.61,side*.24,1.09,.49,.18,.22,'#496246',side*.35);
          for(const dx of [.04,.34])part('drum',dx,side*.27,1.47,.115,.08,.115,'#b99045');
        }
        part('round',-1.02,0,.69,.55,1.06,1.48,'#253b31');
      } else if(bossType==='blackSail'){
        const gold='#f7b63f',navy='#17233c',bob=.045*Math.sin(walk*2);
        part('cheekFur',.29,0,1.59,1.56,1.46,1.61,navy);
        for(const side of [-1,1]){
          part('cheekFur',.75,side*.32,1.57,.78,.94,.84,'#fff1d6');
          part('smooth',.34,side*.97,1.04,.61,.25,.35,gold);
          part('smooth',.96,side*.32,1.95,.15,.12,.81,'#4b3029',side*.64);
          part('round',.16,side*.82,2.36+bob,.98,.58,.77,gold);
          part('round',.18,side*.82,2.4+bob,.94,.58,.73,navy);
        }
        part('round',1.12,-.39,1.76,.23,.3,.26,'#201821');
        part('round',1.23,-.4,1.83,.08,.09,.08,'#fffefa');
        part('smooth',1.12,.39,1.75,.22,.44,.49,'#211c2c');
        part('round',1.16,0,1.45,.75,.54,.67,'#e05821');
        part('smooth',1.38,0,1.49,.47,.4,.54,'#ffaa23');
        part('round',.25,0,2.2+bob,1.88,.27,2.28,gold);
        part('round',.24,0,2.28+bob,1.91,.3,2.28,navy);
        part('smooth',.24,0,2.47+bob,1.49,.83,1.63,navy);
        part('round',.96,0,2.58+bob,.14,.46,.49,gold);
        for(const side of [-1,1])part('round',1.04,side*.08,2.63+bob,.063,.13,.09,navy);
        const z=1.87+.08*Math.sin(this.animT*4);
        part('crown',-.16,-1.15,z,.61,.75,.57,'#29a28d');
        part('round',-.06,-1.17,z+.37,.59,.55,.55,'#ee473b');
        part('round',.2,-1.19,z+.33,.32,.23,.24,gold);
        part('round',.13,-1.36,z+.46,.12,.12,.12,navy);
        if(m?.blackSailParrot) {
          const previous=bind;
          bind=rig?.chest;
          stampStartledParrot(part,z,m.blackSailParrot);
          bind=previous;
        }
        part('round',.63,.85,.9,.19,.32,.34,gold);
        part('smooth',.66,.85,.65,.13,.4,.12,gold);
        part('block',.66,.78,.48,.12,.1,.23,gold);
      } else if(bossType==='harborBoss') {
        if (!p2) for (const side of [-1,1])
          part('smooth',.1,side*.48,2.46,.37,.22,.77,'#ffda82',side*.63);
        // 海军船长帽：海蓝帽冠、深色前檐与黄铜锚徽。
        if(!p2) {  // 二阶段：船长帽被打飞
          part('round',.24,0,2.16,1.40,.22,1.44,'#223746');
          part('round',.11,0,2.34,1.14,.55,1.31,'#49687a');
          part('round',.76,0,2.12,.63,.12,.99,'#293337');
          part('block',.66,0,2.37,.11,.28,.10,'#c7a462');
          part('block',.70,0,2.30,.10,.07,.29,'#c7a462');
        }
        part('round',-.79,0,.83,1.16,1.21,1.92,'#234256');
        for(const side of [-1,1]) {
          part('block',.49,side*.36,1.34,.84,.21,.26,'#d1c3a2',side*.31);
          part('block',-.10,side*.99,1.17,.72,.22,.39,'#b99148');
          part('drum',.72,side*.29,1.37,.16,.1,.16,'#bd9549');
        }
        part('round',.40,.96,.91,1.28,.75,.62,'#32586d');
        part('block',1.09,1.04,1.02,.59,.28,.31,'#465862');
        part('block',1.36,.89,1.02,.28,.28,.61,'#91a1a1',.27);
        part('block',1.19,.68,1.02,.34,.25,.21,'#91a1a1',.42);
      } else if(bossType==='foundryBoss') {
        for (const side of [-1,1]) {
          const squeeze=foundryValve*(side<0?.213:.169);
          // Shafts telescope into their own caps; the lower mounts stay seated.
          part('drum',-.21,side*.42,2.37-squeeze*.5,.33,.59-squeeze,.33,'#563529');
          part('drum',-.21,side*.42,2.64-squeeze,.38,.12,.38,'#e8954a');
          part('drum',-.21,side*.42,2.71-squeeze,.23,.04,.23,'#ffda78');
        }
        // 铜色铸造盔上的肋条和翻起的烟色护面罩。
        part('round',.18,0,2.09,1.42,.63,1.47,'#8b5d36');
        part('round',.36,0,2.03,1.50,.13,1.52,'#634438');
        part('round',.18,0,2.37,.91,.15,.19,'#bb864c');
        part('block',.79,0,2.19-foundryVisor,.23,.32,.97,'#4a4240');
        part('block',.91,0,2.24-foundryVisor,.05,.09,.74,'#815f46');
        if(!p2) {  // 二阶段：胸前护板脱落
          part('block',.98,0,.82,.34,1.29,1.44,'#915f3e');
          part('block',1.17,0,.75,.07,.86,1.15,'#aa6f45');
        }
        part('block',-.84,0,1.46,1.14,1.02,1.62,'#4c3d35');
        const ember=.5+.5*Math.sin(this.animT*6);
        for(const side of [-1,1]) {
          const stackHeight = side < 0 ? 2.56 : 2.25;
          part('block',-.12,side*1.04,1.16,.93,.64,.49,'#614236');
          part('drum',-.95,side*.51,stackHeight-.50,.44,1.04,.44,'#62534c');
          part('drum',-.95,side*.51,stackHeight,.56,.16,.56,'#3b312d');
          part('drum',-.95,side*.51,stackHeight+.09,.34,.025,.34,'#282122');
          glow(-.95,side*.51,stackHeight+.10,.17,.06,.17,'#d95a28',.30+ember*.28);
        }
      } else if(bossType==='broodQueen') {
        for (let i=0;i<5;i++) {
          const a=i*Math.PI*.4;
          part('round',-.19+.25*Math.cos(a),-.46+.25*Math.sin(a),2.47,.37,.18,.37,'#ffb5bc');
        }
        part('round',-.19,-.46,2.56,.32,.22,.32,'#ffcc45');
        // 孵巢鸭后：金冠、叶绿围披和大型藤编蛋篮。
        part('round',.21,0,2.13,1.33,.22,1.40,'#615037');
        for (const side of [-1,1]) {
          part('round',.12,side*.43,2.27,.71,.21,.33,'#748354',side*.35);
          part('round',.50,side*.34,2.22,.44,.16,.21,'#939d5e',-side*.52);
        }
        part('drum',.29,0,2.29,.82,.15,.80,'#b98030');
        part('drum',.29,0,2.39,.76,.15,.75,'#efd070');
        for (let point = 0; point < 5; point++) {
          const tip = point * (Math.PI * 2 / 5);
          part('crown',.29+Math.cos(tip)*.29,Math.sin(tip)*.29,point===0?2.64:2.57,
            .23,point===0?.49:.37,.23,'#ffdb76');
        }
        part('crown',.62,0,2.52,.13,.18,.16,'#4c8e6c');
        if(!p2)for(const side of [-1,1])part('crown',-.35,side*.8,1.2,.76,1.1,.55,'#b3c678');  // 二阶段：叶披脱落
        part('round',-.82,0,1.16,1.14,.79,1.39,'#765637');
        part('drum',-.84,0,1.52,1.13,.12,1.38,'#aa8051');
        for (const [dx,dy] of [[-.56,0],[-.96,-.34],[-.96,.34]]) {
          part('round',dx,dy,1.65,.42,.57,.40,'#d7c38a');
        }
        for(const side of [-1,1])part('drum',-.1,side*.7,.75,.6,.42,.5,'#b3c678');
      } else if(bossType==='frostMarshal') {
        for (let i=0;i<3;i++)
          part('block',.05,0,2.415,.86,.065,.098,'#d3ffff',i*Math.PI/3);
        part('round',.05,0,2.46,.26,.19,.26,'#62cbea');
        // 霜羽元帅：冰晶军帽 + 白色披风 + 冰蓝肩甲。
        part('round',.12,0,2.10,1.37,.62,1.46,'#425c76');
        for (const side of [-1,1]) part('round',.12,side*.58,1.86,.44,.55,.24,'#a4b4b5');
        part('block',.72,0,2.18,.19,.22,.96,'#557686');
        part('crown',.77,0,2.38,.24,.39,.30,'#8dbbc9');
        for (const side of [-1,1]) part('crown',.61,side*.21,2.32,.22,.25,.21,'#6a9bb0');
        part('round',-.91,0,.91,.78,1.42,1.60,'#9fbec4');
        part('block',.47,0,1.14,.78,.17,1.28,'#546c80');
        part('crown',-.65,-.56,1.55,.40,.68,.38,'#73adbd');
        part('crown',-.65,.56,1.55,.40,.68,.38,'#73adbd');
        if(!p2) {  // 二阶段：冰蓝肩甲碎裂
          for(const side of [-1,1])part('drum',-.2,side*.78,.9,.5,.36,.5,'#3d7791');
          for(const side of [-1,1])part('crown',-.2,side*.78,1.14,.32,.22,.32,'#d9f7ff');
        }
      } else if(bossType==='ironGuard') {
        for (const side of [-1,1]) {
          part('round',.1,side*.62,2.19,.45,.4,.39,'#952837');
          part('crown',.1,side*.72,2.49,.32,.68,.34,'#e4bd86');
        }
        // 铁壁统领：黑红重甲全套——头盔、巨型肩甲、正面撞角、红色目镜缝。
        part('round',.15,0,2.02,1.39,.71,1.41,'#514547');
        part('block',.61,0,2.17,.71,.18,1.22,'#6c5050');
        part('block',.91,0,1.81,.21,.36,.99,'#2c2625');
        part('block',1.03,0,1.89,.07,.10,.74,'#b17d39');
        for (const side of [-1,1]) part('block',.51,side*.57,1.68,.51,.45,.24,'#675251');
        if(!p2) {  // 二阶段：巨型肩甲脱落
          for(const side of [-1,1])part('drum',-.3,side*.85,1.0,.62,.6,.62,'#1a1013');
          for(const side of [-1,1])part('crown',-.3,side*.85,1.36,.4,.28,.4,'#3a1216');
        }
        part('block',-.36,0,.92,.66,1.2,1.52,'#2d0d12');
        part('block',.68,0,.81,.66,1.25,1.65,'#782e31');
        for(const side of [-1,1]) {
          part('block',.09,side*.84,1.25,1.17,.47,.53,'#4a3035');
          part('block',.35,side*.89,1.50,.58,.12,.43,'#a04438');
        }
      } else if(bossType==='duckKing') {
        part('round',.22,0,2.59,.35,.32,.35,'#ffcf46');
        part('round',.22,0,2.75,.25,.28,.25,'#ce4a78');
        for (const side of [-1,1])
          part('heroFur',-.48,side*.77,1.52,.91,.42,.38,'#fff1cf',side*.38);
        // 鸭王：金冠 + 紫色披风 + 金权杖（权杖顶端发光宝石）。
        part('round',.22,0,2.29,.95,.51,1.01,'#723642');
        part('drum',.24,0,2.17,1.13,.17,1.13,'#be9048');
        for (let i=0;i<5;i++) {
          const a=i*Math.PI*2/5;
          part('crown',.24+Math.cos(a)*.43,Math.sin(a)*.43,2.38,.24,.44,.24,'#cfa654');
        }
        part('crown',.65,0,2.34,.17,.24,.17,'#983e41');
        part('heroFur',-.5,0,1.05,.27,1.15,1.5,'#693a83');
        part('heroFur',-.68,0,.7,.21,.75,1.0,'#8a5eb2');
        if(!rig){ // Resting silhouette for unrigged ghosts only.
          part('block',.83,0,1.18,.15,2.1,.15,'#8a5eb2');
          part('round',.83,0,2.22,.45,.4,.45,'#e8c34e');
          glow(.83,0,2.34,.5,.4,.5,'#c9a4ff',.55);
        }
        part('round',-.48,0,.86,.82,.64,1.42,'#693a83');
        for(const side of [-1,1])part('drum',-.2,side*.78,.9,.44,.34,.44,'#4a2a5e');
      } else if(bossType==='flameAce') {
        for (let i=0;i<3;i++)
          part('smooth',.34-i*.29,0,2.45,.48,.54-i*.09,.21,i===1?'#ffbf39':'#ed532a',0,-.57);
        // 烈焰王牌：飞行帽+风镜+围巾+救生背心，背负双喷气引擎（喷口喷火）。
        part('round',.18,0,2.10,1.26,.60,1.30,'#654b40');
        part('block',.77,0,2.16,.12,.10,.81,'#5b4436');
        for (const side of [-1,1]) {
          part('round',.14,side*.56,1.82,.42,.47,.23,'#895f41');
          part('round',.73,side*.35,2.18,.41,.34,.43,'#aa8552');
          part('round',.88,side*.36,2.19,.16,.26,.31,'#d29544');
        }
        part('drum',-.08,0,2.1,.98,.3,.92,'#e05a2c');
        part('block',-.62,0,1.72,.18,.72,1.0,'#ff8a3c');
        part('block',-.98,-.14,1.5,.14,.5,.6,'#ff9c4a');
        for(const side of [-1,1])part('round',-.22,side*.62,1.0,.78,.5,.5,'#ff8a3c');
        part('round',-.22,0,1.12,1.0,.36,.9,'#d94f2a');
        // 喷气背包：背后两只短舱 + 底部喷口火光（随时间闪烁）。
        for(const side of [-1,1]) {
          part('drum',-.81,side*.57,1.27,.52,1.05,.52,'#555050');
          part('drum',-.81,side*.57,.72,.45,.20,.45,'#2f2929');
          part('drum',-.81,side*.57,.61,.29,.06,.29,'#a75232');
        }
        const jet=.55+.45*Math.sin(this.animT*13);
        for(const side of [-1,1])glow(-.81,side*.57,.43,.24,.30+jet*.18,.24,'#df6529',.42+jet*.26);
      } else if(bossType==='radarWarden') {
        for (const side of [-1,1]) {
          part('drum',.03,side*.48,2.26,.085,.72,.085,'#334e75');
          part('round',.03,side*.48,2.63,.24,.24,.24,'#74edff');
        }
        // 冰霜雷达官：兜帽+雪镜+背负旋转雷达碟 + 肩部小炮台，蓝白制服。
        part('round',.10,0,1.99,1.32,.86,1.39,'#41677a');
        for (const side of [-1,1]) part('round',.49,side*.54,1.86,.63,.42,.24,'#b4b8a8');
        part('block',.77,0,1.90,.31,.32,1.07,'#2c4353');
        part('round',.92,0,1.92,.23,.25,.92,'#609baa');
        part('block',.26,-.60,2.19,.09,.52,.09,'#688491');
        const sweep=this.animT*2.2;
        part('block',-.85,0,1.17,.74,.83,1.17,'#294854');
        part('drum',-.97,0,1.66,.31,.34,.31,'#557b8e');
        part('block',-.97,0,1.91,.74,.24,.22,'#6b9aa7',sweep);
        part('block',-.97,0,2.03,.55,.06,.14,'#45859a',sweep);
        part('drum',-.3,0,.9,1.15,.5,1.05,'#2f5f78');
        // 肩部小炮台：基座 + 指向朝向的短炮管。
        part('drum',-.29,.74,1.41,.53,.33,.53,'#4a5663');
        part('block',-.25,.74,1.59,.56,.28,.43,'#485866');
        for (const side of [-1,1])part('block',.12,.74+side*.11,1.62,.67,.12,.13,'#34424d');
      }
      if(bossType) {
        bind=bossType==='harborBoss'?rig?.sides[0].upper:rig?.chest;
        const armorActor=m?.bossActor;
        // Read native armor rather than HP phase for telescoping the lower shield.
        const ironShieldScale=bossType==='ironGuard' && armorActor?.type==='ironGuard' && !armorActor.dead && armorActor.armor<=0 ? .64 : 1;
        this.bossSignature(part,glow,bossType,p2,ironShieldScale);
        bind=undefined;
        stampFieldBossDetail(part,bossType,p2,this.animT,walk,bossPose?.gesture);
        const queen=m?.bossActor;
        const cradle=bossType==='broodQueen'&&queen&&!queen.dead&&queen.stunT<=0&&queen.special!=='stun'
          ? nurseryCradle(queen.link,this.bedroomReducedMotion?.matches??false) : 0;
        stampRoyalBossDetail(part,bossType,p2,this.animT,walk,bossPose?.gesture,cradle);
        const ironShieldTrim=ironShieldScale===1 ? part : (...args:Parameters<typeof part>)=>{
          const prev=bind;
          bind=rig?.chest;
          part(...args);
          bind=prev;
        };
        stampSnowBossDetail(part,bossType,p2,this.animT,walk,bossPose?.gesture,bossPose?.frostCellBrace,ironShieldScale,ironShieldTrim);
        bind=rig?.chest;
        stampBossUpholstery(part,bossType);
        bind=rig?.head;
        stampBossFaceTrim(part,bossType,p2,foundryVisor);
        bind=undefined;
        if(p2) {
          // 二阶段：眼睛发光（鹅老大在墨镜后透光）。
          const theme=BOSS_THEME[bossType]??DEFAULT_THEME;
          const eye=bossType==='ironGuard'?'#ff4a3a':theme.warn;
          const pulse=.75+.25*Math.sin(this.animT*9);
          for(const side of [-1,1]) {
            if(bossType==='blackSail' && side>0)continue;
            if(bossType==='goose')glow(1.06,side*.34,2.36,.3,.22,.34,eye,.9*pulse);
            else glow(.78,side*.44,1.74,.28,.24,.22,eye,.9*pulse);
          }
        }
      }
    } else {
      if (heroModel) {
        // M1：主角的帽子、装备在 heroDuck() 里整体建模。
      } else if (hero === 'tank') {
        // 铁头：圆圆的绿色军用头盔，灰绿重甲配色不变。
        part('drum', .26, 0, 1.86, 1.36, .12, 1.36, '#3f5730');
        part('round', .26, 0, 2.08, 1.18, .66, 1.22, '#5d7a45');
        part('round', .26, 0, 2.37, .54, .18, .54, '#6b8a50');
        part('block', .86, 0, 1.97, .32, .10, .82, '#3f5730');
        for (const side of [-1, 1]) part('block', .34, side*.58, 1.76, .14, .22, .12, '#38492b');
      } else if (hero === 'scout') {
        // 快羽：淡蓝鸭身 + 红色缎带，额带绕头、脑后蝴蝶结并留两条飘带。
        part('block', .92, 0, 1.94, .10, .12, .86, '#d6403a');
        for (const side of [-1, 1]) part('block', .46, side*.56, 1.94, .58, .10, .10, '#d6403a');
        part('round', -.22, 0, 1.92, .24, .24, .24, '#b52f2a');
        for (const side of [-1, 1]) part('round', -.34, side*.15, 1.99, .17, .15, .11, '#e0554c', side*.4);
        part('block', -.82, .10, 1.52, 1.08, .15, .28, '#d6403a', Math.sin(walk)*.18-.12);
        part('block', -.96, -.16, 1.40, .72, .13, .22, '#b52f2a', Math.sin(walk)*-.14+.10);
      } else if (bossType !== 'hen' && !raptor) {
        part('round',.28,0,2.05,1.27,.42,1.24,gear);
        part('block',.61,0,2.01,.93,.1,1.04,gear);
      }
      // 杂兵外观特征：一眼读出兵种。
      if(bossType==='armored') {
        for(const side of [-1,1])part('block',-.2,side*.85,1.3,.5,.6,.7,'#3c3440');
        part('block',-.68,0,1.23,.69,.73,1.08,'#514650');
        part('block',.65,0,.78,.53,.76,1.22,'#655762');
        for (const side of [-1,1]) part('block',.20,side*.70,1.09,.71,.38,.22,'#7b6a6c');
      } else if(bossType==='lookout') {
        part('drum',-.55,0,1.35,.1,1.0,.1,'#5b6670',Math.PI/2);
        part('round',-.55,0,1.95,.22,.22,.22,'#ff5a4a');
      } else if(bossType==='shield'||bossType==='aegisDuck') {
        const blue=bossType==='aegisDuck';
        if(m?.shieldUp){
          // Same body-space transform for head, wing, handle and shield, including recoil.
          const cx=1.54, cy=-.54;
          part('smooth',.67,-.78,.97,1.13,.48,.41,blue?'#457abc':'#626e79',.08);
          part('block',1.31,-.7,.99,.34,.47,.14,'#443837');
          part('plushPanel',cx,cy,.95,.19,1.75,1.51,blue?'#293f77':'#394754');
          part('block',cx+.108,cy,.94,.075,1.54,1.33,blue?'#355e9e':'#587e92');
          part('block',cx+.16,cy,1.46,.055,.147,1.12,blue?'#85f8ff':'#203343');
          for(const side of [-1,1])part('round',cx+.163,cy+side*.51,.38,.082,.14,.14,blue?'#85f8ff':'#edbc70');
        }
        part('block',-.58,0,1.17,.69,.63,1.02,blue?'#305191':'#415363');
      } else if(bossType==='elite') {
        part('block',-.4,0,1.6,.14,.7,1.5,'#c23b3b');
        part('block',-.79,0,1.16,.80,.67,.94,'#393638');
        part('block',-.93,-.33,1.77,.08,.79,.08,'#787467');
        part('round',-.93,-.33,2.17,.13,.15,.13,'#ad5540');
        part('block',.51,0,.91,.42,.62,1.11,'#515052');
        for (const side of [-1,1]) {
          part('block',.55,side*.27,1.15,.39,.31,.25,'#746a53');
          part('block',-.39,side*.67,.69,.51,.49,.26,'#47454a');
        }
      } else if(bossType==='hen') {
        // 投弹母鸡保留蛋囊和胸雷；短鸡冠、肉髯、扇尾和分层橙翅强化禽类轮廓。
        const henAccent=FEATHER_COLORS.hen[2];
        part('round',.52,0,.93,1.16,1.02,1.14,gear);
        part('round',.12,0,1.88,.42,.75,1.26,body);
        part('round',-.08,-.51,1.99,.37,.23,.30,body);
        part('round',-1.03,0,1.0,.48,.34,.46,body);
        for(let i=-2;i<=2;i++) {
          const fan=i/2;
          part('crown',-1.34-Math.abs(fan)*.05,fan*.40,1.05,.62,.34,.31,
            i%2===0?henAccent:body,fan*.24);
        }
        part('drum',-.56,0,1.33,.76,.26,.91,'#885732');
        for(const side of [-1,1])part('round',-.57,side*.23,1.50,.34,.42,.3,'#f7f3ea');
        part('round',.15,0,1.05,.34,.4,.3,'#33383c');
        part('round',.15,0,.82,.12,.14,.12,'#e8b13b');
        // Three low comb lobes sit on the crown rather than forming a tall cap.
        part('round',.29,0,2.23,.42,.18,.28,henAccent);
        for(const dx of [.12,.31,.49])part('crown',dx,0,2.34,.18,.16,.18,henAccent);
        // The small wattle hangs below the beak, clear of the face.
        part('round',1.04,0,1.14,.18,.36,.19,henAccent);
        part('round',1.08,0,1.00,.20,.20,.20,henAccent);
        // Three orange feather plates layer over each existing orange wing.
        for(const side of [-1,1]) {
          for(let i=0;i<3;i++) {
            const dx=-.72+i*.20;
            part('crown',dx,side*(.76+(1-i)*.035),.80,.38,.25,.22,
              i===1?gear:henAccent,side*.16);
          }
        }
      } else if(m?.pirate){
        part('round',.24,0,2.04,1.5,.48,1.48,'#c03838');
        part('round',-.5,.47,2.02,.43,.46,.5,'#ea6445');
        part('round',.86,.39,1.75,.23,.35,.39,'#211930');
      }
    }
    if (!boss && !hero && bossType) enemyThreads(part,bossType,!!m?.pirate,!!raptor);
    if(goose && weaponId){
      const offset=goose.origin;
      this.stampGun(weaponId,x+jx+r*offset.x,y+jy+r*offset.z,r*offset.y,goose.yaw,
        r*goose.scale,mods,goose.elevation,kickN>.18?.55+.4*kickN:0);
    } else if(armed && !rolling && !rig?.king?.commanding && !m?.bossActor?.teddyPounce && !m?.bossActor?.teddyParade) {
      // 开火判定改由后坐量 kick 驱动：刚开枪时 kick 最大，随后快速衰减，所以火光只闪一瞬。
      // 旧逻辑把 flash（受击计时）当成枪口火光，导致被打中的角色枪口发亮。
      const muzzle=kickN>.18;
      const carriedShield=m?.shieldUp&&(bossType==='shield'||bossType==='aegisDuck');
      const displayYaw=carriedShield?yaw:aimAngle;
      const gca=Math.cos(displayYaw),gsa=Math.sin(displayYaw);
      if (weaponId) {
        // 手持枪口相对角色：略偏前、偏右侧，抬到翅膀高度；开火时比身体多退半拍。
        // M1：主角枪模放大 1.3 倍，抬到两翼抱枪的位置。
        const gripBody=.66;
        const gdx=(heroModel?.74:.62)-kickN*.28-(heroPose?.handBack??0), gdy=carriedShield ? .83 : rig?.king ? -.55 : heroModel?.46:.5;
        const gz=(heroModel?.98:rig?.king ? .68 : .92)-(heroPose?.handDip??0)-(heroPose?.squash??0)*gripBody;
        const bx=r*gripBody*(heroPose?.lean??0);
        const grip=rig?.chest.place(v,gdx,gdy,gz*.92);
        const gx=x+jx+(grip?r*grip.x:bx*ca+r*(gdx*gca-gdy*gsa)), gy=y+jy+(grip?r*grip.z:bx*sa+r*(gdx*gsa+gdy*gca));
        const height=grip?grip.y*r:Math.max(.2,(gz+bob/r)*r)*.92*sv;
        const size=r*(heroModel?.65:.5); // 模型“米”→世界单位：枪模全长约 3 米，映射为约 1.5 倍角色半径（主角 ×1.3）
        const toyFlash=weaponId==='mintRay'||weaponId==='ribbonKoi';
        const muzzleByModel=weaponId==='chicago'||toyFlash;
        this.stampGun(weaponId,gx,gy,height,displayYaw,size,mods,0,muzzleByModel&&muzzle?.55+.4*kickN:0,
          toyFlash&&muzzle ? .55*r*kickN+.2*r : 0, toyFlash&&muzzle ? .5*r : 0);
        const mz=heroModel?1.95:1.55;
        if (muzzle&&!muzzleByModel) this.stampGlow('round', x+jx+r*(mz*gca-gdy*gsa), y+jy+r*(mz*gsa+gdy*gca),
          height+.4*r, .55*r*kickN+.2*r,.5*r,.55*r*kickN+.2*r,'#ffdc66',aimAngle,.55+.4*kickN);
      } else {
        part('block',.68-kickN*.28,.56,.86,1.22,.3,.26,'#414b47');
        part('block',1.35-kickN*.28,.56,.87,.47,.14,.15,'#2e3739');
        if(muzzle)part('crown',1.74,.56,.88,.7,.6,.55,'#ffdc66');
      }
    }
  }

  private bossBurstWarning(e: Enemy, range: number, windup: number) {
    const frost = e.type === 'frostMarshal';
    const progress = Math.max(0, Math.min(1, 1 - e.specialT / windup));
    const color = frost ? '#7bddff' : '#ffcc65';
    const pulse = .48 + progress * .22 + .16 * Math.sin(this.animT * 22);
    this.stamp('round', e.x, e.y, 1.5, range * 2, 2, range * 2, frost ? '#4a9fc3' : '#ba8032', 0, .045 + progress * .040);
    this.stamp('ring', e.x, e.y, 3, range * 2, 4.5, range * 2, frost ? '#237aab' : '#a07638', 0, .95);
    this.stampGlow('ring', e.x, e.y, 4, range * 2, 6, range * 2, color, 0, pulse);
    const inner = range * (.22 + progress * .75);
    this.stampGlow('ring', e.x, e.y, 4, inner * 2, 4, inner * 2, color, 0, pulse * .62);
    this.bossWarningSeam(e.type,e.x,e.y,range,progress,.97);
  }

  private frostBurst({ x, y, range, age, duration }: BossBurst) {
    const t = age / duration;
    const fade = 1 - t;
    const radius = range * Math.min(1, .12 + 2.6 * t);
    if (t < .55) this.stampGlow('ring', x, y, 5, radius * 2, 7, radius * 2, '#9beaff', 0, .88 * fade);
    if (t < .55) this.bossWarningSeam('frostMarshal',x,y,radius,t,.75*fade);
    for (let i = 0; i < 46; i++) {
      const angle = i * 2.399963;
      const speed = .43 + (i % 11) * .054;
      const distance = Math.min(range * .98, (radius * .86 + range * t * .32) * speed);
      const px = x + Math.cos(angle) * distance, py = y + Math.sin(angle) * distance;
      if (i % 4 === 0) {
        const spread = 27 + (i % 7) * 5 + t * 24;
        this.stamp('smooth', px, py, 3 + t * 5, spread, 1.7, 5 + t * 3, '#a9dfed', angle+.25, fade * .62);
        this.stamp('smooth', px, py, 4 + t * 5, spread * .54, 1.6, 3, '#d9fbff', angle-.46, fade * .56);
        continue;
      }
      const height = 6 + Math.sin(Math.PI * t) * (23 + (i % 7) * 10);
      const length = 9 + (i % 5) * 4;
      this.stamp(i % 2 ? 'crown' : 'smooth', px, py, height, length * .58, length, length * .30,
        i % 3 ? '#8bddff' : '#e7fbff', angle, fade, .37, .47 + t);
      if (i % 5 === 0) this.stampGlow('round', px, py, height, 8, 8, 8, '#67dbff', 0, fade * .68);
    }
  }

  private coinBurst({ x, y, range, age, duration }: BossBurst) {
    const fade = Math.min(1, (duration - age) / .23);
    if (age < .42) this.stampGlow('ring', x, y, 5, range * 2, 6, range * 2, '#ffca64', 0, .74 * (1 - age / .42));
    for (let i = 0; i < 42; i++) {
      const angle = i * 2.399963;
      const distance = Math.sqrt((i + .5) / 42) * range * .93;
      const px = x + Math.cos(angle) * distance, py = y + Math.sin(angle) * distance;
      const fall = (age - (i % 9) * .046) / (.46 + (i % 4) * .045);
      if (fall < 0 || fall >= 1.34) continue;
      if (fall >= 1) {
        const impact = (fall - 1) / .34;
        const a = angle + impact * .35;
        const glint = (1-impact)*fade;
        this.stamp('smooth',px,py,3,10+impact*12,1.8,3,'#ffe2ac',a,glint);
        this.stamp('smooth',px,py,3.15,8+impact*8,1.6,2.5,'#ffb45e',a+Math.PI/2,glint);
        continue;
      }
      const z = 6 + (122 + (i % 5) * 14) * (1 - fall * fall);
      const diameter = 13 + (i % 4) * 2;
      const spin = i + fall * TAU * 1.3;
      this.stamp('drum', px, py, z, diameter, 3.6, diameter, '#be7924', angle, fade, spin, spin * .35);
      this.stamp('drum', px, py, z, diameter * .75, 4.3, diameter * .75, '#ffe28a', angle, fade, spin, spin * .35);
      if (i % 2 === 0) this.stampGlow('smooth', px, py, z + 9, 3, 13, 3, '#ffbd56', angle, fade * fall * .58);
    }
  }

  private vehicleFire(x: number, y: number, z: number, scale: number) {
    for (let i = 0; i < 4; i++) {
      const phase = this.animT * (13 + i * 1.7) + i * 2.4;
      const dx = (i - 1.5) * 12 * scale, dy = (i % 2 - .5) * 14 * scale;
      const h = (25 + Math.sin(phase) * 8 + i * 2) * scale;
      this.stamp('flame', x + dx, y + dy, z + h * .42, 18 * scale, h, 15 * scale, i % 2 ? '#f85820' : '#ff7d29', phase, .92);
      this.stampGlow('flame', x + dx, y + dy, z + h * .23, 11 * scale, h * .63, 9 * scale, '#ffc04e', phase, .84);
      const rise = (this.animT * .84 + i * .27) % 1;
      this.stampGlow('crown', x + dx - rise * 17, y + dy + rise * 5, z + rise * 75 * scale,
        4 * scale, 4 * scale, 4 * scale, '#ffac51', phase, (1 - rise) * .86);
    }
  }

  private rangeTankTurretColors(model: Exclude<MainBattleTankKind, 'tank'>) {
    const dark = model === 'range_t90' ? '#344337'
      : model === 'range_leopard2' ? '#67573d'
      : model === 'range_challenger2' ? '#374238'
      : model === 'range_type99' ? '#3e4936' : '#4c4b38';
    const accent = model === 'range_t90' ? '#87936a'
      : model === 'range_leopard2' ? '#e0c982'
      : model === 'range_challenger2' ? '#778266'
      : model === 'range_type99' ? '#a3a16f' : '#b5a878';
    return { dark, accent };
  }

  private rangeTankTurret(model: Exclude<MainBattleTankKind, 'tank'>, part: ModelPart,
    green: string, dark: string, accent: string) {
    part('drum', 5, 0, 37.2, 38, 1.4, 38, accent);
    if (model === 'range_t90') {
      // Low cast turret and prominent reactive-armor tiles identify the T-90 silhouette.
      part('drum', 5, 0, 37, 47, 14, 43, dark);
      part('tankArmor', -6, 0, 42, 52, 16, 45, green);
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++)
        part('block', -24 + i * 13, side * 20, 46, 11, 8, 4, i % 2 ? accent : '#798264', 0, 1, -.25);
      part('drum', 15, 11, 48, 16, 4, 14, dark);
      part('block', 20, 11, 51, 4, 2, 3, '#d8bd68');
    } else if (model === 'range_leopard2') {
      // Broad wedge turret, spaced side skirts and German three-tone panels.
      part('tankArmor', 2, 0, 41, 60, 18, 47, green);
      part('block', -19, 0, 46, 24, 9, 49, accent, 0, 1, -.24);
      part('block', 4, -21, 45, 30, 12, 5, '#424a3f');
      part('block', 5, 21, 45, 30, 12, 5, '#8d704d');
      part('block', 24, -12, 49, 14, 6, 10, '#b7aa80');
      part('round', 19, 12, 53, 10, 8, 10, '#d0c79f');
    } else if (model === 'range_challenger2') {
      // Long, heavy hull and large box turret with extra cheek armour.
      part('tankArmor', 1, 0, 42, 59, 21, 51, green);
      part('block', -20, 0, 47, 25, 16, 52, dark, 0, 1, -.12);
      part('block', -6, -25, 43, 32, 13, 7, '#89906d');
      part('block', -6, 25, 43, 32, 13, 7, '#475548');
      part('block', 20, -13, 49, 18, 8, 12, accent);
      part('block', 20, 13, 49, 18, 8, 12, '#6c745c');
      part('block', 19, 0, 56, 13, 9, 17, '#3c453b');
    } else if (model === 'range_type99') {
      // Sloped low-profile turret, modular side ERA and restrained two-tone digital panels.
      part('tankArmor', 1, 0, 40, 57, 17, 45, green);
      part('block', -18, 0, 45, 24, 11, 44, accent, 0, 1, -.3);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++)
        part('block', -16 + i * 15, side * 22, 44, 13, 11, 5, i % 2 ? '#8c8a5a' : '#495b42');
      part('block', 16, 0, 49, 17, 9, 20, '#b4a777');
      part('block', 23, -12, 48, 14, 6, 12, dark);
      part('block', 23, 12, 48, 14, 6, 12, '#515b40');
    } else {
      // K2 Black Panther: compact angular turret and visible sensor housings.
      part('tankArmor', 1, 0, 40, 56, 17, 43, green);
      part('block', -19, 0, 45, 23, 11, 43, accent, 0, 1, -.28);
      part('block', 2, -18, 46, 28, 9, 8, dark);
      part('block', 2, 18, 46, 28, 9, 8, '#414b3c');
      part('block', 18, 0, 49, 19, 9, 22, '#756b4b');
      part('block', 25, -8, 54, 8, 6, 7, '#394b47');
      part('block', 25, 8, 54, 8, 6, 7, '#374944');
      part('drum', 16, 0, 54, 10, 5, 10, '#b9aa76');
    }
    part('tankBarrel', -48, 0, 46, model === 'range_challenger2' ? 65 : 69, 5.5, 5.5, '#414940');
    part('tankBarrel', -82, 0, 46, 13, 8, 8, '#717a69');
    part('block', -89, 0, 46, 4, 4, 10, '#26302b');
  }

  /** Pooled waterline stitches, flying fabric and torn cork chunks. Never damage/collide. */
  private blackSailBreakupFoam(x:number,y:number,u:number) {
    for (const [delay,ox,oy] of [[.035,0,5],[.38,76,-21],[.53,-76,24]] as const) {
      const s=(u-delay)/.39;
      if(s<0||s>=1)continue;
      const r=16+83*s, a=Math.min(1,s*8)*(1-s);
      const count=this.viewZoom<.77?8:12;
      for(let i=0;i<count;i++){
        const ang=i*TAU/count+(ox>0?.35:0);
        const len=(7+11*s)*(i%2?1:.67);
        this.stamp('plushPanel',x+ox+Math.cos(ang)*r,y+oy+Math.sin(ang)*r*.65,
          2+3*Math.sin(Math.PI*s),len,2.5,4,i%2?'#e8fcda':'#82d9cb',ang+Math.PI/2,a);
      }
    }
    const f=(u-.06)/.62;
    if(f<0||f>=1)return;
    for (const d of BLACK_SAIL_DEBRIS) {
      const r=12+d.d*f,z=4+Math.max(0,Math.sin(Math.PI*f))*d.h;
      const opacity=Math.min(1,Math.max(0,(1-f)*4));
      this.stamp('plushPanel',x+Math.cos(d.a)*r,y+Math.sin(d.a)*r,z,d.w,4,7,d.c,d.a+2*f,opacity,1.7*f,-.8*f);
    }
  }

  private vehicleFragment(kind: VehicleKind, fragment: VehicleFragment) {
    const { x, y, z, side, yaw, tumble, landed } = fragment;
    if (fragment.kind === 'wing') {
      const cargo = kind === 'transport';
      const wing = cargo ? (side < 0 ? 'cargoWingLeft' : 'cargoWingRight') : (side < 0 ? 'fighterWingLeft' : 'fighterWingRight');
      this.stamp(wing, x, y, z, 1, 1, 1, '#8c8771', yaw, 1, landed ? .09 : tumble * .6, landed ? .13 : tumble);
      if (cargo) {
        for (const offset of [-12, 13]) {
          const dx = offset * side;
          this.stamp('round', x + Math.cos(yaw) * dx, y + Math.sin(yaw) * dx, z - (landed ? 1 : 4),
            13, 12, 26, '#5c584e', yaw, 1, landed ? .1 : tumble * .6, landed ? .13 : tumble);
        }
      }
      this.vehicleFire(x, y, z + 1, landed ? .43 : .37);
      return;
    }
    if (isMainBattleTank(kind) && kind !== 'tank') {
      const rotation = this.fragmentRotation.setFromEuler(this.fragmentEuler.set(
        landed ? 0 : tumble * .6, -yaw, landed ? 0 : tumble));
      const part: ModelPart = (shape, dx, dy, height, w, h, d, color, pitch = 0, opacity = 1, roll = 0) => {
        const offset = this.fragmentOffset.set(dx - 5, height - 44, dy).applyQuaternion(rotation);
        this.stamp(shape, x + offset.x, y + offset.z, z + offset.y + (landed ? 8 : 0),
          w, h, d, color, 0, opacity, pitch, roll, rotation);
      };
      const { dark, accent } = this.rangeTankTurretColors(kind);
      this.rangeTankTurret(kind, part, '#71665a', dark, accent);
      return;
    }
    const tank = kind === 'tank';
    const width = tank ? 53 : kind === 'aav' ? 24 : 27;
    this.stamp('tankArmor', x, y, z, width, tank ? 16 : 12, tank ? 44 : 26, '#797063', yaw, 1,
      landed ? .39 : tumble * .6, landed ? .65 : tumble);
    const separation = tank ? (landed ? 40 : 36) : (landed ? 25 : 15);
    const barrelYaw = yaw + (landed ? .85 : 0);
    this.stamp('tankBarrel', x - Math.cos(yaw) * separation, y - Math.sin(yaw) * separation,
      z + (landed ? -3 : 4), tank ? (landed ? 42 : 61) : (landed ? 18 : 25), tank ? 6 : 4, tank ? 6 : 4,
      '#4e453d', barrelYaw, 1, 0, landed ? .13 : tumble);
    if (landed) {
      for (const offset of [-13, 13]) this.stamp('crown', x + offset, y - 14, 3, 9, 6, 7, '#65594d', yaw + offset);
    }
  }

  private burningGround(f: FireZone, light: boolean) {
    if (f.cotton) {
      const alpha = Math.min(.52, (f.dur-f.t)*.45);
      this.stamp('round',f.x,f.y,.45,f.r*2,.6,f.r*2,f.gel?'#77bb2b':'#df9fbc',0,alpha);
      for(let i=0;i<5;i++) {
        const angle=i*Math.PI*.4+f.t*.2;
        this.stamp('smooth',f.x+Math.cos(angle)*f.r*.52,f.y+Math.sin(angle)*f.r*.52,3+i%2,17,7,14,f.gel?'#d4ff70':'#f2cad8',angle,alpha);
      }
      return;
    }
    if(f.sunlight) {
      const fade=Math.min(1,Math.max(0,(f.dur-f.t)*2));
      this.stampGlow('groundPatch',f.x,f.y,1,f.r*2,1,f.r*2,'#ff9b35',0,fade*.68);
      this.stampGlow('ring',f.x,f.y,2,f.r*2,4,f.r*2,'#ffc454',0,fade*.78);
      for(let n=0;n<5;n++) {
        const a=n*TAU/5+f.t*.32;
        this.stampGlow('smooth',f.x+Math.cos(a)*f.r*.42,f.y+Math.sin(a)*f.r*.42,34,9,66,9,'#ffcd67',0,.30*fade);
      }
      return;
    }
    if (f.hostile && this.mapId === 'hatchery') { this.sporeGround(f); return; }
    if (f.hostile) this.decal('crater', f.x, f.y, f.r * 2.3, f.x * .041 + f.y * .063, .7 * Math.min(1, Math.max(0, (f.dur - f.t) / .8)), '#b89070');
    if (!this.flames.add(f, light)) this.stamp('ring', f.x, f.y, 1.5, f.r * 2, 3.5, f.r * 2, '#ff8534', 0, .85);
  }

  private drawProjectile(b: ProjectileVisual, zoom: number, playerThread = false) {
    const { angle, length, width, trail } = projectileFrame(b, zoom);
    const edge = b.color ?? PROJECTILE_EDGE;
    const z = b.z ?? 17;
    if (b.scarab) {
      const ca=Math.cos(angle),sa=Math.sin(angle);
      const part=(shape:Shape,x:number,y:number,h:number,w:number,d:number,col:string,turn=0)=>
        this.stamp(shape,b.x+x*ca-y*sa,b.y+x*sa+y*ca,h,w,4,d,col,angle+turn);
      part('smooth',-1,0,6,18,14,'#287b7b');
      part('smooth',9,0,6,8,8,'#dfba60');
      part('block',-1,0,8.3,14,1.6,'#f3cf7d');
      for(const side of [-1,1]) for(const k of [-1,0,1])
        part('smooth',k*5,side*(7+Math.sin(this.animT*30+k)*1.1),4,6,2.6,'#b68c52',side*.55);
      return;
    }
    const depth = width * (b.shape === 'sphere' || b.shape === 'oval' ? .88 : .24);
    if (trail > 1) {
      const offset = (length * .7 + trail) / 2;
      this.stamp('spindle', b.x - Math.cos(angle) * offset, b.y - Math.sin(angle) * offset, z,
        trail + length * .2, depth * .4, width * .28, edge, angle, .55);
      // A short stitched centre segment follows the already-rendered trail.
      // Keep it inside that trail's silhouette; no extra glow or length.
      if (playerThread && trail > 10 && (b.shape === 'oval' || b.shape === 'spindle' || b.shape === 'sphere')) {
        const sewn = offset - trail * .18;
        this.stamp('spindle', b.x - Math.cos(angle) * sewn, b.y - Math.sin(angle) * sewn, z + .25,
          trail * .22, Math.max(.5, depth * .32), Math.max(.65, width * .17), '#fff1ca', angle, .65);
      }
    }
    this.stamp(b.shape, b.x, b.y, z, length, depth, width, edge, angle);
    this.stampGlow(b.shape, b.x, b.y, z + depth * .22 + .4,
      length * PROJECTILE_INNER, depth * PROJECTILE_INNER, width * PROJECTILE_INNER, PROJECTILE_CORE, angle, .94);
  }

  // Adapt only after sustained missed frame budgets, with hysteresis.
  samplePacing(dt:number,limit:number){
    if(!handheld || dt>.15)return;
    this.sampleSeconds+=dt;
    this.sampleFrames++;
    if(this.sampleSeconds<4)return;
    const ratio=this.sampleFrames/(this.sampleSeconds*limit);
    this.sampleFrames=this.sampleSeconds=0;
    const next=ratio<.86?Math.max(1,this.resolution-.15):ratio>.98?Math.min(1.3,this.resolution+.05):this.resolution;
    if(next===this.resolution)return;
    this.resolution=next;
    this.gl.setPixelRatio(Math.min(window.devicePixelRatio||1,next));
    this.gl.getDrawingBufferSize(this.outlineResolution);
  }

  render(g: Game) {
    this.viewZoom=g.cam.zoom;
    this.staticZoomStable=this.previousStaticZoom===this.viewZoom;
    this.previousStaticZoom=this.viewZoom;
    // A new raid can reuse the terrain. Never carry the previous fight's FX
    // (or its final frozen frame) into the new player's first frame.
    if (this.feedbackPlayer !== g.player || this.map !== g.map) {
      this.feedbackPlayer = g.player;
      this.bossVfx.reset();
      clearRicochetVfx(this.ricochetVfx);
      clearOrdnanceVfx(this.ordnanceVfx);
      this.decals.length = this.impacts.length = this.shards.length = 0;
      this.ghosts.length = this.lastEnemies.length = this.recentLines.length = 0;
      this.shake = this.hurtGlow = this.lastHurtT = 0;
      this.hitStopUntil = this.hitStopReady = 0;
    }
    if(g.map!==this.map) {
      this.removeTerrain(); this.map=g.map; this.terrain=createTerrain(g); this.scene.add(this.terrain);
      this.bedroomStatic=new WeakMap(); this.bedroomStageStatic=undefined;
      this.wheatWriter.clear();
      const ground = this.terrain.getObjectByName('terrain-ground');
      if (ground instanceof THREE.Mesh) this.roomLighting.bind(ground.material, true);
      this.scene.background = new THREE.Color(SCENE_BG[g.mapId] ?? SCENE_BG.island);
      const park = g.mapId==='playland' && !g.training;
      const bedroom=g.mapId==='bedroom';
      this.softFill.color.set(bedroom?'#e7e8ff':park?'#f5f2ff':'#fff6e7');
      this.softFill.groundColor.set(bedroom?'#9d7c8e':park?'#80939b':'#97839a');
      this.softFill.intensity = bedroom?1.59:park?1.63:1.94;
      this.keyLight.color.set(bedroom?'#e8edff':park?'#ffdab0':'#ffe4bb');
      this.keyLight.intensity = bedroom?2.05:park?2.06:1.62;
      this.keyLight.position.set(bedroom?-305:-435,park||bedroom?515:650,park||bedroom?-290:345);
    }
    this.frameDt = Math.min(.1, Math.max(0, g.realT - this.animT));
    this.animT = g.realT;
    if (g.mapId === 'playland') this.scenicRideT = this.scenicRideClock.sample(g.map, this.animT, !!this.bedroomReducedMotion?.matches);
    if (g.mapId === 'bedroom') this.bedroomBreath.value = this.bedroomReducedMotion?.matches ? 0 : bedroomBreath(this.animT);
    if (this.combatFeedback(g)) return; // D：顿帧期间保留上一帧画面，逻辑照常推进。
    this.roomLighting.update(g, this.frameDt);
    const center=this.screenToWorld(g,this.width/2,this.height/2);
    const hw=this.width/(2*g.cam.zoom),hh=this.height/(2*g.cam.zoom);
    const fogX=hw+90, fogY=hh/tilt+90;
    this.sightFog.update(g.map,g.player.x,g.player.y,{
      x:center.x-fogX,y:center.y-fogY,w:2*fogX,h:2*fogY,
    },this.frameDt,g.mode!=='demo' && (g.activeVehicle?.altitude ?? 0)<50);
    if (this.camera.right !== hw || this.camera.top !== hh) {
      this.camera.left = -hw; this.camera.right = hw;
      this.camera.top = hh; this.camera.bottom = -hh;
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.set(center.x,3677*tilt,center.y+3677*heightScale); this.camera.lookAt(center.x,0,center.y);
    for (const batch of this.batches.values()) batch.used = 0;
    for (const batch of this.gunBatches.values()) batch.used = 0;
    this.shadowUsed = 0;
    for (const marks of this.marks.values()) marks.used = 0;
    // Glow instances are rebuilt each frame, just like opaque scenery and actors.
    // Keeping the last frame's count leaves old lights behind when a boss moves.
    for (const batch of this.glowBatches.values()) batch.used = 0;
    this.bossRigs.beginFrame();
    this.mapId = g.mapId;
    this.beginDecals();
    const visible=(x:number,y:number,margin=100)=>Math.abs(x-center.x)<hw+margin && Math.abs(y-center.y)<hh/tilt+margin;
    if (g.mapId==='spool' && !g.training && g.map.wheatPlants) {
      const t=this.bedroomReducedMotion?.matches ? 0 : this.animT;
      // Preserve existing batches, colors and animation formula; only skip
      // repeated generic stamp setup once both actual buffers have room.
      if(!this.wheatWriter.metrics.enabled || !this.wheatWriter.append(g.map.wheatPlants,visible,t,
        this.batches.get('distantBlock|1|0'), this.batches.get('distantRound|1|0')))
        paintWheatVolume(g.map.wheatPlants,visible,t,(...args)=>this.stamp(...args));
    }
    if (g.mapId==='spool' && !g.training && g.map.w===2848)
      stampMillFlow(visible,this.bedroomReducedMotion?.matches ? 0 : this.animT,(...args)=>this.stamp(...args));
    const district = g.training ? undefined : getRaidDistrict(g.mapId);
    if(district && visible(district.x,district.y,district.margin)){
      const quiet=!!this.bedroomReducedMotion?.matches, world=g.worldInteractions, r=world?.reaction;
      const reaction=r?.point.id.startsWith('district-') ? {id:r.point.id,age:Math.max(0,g.realT-r.at)} : undefined;
      district.draw((shape,x,y,z,w,h,d,color,yaw=0,alpha=1,pitch=0,roll=0)=>
        this.stamp(shape==='cone'?'pine':shape==='pebble'?'bud':shape,x,y,z,w,h,d,color,yaw,alpha,pitch,roll),
        {t:quiet?0:this.animT,quiet,reaction,visited:id=>!!world?.hasVisited(id)});
    }
    const landmarkCue=g.mapId==='foundry' ? g.worldInteractions?.reaction : undefined;
    let bobbinElapsed=0;
    if (!g.training && g.mapId==='spool') {
      if (this.bobbinMap!==g.map || this.animT<this.bobbinOrigin) {
        this.bobbinMap=g.map; this.bobbinOrigin=this.animT;
      }
      bobbinElapsed=this.bobbinClock.sample(g.map,this.animT-this.bobbinOrigin,!!this.bedroomReducedMotion?.matches);
    }
    if (!g.training) drawLandmark(g.mapId,g.player.x,g.player.y,visible,(...args)=>this.stamp(...args),
      g.mapId==='airbase' && !this.bedroomReducedMotion?.matches ? this.animT : undefined,
      landmarkCue?.point.id===FOUNDRY_HALLMARK_CUE && !this.bedroomReducedMotion?.matches ? this.animT-landmarkCue.at : undefined,bobbinElapsed);
    if (g.mapId==='bedroom') this.bedroomStage(g,visible);
    for(const s of g.map.solids)if(s.kind!==DISTRICT_FIXTURE && s.kind!=='water' && visible(s.x,s.y,Math.max(s.w,s.h)+100))this.cover(s,g);
    for(const floor of g.map.floors)if(visible(floor.x+floor.w/2,floor.y+floor.h/2,Math.max(floor.w,floor.h))){
      this.house(floor,g);
      if(g.mode!=='demo' && floor.roofed && floor.doors?.length && g.player.x>=floor.x && g.player.y>=floor.y
        && g.player.x<=floor.x+floor.w && g.player.y<=floor.y+floor.h){
        const roomPart=(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw:number)=>
          this.stamp(shape,x,y,z,w,h,d,color,yaw);
        if(!stampThemedRoom(floor,g.mapId,roomPart,(x,y,z,w,h,color)=>
          this.stampGlow('smooth',x,y,z,w,h,w,color,0,.30)))
          (ART_PASS >= 13 ? stampR13RoomFixtures : showPlushRoomFixtures)(floor,g.mapId,roomPart);
      }
    }
    this.roomLighting.fixtures((kind,x,y,z,w,h,d,color,glow) => glow
      ? this.stampGlow(kind,x,y,z,w,h,d,color,0,.5) : this.stamp(kind,x,y,z,w,h,d,color));
    const chamber = g.mapId === 'desert' && g.mode !== 'demo' ? pyramidChamberAt(g.map, g.player.x, g.player.y) : undefined;
    if(g.map.seascape){
      for(const bridge of g.map.seascape.bridges)if(visible(bridge.x,bridge.y,bridge.len!/2+90))this.lowPolyProp(bridge);
      for(const boat of g.map.seascape.boats)if(visible(boat.x,boat.y,115))this.lowPolyProp(boat);
    }
    // Plush Black Sail: all parts reuse the existing pooled felt geometry.
    const ship=g.pirateShip;
    if(ship && ship.sunk<1) {
      const {x,y,sunk,heading}=ship;
      const shipCos=Math.cos(heading),shipSin=Math.sin(heading);
      if(visible(x,y,290)) {
        const frames = {
          stern: blackSailMotion('stern',sunk,this.animT), bow: blackSailMotion('bow',sunk,this.animT),
          rig: blackSailMotion('rig',sunk,this.animT), wake: blackSailMotion('wake',sunk,this.animT),
        };
        for (const id of ['stern','bow','rig','wake'] as const) {
          const q=frames[id];
          this.blackSailRot[id].setFromEuler(this.fragmentEuler.set(0,-(heading+q.yaw),q.roll));
        }
        stampBlackSail((kind,dx,dy,z,w,h,d,color,yaw=0,pitch=0,roll=0,section?:BlackSailSection) => {
          const part=section??(dx<0?'stern':'bow'), frame=frames[part];
          if(frame.alpha<=.06)return;
          const rotation=this.blackSailRot[part], hinge=part==='rig'?31:14;
          const v=this.fragmentOffset.set(dx,z-hinge,dy).applyQuaternion(rotation);
          this.stamp(kind,x+frame.x*shipCos-frame.y*shipSin+v.x,y+frame.x*shipSin+frame.y*shipCos+v.z,z===0&&part==='wake'?0:frame.z+v.y+hinge,
            w,h,d,color,yaw,frame.alpha,pitch,roll,rotation);
        }, this.animT, this.viewZoom);
        if(ship.hp<=0) this.blackSailBreakupFoam(x,y,sunk);
        else if(ship.seen || ship.hp<ship.maxHp) {
          const f=ship.hp/ship.maxHp, bob=frames.bow.z;
          this.stamp('plushPanel',x,y-7,193+bob,112,9,7,'#ffdfb0',0,1);
          this.stamp('plushPanel',x,y-5,193+bob,106,7,5,'#34263d',0,1);
          if(f>0)this.stamp('plushPanel',x-51*(1-f),y-3,193+bob,102*f,5,4,'#ff876b',0,1);
        }
      }
      const puff=ship.puff;
      if(puff && !g.ended){
        const t=Math.max(0,Math.min(1,1-puff.left/puff.duration));
        this.stamp('round',puff.x,puff.y,2,108,2,108,'#fe7145',0,.25);
        for(let i=0;i<18;i++){
          const a=i*TAU/18;
          this.stamp('round',puff.x+54*Math.cos(a),puff.y+54*Math.sin(a),4,10,5,10,i/18<t?'#fff3c2':'#ff8145');
        }
        const px=puff.originX*(1-t)+puff.x*t,py=puff.originY*(1-t)+puff.y*t,z=46*(1-t)+112*Math.sin(t*Math.PI)+6;
        this.stamp('round',px,py,z,24,24,24,'#ff8145');
        this.stamp('round',px,py,z+9,16,10,17,'#fff3c2');
      }
    }
    const harborCue=g.mapId==='harbor' ? g.worldInteractions?.reaction : undefined;
    const harborAge=harborCue?.point.id===HARBOR_GARLAND_CUE
      ? this.bedroomReducedMotion?.matches ? .98 : this.animT-harborCue.at : -1;
    const saddleCue=!g.training && !g.ended && g.mode==='raid' && g.mapId==='desert' &&
      !this.bedroomReducedMotion?.matches ? g.worldInteractions?.reaction : undefined;
    const saddleBellAge=saddleCue?.point.id==='camel' ? this.animT-saddleCue.at : -1;
    const wishCue=!g.training && !g.ended && g.mode==='raid' && g.mapId==='playland' &&
      !this.bedroomReducedMotion?.matches ? g.worldInteractions?.reaction : undefined;
    const wishButtonAge=wishCue?.point.id==='wishing-pool' ? this.animT-wishCue.at : -1;
    for (const prop of g.map.props) {
      const inside = belongsToPyramidChamber(prop, chamber);
      if (inside && prop.kind === 'pyramid_plush' && prop.solid === false) continue;
      if (prop.kind === 'park_ghost_portal' && this.openHaunt(g)) continue;
      if (prop.kind.startsWith('bedroom_')) {
        if(!visible(prop.x,prop.y,245*prop.scale)) continue;
        const bed=prop.kind==='bedroom_bed', desk=prop.kind==='bedroom_desk';
        const fir=prop.kind==='bedroom_xmas_tree', train=prop.kind==='bedroom_toy_train';
        const p=g.player, under=(bed||desk) &&
          Math.abs(p.x-prop.x)<(bed?151:126) && Math.abs(p.y-prop.y)<(bed?113:90);
        this.actorAlpha=!under && this.behindPlayer(g,prop.x,prop.y,
          (bed?310:desk?240:train?230:fir?172:160)*prop.scale,(bed?208:desk||fir?160:train?62:126)*prop.scale,
          (bed?110:fir?220:prop.kind==='bedroom_bunny'?146:train?74:94)*prop.scale)?.30:1;
        this.bedroomProp(prop,under);
        this.actorAlpha=1;
        continue;
      }
      let footprint = this.propFootprints.get(prop);
      if (!footprint) {
        footprint = staticPropFootprint(prop);
        if (g.mapId === 'island' && !g.training && prop.kind === 'billboard' && prop.x === 2265 && prop.y === 960)
          footprint = { ...footprint, height: 126 * prop.scale, margin: footprint.margin + 56 };
        this.propFootprints.set(prop, footprint);
      }
      if (!visible(prop.x, prop.y, footprint.margin)) continue;
      const lowFarmland=prop.kind==='mill_branch_rice' || prop.kind==='mill_branch_rows' || prop.kind==='mill_branch_culvert';
      const broadCover = !lowFarmland && !prop.railLoop && prop.kind !== 'pyramid_portal' && prop.kind !== 'hatchery_rose_garden' && this.behindPlayer(g, prop.x, prop.y,
        footprint.width, footprint.depth, footprint.height);
      const carouselSideClear = broadCover && g.mapId === 'playland' && prop.kind === 'plush_carousel' &&
        prop.rot === 0 && !g.activeVehicle && !carouselCanCoverX(g.player.x-prop.x,prop.scale,g.player.r);
      const harborFrontClear = broadCover && g.mapId==='harbor' &&
        this.harborParkedPickupCannotCover(g,prop);
      this.actorAlpha = broadCover && !carouselSideClear && !harborFrontClear ? .22 : 1;
      const postAlpha = g.mapId==='island' &&
        this.behindPlayer(g, prop.x, prop.y, 58, 24, 78) ? .23 : 1;
      if (g.mapId !== 'island' || g.training ||
          !townPostProp(prop, (s,u,v,z,w,h,d,tint,yaw=0,pitch=0,roll=0)=>
            this.stamp(s,prop.x+u,prop.y+v,z,w,h,d,tint,yaw,postAlpha,pitch,roll))) {
        if (g.mapId !== 'island' || g.training || !townFountain(prop, this.animT,
          (s,u,v,z,w,h,d,tint,yaw=0,alpha=1,pitch=0,roll=0)=>
            this.stamp(s,prop.x+u*prop.scale,prop.y+v*prop.scale,z*prop.scale,w*prop.scale,h*prop.scale,d*prop.scale,tint,yaw,alpha*this.actorAlpha,pitch,roll)))
          this.lowPolyProp(prop, undefined, inside, undefined, false, harborAge, saddleBellAge, wishButtonAge,
            prop.kind === 'reef_survey_lamp' && !!g.worldInteractions?.hasVisited(REEF_BEACON),
            prop.kind.startsWith('mill_branch_') ? millPhase(g.map) : 0);
      }
      this.actorAlpha = 1;
    }
    const hover = this.plushHover.update(g.activeVehicle, this.frameDt);
    for (const v of g.vehicles) {
      for (const part of v.wreck?.fragments ?? []) {
        if (visible(part.x, part.y, 195)) this.vehicleFragment(v.kind, part);
      }
      const owner = v.airstrike ? this.airstrikeOwner(g, v) : '';
      if (!visible(v.x, v.y, 215)) continue;
      if (v.airstrike && owner === 'foundryBoss') { this.slagDrone(v); continue; }
      if (v.airstrike && owner === 'ironGuard') { this.armoredTransport(v); continue; }
      if (v.airstrike && owner === 'broodQueen') {
        // 孵化场的“孢子云”投放者画成一团飞行孢子囊，而不是战斗机（判定不变）。
        const z = v.altitude;
        this.stamp('round', v.x + 6, v.y + 8, .3, 54, 1, 40, '#1b1d17', 0, .35);
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 + this.animT * 1.4;
          const bob = Math.sin(this.animT * 5 + k) * 3;
          this.stamp('round', v.x + Math.cos(a) * 14, v.y + Math.sin(a) * 10, z + bob, 20, 18, 20, k % 2 ? '#6f7f3a' : '#8a9a48');
        }
        this.stamp('round', v.x, v.y, z + 6, 26, 24, 26, '#9fb050');
        this.stampGlow('round', v.x, v.y, z + 8, 18, 14, 18, '#c8f07a', 0, .6);
        continue;
      }
      const def = VEHICLES[v.kind];
      const facing = v.kind === 'howitzer' || v.kind === 'gunshipHelicopter' ? v.aim : v.heading;
      const rotation = facing + (def.movement === 'air' ? Math.PI / 2 : Math.PI);
      this.lowPolyProp({ kind: VEHICLE_MODEL[v.kind], x: v.x, y: v.y, rot: rotation, scale: 1,
        paint: v.wreck ? '#504a43' : v.paint }, v, false, v === g.activeVehicle ? hover : undefined);
      if (v.wreck) this.vehicleFire(v.x, v.y, v.altitude + (def.movement === 'air' ? 22 : 25), v.kind === 'transport' ? 1.32 : 1);
      if (v === g.nearVehicle || v === g.activeVehicle) {
        this.stampGlow('ring', v.x, v.y, 2, def.radius * 2.36, 3, def.radius * 2.36, '#ffdb74', 0, .72);
      }
    }
    for (const drone of g.rangeDrones) {
      if (drone.reset > 0 || !visible(drone.x, drone.y, 170)) continue;
      const rotation = drone.heading + Math.PI / 2;
      this.stamp('fighterHull', drone.x, drone.y, drone.altitude, .36, .5, .36, '#de884b', rotation);
      this.stamp('fighterWing', drone.x, drone.y, drone.altitude - 1, .36, .5, .36, '#c77949', rotation);
      this.stampGlow('round', drone.x, drone.y, drone.altitude + 3, 7, 4, 7, '#ffdd83', 0, .9);
    }
    for (const bomb of g.rangeBombs) {
      if (bomb.napalm && this.mapId === 'hatchery') {
        if (visible(bomb.x, bomb.y, 155)) {
          this.stamp('round', bomb.x, bomb.y, bomb.z, 13, 13, 13, '#8a9a48');
          this.stampGlow('round', bomb.x, bomb.y, bomb.z, 9, 9, 9, '#c8f07a', 0, .7);
          this.stamp('ring', bomb.x, bomb.y, 2, 34, 3, 34, '#9bd65a');
        }
        continue;
      }
      if (visible(bomb.x, bomb.y, 155))
        this.stamp('ring', bomb.x, bomb.y, 2, 34, 3, 34, PROJECTILE_CORE);
    }
    const stages = g.map.gauntlet;
    if (stages) stampTrialWay((...args)=>this.stamp(...args),g.gauntletStage,visible,this.viewZoom);
    if (g.mode !== 'demo' && stages) for (let i = 0; i < stages.length - 1; i++) {
      const { x, y } = stages[i].entrance;
      if (!visible(x, y)) continue;
      const open = i <= g.gauntletStage;
      for (const side of [-1, 1]) {
        const lx = x + side * 68, ly = y - 27;
        this.stamp('block', lx, ly, 6, 15, 12, 15, '#484240');
        this.stamp('block', lx, ly, 14, 12, 5, 12, open ? '#4cb486' : '#d65044');
        this.stampGlow('block', lx, ly, 17, 10, 4, 10, open ? '#68ffae' : '#ff6352', 0, .85);
      }
    }
    const entrance = stages?.[g.gauntletStage]?.entrance;
    if (g.mode !== 'demo' && entrance && visible(entrance.x, entrance.y)) {
      const { x, y } = entrance;
      const pulse = .74 + .18 * Math.sin(this.animT * 5);
      this.stamp('ring', x, y, 1.5, 50, 4, 50, '#ffd467', 0, pulse);
      for (const side of [-1, 1]) {
        this.stamp('block', x + side * 6, y, 3, 17, 2, 4, '#fff0aa', side * Math.PI / 4, pulse);
      }
    }
    for (const pad of g.map.pads) {
      const x = pad.x + pad.w / 2, y = pad.y + pad.h / 2;
      if (pad.type !== 'field' || !visible(x, y, Math.max(pad.w, pad.h) / 2)) continue;
      for (const row of fieldRows(pad))
        this.stamp('block', x, row, 1.8, pad.w - FIELD_INSET * 2, 3.6, 9, '#785837');
    }
    const bloomDecor = g.mapId === 'island' || g.mapId === 'hatchery' || g.mapId === 'spool';
    if (this.decorSource !== g.map.decor || this.decorCount !== g.map.decor.length || this.decorBlooms !== bloomDecor) {
      this.decorSource = g.map.decor;
      this.decorCount = g.map.decor.length;
      this.decorBlooms = bloomDecor;
      // Map construction is finished before rendering. Preserve paint order.
      this.crops = g.map.decor.filter(crop => crop.t === 4 || bloomDecor && isBloomDecor(crop));
    }
    for (const crop of this.crops) {
      if (!visible(crop.x,crop.y,18)) continue;
      if (crop.t !== 4) {
        const size=Math.max(crop.s,4);
        for(let i=-1;i<=1;i++)
          this.stamp('crown',crop.x+i*3,crop.y,3+size*.65,size*.7,size*2.2,size*.7,i===0?'#a6b65b':'#648e52',crop.rot+i*.36);
        if (crop.t!==0 && crop.s>=2) for(let n=0;n<3;n++) {
          const angle=crop.rot+n*Math.PI*2/3;
          const x=crop.x+Math.cos(angle)*4, y=crop.y+Math.sin(angle)*4;
          this.stamp('smooth',x,y,8+size*1.15,size*1.17,3.5,size*1.17,
            ['#ef97bb','#f5d97e','#fff0ce','#bc91da'][crop.c%4],angle);
        }
      }
      if (crop.t!==4) continue;
      const { x, y, s, c, rot } = crop;
      this.stamp('crown', x, y, s * 1.1 + 3, s * 1.8, s * 2.25, s * 1.45, c % 2 ? '#75974c' : '#9ba751', rot);
      this.stamp('crown', x, y, s * 1.85 + 3, s * .9, s * 1.5, s * .85, c === 3 ? '#d1af59' : '#aab563', rot + .7);
    }
    this.staticTrees.beginFrame(g.map);
    const treeDraw=(...args:Parameters<typeof this.stamp>)=>this.stamp(...args);
    for(const t of g.map.trees) {
      if(!visible(t.x,t.y,t.r*4))continue;
      this.softShadow(t.x, t.y, t.r * 2.6, t.r * 2.3, .34);
      const clear=g.mode!=='demo' && Math.abs(t.x-g.player.x)<t.r+12 && t.y>=g.player.y-t.r && t.y-g.player.y<3*t.r;
      const hidden=t.kind==='palm' && !!g.map.seascape && this.behindPlayer(g,t.x,t.y,4.1*t.r,1.85*t.r,3.1*t.r);
      this.staticTrees.draw(this.batches,treeDraw,t,g.mapId,g.map.w,!!g.map.seascape,clear,hidden,this.actorAlpha,handheld,this.viewZoom,this.staticCacheMetrics.enabled);
    }
    for(const e of g.extracts) {
      if (ART_PASS >= 12 && !g.training && g.mode !== 'demo' && visible(e.x,e.y,Math.max(100,e.r+16))) {
        const onHelipad = g.map.pads.some(pad => pad.type === 'helipad'
          && e.x >= pad.x - 20 && e.x <= pad.x + pad.w + 20 && e.y >= pad.y - 20 && e.y <= pad.y + pad.h + 20);
        stampExtractionR12((...args)=>this.stamp(...args),g.mapId,e.x,e.y,e.r,g.exZone===e,
          g.exZone===e ? g.exProg/EXTRACT_TIME : 0,g.mapId==='bedroom'||g.mapId==='mausoleum',onHelipad);
      }
      if ((g.mapId === 'bedroom' || g.mapId === 'mausoleum') && !g.training) {
        if (visible(e.x, e.y, 190)) stampBedroomTunnel(
          (...args) => this.stamp(...args), (...args) => this.stampGlow(...args),
          e.x, e.y, e.r, e.id, g.realT, g.exZone === e ? g.exProg / EXTRACT_TIME : 0, g.mapId === 'mausoleum');
        continue;
      }
      this.stamp('ring',e.x,e.y,1,e.r*2,6,e.r*2,'#79f6aa');
      const pulse=.45+.48*((g.realT*.65)%1);
      this.stamp('ring',e.x,e.y,1.25,e.r*2*pulse,4,e.r*2*pulse,'#b5ffce');
    }
    // --- 空军基地首领的地面预警：航线、落点、地雷与冰墙 ---
    for(const e of g.enemies) {
      if(e.dead)continue;
      if(e.catFight && !g.ended && visible(e.catFight.x,e.catFight.y,e.catFight.range+135)) this.cookieCatFight(e.catFight);
      // Ground silhouettes and progress are projected by drawSignatureFx.
      // These raised motes only embellish the moving rim / launch, never its radius.
      if(e.heatWave && !g.ended) {
        const {x,y,r}=e.heatWave;
        const count=Math.min(32,Math.ceil(r/8));
        for(let i=0;i<count;i++){
          const a=i/count*TAU+r*.004, phase=Math.sin(i*2.4+r*.041);
          this.stampGlow('round',x+r*Math.cos(a),y+r*Math.sin(a),9+phase*4,7,11+phase*6,7,
            i%3?'#ff8644':'#ffd57a',a,.76);
        }
      }
      if(e.teddyPounce && !g.ended && e.teddyPounce.stage==='air') {
        const {sx,sy,t,duration}=e.teddyPounce;
        const k=t/duration;
        for(let i=0;i<7;i++){
          const a=i*2.4, d=22+k*29;
          this.stamp('smooth',sx+d*Math.cos(a),sy+d*Math.sin(a),5+12*Math.sin(k*Math.PI),
            9,8,7,i%2?'#f8dfa9':'#ffbe96',a,1-k);
        }
      }
      if(e.teddyParade && !g.ended) {
        const {pads,t,next}=e.teddyParade;
        for(let i=next;i<pads.length;i++){
          const {x,y}=pads[i], lit=t>=i*.23, urgent=i===next && t>=.79+i*.69;
          const color=urgent?'#ff956f':lit?'#ffe394':'#b98693';
          this.stamp('ring',x,y,1.3,128,4,128,color,0,lit?.86:.38);
          this.stampGlow('groundPatch',x,y,1.5,116,1,116,color,0,urgent?.45:.18);
          for(let n=0;n<=i;n++) this.stamp('smooth',x+(n-i*.5)*14,y-26,5,11,8,11,color);
          this.stamp('smooth',x,y+9,4,31,5,24,color,0,lit?.73:.36);
          for(let n=-1;n<=1;n++)this.stamp('smooth',x+n*12,y-6+Math.abs(n)*3,4,10,5,11,color,0,lit?.73:.36);
        }
      }
      if(e.special!=='newWind')continue;
      const enc=e.def.encounter;
      const phase=enc?.phases[e.skillPhase];
      const progress=phase&&phase.windup>0?Math.max(0,Math.min(1,1-e.specialT/phase.windup)):0;
      const kind=e.castSkill?SKILL_BASE[e.castSkill]??e.castSkill:null;
      if(e.lines.length) {
        const rec=this.recentLines.find(r=>r.e===e);
        if(rec) rec.lines=e.lines; else { this.recentLines.push({e,lines:e.lines}); if(this.recentLines.length>8) this.recentLines.shift(); }
      }
      if (e.castSkill && BOSS_SIGNATURE_COLORS[e.castSkill]) continue;
      this.newMoveTelegraph(e,progress);
      // Line underlays are projected once in drawSignatureFx, even for air-tied casts.
      if(kind==='scan') {
        // 雷达扇形随蓄力扫过，蓝线扫到谁谁被锁定。
        const beamA=e.scanA+progress*2.4;
        const range=e.scanR;
        for(let k=0;k<3;k++) {
          const a=beamA-k*.05;
          this.stampGlow('block',e.x+Math.cos(a)*range/2,e.y+Math.sin(a)*range/2,3,range,4+k*3,4+k*3,'#4ad1ff',a,.42-k*.12);
        }
        this.stampGlow('disc',e.x,e.y,4,46,8,46,'#7fd8ef',beamA,.5);
      }
      if(kind==='icewall') {
        for(const line of e.lines) {
          const len=Math.hypot(line.x1-line.x0,line.y1-line.y0);
          const ang=Math.atan2(line.y1-line.y0,line.x1-line.x0);
          this.stamp('block',(line.x0+line.x1)/2,(line.y0+line.y1)/2,10,len,line.w,line.w,'#a8e4f5',ang,.3);
        }
      }
      const markStyle=this.mineStyle();
      for(const mark of e.marks) {
        const pulse=.5+.5*Math.sin(g.realT*9+mark.x);
        // 布雷落点：按战区换色（船长深海蓝+黄铜、鸭后草褐+蛋巢），落点贴花随蓄力显形。
        const ring=!mark.mine?'#ffb37a':markStyle==='anchor'?'#d7a64a':markStyle==='egg'?'#c9b67a':'#9fe6ff';
        const glow=!mark.mine?'#ff9c61':markStyle==='anchor'?'#3d8fc4':markStyle==='egg'?'#a7c75a':'#4ad1ff';
        this.stamp('ring',mark.x,mark.y,1.2,(mark.radius??30)*2,4,(mark.radius??30)*2,ring,0,.54+.42*progress);
        // 原来用 'disc'（竖立圆柱）画地面光斑，45° 下会变成矩形；改为压扁的球。
        this.stampGlow('round',mark.x,mark.y,1.4,26+pulse*10,2,26+pulse*10,glow,0,.18+pulse*.16);
        if(mark.mine&&markStyle!=='frost')this.decal(markStyle==='anchor'?'anchor':'nest',mark.x,mark.y,56,mark.x*.13,.25+.55*progress);
      }
    }
    for(const w of g.icewalls) {
      if(w.dead)continue;
      const h=Math.max(30,w.hp*.55);
      this.stamp('crown',w.x,w.y,h*.6,w.r*2.4,h*1.6,w.r*2.4,'#bfe8f5',w.x*.37,.85);
      this.stamp('crown',w.x,w.y,h*1.05,w.r*1.5,h*.7,w.r*1.5,'#e8f8ff',w.x*.37+.6,.9);
      this.stamp('ring',w.x,w.y,1,w.r*2.6,3,w.r*2.6,'#d7f4ff',0,.4);
      if(w.hp<60 && Math.abs(w.x-center.x)*this.viewZoom<this.width*.5+70 &&
        Math.abs(w.y-center.y)*this.viewZoom*tilt<this.height*.5+125) {
        // Seat the felt split against the front of the same tapered pear surface.
        // Keep its original crown batch, outline and opacity. HP is read-only.
        const critical=w.hp<=20;
        const front=(x:number,z:number)=>{
          const v=(z-h*.6)/(h*1.6);
          const r=w.r*2.4*Math.sqrt(.25-v*v)*(1-.58*v);
          return Math.sqrt(Math.max(0,r*r-x*x));
        };
        const seam=(ax:number,az:number,bx:number,bz:number,width:number,ink:string)=>{
          ax*=w.r;bx*=w.r;az*=h;bz*=h;
          const ay=front(ax,az),by=front(bx,bz),dx=bx-ax,dy=by-ay,dz=bz-az;
          const len=Math.hypot(dx,dy,dz);
          this.stamp('crown',w.x+(ax+bx)*.5,w.y+(ay+by)*.5,(az+bz)*.5,
            width,len*1.23,3.2,ink,0,.85,Math.atan2(dy,dz),-Math.asin(dx/len));
        };
        const ink=critical?'#2d5971':'#48738a';
        seam(-.12,.51,.15,.72,critical?3.5:2.8,ink);
        seam(.15,.72,-.2,.96,critical?3.25:2.7,ink);
        if(critical) {
          seam(.17,.20,-.12,.51,3.15,ink);
          seam(-.12,.51,-.47,.64,2.15,'#668c9f');
        }
      }
    }
    const mineStyle=this.mineStyle();
    for(const m of g.mines) {
      const armed=m.arm<=0;
      const pulse=armed?.5+.5*Math.sin(g.realT*8+m.x):.25;
      if(mineStyle==='anchor') {
        // 锚雷：黄铜锚印 + 深海蓝雷体 + 触角。
        this.decal('anchor',m.x,m.y,62,m.x*.13,.9);
        this.stamp('drum',m.x,m.y,6,17,10,17,'#22445c');
        this.stamp('round',m.x,m.y,12,12,7,12,'#d7a64a');
        for(let k=0;k<4;k++){const a=k*TAU/4+.4;this.stamp('block',m.x+Math.cos(a)*9,m.y+Math.sin(a)*9,12,6,2,2,'#d7a64a',a);}
        this.mineZone(m.x,m.y,m.r,armed,pulse,'#3d8fc4');
      } else if(mineStyle==='egg') {
        // 蛋雷：蛋巢 + 带斑点的蛋，武装后蛋壳发绿光。
        this.decal('nest',m.x,m.y,54,m.x*.13,.9);
        this.stamp('round',m.x,m.y,9,14,17,12,'#efe6c8');
        this.stamp('round',m.x+3,m.y-2,13,3,3,3,'#8a7a4a');
        this.stamp('round',m.x-3,m.y+1,8,3,3,3,'#8a7a4a');
        this.mineZone(m.x,m.y,m.r,armed,pulse,'#a7c75a');
      } else {
        this.stamp('drum',m.x,m.y,6,16,10,16,'#4d6a78');
        this.mineZone(m.x,m.y,m.r,armed,pulse,'#4ad1ff');
      }
    }
    if (g.mapId === 'playland' && g.mode === 'raid' && !g.training && visible(SCREW_TRAY.x,SCREW_TRAY.y,90)) {
      const {x,y}=SCREW_TRAY, elapsed=g.workshopMagnetAt === undefined ? -1 : g.realT-g.workshopMagnetAt;
      this.stamp('smooth',x,y+1,2,47,4,31,'#695567');
      this.stamp('smooth',x,y,4,44,5,29,'#af8f8a');
      this.stamp('smooth',x,y,5,36,2.5,22,'#595e70');
      for(let i=0;i<3;i++) {
        const a=screwPose(i,elapsed,!!this.bedroomReducedMotion?.matches);
        this.stamp('block',a.x,a.y,a.z,13,2.8,4.6,SCREW_COLORS[i],a.yaw);
        this.stamp('drum',a.x-3.2,a.y,a.z+.5,8,3.4,8,SCREW_COLORS[i],a.yaw);
        this.stamp('block',a.x-3.2,a.y,a.z+2.4,5.3,.8,1.1,'#4b4b50',a.yaw);
      }
    }
    for(const c of g.containers) {
      const m=c.body?bossKeepsake(c.etype):undefined;
      if(m&&!this.bossMementoBirth.has(c))this.bossMementoBirth.set(c,this.animT);
      if(!visible(c.x,c.y))continue;
      if(c.body) {
        if (m) {
          this.softShadow(c.x,c.y,78,58,.45);
          const settle=bossKeepsakeSettle(this.animT-(this.bossMementoBirth.get(c)??this.animT),this.bedroomReducedMotion?.matches);
          for(const [shape,x,y,z,w,h,d,col,yaw,pitch] of m.parts)
            this.stamp(shape,c.x+x,c.y+y,z+settle.lift+x*settle.roll,w,h,d,col,yaw,1,(pitch??0)+settle.roll);
        } else this.corpseDuck(c,1);
        if(g.nearC===c)this.stamp('ring',c.x,c.y,1,c.w+14,4,c.h+14,'#ffdd74');
        continue;
      }
      const h=Math.min(28,c.h*.65);
      // Loot, equipment and containers stay opaque; only their separate ground shadow fades.
      this.actorAlpha = 1;
      const boxStamp = (shape:Shape,x:number,y:number,z:number,w:number,height:number,d:number,color:string,
        angle=0,alpha=1,pitch=0,roll=0) => this.stampLayer(shape,x,y,z,w,height,d,color,3,angle,alpha,pitch,roll);
      this.stamp('round', c.x + 1.5, c.y + 1.8, .5, c.w * 1.17, .6, c.h * 1.13, '#393630', 0, .38);
      this.softShadow(c.x, c.y, c.w * 1.5, c.h * 1.45, .45);
      if(c.type==='treasure_chest') {
        (ART_PASS >= 8 ? stampR8Loot : stitchLoot)(boxStamp,c.type,c.x,c.y,c.w,c.h,h,c.open>0);
      } else if(c.type==='safe') {
        const front = c.y + c.h / 2;
        boxStamp('block', c.x, c.y, h * .55, c.w, h, c.h, LOOT_BOX_FINISH.trim);
        boxStamp('block', c.x, c.y, h + 1, c.w + 1.5, 3, c.h, '#ab784d');
        boxStamp('block', c.x, front + .5, h * .54, c.w * .85, h * .82, 1.6, '#353f40');
        boxStamp('drum', c.x + c.w * .03, front + 1.8, h * .58, 10, 2, 10, '#9ba7a0', 0, 1, Math.PI / 2);
        boxStamp('drum', c.x + c.w * .03, front + 3, h * .58, 6, 1, 6, '#39474a', 0, 1, Math.PI / 2);
        boxStamp('block', c.x + c.w * .24, front + 1.8, h * .53, 3.3, 9, 2, '#d1a768');
        boxStamp('block', c.x - c.w * .4, front + 1, h * .54, 3.2, h * .51, 2, '#75848a');
        if(g.nearC===c)this.stampGlow('disc',c.x,c.y,1.5,c.w*1.4,4,c.h*1.4,'#9fe6ff',0,.3);
      } else if(c.type==='coin_pile') {
        const piles = [[-.29, .14, 3], [.02, .29, 4], [.31, .08, 2], [-.17, -.22, 2], [.19, -.28, 3], [.02, -.01, 5]];
        for (const [dx, dy, count] of piles) {
          const px = c.x + dx * c.w, py = c.y + dy * c.h;
          const remaining = c.open > 0 ? Math.min(count, 1) : count;
          for (let coin = 0; coin < remaining; coin++) {
            boxStamp('drum', px + coin % 2, py, 1 + coin * 2, 9, 2, 9, coin % 2 ? '#b57921' : '#edb840');
          }
          boxStamp('drum', px, py, remaining * 2 + .2, 7, .8, 7, '#f8d866');
        }
      } else if(c.type==='vending') {
        this.vendingMachine(c.x, c.y, c.w, c.h, 46, 0, 1, true);
      } else if(c.type==='pc'||c.type==='desktop'||c.type==='laptop') {
        if (c.type === 'pc') {
          const front = c.y + c.h * .46;
          boxStamp('block', c.x, c.y, h * .62, c.w * .8, h * 1.15, c.h * .92, '#293238');
          boxStamp('block', c.x, c.y, h * 1.2, c.w * .72, 2, c.h * .82, '#624b3b');
          for (const z of [.31, .43, .55]) boxStamp('block', c.x, front + .3, h * z, c.w * .56, 1.2, .7, '#77848a');
          this.stampGlow('disc', c.x - c.w * .2, front + .8, h * .88, 3.5, 3.5, 3.5, '#6dff9e', 0, .8);
          boxStamp('block', c.x + c.w * .13, front + .5, h * .9, c.w * .24, 1.3, .8, '#d0a274');
          boxStamp('block', c.x, c.y + c.h * .3, h * 1.26, c.w * .35, 1.3, 2, '#d0a274');
        } else if (c.type === 'desktop') {
          const screen = c.y - c.h * .14;
          boxStamp('block', c.x, c.y - c.h * .28, h * .55, c.w * .9, h * .85, c.h * .28, '#253138');
          boxStamp('block', c.x, screen + .65, h * .63, c.w * .75, h * .59, 1.4, '#376474');
          this.stampGlow('disc', c.x, screen + .6, h * .7, c.w * .45, 3.5, 2, '#9fe6ff', 0, .3);
          boxStamp('block', c.x, c.y + c.h * .3, h * .3, c.w * .86, 2.5, c.h * .32, '#5b4738');
          boxStamp('block', c.x, c.y + c.h * .3, h * .36, c.w * .6, 1.4, c.h * .18, '#8a9b9c');
          boxStamp('block', c.x - c.w * .14, screen + 1.4, h * .71, c.w * .25, 1.4, .65, '#91c7c9');
          boxStamp('block', c.x + c.w * .28, c.y + c.h * .39, h * .37, 3, 1, 2, '#d0a274');
        } else {
          boxStamp('block', c.x, c.y + c.h * .16, h * .28, c.w * .95, 2, c.h * .7, '#564639');
          boxStamp('block', c.x, c.y - c.h * .18, h * .42, c.w * .9, 2.2, c.h * .5, '#242a2f', 0, 1, -.55);
          boxStamp('block', c.x, c.y - c.h * .14, h * .52, c.w * .78, 1.6, c.h * .4, '#4a7d90', 0, 1, -.55);
          this.stampGlow('disc', c.x, c.y - c.h * .3, h * .5, c.w * .48, 4, c.h * .2, '#9fe6ff', 0, .3);
          boxStamp('block', c.x, c.y + c.h * .24, h * .34, c.w * .66, 1.2, c.h * .15, '#7d8d92');
          boxStamp('block', c.x, c.y + c.h * .41, h * .35, c.w * .2, 1, 2, '#d0a274');
        }
      } else {
        const kind = c.type==='medbox' || c.type==='duffel' || c.type==='weaponcase' || c.type==='toolbox' ? c.type : 'crate';
        (ART_PASS >= 8 ? stampR8Loot : stitchLoot)(boxStamp,kind,c.x,c.y,c.w,c.h,h,c.open>0);
      }
      if(g.nearC===c)this.stamp('ring',c.x,c.y,1,c.w+14,4,c.h+14,'#ffdd74');
      this.actorAlpha=1;
    }
    const p=g.player;
    const celebrating = g.outcome === 'extract' && !g.endSent;
    const onFootCelebration = celebrating ? {time:g.endT,height:0} : undefined;
    const celebration = celebrating ? {
      time: g.endT,
      height: g.activeVehicle ? VEHICLES[g.activeVehicle.kind].height + g.activeVehicle.altitude : 0,
    } : undefined;
    if(g.mode!=='demo' && !p.dead && (!g.activeVehicle || celebration)) {
      // 恢复三名角色的原版配色：小黄亮黄、铁头灰绿重甲、快羽淡蓝。
      const colors = p.character.id==='scout'?['#addee0','#496e73']:p.character.id==='tank'?['#c1c4ae','#58604b']:p.character.id==='duck'?['#ffd453','#626f4e']:[p.character.feathers[0],p.character.feathers[1]];
      const held = p.weapons[p.cur];
      // 毛绒风格不描边
      const angle = celebration ? Math.PI / 2 : p.aim;
      const armed = !!held && !g.ended;
      const playerSpeed = Math.hypot(p.vx, p.vy);
      const playerExtracting = !celebration && !!g.exZone && g.exProg > 0 && !g.ended && !g.activeVehicle
        && playerSpeed < 45 && p.rollT <= 0 && p.kick <= .14 && p.healT <= 0 && (!held || held.reloadT <= 0)
        ? { time: g.exProg, progress: Math.min(1, g.exProg / 6) }
        : undefined;
      if (!g.activeVehicle) this.softShadow(p.x, p.y, p.r * 2.7, p.r * 2.3, .4);
      this.bird(p.x,p.y,p.r,angle,colors[0],colors[1],armed,celebration ? 0 : p.walk,false,false,false,false,undefined,p.character.id,held?.def.id,held?.mods,{
        key:p, vx:celebration ? 0 : p.vx, vy:celebration ? 0 : p.vy, kick:celebration ? 0 : p.kick, hit:celebration ? 0 : p.flash/.08,
        rollP:!celebration && p.rollT>0?1-p.rollT/.3:-1, rollDx:p.rollDx, rollDy:p.rollDy, celebration, extracting: playerExtracting,
        heroPose:this.heroMotion.sample(p,{id:p.character.id,dt:this.frameDt,time:this.animT,walk:p.walk,
          speed:playerSpeed,slot:p.cur,
          protected:!!celebration||!!playerExtracting||!!g.activeVehicle||p.rollT>0||p.flash>0||p.kick>.14,
          search:g.search?.t,healing:p.healT>0?1-p.healT/Math.max(.001,p.healDur):undefined,
          reloading:held&&held.reloadT>0?1-held.reloadT/Math.max(.001,held.reloadDuration??held.def.reload):undefined}),
      });
      // 毛绒风格不描边
      if (!g.activeVehicle) this.stamp('ring',p.x,p.y,1,p.r*2.45*1.15,5,p.r*2.45*1.15,'#fce999');
    }
    if (g.squad && !p.dead && !g.activeVehicle) for (const m of g.squad.members) {
      if (m.hp <= 0 || !visible(m.x,m.y)) continue;
      const colors = getCharacter(m.id).feathers;
      this.softShadow(m.x,m.y,40,35,.4);
      this.bird(m.x,m.y,12,celebrating ? Math.PI/2 : m.angle,colors[0],colors[1],!g.ended,celebrating ? 0 : m.walk,false,false,false,false,undefined,m.id,m.weapon,undefined,{
        key:m,vx:celebrating ? 0 : m.vx,vy:celebrating ? 0 : m.vy,aimAngle:celebrating ? undefined : m.aimAngle,
        kick:celebrating ? 0 : m.kick,hit:celebrating ? 0 : m.flash,rollP:-1,rollDx:0,rollDy:0,celebration:onFootCelebration,
        heroPose:this.heroMotion.sample(m,{id:m.id,dt:this.frameDt,time:this.animT,walk:m.walk,
          speed:Math.hypot(m.vx,m.vy),slot:0,protected:g.ended||m.flash>0||m.kick>.14}),
      });
      this.stamp('ring',m.x,m.y,1,36,4,36,m.tint);
    }
    const buddy=g.rescueBuddy;
    if (buddy && !(buddy.rescued && g.isPostPlane(g.activeVehicle)) && visible(buddy.x,buddy.y)) {
      const {x,y,characterId}=buddy;
      const colors=getCharacter(characterId).feathers;
      this.softShadow(x,y,44,37,.44);
      const rescuedCelebration=buddy.rescued ? onFootCelebration : undefined;
      const lastWalk=this.buddyWalk.get(buddy) ?? buddy.walk;
      this.buddyWalk.set(buddy,buddy.walk);
      const speed=this.frameDt>0 ? Math.max(0,buddy.walk-lastWalk)/(.085*this.frameDt) : 0;
      const busy = g.ended || !!rescuedCelebration || buddy.kick>.14 || buddy.reload>0 || g.player.hurtT>0;
      const reliefAge=g.realT-(buddy.hauntReliefAt??-100);
      const relief=!busy && reliefAge>.13 && reliefAge<1.38;
      const pose=buddy.rescued ? this.heroMotion.sample(buddy,{id:characterId,dt:this.frameDt,time:this.animT,
        walk:buddy.walk,speed,slot:0,protected:busy}) : undefined;
      this.bird(x,y,13,rescuedCelebration ? Math.PI/2 : buddy.angle,colors[0],colors[1],buddy.rescued&&!g.ended&&!relief,
        rescuedCelebration ? 0 : buddy.walk,false,false,false,false,undefined,characterId,
        buddy.rescued&&!relief?RESCUE_KITS[characterId].weapon:undefined,undefined,{
          key:buddy,vx:0,vy:0,aimAngle:rescuedCelebration||relief ? undefined : buddy.aimAngle,kick:rescuedCelebration||relief ? 0 : buddy.kick,
          hit:0,rollP:-1,rollDx:0,rollDy:0,celebration:rescuedCelebration,
          heroPose:pose && relief ? chestnutReliefPose(pose,reliefAge) : pose,
        });
      if (buddy.rescued) this.stamp('ring',x,y,1,38,5,38,'#91d4ab');
      else {
        this.stamp('block',x,y,2,45,5,42,'#836449');
        for (const dx of [-20,20]) for (const dy of [-19,19])
          this.stamp('block',x+dx,y+dy,22,4,43,4,'#6e7363');
        for (const dx of [-20,20]) this.stamp('block',x+dx,y,43,4,4,42,'#ab9274');
        for (const dy of [-19,19]) this.stamp('block',x,y+dy,43,44,4,4,'#ab9274');
        this.stamp('block',x+15,y+21,18,9,10,4,'#dcb76d');
      }
    }
    if(!this.bedroomReducedMotion?.matches && g.dmgInds.length){
      const hit=g.dmgInds[g.dmgInds.length-1];
      if(hit.source && hit.t>.73)stampHitThreads((...args)=>this.stamp(...args),hit.source,g.player.x,g.player.y,hit.ang,(1-hit.t)/.27);
    }
    for(const e of g.enemies) {
      const phase = e.def.encounter?.phases[e.skillPhase];
      const signature = e.special === 'honkWind' && (e.type === 'frostMarshal' || e.type === 'duckKing');
      if (!e.dead && signature && phase && visible(e.x, e.y, phase.range + 100)) {
        this.bossBurstWarning(e, phase.range, phase.windup);
      }
      if (!e.dead && e.def.encounter && e.type!=='cookieCat') this.trackBossCast(e);
      if(e.dead || (g.mode!=='demo' && e.visA<.03) || !visible(e.x,e.y,420))continue;
      const colors=FEATHER_COLORS[e.type];
      this.actorAlpha=g.mode!=='demo'?e.visA:1;
      const cast=e.castSmall;
      if(e.type==='fuseDuck'){
        this.stamp('drum',e.x,e.y,46,19,13,19,'#852d43',0,this.actorAlpha);
        this.stamp('smooth',e.x,e.y,55,15,14,15,cast&&Math.sin(cast.t*30)>0?'#ffffff':'#ff5330',0,this.actorAlpha);
        if(cast)this.stampGlow('ring',e.x,e.y,2,216,4,216,'#ff4028',0,this.actorAlpha*(.72+.25*Math.sin(cast.t*24)));
      } else if(e.type==='gelDuck'){
        for(const d of [-1,0,1])this.stamp('smooth',e.x+d*11,e.y,48-6*Math.abs(d),16,22,16,d?'#67b92a':'#ccff45',0,this.actorAlpha);
        if(cast){
          const t=1-cast.t/.86;
          this.stampGlow('ring',cast.x,cast.y,2,138,4,138,'#baff32',0,this.actorAlpha*.85);
          this.stamp('smooth',e.x+(cast.x-e.x)*t,e.y+(cast.y-e.y)*t,40*(1-t)+220*t*(1-t),22,23,22,'#b6ff43',0,this.actorAlpha);
        }
      }
      this.softShadow(e.x, e.y, e.r * (e.def.boss ? 3.4 : 2.8), e.r * (e.def.boss ? 2.9 : 2.4), .42 * this.actorAlpha);
      // 毛绒风格不描边
      // D：受击瞬间的局部顿帧——被打中的角色在画面上停住约 40 ms（逻辑位置照常更新）。
      const parade=e.teddyParade;
      const hold=this.hitHold.get(e), held=hold&&performance.now()<hold.until;
      const bossPose=e.def.boss?this.bossChoreo.sample(e,this.animT,this.frameDt,phase?.windup,this.bedroomReducedMotion?.matches):undefined;
      if(e.type==='frostMarshal') {
        const brace=this.frostCellReaction.sample(e,this.animT,this.bedroomReducedMotion?.matches??false,g.mode==='raid'&&!g.ended);
        if(bossPose && brace>0) bossPose.frostCellBrace=brace;
      }
      if(e.type==='cookieCat') {
        if(!catVisible(e)) continue;
        const x=held?hold.x:e.x,y=held?hold.y:e.y,scale=e.r/34;
        stitchCookieCat(e,g.t,(shape,lx,ly,z,w,h,d,col,rotation)=>
          this.stamp(shape,x+scale*lx,y+scale*ly,z*scale,w*scale,h*scale,d*scale,col,0,this.actorAlpha,0,0,rotation),bossPose?.thread);
        this.bossRigs.recordExternalSockets(e, extractCookieCatSockets(e, x, y, 0, e.r * ACTOR_VISUAL_SCALE_BOSS));
      } else if(e.type==='plushRoach') {
        const x=held?hold.x:e.x,y=held?hold.y:e.y,angle=e.aim,cos=Math.cos(angle),sin=Math.sin(angle),scale=e.r/12;
        stitchBedroomRoach((shape,lx,ly,z,w,h,d,col,roll=0)=>
          this.stamp(shape,x+scale*(lx*cos-ly*sin),y+scale*(lx*sin+ly*cos),z*scale,w*scale,h*scale,d*scale,col,angle,this.actorAlpha,0,roll),
          this.animT,held?hold.walk:e.walk);
      } else this.bird(held?hold.x:e.x,held?hold.y:e.y,e.r,e.aim,colors[0],colors[1],!!e.weapon,held?hold.walk:e.walk,!!e.def.boss,e.type==='chicken',false,false,e.type,undefined,e.weapon?.id,undefined,{
        key:e,pirate:e.pirate,critter:e.critter, shieldUp:e.armor>0, vx:e.vx, vy:e.vy, kick:e.kick, hit:e.flash/.09, rollP:-1, rollDx:0, rollDy:0,
        bossActor:e.def.boss?e:undefined,
        blackSailParrot:e.type==='blackSail' ? this.parrotStartle.sample(e,this.animT,this.bedroomReducedMotion?.matches??false,g.mode==='raid'&&!g.ended) : undefined,
        bossPose:parade?teddyParadePose(parade.t,parade.next,this.bedroomReducedMotion?.matches):bossPose,
        crouch:e.special==='chargeWind'&&phase?Math.max(0,Math.min(1,1-e.specialT/(phase.windup||1))):0,
        phase:e.phase, transform:e.def.boss?this.trackPhase(e):0, raptor:(g.mapId==='desert' && e.type!=='shield' && e.type!=='aegisDuck') || e.type==='svdSharpshooter',
      });
      if (e.burnT > 0) this.stampGlow('ring', e.x, e.y, 3, e.r * 2.8, 3, e.r * 2.8, BURN_COLOR, 0, .85 * this.actorAlpha);
      if (e.radT > 0) this.stampGlow('ring', e.x, e.y, 5, e.r * 3.4, 3, e.r * 3.4, RAD_COLOR, 0, .8 * this.actorAlpha);
      if (e.def.boss && e.phase > 0) {
        // M2：二阶段脚下持续光环 + 上升的余烬。
        const theme = BOSS_THEME[e.type] ?? DEFAULT_THEME;
        const aura = e.type === 'ironGuard'||e.type==='teddyBear' ? '#ff4a3a' : theme.warn;
        const vr = e.r * ACTOR_VISUAL_SCALE_BOSS, pulse = .5 + .5 * Math.sin(this.animT * 4);
        this.stampGlow('ring', e.x, e.y, 2, vr * 3.5 * (1 + .05 * pulse), 6, vr * 3.5 * (1 + .05 * pulse), aura, 0, (.35 + .25 * pulse) * e.visA);
        this.stampGlow('round', e.x, e.y, 1.5, vr * 3.2, 2, vr * 3.2, aura, 0, (.08 + .06 * pulse) * e.visA);
        for (let k = 0; k < 4; k++) {
          const t = (this.animT * .7 + k / 4) % 1, a = k * Math.PI / 2 + this.animT * .5;
          this.stampGlow('round', e.x + Math.cos(a) * vr * 1.2, e.y + Math.sin(a) * vr * 1.2, 6 + t * vr * 2.6, 5, 5, 5, aura, 0, (1 - t) * .8 * e.visA);
        }
      }
      // 毛绒风格不描边
      // L3：敌人脚下红色识别环；BOSS 用双环，更粗更醒目。
      if (g.mode !== 'demo' || (e.def.boss && e.special?.endsWith('Wind'))) {
        const vr = e.r * (e.def.boss ? ACTOR_VISUAL_SCALE_BOSS : ACTOR_VISUAL_SCALE);
        if (e.def.boss) {
          // Reuse both identification rings as a countdown, including signature attacks.
          const charging=e.special?.endsWith('Wind') && e.specialT>0;
          const t=charging?Math.min(1,e.specialT/Math.max(.01,phase?.windup??1)):0;
          const theme=BOSS_THEME[e.type]??DEFAULT_THEME;
          const size=vr*(charging?3.3+2.8*t:2.95);
          this.stamp('ring',e.x,e.y,1,vr*2.55,6,vr*2.55,charging?theme.dark:'#e5483a');
          this.stamp('ring',e.x,e.y,2,size,6,size,charging?(t<.22?'#fff6ce':theme.warn):'#b8322a');
        } else {
          this.stamp('ring',e.x,e.y,1,vr*2.35,4,vr*2.35,'#e8685a');
        }
      }
      this.actorAlpha=1;
      if (e.special === 'chargeWind' || e.special === 'honkWind' || e.special === 'summonWind') this.bossTelegraph(e, signature);
      // A raised felt sign belongs to the caster; never add or move a danger boundary.
      if(e.def.boss && !g.ended){
        const cat=e.catFight, interrupted=e.stunT>0 || e.special==='stun';
        const wind=!interrupted && (cat ? cat.step==='wind' : !!e.special?.endsWith('Wind') && e.specialT>0);
        const active=!interrupted && (cat ? cat.step==='act' && cat.elapsed<.28 : (e.special==='charge'||e.special==='heatWave') && e.specialT>0);
        const t=this.animT, memo=this.skillStitchTrace.get(e)??{wind:false,last:t,release:-1,count:e.castCount};
        if(t<memo.last || t-memo.last>.20) { memo.wind=false;memo.release=-1; }
        if(wind||interrupted) memo.release=-1;
        else if(memo.wind && (active || e.castCount>memo.count)) memo.release=t;
        const duration=t-memo.release;
        const releasing=!wind && memo.release>=0 && duration<.24;
        const quiet=this.bedroomReducedMotion?.matches??false;
        memo.last=t;memo.wind=wind;memo.count=e.castCount;this.skillStitchTrace.set(e,memo);
        if(wind||active||releasing){
          const phase=e.def.encounter?.phases[e.skillPhase];
          const progress=cat ? cat.elapsed/Math.max(.01,cat.duration) : 1-e.specialT/Math.max(.01,phase?.windup??.7);
          const vr=e.r*ACTOR_VISUAL_SCALE_BOSS;
          // The camera always looks down the same world axis. A shoulder-side
          // float stays clear of tall crowns, face labels and gun clips.
          const sx=e.x+Math.max(39,vr*1.45)+12, sy=e.y+7, z=Math.max(37,vr*1.53)+10;
          if(wind && !quiet && phase) stampCastThreads((...args)=>this.stamp(...args),e,phase.range,progress);
          stampSkillStitch((...args)=>this.stamp(...args),e.type,sx,sy,z,progress,active||releasing,quiet);
          if(releasing) stampReleaseFiber((...args)=>this.stamp(...args),e.type,sx,sy,z,duration,e.aim,quiet);
        }
      }
    }
    this.drawGhosts();
    this.bossVfx?.update(g, this.bossRigs.frameSockets, this.animT, this.frameDt, visible, !!this.bedroomReducedMotion?.matches, g.maxParticles <= 450);
    const lowFx = !!this.bedroomReducedMotion?.matches || g.maxParticles <= 450;
    this.ricochetVfx.setLowBudget(lowFx);
    this.ordnanceVfx.setLowBudget(lowFx);
    updateRicochetVfx(this.frameDt, this.ricochetVfx);
    syncOrdnanceFrame(g.bullets, g.grenades, g.rangeBombs, g.cam.zoom, visible, this.frameDt, this.ordnanceVfx);
    updateOrdnanceVfx(this.frameDt, this.ordnanceVfx);
    for (const burst of g.bossBursts) {
      if (!visible(burst.x, burst.y, burst.range + 180)) continue;
      if (burst.kind === 'frost') this.frostBurst(burst);
      else this.coinBurst(burst);
    }
    for (const b of g.bullets) {
      if (b.scarab && visible(b.x, b.y - (b.z ?? 17), 80)) this.drawProjectile(b, g.cam.zoom, b.from === 0 && !b.ally && !this.bedroomReducedMotion?.matches);
    }
    for (const f of g.fires) if (visible(f.x, f.y, f.r + 75)) this.burningGround(f, g.maxParticles <= 450);
    this.flames.finish();
    for(const s of g.smokes)this.stamp('round',s.x,s.y,8,s.r*2,24,s.r*2,'#bec7cc',0,.31);
    if (g.fires.length || g.smokes.length || g.plushBursts.length) {
      plushFieldFx(g,visible,(shape,x,y,z,w,h,d,color,angle,alpha,lit)=>{
        if(lit) this.stampGlow(shape,x,y,z,w,h,d,color,angle,alpha);
        else this.stamp(shape,x,y,z,w,h,d,color,angle,alpha);
      });
    }
    for(const q of g.particles) {
      if(!visible(q.x,q.y))continue;
      const fade = Math.min(1, Math.max(0, q.life/q.max));
      const size=Math.max(1,Math.min(18,q.size)) * Math.min(1,q.life/.1);
      if(q.type===P_RING || q.type===P_DUST || q.type===P_SMOKE) {
        // The color cache extracts RGB. Preserve the source alpha here and fade with age.
        const sourceAlpha = Number(q.color.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/)?.[1] ?? 1);
        if (q.type===P_RING) this.stamp('ring',q.x,q.y,1,q.size*2,3,q.size*2,q.color,0,fade*sourceAlpha);
        else this.stamp('round',q.x,q.y,q.z+1,size,size*.45,size,q.color,q.rot,fade*sourceAlpha*(q.type===P_DUST ? .65 : .38));
      }
      else if(q.type===P_FIRE) {
        const height = size * (1.4 + (1 - fade) * .8);
        this.stamp('flame',q.x,q.y,q.z + height / 2,size,height,size*.65,q.color,q.rot,fade*.72);
      } else if(q.type===P_CASING) {
        const a=Math.min(1,fade*3), z=q.z+1;
        if (this.bedroomReducedMotion?.matches) {
          this.stamp('crown',q.x,q.y,z,size,size*.7,size,q.color,q.rot);
        } else {
          // Existing particle, lifetime, and bounce. Replace the generic
          // crown silhouette with a tiny stuffed spool and narrow end welt.
          this.stamp('spindle',q.x,q.y,z,size*2.15,size*.69,size*.91,q.color,q.rot,a);
          if (g.cam.zoom >= .7) {
            const end=size*.46;
            this.stamp('round',q.x+Math.cos(q.rot)*end,q.y+Math.sin(q.rot)*end,z+.18,
              size*.48,size*.68,size*.94,'#ffebbd',q.rot,a);
          }
        }
      } else if(q.type===P_SPARK || q.type===P_MUZZLE) {
        const sparkSize = size * (q.type===P_MUZZLE ? .65 : .86);
        this.stamp('round',q.x,q.y,q.z+2,sparkSize,sparkSize,sparkSize,q.color,q.rot,fade*.8);
      } else this.stamp('crown',q.x,q.y,q.z+1,size,size*.7,size,q.color,q.rot);
    }
    for(const b of this.gunBatches.values()){
      b.mesh.count=b.used; this.uploadUsedInstances(b.mesh.instanceMatrix,b.used);
      b.outline.count=b.used; this.uploadUsedInstances(b.outline.instanceMatrix,b.used);
    }
    for(const b of this.batches.values()){
      b.mesh.count=b.used; this.uploadUsedInstances(b.mesh.instanceMatrix,b.used,'matrix');
      if(b.mesh.instanceColor)this.uploadUsedInstances(b.mesh.instanceColor,b.used,'color');
      if(b.outline){b.outline.count=b.used; this.uploadUsedInstances(b.outline.instanceMatrix,b.used);}
    }
    for(const b of this.glowBatches.values()){
      b.mesh.count=b.used; this.uploadUsedInstances(b.mesh.instanceMatrix,b.used);
      if(b.mesh.instanceColor)this.uploadUsedInstances(b.mesh.instanceColor,b.used);
    }
    for (const marks of this.marks.values()) {
      marks.mesh.count = marks.used;
      this.uploadUsedInstances(marks.mesh.instanceMatrix,marks.used);
    }
    if (this.shadowMesh) {
      this.shadowMesh.count = this.shadowUsed;
      this.uploadUsedInstances(this.shadowMesh.instanceMatrix,this.shadowUsed);
      if (this.shadowAlpha) this.uploadUsedInstances(this.shadowAlpha,this.shadowUsed);
    }
    this.endDecals();
    if (this.shake > 0) {
      // 冲击帧抖动：约 0.25 秒衰减，幅度最多 2.5 个世界单位（玩家反馈原先太晃看不清敌人）。
      const amp = 2.5 * this.shake * this.shake, t = this.animT * 61;
      this.camera.position.x += Math.sin(t) * amp; this.camera.position.z += Math.cos(t * 1.3) * amp;
      this.camera.updateMatrixWorld();
      this.shake = Math.max(0, this.shake - this.frameDt / .25);
    }
    this.gl.render(this.scene,this.camera);
    if (this.hurtGlow > .01) {
      // D：受伤时屏幕四周红边，约 0.5 秒淡出（残血时更浓）。画在 3D 画面之上、HUD 画布之下，不碰任何 UI 面板。
      this.hurtMat.uniforms.uAlpha.value = this.hurtGlow;
      const auto = this.gl.autoClear; this.gl.autoClear = false;
      this.gl.render(this.hurtScene, this.hurtCam);
      this.gl.autoClear = auto;
      this.hurtGlow = Math.max(0, this.hurtGlow - this.frameDt / .55);
    }
  }

  /** D：从游戏状态的前后变化推断“命中 / 击杀 / 受伤”，触发表现层反馈。返回 true 表示本帧处于顿帧。 */
  private combatFeedback(g: Game) {
    const now = performance.now(), p = g.player;
    let stop = false;
    if (g.mode !== 'demo') {
      for (const e of this.lastEnemies) {
        if (!e.dead) continue;
        // 被击杀：击退方向取玩家 → 敌人。
        const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
        if (this.ghosts.length > 24) this.ghosts.shift();
        this.ghosts.push({ e, x: e.x, y: e.y, dx: dx / d, dy: dy / d, t: 0, walk: e.walk });
        stop = true;
      }
      for (const e of g.enemies) {
        const hold = this.hitHold.get(e);
        if (e.flash > (hold?.flash ?? 0) + .001) this.hitHold.set(e, { flash: e.flash, until: now + HIT_STOP_MS, x: e.x, y: e.y, walk: e.walk });
        else if (hold) hold.flash = e.flash;
      }
      if (p.hurtT > this.lastHurtT + .001 && !p.dead) { this.hurtGlow = Math.min(.85, .55 + (1 - p.hp / Math.max(1, p.maxHp)) * .3); stop = true; }
    }
    this.lastHurtT = p.hurtT;
    this.lastEnemies.length = 0;
    for (const e of g.enemies) if (!e.dead) this.lastEnemies.push(e);
    // Keep the private dense list in place; age and retain in the same paint order.
    const ghosts = this.ghosts;
    let alive = 0;
    for (let i = 0; i < ghosts.length; i++) {
      const ghost = ghosts[i];
      ghost.t += this.frameDt;
      if (ghost.t < .62) ghosts[alive++] = ghost;
    }
    if (ghosts.length !== alive) ghosts.length = alive;
    // 击杀和受伤触发全屏顿帧 40 ms；两次之间至少隔 220 ms（被冲锋枪连续命中时最多约 18% 的帧被冻结），避免连杀时画面一卡一卡。
    if (stop && now >= this.hitStopReady) { this.hitStopUntil = now + HIT_STOP_MS; this.hitStopReady = now + 220; }
    return now < this.hitStopUntil;
  }

  private airstrikeOwner(g: Game, v: Vehicle) {
    let owner = this.strikeOwner.get(v);
    if (owner === undefined) {
      owner = '';
      const s = v.airstrike!;
      const hit = (lines: readonly { x1: number; y1: number }[]) => lines.some(l => l.x1 === s.endX && l.y1 === s.endY);
      owner = g.enemies.find(e => hit(e.lines))?.type ?? this.recentLines.find(r => hit(r.lines))?.e.type
        // 兜底：单 BOSS 会派空袭的地图（帝陵等多 BOSS 地图靠上面的航线匹配）。
        ?? ({ foundry: 'foundryBoss', outpost: 'ironGuard', hatchery: 'broodQueen' } as Record<string, string>)[this.mapId] ?? '';
      this.strikeOwner.set(v, owner);
    }
    return owner;
  }

  /** 空袭载具：赤炉工厂——四旋翼熔渣吊桶无人机（判定、航线、伤害仍是原空袭）。 */
  private slagDrone(v: Vehicle) {
    const z = v.altitude, h = v.heading, c = Math.cos(h), s = Math.sin(h), t = this.animT;
    const at = (f: number, d: number) => [v.x + c * f - s * d, v.y + s * f + c * d] as const;
    this.stamp('round', v.x + 8, v.y + 10, .3, 70, 1, 70, '#1b1d17', 0, .3);
    // 机身与十字机臂
    this.stamp('block', v.x, v.y, z + 10, 34, 10, 30, '#3d3732', h);
    this.stamp('block', v.x, v.y, z + 16, 22, 5, 20, '#e0a020', h);
    for (const a of [Math.PI / 4, -Math.PI / 4]) this.stamp('block', v.x, v.y, z + 12, 84, 4, 6, '#2b2724', h + a);
    for (const [f, d] of [[30, 30], [30, -30], [-30, 30], [-30, -30]]) {
      const [x, y] = at(f, d);
      this.stamp('drum', x, y, z + 15, 10, 8, 10, '#2b2724', 0);
      this.stamp('drum', x, y, z + 19, 34, 1.5, 34, '#8a8278', 0, .45);
      this.stampGlow('round', x, y, z + 20, 30, 2, 30, '#d8d0c4', t * 40, .18);
    }
    const [ex, ey] = at(18, 0);
    this.stampGlow('round', ex, ey, z + 12, 7, 6, 7, '#ff3a2a', 0, .6 + .4 * Math.sin(t * 12));
    // 吊链 + 熔渣桶
    for (const d of [-9, 9]) { const [x, y] = at(0, d); this.stamp('block', x, y, z - 6, 2, 26, 2, '#4a443e', h); }
    this.stamp('drum', v.x, v.y, z - 30, 34, 22, 34, '#6a4430', 0);
    this.stamp('drum', v.x, v.y, z - 18, 38, 3, 38, '#3a2a20', 0);
    this.stamp('drum', v.x, v.y, z - 17, 28, 2, 28, '#ff7a2a', 0);
    this.stampGlow('round', v.x, v.y, z - 15, 34, 10, 34, '#ffd27a', 0, .55 + .2 * Math.sin(t * 7));
    for (let k = 0; k < 3; k++) {
      const drop = (t * 1.8 + k / 3) % 1, [x, y] = at(-6 + k * 6, k * 5 - 5);
      this.stamp('round', x, y, z - 42 - drop * (z - 50), 7, 10, 7, '#ff9a3a', 0, 1 - drop * .5);
    }
  }

  /** 空袭载具：铁壁统领——双涵道装甲运输艇，机头挂转管机枪（判定、航线、伤害仍是原空袭）。 */
  private armoredTransport(v: Vehicle) {
    const z = v.altitude, h = v.heading, c = Math.cos(h), s = Math.sin(h), t = this.animT;
    const at = (f: number, d: number) => [v.x + c * f - s * d, v.y + s * f + c * d] as const;
    this.stamp('round', v.x + 8, v.y + 10, .3, 100, 1, 64, '#1b1d17', h, .25);
    // 船形装甲舱：主舱 + 楔形机头 + 侧裙装甲 + 顶部舱盖
    this.stamp('block', v.x, v.y, z + 6, 86, 26, 40, '#6d747a', h);
    const [nx, ny] = at(50, 0);
    this.stamp('block', nx, ny, z + 2, 22, 18, 32, '#5f666c', h, 1, -.35);
    for (const d of [-22, 22]) { const [x, y] = at(-4, d); this.stamp('block', x, y, z + 2, 78, 18, 6, '#545b61', h); }
    const [cx, cy] = at(26, 0);
    this.stamp('block', cx, cy, z + 20, 18, 6, 26, '#22282c', h);
    this.stamp('block', v.x - 10 * c, v.y - 10 * s, z + 20, 40, 4, 30, '#7d858b', h);
    this.stamp('block', v.x, v.y, z + 20.5, 60, 2, 4, '#ff6a4a', h);
    // 双涵道风扇
    for (const d of [-36, 36]) {
      const [x, y] = at(-8, d);
      this.stamp('drum', x, y, z + 8, 40, 12, 40, '#4a5056', 0);
      this.stamp('drum', x, y, z + 14.5, 32, 1.5, 32, '#2a2f33', 0);
      this.stampGlow('round', x, y, z + 15, 28, 2, 28, '#cfd6dc', t * 50, .22);
    }
    // 尾翼
    const [tx, ty] = at(-46, 0);
    this.stamp('block', tx, ty, z + 18, 14, 22, 4, '#5f666c', h);
    this.stamp('block', tx, ty, z + 10, 10, 4, 46, '#5f666c', h);
    // 机头下转管机枪 + 枪口闪烁
    const [gx, gy] = at(58, 0);
    this.stamp('block', gx, gy, z - 8, 30, 6, 6, '#2b2f33', h);
    const [mx, my] = at(74, 0);
    if (v.airstrike?.skill === 'strafe') this.stampGlow('round', mx, my, z - 8, 18, 14, 18, '#ffc35a', 0, .5 + .5 * Math.sin(t * 40));
    for (const d of [-20, 20]) { const [x, y] = at(-40, d); this.stampGlow('round', x, y, z + 12, 7, 6, 7, '#ff4a3a', 0, .5 + .5 * Math.sin(t * 9 + d)); }
  }

  /** D：击杀残影——被击退约 50 单位并以脚为支点向后倒下，0.35 秒后淡出。 */
  private drawGhosts() {
    for (const ghost of this.ghosts) {
      const e = ghost.e;
      // Cookiecat leaves its real Gift Bag; the generic duck ghost is the wrong species.
      if (e.type==='cookieCat') continue;
      const boss = !!e.def.boss, k = Math.min(1, ghost.t / .22);
      const push = (boss ? 18 : 54) * (1 - (1 - k) * (1 - k));
      const colors = FEATHER_COLORS[e.type];
      this.actorAlpha = Math.max(0, Math.min(1, 1 - (ghost.t - .35) / .27));
      if (this.actorAlpha <= .02) continue;
      this.bird(ghost.x + ghost.dx * push, ghost.y + ghost.dy * push, e.r, e.aim, colors[0], colors[1], !!e.weapon, ghost.walk, boss, e.type === 'chicken', false, false, e.type, undefined, e.weapon?.id, undefined, {
        key: e, vx: 0, vy: 0, kick: 0, hit: Math.max(0, 1 - ghost.t / .16), rollP: -1, rollDx: ghost.dx, rollDy: ghost.dy,
        bossActor: boss ? e : undefined,
        fall: Math.min(1, ghost.t / (boss ? .42 : .3)), phase: e.phase,
      });
      this.actorAlpha = 1;
    }
  }

  dispose() {
    this.removeTerrain();
    this.sightFog.dispose();
    this.roomLighting.dispose();
    this.flames.dispose();
    this.bossVfx?.dispose();
    disposeRicochetVfx(this.ricochetVfx);
    disposeOrdnanceVfx(this.ordnanceVfx);
    // These meshes own their geometries, shader materials and textures;
    // InstancedMesh.dispose() does not release those separate resources.
    if (this.shadowMesh) {
      const { geometry, material } = this.shadowMesh;
      const shader = material as THREE.ShaderMaterial;
      this.scene.remove(this.shadowMesh);
      this.shadowMesh.dispose();
      geometry.dispose();
      shader.uniforms.map.value.dispose();
      shader.dispose();
      this.shadowMesh = undefined;
      this.shadowAlpha = undefined;
    }
    for (const { mesh } of this.decalMeshes.values()) {
      const shader = mesh.material as THREE.ShaderMaterial;
      this.scene.remove(mesh);
      mesh.dispose();
      mesh.geometry.dispose();
      shader.uniforms.map.value.dispose();
      shader.dispose();
    }
    this.decalMeshes.clear();
    const hurtQuad = this.hurtScene.children[0] as THREE.Mesh | undefined;
    if (hurtQuad) {
      this.hurtScene.remove(hurtQuad);
      hurtQuad.geometry.dispose();
    }
    this.hurtMat.dispose();
    this.actorOutlineMaterial.dispose();
    for(const b of this.batches.values()){b.mesh.dispose();b.outline?.dispose();}
    for(const b of this.gunBatches.values()){b.mesh.dispose();b.outline.dispose();}
    for(const b of this.glowBatches.values())b.mesh.dispose();
    for (const [kind, { mesh }] of this.marks) {
      mesh.dispose();
      mesh.geometry.dispose();
      const material = mesh.material as THREE.MeshBasicMaterial;
      if (kind === 'park') material.map?.dispose();
      material.dispose();
    }
    this.gunMat.gradientMap?.dispose(); this.gunMat.dispose();
    for(const shape of Object.values(this.shapes))shape.dispose();
    for(const material of this.translucent.values())material.dispose();
    for (const material of this.blockMaterials.values()) material.dispose();
    for (const materials of [this.feltPlainMaterials, this.feltSeamMaterials, this.sleeperFeltMaterials, this.catBodyFeltMaterials, this.catHeadFeltMaterials, this.furMaterials, this.heroFurMaterials]) {
      for (const material of materials.values()) material.dispose();
    }
    this.pileTexture.dispose();
    this.furBrush.dispose();
    this.heroBrush.dispose();
    this.outlineMaterial.dispose(); this.celGradient.dispose();
    for(const material of this.glowOpacities.values())material.dispose();
    this.glowMaterial.dispose();
    this.material.dispose(); this.gl.dispose();
  }
}
