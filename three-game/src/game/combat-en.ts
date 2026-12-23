// Combat text reaches both the 2D HUD and the WebGL overlay via translate().
// Keep full authored cues intact: translating substrings like "exit" or "lock"
// before the complete sentence can leave mixed-language fragments on screen.
export const COMBAT_EN: [string, string][] = [
  // Boss spawn warnings, phase changes and attack labels.
  ['隔垄收割', 'Harvest Sweep'],
  ['离开亮起的麦垄，站到两垄之间。', 'Stand between the glowing rows of wheat.'],
  ['多收一垄，注意脚下。', 'One more row gets cut. Watch your step!'],
  ['杏色三重环出现时，向外跑，踩点翻滚，墙挡不住。', 'Run out and roll through each ring. Walls won’t help.'],
  ['震圈扩大。', 'The quake rings are wider.'],
  ['海浪冲击', 'Wave Crash'], ['船长号令', 'Captain’s Call'],
  ['抛锚重击', 'Anchor Drop'], ['狂暴潮汐', 'High Tide'],
  ['横移躲开扇形浪，离开锚印。搜船长拿钥匙，开北灯岛宝箱。', 'Dodge waves and anchors. Loot the captain for the Beacon Isle chest key.'],
  ['三重潮汐向外推进，侧移或翻滚！', 'Three waves incoming! Sidestep or roll.'],
  ['冲得更远。', 'Longer charges!'],
  ['热浪范围扩大。', 'Heat waves reach farther.'],
  ['青绿蛋巢出现时，清掉刚孵出的小鸡，别让它们围住你。', 'Clear the chicks at the mint nests before they surround you.'],
  ['每窝数量增加。', 'More chicks per nest!'],
  ['冰蓝三面棱墙出现时，朝元帅方向的缺口走，受困就打碎冰墙。', 'Take the gap facing the Marshal or break through the ice.'],
  ['冰墙延长。', 'Longer ice walls!'],
  ['绯红并排弹道出现时，绕到侧后方避开正面齐射。', 'When the red lanes appear, circle behind the Guard.'],
  ['三列增至五列。', 'Five lanes instead of three!'],
  ['朱红贯穿航线出现时，横穿航线，别顺着飞机跑。', 'Cross the red flight path. Don’t run along it.'],
  ['双机交叉扫射。', 'Two planes crossing paths!'],
  ['青色扫描扇出现时，扫描结束前躲到墙后，别让它看见你。', 'Get behind a wall before the blue scan ends.'],
  ['锁定后连发三弹。', 'Three shots after lock-on!'],
  ['金色日轮出现时，走出光斑，等余热散去。', 'Leave the sunspots and wait for the heat to fade.'],
  ['再添两处日斑。', 'Two more sunspots!'],
  ['红眼狂暴，裂地分三道。', 'Red-eye rage! The ground splits three ways.'],
  ['紫色锁链印出现时，离开王印，已定身就翻滚解开。', 'Leave the purple seal. Roll to break free if caught.'],
  ['定身更久。', 'The bind lasts longer.'],

  // Follow-ups: the name is also used on its own in the health bar.
  ['回垄风', 'Backdraft'], ['换到刚割过的麦垄', 'Move to a cut row'],
  ['脚印回响', 'Echo Steps'], ['别踩回三次震地的脚印', 'Avoid all three prints'],
  ['退潮漩涡', 'Undertow'], ['横跨蓝绳，避开回流', 'Cross the blue ropes'],
  ['铁钩收缆', 'Reel In'], ['离开身后的拖索', 'Dodge the towline behind you'],
  ['炉心回压', 'Backblast'], ['躲进内圈或实墙后', 'Get inside or behind a wall'],
  ['绒线哺育', 'Nursery Thread'], ['踩断绿线，阻止幼崽披甲', 'Cut green threads to stop armor'],
  ['冰室封冻', 'Ice Cell'], ['走出缺口或打破一块冰', 'Find a gap or break the ice'],
  ['铁幕换防', 'Guard Shift'], ['抢占任一绿扣，打断换防', 'Stand on a green button'],
  ['双翼余焰', 'Afterburn'], ['离开两侧余焰带', 'Avoid both trails of fire'],
  ['静默回声', 'Silent Echo'], ['停步半秒或躲到墙后', 'Stop for 0.5s or take cover'],
  ['日蚀反转', 'Eclipse'], ['日斑熄灭后，圆心安全', 'Center safe once spots fade'],
  ['脱线玩偶', 'Unraveled'], ['踩住任一纽扣，缝合裂口', 'Hold a button to mend the tear'],
  ['金印征召', 'Royal Call'], ['进入绿印，阻止近卫登场', 'Block guards on the green seal'],
  ['先离开王印，再回踩', 'Step off the seal, then back on'],
  ['断线', 'Thread cut'], ['绒线全断！', 'All threads cut!'],
  ['冰室瓦解！', 'Ice cell shattered!'], ['回声丢失', 'Echo lost'],
  ['静默成功！', 'Silence worked!'], ['回踩王印！', 'Back on the seal!'],
  ['王印已夺！', 'Seal captured!'], ['换防中断！', 'Shift stopped!'],
  ['缝好了！', 'All sewn up!'], ['换防完成', 'Shift complete'],
  ['绒甲', 'Felt armor'], ['棉絮漏出来了！', 'Stuffing’s coming out!'],
  ['炉心过热！', 'Core overheated!'], ['回声落空！', 'Echo missed!'],

  // Raid briefing and quest messages. Item and map names live in combat-en-entities.
  ['运输机迫降 · 找邮件或直奔东灯塔救小翼', 'Crash landing! Find the mail or rescue Wing at the East Lighthouse.'],
  ['北灯岛挑战黑帆船长 · 搜钥匙开宝箱', 'Beat Black Sail on Beacon Isle. Loot the key and open the chest.'],
  ['黑帆藏宝箱上锁了 · 搜索黑帆船长取得钥匙', 'Chest locked · Loot Black Sail for the key'],
  ['我被海盗困在东灯塔，红围巾是信号！', 'Pirates trapped me at the East Lighthouse! Look for my red scarf!'],
  ['最后一袋邮件，拜托你送回港口！', 'One last mailbag! Please bring it back to port.'],
  ['钥匙已登记 · 北灯岛灯塔以东的宝箱', 'Key found · Chest east of Beacon Isle’s lighthouse'],
  ['发现暗格', 'Secret compartment!'],
  ['掩护压制', 'Covering fire'], ['破盾！', 'Shield broken!'],
  ['近卫应召', 'Royal guards!'], ['船长号令！', 'Captain’s Call!'], ['冰雷', 'Ice mine'],
  ['叮！跟上', 'Ding! Follow me!'], ['叮！', 'Ding!'], ['溜啦！', 'Gotta run!'],

  // Compact air, squad and touch prompts.
  ['载具锁定', 'Vehicle locked'], ['降落中', 'Landing'],
  ['左键开火 · 落地后按 E 离开', 'Click to fire · Land, then E to exit'],
  ['驾驶员生命', 'Driver HP'], ['11/11 · 留在绿圈内', '11/11 · Stay in the ring'],
  ['右侧拖动射击 · 点键下车', 'Drag to fire · Tap to exit'], ['左键射击 · E 下车', 'Click to fire · E to exit'],
  ['松开摇杆悬停', 'Release stick to hover'], ['WASD 移动 · 松开悬停', 'WASD · Release to hover'],
  ['停靠中 · 寻找开阔空地', 'Parked · Find open ground'],
  ['电台 · ', 'Radio · '], ['互动', 'Chat'],
  ['退场', 'OUT'], ['乘车', 'Aboard'], ['挡击', 'Guard'], ['联击', 'Link'],
  ['已登机 · 同行中', 'Aboard'], ['排障', 'Clear'], ['玩具电台', 'Toy Radio'],

  // Raw talent text can also appear outside the localized operator cards.
  ['手枪与冲锋枪伤害 +10%', 'Pistol and SMG damage +10%'],
  ['翻滚距离 +20% · 搜索快 12%', 'Roll distance +20% · Search speed +12%'],
  ['背包再 +4 格', 'Bag slots +4'], ['背包再 +3 格', 'Bag slots +3'],
  ['翻滚冷却 −10%', 'Roll cooldown −10%'], ['翻滚冷却 −15%', 'Roll cooldown −15%'],
  ['搜索快 15%', 'Search speed +15%'], ['移速再 +4%', 'Move speed +4%'],
  ['移速再 +5%', 'Move speed +5%'], ['移速再 +7%', 'Move speed +7%'],
  ['快递袋', 'Mailbag'], ['空中侦察', 'Air Recon'], ['加急空邮', 'Air Express'],
  ['羊绒内衬', 'Soft Lining'], ['安全带', 'Safety Belt'], ['防风夹克', 'Wind Jacket'],
  ['顺风', 'Tailwind'], ['俯冲', 'Dive'], ['返航', 'Home Flight'],
  ['无武器、护甲或补给', 'No weapons, armor or supplies'],
];

// Whole message shapes preserve word order and spacing around variable names.
// Return still-untranslated operands so the normal longest-match pass can use
// the same entity names as the map, backpack and field guide.
export function formatCombatLine(line: string): string {
  if (line.startsWith('发现')) return line.replace(/^发现(普通|优秀|精良|史诗|传说|至臻)物品：(.+)！$/, 'Found $1 loot: $2!');
  if (line.startsWith('还有')) return line.replace(/^还有 (\d+) 名首领存活$/, (_, n) => n === '1' ? '1 boss left' : n + ' bosses left');
  if (line.startsWith('一枪 ') || line.startsWith('一雷 ')) {
    return line.replace(/^(一枪|一雷) (\d+) 杀$/, (_, kind, n) => (kind === '一枪' ? 'One shot' : 'One grenade') + ' · ' + n + ' kills');
  }
  if (line.startsWith('⚠ ')) {
    return line.replace(/^⚠ (.+)震地！附近鸭匪被唤醒$/, '⚠ $1 shook the ground! Raiders alerted')
      .replace(/^⚠ (.+)召来 (\d+) 名增援$/, '⚠ $1 called in $2 reinforcements');
  }
  if (line.startsWith('E 进入')) return line.replace(/^E 进入(.+)$/, 'E · Enter $1');
  if (line.startsWith('闪光命中 ')) return line.replace(/^闪光命中 (\d+) 个目标，目眩 2\.6 秒$/, (_, n) => n + (n === '1' ? ' target' : ' targets') + ' blinded for 2.6s');
  // These effects may be paired in a single card. Preserve live balance numbers.
  if (line.includes('每秒 ')) {
    return line.replace(/灼烧 ([\d.]+) 秒 · 每秒 ([\d.]+)/g, 'Burn: $2 DPS for $1s')
      .replace(/辐射 ([\d.]+) 秒 · 每秒 ([\d.]+) · 目标射击伤害 −([\d.]+)%/g, 'Radiation: $2 DPS for $1s · Foe damage −$3%')
      .replace(/；Radiation:/g, ' · Radiation:');
  }
  if (line.includes('发射背包中价值最低的垃圾')) {
    return line.replace(/发射背包中价值最低的垃圾，价值越高伤害越高，上限 (\d+)。无垃圾时停火/g,
      'Uses your cheapest junk. More value = more damage (max $1). Needs junk.');
  }
  return line;
}
