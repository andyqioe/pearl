/** Draws the colors of the README: a dot for each solid color of tokens.json, and the strip of the rainbow. */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { MAX_PATH_NM, read_spectrum } from "../src/film/spectrum.ts";
import type { TokenFile } from "./tokens.ts";

const _DOTS = "docs/colors";
const _SOLID = /^#[0-9a-f]{6}$/;
const _STRIP_WIDTH = 880;
const _STRIP_STEPS = 160;
/** The part of the strip that the rainbows of the film use (see pick_path in film.glsl). */
const _FIRST_PATH_NM = 610;
const _LAST_PATH_NM = 1000;

function _list_colors({ color }: TokenFile): Set<string> {
  const values = color.tokens.flatMap(({ value }) => (typeof value === "string" ? value : Object.values(value)));
  return new Set(values.filter((value) => _SOLID.test(value)));
}

/** The grey ring shows a color that is like the page. */
function _write_dot(hex: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="9.5" fill="${hex}" stroke="#808080" stroke-opacity="0.5"/></svg>\n`;
}

/** One byte of sRGB from a linear channel. */
function _encode_channel(channel: number): number {
  const share = channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(share, 1) * 255);
}

function _write_stop(step: number): string {
  const share = step / _STRIP_STEPS;
  const color = read_spectrum(share * MAX_PATH_NM).map(_encode_channel).join(",");
  return `<stop offset="${share}" stop-color="rgb(${color})"/>`;
}

/** The colors of a film from no thickness to the longest path of the table, and a line below the part in use. */
function _write_strip(): string {
  const stops = Array.from({ length: _STRIP_STEPS + 1 }, (_, step) => _write_stop(step)).join("");
  const [start, end] = [_FIRST_PATH_NM, _LAST_PATH_NM].map((path_nm) => (path_nm / MAX_PATH_NM) * _STRIP_WIDTH) as [number, number];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${_STRIP_WIDTH} 74" width="${_STRIP_WIDTH}" height="74">
<defs><linearGradient id="film">${stops}</linearGradient></defs>
<rect width="${_STRIP_WIDTH}" height="56" rx="14" fill="url(#film)"/>
<rect x="${start}" y="66" width="${end - start}" height="6" rx="3" fill="#808080"/>
</svg>
`;
}

const _tokens = JSON.parse(readFileSync("tokens.json", "utf8")) as TokenFile;
rmSync(_DOTS, { recursive: true, force: true });
mkdirSync(_DOTS, { recursive: true });
for (const hex of _list_colors(_tokens)) writeFileSync(`${_DOTS}/${hex.slice(1)}.svg`, _write_dot(hex));
writeFileSync("docs/rainbow.svg", _write_strip());
