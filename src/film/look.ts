/** State of the film: how it looks, and where its light is. */

import { DRIFT, Spring, TIDE } from "./spring";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Settings that a page can change at any time. Each value is 0 to 1. */
export interface FilmTune {
  /** Size and strength of the warm light. */
  readonly warmth: number;
  /** Quantity of gold bubbles. */
  readonly bubbles: number;
  /** 0 is the full picture. 1 is quiet, for screens with much work. */
  readonly calm: number;
  /** Speed of the flow. 0 stops the film. */
  readonly flow: number;
}

/** What the painter needs for one picture. The light is in CSS px of the picture. */
export interface FilmLook {
  readonly light: Point;
  readonly warmth: number;
  readonly bubbles: number;
  readonly calm: number;
  readonly time_s: number;
}

const _FIRST_TIME_S = 12;

export class FilmState {
  private readonly _warmth: Spring;
  private readonly _bubbles: Spring;
  private readonly _calm: Spring;
  private readonly _flow: Spring;
  private readonly _light_x = new Spring(0, TIDE);
  private readonly _light_y = new Spring(0, TIDE);
  private _time_s = _FIRST_TIME_S;
  private _has_light = false;

  constructor(tune: FilmTune) {
    this._warmth = new Spring(tune.warmth, DRIFT);
    this._bubbles = new Spring(tune.bubbles, DRIFT);
    this._calm = new Spring(tune.calm, DRIFT);
    this._flow = new Spring(tune.flow, DRIFT);
  }

  tune(change: Partial<FilmTune>): void {
    this._warmth.target = change.warmth ?? this._warmth.target;
    this._bubbles.target = change.bubbles ?? this._bubbles.target;
    this._calm.target = change.calm ?? this._calm.target;
    this._flow.target = change.flow ?? this._flow.target;
  }

  /** Send the light to a point of the stage. The first point has no travel. */
  aim_light(spot: Point): void {
    this._light_x.target = spot.x;
    this._light_y.target = spot.y;
    if (this._has_light) return;
    this._has_light = true;
    this._light_x.jump(spot.x);
    this._light_y.jump(spot.y);
  }

  /** Move forward in time. The answer is true when a setting or the light moves. */
  step(step_s: number, is_still: boolean): boolean {
    const springs = [this._warmth, this._bubbles, this._calm, this._flow, this._light_x, this._light_y];
    const is_moving = springs.some((spring) => !spring.is_still());
    springs.forEach((spring) => (is_still ? spring.jump(spring.target) : spring.step(step_s)));
    this._time_s += is_still ? 0 : step_s * this._flow.value * 2;
    return is_moving;
  }

  is_flowing(): boolean {
    return this._flow.value > 0.01;
  }

  /** The look for a picture that starts at offset_y of the stage. */
  read_look(offset_y: number): FilmLook {
    return {
      light: { x: this._light_x.value, y: this._light_y.value - offset_y },
      warmth: this._warmth.value,
      bubbles: this._bubbles.value,
      calm: this._calm.value,
      time_s: this._time_s,
    };
  }
}
