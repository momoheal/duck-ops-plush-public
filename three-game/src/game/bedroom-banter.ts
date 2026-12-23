/** A stop is remembered for this raid only. The caller supplies the operator and
 * their radio partner; no line assumes a particular recruit is on the map. */
export type BedroomStop = 'tree' | 'stocking' | 'train' | 'castle' | 'mug';

type Voice = 'me' | 'pal';
type Pair = readonly [zh: string, en: string];
type Scene = readonly [opens: Voice, first: Pair, reply: Pair, last: Pair];
interface StopScript {
  prompt: Pair;
  first: Scene;
  after: BedroomStop;
  callback: Scene;
  again: Scene;
}

const script: Record<BedroomStop, StopScript> = {
  tree: {
    prompt: ['对星星许愿', 'Make a wish'],
    first: ['me',
      ['我想要一双干袜子。', 'I wish for a pair of dry socks.'],
      ['过圣诞呢，胆子大点儿！', 'It’s Christmas. Dream bigger!'],
      ['那……给你也来一双。', 'Okay. A pair for you, too.']],
    after: 'stocking',
    callback: ['me',
      ['我还没许愿呢，你笑什么？', 'Why are you laughing? I haven’t wished!'],
      ['我猜啊，是想要另一只袜子。', 'Let me guess. The other sock?'],
      ['……星星怎么什么都跟你说啊？', 'Can’t that star keep a secret?']],
    again: ['me',
      ['树顶那颗星，是不是有点歪？', 'Is that star on top crooked?'],
      ['你先把脑袋摆正。', 'Try straightening your head.'],
      ['……不许笑。正了。', 'Don’t laugh. That fixed it.']],
  },
  stocking: {
    prompt: ['摸摸圣诞袜', 'Check the stocking'],
    first: ['me',
      ['这袜子都能当睡袋了。', 'This stocking’s a sleeping bag!'],
      ['往里挪挪，给我留个地儿。', 'Scoot over. Save me a spot.'],
      ['那你半夜可不许蹬我。', 'Only if you quit kicking in your sleep.']],
    after: 'tree',
    callback: ['me',
      ['快看，咱俩许的袜子到了！', 'Hey, we got our Christmas socks!'],
      ['咱俩……就一只？', 'One sock? Between us?'],
      ['你睡脚尖，我睡后跟。', 'You get the toe. I’ll take the heel.']],
    again: ['me',
      ['袜子里好像有个硬东西。', 'There’s a lump in the stocking.'],
      ['金币？', 'A gold coin?'],
      ['饼干。去年的。', 'A cookie. From last Christmas.']],
  },
  train: {
    prompt: ['学火车鸣笛', 'Do a train whistle'],
    first: ['me',
      ['呜——查票啦！', 'Choo choo! Tickets, please!'],
      ['半块饼干，行吗？', 'Will half a cookie do?'],
      ['哎，别嚼！那半块是回程票！', 'Stop chewing! That’s your return ticket!']],
    after: 'castle',
    callback: ['pal',
      ['哟，陛下还亲自开火车？', 'Driving a train now, Your Majesty?'],
      ['听说后头有餐车。', 'I heard there was a dining car.'],
      ['那是积木，陛下。', 'Those are building blocks, Your Majesty.']],
    again: ['pal',
      ['怎么又晚点了？', 'What’s the holdup this time?'],
      ['前头有块饼干挡道。', 'A cookie’s blocking the tracks.'],
      ['那你倒是嚼快点儿啊！', 'Well, chew faster!']],
  },
  castle: {
    prompt: ['扮城门守卫', 'Play guard'],
    first: ['me',
      ['哪位？城门可关了啊。', 'Who goes there? The gates are shut.'],
      ['我，来送宵夜的。', 'Late-night snack delivery.'],
      ['稍等！陛下亲自给您开门！', 'Your king will be right down!']],
    after: 'train',
    callback: ['me',
      ['进城得交半块饼干。', 'Half a cookie to enter the castle.'],
      ['我在火车上就交过了！', 'I paid that on the train!'],
      ['你当着我的面给吃了！', 'I watched you eat it!']],
    again: ['me',
      ['这国王我不当了。', 'I quit. No more royal duties.'],
      ['怎么，王冠戴着硌脑袋？', 'Crown too tight?'],
      ['他们说今晚归我洗碗。', 'They put me on dishes tonight.']],
  },
  mug: {
    prompt: ['吹吹热可可', 'Blow on the cocoa'],
    first: ['pal',
      ['说好了，留我一半啊。', 'You’re saving me half, right?'],
      ['放心，我就喝了一口。', 'I’ve only had one sip.'],
      ['一口？我听你换了三次气！', 'One? I heard you stop for air. Twice!']],
    after: 'train',
    callback: ['me',
      ['呼——呼——', 'Pfff… Pffff…'],
      ['小火车又发车啦？', 'Is that little train off again?'],
      ['没，我吹可可呢。', 'No, I’m cooling my cocoa.']],
    again: ['me',
      ['给你留了颗棉花糖。', 'I saved you a marshmallow.'],
      ['一整颗？', 'A whole one?'],
      ['你快点儿。刚才还是。', 'Hurry. It was a second ago.']],
  },
};

export function bedroomBanter(stop: BedroomStop, en: boolean, seen: readonly BedroomStop[]) {
  const part = script[stop];
  // On the first visit, callbacks depend on the order of completed stops.
  // Replays alternate between the return joke and a self-contained scene.
  const visits = seen.filter(previous => previous === stop).length;
  const scene = visits % 2 ? part.again
    : !visits && seen.includes(part.after) ? part.callback : part.first;
  const [opens, first, reply, last] = scene;
  const language = en ? 1 : 0;
  const other: Voice = opens === 'me' ? 'pal' : 'me';
  return {
    prompt: part.prompt[language],
    lines: [
      { who: opens, text: first[language] },
      { who: other, text: reply[language] },
      { who: opens, text: last[language] },
    ],
  } as const;
}
