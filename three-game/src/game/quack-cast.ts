// Ported from legacy release stages 1 & 2 (sound-game + sound-maps):
// 25 operator voice clips + 12 map ambient tracks (37 clips total) with seamless MP3 loop crossfade.
import airbase from '../assets/sound-cast/airbase.mp3?url';
import bedroom from '../assets/sound-cast/bedroom.mp3?url';
import chickIntro from '../assets/sound-cast/chick-intro.mp3?url';
import desert from '../assets/sound-cast/desert.mp3?url';
import duckCall from '../assets/sound-cast/duck-call.mp3?url';
import duckDanger from '../assets/sound-cast/duck-danger.mp3?url';
import duckEscape from '../assets/sound-cast/duck-escape.mp3?url';
import duckLoot from '../assets/sound-cast/duck-loot.mp3?url';
import foundry from '../assets/sound-cast/foundry.mp3?url';
import gullDanger from '../assets/sound-cast/gull-danger.mp3?url';
import gullEscape from '../assets/sound-cast/gull-escape.mp3?url';
import gullLoot from '../assets/sound-cast/gull-loot.mp3?url';
import hamsterCall from '../assets/sound-cast/hamster-call.mp3?url';
import hamsterDanger from '../assets/sound-cast/hamster-danger.mp3?url';
import hamsterEscape from '../assets/sound-cast/hamster-escape.mp3?url';
import hamsterLoot from '../assets/sound-cast/hamster-loot.mp3?url';
import harbor from '../assets/sound-cast/harbor.mp3?url';
import hatchery from '../assets/sound-cast/hatchery.mp3?url';
import island from '../assets/sound-cast/island.mp3?url';
import mausoleum from '../assets/sound-cast/mausoleum.mp3?url';
import outpost from '../assets/sound-cast/outpost.mp3?url';
import pilotDanger from '../assets/sound-cast/pilot-danger.mp3?url';
import pilotEscape from '../assets/sound-cast/pilot-escape.mp3?url';
import pilotLoot from '../assets/sound-cast/pilot-loot.mp3?url';
import playland from '../assets/sound-cast/playland.mp3?url';
import rabbitDanger from '../assets/sound-cast/rabbit-danger.mp3?url';
import rabbitEscape from '../assets/sound-cast/rabbit-escape.mp3?url';
import rabbitLoot from '../assets/sound-cast/rabbit-loot.mp3?url';
import scoutDanger from '../assets/sound-cast/scout-danger.mp3?url';
import scoutEscape from '../assets/sound-cast/scout-escape.mp3?url';
import scoutLoot from '../assets/sound-cast/scout-loot.mp3?url';
import skerries from '../assets/sound-cast/skerries.mp3?url';
import spool from '../assets/sound-cast/spool.mp3?url';
import tankCall from '../assets/sound-cast/tank-call.mp3?url';
import tankDanger from '../assets/sound-cast/tank-danger.mp3?url';
import tankEscape from '../assets/sound-cast/tank-escape.mp3?url';
import tankLoot from '../assets/sound-cast/tank-loot.mp3?url';

export const QUACK_CLIPS: Readonly<Record<string, string>> = {
  // 12 map ambient beds
  skerries,
  bedroom,
  mausoleum,
  spool,
  island,
  harbor,
  foundry,
  playland,
  hatchery,
  desert,
  outpost,
  airbase,
  // 25 operator voice clips
  'chick-intro': chickIntro,
  'duck-call': duckCall,
  'duck-danger': duckDanger,
  'duck-escape': duckEscape,
  'duck-loot': duckLoot,
  'gull-danger': gullDanger,
  'gull-escape': gullEscape,
  'gull-loot': gullLoot,
  'hamster-call': hamsterCall,
  'hamster-danger': hamsterDanger,
  'hamster-escape': hamsterEscape,
  'hamster-loot': hamsterLoot,
  'pilot-danger': pilotDanger,
  'pilot-escape': pilotEscape,
  'pilot-loot': pilotLoot,
  'rabbit-danger': rabbitDanger,
  'rabbit-escape': rabbitEscape,
  'rabbit-loot': rabbitLoot,
  'scout-danger': scoutDanger,
  'scout-escape': scoutEscape,
  'scout-loot': scoutLoot,
  'tank-call': tankCall,
  'tank-danger': tankDanger,
  'tank-escape': tankEscape,
  'tank-loot': tankLoot,
};

export const QUACK_MAP_GAINS: Readonly<Record<string, number>> = {
  skerries: 0.19,
  bedroom: 0.32,
  mausoleum: 0.29,
  spool: 0.22,
  island: 0.22,
  harbor: 0.20,
  foundry: 0.17,
  playland: 0.20,
  hatchery: 0.22,
  desert: 0.21,
  outpost: 0.20,
  airbase: 0.17,
};

export type CastEvent = 'call' | 'loot' | 'danger' | 'intro' | 'escape';

const EVENT_COOLDOWN: Readonly<Record<CastEvent, number>> = {
  call: 1,
  loot: 22,
  danger: 18,
  intro: 30,
  escape: 0,
};

export interface CastVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  pan: StereoPannerNode | null;
}

export interface CastAudioHost {
  readonly ctx: AudioContext | null;
  readonly master: GainNode | null;
  readonly muted: boolean;
  readonly currentVolume: number;
  createCastVoice(buffer: AudioBuffer, volume: number): CastVoice;
  closeCastVoice(voice: CastVoice): void;
  severCastVoice(voice: CastVoice, fade?: number): void;
}

interface LineEntry {
  key: string;
  event: CastEvent;
  node?: CastVoice;
}

interface BedEntry {
  key: string;
  gain: number;
  node?: CastVoice;
}

async function decodeUrlBytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) {
    const comma = url.indexOf(',');
    if (comma !== -1 && url.slice(0, comma).endsWith(';base64')) {
      return Uint8Array.from(atob(url.slice(comma + 1)), (c) => c.charCodeAt(0)).buffer;
    }
  }
  const response = await fetch(url);
  return response.arrayBuffer();
}

/** Blend decoded loop edges once to remove MP3 encoder delay & padding clicks in Web Audio. */
function crossfadeAmbientLoop(ctx: AudioContext, buf: AudioBuffer): AudioBuffer {
  const sr = buf.sampleRate;
  const pad = Math.round(sr * 0.045);
  const n = Math.round(sr * 0.06);
  const count = buf.length - 2 * pad - n;
  if (count <= 2 * n) return buf;
  const out = ctx.createBuffer(buf.numberOfChannels, count, sr);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const src = buf.getChannelData(ch);
    const dest = out.getChannelData(ch);
    dest.set(src.subarray(pad + n, pad + n + count));
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI) / (2 * (n - 1));
      const k = count - n + j;
      dest[k] = dest[k] * Math.cos(a) + src[pad + j] * Math.sin(a);
    }
  }
  return out;
}

export class QuackCast {
  private readonly fx: CastAudioHost;
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private readonly next = new Map<string, number>();
  private bed: BedEntry | null = null;
  private line: LineEntry | null = null;
  private intro = false;

  constructor(engine: CastAudioHost) {
    this.fx = engine;
  }

  enabled(): boolean {
    const f = this.fx;
    return Boolean(f.ctx && f.master && !f.muted && f.currentVolume > 0 && (typeof document === 'undefined' || !document.hidden));
  }

  private load(key: string): Promise<AudioBuffer | null> {
    let pending = this.buffers.get(key);
    if (!pending) {
      const url = QUACK_CLIPS[key];
      pending = (async () => {
        const ctx = this.fx.ctx;
        if (!url || !ctx) return null;
        const bytes = await decodeUrlBytes(url);
        const buf = await ctx.decodeAudioData(bytes);
        if (key.includes('-')) return buf;
        return crossfadeAmbientLoop(ctx, buf);
      })().catch(() => null);
      this.buffers.set(key, pending);
    }
    return pending;
  }

  stop(slot: 'bed' | 'line') {
    const current = this[slot];
    this[slot] = null;
    if (current?.node) this.fx.severCastVoice(current.node, 0.045);
  }

  reset(keepExit = false) {
    this.stop('bed');
    if (!keepExit || this.line?.event !== 'escape') this.stop('line');
  }

  raid() {
    this.next.clear();
    this.intro = true;
  }

  private async start(slot: 'bed' | 'line', entry: BedEntry | LineEntry, volume: number) {
    const decoded = await this.load(entry.key);
    if (this[slot] !== entry) return;
    if (!decoded || !this.enabled() || !this.fx.ctx) {
      this.stop(slot);
      return;
    }
    try {
      const f = this.fx;
      const node = f.createCastVoice(decoded, 0);
      entry.node = node;
      node.source.loop = slot === 'bed';
      node.source.onended = () => {
        f.closeCastVoice(node);
        if (this[slot] === entry) this[slot] = null;
      };
      node.gain.gain.setTargetAtTime(volume, f.ctx!.currentTime, slot === 'bed' ? 0.25 : 0.006);
      node.source.start();
    } catch {
      this.stop(slot);
    }
  }

  cue(id: string, event: CastEvent) {
    const key = `${id}-${event}`;
    if (!QUACK_CLIPS[key] || !this.enabled() || !this.fx.ctx) return;
    const now = this.fx.ctx.currentTime;
    if (event !== 'escape' && (this.line || now < (this.next.get(key) || 0) || now < (this.next.get('*') || 0))) {
      return;
    }
    this.stop('line');
    this.next.set(key, now + EVENT_COOLDOWN[event]);
    this.next.set('*', now + (event === 'call' ? 0.6 : 5));
    const entry: LineEntry = { key, event };
    this.line = entry;
    void this.start('line', entry, event === 'call' ? 0.48 : 0.98);
  }

  field(game: { mode: string; ended: boolean; player: { character: { id: string } } }) {
    if (game.mode !== 'raid' || game.ended) return;
    if (this.intro) {
      this.intro = false;
      const id = game.player.character.id;
      this.cue(id, id === 'chick' ? 'intro' : 'call');
    }
  }

  layer(key: string, focus: number) {
    const baseGain = QUACK_MAP_GAINS[key];
    if (!baseGain || !QUACK_CLIPS[key] || !this.enabled() || !this.fx.ctx) {
      if (this.bed) this.stop('bed');
      return;
    }
    const gain = baseGain * focus * (this.line ? 0.42 : 1);
    if (this.bed?.key !== key) {
      this.stop('bed');
      const entry: BedEntry = { key, gain };
      this.bed = entry;
      void this.start('bed', entry, gain);
    } else if (this.bed.node && Math.abs(this.bed.gain - gain) > 0.001) {
      this.bed.gain = gain;
      this.bed.node.gain.gain.setTargetAtTime(gain, this.fx.ctx.currentTime, 0.16);
    }
  }
}
