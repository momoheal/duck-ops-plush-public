import type { CharacterId } from './data';
import type { BuddyScene, DialogueBeat } from './dialogue';
import type { RaidMapId } from './map';

type Line = readonly [zh: string, en: string];
type Exchange = [DialogueBeat, DialogueBeat];
type Walk = readonly [CharacterId, CharacterId, 'travel' | 'idle', Line, Line];
type Call = readonly [RaidMapId, CharacterId, Line, Line];

// These sit in previously generic travel/idle slots. The authored story beats
// in BUDDY_PAIRS keep priority, and the usual 32-second buddy cooldown applies.
export const CREW_WALKS = [
  ['duck','pilot','idle', ['我寄给自己的信呢？','Where’s my letter to myself?'],['地址写的「我这儿」。你老动。','It says “here.” You keep moving.']],
  ['tank','pilot','idle', ['我这身行头能寄吗？','Could you mail my gear?'],['能。你得坐邮票那边，配平。','Yes. Sit on the stamp for balance.']],
  ['scout','pilot','travel', ['上面看得清我画的箭头吗？','See my arrow from up there?'],['看清了。三只雁都跟着拐了。','Yes. Three geese took the turn.']],
  ['hamster','pilot','travel', ['我这包能算随身行李吗？','Can my pack go as carry-on?'],['你抱它算。它抱你就不算。','If you carry it, not vice versa.']],
  ['rabbit','pilot','idle', ['等你送信那会儿，我跑了三圈。','I ran three laps while you flew.'],['难怪。收件人换了三次地址。','No wonder the address kept changing.']],
  ['gull','pilot','travel', ['逆风。今天的信要晚点。','Headwind. Late mail today.'],['账单倒是都盼着我慢点。','Nobody minds a late bill.']],
  ['chick','pilot','travel', ['口信按字收费吗？','Do you charge by the word?'],['给你办了张年卡。','I got you a yearly pass.']],

  ['duck','tank','idle', ['铁头，借你肩膀靠一会儿？','Mind if I lean on you?'],['左边。右边晾着袜子。','Left side. Socks on the right.']],
  ['duck','scout','travel', ['这棵树我怎么见过？','Haven’t I seen this tree?'],['别跟它打招呼。它也认出你了。','Don’t wave. It knows you too.']],
  ['duck','hamster','travel', ['我背包怎么越走越轻？','Why’s my pack getting lighter?'],['我替你保管了三块饼干。用嘴。','I saved three biscuits. In my cheeks.']],
  ['duck','rabbit','idle', ['你总算肯歇会儿了。','Finally taking a break?'],['刚歇完。你说话那会儿。','Just finished. While you said that.']],
  ['duck','gull','travel', ['风怎么老冲着我吹？','Why’s the wind picking on me?'],['你把地图举成帆了。','You’re using the map as a sail.']],
  ['duck','chick','travel', ['咱们悄悄走，谁也别出声。','One quiet walk. Not a peep.'],['好！那我把脚步声也关了？','Sure! How do I mute my feet?']],

  ['tank','scout','idle', ['这儿适合藏身？','Good hiding place?'],['适合。你往左挪半个肩膀。','Yes. Half a shoulder to the left.']],
  ['tank','hamster','travel', ['你包里怎么有块砖？','Why are you carrying a brick?'],['垫底。免得包被风吹走。','Ballast. Can’t lose the bag.']],
  ['tank','rabbit','travel', ['看路，别蹦到我背上。','Watch it. Don’t jump on my back.'],['那你把扶手拆了呀！','Then take off the handles!']],
  ['tank','gull','travel', ['替我听听，哪儿响？','What’s that rattling?'],['你弯腰时，午饭在敲饭盒。','Your lunch wants out of its tin.']],
  ['tank','chick','idle', ['你能安静十秒吗？','Ten seconds of silence?'],['行！你听好，我要开始了！','Sure! Listen, here it comes!']],

  ['scout','hamster','travel', ['路边那枚硬币是我留的路标！','That coin was my trail marker!'],['放心，整条路都在我包里。','Relax. I’ve got the whole trail.']],
  ['scout','rabbit','idle', ['你刚跑那么快，记住路了吗？','Did you get all that at a sprint?'],['记住了。树、树、树、哎哟。','Tree, tree, tree, ouch.']],
  ['scout','gull','travel', ['你看，风向标指北。','See? The vane points north.'],['那是我的尾巴。','That’s my tail.']],
  ['scout','chick','travel', ['帮我学一声鸟叫，当暗号。','Give me a bird call for a signal.'],['我说哪句不算？','Which of my words isn’t one?']],

  ['hamster','rabbit','travel', ['我掉了一颗花生！','I dropped a peanut!'],['追上了。它跑得比你快。','Caught it. It’s faster than you.']],
  ['hamster','gull','travel', ['帮我盯着包，拉链有点松。','Watch my zip. It’s loose.'],['左边合上了。右边又笑了。','Left side shut. Right side’s grinning.']],
  ['hamster','chick','idle', ['给你半块饼干。','Half a biscuit for you.'],['哪一半？有牙印的还是没了的？','Which half? The bitten or the missing?']],

  ['rabbit','gull','idle', ['风停了，怎么我耳朵还在晃？','No wind. Why are my ears wiggling?'],['它俩刚追上你。','They just caught up with you.']],
  ['rabbit','chick','idle', ['咱俩谁先动谁输。','First one to move loses.'],['嘴算不算？算了，我输了。','Does talking count? Oh, I lost.']],
  ['gull','chick','travel', ['别学海鸥叫。','Stop doing gull calls.'],['晚了，有两只问我在哪儿吃饭。','Too late. Two want lunch advice.']],
] as const satisfies readonly Walk[];

// One brief check-in from an already unlocked, off-site crew member.
// The field operator supplies the second line, never another copy of the caller.
export const CREW_CALLS = [
  ['island','duck', ['电台：农场那边有动静吗？','Radio: Any news from the farm?'],['鸡在点名。刚把我算进去了。','Roll call. The hens counted me in.']],
  ['island','chick', ['电台：见到我家亲戚了吗？','Radio: Met my family yet?'],['见了。全跟在我后头问你呢。','Yes. They’re all asking about you.']],
  ['harbor','duck', ['电台：海景房找到了吗？','Radio: Found a sea-view room?'],['找到了。退潮才有一楼。','Yes. Ground floor at low tide only.']],
  ['harbor','gull', ['电台：海风闻着怎么样？','Radio: How’s the sea air?'],['很新鲜。昨天那条鱼除外。','Fresh. Except for yesterday’s fish.']],
  ['foundry','duck', ['电台：我那份饭热了吗？','Radio: Is my lunch warm yet?'],['热了。饭盒上能煎第二份。','Hot. I can fry more on the lid.']],
  ['foundry','tank', ['电台：厂里还听得见我回声吗？','Radio: Hear my echo in there?'],['在呢。它刚说下班了。','Yes. It just clocked out.']],
  ['playland','duck', ['电台：鬼屋还收门票吗？','Radio: Haunted house still charging?'],['进去免费。出来卖你一张照片。','Free entry. They sell you the photo.']],
  ['playland','pilot', ['电台：你也想坐云霄飞车？','Radio: Tempted by the coaster?'],['看它连着翻了三个弯。再来一圈我就晕了，不用上车。','Three bends already. One more lap and I’ll be dizzy just watching.']],
  ['playland','rabbit', ['电台：秋千围栏上是胡萝卜吗？','Radio: Are those carrots on the swing fence?'],['毛毡做的。别问我怎么知道。','Felt. Don’t ask how I know.']],
  ['playland','hamster', ['电台：鬼屋里什么最吓人？','Radio: Scariest thing in there?'],['出口那张价目表。','The price list at the exit.']],
  ['hatchery','duck', ['电台：鸭后的花园有多大？','Radio: How big is her garden?'],['正门到后门，鞋底薄了一层。','A whole shoe sole from gate to gate.']],
  ['hatchery','scout', ['电台：那颗蛋还盯着你吗？','Radio: Is the egg still staring?'],['嗯。我眨了两次，它赢了。','Yes. I blinked twice. It won.']],
  ['desert','duck', ['电台：带点纪念品回来。','Radio: Bring back a souvenir.'],['一双鞋，两份沙，够分吗？','Two shoes full of sand. Enough?']],
  ['desert','rabbit', ['电台：绿洲那边能泡脚吗？','Radio: Can I dip my toes there?'],['可以。先把鞋里的沙倒远点。','Yes. Empty your boots well away first.']],
  ['outpost','duck', ['电台：雪人堆好了吗？','Radio: Finished the snowman?'],['它刚向我借了条围巾。','It just asked for my scarf.']],
  ['outpost','chick', ['电台：喂？还听得见我吗？','Radio: Can you hear me in the cold?'],['刚才不行。你那句话刚化开。','Now I can. Your words just thawed.']],
  ['outpost','scout', ['电台：雪地里几行脚印？','Radio: How many sets of tracks?'],['六行。我找手套时绕了三圈。','Six. Three laps looking for my gloves.']],
  ['airbase','duck', ['电台：机场那边穿什么合适？','Radio: What’s the airport dress code?'],['左脚雪地靴，右脚凉鞋。','One snow boot and one sandal.']],
  ['airbase','pilot', ['电台：跑道还认得出来吗？','Radio: Can you find the runway?'],['一半能滑冰，一半能煎饼。','Skate on one half. Fry on the other.']],
  ['mausoleum','duck', ['电台：王宫地板亮不亮？','Radio: Shiny palace floors?'],['刚跟倒影互相让了三次路。','My reflection kept stepping aside too.']],
  ['mausoleum','tank', ['电台：王宫门有多宽？','Radio: How wide are the doors?'],['你能正着进。不用吸气。','You’ll fit. No holding your breath.']],
  ['spool','duck', ['电台：花丘有蜂蜜吗？','Radio: Any honey on the hill?'],['有。店主追了我半条街。','Yes. The owner chased me halfway home.']],
  ['spool','hamster', ['电台：替我问问麦子多少钱。','Radio: Ask the price of wheat.'],['问了。它们光点头。','I did. The stalks just kept nodding.']],
  ['skerries','duck', ['电台：浪大不大？','Radio: How high are the waves?'],['我先到了，帽子坐下一班。','I’m here. My hat’s on the next boat.']],
  ['skerries','pilot', ['电台：有封信说在等顺风。','Radio: A letter needs a tailwind.'],['让它排队。我也在等。','It can get in line behind me.']],
] as const satisfies readonly Call[];

const lines: Record<string, Line> = {};
const walks = new Map<string, Exchange>();
const walkKey = (a: CharacterId, b: CharacterId, scene: BuddyScene) => [a,b,scene].join(':');
for (const [a,b,scene,first,last] of CREW_WALKS) {
  const id = 'walk.' + a + '.' + b;
  lines[id + '.0'] = first;
  lines[id + '.1'] = last;
  const exchange: Exchange = [{speaker:a,key:id+'.0'}, {speaker:b,key:id+'.1'}];
  walks.set(walkKey(a,b,scene), exchange);
  walks.set(walkKey(b,a,scene), exchange);
}
for (const [map,caller,first,last] of CREW_CALLS) {
  const id = 'radio.' + map + '.' + caller;
  lines[id + '.0'] = first;
  lines[id + '.1'] = last;
}
export const CREW_TEXT: Readonly<Record<string, Line>> = lines;

export function crewWalk(a: CharacterId, b: CharacterId, scene: BuddyScene) {
  return walks.get(walkKey(a,b,scene));
}

export function radioCheckIn(map: RaidMapId, player: CharacterId, unlocked: readonly CharacterId[], visit: number): Exchange | undefined {
  const available = CREW_CALLS.filter(([where, who]) => where === map && who !== player && unlocked.includes(who));
  if (!available.length) return;
  const [, caller] = available[visit % available.length];
  const id = 'radio.' + map + '.' + caller;
  return [{speaker:caller,key:id+'.0'}, {speaker:player,key:id+'.1'}];
}
