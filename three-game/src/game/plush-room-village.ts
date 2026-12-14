import type { PlushRoomFixture, PlushRoomStyle, PlushRoomWall } from './plush-room-types';

type Kit=PlushRoomStyle;
type Scheme=readonly [base:string,accent:string,light:string,dark:string];
const kit=([base,accent,light,dark]:Scheme,pattern:Kit['pattern'],motif:Kit['motif'],...fixtures:PlushRoomFixture[]):Kit=>
  ({base,accent,light,dark,pattern,motif,fixtures});
const at=(kind:PlushRoomFixture['kind'],wall:PlushRoomWall,u:number,tint?:string):PlushRoomFixture=>
  ({kind,wall,at:u,tint});

// All positions are requests for the shared, door-aware wall planner. No extra
// obstacles in the aisles and no additional item containers. Keep the shoreline
// workshop, postal station and watch room distinct at the scale of a small phone.
const tide:Scheme=['#ac916e','#407f89','#ffedc3','#375565'];
const berry:Scheme=['#c49677','#ae5f5f','#ffe7bf','#67484d'];
const grain:Scheme=['#b98953','#dcaa48','#ffedb7','#724634'];
const reed:Scheme=['#a3ab79','#48816c','#fff2bc','#3a5e47'];
const stone:Scheme=['#8b9996','#cf884a','#ffe6a1','#3a505a'];
const fog:Scheme=['#9eb3af','#548890','#edf7d5','#385965'];

const rooms:Record<string,Record<string,Kit>>={
  island:{
    '湖畔小屋':kit(tide,'runner','moon',
      at('window','n',.5),at('plant','w',.34),at('bench','e',.66,'#739fa2')),
    '船屋':kit(['#a88462','#447d85','#ffe1a3','#435a6a'],'bands','wing',
      at('locker','n',.29),at('banner','n',.7,'#db7351'),at('crate','e',.53)),
    '红色谷仓':kit(grain,'bands','crate',
      at('crate','n',.22),at('banner','n',.48,'#d4573e'),at('shelf','n',.81),at('bench','s',.58)),
    '农舍':kit(reed,'runner','leaf',
      at('window','n',.33),at('cabinet','n',.67),at('plant','e',.55)),
    '便利店':kit(['#adbaa7','#53958b','#fff5cf','#3d6164'],'tiles','crate',
      at('shelf','n',.27,'#e3aa67'),at('shelf','n',.74),at('console','e',.36),at('cabinet','w',.64)),
    '市政厅':kit(['#ac9778','#586f9b','#ffe9ac','#43465b'],'medallion','crown',
      at('banner','n',.26),at('banner','n',.74),at('bench','w',.56),at('plant','s',.19)),
    '购物中心':kit(['#c7a699','#a95678','#ffeac2','#745165'],'tiles','gem',
      at('shelf','n',.26),at('cabinet','n',.71),at('banner','e',.46,'#dd7a67'),at('plant','s',.78)),
    // Four homes, four readable uses: a kitchen, a potting room, a night
    // nursery and a watch repairer's workshop.
    '民居A':kit(berry,'tiles','egg',
      at('cabinet','n',.37),at('window','n',.67),at('banquet','w',.51)),
    '民居B':kit(reed,'grid','leaf',
      at('window','n',.43),at('plant','e',.37),at('plant','e',.73),at('bench','w',.3)),
    '民居C':kit(['#ba9389','#796c9b','#ffecc3','#544c6e'],'runner','moon',
      at('cabinet','n',.25),at('bench','s',.51,'#bc87a3'),at('banner','w',.4)),
    '民居D':kit(['#a7a597','#6b8aa0','#ffe3a4','#42516a'],'grid','gear',
      at('shelf','n',.32),at('console','n',.65),at('locker','e',.68),at('window','w',.52)),
    '一号仓库':kit(stone,'bands','crate',
      at('crate','n',.25),at('crate','n',.5),at('shelf','n',.76),at('locker','w',.46)),
    '二号仓库':kit(['#92998d','#62838d','#f3deaf','#475967'],'grid','gear',
      at('locker','n',.25),at('console','n',.55),at('shelf','n',.78),at('crate','e',.65)),
    '车站':kit(['#a8a699','#ad5e4a','#ffe1a9','#425967'],'runner','wing',
      at('bench','n',.28),at('bench','n',.66),at('console','e',.56)),
    '工具棚':kit(grain,'grid','gear',at('shelf','n',.48),at('locker','e',.44)),
  },
  skerries:{
    '海风邮局':kit(['#bd9c71','#ac5443','#fff0c9','#385f74'],'runner','wing',
      at('cabinet','e',.22,'#52818a'),at('banner','n',.71),at('crate','w',.61),at('shelf','e',.74)),
    '灯塔值班室':kit(fog,'medallion','moon',
      at('console','n',.33),at('window','n',.71),at('locker','w',.49,'#c9694e')),
    '帆船工坊':kit(tide,'grid','gear',
      at('shelf','n',.31),at('banner','n',.72,'#346e83'),at('bench','w',.32),at('crate','e',.57)),
    // 空邮机库 has its own aircraft, taxi area and cutaway. Leave it alone.
  },
  spool:{
    '红谷仓':kit(['#b5865b','#c66342','#ffdf94','#724237'],'bands','egg',
      at('banner','n',.5,'#ddad55'),at('window','n',.8),at('bench','w',.37),at('shelf','e',.64)),
    '玻璃温室':kit(['#a7bd92','#4e9a83','#fff1ba','#395f57'],'tiles','leaf',
      at('window','n',.24),at('window','n',.55),at('plant','w',.38),at('shelf','e',.4),at('plant','e',.71)),
  },
};

export function villageRoom(mapId:string,name:string,_type:string):PlushRoomStyle|undefined {
  return rooms[mapId]?.[name];
}
