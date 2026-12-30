import { useLayoutEffect, useRef, useState } from 'react';
import type { RaidResult } from '../game/game';
import sleep from '../assets/new-campaign/cg-sleep.webp';
import { bedroomOriginStory } from '../game/bedroom-origin-story';
import { chapterEnding } from '../game/chapter-endings';
import { portraitArtFor } from '../game/cg-portrait-art';
import { getCharacter } from '../game/data';
import type { RescueId } from '../game/rescue';
import { PlushAvatar } from './plush-avatars';
import { chapterKeepsake } from '../game/home-keepsakes';
import { supplyIcon } from '../game/supply-icons';
import { campaignStory } from '../game/bedroom-campaign-story';
import { campaignInsert } from '../game/bedroom-story-inserts';
import { CAMPAIGN_MAPS, campaignCount, nextCampaignZone, type StoryBeat } from '../game/origin-progress';
import { getRaidMap, type RaidMapId } from '../game/map';
import { translate, useLocale } from '../i18n';
import { MOMENTS, markMoment, pickMoment, readMoments, type Moment } from './story-moments';
import dispatch from '../assets/new-campaign/cg-post-dispatch.webp';
import cocoa from '../assets/new-campaign/cg-post-cocoa.webp';
import home from '../assets/new-campaign/cg-post-return.webp';
import letters from '../assets/new-campaign/cg-post-letters.webp';
import forge from '../assets/new-campaign/cg-post-forge.webp';
import winter from '../assets/new-campaign/cg-post-winter.webp';
import heroic from '../assets/new-campaign/cg-post-heroic.webp';
import './story-overlay.css';

const endingImages = import.meta.glob('../assets/new-campaign/end-dec19/*.webp', {
  eager: true, import: 'default', query: '?url',
}) as Record<string, string>;
const defaultCast: Partial<Record<RaidMapId, RescueId>> = {
  island: 'chick', skerries: 'pilot', harbor: 'gull', foundry: 'tank', playland: 'hamster',
  hatchery: 'scout', desert: 'rabbit', outpost: 'chick', airbase: 'gull', mausoleum: 'hamster',
};
const artFor = (id: string) => endingImages['../assets/new-campaign/end-dec19/' + id + '.webp'];
const rescuesInserts = {
  outpost: [['等手暖一点再走。', 'Let’s wait till our hands warm up.'],
    ['那我就再借你半分钟，记得还。', 'I’ll lend you another half minute. I expect it back.']],
} as const;
const photos: Record<Moment, string> = {dispatch, cocoa, return:home, letters, forge, winter, heroic};

export default function StoryOverlay({result}: {result: RaidResult}) {
  const [id, setId] = useState(() => pickMoment(result, readMoments()));
  return id ? <Postcard id={id} dismiss={() => setId(undefined)} /> : null;
}

function Postcard({id, dismiss}: {id: Moment; dismiss: () => void}) {
  const loc = useLocale() === 'en' ? 1 : 0;
  const chapter = MOMENTS[id];
  const pages = chapter.lines.map((line, i) => ({
    id, image: photos[id], alt: '', title: chapter.title[loc], text: line[loc],
    caption: String(i + 1).padStart(2, '0') + ' / 03',
  }));
  return <StoryBook pages={pages} onFinish={() => { markMoment(id); dismiss(); }}
    action={loc ? 'Results' : '查看结算'} />;
}

export function CampaignOverlay({ beats, completed, onFinish, replay, rescued, nextMission, onEpilogue }: {
  beats: readonly StoryBeat[]; completed: readonly RaidMapId[]; onFinish: () => void; replay?: boolean;
  rescued?: Partial<Record<RaidMapId, RescueId>>; nextMission?: RaidMapId; onEpilogue?: (chapter: RaidMapId) => void;
}) {
  const locale = useLocale();
  const en = locale === 'en';
  const language = en ? 1 : 0;
  const pages = beats.flatMap<StoryPage>(beat => {
    if (beat === 'sleep') return [{
      id: beat, image: sleep, title: en ? 'One Star Awake' : '还有一颗星没睡',
      caption: en ? 'CHRISTMAS EVE' : '圣诞夜',
      text: en ? 'The room was quiet. A child slept curled up under the quilt. Only the little star by the window was still awake.'
        : '床边静悄悄的。小朋友搂着被子睡着了，可窗边那颗星还没睡。',
      alt: en ? 'A child sleeps as a star floats towards Sunny and his toys.' : '小朋友睡得正香，星星慢慢飘向小黄和玩具伙伴。',
      campaign: true,
    }];
    const earned = replay && beat !== 'wake' && beat !== 'home'
      ? completed.slice(0, completed.indexOf(beat) + 1) : completed;
    const scene = beat === 'wake' ? bedroomOriginStory('wake', locale) : campaignStory(beat, locale, earned);
    const stitched = campaignCount(earned);
    const caption = beat === 'wake' ? (en ? 'THE FIRST BLINK' : '第一次眨眼') :
      beat === 'home' ? (en ? 'HOME' : '回家') :
      (en ? 'STITCHES  ' : '星星缝线  ') + stitched + ' / ' + CAMPAIGN_MAPS.length;
    const stitch = beat !== 'wake' && beat !== 'home' && earned.includes(beat) ? chapterKeepsake(beat) : undefined;
    const destination = !replay && beat !== 'wake' && beat !== 'home' ? (nextMission ?? nextCampaignZone(beat)) : undefined;
    const onward = destination ? ((en ? 'NEXT  ·  ' : '下一站  ·  ') + (en ? translate(getRaidMap(destination).name) : getRaidMap(destination).name)) : undefined;
    const mission = beat !== 'wake' && beat !== 'home' && beat !== 'vehicleRange' ? beat : undefined;
    const buddy = mission ? rescued?.[mission] : undefined;
    const ending = mission ? chapterEnding(mission) : undefined;
    const dialogue = buddy && ending?.earlier ? { buddy, sunny: ending.earlier[0][language], reply: ending.earlier[1][language] } : undefined;
    const base = { ...scene, id: beat, caption, stitch, dialogue, campaign: true };
    const insert = campaignInsert(beat, locale);
    if (beat === 'home') return insert ? [{ ...insert, campaign: true }, base] : [base];
    const exchange = mission === 'outpost' && buddy ? {
      buddy, sunny: rescuesInserts.outpost[0][language], reply: rescuesInserts.outpost[1][language],
    } : dialogue;
    const open = insert ? [base, { ...insert, dialogue: exchange, campaign: true }] : [base];
    const normalImage = mission ? artFor(mission) : undefined;
    if (!mission || !ending || !normalImage || !earned.includes(mission)) return onward ? open.map((page, i) => i + 1 === open.length ? { ...page, onward } : page) : open;
    const alternate = buddy && defaultCast[mission] && buddy !== defaultCast[mission];
    const image = alternate ? (artFor(mission + '-cutaway') ?? scene.image) : normalImage;
    const endDialogue = buddy && ending.reply ? { buddy, sunny: ending.line[language], reply: ending.reply[language] } : undefined;
    const historic = !buddy && defaultCast[mission] && replay;
    return [...open, {
      id: mission + '-chapter-end', epilogue: mission, title: ending.title[language], image,
      campaign: true, alternate: !!alternate,
      alt: alternate ? (en ? 'A view of the place Sunny and the rescued companion left behind.' : '小黄和获救伙伴离开前看到的景色。') : ending.alt[language],
      caption: historic ? (en ? 'CHAPTER EPILOGUE · STORY RECREATION' : '关尾故事 · 情景重现') : (en ? 'CHAPTER EPILOGUE' : '关尾故事'),
      text: endDialogue ? '' : ending.line[language], dialogue: endDialogue, onward,
    }];
  });
  const action = replay ? (en ? 'Close' : '合上相册') :
    beats.includes('wake') ? (en ? 'Take a step' : '迈出第一步') : (en ? 'View report' : '查看战报');
  return <StoryBook pages={pages} onFinish={onFinish} action={action} onEpilogue={onEpilogue} />;
}

type ChapterDialogue = { buddy: RescueId; sunny: string; reply: string };

type StoryPage = { campaign?: boolean; alternate?: boolean; epilogue?: RaidMapId; dialogue?: ChapterDialogue; id: string; title: string; image: string; text: string; alt: string; caption: string; stitch?: ReturnType<typeof chapterKeepsake>; onward?: string };

// Names the story arc above the scene's own title. Live and archived chapters
// share this map; the event postcards keep their original titles and content.
const arc = {
  sleep: ['序章 · 星星醒了', 'PROLOGUE · A STAR WAKES'],
  wake: ['序章 · 星星醒了', 'PROLOGUE · A STAR WAKES'],
  'wake-toy-chest': ['序章 · 星星醒了', 'PROLOGUE · A STAR WAKES'],
  bedroom: ['第一幕 · 走出卧室', 'ACT I · OUT OF THE BEDROOM'],
  spool: ['第一幕 · 寻找回家的线', 'ACT I · THE THREAD HOME'],
  'spool-windmill': ['第一幕 · 寻找回家的线', 'ACT I · THE THREAD HOME'],
  island: ['第一幕 · 寻找回家的线', 'ACT I · THE THREAD HOME'],
  skerries: ['第一幕 · 寻找回家的线', 'ACT I · THE THREAD HOME'],
  harbor: ['第二幕 · 把星星缝好', 'ACT II · MENDING THE STAR'],
  foundry: ['第二幕 · 把星星缝好', 'ACT II · MENDING THE STAR'],
  playland: ['第二幕 · 把星星缝好', 'ACT II · MENDING THE STAR'],
  hatchery: ['第二幕 · 把星星缝好', 'ACT II · MENDING THE STAR'],
  desert: ['第三幕 · 找到摇篮曲', 'ACT III · THE LOST LULLABY'],
  outpost: ['第三幕 · 找到摇篮曲', 'ACT III · THE LOST LULLABY'],
  'outpost-lantern': ['第三幕 · 找到摇篮曲', 'ACT III · THE LOST LULLABY'],
  airbase: ['第三幕 · 找到摇篮曲', 'ACT III · THE LOST LULLABY'],
  mausoleum: ['第三幕 · 找到摇篮曲', 'ACT III · THE LOST LULLABY'],
  'home-last-thread': ['终章 · 回到你身边', 'FINALE · BACK TO YOU'],
  home: ['终章 · 回到你身边', 'FINALE · BACK TO YOU'],
} as const;

function StoryBook({ pages, onFinish, action, onEpilogue }: {
  pages: StoryPage[]; onFinish: () => void; action: string; onEpilogue?: (chapter: RaidMapId) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const previousHadFocus = useRef(false);
  const skip = useRef<HTMLButtonElement>(null);
  const reading = useRef<HTMLDivElement>(null);
  const counted = useRef(new Set<string>());
  const [step, setStep] = useState(0);
  const loc = useLocale() === 'en' ? 1 : 0;
  const page = pages[step];
  const last = step + 1 === pages.length;
  const chapter = page.id.replace(/-chapter-end$/, '') as keyof typeof arc;
  const arcLabel = (page.campaign ? arc[chapter]?.[loc] : undefined) ?? (loc ? 'STORY POSTCARD' : '故事明信片');
  const portrait = page.campaign ? portraitArtFor(page.id, { alternate: !!page.alternate }) : undefined;
  const pageCount = String(step + 1) + ' / ' + String(pages.length);
  function back() {
    previousHadFocus.current = !!previous.current && document.activeElement === previous.current;
    setStep(i => Math.max(0, i - 1));
  }
  useLayoutEffect(() => {
    if (reading.current) reading.current.scrollTop = 0;
    if (step === 0 && previousHadFocus.current) next.current?.focus({preventScroll:true});
    previousHadFocus.current = false;
  }, [step]);

  useLayoutEffect(() => {
    const node = dialog.current!;
    const opener = document.activeElement;
    if (typeof node.showModal === 'function') node.showModal();
    else node.setAttribute('open', '');
    next.current?.focus({preventScroll:true});
    // Capture before GameView and App. No gameover shortcuts behind this card.
    const key = (event: KeyboardEvent) => {
      if (!node.open || event.altKey || event.ctrlKey || event.metaKey) return;
      event.stopImmediatePropagation();
      if (event.key === 'Tab') {
        event.preventDefault();
        const buttons = [skip.current, previous.current, next.current]
          .filter((button): button is HTMLButtonElement => !!button && !button.disabled);
        const index = buttons.findIndex(button => button === document.activeElement);
        const target = index < 0 ? (event.shiftKey ? buttons.length - 1 : 0)
          : (index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
        buttons[target]?.focus({preventScroll:true});
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (!event.repeat) back();
      } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(event.key)) {
        event.preventDefault();
        const delta = event.key.startsWith('Page') ? (reading.current?.clientHeight || 48) * .85 : 48;
        reading.current?.scrollBy(0, delta * (event.key.endsWith('Up') ? -1 : 1));
      } else if (event.key === 'Escape' || event.key === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        if (event.repeat) return;
        if (event.key === 'Escape' || document.activeElement === skip.current) skip.current?.click();
        else if (document.activeElement === previous.current && previous.current) previous.current.click();
        else next.current?.click();
      }
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      if (node.open && typeof node.close === 'function') node.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:true});
    };
  }, []);

  return <dialog ref={dialog} className="duck-postcard" aria-modal="true" data-story={page.id}
    aria-labelledby="postcard-name" aria-describedby="postcard-line"
    onCancel={e=>{ e.preventDefault(); onFinish(); }}>
    <img className="postcard-echo" src={page.image} alt="" aria-hidden="true" draggable={false} />
    <div className="postcard-shell">
      <header>
        <div className="postcard-heading">
          <span className="postcard-arc">{arcLabel}</span>
          <h2 id="postcard-name">{page.title}</h2>
        </div>
        <button type="button" ref={skip} onClick={onFinish}>{loc ? 'Skip' : '跳过'}</button>
      </header>
      <div className="postcard-picture" data-portrait-option={portrait ? 'true' : undefined}>
        <div className="postcard-matte" aria-hidden="true" style={{ backgroundImage: "url(" + page.image + ")" }} />
        <picture key={page.id}>
          {portrait && <source media="(orientation: portrait)" srcSet={portrait} />}
          <img src={page.image} alt={page.alt} draggable={false}
            onLoad={page.epilogue ? ev => {
              if (!ev.currentTarget.naturalWidth || counted.current.has(page.id)) return;
              counted.current.add(page.id);
              onEpilogue?.(page.epilogue!);
            } : undefined} />
        </picture>
      </div>
      <div ref={reading} className="postcard-reading">
        <div className="postcard-meta">
          <span className="postcard-pages">{page.caption}</span>
          {page.stitch && <span className="postcard-stitch">
            <img src={supplyIcon('snug:' + page.stitch.id)} alt="" draggable={false} />
            {page.stitch.name[loc ? 'en' : 'zh']}
          </span>}
        </div>
        <div id="postcard-line" aria-live="polite" aria-atomic="true">
          {page.text && <p><span key={step}>{page.text}</span></p>}
          {page.dialogue && <div key={page.id} className="postcard-exchange" data-rescued-buddy={page.dialogue.buddy}>
            {(['duck', page.dialogue.buddy] as const).map((id, i) => {
              const name = getCharacter(id).name;
              return <div key={id} className="postcard-reply">
                <PlushAvatar operator={id} alt="" draggable={false} />
                <span><b>{loc ? translate(name) : name}</b>{i ? page.dialogue!.reply : page.dialogue!.sunny}</span>
              </div>;
            })}
          </div>}
        </div>
        {page.onward && <small className="postcard-onward" data-story-next>{page.onward}</small>}
      </div>
      <footer>
        <span className="postcard-progress" aria-label={loc ? 'Page ' + pageCount : '页码 ' + pageCount}>{pageCount}</span>
        {step > 0 && <button ref={previous} type="button" data-story-previous="" aria-keyshortcuts="ArrowLeft" onClick={back}>
          <span aria-hidden="true">‹</span> {loc ? 'Previous' : '上一页'}
        </button>}
        <button ref={next} type="button" onClick={() => last ? onFinish() : setStep(i => Math.min(i + 1, pages.length - 1))}>
          {last ? action : (loc ? 'Next' : '下一页')} <span aria-hidden="true">›</span>
        </button>
      </footer>
    </div>
  </dialog>;
}
