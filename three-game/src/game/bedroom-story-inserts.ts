import type { StoryBeat } from './origin-progress';
import toys from '../assets/new-campaign/cg-wake-toy-chest.webp';
import windmill from '../assets/new-campaign/cg-spool-windmill.webp';
import lantern from '../assets/new-campaign/cg-outpost-lantern.webp';
import lastThread from '../assets/new-campaign/cg-home-insert.webp';

type Localized = readonly [title: string, text: string, alt: string, caption: string];
type Insert = {id: string; image: string; zh: Localized; en: Localized};

// These are extra pages within existing beats, never new campaign flags.
const scenes = {
  wake: {
    id: 'wake-toy-chest', image: toys,
    zh: ['箱子里谁在说话？', '“我可没醒。”栗栗从箱沿露出半个脑袋。跳跳已经把线轴推到小黄脚边。金线一头绕住了帽上的星星，另一头往窗外拉，远远传来一声钟响。',
      '栗栗探出毛绒玩具箱，跳跳抱着线轴。小黄看见金线通向窗边。', '玩具箱里的悄悄话'],
    en: ['Who Said That?', '“I’m not awake,” said Chestnut, peeking over the rim. Hopper rolled a spool to Sunny’s feet. One end of the thread caught on the star on his cap. The other tugged toward the window, where a faraway bell rang.',
      'Chestnut peeks out of the toy chest as Hopper holds a spool. Sunny follows a thread toward the window.', 'A WHISPER IN THE TOY BOX'],
  },
  spool: {
    id: 'spool-windmill', image: windmill,
    zh: ['先别剪', '“剪掉最快。”送信经过的邮差刚摸出剪刀，小黄就按住了线：“那不就把回家的路也剪掉了？”风车慢慢转起来，扯住麦穗的最后一个结也开了。邮差指了指远处的钟楼：“来镇上找我吧。”',
      '小黄和邮差在麦田的木风车旁接住一缕松开的金线。', '麦浪花丘'],
    en: ['Don’t Cut It', '“Quickest to cut it,” said a passing postman. Sunny held down the thread. “Wouldn’t that cut my way home, too?” The mill turned and the last knot came loose. The postman pointed at the bell tower. “Come find me in town.”',
      'Sunny and the postman take a loose golden thread beside the wooden windmill.', 'WHEATFIELD HILLS'],
  },
  outpost: {
    id: 'outpost-lantern', image: lantern,
    zh: ['借我站一会儿', '小黄把灯放在雪地里，正要走，又蹲了回来。他把浪条挂在灯旁挡风：“借我靠一会儿，就一会儿。”等手暖了，他才起身。那盏灯仍亮着。',
      '雪地里小黄坐在暖灯旁，毛绒海鸥浪条守着灯和连向远处的金线。', '雪夜哨站'],
    en: ['Just One Minute', 'Sunny put the lantern down, started to leave, then sat back beside it. He hung Ripple up to block the wind. “Let me lean here a minute.” When his wings were warm, he got up. The lantern was still burning.',
      'Sunny rests by a warm lantern in the snow. Ripple hangs beside it and the golden thread.', 'FROSTEDGE OUTPOST'],
  },
  home: {
    id: 'home-last-thread', image: lastThread,
    zh: ['那头还有一只枕头', '御花园里，门上的金星和小黄帽上的一模一样。那一头，还是昨晚留在枕角的金线。他把线握紧，从原来的门钻回去。',
      '小黄举起金线围成的小门，门里露出原来那张床和青绿拼布被。', '最后一根线'],
    en: ['A Pillow on the Other Side', 'The garden gate bore the same gold star as Sunny’s cap. Through it he could see the thread he’d tucked under the pillow. He held it tight and stepped back through the door he’d left by.',
      'Sunny holds a little golden doorway. Through it he can see the old bed and its teal patchwork quilt.', 'THE LAST THREAD'],
  },
} as const satisfies Partial<Record<StoryBeat, Insert>>;

export function campaignInsert(beat: StoryBeat, locale: 'zh' | 'en') {
  if (!(beat in scenes)) return undefined;
  const scene = scenes[beat as keyof typeof scenes];
  const [title, text, alt, caption] = scene[locale];
  return { id: scene.id, image: scene.image, title, text, alt, caption };
}

