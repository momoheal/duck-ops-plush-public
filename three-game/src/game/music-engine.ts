// A scene-driven, sample-free chamber orchestra for the browser and mini game.
// One graph per session. The offline export shares the exact score and mixer.
import { Chamber } from './music-chamber';
import { loopSeconds, orchestrate, TRACKS, type Entry, type MusicKey } from './music-score';

export { TRACKS, loopSeconds } from './music-score';
export type { MusicKey, TrackSpec } from './music-score';

interface Player {
  key: MusicKey;
  events: Entry[];
  bus: GainNode;
  index: number;
  start: number;
  dead: number;
}

const FADE = .72;
const MIX = .40;
const LOOKAHEAD = .23;

function orchestra(ctx: BaseAudioContext, master: GainNode) {
  if (typeof ctx.createDynamicsCompressor === 'function') {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -13;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = .006;
    comp.release.value = .22;
    master.connect(comp);
    comp.connect(ctx.destination);
  } else master.connect(ctx.destination);
  return new Chamber(ctx, master);
}

function fade(param: AudioParam, now: number, value: number, duration: number) {
  const previous = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(previous, now);
  param.linearRampToValueAtTime(value, now + duration);
}

/** Render the complete cue with its tail wrapping naturally into the downbeat. */
export async function renderScore(key: MusicKey, rate = 32000) {
  const seconds = loopSeconds(key), frames = Math.round(rate * seconds);
  const ctx = new OfflineAudioContext(2, 2 * frames, rate);
  const master = ctx.createGain();
  master.gain.value = MIX;
  const room = orchestra(ctx, master), bus = ctx.createGain();
  bus.connect(room.input);
  const events = orchestrate(key);
  for (const start of [0, frames / rate]) {
    for (const event of events) room.play(event, start + event.at, bus);
  }
  const rendered = await ctx.startRendering();
  return [rendered.getChannelData(0).slice(frames), rendered.getChannelData(1).slice(frames)];
}

export class MusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private room: Chamber | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private players: Player[] = [];
  private current: MusicKey | null = null;
  private volume = 1;
  private focus = 1;
  private muted = false;
  private paused = false;
  private suspendedAt: number | null = null;
  private returnBar = new Map<MusicKey, number>();

  /** Must be called from a user gesture. */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = this.paused || this.muted ? 0 : MIX * this.volume * this.focus;
        this.room = orchestra(ctx, master);
        this.ctx = ctx;
        this.master = master;
        if (this.paused || this.muted) this.suspendedAt = ctx.currentTime;
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      if (this.timer === null) this.timer = setInterval(() => this.tick(), 45);
    } catch { /* audio unavailable on this device */ }
  }

  setMuted(m: boolean) {
    if (m === this.muted) return;
    this.muted = m;
    this.applyMaster();
  }

  setVolume(v: number) {
    this.volume = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
    this.applyMaster();
  }

  /** Transient mix attenuation, independent of the persisted user volume. */
  setFocus(gain: number) {
    const focus = Number.isFinite(gain) ? Math.min(1, Math.max(.5, gain)) : 1;
    if (focus === this.focus) return;
    this.focus = focus;
    this.applyMaster();
  }

  setPaused(p: boolean) {
    if (this.paused === p) return;
    this.paused = p;
    this.applyMaster();
  }

  private applyMaster() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime, quiet = this.muted || this.paused;
    fade(this.master.gain, now, quiet ? 0 : MIX * this.volume * this.focus, .095);
    if (quiet && this.suspendedAt === null) this.suspendedAt = now;
    if (!quiet && this.suspendedAt !== null) {
      // Re-enter on a complete bar: the old long notes expired while muted.
      for (const p of this.players) if (!p.dead) {
        const bar = this.barAt(p, this.suspendedAt);
        this.seek(p, bar, now);
        fade(p.bus.gain, now, 1, .18);
      }
      this.suspendedAt = null;
    }
  }

  private barAt(p: Player, now: number) {
    const s = TRACKS[p.key];
    return Math.floor(Math.max(0, now - p.start) / (30 * s.width / s.bpm)) % s.chords.length;
  }

  private seek(p: Player, bar: number, now: number) {
    const s = TRACKS[p.key];
    const offset = bar * s.width * 30 / s.bpm;
    p.index = p.events.findIndex(e => e.at + 1e-6 >= offset);
    p.start = now + .045 - offset;
  }

  stop() {
    for (const p of this.players) p.bus.disconnect();
    this.players = [];
    this.current = null;
    this.returnBar.clear();
  }

  dispose() {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.stop();
  }

  play(key: MusicKey) {
    if (this.timer === null || !this.ctx || !this.room || this.current === key) return;
    const ctx = this.ctx, now = ctx.currentTime;
    if (key === 'menu' || this.current === 'menu') this.returnBar.clear();
    for (const p of this.players) {
      if (p.dead) continue;
      if (key !== 'menu' && p.key !== 'menu' && p.key !== 'extract') {
        const bars = TRACKS[p.key].chords.length;
        // Do not repeat a map's opening phrase on every change of threat.
        this.returnBar.set(p.key, (this.barAt(p, now) + 1) % bars);
      }
      fade(p.bus.gain, now, 0, FADE);
      p.dead = now + FADE + .03;
    }
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(1, now + (key === 'extract' ? .3 : FADE));
    bus.connect(this.room.input);
    const player = {key, events: orchestrate(key), bus, index: 0, start: now, dead: 0};
    this.seek(player, this.returnBar.get(key) ?? 0, now);
    this.players.push(player);
    this.current = key;
    this.tick();
  }

  private tick() {
    if (!this.ctx || !this.room) return;
    const now = this.ctx.currentTime;
    // Stable in-place compaction: keep the same playback order, release time,
    // and fade tails without allocating a new player list every audio tick.
    const players = this.players;
    let retained = 0;
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.dead && now >= p.dead) p.bus.disconnect();
      else {
        if (retained !== i) players[retained] = p;
        retained++;
      }
    }
    if (retained !== players.length) players.length = retained;
    if (this.paused || this.muted) return;
    for (const p of this.players) {
      if (p.dead) continue;
      if (p.start + p.events[p.index].at < now - .23) this.seek(p, this.barAt(p, now), now);
      let guard = 0;
      while (guard++ < 64) {
        const e = p.events[p.index];
        const time = p.start + e.at;
        if (time >= now + LOOKAHEAD) break;
        this.room.play(e, Math.max(time, now), p.bus);
        if (++p.index === p.events.length) { p.index = 0; p.start += loopSeconds(p.key); }
      }
    }
  }
}
