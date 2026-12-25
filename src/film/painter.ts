/** Draws the film on a canvas in two passes: soft sheets in a small image, then the sharp light on top. */

import {
  bind_samplers, bind_texture, create_table, create_target, finish_program, is_linked, resize_target, start_program,
  use_program, type Program, type RenderTarget, type Uniforms,
} from "./gpu";
import type { FilmLook } from "./look";
import { build_spectrum, SPECTRUM_STEPS } from "./spectrum";
import type { FilmTheme } from "./theme";
import bubble_code from "./shaders/bubble.glsl";
import common_code from "./shaders/common.glsl";
import crease_code from "./shaders/crease.glsl";
import film_code from "./shaders/film.glsl";
import screen_code from "./shaders/screen.glsl";
import sheets_code from "./shaders/sheets.glsl";

/** Size of the picture in CSS px, and picture px for one CSS px. */
export interface View {
  readonly width: number;
  readonly height: number;
  readonly density: number;
}

enum _Unit {
  SHEETS,
  SPECTRUM,
}

/** Film px for one px of the soft sheets below it. */
const _SHEET_SCALE = 4;
const _TIME_LOOP_S = 3600;

/** Length in CSS px of one unit of the film pattern. */
function _measure_unit(view: View): number {
  return Math.min(1150, Math.max(430, Math.sqrt(view.width * view.height) * 1.05));
}

export class FilmPainter {
  private readonly _gl: WebGL2RenderingContext;
  private readonly _sheets: Program;
  private readonly _film: Program;
  private readonly _sheet_target: RenderTarget;
  private _is_ready = false;

  constructor(gl: WebGL2RenderingContext) {
    this._gl = gl;
    this._sheets = start_program(gl, screen_code, common_code + crease_code + sheets_code);
    this._film = start_program(gl, screen_code, common_code + bubble_code + crease_code + film_code);
    this._sheet_target = create_target(gl);
    this._load_spectrum();
    gl.bindVertexArray(gl.createVertexArray());
  }

  /** The browser compiles the shaders beside the page. The answer is true when they are ready. */
  prepare(): boolean {
    if (this._is_ready) return true;
    const gl = this._gl;
    const programs = [this._sheets, this._film];
    if (!programs.every((program) => is_linked(gl, program))) return false;
    programs.forEach((program) => finish_program(gl, program));
    bind_samplers(gl, this._sheets, { u_spectrum: _Unit.SPECTRUM });
    bind_samplers(gl, this._film, { u_sheets: _Unit.SHEETS, u_spectrum: _Unit.SPECTRUM });
    this._is_ready = true;
    return true;
  }

  /** Draw one picture. The canvas must have the size of the view. */
  paint(view: View, look: FilmLook, theme: FilmTheme): void {
    const gl = this._gl;
    const { width, height } = gl.canvas;
    const uniforms = _list_uniforms(view, look, theme);
    gl.activeTexture(gl.TEXTURE0 + _Unit.SHEETS);
    resize_target(gl, this._sheet_target, Math.ceil(width / _SHEET_SCALE), Math.ceil(height / _SHEET_SCALE));
    this._draw_pass(this._sheets, this._sheet_target, uniforms);
    bind_texture(gl, _Unit.SHEETS, this._sheet_target.texture);
    this._draw_pass(this._film, null, uniforms);
  }

  /** One pass that covers the target. No target means the canvas. */
  private _draw_pass(program: Program, target: RenderTarget | null, uniforms: Uniforms): void {
    const gl = this._gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
    gl.viewport(0, 0, target?.width ?? gl.drawingBufferWidth, target?.height ?? gl.drawingBufferHeight);
    use_program(gl, program, uniforms);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private _load_spectrum(): void {
    const gl = this._gl;
    gl.activeTexture(gl.TEXTURE0 + _Unit.SPECTRUM);
    create_table(gl, SPECTRUM_STEPS);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SPECTRUM_STEPS, 1, gl.RGBA, gl.FLOAT, build_spectrum());
  }
}

function _list_uniforms(view: View, look: FilmLook, theme: FilmTheme): Uniforms {
  return {
    u_size: [view.width, view.height],
    u_burst: [look.light.x, look.light.y],
    u_unit: _measure_unit(view),
    u_time: look.time_s % _TIME_LOOP_S,
    u_warmth: look.warmth,
    u_bubbles: look.bubbles,
    u_calm: look.calm,
    u_shade: theme.shade,
    u_lamp: theme.lamp,
    u_limit: theme.limit,
    u_glare: theme.glare,
    u_is_night: Number(theme.is_night),
    u_teal: theme.teal,
    u_mauve: theme.mauve,
    u_pearl: theme.pearl,
    u_peach: theme.peach,
    u_gold: theme.gold,
    u_ember: theme.ember,
    u_veil: theme.veil,
  };
}
