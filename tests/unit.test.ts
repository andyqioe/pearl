/** Tests of the modules that need no browser, and of the files that must agree. */

import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as glisse from "glisse";
import { createElement as create } from "react";
import { renderToString } from "react-dom/server";
import { CARD_NAMES, CARDS, read_card } from "../guide/cards";
import { FilmState } from "../src/film/look";
import { Quality, QualityGuard } from "../src/film/quality";
import { measure_path, read_spectrum } from "../src/film/spectrum";
import { DRIFT, Spring, TIDE, type SpringTune } from "../src/film/spring";
import { find_limit, measure_contrast, measure_luma } from "../src/film/theme";
import * as pearl from "../src/index";

interface TokenFile {
  readonly color: { readonly tokens: readonly { readonly name: string; readonly value: string | Readonly<Record<string, string>> }[] };
}

const _TUNE = { warmth: 0.5, bubbles: 0.5, calm: 0, flow: 1 };
const _tokens = JSON.parse(readFileSync("tokens.json", "utf8")) as TokenFile;

function _read_color(name: string, theme: string): string {
  const { value } = _tokens.color.tokens.find((token) => token.name === name)!;
  return typeof value === "string" ? value : value[theme]!;
}

function _measure_bytes(bytes: readonly number[]): number {
  const channels = bytes.map((byte) => byte / 255);
  const [red, green, blue] = channels.map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return measure_luma([red!, green!, blue!]);
}

function _read_luma(name: string, theme: string): number {
  const hex = _read_color(name, theme);
  return _measure_bytes([1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)));
}

/** The luminance of a glass in front of white light. */
function _read_glass(name: string, theme: string): number {
  const [red, green, blue, alpha] = _read_color(name, theme).match(/[\d.]+/g)!.map(Number);
  return _measure_bytes([red!, green!, blue!].map((byte) => byte * alpha! + 255 * (1 - alpha!)));
}

/** Move a spring from 0 to 1 for this time. */
function _run_spring(tune: SpringTune, step_s: number, time_s: number): Spring {
  const spring = new Spring(0, tune);
  spring.target = 1;
  for (let now_s = 0; now_s < time_s; now_s += step_s) spring.step(step_s);
  return spring;
}

test("a film with no thickness reflects nothing", () => {
  assert.deepEqual(read_spectrum(0), [0, 0, 0]);
});

test("a thicker film goes through the colors of a real soap film", () => {
  const [gold, blue] = [130, 200].map((thickness_nm) => read_spectrum(measure_path(thickness_nm)));
  assert.ok(gold![0] > gold![1] && gold![1] > gold![2], "gold is more red than blue");
  assert.ok(blue![2] > blue![0], "the next color is blue");
});

test("a spring gets to its target at each frame rate", () => {
  for (const step_s of [1 / 144, 1 / 60, 1 / 30, 0.05]) {
    const springs = [DRIFT, TIDE].map((tune) => _run_spring(tune, step_s, 8));
    assert.ok(springs.every((spring) => spring.is_still()), `still after 8 s with steps of ${step_s} s`);
    assert.ok(springs.every((spring) => Math.abs(spring.value - 1) < 0.002));
  }
});

test("a slow frame does not change where a spring is", () => {
  const smooth = _run_spring(DRIFT, 1 / 60, 0.199);
  const slow = _run_spring(DRIFT, 1 / 20, 0.199);
  assert.ok(Math.abs(smooth.value - slow.value) < 0.01);
});

test("the first point of the light has no travel, and the next one has", () => {
  const state = new FilmState(_TUNE);
  state.aim_light({ x: 300, y: 200 });
  assert.deepEqual(state.read_look(50).light, { x: 300, y: 150 });
  state.aim_light({ x: 700, y: 200 });
  state.step(1 / 60, false);
  const { x } = state.read_look(0).light;
  assert.ok(x > 300 && x < 700);
});

test("with reduced motion the time stands still, and each change comes at once", () => {
  const state = new FilmState(_TUNE);
  const { time_s } = state.read_look(0);
  state.tune({ calm: 0.8 });
  state.step(1, true);
  assert.equal(state.read_look(0).calm, 0.8);
  assert.equal(state.read_look(0).time_s, time_s);
});

test("the luminance limit gives the contrast for dark ink and for light ink", () => {
  for (const [ink, contrast] of [[0.01, 4.5], [0.01, 10], [0.88, 4.5], [0.88, 10]] as const) {
    assert.ok(measure_contrast(ink, find_limit(ink, contrast)) >= contrast);
  }
});

test("each solid word color has its contrast on the ground of the page", () => {
  const names = ["lg-foreground", "lg-muted", "lg-placeholder", "teal_ink", "tone_info", "tone_success", "tone_warning", "tone_danger"];
  for (const theme of ["light", "dark"]) {
    const ground = _read_luma("film_veil", theme);
    const weak = names.filter((name) => measure_contrast(_read_luma(name, theme), ground) < 4.5);
    assert.deepEqual(weak, [], theme);
  }
});

test("by night the ink has its contrast on each glass, also in front of white light", () => {
  const glasses = [
    "lg-glass", "lg-glass-active", "lg-field-glass", "lg-field-glass-active", "lg-glass-clear", "lg-glass-clear-active",
    "lg-sidebar-glass", "lg-surface",
  ];
  const ink = _read_luma("lg-foreground", "dark");
  assert.deepEqual(glasses.filter((name) => measure_contrast(ink, _read_glass(name, "dark")) < 4.5), []);
});

test("the quality goes down after many slow frames, and stays down", () => {
  const guard = new QualityGuard();
  for (let frame = 0; frame < 60; frame++) guard.add_frame(40);
  assert.equal(guard.quality, Quality.MEDIUM);
  for (let frame = 0; frame < 600; frame++) guard.add_frame(8);
  assert.equal(guard.quality, Quality.MEDIUM);
});

test("a hidden tab does not lower the quality", () => {
  const guard = new QualityGuard();
  for (let frame = 0; frame < 200; frame++) guard.add_frame(900);
  assert.equal(guard.quality, Quality.FULL);
});

test("the styles use only tokens that exist", () => {
  const sheets = ["dist/pearl.css", "site/site.css", "node_modules/glisse/dist/styles.css"].map((file) => readFileSync(file, "utf8")).join("\n");
  const scripts = [...globSync("{src,site,guide}/**/*.tsx"), "node_modules/glisse/dist/index.js"].map((file) => readFileSync(file, "utf8")).join("\n");
  const known = new Set([...sheets.matchAll(/(--[a-z0-9_-]+)\s*:/g), ...scripts.matchAll(/["'`](--[a-z0-9_-]+)["'`]/g)].map((match) => match[1]));
  const own = ["dist/pearl.css", "site/site.css"].map((file) => readFileSync(file, "utf8")).join("\n");
  const used = [...own.matchAll(/var\((--[a-z0-9_-]+)/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(used)].filter((name) => !known.has(name)), []);
});

test("Pearl gives all components of Glisse", () => {
  assert.deepEqual(Object.keys(glisse).filter((name) => !(name in pearl)), []);
});

test("the components render on a server", (suite) => {
  const warnings = suite.mock.method(console, "error", () => {});
  const field = create(pearl.Field, { label: "Note", children: create(pearl.TextArea) });
  const tip = create(pearl.Tip, { text: "Timer", children: create(pearl.Button, null, "T") });
  const toast = create(pearl.Toast, { open: true, onOpenChange: () => {} }, "Saved.");
  const page = renderToString(create(pearl.Film, null, field, tip, toast));
  assert.match(page, /<canvas class="film_canvas".*<textarea.*role="tooltip".*Saved\./);
  assert.equal(warnings.mock.callCount(), 0);
});

test("each card has its example, its README and its component", () => {
  const files = CARD_NAMES.flatMap((name) => [`guide/${name}/example.tsx`, `guide/${name}/README.md`]);
  assert.deepEqual(files.filter((file) => !existsSync(file)), []);
  assert.deepEqual(CARD_NAMES.filter((name) => !(name in pearl)), []);
  assert.equal(Object.keys(CARDS).length, new Set(CARD_NAMES).size);
  assert.ok(CARD_NAMES.every((name) => read_card(name).height > 0));
});

test("no text of the package has a dash of the wrong kind", () => {
  const files = globSync("{src,site,guide,system,css,tests,scripts}/**/*.{ts,tsx,css,md,html,glsl}").concat("tokens.json");
  assert.deepEqual(files.filter((file) => /[\u2013\u2014]/.test(readFileSync(file, "utf8"))), []);
});

test("the README shows each solid color with its values, and each of its pictures is there", () => {
  const readme = readFileSync("README.md", "utf8");
  const rows = readme.split("\n").filter((line) => line.startsWith("|"));
  const names = _tokens.color.tokens.map(({ name }) => name).filter((name) => ["light", "dark"].every((theme) => _read_color(name, theme).startsWith("#")));
  const has_row = (name: string) => rows.some((row) => [name, _read_color(name, "light"), _read_color(name, "dark")].every((word) => row.includes(`\`${word}\``)));
  const pictures = [...readme.matchAll(/docs\/[\w/]+\.\w+/g)].map(([file]) => file);
  assert.deepEqual(names.filter((name) => !has_row(name)), []);
  assert.deepEqual(pictures.filter((file) => !existsSync(file)), []);
});
