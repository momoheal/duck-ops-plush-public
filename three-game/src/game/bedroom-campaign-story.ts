import type { RaidMapId } from './map'
import { bedroomOriginStory } from './bedroom-origin-story'
import { campaignComplete } from './origin-progress'
import town from '../assets/new-campaign/cg-island.webp'
import wheat from '../assets/new-campaign/cg-spool.webp'
import sea from '../assets/new-campaign/cg-skerries.webp'
import port from '../assets/new-campaign/cg-harbor.webp'
import forge from '../assets/new-campaign/cg-foundry.webp'
import park from '../assets/new-campaign/cg-playland.webp'
import egg from '../assets/new-campaign/cg-hatchery.webp'
import oasis from '../assets/new-campaign/cg-desert.webp'
import frost from '../assets/new-campaign/cg-outpost.webp'
import tower from '../assets/new-campaign/cg-airbase.webp'
import palace from '../assets/new-campaign/cg-mausoleum.webp'
import home from '../assets/new-campaign/cg-home.webp'

type Chapter = Exclude<RaidMapId, 'bedroom' | 'vehicleRange'> | 'home'
type Caption = readonly [title: string, text: string, alt: string]
type Panel = { image: string; zh: Caption; en: Caption }

// Each chapter has its own scene, played after the verified campaign clear.
const panels = {
  island: {
    image: town,
    zh: ['线邮亭的邮差', '鸭掌邮票粘在小黄脚底。邮差问：“寄到哪儿？”小黄从背包里摸出风车八音盒。邮差侧耳一听：“三个空拍？海上的灯塔也这么亮。”', '鸭鸭镇钟楼下，邮差把金线递给小黄。'],
    en: ['The Thread Post', 'A stamp stuck to Sunny’s foot. “Where to?” asked the postman. Sunny took out the windmill music box. The postman listened. “Three beats missing? The lighthouse flashes just like that.”', 'A neighbor gives Sunny golden thread beneath the clock tower in Duck Town.'],
  },
  spool: {
    image: wheat,
    zh: ['麦穗上的活结', '风车八音盒唱的是她的晚安曲，唯独少了最后三个音。小黄把它塞进背包，顺着麦田外的钟声去鸭鸭镇问路。', '小黄在麦田边解开风车上的金线。'],
    en: ['A Knot in the Wheat', 'The windmill played his kid’s lullaby, all but the last three notes. Sunny tucked it away and followed the sound of a bell to Duck Town.', 'Sunny untangles golden thread beside a windmill in a wheat field.'],
  },
  skerries: {
    image: sea,
    zh: ['灯塔回信了', '瓶中灯塔闪了三下，跟她每晚拍枕头的节拍一样。小黄拍了三下瓶塞。港口回了三下。', '海上灯塔对着岸边的小黄闪了三下。'],
    en: ['Three Blinks', 'Three flashes, just like her three pats on the pillow. Sunny tapped the cork. The harbor tapped back.', 'A lighthouse blinks back at Sunny across the water.'],
  },
  harbor: {
    image: port,
    zh: ['写不下的地址', '邮包上挂着窗格地址牌。小黄对着光念：“小朋友的卧室，枕头左边。”可帽子上的星星快掉了。', '小黄在港口的货箱上写信。'],
    en: ['A Very Small Address', 'Sunny held the window tag to the light. “My kid’s bedroom. Left side of the pillow.” His little star hung by a thread.', 'Sunny writes a letter on a crate at the docks.'],
  },
  foundry: {
    image: forge,
    zh: ['弯针', '月牙弯针刚好绕过帽檐。小黄把沿途的绣样一针针缝上星星。还空着一块，像个小座位。', '炉火照亮了工厂的木桌和缝补工具。'],
    en: ['The Bent Needle', 'The moon needle fit the curve of his cap. Sunny stitched the patterns onto his star. One gap looked just like a little seat.', 'Warm foundry light falls on a workbench and mending tools.'],
  },
  playland: {
    image: park,
    zh: ['空着的座位', '双座糖果轮升到最高处，小黄习惯地往旁边挪了挪。“这个位子有人。”他把金线在空座上绕了一圈。', '小黄坐在摩天轮的车厢里，身边留着一个空位。'],
    en: ['Room for Two', 'At the top of the candy wheel Sunny scooted over. “That seat’s taken.” He looped the gold thread around the empty seat.', 'Sunny sits in a Ferris wheel cabin, leaving room for one more.'],
  },
  hatchery: {
    image: egg,
    zh: ['蛋壳里的晚安', '“我怕。”晚安蛋里传来一个小声音。小黄学她的样子轻轻拍了三下。蛋里也敲了三下。', '小黄把翅膀贴在有金色斑点的巨蛋上。'],
    en: ['Through the Shell', '“I’m scared,” whispered the egg. Sunny gave it three soft pats, just like his kid did. Three tiny taps came back.', 'Sunny rests a wing against a giant gold-speckled egg.'],
  },
  desert: {
    image: oasis,
    zh: ['沙丘上的脚印', '红结驼铃一响，小黄愣住了。是八音盒缺的最后三个音！沙暴抹掉了脚印，他循着曲子往前走。', '小黄把金线系在绿洲骆驼的铃铛上。'],
    en: ['A Trail of Bells', 'The bell rang. The last three notes of the lullaby! The wind erased his tracks, but Sunny could follow the tune.', 'Sunny ties his thread to a camel bell at the oasis.'],
  },
  outpost: {
    image: frost,
    zh: ['留一盏灯', '小黄从围巾拆了点线，给小夜灯续上灯芯。“她也总给我留一盏。”远处的塔台亮了一下。', '雪地里的两盏灯照亮了哨站。'],
    en: ['A Light Left On', 'Sunny took a strand from his scarf for the lamp wick. “She leaves one on for me, too.” A light winked from the tower.', 'Two lamps glow in the snowy outpost.'],
  },
  airbase: {
    image: tower,
    zh: ['塔台，听得到吗？', '熊熊对讲机里忽然有人打了个哈欠：“小黄，你又掉床底下啦？”小黄把嘴贴过去：“快了，给我留个位置！”', '小黄在机场塔台前听到熟悉的声音。'],
    en: ['Come In, Tower', 'Someone yawned on the teddy radio. “Sunny, did you fall under the bed again?” He leaned in. “Almost there. Save my spot!”', 'Sunny hears a familiar voice on the airfield radio.'],
  },
  mausoleum: {
    image: palace,
    zh: ['王宫的回信', '枕边星绣章背后，藏着她那一针歪歪扭扭的线。小黄把第十二个绣样缝上去。金线一紧，门后传来三声轻拍。', '小黄在王宫的信笺旁，手里攥着一根金线。'],
    en: ['The King’s Question', 'One crooked stitch on the patch was hers. Sunny sewed the twelfth pattern onto his star. The thread pulled tight. Three pats sounded beyond the gate.', 'Sunny holds the golden thread by a pile of letters in the palace.'],
  },
  home: {
    image: home,
    zh: ['枕头左边', '天刚亮，小黄滚回卧室，正好落在枕头左边。她闭着眼拍了他三下。“这回没掉床底下吧？”小黄往她怀里挪了挪：“嗯，回来了。”', '圣诞清晨，小朋友把小黄搂回怀里。蓝帽子上的星星已经补好了。'],
    en: ['Back on the Pillow', 'At dawn Sunny rolled back into the bedroom, right onto the left side of the pillow. Three sleepy pats. “Not under the bed this time?” He snuggled closer. “No. I’m home.”', 'On Christmas morning, a child cuddles Sunny. The star on his blue cap is whole again.'],
  },
} as const satisfies Record<Chapter, Panel>

export function campaignStory(id: RaidMapId | 'home', locale: 'zh' | 'en', completed: readonly RaidMapId[] = []) {
  if (id === 'vehicleRange') throw new RangeError('The vehicle range is not a campaign scene')
  if (id === 'bedroom') return bedroomOriginStory('portal', locale)
  const panel = panels[id]
  if (id === 'mausoleum' && !campaignComplete(completed)) {
    const [title, text, alt]: Caption = locale === 'en'
      ? ['A Few Stitches Short', 'For a moment Sunny could see the pillow. Then the picture flickered. The gold thread still had gaps. He followed it back to camp to find the missing stitches.', 'Sunny holds his gold thread in the palace.']
      : ['还差几针', '小黄刚在门里看见枕头，画面就闪了一下。金线还有几处断口。他循线回营地，把缺的几针补上。', '小黄在王宫里握着金线。']
    return { image: panel.image, title, text, alt }
  }
  const [title, text, alt] = panel[locale]
  const last = id === 'mausoleum' && campaignComplete(completed)
  return { image: panel.image, title: last ? (locale === 'zh' ? '最后一针' : 'The Last Stitch') : title, text, alt }
}
