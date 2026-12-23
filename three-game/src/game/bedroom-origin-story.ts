import wakeImage from '../assets/new-campaign/cg-wake.webp'
import portalImage from '../assets/new-campaign/cg-bedroom.webp'

export type BedroomOriginBeat = 'wake' | 'portal'

const pages = {
  wake: {
    image: wakeImage,
    zh: {
      title: '小黄眨了眨眼',
      text: '圣诞夜，一颗小星星从窗缝里钻进来，轻轻碰了碰玩具鸭小黄的翅膀。小黄眨了眨眼。咦？这回没人捏他呀！',
      alt: '窗外飘雪。戴蓝帽的小黄从玩具箱里坐起来，伸出翅膀去碰一颗星星。',
    },
    en: {
      title: 'Sunny Blinks',
      text: 'On Christmas Eve, a tiny star slipped through the window and tickled Sunny’s wing. The toy duck blinked. Funny… nobody had squeezed him!',
      alt: 'Snow falls outside. Sunny sits up in the toy box and reaches for a tiny star.',
    },
  },
  portal: {
    image: portalImage,
    zh: {
      title: '第一次出门',
      text: '小黄从星星袜里抽出一根金线，把线头压在枕角。他先在帽子上缝了一针，才迈进星线门。每找回一件信物，就再添一针。凑齐十二针，星星就认得回家的路了。门一开，先吹来一股麦香。',
      alt: '小黄背着小书包，迈进金线缝成的时空隧道。隧道尽头是鸭鸭镇的红屋顶和钟楼。',
    },
    en: {
      title: 'Out the Door',
      text: 'Sunny tucked the stocking’s gold thread under the pillow. He sewed the first stitch into his cap and stepped through the gate. Each keepsake would add another. Twelve stitches would show his star the way home. The gate opened, and the smell of wheat drifted through.',
      alt: 'Sunny steps into a gold-stitched portal with his little backpack. Duck Town’s red roofs and clock tower lie beyond.',
    },
  },
} as const

export function bedroomOriginStory(beat: BedroomOriginBeat, locale: 'zh' | 'en') {
  const page = pages[beat]
  return { image: page.image, ...page[locale] }
}
