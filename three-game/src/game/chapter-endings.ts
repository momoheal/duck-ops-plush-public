import type { RaidMapId } from './map';

type Copy = readonly [zh: string, en: string];
type Ending = { title: Copy; alt: Copy; line: Copy; reply?: Copy; earlier?: readonly [sunny: Copy, buddy: Copy] };
const endings: Partial<Record<RaidMapId, Ending>> = {
  bedroom: {
    title: ['床边留根线','A Thread by the Bed'],
    alt: ['小黄在玩具箱旁捧着星星袜，金线沿着卧室地板伸向门外。','By the toy chest, Sunny holds the star stocking as a gold thread trails out of the bedroom.'],
    line: ['小黄从星星袜里抽出一截金线：“等我回来，要是忘了路，就让这根线拉我一把。”','Sunny pulled a bit of gold thread from the stocking. “If I forget the way back, give me a tug.”'],
  },
  spool: {
    title: ['少了三个音','Three Missing Notes'],
    alt: ['小黄在麦田的风车腿边重新拧好一只八音盒。','Sunny winds the music box beneath the windmill in the wheat.'],
    line: ['小黄把麦穗夹进八音盒的盖子里。“先欠我三个音吧。下回见，说不定我就会唱了。”','Sunny tucked a stem of wheat into the music box. “You can owe me those three notes. Maybe next time I’ll know how to sing them.”'],
  },
  island: {
    title: ['把地址贴牢','Stamp It Down'],
    alt: ['小黄和获救伙伴在鸭鸭镇的钟楼下按平邮票。','Sunny and the rescued friend smooth a stamp beneath the Duck Town clock tower.'],
    line: ['你按那边，我按这边。地址不能再丢了。','You press that side, I’ll press this one. We can’t lose the address again.'],
    reply: ['按好了。就是你的脚印比邮票大了一圈。','It’s on. Your footprint’s bigger than the stamp, though.'],
    earlier: [['这邮票能寄一整只鸭吗？','Can one stamp send a whole duck?'],['可以试试。你先把脚从邮票上挪开。','Worth a try. Start by taking your foot off it.']],
  },
  skerries: {
    title: ['把灯举高','Hold the Light Up'],
    alt: ['小黄和获救伙伴在海岸边一起举起瓶中灯塔。','Sunny and the rescued friend raise the bottled lighthouse together on the shore.'],
    line: ['再举高一点，港口才看得见。三下，你来数。','A little higher so the harbor can see. Three flashes. You count.'],
    reply: ['一、二、三。好啦，可以把瓶子放下了。','One, two, three. You can put the bottle down now.'],
    earlier: [['你听，海那边在回我们。','Listen. The harbor’s answering us.'],['那我们也回三下。别把瓶塞拍进海里。','Three taps back. Try not to knock the cork into the sea.']],
  },
  harbor: {
    title: ['地址的背面','On the Back of the Tag'],
    alt: ['小黄扶住窗格地址牌，获救伙伴在背面缝上一根线。','Sunny holds the window tag while the rescued friend threads its back.'],
    line: ['正面写满了。背面还能写什么？','The front’s full. What should we put on the back?'],
    reply: ['写“轻拿轻放”。里面这只鸭坐船会晕。','Write “Handle with care.” The duck inside gets seasick.'],
    earlier: [['枕头左边……这算门牌号吗？','Left side of the pillow… is that a house number?'],['你都在那儿睡多少年了？算。','How many years have you slept there? It counts.']],
  },
  foundry: {
    title: ['你拽线，我数针','Pull the Thread'],
    alt: ['小黄和获救伙伴在木工桌上用月牙弯针缝补帽子的星星。','Sunny and the rescued friend mend the cap’s star with the curved needle at a workbench.'],
    line: ['轻一点！缝的是帽子，不是工厂大门。','Gently! We’re mending a hat, not closing the factory gates.'],
    reply: ['知道啦。那你也松手，星星快被你攥扁了。','I know. Now let go before you squash the star flat.'],
    earlier: [['帮我拽住这头，别让金线溜走。','Hold this end so the gold thread doesn’t slip.'],['放心。我现在连一根羽毛都不敢动。','Don’t worry. I’m not moving so much as a feather.']],
  },
  playland: {
    title: ['第二个座位','The Second Seat'],
    alt: ['小黄把获救伙伴拉上糖果摩天轮的第二个座位。','Sunny helps the rescued friend into the second seat on the candy wheel.'],
    line: ['你坐过来吧。这个位子我替你留着呢。','Come sit over here. I saved you a seat.'],
    reply: ['先说好，到最高处时你不许笑我捂眼睛。','Promise you won’t laugh if I cover my eyes at the top.'],
    earlier: [['鬼屋都出来了，还怕摩天轮？','You made it out. Is the wheel really that scary?'],['不是怕。我是在给下面的人挥手……闭着眼挥。','I’m not scared. I’m waving to the people below. With my eyes closed.']],
  },
  hatchery: {
    title: ['一起敲三下','Three Little Taps'],
    alt: ['小黄和获救伙伴并排在温暖的孵化场轻拍晚安蛋。','Sunny and the rescued friend tap the goodnight egg together at the hatchery.'],
    line: ['你敲两下，我补一下。里面那位听得见吗？','You tap twice, I’ll do the last one. Think it can hear us?'],
    reply: ['它回了三下。嘘，最后那下小得像个哈欠。','It tapped three times. Shh, the last one sounded like a yawn.'],
    earlier: [['它不是不理我们。它只是怕。','It’s not ignoring us. It’s scared.'],['那我坐这儿。等它想说话了再走。','Then I’ll sit right here until it feels like talking.']],
  },
  desert: {
    title: ['把歌听完','The Rest of the Song'],
    alt: ['小黄和获救伙伴在绿洲听红结铃补上八音盒缺的音。','Sunny and the rescued friend listen to the red-knotted bell finish the tune at the oasis.'],
    line: ['听见了吗？就是这三个音。我在麦田里找了好久。','Hear that? Those three notes. I’ve been looking for them since the wheat fields.'],
    reply: ['再摇一回。这次你唱，我保证不笑。','Ring it again. You can sing along. I promise I won’t laugh.'],
    earlier: [['我记得调子，但一直哼不到结尾。','I remember the tune, but never how it ends.'],['那别急着唱。风停下来，铃声就听清了。','Don’t start singing yet. You’ll hear the bell when the wind drops.']],
  },
  outpost: {
    title: ['把灯转向路口','Turn the Lamp Toward the Road'],
    alt: ['小黄和获救伙伴在雪地里扶住一盏暖灯，让它照向路口。','Sunny and the rescued friend turn a warm lantern toward the road through the snow.'],
    line: ['这盏留给后面的人。再把它往路上转一点。','Let’s leave this for whoever comes next. Turn it a little toward the road.'],
    reply: ['转好啦。现在可以把你冻成两个雪球的脚抬起来了。','Done. Now pick up those two snowballs you call feet.'],
    earlier: [['先别吹灯。我还没给自己暖够呢。','Don’t blow it out yet. I’m not warm enough.'],['谁说要吹？我还等它把我的围巾烤干呢。','Who’s blowing it out? My scarf isn’t dry yet.']],
  },
  airbase: {
    title: ['再试一次通话','One More Radio Check'],
    alt: ['小黄和获救伙伴在机场塔台下把熊熊对讲机调到清晰频道。','Sunny and the rescued friend tune the teddy radio beneath the control tower.'],
    line: ['喂？给我留个位子。枕头左边那格。','Hello? Save me a spot. The one on the left side of the pillow.'],
    reply: ['收到。下次按住熊耳朵再说，你只播出去了个“喂”。','Copy. Hold the bear’s ear while you talk. All they got was “hello.”'],
    earlier: [['这只熊怎么老打哈欠？','Why does that bear keep yawning?'],['那是对讲机。你把旋钮拧到睡眠频道了。','It’s the radio. You’ve tuned it to sleepy mode.']],
  },
  mausoleum: {
    title: ['金线交给你','Hold This End'],
    alt: ['小黄和获救伙伴各握住一端金线，星门里映出卧室暖光。','Sunny and the rescued friend each hold one end of the golden thread as the bedroom glows through the gate.'],
    line: ['你帮我握住这头。等看见枕头，我就松手。','Hold this end for me. I’ll let go when I see the pillow.'],
    reply: ['去吧。要是她问起，就说你交了好多朋友。','Go on. If she asks, tell her you made a lot of friends.'],
    earlier: [['最后一针怎么歪歪扭扭的？','Why is that last stitch so crooked?'],['你认不出来吗？她缝东西一直是那样。','Don’t you recognize it? That’s how she always sews.']],
  },
};

export function chapterEnding(id: RaidMapId) { return endings[id]; }
