// Original one-shot percussion and periodic instrument bank. No decoding,
// file fetches, or Math.random calls on the game's simulation stream.
import type { Entry, Seat } from './music-score';

function generator(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}

const frequency = (note: number) => 440 * Math.pow(2, (note - 69) / 12);
const sq = (x: number) => x * x;
const band = (f: number, center: number, width: number) => Math.exp(-.5 * sq((f - center) / width));

// A tiny real-spectrum wavetable builder. Distributing each harmonic across
// adjacent frequencies models an ensemble of slightly independent players.
// Integer bins ensure the sample is continuous at a looping buffer boundary.
function synthesize(re: Float32Array, im: Float32Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j |= bit;
    if (i < j) {
      const r = re[i], v = im[i];
      re[i] = re[j]; im[i] = im[j]; re[j] = r; im[j] = v;
    }
  }
  for (let len = 2; len <= n; len *= 2) {
    const a = 2 * Math.PI / len, c = Math.cos(a), s = Math.sin(a);
    for (let start = 0; start < n; start += len) {
      let x = 1, y = 0;
      for (let j = start; j < start + len / 2; j++) {
        const k = j + len / 2, u = x * re[k] - y * im[k], v = x * im[k] + y * re[k];
        re[k] = re[j] - u; im[k] = im[j] - v;
        re[j] += u; im[j] += v;
        const x1 = x * c - y * s;
        y = y * c + x * s; x = x1;
      }
    }
  }
  let sum = 0;
  for (const sample of re) sum += sample * sample;
  const gain = .22 / Math.sqrt(sum / n || 1);
  for (let i = 0; i < n; i++) re[i] *= gain;
}

interface Instrument { buffer: AudioBuffer; fundamental: number; }
function pitched(ctx: BaseAudioContext, seat: Seat, center: number): Instrument {
  const n = 32768, rate = 16000;
  const f0 = Math.round(frequency(center) * n / rate), random = generator(center * 109 + seat.length * 127);
  const buffer = ctx.createBuffer(2, n, rate);
  const im = new Float32Array(n);
  const solo = seat === 'whistle' || seat === 'chime' || seat === 'harp';
  const width = seat === 'choir' ? .009 : seat === 'strings' ? .0068 :
    seat === 'cello' ? .0042 : seat === 'horn' ? .0034 : .00028;
  for (let channel = 0; channel < 2; channel++) {
    const re = buffer.getChannelData(channel);
    im.fill(0);
    for (let h = 1; h <= 48; h++) {
      const bin = f0 * h, hz = bin * rate / n;
      if (hz > 5500) break;
      let weight: number;
      switch (seat) {
        case 'whistle':
          weight = [0, 1, .265, .113, .051, .018, .012][h] || 0; break;
        case 'chime': weight = [0, 1, .22, .085, .02, .034][h] || 0; break;
        case 'harp': weight = Math.exp(-h * .28) / Math.pow(h, .36); break;
        case 'horn':
          weight = (.43 + 1.37 * band(hz, 410, 240) + .22 * band(hz, 1050, 280)) *
            Math.exp(-h * .223) / Math.pow(h, .28); break;
        case 'choir':
          weight = (.17 + 1.3 * band(hz, 590, 110) + .67 * band(hz, 1070, 180) +
            .2 * band(hz, 2550, 245)) / Math.pow(h, .91); break;
        default:
          weight = (.7 + 1.19 * band(hz, seat === 'cello' ? 256 : 460, 170) +
            .57 * band(hz, 1150, 280) + .47 * band(hz, 2350, 500)) *
            Math.exp(-hz / 4800) / Math.pow(h, .93);
      }
      if (weight < .001) continue;
      const sigma = Math.max(solo ? .27 : .8, bin * width);
      for (let k = Math.round(bin - 3 * sigma); k <= bin + 3 * sigma; k++) {
        const amplitude = weight * band(k, bin, sigma) / Math.sqrt(Math.max(1, sigma));
        // Shared phase in the lower registers keeps mobile mono playback full.
        const common = Math.sin(k * 7.147 + h * .54) * Math.PI;
        const phi = common + (random() - .5) * (solo ? .31 : hz < 180 ? .68 : 2.39);
        re[k] += Math.cos(phi) * amplitude;
        im[k] += Math.sin(phi) * amplitude;
      }
    }
    if (seat === 'whistle' || seat === 'strings') {
      for (let k = 850; k < 8500; k++) {
        const hz = k * rate / n;
        const hiss = band(hz, seat === 'whistle' ? 1780 : 2700, 710);
        re[k] += (random() - .5) * hiss * (seat === 'whistle' ? .0024 : .0014);
      }
    }
    synthesize(re, im);
  }
  return { buffer, fundamental: f0 * rate / n };
}

function percussion(ctx: BaseAudioContext, seat: Seat): Instrument {
  const rate = 22050, big = seat === 'drum', crest = seat === 'swell';
  const buffer = ctx.createBuffer(1, Math.floor(1.32 * rate), rate);
  const data = buffer.getChannelData(0), random = generator(223);
  let low = 0, body = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate, noise = random() * 2 - 1;
    low += .16 * (noise - low);
    body += .042 * (low - body);
    if (crest) {
      data[i] = (.32 * (low - body) + .035 * noise) * sq(Math.sin(Math.PI * t / 1.32));
      continue;
    }
    const p = 2 * Math.PI * ((big ? 63 : 117) * t + (big ? 1.42 : .86) * (1 - Math.exp(-t * 24)));
    data[i] = (.53 * Math.sin(p) * Math.exp(-t * (big ? 4.6 : 9.5)) +
      .26 * Math.sin(p * 1.54 + .5) * Math.exp(-t * 8) +
      .12 * Math.sin(p * 2.39) * Math.exp(-t * 11) +
      (body * 1.22 + (low - body) * (big ? .41 : .96)) * Math.exp(-t * 18)) * Math.min(t * 370, 1);
  }
  return { buffer, fundamental: 0 };
}

function hall(ctx: BaseAudioContext, destination: AudioNode) {
  if (typeof ctx.createConvolver !== 'function') return destination;
  try {
    const sum = ctx.createGain(), room = ctx.createConvolver(), level = ctx.createGain();
    const rate = ctx.sampleRate, length = Math.floor(rate * 2.32);
    const ir = ctx.createBuffer(2, length, rate), random = generator(2281);
    for (let channel = 0; channel < 2; channel++) {
      const data = ir.getChannelData(channel);
      let smooth = 0;
      for (let i = Math.floor(rate * .023); i < length; i++) {
        const t = i / rate;
        smooth += .35 * ((random() * 2 - 1) - smooth);
        data[i] = smooth * Math.exp(-t * 2.89) * Math.min(1, (t - .023) * 29);
      }
    }
    room.buffer = ir;
    level.gain.value = .32;
    sum.connect(destination); sum.connect(room); room.connect(level); level.connect(destination);
    return sum;
  } catch { return destination; }
}

export class Chamber {
  private readonly bank = new Map<string, Instrument>();
  readonly input: AudioNode;
  constructor(private readonly ctx: BaseAudioContext, destination: AudioNode) {
    this.input = hall(ctx, destination);
  }

  play(e: Entry, time: number, bus: AudioNode) {
    const { seat, length, amp } = e;
    const hit = seat === 'drum' || seat === 'rim' || seat === 'swell';
    const center = hit ? 0 : Math.round(e.note / 12) * 12;
    const key = seat + center;
    let instrument = this.bank.get(key);
    if (!instrument) {
      instrument = hit ? percussion(this.ctx, seat) : pitched(this.ctx, seat, center);
      this.bank.set(key, instrument);
    }
    const src = this.ctx.createBufferSource(), env = this.ctx.createGain();
    const g = env.gain;
    src.buffer = instrument.buffer;
    src.connect(env); env.connect(bus);
    const tremble = Math.sin(e.at * 130 + e.note * 9);
    const start = time;
    if (hit) {
      if (seat === 'swell') src.playbackRate.value = 1.32 / Math.max(.5, length);
      else src.playbackRate.value = 1 + tremble * .05;
      g.value = amp;
      src.start(start);
      return;
    }
    src.loop = true;
    const pitch = frequency(e.note) / instrument.fundamental;
    const pluck = seat === 'harp' || seat === 'chime', short = length < .31;
    const a = pluck ? .007 : short ? .028 : seat === 'whistle' ? .065 : seat === 'horn' ? .105 :
      seat === 'choir' ? .37 : .17;
    const attack = Math.min(a, length * .34);
    const tail = short ? .093 : pluck ? .19 : seat === 'whistle' ? .103 : seat === 'horn' ? .24 : .33;
    const rate = src.playbackRate;
    rate.setValueAtTime(pitch * (pluck ? 1 : seat === 'whistle' ? .987 : .996), start);
    rate.linearRampToValueAtTime(pitch, start + attack);
    if (seat === 'whistle' && length > .38) {
      const halfPeriod = .093 + tremble * .007;
      for (let i = 0; i * halfPeriod + .24 < length; i++) {
        rate.linearRampToValueAtTime(pitch * (1 + (i % 2 ? -.0043 : .0043)), start + .24 + i * halfPeriod);
      }
    }
    g.setValueAtTime(.00001, start);
    g.linearRampToValueAtTime(amp * (pluck ? 1.1 : .82), start + attack);
    if (pluck) {
      g.exponentialRampToValueAtTime(amp * .017, start + length);
    } else {
      g.linearRampToValueAtTime(amp, start + length * .59);
      g.linearRampToValueAtTime(amp * .76, start + length);
    }
    g.linearRampToValueAtTime(.00001, start + length + tail);
    src.start(start, (1 + tremble) * .82);
    src.stop(start + length + tail + .002);
  }
}
