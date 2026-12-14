import type { PlushRoomFixture, PlushRoomStyle, PlushRoomWall } from './plush-room-types';

const prop=(kind:PlushRoomFixture['kind'],wall:PlushRoomWall,at:number,tint:string):PlushRoomFixture=>
  ({kind,wall,at,tint});
const room=(base:string,accent:string,light:string,dark:string,
  pattern:PlushRoomStyle['pattern'],motif:PlushRoomStyle['motif'],...fixtures:PlushRoomFixture[]):PlushRoomStyle=>
  ({base,accent,light,dark,pattern,motif,fixtures});
const brass='#dda74b', linen='#fff0c5', blue='#325d8b', ice='#a1e0ea', red='#aa3d52', teal='#278981';

const palace:Record<string,PlushRoomStyle>={
  // Both ends of the central aisle deliberately stay empty for the gates.
  '王座大厅':room('#edd09d','#ae365a','#ffe7a4','#582f57','runner','crown',
    prop('banner','n',.10,red),prop('window','n',.33,ice),prop('window','n',.67,ice),prop('banner','n',.90,red),
    prop('banquet','w',.53,brass),prop('banquet','e',.53,brass),prop('plant','w',.24,teal),prop('plant','e',.24,teal)),
  '王家西宝库':room('#c69a72','#713b76','#ffe694','#453452','medallion','gem',
    prop('cabinet','w',.55,brass),prop('shelf','n',.39,linen),prop('banner','s',.72,'#753969')),
  '王家东宝库':room('#d3ac77','#286b71','#fff0ad','#30415b','medallion','gem',
    prop('cabinet','e',.55,brass),prop('shelf','n',.61,linen),prop('banner','s',.28,teal)),
  '寒晶议事厅':room('#a5cadd','#3378a4','#e4fffe','#304868','tiles','gem',
    prop('window','n',.32,ice),prop('window','n',.68,ice),prop('banquet','e',.50,blue),
    prop('bench','w',.54,linen),prop('banner','n',.50,blue)),
  '铁壁军械厅':room('#999e9b','#7b493e','#ffce86','#434153','grid','gear',
    prop('locker','w',.23,blue),prop('locker','w',.41,blue),prop('bench','e',.49,brass),
    prop('shelf','n',.51,brass),prop('crate','s',.24,'#9c7048')),
  '烈焰机库':room('#ae8d77','#b54339','#ffdc87','#4e4044','bands','wing',
    prop('console','n',.22,'#7a8681'),prop('banner','n',.52,red),prop('locker','w',.39,'#af6946'),
    prop('window','e',.72,ice)),
  '雷达指挥厅':room('#8eada5','#27686b','#e2f19f','#243855','grid','moon',
    prop('console','n',.43,teal),prop('console','n',.60,teal),prop('locker','w',.63,blue),
    prop('window','e',.33,ice),prop('bench','s',.28,brass)),
};
const desert:Record<string,PlushRoomStyle>={
  '绿洲商栈':room('#c58659','#b34c3f','#ffdf95','#6d3a40','bands','leaf',
    prop('shelf','n',.28,teal),prop('shelf','n',.67,brass),prop('plant','w',.64,'#428353')),
  '绿洲医帐':room('#e2c398','#3a9385','#fff5d3','#474e51','tiles','leaf',
    prop('cabinet','n',.53,linen),prop('bench','e',.52,teal),prop('plant','s',.84,'#6c955a')),
  '法老墓室':room('#ac8050','#355978','#ffdc7a','#533545','medallion','wing',
    prop('banner','s',.32,blue),prop('banner','s',.68,blue),prop('cabinet','w',.72,brass)),
  '沙丘仓库':room('#be9c6d','#9d5b34','#f6d396','#573e39','grid','crate',
    prop('shelf','e',.54,brass),prop('crate','s',.20,'#8c5137'),prop('crate','s',.79,'#b4744d')),
  '狮身人面像回廊':room('#d5b477','#227477','#ffebae','#503b48','runner','wing',
    prop('banner','s',.24,blue),prop('banner','s',.76,blue),prop('bench','s',.50,brass)),
  '金字塔宝库':room('#c39359','#20577e','#ffdf71','#463150','medallion','gem',
    prop('banner','n',.50,blue),prop('cabinet','w',.53,brass)),
  // Just one wall hanging in each tiny side chamber.
  '西陪葬室':room('#bb945e','#755276','#ffe7aa','#47364d','tiles','moon',prop('banner','n',.50,blue)),
  '东陪葬室':room('#bd9055','#257c79','#ffe0a3','#504052','tiles','egg',prop('banner','n',.50,teal)),
  '东砂补给站':room('#cc9c66','#986543','#ffe2a7','#523e43','bands','crate',prop('crate','n',.27,brass)),
};

export function royalRoom(mapId:string,name:string,type:string):PlushRoomStyle|undefined {
  if(mapId==='mausoleum')return palace[name];
  if(mapId!=='desert')return undefined;
  // Outdoor plaza and slope are also stored as floors. Never furnish them.
  if(type==='concrete'&&(name==='绿洲广场'||name==='金字塔坡地'))return undefined;
  return desert[name];
}
