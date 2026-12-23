import { bedroomBanter, type BedroomStop } from './bedroom-banter';
import type { Game } from './game';
import type { CharacterId } from './data';
import { F_MOVE, type GameMap, type SceneryProp } from './map';
import { squadRoster } from './squad';

interface Stop {
  id: BedroomStop; x: number; y: number; z: number; radius: number; chime: number;
}

// Use the actual prop positions; the tea and castle anchors are in front of the
// collision hull, not inside the table or on top of the searchable castle chest.
function stops(map: GameMap) {
  const points: Stop[] = [];
  const add = (id: BedroomStop, kind: SceneryProp['kind'], dy: number, z: number, radius: number, chime: number) => {
    for (const prop of map.props ?? []) {
      if (prop.kind === kind) points.push({id, x: prop.x, y: prop.y + dy, z, radius, chime});
    }
  };
  add('tree', 'bedroom_xmas_tree', 28, 105, 120, 1047);
  add('stocking', 'bedroom_stocking', 0, 45, 84, 784);
  add('train', 'bedroom_toy_train', -10, 66, 106, 523);
  add('castle', 'bedroom_castle', 102, 85, 84, 659);
  add('mug', 'bedroom_cup', 58, 80, 86, 880);
  return points;
}

/** Disposable, raid-local radio. No world geometry, reward or save changes. */
export class BedroomInteractions {
  readonly points: Stop[];
  private readonly pal?: CharacterId;
  private readonly seen: BedroomStop[] = [];
  private mutedSpot?: Stop;
  private readyAt = 0;
  private readonly prompts = new Map<BedroomStop, readonly [string,string]>();
  requested = false;
  nearby?: Stop;
  hint?: Stop;
  reaction?: { at: number; point: Stop };

  constructor(map: GameMap, lead: CharacterId, unlocked: readonly CharacterId[], selected?: readonly CharacterId[]) {
    this.points = stops(map);
    for (const {id} of this.points) {
      if (!this.prompts.has(id)) this.prompts.set(id, [
        bedroomBanter(id, false, []).prompt, bedroomBanter(id, true, []).prompt,
      ]);
    }
    // This is a solo zone: the selected crew member stays at camp and calls in.
    this.pal = squadRoster(selected, lead, unlocked)[0] ?? squadRoster(unlocked, lead, unlocked)[0];
  }

  prompt(en: boolean): string {
    return this.nearby ? this.prompts.get(this.nearby.id)![en ? 1 : 0] : '';
  }

  tick(g: Game, combat: boolean) {
    const p = g.player, asked = this.requested;
    this.requested = false;
    this.nearby = this.hint = undefined;
    const interrupted = g.ended || p.dead || combat || g.activeVehicle || g.bagOpen || g.search || g.exZone;
    if (interrupted) g.dialogue.cancelChat();
    if (this.reaction && (interrupted || g.realT - this.reaction.at > 1.5)) this.reaction = undefined;
    const old = this.mutedSpot;
    if (old && Math.hypot(old.x-p.x,old.y-p.y) > old.radius + 54) this.mutedSpot = undefined;
    if (interrupted || g.nearC || g.nearVehicle || g.nearRescue ||
        g.realT < this.readyAt || !g.dialogue.canChat) return;
    let distance = 215;
    for (const point of this.points) {
      const d = Math.hypot(point.x-p.x,point.y-p.y);
      if (d >= distance || point === this.mutedSpot || !g.grid.los(p.x,p.y,point.x,point.y,F_MOVE)) continue;
      distance = d;
      this.hint = point;
    }
    const at = this.hint;
    if (!at || distance > at.radius) return;
    this.nearby = at;
    g.input.interactVisible = true;
    if (!asked) return;

    const zh = bedroomBanter(at.id, false, this.seen);
    const en = bedroomBanter(at.id, true, this.seen);
    const lead = p.character.id;
    const beats = zh.lines.map(({who,text},i) => ({
      speaker: who === 'me' ? lead : this.pal ?? lead,
      key: 'bedroom.' + at.id + '.' + i,
      chat: {
        zh: text, en: en.lines[i].text, radio: who === 'pal',
        toy: who === 'pal' && !this.pal,
      },
    }));
    const ok = g.dialogue.chat(at.id, beats, () => {
      // Interrupted exchanges are retryable; callbacks only follow a heard punchline.
      this.seen.push(at.id);
      this.mutedSpot = at;
      this.readyAt = g.realT + 1.5;
    });
    if (!ok) return;
    this.hint = this.nearby = undefined;
    g.input.interactVisible = false;
    this.reaction = { at: g.realT, point: at };
    this.readyAt = g.realT + 2;
    g.sfx.beep(at.chime,.12);
  }
}
