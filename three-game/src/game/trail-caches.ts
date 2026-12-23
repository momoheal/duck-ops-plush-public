import type { GameMap, RaidMapId, SceneryProp } from './map';
import type { WorldInteractionPoint } from './world-interaction-points';
import { CONTAINER_DEFS } from './data';

interface CacheRoute {
  x: number;
  y: number;
  item: string;
  prop: SceneryProp['kind'];
  box: 'crate' | 'toolbox' | 'duffel';
  action: WorldInteractionPoint['kind'];
  label: [string, string];
  clue: [string, string];
  compactEN: string;
  compactZH?: string;
}

// Each route has one readable fixture and a separately searchable cache.
// The same coordinates feed navigation, artwork and both languages.
const routes: Partial<Record<RaidMapId, CacheRoute>> = {
  island: {
    x:3504, y:1968, item:'news', prop:'mailbox', box:'duffel', action:'inspect',
    label:['翻看投递簿','Check the delivery book'],
    clue:['铁轨南边有只邮包。上周的报纸还在里头，今天的火车又晚了。','A mailbag south of the tracks still holds last week’s paper. Today’s train is late again.'],
    compactEN: 'Bag south of tracks: paper.',
  },
  spool: {
    x:2640, y:1104, item:'corn', prop:'hay_bale', box:'crate', action:'rustle',
    label:['扒开干草','Part the hay'],
    clue:['谷粒一直撒到南头的木箱边。里面那根玉米，倒是一粒也没少。','A trail of kernels leads south to a crate. Somehow the ear of corn inside is still whole.'],
    compactEN: 'South hay crate: corn.',
  },
  harbor: {
    x:3192, y:1104, item:'torch', prop:'bollard', box:'toolbox', action:'listen',
    label:['听听系缆桩','Listen at the bollard'],
    clue:['当，当，停一下，又当。南边工具箱里的手电筒，跟着浪头来回滚。','Clunk, clunk … pause. A flashlight rolls with every wave in the toolbox to the south.'],
    compactEN: 'South toolbox: flashlight.',
  },
  foundry: {
    x:3280, y:1232, item:'wrench', prop:'barrels', box:'toolbox', action:'inspect',
    label:['读油桶上的粉笔字','Read the chalk on the drum'],
    clue:['“扳手借走了。”下面又挤了一行：“还了，在南边工具箱。别再扣我工钱。”','“Borrowed the wrench.” A cramped line below reads, “Returned it to the toolbox south of here. Please pay me.”'],
    compactEN: 'South toolbox: wrench.',
  },
  playland: {
    x:3860, y:1104, item:'pad', prop:'plush_toy_fish', box:'duffel', action:'play',
    label:['捏捏小鱼','Squeeze the fish'],
    clue:['鱼肚子里传来一声“投币”。南边包里的手柄还插着半截线。','“Insert coin,” squeaks the fish. The controller in the bag down south still has half a cord.'],
    compactEN: 'South bag: controller.',
  },
  hatchery: {
    x:3240, y:1152, item:'crumb', prop:'egg_nest', box:'crate', action:'listen',
    label:['听蛋壳里的声音','Listen to the shell'],
    clue:['啄三下，停一停。南边箱里有面包屑，等它自己出来再喂。','Three taps, then silence. Save the crumbs in the southern crate for when the chick hatches.'],
    compactEN: 'South crate: chick crumbs.',
  },
  desert: {
    x:3200, y:1024, item:'scope', prop:'cactus_plush', box:'duffel', action:'inspect',
    label:['解下刺上的纸条','Unpin the note'],
    clue:['“南边沙包里的望远镜借你。看见水了，先看看水里有没有云。”','“Borrow the binoculars in the bag to the south. If you spot water, check for reflections first.”'],
    compactEN: 'South bag: binoculars.',
  },
  outpost: {
    x:3490, y:1104, item:'coffee', prop:'ice_beacon', box:'crate', action:'warm',
    label:['暖一暖手','Warm your hands'],
    clue:['灯罩上有个杯底印。值夜的人把最后一包咖啡留在了南边木箱里。','A mug left a ring on the lamp. The night watch left one coffee sachet in the crate down south.'],
    compactEN: 'South crate: coffee.',
  },
  airbase: {
    x:2960, y:752, item:'battery', prop:'antenna_mast', box:'toolbox', action:'radio',
    label:['接听地勤呼叫','Answer ground crew'],
    clue:['“试音，一、二……听得见吗？南边工具箱里还有节电池。”','“Testing, one, two… Can you hear me? Spare battery in the toolbox to the south.”'],
    compactEN: 'South toolbox: battery.',
  },
  mausoleum: {
    x:3590, y:1968, item:'watch', prop:'royal_lantern', box:'duffel', action:'ring',
    label:['拨动灯穗','Tug the tassel'],
    clue:['铃声停了，滴答声还在。南边的包里藏着一块白兔怀表。','The bell falls silent. A rabbit watch still ticks in the bag to the south.'],
    compactEN: 'South bag: rabbit watch.',
  },
  bedroom: {
    x:1800, y:496, item:'sock', prop:'bedroom_christmas_pants', box:'duffel', action:'rustle',
    label:['抖抖圣诞裤','Shake out the Christmas trousers'],
    clue:['裤脚粘着一颗绒星星。沿地毯往下走，另一只星星袜就在包里。','A fuzzy star clings to the trouser cuff. Follow the rug down to the bag with the missing sock.'],
    compactEN: 'South bag: missing sock.',
    compactZH: '地毯南边的布包里有星星袜。',
  },
  skerries: {
    x:3552, y:1100, item:'chem', prop:'water_bucket', box:'crate', action:'listen',
    label:['听桶里的潮声','Listen to the tide'],
    clue:['桶沿刻着一座小灯塔。往南找木箱，里面的灯塔装在玻璃瓶里。','A tiny lighthouse is carved on the rim. Look south for a crate with a lighthouse in a bottle.'],
    compactEN: 'Lighthouse in a bottle, south crate',
  },
};

export function cachePoint(id: RaidMapId): WorldInteractionPoint | undefined {
  const route = routes[id];
  if (!route) return;
  const {x,y,action,label,clue} = route;
  return {
    id: 'trail-' + id, x, y, kind: action, effect: {x, y:y-66, z:28},
    labelZH:label[0], labelEN:label[1], linesZH:[clue[0]], linesEN:[clue[1]], compactEN:route.compactEN,
    ...(route.compactZH ? { compactZH: route.compactZH } : {}),
  };
}

/** Identify only the authored first reward; random loot can share its item ID. */
export function isTrailCacheReward(id: RaidMapId, x: number, y: number, type: string, item: string) {
  const route = routes[id];
  return !!route && route.x === x && route.y + 222 === y && route.box === type && route.item === item;
}

export function addCacheRoute(map: GameMap, id: RaidMapId, moveMask: number): GameMap {
  const route = routes[id];
  if (!route) return map;
  const {x,y,box,prop,item} = route;
  const cy = y + 222;
  map.props.push({kind:prop,x,y:y-66,scale:.84,rot:.12,solid:false});
  if (id !== 'bedroom') {
    map.roadWidths ??= map.roads.map(() => 60);
    map.roads.push([x,y,x,cy-15]);
    map.roadWidths.push(46);
  }
  // Append only. Old box indices and their collision IDs stay intact.
  const {w,h} = CONTAINER_DEFS[box];
  map.containers.push({ type:box, x, y:cy, fixedItem:item });
  map.solids.push({id:map.solids.reduce((next,s)=>Math.max(next,s.id+1),0),
    kind:'container', t:0, x:x-w/2, y:cy-h/2, w,h, r:0, f:moveMask,
    stamp:0, dead:false, hp:0, v:0});
  return map;
}
