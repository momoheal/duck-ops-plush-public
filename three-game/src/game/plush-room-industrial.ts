import type { PlushRoomStyle } from './plush-room-types';

type Fixture = PlushRoomStyle['fixtures'][number];
const hang = (kind: Fixture['kind'], wall: NonNullable<Fixture['wall']>, at: number, tint?: string): Fixture =>
  tint ? { kind, wall, at, tint } : { kind, wall, at };

const room = (base: string, accent: string, light: string, dark: string,
  pattern: PlushRoomStyle['pattern'], motif: PlushRoomStyle['motif'], ...fixtures: Fixture[]): PlushRoomStyle =>
  ({ base, accent, light, dark, pattern, motif, fixtures });

// Fixtures are stitched to the existing wall, not placed on the walking surface.
// Positions are measured on the actual inner face (after wallInset). Openings
// keep at least 100 units from the nearest patch centre on the same wall.
const foundry: Record<string, PlushRoomStyle> = {
  // A long line of parcel shelves leads into the warmer furnace district.
  '分拣车间': room('#91b9b9', '#e98144', '#ffedbd', '#355564', 'bands', 'crate',
    hang('shelf','n',.49), hang('console','n',.69,'#497e83'), hang('banner','n',.88),
    hang('cabinet','w',.17,'#f1ad4f'), hang('shelf','w',.49), hang('locker','w',.81),
    hang('window','e',.23), hang('shelf','e',.79,'#548e90'),
    hang('crate','s',.16), hang('banner','s',.44,'#d76647')),
  '炉前控制室': room('#be8a78', '#ffb24c', '#ffe9ad', '#58394b', 'medallion', 'gear',
    hang('window','n',.12,'#ffbf62'), hang('console','n',.32,'#7f5868'),
    hang('console','n',.62,'#476878'), hang('window','n',.84,'#ffa557'),
    hang('locker','w',.19), hang('bench','w',.84), hang('cabinet','e',.72),
    hang('banner','s',.16), hang('banner','s',.84)),
  '主控室': room('#82a9b4', '#ffbb56', '#fff4cf', '#354965', 'tiles', 'gem',
    hang('banner','n',.16), hang('console','e',.26,'#547080'), hang('window','e',.73),
    hang('console','s',.27), hang('cabinet','s',.74,'#41918f')),
  '铸模仓库': room('#b89775', '#58b8af', '#ffe6ad', '#604654', 'grid', 'crate',
    hang('cabinet','n',.25,'#557b85'), hang('shelf','n',.72), hang('locker','e',.28),
    hang('crate','e',.75), hang('banner','s',.82,'#e4834a')),
  '备件库': room('#8ea3a5', '#dd6d47', '#ffefbb', '#394e5b', 'runner', 'gear',
    hang('shelf','n',.18,'#629d9e'), hang('cabinet','n',.5,'#eaa94c'),
    hang('shelf','n',.82,'#629d9e'), hang('locker','w',.67)),
  '机车库': room('#7c9ca7', '#e35e40', '#fff3c4', '#394452', 'bands', 'gear',
    hang('banner','n',.27), hang('console','n',.75), hang('locker','e',.24,'#cb624d'),
    hang('bench','e',.75,'#63889c'), hang('window','s',.84)),
  '炉渣堆场': room('#b5886b', '#ffb448', '#ffe2ad', '#613b43', 'bands', 'gem',
    hang('banner','n',.14), hang('banner','n',.86), hang('cabinet','w',.49),
    hang('crate','s',.21,'#bc6546'), hang('bench','s',.54), hang('locker','s',.82)),
  '发电厂': room('#70a6ac', '#f2b540', '#fff9c9', '#344963', 'medallion', 'gem',
    hang('console','n',.16), hang('window','n',.5,'#69ddd5'), hang('console','n',.84),
    hang('cabinet','w',.23), hang('locker','w',.72,'#4c8997'), hang('banner','e',.17)),
};

// The matching runways share a wing badge. Warm/cool reinforcements and
// mirrored storage walls distinguish west from east even at small zoom.
const airbase: Record<string, PlushRoomStyle> = {
  '西翼机库': room('#bf8c76', '#ec664a', '#ffe6a7', '#583f54', 'runner', 'wing',
    hang('cabinet','n',.12), hang('shelf','n',.32), hang('banner','n',.65,'#de5945'),
    hang('console','n',.86,'#606887'), hang('window','w',.23), hang('locker','w',.76),
    hang('bench','s',.18), hang('banner','s',.82)),
  '东翼机库': room('#80b6ce', '#336c9f', '#f4fbdf', '#314865', 'runner', 'wing',
    hang('console','n',.14,'#3b768c'), hang('banner','n',.35,'#efb445'),
    hang('shelf','n',.68), hang('cabinet','n',.88), hang('window','e',.23),
    hang('locker','e',.76), hang('banner','s',.18), hang('bench','s',.82)),
  '塔台': room('#86c5c6', '#e97554', '#fff0c6', '#38516a', 'medallion', 'wing',
    hang('window','n',.17), hang('console','n',.5,'#398797'), hang('window','n',.83),
    hang('banner','e',.25), hang('cabinet','e',.71)),
  '熔岩油库': room('#ad7868', '#ffad46', '#ffdfad', '#573849', 'bands', 'crate',
    hang('locker','n',.14), hang('banner','n',.86), hang('window','w',.25,'#ff9758'),
    hang('cabinet','w',.74), hang('crate','s',.18), hang('shelf','s',.5), hang('crate','s',.82)),
  '冰封雷达站': room('#83b6d9', '#3869a0', '#dbfff3', '#293c67', 'medallion', 'moon',
    hang('window','n',.14), hang('window','n',.86), hang('locker','e',.5),
    hang('console','s',.18), hang('banner','s',.5,'#58c3be'), hang('console','s',.82)),
  '指挥掩体': room('#85989e', '#dba947', '#ecf5d6', '#35455c', 'grid', 'wing',
    hang('locker','n',.17), hang('console','n',.83), hang('bench','s',.17),
    hang('banner','s',.5,'#d26645'), hang('cabinet','s',.83)),
};

// Snowbound dormitories deliberately break up the icy palette with quilt
// squares and warm wooden tones; the observatory is the smallest room.
const outpost: Record<string, PlushRoomStyle> = {
  '冰封机库': room('#89b3ca', '#428aaf', '#fff0c1', '#3a4b69', 'bands', 'wing',
    hang('locker','n',.1), hang('cabinet','n',.28), hang('banner','n',.73,'#ed8854'),
    hang('console','n',.9), hang('window','w',.2), hang('shelf','w',.51),
    hang('bench','w',.82), hang('banner','e',.19), hang('locker','s',.8)),
  '雷达站': room('#83baba', '#36699b', '#e4fcef', '#294966', 'grid', 'moon',
    hang('console','n',.16), hang('window','n',.5,'#75dadd'), hang('console','n',.84),
    hang('banner','s',.86,'#f5b752'), hang('cabinet','e',.74)),
  '北兵营': room('#cb9e7f', '#d36151', '#ffedc9', '#654358', 'tiles', 'moon',
    hang('bench','n',.12,'#438f9b'), hang('window','n',.37,'#ffcd79'),
    hang('bench','n',.63,'#438f9b'), hang('window','n',.88,'#ffcd79'),
    hang('plant','w',.19), hang('locker','e',.23), hang('locker','e',.76), hang('banner','s',.82)),
  '补给仓': room('#88b5ae', '#d59245', '#ffe9be', '#365e6b', 'grid', 'crate',
    hang('shelf','n',.15), hang('shelf','n',.85), hang('banner','w',.45),
    hang('crate','s',.17), hang('cabinet','s',.5,'#608996'), hang('crate','s',.83)),
  '指挥所': room('#7599ba', '#f0b548', '#f5f7dc', '#313f63', 'runner', 'gem',
    hang('window','n',.12), hang('console','n',.73), hang('locker','w',.86),
    hang('bench','e',.14), hang('banner','s',.14), hang('console','s',.38,'#4e919c'),
    hang('console','s',.62,'#4e919c'), hang('banner','s',.86)),
  '南机修库': room('#90a8aa', '#e87b42', '#ffebc0', '#354a65', 'bands', 'gear',
    hang('shelf','n',.15), hang('console','n',.85), hang('locker','e',.33,'#ba6c4f'),
    hang('bench','s',.19), hang('cabinet','s',.49), hang('banner','s',.8)),
  '冰塔观测所': room('#9eabcf', '#4d669c', '#f2f5ec', '#433e65', 'medallion', 'moon',
    hang('window','n',.26,'#7ce2df'), hang('console','n',.74), hang('banner','e',.63,'#efb963')),
  '雪下军械库': room('#8396ad', '#e19a55', '#f3f2d9', '#38435e', 'tiles', 'crate',
    hang('locker','n',.14), hang('locker','n',.86), hang('banner','w',.49),
    hang('shelf','s',.19), hang('cabinet','s',.5), hang('shelf','s',.81)),
};

const districts: Record<string, Record<string, PlushRoomStyle>> = { foundry, airbase, outpost };
export function industrialRoom(mapId: string, name: string, type: string): PlushRoomStyle | undefined {
  const district = districts[mapId];
  if (!district) return; // The postal hangar in Skerries has custom doors, packages and floor guides.
  return district[name] ?? (type === 'wood' ? outpost['北兵营'] : type === 'tile' ? foundry['主控室']
    : mapId === 'airbase' ? airbase['指挥掩体'] : mapId === 'foundry' ? foundry['备件库'] : outpost['补给仓']);
}
