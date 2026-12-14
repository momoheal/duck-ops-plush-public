import type { DialogueBoss } from './dialogue';
import type { RescueId } from './rescue';

// Each rescue has a single canon captor, checked against the live maps in probe-dialogue.
// The queen in the palace is the same queen, even though there is no rescue on that map.
export const CAPTORS = {
  chick: 'goose',
  gull: 'harborBoss',
  tank: 'foundryBoss',
  hamster: 'teddyBear',
  scout: 'broodQueen',
  rabbit: 'pharaohFalcon',
  pilot: 'blackSail',
} as const satisfies Record<RescueId, DialogueBoss>;

type Captor = typeof CAPTORS[RescueId];
type LineKey = `reunion.${Captor}.${'intro' | 'reply' | 'phase' | 'death'}`;

export const CAPTOR_TEXT = {
  'reunion.goose.intro': ["上回绑着你，你都唱了一宿！","I tied you up. You sang all night!"],
  'reunion.goose.reply': ["那是开嗓呀！今天唱正歌！","That was my warm-up! Ready?"],
  'reunion.goose.phase': ["谁在跟着打拍子？站出来！","Who’s tapping along? Show yourself!"],
  'reunion.goose.death': ["副歌……再来一遍？","The chorus… once more?"],

  'reunion.harborBoss.intro': ["上回捆你的缆绳呢？那可不便宜！","Where’s that rope I tied you up with?"],
  'reunion.harborBoss.reply': ["退货了。差评，勒翅膀。","Sent it back. One star. Chafes."],
  'reunion.harborBoss.phase': ["退货？吊牌还在吗？","A return? Did you keep the tag?"],
  'reunion.harborBoss.death': ["运费……你出。","You’re paying… for shipping."],

  'reunion.foundryBoss.intro': ["还敢回来？又想被锁在厂里？","Back for another night locked in?"],
  'reunion.foundryBoss.reply': ["来补个卡。那晚算加班。","Fix my timecard. That was overtime."],
  'reunion.foundryBoss.phase': ["谁批的加班？","Who approved that overtime?"],
  'reunion.foundryBoss.death': ["行……算你双薪。","Fine… double pay."],

  'reunion.teddyBear.intro': ["上次绑你，是想留你多玩一会儿。","I tied you up so you’d stay and play."],
  'reunion.teddyBear.reply': ["那就结下等候费吧。收糖，也收钱。","You owe me for waiting. I take candy."],
  'reunion.teddyBear.phase': ["我拿纽扣抵账，行吗？","Can I pay in buttons?"],
  'reunion.teddyBear.death': ["那颗不行……那是我眼睛。","Not that one… that’s my eye."],

  'reunion.broodQueen.intro': ["嘘。还记得我把你关在哪儿吗？","Shh. Remember where I kept you?"],
  'reunion.broodQueen.reply': ["记得！去你家的近路我都画下来了。","I mapped every shortcut to your nest!"],
  'reunion.broodQueen.phase': ["收起来！小的们正学着溜出去呢。","Hide it! My chicks are sneaking out."],
  'reunion.broodQueen.death': ["图留一份……怕它们找不着家。","Leave a copy… to guide them home."],

  'reunion.pharaohFalcon.intro': ["上回绑住你，怎么还满地脚印？","How did you leave tracks tied up?"],
  'reunion.pharaohFalcon.reply': ["你绑的那根柱子，我扛得动呀。","That post? I could carry it."],
  'reunion.pharaohFalcon.phase': ["朕的日晷！你给搬哪儿去了？","Where did you put my sundial?!"],
  'reunion.pharaohFalcon.death': ["难怪……午饭总是迟。","So that’s why lunch is always late…"],

  'reunion.blackSail.intro': ["关你一回灯塔，还敢来送信？","Locked you in a lighthouse. More mail?"],
  'reunion.blackSail.reply': ["船长，请签收。爷爷的投诉信。","Sign here, Captain. Grandpa’s complaint."],
  'reunion.blackSail.phase': ["我不签！让他亲自来！","I won’t sign! Send him in person!"],
  'reunion.blackSail.death': ["签哪儿……别让老爷子跑一趟。","Where do I sign? Spare him the trip."],
} as const satisfies Record<LineKey, readonly [string, string]>;
