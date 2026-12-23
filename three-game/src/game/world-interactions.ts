import { millPointAvailable, activateMillPoint } from './mill-branch';
import type { CharacterId } from './data';
import type { DialogueBeat } from './dialogue';
import type { Game } from './game';
import { F_MOVE, F_SIGHT } from './map';
import type { WorldInteractionPoint } from './world-interaction-points';

export const WORLD_INTERACTION_REACH = 72;
const NOTICE = 166;
const HAZARD = 148;
const STAY = 156;
export const WORLD_REACTION_DURATION = 1.25;
type Kind = WorldInteractionPoint['kind'];

export const WORLD_ACTION = {
  crank:   { short: ['摇动','Crank'], color: '#ffd597', ink: '#65452f', reply: ['轻点儿，它还没醒透。','Easy. It only just woke up.'] },
  rustle:  { short: ['轻碰','Touch'], color: '#bde2a2', ink: '#395137', reply: ['你看，动了一下。','There, it moved a little.'] },
  ring:    { short: ['敲钟','Ring'], color: '#ffe3a9', ink: '#5e4838', reply: ['我听见了，别敲第二下。','I heard it. One ring is plenty.'] },
  radio:   { short: ['调台','Tune'], color: '#c9d4f5', ink: '#4b4968', reply: ['听清了，先把音量放小。','Got it. Keep the volume down.'] },
  listen:  { short: ['聆听','Listen'], color: '#b8e3eb', ink: '#385666', reply: ['嘘，再听一下。','Shh. Listen a little longer.'] },
  inspect: { short: ['查看','Look'], color: '#f0d3a0', ink: '#655244', reply: ['原来细看是这样的。','It looks different up close.'] },
  stamp:   { short: ['盖章','Stamp'], color: '#f0a398', ink: '#693f47', reply: ['这个印盖得挺正。','That’s a nice clean stamp.'] },
  signal:  { short: ['打信号','Signal'], color: '#ffd597', ink: '#544539', reply: ['亮了，我看得清。','It lit up. I can see it.'] },
  warm:    { short: ['取暖','Warm'], color: '#ffd9ba', ink: '#67473e', reply: ['暖一小会儿就走。','Let’s warm up for a moment.'] },
  play:    { short: ['试玩','Play'], color: '#f2b9cc', ink: '#634154', reply: ['我也想试一次。','Let me have a turn too.'] },
  water:   { short: ['拨水','Water'], color: '#b7e5ed', ink: '#2f5562', reply: ['水纹已经跑到那头啦。','The ripple’s already across.'] },
} as const satisfies Record<Kind, { short: readonly [string,string];color: string;ink: string;reply: readonly [string,string] }>;

const dist2 = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  (a.x-b.x)**2 + (a.y-b.y)**2;
const idOf = (point: WorldInteractionPoint) => 'world.' + point.id;

/** One nearby visual & explicit chat at a time. No persistence, loot, gameplay buffs or collision. */
export class WorldInteractions {
  requested = false;
  hint?: WorldInteractionPoint;
  nearby?: WorldInteractionPoint;
  reaction?: { at: number; point: WorldInteractionPoint };
  private speaking?: WorldInteractionPoint;
  private readyAt = 0;
  private readonly visits = new Map<string, number>();

  constructor(readonly points: readonly WorldInteractionPoint[]) {}

  hasVisited(id: string) { return this.visits.has(id); }

  completedVisits(): readonly string[] {
    return [...this.visits.keys()].filter(id => !this.points.some(point => point.id === id && point.flavorOnly));
  }

  prompt(en: boolean) { return this.nearby ? en ? this.nearby.labelEN : this.nearby.labelZH : ''; }
  touchLabel(en: boolean) { return this.nearby ? WORLD_ACTION[this.nearby.kind].short[en ? 1 : 0] : ''; }

  private cancel(g: Game) {
    if (this.speaking) g.dialogue.cancelChat(idOf(this.speaking));
    this.speaking = undefined;
    this.reaction = undefined;
  }

  private partner(g: Game): CharacterId | undefined {
    const p = g.player, buddy = g.rescueBuddy;
    const close = (x: { x: number; y: number; hp: number }) =>
      x.hp > 0 && dist2(x,p) <= 142**2 && g.grid.los(x.x,x.y,p.x,p.y,F_MOVE);
    if (buddy?.rescued && buddy.characterId !== p.character.id && close(buddy)) return buddy.characterId;
    return g.squad?.members.find(m => m.id !== p.character.id && close(m))?.id;
  }

  tick(g: Game, combat: boolean) {
    const p = g.player, asked = this.requested;
    this.requested = false;
    this.hint = this.nearby = undefined;
    if (this.speaking && !g.dialogue.hasChat(idOf(this.speaking))) this.cancel(g);
    const starter = g.raidStarter;
    const blocked = g.ended || p.dead || p.rollT > 0 || p.hurtT > 0 || p.hp <= p.maxHp*.28 ||
      combat || g.activeVehicle || g.bagOpen || g.search || g.exZone || g.nearRescue || g.nearC || g.nearVehicle ||
      (starter && starter.phase !== 'done') || g.roseGarden?.hint || g.roseGarden?.nearby || g.roseGarden?.reaction;
    if (blocked || this.speaking && dist2(p,this.speaking) > STAY**2) {
      this.cancel(g);
      return;
    }
    if (this.reaction && g.realT - this.reaction.at > WORLD_REACTION_DURATION) this.reaction = undefined;
    // No threat or LOS scan unless the player is near a point or already listening.
    let closest = NOTICE**2;
    let point: WorldInteractionPoint | undefined;
    for (const next of this.points) {
      if (!millPointAvailable(g,next.id)) continue;
      const d = dist2(next,p);
      if (d < closest && g.grid.los(p.x,p.y,next.x,next.y,F_MOVE)) { closest = d; point = next; }
    }
    if (!point && !this.speaking) return;
    if (g.enemies.some(e => !e.dead && dist2(p,e) < HAZARD**2 && g.grid.los(p.x,p.y,e.x,e.y,F_SIGHT))) {
      this.cancel(g);
      return;
    }
    if (!point || g.realT < this.readyAt || !g.dialogue.canChat) return;
    this.hint = point;
    if (closest > WORLD_INTERACTION_REACH**2) return;
    this.nearby = point;
    g.input.interactVisible = true;
    if (!asked) return;

    const at = point, visits = this.visits.get(at.id) ?? 0;
    const locked = !!at.requiresVisit && !this.hasVisited(at.requiresVisit);
    const variant = Math.min(visits, at.linesZH.length-1, at.linesEN.length-1);
    if (variant < 0) return;
    const id = idOf(at), action = WORLD_ACTION[at.kind];
    const beats: DialogueBeat[] = [{ speaker: p.character.id, key: id+'.'+(locked ? 'locked' : variant),
      chat: { zh: locked ? at.lockedZH ?? '得先完成前一步。' : at.linesZH[variant],
        en: locked ? at.lockedEN ?? 'I need to finish the previous step.' : at.linesEN[variant],
        ...(!locked && at.compactEN ? { compactEN: at.compactEN } : {}),
        ...(!locked && at.compactZH ? { compactZH: at.compactZH } : {}), radio:false, toy:false } }];
    const partner = this.partner(g);
    if (partner && !locked) beats.push({ speaker: partner, key:id+'.echo.'+variant, chat: {
      zh: at.echoZH?.[variant] ?? at.echoZH?.[0] ?? action.reply[0],
      en: at.echoEN?.[variant] ?? at.echoEN?.[0] ?? action.reply[1], radio:false, toy:false,
    } });
    if (!g.dialogue.chat(id,beats,() => {
      if (!locked) this.visits.set(at.id, visits+1);
      this.speaking = undefined;
      this.readyAt = g.realT + .95;
    })) return;

    this.speaking = at;
    this.hint = this.nearby = undefined;
    g.input.interactVisible = false;
    if (!locked) {
      activateMillPoint(g,at.id);
      this.reaction = { at:g.realT, point:at };
      if(g.sfx.playWorldCue)g.sfx.playWorldCue(at.id,at.kind,at.x,at.y,.58);
      else g.sfx.play('world-'+at.kind,at.x,at.y,.58);
    }
    this.readyAt = g.realT + WORLD_REACTION_DURATION;
  }
}
