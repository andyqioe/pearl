/** A damped spring. The film moves with it. Glisse has its own springs for the controls. */

export interface SpringTune {
  readonly stiffness: number;
  readonly damping: number;
}

/** Slow change of the film. */
export const DRIFT: SpringTune = { stiffness: 22, damping: 9 };

/** Travel of the light from one action to the next. It moves the full picture, so it is very slow. */
export const TIDE: SpringTune = { stiffness: 7, damping: 5.3 };

const _SUBSTEP_S = 1 / 240;
const _STILL_LIMIT = 0.001;

export class Spring {
  value: number;
  target: number;
  speed = 0;
  private readonly _tune: SpringTune;

  constructor(start: number, tune: SpringTune) {
    this.value = start;
    this.target = start;
    this._tune = tune;
  }

  /** Move to the target now, without motion. */
  jump(target: number): void {
    this.value = target;
    this.target = target;
    this.speed = 0;
  }

  /** Move forward in time. The substeps keep the result stable at low frame rates. */
  step(step_s: number): void {
    if (this.is_still()) return this.jump(this.target);
    for (let left_s = step_s; left_s > 0; left_s -= _SUBSTEP_S) {
      const pull = (this.target - this.value) * this._tune.stiffness - this.speed * this._tune.damping;
      this.speed += pull * Math.min(left_s, _SUBSTEP_S);
      this.value += this.speed * Math.min(left_s, _SUBSTEP_S);
    }
  }

  is_still(): boolean {
    const gap = Math.abs(this.target - this.value);
    return gap < _STILL_LIMIT && Math.abs(this.speed) < _STILL_LIMIT * 10;
  }
}
