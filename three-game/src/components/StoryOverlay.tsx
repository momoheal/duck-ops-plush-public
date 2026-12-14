import { useLayoutEffect, useRef, useState } from 'react';
import type { RaidResult } from '../game/game';
import { useLocale } from '../i18n';
import { MOMENTS, markMoment, pickMoment, readMoments, type Moment } from './story-moments';
import dispatch from '../assets/postcards/dispatch.webp';
import cocoa from '../assets/postcards/cocoa-handle.webp';
import home from '../assets/postcards/return.webp';
import letters from '../assets/postcards/letters.webp';
import forge from '../assets/postcards/forge-letter.webp';
import winter from '../assets/postcards/winter-signal.webp';
import heroic from '../assets/postcards/first-heroic.webp';
import './story-overlay.css';

const photos: Record<Moment, string> = {dispatch, cocoa, return:home, letters, forge, winter, heroic};

export default function StoryOverlay({result}: {result: RaidResult}) {
  const [id, setId] = useState(() => pickMoment(result, readMoments()));
  return id ? <Postcard id={id} dismiss={() => setId(undefined)} /> : null;
}

function Postcard({id, dismiss}: {id: Moment; dismiss: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  const loc = useLocale() === 'en' ? 1 : 0;
  const chapter = MOMENTS[id];
  const last = step + 1 === chapter.lines.length;
  const finish = () => { markMoment(id); dismiss(); };

  useLayoutEffect(() => {
    const node = dialog.current!;
    const previous = document.activeElement;
    if (typeof node.showModal === 'function') node.showModal();
    else node.setAttribute('open', '');
    next.current?.focus({preventScroll:true});
    // Capture before GameView and App. No gameover shortcuts behind this card.
    const key = (event: KeyboardEvent) => {
      if (!node.open || event.altKey || event.ctrlKey || event.metaKey) return;
      event.stopImmediatePropagation();
      if (event.key === 'Tab') {
        event.preventDefault();
        (document.activeElement === next.current ? skip : next).current?.focus();
      } else if (event.key === 'Escape' || event.key === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        if (!event.repeat) (event.key === 'Escape' || document.activeElement === skip.current ? skip : next).current?.click();
      }
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      if (node.open && typeof node.close === 'function') node.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
    };
  }, []);

  return <dialog ref={dialog} className="duck-postcard" aria-modal="true" data-story={id}
    aria-labelledby="postcard-name" aria-describedby="postcard-line"
    onCancel={e=>{ e.preventDefault(); finish(); }}>
    <div className="postcard-picture" aria-hidden="true">
      <img src={photos[id]} alt="" draggable={false} onError={dismiss} />
    </div>
    <header>
      <h2 id="postcard-name">{chapter.title[loc]}</h2>
      <button type="button" ref={skip} onClick={finish}>{loc ? 'Skip' : '跳过'}</button>
    </header>
    <footer>
      <div className="postcard-reading">
        <span className="postcard-pages">{String(step + 1).padStart(2,'0')} / 03</span>
        <p id="postcard-line" aria-live="polite" aria-atomic="true">
          <span key={step}>{chapter.lines[step][loc]}</span>
        </p>
      </div>
      <button ref={next} type="button" onClick={() => last ? finish() : setStep(step + 1)}>
        {last ? (loc ? 'Results' : '查看结算') : (loc ? 'Next' : '下一页')} <span aria-hidden="true">›</span>
      </button>
    </footer>
  </dialog>;
}
