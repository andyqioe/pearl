/** Runs the film of one canvas. It follows the window, finds the light, and draws only when something changes. */

import { FilmState, type FilmLook, type FilmTune, type Point } from "./look";
import { FilmPainter, type View } from "./painter";
import { QUALITY_LIMITS, QualityGuard } from "./quality";
import { read_theme, type FilmTheme } from "./theme";

/** Extra picture above and below the window, as a share of the window height. */
const _SCROLL_ROOM = 0.25;
/** The picture stays where it is until a scroll has used this share of the room. */
const _ROOM_LIMIT = 0.5;
const _LONGEST_STEP_S = 0.05;
/** The GPU work starts a little before the window reaches the film. */
const _NEAR_MARGIN = "25% 0px";
/** Settings of the person that change tokens in CSS. */
const _TOKEN_QUERIES = ["(prefers-color-scheme: dark)", "(prefers-contrast: more)"];
/** The filled button of Glisse, when its color is the gold of the light. */
const _PRIMARY_ACTION = '[data-variant="filled"]:not([data-tint], [data-destructive])';

/** Each picture has its own look. Glisse draws the glass again when it finds a new one here (see scripts/bundle.ts). */
interface FilmCanvas extends HTMLCanvasElement {
  film_look?: FilmLook;
}

function _clamp(value: number, least: number, most: number): number {
  return Math.min(Math.max(value, least), most);
}

export class FilmEngine {
  private readonly _canvas: FilmCanvas;
  private readonly _stage: HTMLElement;
  private readonly _state: FilmState;
  private readonly _guard = new QualityGuard();
  private readonly _still_query = matchMedia("(prefers-reduced-motion: reduce)");
  private readonly _stop_events = new AbortController();
  private readonly _theme_watch = new MutationObserver(() => this._refresh_theme());
  private readonly _view_watch: IntersectionObserver;
  private _gl: WebGL2RenderingContext | null = null;
  private _context_switch: WEBGL_lose_context | null = null;
  private _painter: FilmPainter | null = null;
  private _theme: FilmTheme;
  private _view: View = { width: 0, height: 0, density: 1 };
  /** Distance from the top of the stage to the top of the picture, in CSS px. */
  private _offset_y = 0;
  private _tallest_window = 0;
  private _is_near = false;
  private _is_released = false;
  private _must_paint = true;
  private _frame_id = 0;
  private _last_ms = 0;
  private _last_picture_ms = 0;

  /** The canvas must fill its parent element. That element is the stage. */
  constructor(canvas: FilmCanvas, change: Partial<FilmTune>) {
    this._canvas = canvas;
    this._stage = canvas.parentElement!;
    this._theme = read_theme(canvas);
    this._state = new FilmState({ ...this._read_tune(), ...change });
    this._view_watch = new IntersectionObserver((entries) => this._change_view(entries.at(-1)!.isIntersecting), { rootMargin: _NEAR_MARGIN });
    this._listen();
  }

  /** Values move to the new settings with a spring. */
  tune(change: Partial<FilmTune>): void {
    this._state.tune(change);
  }

  /** The canvas keeps its context, so a new engine can start on the same canvas. */
  stop(): void {
    cancelAnimationFrame(this._frame_id);
    this._stop_events.abort();
    this._theme_watch.disconnect();
    this._view_watch.disconnect();
  }

  /* ---- setup ---- */

  private _listen(): void {
    const { signal } = this._stop_events;
    _TOKEN_QUERIES.forEach((query) => matchMedia(query).addEventListener("change", () => this._refresh_theme(), { signal }));
    this._canvas.addEventListener("webglcontextlost", (event) => this._stop_gpu(event), { signal });
    this._canvas.addEventListener("webglcontextrestored", () => this._start_gpu(), { signal });
    this._theme_watch.observe(document.documentElement, { subtree: true, attributeFilter: ["data-theme"] });
    this._view_watch.observe(this._stage);
  }

  private _read_tune(): FilmTune {
    const style = getComputedStyle(this._canvas);
    const read_number = (name: string) => Number.parseFloat(style.getPropertyValue(`--film_${name}`));
    return { warmth: read_number("warmth"), bubbles: read_number("bubbles"), calm: read_number("calm"), flow: read_number("flow") };
  }

  private _refresh_theme(): void {
    this._theme = read_theme(this._canvas);
    this._must_paint = true;
  }

  /* ---- GPU context ---- */

  /** The glass reads the canvas at any time in a frame, so the picture must stay in it. */
  private _start_gpu(): void {
    this._gl = this._canvas.getContext("webgl2", { antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    if (!this._gl) return;
    this._context_switch ??= this._gl.getExtension("WEBGL_lose_context");
    this._painter = new FilmPainter(this._gl);
    this._must_paint = true;
    this._run();
  }

  private _stop_gpu(event: Event): void {
    event.preventDefault(); // The browser restores the context only after this call.
    cancelAnimationFrame(this._frame_id);
    this._painter = null;
    setTimeout(() => this._match_context());
  }

  private _change_view(is_near: boolean): void {
    this._is_near = is_near;
    this._match_context();
  }

  /** Browsers allow only a few GPU contexts, so a film far from the window gives its context back. */
  private _match_context(): void {
    const has_gpu = this._painter !== null;
    if (this._is_near === has_gpu) return;
    if (this._is_near) return this._take_context();
    this._release_context();
  }

  private _take_context(): void {
    if (!this._gl) return this._start_gpu();
    if (this._is_released) this._context_switch?.restoreContext();
    this._is_released = false;
  }

  private _release_context(): void {
    this._is_released = true;
    this._context_switch?.loseContext();
  }

  /* ---- one frame ---- */

  private _run(): void {
    cancelAnimationFrame(this._frame_id);
    this._frame_id = requestAnimationFrame((now_ms) => this._tick(now_ms));
  }

  private _tick(now_ms: number): void {
    if (!this._painter) return;
    const is_ready = this._painter.prepare(); // A shader error stops the loop here, and the CSS ground stays.
    this._run();
    if (!is_ready) return;
    const frame_ms = now_ms - this._last_ms;
    this._last_ms = now_ms;
    const is_slower = this._guard.add_frame(frame_ms);
    const has_new_place = this._place_picture();
    this._must_paint ||= is_slower || has_new_place;
    this._state.aim_light(this._find_light());
    if (this._has_change(now_ms, Math.min(frame_ms / 1000, _LONGEST_STEP_S))) this._paint(now_ms);
  }

  private _has_change(now_ms: number, step_s: number): boolean {
    const is_still = this._still_query.matches;
    const is_moving = this._state.step(step_s, is_still);
    const is_due = now_ms - this._last_picture_ms >= QUALITY_LIMITS[this._guard.quality].picture_ms;
    const must_flow = this._state.is_flowing() && !is_still;
    const has_motion = is_moving || (is_due && must_flow);
    return this._must_paint || has_motion;
  }

  private _paint(now_ms: number): void {
    const look = this._state.read_look(this._offset_y);
    this._painter!.paint(this._view, look, this._theme);
    this._canvas.film_look = look;
    this._last_picture_ms = now_ms;
    this._must_paint = false;
  }

  /* ---- place of the picture and of the light ---- */

  /**
   * The canvas fills the stage, but a long stage would need too many px. So the picture has the height
   * of the window and some room, and object-position moves it to the window. The answer is true when
   * the canvas needs a new picture.
   */
  private _place_picture(): boolean {
    const stage = this._stage.getBoundingClientRect();
    this._tallest_window = Math.max(this._tallest_window, window.innerHeight);
    const room = Math.ceil(this._tallest_window * _SCROLL_ROOM);
    const height = Math.min(stage.height, this._tallest_window + 2 * room);
    const best_offset = Math.round(_clamp(-stage.top - room, 0, Math.max(0, stage.height - height)));
    const { density } = QUALITY_LIMITS[this._guard.quality];
    const has_new_size = this._resize({ width: stage.width, height, density: Math.min(devicePixelRatio, density) });
    const has_moved = this._move(best_offset, has_new_size ? 0 : room * _ROOM_LIMIT);
    return has_new_size || has_moved;
  }

  private _move(offset_y: number, slack: number): boolean {
    if (Math.abs(offset_y - this._offset_y) <= slack) return false;
    this._offset_y = offset_y;
    this._canvas.style.objectPosition = `0px ${offset_y}px`;
    return true;
  }

  /** The canvas is never too narrow for its height, so object-fit: contain gives it the full width of the stage. */
  private _resize(view: View): boolean {
    const is_same = view.width === this._view.width && view.height === this._view.height && view.density === this._view.density;
    if (is_same) return false;
    this._view = view;
    this._canvas.width = Math.max(1, Math.ceil(view.width * view.density));
    this._canvas.height = Math.max(1, Math.floor(view.height * view.density));
    return true;
  }

  /**
   * The light sits behind the primary action. An open dialog comes first, then the action nearest to
   * the middle of the window.
   */
  private _find_light(): Point {
    const middle = window.innerHeight / 2;
    const stage = this._stage.getBoundingClientRect();
    const spots = [...this._stage.querySelectorAll(_PRIMARY_ACTION)]
      .filter((element) => element.getClientRects().length > 0)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const y = rect.top + rect.height / 2;
        const rank = element.closest("dialog") ? -1 : Math.abs(y - middle);
        return { x: rect.left + rect.width / 2, y, rank };
      });
    if (spots.length === 0) return this._find_burst();
    const best = spots.reduce((first, second) => (second.rank < first.rank ? second : first));
    return { x: best.x - stage.left, y: best.y - stage.top };
  }

  /** Without a primary action the light has the place that the tokens give. */
  private _find_burst(): Point {
    const style = getComputedStyle(this._canvas);
    const share_x = Number.parseFloat(style.getPropertyValue("--burst_x")) / 100;
    const share_y = Number.parseFloat(style.getPropertyValue("--burst_y")) / 100;
    return { x: this._view.width * share_x, y: this._offset_y + Math.min(this._view.height, window.innerHeight) * share_y };
  }
}
