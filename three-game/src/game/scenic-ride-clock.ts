/** Phase of decorative Playland rigs only. Never changes raid or input time. */
export class ScenicRideClock {
  private map?: object;
  private phase = 0;
  private lastTime = 0;
  private offset = 0;
  private quiet = false;

  sample(map: object, absolute: number, quiet: boolean): number {
    if (this.map !== map || absolute < this.lastTime) {
      this.map = map;
      this.phase = quiet ? 0 : absolute;
      this.offset = 0;
    } else if (!quiet) {
      if (this.quiet) this.offset = absolute - this.phase;
      this.phase = absolute - this.offset;
    }
    this.lastTime = absolute;
    this.quiet = quiet;
    return this.phase;
  }
}
