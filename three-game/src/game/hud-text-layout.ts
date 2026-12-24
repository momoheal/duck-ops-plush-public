/** A single-line-layout memo, scoped to one HUD renderer. Never caches pixels,
 * alpha, portraits or timings; only the final rows from the native text shaper. */
const fontEpochs = new WeakMap<FontFaceSet, { revision: number }>();
function fontEpoch(fonts: FontFaceSet) {
  let epoch = fontEpochs.get(fonts);
  if (!epoch) {
    const state = { revision: 0 };
    const advance = () => { state.revision++; };
    fonts.addEventListener('loading', advance);
    fonts.addEventListener('loadingdone', advance);
    fonts.addEventListener('loadingerror', advance);
    epoch = state;
    fontEpochs.set(fonts, state);
  }
  return epoch.revision;
}

export class HudTextLayoutMemo {
  private last?: { key: readonly unknown[]; rows: readonly string[] };

  layout(ctx: CanvasRenderingContext2D, text: string, compact: string | undefined,
    max: number, locale: string, compute: () => string[]): readonly string[] {
    // Native mini-game shims may not expose CSS/font-loading semantics. In
    // that case preserve the old live measurement path rather than guessing.
    const canvas = ctx.canvas;
    const doc = canvas.ownerDocument;
    const fonts = doc?.fonts;
    if (!fonts || typeof fonts.addEventListener !== 'function' || !doc.defaultView ||
      typeof canvas.closest !== 'function' || fonts.status !== 'loaded') {
      this.last = undefined;
      return compute();
    }
    const shape = ctx as CanvasRenderingContext2D & { lang?: string };
    // These are every Canvas text-shaping option relevant to measured width,
    // plus the effective inherited direction/language and font-load revision.
    // The ready promise also changes when a loading cycle occurs between frames.
    const key = [text, compact, max, locale, ctx.font, ctx.direction, ctx.fontKerning,
      ctx.fontStretch, ctx.fontVariantCaps, ctx.letterSpacing, ctx.wordSpacing,
      ctx.textRendering, shape.lang, doc.defaultView.getComputedStyle(canvas).direction,
      canvas.closest('[lang]')?.getAttribute('lang') ?? '', fontEpoch(fonts), fonts.ready];
    const last = this.last;
    if (last && key.every((value, i) => value === last.key[i])) return last.rows;
    const rows = compute();
    // measureText can itself start loading a font. Do not cache fallback rows.
    this.last = fonts.status === 'loaded' ? { key, rows } : undefined;
    return rows;
  }
}
