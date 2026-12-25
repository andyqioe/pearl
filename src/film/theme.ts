/** Reads the film tokens from CSS custom properties. */

import type { Rgb } from "./spectrum";

/** Colors are linear sRGB. */
export interface FilmTheme {
  readonly is_night: boolean;
  readonly teal: Rgb;
  readonly mauve: Rgb;
  readonly pearl: Rgb;
  readonly peach: Rgb;
  readonly gold: Rgb;
  readonly ember: Rgb;
  readonly veil: Rgb;
  /** Brightness of the rainbow layers. */
  readonly shade: Rgb;
  /** Brightness of the burst and the lines of light. */
  readonly lamp: Rgb;
  /** Luminance that the film must reach, or must not pass, so that ink stays legible on it. */
  readonly limit: number;
  /** Luminance above the limit that the light can have by night. */
  readonly glare: number;
}

/** The limit stays a little beyond the contrast target, because the screen has 8 bits. */
const _LIMIT_ROOM = 1.04;
/** Ink with less luminance than this is dark. */
const _DARK_INK = 0.18;

function _decode_channel(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function measure_luma(color: Rgb): number {
  return 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
}

/** WCAG 2 contrast of two luminance values. */
export function measure_contrast(first: number, second: number): number {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Luminance of a ground that gives the ink this contrast. */
export function find_limit(ink_luma: number, contrast: number): number {
  const target = contrast * _LIMIT_ROOM;
  if (ink_luma < _DARK_INK) return target * (ink_luma + 0.05) - 0.05;
  return (ink_luma + 0.05) / target - 0.05;
}

/** One pixel converts any CSS color to sRGB bytes. */
function _create_picker(): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

let _picker: CanvasRenderingContext2D | null = null;

function _parse_color(text: string): Rgb {
  _picker ??= _create_picker();
  _picker.clearRect(0, 0, 1, 1);
  _picker.fillStyle = "#000";
  _picker.fillStyle = text;
  _picker.fillRect(0, 0, 1, 1);
  const [red, green, blue] = _picker.getImageData(0, 0, 1, 1).data;
  return [_decode_channel(red! / 255), _decode_channel(green! / 255), _decode_channel(blue! / 255)];
}

/** Read all tokens from one element. A token that is not there stops the film with its name. */
export function read_theme(element: Element): FilmTheme {
  const style = getComputedStyle(element);
  const read_text = (name: string): string => {
    const text = style.getPropertyValue(`--${name}`).trim();
    if (text === "") throw new Error(`Pearl needs the token --${name}. Load pearl.css before the film.`);
    return text;
  };
  const read_color = (name: string) => _parse_color(read_text(name));
  const ink_luma = measure_luma(read_color("lg-foreground"));
  return {
    is_night: ink_luma > _DARK_INK,
    teal: read_color("film_teal"),
    mauve: read_color("film_mauve"),
    pearl: read_color("film_pearl"),
    peach: read_color("film_peach"),
    gold: read_color("film_gold"),
    ember: read_color("film_ember"),
    veil: read_color("film_veil"),
    shade: read_color("film_shade"),
    lamp: read_color("film_lamp"),
    limit: find_limit(ink_luma, Number.parseFloat(read_text("film_contrast"))),
    glare: Number.parseFloat(read_text("film_glare")),
  };
}
