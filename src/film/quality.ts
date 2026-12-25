/** Lowers the resolution of the film when the GPU is too slow for smooth motion. */

export enum Quality {
  FULL,
  MEDIUM,
  LOW,
}

export interface QualityLimit {
  /** Film px for one CSS px. The film is soft, so it needs fewer than the screen has. */
  readonly density: number;
  /** Time between two pictures of the film. It flows slowly, so it needs fewer than the glass. */
  readonly picture_ms: number;
}

export const QUALITY_LIMITS: Readonly<Record<Quality, QualityLimit>> = {
  [Quality.FULL]: { density: 1, picture_ms: 33 },
  [Quality.MEDIUM]: { density: 0.7, picture_ms: 50 },
  [Quality.LOW]: { density: 0.5, picture_ms: 66 },
};

const _SLOW_FRAME_MS = 26;
const _SLOW_FRAME_LIMIT = 45;
/** A longer gap is a hidden tab or a load, not a slow GPU. */
const _GAP_MS = 400;

/** Counts slow frames. It never goes back up, so the picture does not change again and again. */
export class QualityGuard {
  quality = Quality.FULL;
  frame_ms = 0;
  private _slow_count = 0;

  /** Add the time of one frame. The answer is true when the quality goes down. */
  add_frame(frame_ms: number): boolean {
    if (frame_ms > _GAP_MS) return false;
    this.frame_ms += (frame_ms - this.frame_ms) * 0.08;
    const change = frame_ms > _SLOW_FRAME_MS ? 1 : -1;
    this._slow_count = Math.max(0, this._slow_count + change);
    const is_slow = this._slow_count > _SLOW_FRAME_LIMIT;
    if (!is_slow || this.quality === Quality.LOW) return false;
    this._slow_count = 0;
    this.quality += 1;
    return true;
  }
}
