import { crewWalk, radioCheckIn } from './crew-banter';
import type { RaidMapId } from './map';
import type { CharacterId, EnemyType } from './data';
import type { RescueId } from './rescue';
import { CAPTORS } from './captor-reunion';

export const OPERATOR_SCENES = ["deploy","zone","loot","lowHealth","rescue","extract","failed","idle","travel","exit","boss"] as const;
export type DialogueScene = typeof OPERATOR_SCENES[number];
export type BuddyScene = Extract<DialogueScene, 'travel' | 'zone' | 'loot' | 'lowHealth' | 'exit' | 'idle'>;
export const DIALOGUE_BOSSES = ["blackSail","harvest","goose","harborBoss","foundryBoss","broodQueen","frostMarshal","ironGuard","flameAce","radarWarden","pharaohFalcon","teddyBear","duckKing","cookieCat"] as const satisfies readonly EnemyType[];
export type DialogueBoss = typeof DIALOGUE_BOSSES[number];
export type DialogueSpeaker = CharacterId | DialogueBoss;

export const BUDDY_PAIRS = [
  ['duck', 'pilot', 'travel'],
  ['tank', 'pilot', 'travel'],
  ['scout', 'pilot', 'zone'],
  ['hamster', 'pilot', 'loot'],
  ['rabbit', 'pilot', 'travel'],
  ['gull', 'pilot', 'idle'],
  ['chick', 'pilot', 'exit'],
  ['duck', 'tank', 'travel'],
  ['duck', 'scout', 'zone'],
  ['duck', 'hamster', 'loot'],
  ['duck', 'rabbit', 'travel'],
  ['duck', 'gull', 'idle'],
  ['duck', 'chick', 'idle'],
  ['tank', 'scout', 'travel'],
  ['tank', 'hamster', 'loot'],
  ['tank', 'rabbit', 'exit'],
  ['tank', 'gull', 'idle'],
  ['tank', 'chick', 'lowHealth'],
  ['scout', 'hamster', 'zone'],
  ['scout', 'rabbit', 'travel'],
  ['scout', 'gull', 'zone'],
  ['scout', 'chick', 'idle'],
  ['hamster', 'rabbit', 'loot'],
  ['hamster', 'gull', 'loot'],
  ['hamster', 'chick', 'exit'],
  ['rabbit', 'gull', 'travel'],
  ['rabbit', 'chick', 'travel'],
  ['gull', 'chick', 'idle'],
] as const satisfies readonly (readonly [CharacterId, CharacterId, BuddyScene])[];

const BUDDY_COOLDOWN = 32;
const PRIORITY = { ambient: 0, deploy: 1, keepsake: 1.5, combat: 2, rescue: 3, intro: 4, result: 5 } as const;
type DialogueKind = keyof typeof PRIORITY;
export interface DialogueBeat {
  speaker: DialogueSpeaker;
  key: string;
  chat?: { zh: string; en: string; compactEN?: string; compactZH?: string; radio: boolean; toy: boolean };
}
export interface DialogueLine extends DialogueBeat { alpha: number }
interface Sequence {
  id: string;
  kind: DialogueKind;
  beats: readonly DialogueBeat[];
  index: number;
  age: number;
  expires: number;
  heard?: () => void;
}

export function operatorBeats(speaker: CharacterId, scene: DialogueScene): [DialogueBeat, DialogueBeat] {
  return [0, 1].map(variant => ({ speaker, key: `op.${speaker}.${scene}.${variant}` })) as [DialogueBeat, DialogueBeat];
}

export function bossBeat(speaker: DialogueBoss, scene: 'intro' | 'phase' | 'death'): DialogueBeat {
  return { speaker, key: `boss.${speaker}.${scene}` };
}

export function isDialogueBoss(speaker: string): speaker is DialogueBoss {
  return (DIALOGUE_BOSSES as readonly string[]).includes(speaker);
}

const pairByOperators = new Map<string, typeof BUDDY_PAIRS[number]>(
  BUDDY_PAIRS.flatMap(pair => [[`${pair[0]}:${pair[1]}`, pair], [`${pair[1]}:${pair[0]}`, pair]] as const),
);

export function buddyBeats(player: CharacterId, buddy: CharacterId, scene: BuddyScene): [DialogueBeat, DialogueBeat] {
  const pair = pairByOperators.get(`${player}:${buddy}`);
  if (pair?.[2] === scene) {
    const [a, b] = pair;
    return [
      { speaker: a, key: `pair.${a}.${b}.0` },
      { speaker: b, key: `pair.${a}.${b}.1` },
    ];
  }
  return [operatorBeats(player, scene)[0], { speaker: buddy, key: `reply.${scene}` }];
}

export function rescueBeats(player: CharacterId, buddy: CharacterId): DialogueBeat[] {
  return [
    operatorBeats(buddy, 'rescue')[0],
    operatorBeats(player, 'rescue')[1],
    { speaker: buddy, key: 'reply.rescueBuddy' },
    { speaker: player, key: 'reply.rescuePlayer' },
  ];
}

const lineDuration = (kind: DialogueKind) => kind === 'intro' || kind === 'result' ? 2.2 : 2.65;
const entranceId = (enemy: number) => `intro:${enemy}`;

export class RaidDialogue {
  private time = 0;
  private nextBuddyAt = 25;
  private nextSoloAt = 7;
  private nextCombatAt = 0;
  private warning = false;
  private current?: Sequence;
  private waiting: Sequence[] = [];
  private readonly played = new Set<string>();
  private readonly variants = new Map<DialogueScene, number>();
  private reunion?: { operator: RescueId; boss: DialogueBoss; enemy?: number };

  // Snapshot the extracted roster before this raid. Cutting the rope alone never counts.
  rememberRescue(operator: CharacterId, unlocked: readonly CharacterId[]) {
    this.reunion = operator !== 'duck' && unlocked.includes(operator)
      ? { operator, boss: CAPTORS[operator] } : undefined;
  }

  get line(): DialogueLine | undefined {
    const current = this.current;
    if (!current || (this.warning && current.kind === 'combat')) return;
    const alpha = Math.max(0, Math.min(1, current.age / .2, (lineDuration(current.kind) - current.age) / .3));
    return { ...current.beats[current.index], alpha };
  }

  // Queue behind scripted rescues and boss warnings. Duplicates in one
  // raid (including the companion's free pattern) never repeat the line.
  keepsake(item: import('./home-keepsakes').HomeKeepsake | undefined, operator: CharacterId, pattern = false) {
    if (!item) return;
    const id = 'keepsake.' + item.id;
    if (this.played.has(id)) return;
    this.played.add(id);
    const zh = pattern ? item.name.zh + '绣样！' + item.zh : item.zh;
    const en = pattern ? item.name.en + ' pattern! ' + item.en : item.en;
    this.enqueue(id, 'keepsake', [{
      speaker: 'duck', key: id, chat: { zh, en, radio: operator !== 'duck', toy: false },
    }]);
  }

  get resultPending() {
    return this.pending('result');
  }

  introPending(enemy: number) {
    return this.pending(entranceId(enemy));
  }

  private pending(id: string) {
    return this.current?.id === id || this.waiting.some(sequence => sequence.id === id);
  }

  private enqueue(id: string, kind: DialogueKind, beats: readonly DialogueBeat[], lifetime = Infinity) {
    if (this.pending(id)) return false;
    this.waiting.push({ id, kind, beats, index: 0, age: 0, expires: this.time + lifetime });
    return true;
  }

  private variant(operator: CharacterId, scene: DialogueScene) {
    const index = this.variants.get(scene) ?? 0;
    this.variants.set(scene, (index + 1) % 2);
    return operatorBeats(operator, scene)[index];
  }

  speak(operator: CharacterId, scene: 'deploy' | 'zone' | 'loot' | 'idle' | 'lowHealth') {
    if (this.pending(scene)) return;
    if (scene === 'lowHealth') {
      if (this.time < this.nextCombatAt) return;
      this.nextCombatAt = this.time + 14;
    } else if (scene !== 'deploy') {
      if (this.time < this.nextSoloAt) return;
      this.nextSoloAt = this.time + (scene === 'idle' ? 24 : 12);
    }
    const kind = scene === 'deploy' ? 'deploy' : scene === 'lowHealth' ? 'combat' : 'ambient';
    this.enqueue(scene, kind, [this.variant(operator, scene)], kind === 'deploy' ? Infinity : 8);
  }

  hasChat(id: string) {
    return this.current?.id === 'bedroom.' + id && !!this.current.heard;
  }

  cancelChat(id?: string) {
    if (this.current?.heard && (id === undefined || this.hasChat(id))) this.current = undefined;
  }

  get canChat() {
    return (!this.current || (this.current.kind === 'ambient' && !this.current.heard))
      && this.waiting.every(s => s.kind === 'ambient' && !s.heard);
  }

  /** An explicit interaction can take over generic idle chatter, never an intro,
   *  an active exchange, a combat warning, a rescue, or a raid result. */
  chat(id: string, beats: readonly DialogueBeat[], heard: () => void) {
    if (!this.canChat || !beats.length) return false;
    this.waiting.length = 0;
    this.current = {id:'bedroom.' + id, kind:'ambient', beats, index:0, age:0, expires:Infinity, heard};
    this.nextSoloAt = this.time + lineDuration('ambient') * beats.length + 4;
    return true;
  }

  private crewRadio?: readonly DialogueBeat[];

  setCrewRadio(map: RaidMapId, operator: CharacterId, unlocked: readonly CharacterId[], visit: number) {
    this.crewRadio = radioCheckIn(map, operator, unlocked, visit);
  }

  // One short call, never part of the rescue script or an extra combat queue.
  checkRadio() {
    if (!this.crewRadio || this.time < 18 || this.time > 90 || this.time < this.nextSoloAt ||
        this.current || this.waiting.length || this.played.has('rescue')) return;
    this.enqueue('crew-radio', 'ambient', this.crewRadio, 8);
    this.crewRadio = undefined;
    this.nextSoloAt = this.time + 24;
    this.nextBuddyAt = this.time + BUDDY_COOLDOWN;
  }

  buddy(player: CharacterId, partner: CharacterId, scene: BuddyScene) {
    const id = `buddy:${player}:${partner}:${scene}`;
    if (this.time < this.nextBuddyAt || this.current || this.waiting.length || this.played.has(id)) return;
    this.played.add(id);
    this.nextBuddyAt = this.time + BUDDY_COOLDOWN;
    this.enqueue(id, 'ambient', crewWalk(player, partner, scene) ?? buddyBeats(player, partner, scene), 12);
  }

  postScene(operator: CharacterId, scene: 'deploy' | 'again' | 'mail' | 'late' | 'key' | 'pearl') {
    const id = 'story.post.' + scene;
    if (this.played.has(id)) return;
    this.played.add(id);
    const opening = scene === 'deploy' || scene === 'again';
    this.enqueue(id, opening ? 'deploy' : 'ambient', [{speaker: operator, key: id}], opening ? Infinity : 8);
  }

  rescued(player: CharacterId, partner: CharacterId, postRead?: boolean) {
    if (this.played.has('rescue')) return;
    this.played.add('rescue');
    this.nextBuddyAt = this.time + BUDDY_COOLDOWN;
    const scripted = partner === 'pilot' && postRead !== undefined;
    this.enqueue('rescue', 'rescue', scripted ? [
      {speaker: partner, key: postRead ? 'story.post.rescue.letter' : 'story.post.rescue.direct'},
      {speaker: player, key: 'story.post.rescue.answer'},
      {speaker: partner, key: 'story.post.rescue.reply'},
      {speaker: player, key: 'story.post.rescue.home'},
    ] : rescueBeats(player, partner));
  }

  parkTicket(operator: CharacterId, step:'locked'|'found'|'claimed') {
    const id='story.park.ticket.'+step;
    if (this.played.has(id)) return;
    this.played.add(id);
    this.enqueue(id,'ambient',[{speaker:operator,key:id}],7);
  }

  hauntDoor(outside: boolean): boolean {
    const id = 'story.haunt.exit';
    if (!outside) {
      // Even a delayed line behind a boss intro must not play back inside.
      if (this.current?.id === id) this.current = undefined;
      this.waiting = this.waiting.filter(s => s.id !== id);
      return false;
    }
    if (!this.played.has('rescue') || this.played.has(id)) return false;
    this.played.add(id);
    // A fast exit replaces the rest of the generic rope exchange, not a boss
    // introduction or a result. Don't wait ten seconds to react to the door.
    if (this.current?.id === 'rescue') this.current = undefined;
    this.waiting = this.waiting.filter(s => s.id !== 'rescue');
    this.enqueue(id, 'rescue', [{ speaker: 'hamster', key: id }, {speaker:'hamster',key:'story.haunt.ticketJoke'}]);
    return true;
  }

  bossIntro(operator: CharacterId, boss: DialogueBoss, enemy: number) {
    const id = entranceId(enemy);
    if (this.played.has(id)) return;
    this.played.add(id);
    if (this.reunion?.operator === operator && this.reunion.boss === boss) {
      this.reunion.enemy = enemy;
      this.enqueue(id, 'intro', [
        { speaker: boss, key: `reunion.${boss}.intro` },
        { speaker: operator, key: `reunion.${boss}.reply` },
      ]);
      return;
    }
    this.enqueue(id, 'intro', [this.variant(operator, 'boss'), bossBeat(boss, 'intro')]);
  }

  bossEvent(boss: DialogueBoss, enemy: number, scene: 'phase' | 'death') {
    const id = `${scene}:${enemy}`;
    if (this.played.has(id)) return;
    this.played.add(id);
    const reunion = this.reunion?.enemy === enemy && this.reunion.boss === boss;
    this.enqueue(id, 'combat', [reunion ? { speaker: boss, key: `reunion.${boss}.${scene}` } : bossBeat(boss, scene)]);
  }

  result(operator: CharacterId, won: boolean, ending?: DialogueBeat) {
    this.current = undefined;
    this.waiting = [];
    this.enqueue('result', 'result', [ending ?? this.variant(operator, won ? 'extract' : 'failed')]);
  }

  clearResult() {
    if (this.current?.id === 'result') this.current = undefined;
    this.waiting = this.waiting.filter(sequence => sequence.id !== 'result');
  }

  update(dt: number, combat: boolean, warning: boolean) {
    this.time += dt;
    this.warning = warning;
    const valid = (sequence: Sequence) => this.time < sequence.expires && (!combat || sequence.kind !== 'ambient');
    if (this.current && !valid(this.current)) this.current = undefined;
    if (this.waiting.length) this.waiting = this.waiting.filter(valid);

    while (true) {
      let best = -1;
      for (const [index, sequence] of this.waiting.entries()) {
        if (warning && (sequence.kind === 'combat' || sequence.kind === 'keepsake')) continue;
        if (best < 0 || PRIORITY[sequence.kind] > PRIORITY[this.waiting[best].kind]) best = index;
      }
      const next = best >= 0 ? this.waiting[best] : undefined;
      if (next && (!this.current || PRIORITY[next.kind] > PRIORITY[this.current.kind])) {
        if (this.current && this.current.kind !== 'ambient' && this.current.kind !== 'deploy') this.waiting.push(this.current);
        this.current = next;
        this.waiting.splice(best, 1);
      }

      const current = this.current;
      if (!current || (warning && current.kind === 'combat')) return;
      const remaining = lineDuration(current.kind) - current.age;
      if (dt < remaining) {
        current.age += dt;
        return;
      }
      dt -= remaining;
      current.age = 0;
      if (++current.index >= current.beats.length) {
        this.current = undefined;
        current.heard?.();
      }
    }
  }
}

export interface DialogueHudBounds { x: number; y: number; width: number; height: number }

export function dialogueHudBounds(viewWidth: number, scale: number, safeTop: number, narrow: boolean): DialogueHudBounds {
  return {
    x: 12,
    y: safeTop,
    width: Math.min(viewWidth - 24, narrow ? 304 : 248, narrow ? viewWidth - 24 : viewWidth * .27 - 12),
    height: Math.max(59, 64 * scale),
  };
}
