// Complete labels take precedence over shorter inventory words in i18n's longest-match pass.
// E.g. 面包屑鼠 names a creature, not the food drop 面包屑 followed by a suffix.
export const COMBAT_ENTITY_EN: [string, string][] = [
  // Duck Town, training and the park.
  ['镇中心', 'Town Center'], ['市政厅', 'Town Hall'], ['购物中心', 'Shopping Mall'],
  ['训练车库', 'Training Garage'], ['靶场配装', 'Range Kit'],
  ['玩具箱库房', 'Toy Box Warehouse'], ['冰激凌小屋', 'Ice Cream Cottage'],
  ['冰淇淋店', 'Ice Cream Shop'], ['汉堡店', 'Burger Stand'], ['乐园售票处', 'Park Ticket Booth'],

  // Wheatfield Hills.
  ['沉船礁', 'Wreck Reef'], ['灌渠水磨坊', 'Irrigation Mill'], ['麦穗道', 'Wheat Lane'], ['红谷仓', 'Red Barn'], ['蜜蜂花丘', 'Honeybee Hill'],
  ['玻璃温室', 'Glasshouse'], ['西北粮站', 'Northwest Granary'], ['东南邮亭', 'Southeast Mail Kiosk'],

  // Sunset Isles. Keep the island names aligned with the map picker.
  ['雏鸭港', 'Duckling Harbor'], ['风车岬', 'Windmill Point'], ['空邮岛', 'Airmail Isle'],
  ['北灯岛', 'Beacon Isle'], ['晚霞灯塔', 'Sunset Lighthouse'], ['潮钟岛', 'Tidebell Isle'], ['归帆湾', 'Homeward Bay'],
  ['南风牧场', 'Southwind Ranch'], ['贝壳礁', 'Seashell Reef'],
  ['空邮机库', 'Airmail Hangar'], ['海风邮局', 'Sea Breeze Post Office'],
  ['灯塔值班室', 'Keeper’s Lodge'], ['帆船工坊', 'Sail Loft'],
  ['北礁码头', 'North Reef Pier'], ['南湾渡口', 'South Bay Ferry'],
  ['雾针岛', 'Mistneedle Isle'], ['雾针岛降落区', 'Mistneedle Airstrip'],
  ['雾针岛观星箱', 'Mistneedle Observatory Chest'],
  ['东灯塔', 'East Lighthouse'], ['黑帆号', 'Black Sail'],

  // Oasis and palace. Hints share a line with the stage number and the next room.
  ['西陪葬室', 'West Burial Chamber'], ['东陪葬室', 'East Burial Chamber'],
  ['四境试炼、星月双廊与王座终庭', 'Four trials, twin galleries and the Throne Hall'],
  ['月桂回廊', 'Laurel Gallery'], ['星火回廊', 'Starfire Gallery'],
  ['沿蓝雪道向西 · 走南门', 'Blue trail west · South gate'],
  ['寒晶东门出 · 向东走铜道', 'East gate · Bronze path east'],
  ['走军械厅北门 · 过绯红长廊', 'North gate · Crimson Gallery'],
  ['烈焰西门出 · 越旗庭向西', 'West gate · Cross Flag Court'],
  ['雷达东门出 · 沿金阶入宫', 'East gate · Up the gold steps'],

  // Keep these names consistent with the in-game field guide.
  ['麦穗稻草鸭', 'Straw Duck'], ['丰收金麦穗', 'Golden Ear'],
  ['自爆鸭', 'Pop Duck'], ['护盾鸭', 'Shield Duck'], ['粘液鸭', 'Slime Duck'],
  ['铃铛雀', 'Bell Finch'], ['弹簧绒兔', 'Spring Hare'], ['面包屑鼠', 'Crumb Mouse'],

  // Special containers, quest items and HUD labels.
  ['失散的空邮信', 'Lost Airmail'], ['失散的邮袋', 'Lost Mailbag'],
  ['小翼的求救信', 'Wing’s SOS'], ['海盗藏宝图', 'Pirate Treasure Map'],
  ['黑帆藏宝图', 'Black Sail’s Map'], ['黑帆藏宝箱', 'Black Sail Chest'],
  ['黑帆宝箱钥匙', 'Black Sail Key'], ['落日珍珠', 'Sunset Pearl'],
  ['金色船长帽', 'Golden Captain’s Hat'],
  ['空邮救援机', 'Airmail Rescue Plane'], ['霜鹰武装直升机', 'Frosthawk Gunship'],
  ['三连发火箭', 'Rocket Trio'], ['垃圾炮', 'Scrap'],
];
