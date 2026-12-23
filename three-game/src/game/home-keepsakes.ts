import type { RaidMapId } from './map';

// Save ids still refer to their original loot table entries. A rubbing of the
// chapter's stitch pattern has no sell value, whether found in the field or brought by an ally.
// The durable stitches are exactly the qualified linearClears, not an RNG gate.
export type HomeKeepsake = { id: string; name: { zh: string; en: string }; zh: string; en: string }

export const homeStitches = {
  bedroom: { id: 'sock', name: { zh: '星星袜', en: 'Star Stocking' }, zh: '她缝的星星！线头还在枕头底下。', en: 'Her star! The thread runs under her pillow.' },
  island: { id: 'radio', name: { zh: '鸭掌邮票', en: 'Duck Stamp' }, zh: '这是我的脚印。谁偷盖的？', en: 'My footprint! Who made me a stamp?' },
  spool: { id: 'hdd', name: { zh: '风车八音盒', en: 'Windmill Music Box' }, zh: '少了最后三个音。我会哼！', en: 'Three notes missing. I can hum them!' },
  skerries: { id: 'chem', name: { zh: '瓶中灯塔', en: 'Bottled Beacon' }, zh: '闪了三下！我也眨三下。', en: 'Three flashes! Three blinks back.' },
  harbor: { id: 'chip', name: { zh: '窗格地址牌', en: 'Window Tag' }, zh: '寄到枕头左边。收件人，嘿嘿，是我。', en: 'Left side of the pillow. That’s my address!' },
  foundry: { id: 'tablet', name: { zh: '月牙弯针', en: 'Moon Needle' }, zh: '弯的正好，能绕着星星缝。', en: 'Just the curve I need to sew a star.' },
  playland: { id: 'drone', name: { zh: '双座糖果轮', en: 'Candy Wheel' }, zh: '别坐满呀，给她留个位子。', en: 'Scoot over. Save her a seat!' },
  hatchery: { id: 'statue', name: { zh: '晚安蛋', en: 'Goodnight Egg' }, zh: '轻点儿。它刚回了我三声晚安。', en: 'Shh. It tapped goodnight three times.' },
  desert: { id: 'tear', name: { zh: '红结驼铃', en: 'Ribbon Bell' }, zh: '叮，叮，叮。原来是那三个音！', en: 'Ding, ding, ding. The missing notes!' },
  outpost: { id: 'laptop', name: { zh: '围巾小夜灯', en: 'Scarf Lamp' }, zh: '灯也怕冷呀？分你半条围巾。', en: 'Cold, little lamp? Take half my scarf.' },
  airbase: { id: 'heart', name: { zh: '熊熊对讲机', en: 'Teddy Radio' }, zh: '熊熊，收到请回话。别打呼噜！', en: 'Come in, Teddy. Snoring doesn’t count!' },
  mausoleum: { id: 'brain', name: { zh: '枕边星绣章', en: 'Pillow Star' }, zh: '这针歪了点。嗯，是她缝的。', en: 'That crooked stitch… she made this.' },
} as const satisfies Record<Exclude<RaidMapId, 'vehicleRange'>, HomeKeepsake>;

export const keepsakes: readonly HomeKeepsake[] = [
  ...Object.values(homeStitches),
  { id: 'micro', name: { zh: '蝴蝶放大镜', en: 'Butterfly Lens' }, zh: '她缝的线里，藏着一根猫毛。', en: 'A cat hair in her stitching!' },
  { id: 'vase', name: { zh: '鲸鱼花瓶', en: 'Whale Vase' }, zh: '放一朵小花，它就会喷水吗？', en: 'Will it spout if I add a daisy?' },
  { id: 'trophy', name: { zh: '胡萝卜奖杯', en: 'Carrot Cup' }, zh: '颁给第一个乖乖睡觉的兔子。', en: 'First bunny asleep wins the cup!' },
  { id: 'rocket', name: { zh: '萝卜火箭', en: 'Carrot Rocket' }, zh: '兔子别咬！还没倒数呢！', en: 'Don’t nibble it! We haven’t launched!' },
  { id: 'gold', name: { zh: '巧克力金币', en: 'Choco Coins' }, zh: '兜里怎么黏黏的？哎呀，我的钱！', en: 'Why is my pocket sticky? My money!' },
  { id: 'watch', name: { zh: '白兔怀表', en: 'Bunny Watch' }, zh: '还来得及，天还没亮。', en: 'Still dark. I’ve got time.' },
  { id: 'camera', name: { zh: '草莓相机', en: 'Berry Camera' }, zh: '说茄子！等等，我又拍到自己了。', en: 'Smile! Oops. Another selfie.' },
  { id: 'flight_log', name: { zh: '纸飞机地图', en: 'Paper Plane Map' }, zh: '对折一下，回家的路就短一半。', en: 'Fold it in half. Halfway home!' },
  { id: 'jet_part', name: { zh: '彩虹风车', en: 'Rainbow Pinwheel' }, zh: '我跑快点，你就转快点，好不好？', en: 'I’ll run faster if you spin faster.' },
  { id: 'ace_helmet', name: { zh: '飞行鸭玩偶', en: 'Pilot Plush' }, zh: '飞行员先生，枕头上能降落吗？', en: 'Captain, can we land on a pillow?' },
];

export function chapterKeepsake(map: RaidMapId) {
  return map === 'vehicleRange' ? undefined : homeStitches[map];
}
