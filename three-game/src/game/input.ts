export type Action = 'reload' | 'interact' | 'grenade' | 'throwableNext' | 'heal' | 'swap' | 'bagSwap' | 'touchSwap' | 'sidearm' | 'roll' | 'slot1' | 'slot2' | 'bag' | 'dropLowest' | 'laser';

export interface Btn { id: string; x: number; y: number; r: number; label: string }

export interface BagSlot { x: number; y: number; w: number; h: number; index: number }
type BagRect = { x: number; y: number; w: number; h: number };
export const BAG_PAGE_SIZE = 20;
export interface BagUi {
  x: number; y: number; w: number; h: number;
  slots: BagSlot[];
  pages?: { prev: BagRect; next: BagRect };
  dropLowest: { x: number; y: number; w: number; h: number };
  close: { x: number; y: number; w: number; h: number };
}

/** Shared geometry so the renderer and input hit-testing agree on bag panel positions. */
export function bagUi(W: number, H: number, u: number, safe: SafeArea = zeroInset, page = 0, pageCount = 1, capacity = BAG_PAGE_SIZE): BagUi {
  // Keep every slot and both actions visible; flatten the grid only when the phone is short and wide.
  const width = W - safe.left - safe.right, height = H - safe.top - safe.bottom;
  const actions = Math.max(44, 36 * u);
  const pageRow = pageCount > 1 ? Math.max(44, 34 * u) : 0;
  const extra = pageRow ? pageRow + 5*u : 0;
  const chrome = 93 * u + actions + extra;
  const cols = width >= 530 && height <= 430 && width / height > 1.5 ? 10 : 5;
  const rows = BAG_PAGE_SIZE / cols, gap = 6 * u;
  const cell = Math.max(1, Math.min(58 * u, (width - 16 - 28*u - (cols-1)*gap) / cols,
    (height - 16 - chrome - (rows-1)*gap) / rows));
  const gridW = cols * cell + (cols - 1) * gap;
  const gridH = rows * cell + (rows - 1) * gap;
  const w = gridW + 28 * u, h = gridH + chrome;
  const x = safe.left + (width - w) / 2, y = safe.top + (height - h) / 2;
  const gx = x + (w - gridW) / 2, gy = y + 65 * u;
  const slots: BagSlot[] = [];
  const displayedSlots = Math.min(BAG_PAGE_SIZE, Math.max(0, capacity - page * BAG_PAGE_SIZE));
  for (let i = 0; i < displayedSlots; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    slots.push({ x: gx + c * (cell + gap), y: gy + r * (cell + gap), w: cell, h: cell, index: page * BAG_PAGE_SIZE + i });
  }
  const navY = gy + gridH + 10*u;
  const navW = Math.max(44, gridW * .29);
  const pages = pageRow ? {
    prev: { x: gx, y: navY, w: navW, h: pageRow },
    next: { x: gx + gridW - navW, y: navY, w: navW, h: pageRow },
  } : undefined;
  const by = navY + extra, bw = (gridW - gap) / 2, bh = actions;
  return { x, y, w, h, slots, pages, dropLowest: { x: gx, y: by, w: bw, h: bh }, close: { x: gx + bw + gap, y: by, w: bw, h: bh } };
}

export interface TouchLayout {
  safe: SafeArea;
  u: number;
  stickR: number;
  btns: Btn[];
  interact: Btn;
  pause: Btn;
  moveHint: { x: number; y: number };
  aimHint: { x: number; y: number };
  mm: number; // minimap width
  portrait: boolean;
  controlTop: number;
  topControlBottom: number;
}

export function hudScale(W: number, H: number, touch: boolean) {
  if (touch) return Math.max(0.78, Math.min(1.15, Math.min(W, H) / 430));
  return Math.max(0.8, Math.min(1.25, Math.min(W, H) / 820));
}

export interface SafeArea { top: number; right: number; bottom: number; left: number }
const zeroInset = { top: 0, right: 0, bottom: 0, left: 0 };

// Measure only when the game viewport is resized. No layout reads in the render loop.
function safeArea(el: HTMLElement): SafeArea {
  if (typeof document === 'undefined' || !document.body || !el.getBoundingClientRect) return zeroInset;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.appendChild(probe);
  const css = getComputedStyle(probe), rect = el.getBoundingClientRect();
  const safe = {
    left: Math.max(0, parseFloat(css.paddingLeft) - rect.left),
    top: Math.max(0, parseFloat(css.paddingTop) - rect.top),
    right: Math.max(0, parseFloat(css.paddingRight) + rect.right - innerWidth),
    bottom: Math.max(0, parseFloat(css.paddingBottom) + rect.bottom - innerHeight),
  };
  probe.remove();
  return safe;
}

export function touchLayout(W: number, H: number, safe: SafeArea = zeroInset): TouchLayout {
  const u = hudScale(W, H, true);
  const width = W - safe.left - safe.right, height = H - safe.top - safe.bottom;
  const portrait = height > width;
  const q = Math.max(.94, Math.min(1.18, height / 390, width / 382));
  const left = safe.left + 6, right = W - safe.right - 6, floor = H - safe.bottom - 7;
  const button = (id: string, label: string, side: number, x: number, y: number, r = 20): Btn =>
    ({ id, label, x: side > 0 ? left + x*q : right - x*q, y: floor - y*q, r: Math.max(20, r*q) });
  const mm = Math.round(Math.min(132 * u, width * .28, height * .33));
  const pauseX = right - mm - 38, pauseY = safe.top + 29;
  const bag = { id:'bag', label:'背包', x:portrait ? pauseX : pauseX - 47, y:portrait ? pauseY + 47 : pauseY, r:20 };
  const topControlBottom = Math.max(pauseY, bag.y) + 22;
  if (portrait && width < 515) {
    // Stagger the facing clusters. In portrait the old deep center columns
    // collided at 320px, sending an interact/roll tap to another action.
    const inward = Math.min(119, width * .405 - 9);
    const pbtn = (id: string, label: string, side: number, x: number, y: number, r = 20): Btn =>
      ({id,label,x:side > 0 ? left+x : right-x,y:floor-y,r});
    const btns = [
      bag,
      pbtn('throwableNext','切雷',1,inward,160),
      pbtn('grenade','投掷',1,inward,107,22),
      pbtn('heal','治疗',1,inward,49,22),
      pbtn('laser','激光',-1,27,148),
      pbtn('sidearm','手枪',-1,62,189),
      pbtn('reload','换弹',-1,inward,152),
      pbtn('roll','翻滚',-1,inward,49,22),
    ];
    const interact = pbtn('interact','交互',-1,inward,100,24);
    const stickR = Math.min(42, width * .1125);
    return {u,safe,stickR,btns,interact,
      pause:{id:'pause',label:'II',x:pauseX,y:pauseY,r:20},
      moveHint:{x:left+42,y:floor-53},aimHint:{x:right-42,y:floor-53},
      mm,portrait,controlTop:floor-216,topControlBottom};
  }
  // Reserve space for a notice and three lines of dialogue above the left pad.
  const leftDrop = W > H ? Math.max(0, Math.min(12, 313 - height)) : 0;
  return {
    u, safe, mm, portrait, topControlBottom,
    controlTop:floor-179*q,
    stickR:44*q,
    btns: [
      bag,
      button('throwableNext', '切雷', 1, 133, 145 - leftDrop),
      button('grenade', '投掷', 1, 153, 86, 22),
      button('heal', '治疗', 1, 134, 25, 22),
      button('laser', '红外', -1, 26, 141),
      button('sidearm', '手枪', -1, 81, 153),
      button('reload', '换弹', -1, 136, 145),
      button('roll', '翻滚', -1, 134, 26, 23),
    ],
    interact: button('interact', '搜索', -1, 153, 86, 24),
    pause: { id: 'pause', label: 'II', x: pauseX, y: pauseY, r: 20 },
    moveHint: { x: left + 60*q, y: floor - 65*q },
    aimHint: { x: right - 60*q, y: floor - 65*q },
  };
}

interface Stick { id: number; ox: number; oy: number; x: number; y: number }

export class Input {
  keys = new Set<string>();
  private pressed = new Set<string>();
  mouseX = -1000;
  mouseY = -1000;
  mouseDown = false;
  touchMode = false;
  moveS: Stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0 };
  aimS: Stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0 };
  btnPointers = new Map<number, string>();
  held = new Set<string>();
  W = 1;
  H = 1;
  layout: TouchLayout = touchLayout(1, 1);
  interactVisible = false;
  vehicleControls: 'air' | 'postal' | 'ground' | 'sidearm' | null = null;
  hasHealing = false;
  hasGrenade = false;
  hasThrowableNext = false;
  hasSidearm = false;
  // Round 7 moves the ammo tile for safe areas and short screens.
  weaponPanel?: { x: number; y: number; w: number; h: number };
  hasLaser = false;
  enabled = false;
  private bagShown = false;
  private currentBagPage = 0;
  bagItemCount = () => 0;
  bagCapacity = () => BAG_PAGE_SIZE;
  get bagOpen() { return this.bagShown; }
  set bagOpen(open: boolean) { this.setBagVisibility(open); }
  setBagVisibility(visible: boolean, temporarilyCovered = false) {
    this.bagShown = visible;
    if (!visible && !temporarilyCovered) this.currentBagPage = 0;
  }
  get bagPageCount() { return Math.max(1, Math.ceil(this.bagItemCount() / BAG_PAGE_SIZE)); }
  get bagPage() {
    return this.currentBagPage = Math.min(this.currentBagPage, this.bagPageCount - 1);
  }
  private moveBagPage(delta: number) {
    this.currentBagPage = Math.max(0, Math.min(this.bagPage + delta, this.bagPageCount - 1));
  }
  dropLowestEnabled = false;
  onPause: () => void = () => {};
  onMute: () => void = () => {};
  onBagDrop: (index: number) => void = () => {};
  onBagDropLowest: () => void = () => {};
  onBagClose: () => void = () => {};
  private el: HTMLElement;
  private cleanup: (() => void)[] = [];

  constructor(el: HTMLElement) {
    this.el = el;
    this.touchMode = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0) && !window.matchMedia('(pointer: fine)').matches;
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
      t.addEventListener(type, fn as EventListener, opts);
      this.cleanup.push(() => t.removeEventListener(type, fn as EventListener, opts));
    };
    on(window, 'keydown', (e: KeyboardEvent) => this.onKey(e, true));
    on(window, 'keyup', (e: KeyboardEvent) => this.onKey(e, false));
    on(window, 'blur', () => this.reset());
    on(el, 'pointerdown', (e: PointerEvent) => this.onDown(e), { passive: false });
    on(window, 'pointermove', (e: PointerEvent) => this.onMove(e), { passive: false });
    on(window, 'pointerup', (e: PointerEvent) => this.onUp(e));
    on(window, 'pointercancel', (e: PointerEvent) => this.releasePointer(e, true));
    on(el, 'lostpointercapture', (e: PointerEvent) => this.releasePointer(e, true));
    on(el, 'contextmenu', (e: Event) => e.preventDefault());
    on(el, 'wheel', (e: WheelEvent) => { if (this.enabled && Math.abs(e.deltaY) > 4) this.press('swap'); }, { passive: true });
    on(el, 'touchstart', (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  }

  destroy() { this.cleanup.forEach((f) => f()); this.cleanup = []; }

  setSize(W: number, H: number) {
    if ((W > H) !== (this.W > this.H)) {
      // A pointer started on the old coordinate space must never keep firing or
      // dragging across a rotation. Keyboard state and the open bag are retained.
      this.mouseDown = false;
      this.mouseX = this.mouseY = -1000;
      this.moveS.id = this.aimS.id = -1;
      this.btnPointers.clear();
      this.held.clear();
    }
    this.W = W; this.H = H;
    this.layout = touchLayout(W, H, safeArea(this.el));
  }

  private press(a: string) { if (this.enabled) this.pressed.add(a); }

  hasPending(a: Action) { return this.pressed.has(a); }

  consume(a: Action): boolean {
    if (this.pressed.has(a)) { this.pressed.delete(a); return true; }
    return false;
  }

  releaseFire() {
    this.mouseDown = false;
    this.aimS.id = -1;
  }

  reset() {
    this.keys.clear();
    this.pressed.clear();
    this.mouseDown = false;
    this.moveS.id = -1;
    this.aimS.id = -1;
    this.btnPointers.clear();
    this.held.clear();
  }

  private onKey(e: KeyboardEvent, down: boolean) {
    const c = e.code;
    if (down) {
      if (this.enabled && this.bagOpen && this.bagPageCount > 1 && (c === 'PageUp' || c === 'PageDown') &&
        !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        if (!e.repeat) this.moveBagPage(c === 'PageUp' ? -1 : 1);
        return;
      }
      if (this.enabled && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c)) e.preventDefault();
      if (c === 'KeyM' && !e.repeat) this.onMute();
      if (e.repeat) return;
      this.keys.add(c);
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) this.touchMode = false;
      switch (c) {
        case 'KeyL': this.press('laser'); break;
        case 'KeyR': this.press('reload'); break;
        case 'KeyE': case 'KeyF': this.press('interact'); break;
        case 'KeyG': this.press('grenade'); break;
        case 'KeyT': this.press('throwableNext'); break;
        case 'KeyH': case 'KeyX': this.press('heal'); break;
        case 'KeyQ': this.press('swap'); break;
        case 'KeyC': if (!e.ctrlKey && !e.metaKey && !e.altKey && !this.bagOpen) this.press('bagSwap'); break;
        case 'KeyB': this.press('bag'); break;
        case 'KeyV': this.press('dropLowest'); break;
        case 'Digit1': this.press('slot1'); break;
        case 'Digit2': this.press('slot2'); break;
        case 'Space': case 'ShiftLeft': case 'ShiftRight': this.press('roll'); break;
      }
    } else {
      this.keys.delete(c);
    }
  }

  buttonAvailable(id: string) {
    if (this.vehicleControls === 'postal') return id === 'roll';
    if (this.vehicleControls) return this.vehicleControls === 'sidearm' ? id === 'reload'
      : this.vehicleControls === 'air' && (id === 'roll' || id === 'grenade');
    if (id === 'laser') return this.hasLaser;
    if (id === 'heal') return this.hasHealing;
    if (id === 'grenade') return this.hasGrenade;
    if (id === 'throwableNext') return this.hasThrowableNext;
    if (id === 'sidearm') return this.hasSidearm;
    if (id === 'dropLowest') return this.dropLowestEnabled;
    return true;
  }

  private hitBtn(x: number, y: number): string | null {
    const L = this.layout;
    if (Math.hypot(x - L.pause.x, y - L.pause.y) < L.pause.r + 3) return 'pause';
    if (this.interactVisible && Math.hypot(x - L.interact.x, y - L.interact.y) < L.interact.r + 2) return 'interact';
    const panel = this.weaponPanel;
    if (panel && !this.vehicleControls && x >= panel.x && x <= panel.x + panel.w &&
        y >= panel.y && y <= panel.y + panel.h) return 'touchSwap';
    for (const b of L.btns) if (this.buttonAvailable(b.id) && Math.hypot(x - b.x, y - b.y) < b.r + 2) return b.id;
    return null;
  }

  private pointerPosition(e: PointerEvent) {
    const rect = this.el.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * this.W / (rect.width || this.W),
      y: (e.clientY - rect.top) * this.H / (rect.height || this.H),
    };
  }

  private onDown(e: PointerEvent) {
    const { x, y } = this.pointerPosition(e);
    if (this.bagOpen) {
      if (e.cancelable) e.preventDefault();
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const ui = bagUi(this.W, this.H, this.layout.u, this.layout.safe, this.bagPage, this.bagPageCount, this.bagCapacity());
      const inRect = (r: { x: number; y: number; w: number; h: number }) =>
        x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      if (ui.pages && inRect(ui.pages.prev)) this.moveBagPage(-1);
      else if (ui.pages && inRect(ui.pages.next)) this.moveBagPage(1);
      else if (inRect(ui.dropLowest)) this.onBagDropLowest();
      else if (inRect(ui.close) || !inRect(ui)) this.onBagClose();
      else {
        const slot = ui.slots.find(inRect);
        if (slot) this.onBagDrop(slot.index);
      }
      return;
    }
    if (e.pointerType === 'mouse') {
      this.touchMode = false;
      this.mouseX = x; this.mouseY = y;
      if (e.button === 0) this.mouseDown = true;
      if (e.button === 2) this.press('roll');
      try { this.el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      return;
    }
    if (e.cancelable) e.preventDefault();
    this.touchMode = true;
    const b = this.hitBtn(x, y);
    if (b) {
      this.btnPointers.set(e.pointerId, b);
      this.held.add(b);
      if (b === 'pause') { if (this.enabled) this.onPause(); }
      else if (b === 'bag') { if (this.enabled) this.press('bag'); }
      else this.press(b);
      return;
    }
    if (x < this.W * 0.5) {
      if (this.moveS.id < 0) this.moveS = { id: e.pointerId, ox: x, oy: y, x, y };
    } else if (this.aimS.id < 0) {
      this.aimS = { id: e.pointerId, ox: x, oy: y, x, y };
    }
    try { this.el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }

  private follow(s: Stick, x: number, y: number) {
    s.x = x; s.y = y;
    const R = this.layout.stickR;
    const dx = x - s.ox, dy = y - s.oy;
    const d = Math.hypot(dx, dy);
    if (d > R * 1.25) {
      const k = (d - R * 1.25) / d;
      s.ox += dx * k; s.oy += dy * k;
    }
  }

  private onMove(e: PointerEvent) {
    const { x, y } = this.pointerPosition(e);
    if (e.pointerType === 'mouse') {
      this.mouseX = x; this.mouseY = y;
      if (e.movementX !== 0 || e.movementY !== 0) this.touchMode = false;
      return;
    }
    if (e.pointerId === this.moveS.id) this.follow(this.moveS, x, y);
    else if (e.pointerId === this.aimS.id) this.follow(this.aimS, x, y);
  }

  private onUp(e: PointerEvent) { this.releasePointer(e, false); }

  private releasePointer(e: PointerEvent, cancelled: boolean) {
    if (e.pointerType === 'mouse') {
      if (cancelled || e.button === 0) this.mouseDown = false;
      return;
    }
    if (e.pointerId === this.moveS.id) this.moveS.id = -1;
    if (e.pointerId === this.aimS.id) this.aimS.id = -1;
    const b = this.btnPointers.get(e.pointerId);
    if (b) {
      this.btnPointers.delete(e.pointerId);
      // Lifting one finger must not drop another finger's held action.
      for (const remaining of this.btnPointers.values()) if (remaining === b) return;
      this.held.delete(b);
    }
  }

  moveVec(out: { x: number; y: number }) {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    if (x !== 0 || y !== 0) {
      const l = Math.hypot(x, y);
      out.x = x / l; out.y = y / l;
      return;
    }
    if (this.moveS.id >= 0) {
      const R = this.layout.stickR;
      let dx = (this.moveS.x - this.moveS.ox) / R, dy = (this.moveS.y - this.moveS.oy) / R;
      const l = Math.hypot(dx, dy);
      if (l < 0.12) { out.x = 0; out.y = 0; return; }
      const m = Math.min(1, (l - 0.12) / 0.6);
      dx /= l; dy /= l;
      out.x = dx * m; out.y = dy * m;
      return;
    }
    out.x = 0; out.y = 0;
  }

  aimMag(): number {
    if (this.aimS.id < 0) return 0;
    return Math.min(1, Math.hypot(this.aimS.x - this.aimS.ox, this.aimS.y - this.aimS.oy) / this.layout.stickR);
  }

  aimActive(): boolean { return this.touchMode && this.aimS.id >= 0 && this.aimMag() > 0.15; }

  aimAngle(): number { return Math.atan2(this.aimS.y - this.aimS.oy, this.aimS.x - this.aimS.ox); }

  firing(): boolean {
    if (this.touchMode) return this.aimS.id >= 0 && this.aimMag() > 0.42;
    return this.mouseDown;
  }
}
