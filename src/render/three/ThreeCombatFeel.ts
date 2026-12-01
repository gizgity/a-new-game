/** Cosmetic combat feel (screen shake + animation hitstop). Never touches simulation ticks. */
export class ThreeCombatFeel {
  shakeEnabled = true;
  private trauma = 0;
  private freeze = 0;
  private clock = 0;
  private readonly reduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** power: 0.15 light hit .. 1 heavy (player hurt / boss). */
  hit(power: number): void {
    this.trauma = Math.min(1, this.trauma + power);
    this.freeze = Math.max(this.freeze, Math.min(0.06, power * 0.06));
  }

  update(dtSec: number): void {
    this.clock += dtSec;
    this.trauma = Math.max(0, this.trauma - dtSec * 2.8);
    this.freeze = Math.max(0, this.freeze - dtSec);
  }

  /** True while the cosmetic hitstop freezes character animation clocks. */
  get frozen(): boolean {
    return this.shakeEnabled && this.freeze > 0;
  }

  /** Camera offset in world units (1 unit = 1 cell). */
  offset(out: { x: number; z: number }): boolean {
    if (!this.shakeEnabled || this.trauma <= 0.001) return false;
    const amp = this.trauma * this.trauma * (this.reduced ? 0.06 : 0.2);
    out.x = amp * Math.sin(this.clock * 83.1);
    out.z = amp * Math.sin(this.clock * 71.7 + 1.9);
    return true;
  }
}
