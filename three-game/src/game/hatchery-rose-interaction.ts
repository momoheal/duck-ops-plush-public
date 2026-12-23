import type { Game } from './game';
import { F_MOVE } from './map';

// The center aisle, not the flowerbeds. Coordinates are post-hatchery map padding.
const point = { x: 2300, y: 900, z: 41, id: 'rose-garden' as const };
const lines = [
  { zh: '嗯……有点像小朋友睡前盖的那床被子。', en: 'Mmm... smells a little like the quilt back home.' },
  { zh: '花就留在这里吧。下一只鸭子路过，也能闻见。', en: 'I’ll leave them here. The next duck can smell them too.' },
] as const;
export class RoseGardenInteraction {
  requested = false;
  hint?: typeof point;
  nearby?: typeof point;
  reaction?: { at: number; point: typeof point };
  private speaking = false;
  private readyAt = 0;
  private visits = 0;

  get completed(): boolean { return this.visits > 0; }

  prompt(en: boolean) {
    return en ? 'Smell the roses' : '闻闻玫瑰';
  }

  tick(g: Game, combat: boolean) {
    const p = g.player, asked = this.requested;
    this.requested = false;
    this.hint = this.nearby = undefined;
    const distance = Math.hypot(p.x-point.x, p.y-point.y);
    const interrupted = g.ended || p.dead || combat || g.activeVehicle || g.bagOpen ||
      g.search || g.exZone || g.nearRescue || g.nearC || g.nearVehicle || distance > 134;
    if (interrupted) {
      if (this.speaking) g.dialogue.cancelChat();
      this.speaking = false;
      this.reaction = undefined;
      return;
    }
    if (this.reaction && g.realT - this.reaction.at > 1.5) this.reaction = undefined;
    if (g.realT < this.readyAt || !g.dialogue.canChat ||
        !g.grid.los(p.x,p.y,point.x,point.y,F_MOVE)) return;
    this.hint = point;
    if (distance > 77) return;
    this.nearby = point;
    g.input.interactVisible = true;
    if (!asked) return;

    const line = lines[Math.min(this.visits, lines.length - 1)];
    const accepted = g.dialogue.chat('hatchery.roses', [{
      speaker: 'duck', key: 'hatchery.roses.' + Math.min(this.visits, lines.length - 1),
      chat: { ...line, radio: false, toy: false },
    }], () => {
      this.speaking = false;
      this.visits++;
      this.readyAt = g.realT + 1.25;
    });
    if (!accepted) return;
    this.speaking = true;
    this.hint = this.nearby = undefined;
    g.input.interactVisible = false;
    this.reaction = { at: g.realT, point };
    this.readyAt = g.realT + 1.5;
    g.sfx.beep(784,.08);
  }
}
