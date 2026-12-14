import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { setLocale, useLocale } from '../i18n';
import { frameLimit, frames } from '../game/frameBudget';
import './settings-tools.css';

export function LanguagePicker() {
  const locale = useLocale();
  const label = locale === 'en' ? 'Language' : '语言';
  return (
    <div className="lobby-setting language-row">
      <span>{label}</span>
      <div className="settings-language" role="group" aria-label={label}>
        <button type="button" lang="zh-CN" aria-pressed={locale === 'zh'} onClick={() => setLocale('zh')}>简体中文</button>
        <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>English</button>
      </div>
    </div>
  );
}

// Deliberately session-only: the overlay never writes to saves or preferences.
const defaults = { metrics: false, safeArea: false, touch: false };
let tools = defaults;
const listeners = new Set<() => void>();
function subscribe(refresh: () => void) {
  listeners.add(refresh);
  return () => { listeners.delete(refresh); };
}
function useTools() { return useSyncExternalStore(subscribe, () => tools); }
function apply(next: typeof tools) {
  tools = next;
  listeners.forEach(refresh => refresh());
}

export function DebugOptions() {
  const en = useLocale() === 'en';
  const active = useTools();
  const labels = {
    metrics: en ? 'Frame timings' : '帧耗时',
    safeArea: en ? 'Safe margins' : '安全区参考线',
    touch: en ? 'Tap markers' : '触点回显',
  };
  return (
    <fieldset className="debug-options">
      <legend>{en ? 'Live diagnostics · This session' : '实时诊断 · 仅本次运行'}</legend>
      <div>
        {(Object.keys(labels) as Array<keyof typeof labels>).map(key =>
          <label key={key}>
            <input type="checkbox" role="switch" data-debug={key} checked={active[key]}
              onChange={e => apply({ ...tools, [key]: e.currentTarget.checked })} />
            <span>{labels[key]}</span>
          </label>
        )}
      </div>
    </fieldset>
  );
}

// Read the existing frame counters only while diagnostics are visible. No second render loop.
function FrameTimings({ playing }: { playing: boolean }) {
  const en = useLocale() === 'en';
  const [text, setText] = useState('');
  useEffect(() => {
    let previous = frames.drawn, last = performance.now();
    function sample() {
      const now = performance.now();
      const perf = (window as Window & { __duckPerf?: { update: number; render: number } }).__duckPerf;
      const fps = Math.round((frames.drawn - previous) * 1000 / Math.max(1, now - last));
      const size = window.innerWidth + ' × ' + window.innerHeight;
      setText(playing && perf
        ? fps + '/' + frameLimit + ' FPS · ' + (en ? 'Update ' : '更新 ') + perf.update.toFixed(1) + ' ms · '
          + (en ? 'Render ' : '渲染 ') + perf.render.toFixed(1) + ' ms'
        : size + ' · ' + (en ? 'Frame cap ' : '帧率上限 ') + frameLimit + ' FPS');
      previous = frames.drawn;
      last = now;
    }
    sample();
    const id = window.setInterval(sample, 500);
    return () => clearInterval(id);
  }, [en, playing]);
  return <span className="diagnostic-times">{text}</span>;
}

function TapMarker() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let hide = 0;
    function show(event: PointerEvent) {
      const el = marker.current;
      if (!el || document.querySelector('dialog[open]')) return;
      el.style.left = event.clientX + 'px';
      el.style.top = event.clientY + 'px';
      el.hidden = false;
      clearTimeout(hide);
      hide = window.setTimeout(() => { el.hidden = true; }, 480);
    }
    window.addEventListener('pointerdown', show, { passive: true, capture: true });
    return () => { clearTimeout(hide); window.removeEventListener('pointerdown', show, true); };
  }, []);
  return <span hidden ref={marker} className="diagnostic-tap" />;
}

export function DebugOverlay({ playing }: { playing: boolean }) {
  const active = useTools();
  useEffect(() => () => apply(defaults), []);
  if (!active.metrics && !active.safeArea && !active.touch) return null;
  return (
    <div className="diagnostic-overlay" aria-hidden="true">
      {active.metrics && <FrameTimings playing={playing} />}
      {active.safeArea && <span className="diagnostic-safe" />}
      {active.touch && <TapMarker />}
    </div>
  );
}
