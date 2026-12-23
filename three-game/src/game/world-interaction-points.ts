/** Authored non-colliding points of interest in the outdoor campaign.
 * World positions indicate reachable space beside existing props, never the
 * centers of solid fixtures. Bedroom stations and the rose garden stay separate.
 */
import { MILL_BRANCH_POINTS } from './mill-branch';
import { REEF_POINTS } from './reef-branch';
import { cachePoint } from './trail-caches';
import type { RaidMapId } from './map';

export type WorldInteractionKind = 'crank' | 'rustle' | 'ring' | 'listen' | 'inspect' | 'stamp' | 'signal' | 'warm' | 'play' | 'water' | 'radio';

export type WorldInteractionPoint = Readonly<{
  id: string;
  x: number;
  y: number;
  z?: number;
  /** Optional visual response origin on the fixture, not the walk-up trigger. */
  effect?: Readonly<{ x: number; y: number; z?: number }>;
  kind: WorldInteractionKind;
  /** Local dialogue/reaction only; never counts toward an extracted tour. */
  flavorOnly?: true;
  /** Optional prerequisite in this raid; an unmet attempt never records a visit. */
  requiresVisit?: string;
  lockedZH?: string;
  lockedEN?: string;
  labelZH: string;
  labelEN: string;
  linesZH: readonly string[];
  linesEN: readonly string[];
  /** Optional equivalent English copy for a short touch-landscape subtitle. */
  compactEN?: string;
  compactZH?: string;
  echoZH?: readonly string[];
  echoEN?: readonly string[];
}>;

const POINTS: Partial<Record<RaidMapId, WorldInteractionPoint[]>> = {
  bedroom: [
    {
      id: 'annex-dollhouse-mat', x: 1902, y: 318, kind: 'inspect', flavorOnly: true,
      effect: { x: 1894, y: 282, z: 7 },
      labelZH: '看看小屋的门垫', labelEN: 'Look at the doormat',
      linesZH: ['门垫缝得真软，难怪小脚印都没声音。','踩了也不响。那就一个人跳两格。'],
      linesEN: ['Soft mat. Even footprints tiptoe.','No sound. I can hop twice.'],
      echoZH: ['轻一点，别踩歪了。'], echoEN: ["Careful. It's just been straightened."],
    },
  ],
  spool: [
    ...MILL_BRANCH_POINTS,
    {
      id: 'mending-nook', x: 270, y: 506, kind: 'inspect',
      labelZH: '看看补补角', labelEN: 'Visit the Mending Nook',
      linesZH: ['小门能穿过谷仓，补好的袜子放在箱里。','一只袜子值不了多少，却暖了一整只脚。'],
      linesEN: ['The side door cuts through the barn. A mended sock is in the crate.','Not much for one sock, but it warms a whole foot.'],
      echoZH: ['先说好，我只会补洞，不会补另一只。'],
      echoEN: ["I can mend a hole. I can't mend a missing sock."],
    },
    {
      id: 'wheat', x: 304, y: 1008, kind: 'rustle',
      effect: { x: 302, y: 963, z: 15 },
      labelZH: "拂过麦穗", labelEN: "Brush the wheat",
      linesZH: ["沙沙的，像掀开被角。","它们的头发比我整齐。"],
      linesEN: ["Sounds like the corner of a quilt.","Even the wheat combs its feathers."],
      echoZH: ["麦子早起，你赖床。","嘘，别把麦子吵醒了。"],
      echoEN: ["The wheat got up before you.","Shh. Let the wheat sleep."],
    },
    {
      id: 'windmill', x: 1232, y: 400, kind: 'crank',
      effect: { x: 1220, y: 379, z: 44 },
      labelZH: "扳动灌溉泵", labelEN: "Work the irrigation pump",
      linesZH: ["慢一点，水得先流到最远那一畦。","你灌到第几畦啦？我数到第三畦就忘了。"],
      linesEN: ["Easy. Let the water reach the far row first.","Which row are you on? I lost count after three."],
      echoZH: ["浅浅一层就够啦。","别问我，我数到二。"],
      echoEN: ["A little water goes a long way.","Don't ask me. I counted to two."],
    },
  ],
  island: [
    {
      id: 'postcard', x: 1168, y: 1008, kind: 'stamp',
      effect: { x: 1218, y: 1013, z: 29 },
      labelZH: "盖鸭掌邮戳", labelEN: "Stamp a postcard",
      linesZH: ["地址就写，小朋友的枕头边。","邮票上这脚印，不是我踩坏的。"],
      linesEN: ["Address: right beside the child's pillow.","That footprint was already on the stamp."],
      echoZH: ["写得再大点，邮差没带眼镜。","那盖你自己的脚印嘛。"],
      echoEN: ["Write bigger. The postduck forgot glasses.","Then stamp it with your own foot."],
    },
    {
      id: 'town-clock', x: 2224, y: 1008, kind: 'ring',
      effect: { x: 2265, y: 987, z: 98 },
      labelZH: "听钟楼报时", labelEN: "Hear the town clock",
      linesZH: ["这一下，是在催我们回家？","听钟声，比看表慢半拍。"],
      linesEN: ["Is that the bell that calls us home?","The chime feels slower than a clock."],
      echoZH: ["别急，还没到晚饭。","你刚才眨眼就慢了半拍。"],
      echoEN: ["Easy. It's not dinner yet.","You blinked half a beat late, too."],
    },
  ],
  skerries: [
    ...REEF_POINTS,
    {
      id:'mistneedle-flight-note', kind:'inspect', flavorOnly:true, x:1548, y:1191,
      effect:{x:1565,y:1178,z:61},
      labelZH:'读空邮飞行牌', labelEN:'Read the flight board',
      linesZH:['东南海上有座雾针岛，没桥。开空邮机飞过去，对准跑道再降落。岛上的观星箱里藏了件护甲。'],
      linesEN:['Mistneedle Isle is southeast across open water. Take the mail plane, land on the strip, and look for the observatory chest.'],
      compactZH:'开空邮机往东南飞，在雾针岛跑道降落。',
      compactEN:'Fly southeast. Land at Mistneedle Isle.',
    },
    {
      id:'mistneedle-observatory', kind:'listen', flavorOnly:true, x:3425, y:1835,
      effect:{x:3462,y:1725,z:90},
      labelZH:'听观星台风铃', labelEN:'Listen at the observatory',
      linesZH:['海上没有脚印。原来这些灯只给迷路的飞机引路。带上护甲，记得开飞机回去。'],
      linesEN:['No footprints on the sea. These lights were for lost planes. Take the armor, then fly back.'],
      compactZH:'灯给飞机引路。带上护甲，再飞回去。',
      compactEN:'Pack the armor, then fly back.',
    },
    {
      id: 'annex-tide-tags', x: 3770, y: 1235, kind: 'rustle', flavorOnly: true,
      effect: { x: 3770, y: 1327, z: 117 },
      labelZH: '翻看潮铃的到港牌', labelEN: 'Read the tidebell tags',
      linesZH: ['三艘小船都到岸了。最后一栏，签的是一串蟹脚印。','一只螃蟹，能算八个乘客吗？'],
      linesEN: ['Three boats. One left crab prints.','One crab. Eight passengers?'],
      echoZH: ['等它学会写名字再算。'], echoEN: ['Only if it learns to write its name.'],
    },
    {
      id: 'dog-blanket', x: 592, y: 1104, kind: 'inspect',
      effect: { x: 590, y: 1057, z: 13 },
      labelZH: "给狗窝铺好毯子", labelEN: "Tuck in the dog blanket",
      linesZH: ["角叠起来，狗狗就不漏风了。","这毯子上有海盐味。"],
      linesEN: ["Fold the corner. No drafts for this pup.","The blanket smells like sea salt."],
      echoZH: ["给尾巴留个位置。","别把它叠成海苔。"],
      echoEN: ["Leave some room for the tail.","Don't fold it into a seaweed snack."],
    },
    {
      id: 'lighthouse', x: 2896, y: 976, kind: 'signal',
      effect: { x: 2896, y: 1054, z: 244 },
      labelZH: "打个灯号", labelEN: "Flash a greeting",
      linesZH: ["两短一长，意思是我们平安。","灯没回话，海听见了。"],
      linesEN: ["Two short, one long. We're safe.","No reply. I think the sea heard us."],
      echoZH: ["还有一个意思：别忘带饼干。","它害羞，等一会儿。"],
      echoEN: ["Also means: don't forget the biscuits.","It's shy. Give it a minute."],
    },
  ],
  harbor: [
    {
      id: 'annex-buoy', x: 3019, y: 562, kind: 'ring', flavorOnly: true,
      effect: { x: 3113, y: 605, z: 61 },
      labelZH: '敲敲条纹浮标', labelEN: 'Tap the striped buoy',
      linesZH: ['叮。它把海风也敲成了三拍。','再听一次，浪还是慢了半拍。'],
      linesEN: ['Ding. Even the wind keeps time out here.','Listen again. The waves are still half a beat behind.'],
      echoZH: ['浪总是慢半拍。'], echoEN: ['The waves are always half a beat behind.'],
    },
    {
      id: 'dock-lights', x: 1360, y: 848, kind: 'signal',
      effect: { x: 1400, y: 859, z: 44 },
      labelZH: "试亮码头灯串", labelEN: "Test the dock garland",
      linesZH: ["一盏盏亮，像有人在数我们。","暗的那颗留给月亮。"],
      linesEN: ["One by one, like someone's counting us.","Leave the dark spot for the moon."],
      echoZH: ["数到我时，灯闪了两下。","月亮自己带灯。"],
      echoEN: ["Mine blinked twice.","The moon brought its own light."],
    },
    {
      id: 'buoy', x: 912, y: 464, kind: 'play',
      effect: { x: 900, y: 399, z: 21 },
      labelZH: "推一下浮标", labelEN: "Nudge the buoy",
      linesZH: ["它漂回来了。还挺有礼貌。","海浪在替它摇尾巴。"],
      linesEN: ["It floated back. Very polite of it.","The waves wag its tail for it."],
      echoZH: ["那你也跟它点个头。","那是缆绳，你醒醒。"],
      echoEN: ["Give it a nod back.","That's a rope, sleepyhead."],
    },
  ],
  foundry: [
    {
      id: 'annex-ladle', x: 3071, y: 1334, kind: 'inspect', flavorOnly: true,
      effect: { x: 3141, y: 1355, z: 25 },
      labelZH: '看铸勺底印', labelEN: 'Read the ladle stamp',
      linesZH: ['底下盖的是小鸭掌。原来铸铁也要签名。','这一枚可没踩到泥。'],
      linesEN: ['A duck print underneath. Even cast iron gets a signature.','At least this one stayed out of the mud.'],
      echoZH: ['印得比我走路还稳。'], echoEN: ["It's steadier than my walk."],
    },
    {
      id: 'shift-bell', x: 1360, y: 1072, kind: 'ring',
      effect: { x: 1361, y: 1039, z: 34 },
      labelZH: "按换班铃", labelEN: "Ring the shift bell",
      linesZH: ["叮。这一下听起来像收工。","别叮太响，吵醒齿轮了。"],
      linesEN: ["Ding. That sounds like quitting time.","Not too loud. The gears are asleep."],
      echoZH: ["收工可以，零食不能下班。","齿轮哪有你睡得沉。"],
      echoEN: ["Fine. The snack break stays on duty.","Nothing sleeps deeper than you."],
    },
    {
      id: 'warm-radiator', x: 1840, y: 880, kind: 'warm',
      effect: { x: 1880, y: 853, z: 35 },
      labelZH: "靠炉边暖暖翅膀", labelEN: "Warm your wings",
      linesZH: ["暖到翅尖了，刚刚好。","我再站一拍，就一拍。"],
      linesEN: ["Warm right to the tips. Perfect.","One more beat. Just one."],
      echoZH: ["别再靠近，羽毛要卷了。","你上一拍也这么说。"],
      echoEN: ["Stay there or your feathers will curl.","That's what you said a beat ago."],
    },
  ],
  playland: [
    {
      id:'lost-screws', x:2163, y:491, kind:'inspect', effect:{x:2163,y:417,z:30},
      labelZH:'读库房送货条', labelEN:'Read the delivery slip',
      linesZH:['“第三车轮子又掉了。磁铁在东边工具箱里，劳驾把地上的螺丝吸回来。”','纸背上粘着两颗螺丝。还差一颗。'],
      linesEN:['“Cart three lost a wheel again. Grab the magnet in the toolbox to the east and pick up the screws, please.”','Two screws stuck to the back of the slip. One more to go.'],
    },
    {
      id: 'wishing-pool', x: 816, y: 944, kind: 'water',
      effect: { x: 810, y: 867, z: 27 },
      labelZH: "投一枚布纽扣", labelEN: "Toss a cloth button",
      linesZH: ["希望回家时，被窝还是暖的。","这颗纽扣替我把愿望说了。"],
      linesEN: ["I hope the quilt's still warm at home.","That button said my wish for me."],
      echoZH: ["那我希望枕头还有一半。","我听到了，但我不告诉你。"],
      echoEN: ["I hope half the pillow is still free.","I heard. I'm not telling."],
    },
    {
      id: 'fair-bell', x: 1072, y: 592, kind: 'ring',
      effect: { x: 1090, y: 548, z: 39 },
      labelZH: "敲乐园铜铃", labelEN: "Ring the carnival bell",
      linesZH: ["叮当！下一班木马要开啦。","只敲一下，省得熊王听见。"],
      linesEN: ["Ding-dong! The ponies are leaving.","One ring. No need to wake the bear."],
      echoZH: ["你先排队，我假装有票。","熊睡着时也不漏听零食。"],
      echoEN: ["You line up. I'll pretend I have a ticket.","He can hear snacks in his sleep."],
    },
  ],
  hatchery: [
    {
      id: 'egg', x: 1744, y: 1008, kind: 'listen',
      effect: { x: 1740, y: 952, z: 68 },
      labelZH: "听听蛋壳里面", labelEN: "Listen to the egg",
      linesZH: ["它在里面翻了个身。","小声点，还是给它睡吧。"],
      linesEN: ["Something rolled over in there.","Quiet now. Let it sleep."],
      echoZH: ["也可能是在里面转被窝。","你也记得把嘴闭小一点。"],
      echoEN: ["Maybe it's turning its blanket over.","Use your tiny whisper, then."],
    },
    {
      id: 'reed-flute', x: 1520, y: 368, kind: 'play',
      effect: { x: 1530, y: 299, z: 26 },
      labelZH: "吹一声苇哨", labelEN: "Play a reed whistle",
      linesZH: ["这声像一只不肯起床的鸭。","吹轻一些，水面只起小圈。"],
      linesEN: ["That sounds like a duck in bed.","Play softly. Just little ripples."],
      echoZH: ["你能再学自己一遍吗？","这次像样，有鸭味儿了。"],
      echoEN: ["Could you do that impression again?","Better. Very duck-like."],
    },
  ],
  desert: [
    {
      id: 'well', x: 976, y: 976, kind: 'water',
      effect: { x: 980, y: 902, z: 31 },
      labelZH: "摇起绿洲的水桶", labelEN: "Draw a bucket of water",
      linesZH: ["水上飘着一小块天空。","慢一点，别把天空晃洒了。"],
      linesEN: ["There's a little sky in the bucket.","Careful. Don't spill the sky."],
      echoZH: ["天空的旁边还有你的鼻子。","风也要喝一口。"],
      echoEN: ["Your nose is floating next to it.","The wind wants a sip, too."],
    },
    {
      id: 'camel', x: 2288, y: 1840, kind: 'inspect',
      effect: { x: 2286, y: 1794, z: 66 },
      labelZH: "拍拍骆驼的鞍袋", labelEN: "Pat the camel's saddlebag",
      linesZH: ["驼铃响了，它像在打招呼。","它不回头，但耳朵在听。"],
      linesEN: ["A saddle bell. I think it said hello.","It didn't turn, but its ears heard."],
      echoZH: ["回一声，别让它等。","你耳朵也这样，就是不承认。"],
      echoEN: ["Say hello back. Don't keep it waiting.","Your ears do that, too. Admit it."],
    },
  ],
  outpost: [
    {
      id: 'snow-scarf', x: 1296, y: 784, kind: 'inspect',
      effect: { x: 1410, y: 791, z: 40 },
      labelZH: "理好雪鸭围巾", labelEN: "Straighten the snow duck's scarf",
      linesZH: ["给你把围巾拢紧，别冻住嘴。","雪粘上去，像糖霜。"],
      linesEN: ["Scarf up. We can't have a frozen beak.","The snow sticks like frosting."],
      echoZH: ["可别借走它的围巾。","别舔，真的不是糖。"],
      echoEN: ["Don't you dare borrow its scarf.","Don't lick it. It's not sugar."],
    },
    {
      id: 'ice-chime', x: 1616, y: 304, kind: 'ring',
      effect: { x: 1620, y: 373, z: 38 },
      labelZH: "轻敲冰晶", labelEN: "Tap the ice chime",
      linesZH: ["这声好尖，像冰打了个喷嚏。","第二下比第一下更脆。"],
      linesEN: ["Sharp. Like an icicle sneezing.","The second tap rang even clearer."],
      echoZH: ["跟它说一声保重。","轻些，不是让你打鼓。"],
      echoEN: ["Say bless you, then.","Easy. It's not a drum."],
    },
  ],
  airbase: [
    {
      id: 'weather-radio', x: 1008, y: 304, kind: 'radio',
      effect: { x: 1010, y: 206, z: 72 },
      labelZH: "调台听天气", labelEN: "Tune in the weather report",
      linesZH: ["嘶啦……今天适合晒羽毛。","还说有风。这条我信。"],
      linesEN: ["Kshhh... good drying weather for feathers.","They also said wind. I believe that."],
      echoZH: ["播报里的鸭比你念得慢。","我耳朵都吹歪了。"],
      echoEN: ["That radio duck talks slower than you.","My ears already blew sideways."],
    },
    {
      id: 'wing-badge', x: 2320, y: 784, kind: 'inspect',
      effect: { x: 2320, y: 728, z: 28 },
      labelZH: "擦擦机翼徽章", labelEN: "Polish the wing patch",
      linesZH: ["擦出来一只小翅膀。","灰擦掉了，旧划痕留着吧。"],
      linesEN: ["There was a little wing under the dust.","Dust off. Let's keep the old scratch."],
      echoZH: ["擦干净了，好认自己的机位。","它不是新的，也不用装新的。"],
      echoEN: ["Now we'll know which plane is ours.","It's not new. It needn't pretend."],
    },
  ],
  mausoleum: [
    {
      id: 'arch-echo', x: 1744, y: 2448, kind: 'listen',
      effect: { x: 1700, y: 2514, z: 43 },
      labelZH: "在凯旋门下喊一声", labelEN: "Call into the triumphal arch",
      linesZH: ["喂？回声比我还拖腔。","小声喊，它也会小声回我。"],
      linesEN: ["Hello? The echo draws it out more than me.","Whispering gets a whisper back."],
      echoZH: ["门学话比你学得快。","别说饼干，它会跟你要。"],
      echoEN: ["The arch is a quick learner.","Don't say biscuit. It'll want one."],
    },
    {
      id: 'banner', x: 1840, y: 2928, kind: 'rustle',
      effect: { x: 1847, y: 2862, z: 79 },
      labelZH: "抖开王宫旧旗", labelEN: "Unfurl the palace pennant",
      linesZH: ["旗角缝了两遍，难怪没散。","它站得比我们都直。"],
      linesEN: ["Double stitches. No wonder it held.","It stands straighter than any of us."],
      echoZH: ["没拆掉就好，我们还得回家。","挺胸。你也能站那么直。"],
      echoEN: ["Leave it stitched. We've a walk home.","Chin up. You can stand tall, too."],
    },
  ],
};

for (const id of Object.keys(POINTS) as RaidMapId[]) {
  const point = cachePoint(id);
  if (point) POINTS[id]?.push(point);
}

const NONE: readonly WorldInteractionPoint[] = Object.freeze([]);
export const getWorldInteractionPoints = (mapId: string): readonly WorldInteractionPoint[] =>
  Object.prototype.hasOwnProperty.call(POINTS, mapId) ? POINTS[mapId as RaidMapId] ?? NONE : NONE;
