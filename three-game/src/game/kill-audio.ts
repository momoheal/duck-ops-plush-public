/** A unique object is created once per trigger or explosion; never infer one
 * attack from timestamps, weapon type, position, or an existing score chain. */
export interface KillAudioAttack { readonly kind: 'shot' | 'blast' }
export type KillAudioKind = 'single' | 'chain' | 'one-shot' | 'one-blast' | 'boss';
export type KillAudioCue = Readonly<{kind: KillAudioKind; stage: number; count: number}>;

interface Group {
  kind?: KillAudioAttack['kind'];
  count: number;
  stage: number;
  boss: boolean;
  announcedBoss: boolean;
  sent: number;
  since: number;
  ready: number;
  pending: boolean;
}
const CHAIN_WINDOW = 3;
const PENDING_LIMIT = 8;
const STALE = .9;

function tag(g: Group): KillAudioKind {
  if (g.boss && !g.announcedBoss) return 'boss';
  if (g.count > 1 && g.kind === 'blast') return 'one-blast';
  if (g.count > 1 && g.kind === 'shot') return 'one-shot';
  return g.stage > 1 ? 'chain' : 'single';
}

function priority(c: KillAudioKind) {
  return c === 'boss' ? 4 : c === 'one-blast' ? 3 : c === 'one-shot' ? 2 : c === 'chain' ? 1 : 0;
}

export class KillAudio {
  private byAttack = new WeakMap<KillAudioAttack, Group>();
  private readonly queue: Group[] = [];
  private lastAttackKill = -Infinity;
  private stage = 0;
  private nextAt = 0;

  clear() {
    this.byAttack = new WeakMap();
    this.queue.length = 0;
    this.lastAttackKill = -Infinity;
    this.stage = 0;
    this.nextAt = 0;
  }

  note(now: number, attack?: KillAudioAttack, boss = false) {
    let g = attack && this.byAttack.get(attack);
    if (!g) {
      this.stage = now-this.lastAttackKill < CHAIN_WINDOW ? Math.min(5,this.stage+1) : 1;
      this.lastAttackKill = now;
      g = { kind: attack?.kind, count: 0, stage: this.stage, boss: false,
        announcedBoss: false, sent: 0, since: now, ready: now, pending: false };
      if (attack) this.byAttack.set(attack,g);
    }
    g.count += 1;
    g.boss ||= boss;
    // A late piercing hit may upgrade a cue once. Already-announced
    // multikills do not keep restarting the chord for every additional victim.
    if (g.pending || (g.sent >= 2 || g.sent === 1 && g.count < 2) && !(boss && !g.announcedBoss)) return;
    g.since = now;
    g.ready = now+(g.boss ? .036 : g.kind==='blast' ? .109 : .072);
    if (this.queue.length >= PENDING_LIMIT) {
      // Discard an ordinary click before a distinct multikill or boss flourish.
      const min = this.queue.reduce((i,q,j)=>priority(tag(q))<priority(tag(this.queue[i]))?j:i,0);
      if (priority(tag(g)) < priority(tag(this.queue[min]))) return;
      this.queue[min].pending = false;
      this.queue.splice(min,1);
    }
    g.pending = true;
    this.queue.push(g);
  }

  take(now: number): KillAudioCue | undefined {
    if (!this.queue.length || now < this.nextAt) return;
    for (let i=0;i<this.queue.length;) {
      const g=this.queue[i];
      if (now-g.since <= STALE) { i++; continue; }
      g.pending=false;
      this.queue.splice(i,1);
    }
    if (!this.queue.length) return;
    const next = this.queue.findIndex(g=>now>=g.ready);
    if (next<0) return;
    // Pairwise ordering of distinct same-frame attacks stays chronological.
    // A boss can skip an older normal click, but never cancels a queued multi.
    const boss = this.queue.findIndex(g=>now>=g.ready && tag(g)==='boss');
    const idx = boss>=0 && priority(tag(this.queue[next]))<2 ? boss : next;
    const g=this.queue[idx];
    this.queue.splice(idx,1);
    g.pending=false;
    const kind=tag(g);
    g.sent=g.count;
    if (kind==='boss') g.announcedBoss = true;
    this.nextAt = now+(kind==='boss' ? .29 : kind==='one-blast' ? .25 : kind==='one-shot' ? .22 : .145);
    return { kind, stage:g.stage, count:g.count };
  }
}
