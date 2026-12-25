/** Tests of each card of the design system page, with its open parts, by day and by night. */

import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { before, describe, test } from "node:test";
import type { Page } from "playwright-core";
import { CARD_NAMES } from "../guide/cards";
import { close_page, open_meter, open_page, run_frames, share_browser, wait_drawn } from "./browser";
import { list_weak, measure_text } from "./contrast";

const _SYSTEM = "dist/system/project/components";
const _OUT = "dist/tests/cards";
/** The page makes a card higher than its marker says. */
const _HEIGHT_SCALE = 1.3;
const _CARD_WIDTH = 634;
const _NAMES = ["Cover", ...CARD_NAMES];
/** The design system page loads these files before each card. */
const _LOADED = `
  <link rel="stylesheet" href="../../pearl.css">
  <style>[data-theme="light"] { color-scheme: light } [data-theme="dark"] { color-scheme: dark }</style>
  <script src="../../system/project/components/lib/react.production.min.js"></script>
  <script src="../../system/project/components/lib/react-dom.production.min.js"></script>
  <script src="../../system/project/components/bundle.js"></script>`;
let _meter: Page;

share_browser();
before(async () => {
  mkdirSync(_OUT, { recursive: true });
  _meter = await open_meter();
});

function _read_preview(name: string): string {
  return readFileSync(`${_SYSTEM}/${name}/preview.html`, "utf8");
}

async function _open_card(name: string, theme: string): Promise<Page> {
  const preview = _read_preview(name);
  const file = `${_OUT}/${name}_${theme}.html`;
  writeFileSync(file, preview.replace("<html", `<html data-theme="${theme}"`).replace("<head>", `<head>${_LOADED}`));
  const height = Math.round(Number(/height=(\d+)/.exec(preview)![1]) * _HEIGHT_SCALE);
  const page = await open_page(file, { viewport: { width: name === "Cover" ? 960 : _CARD_WIDTH, height }, reducedMotion: "reduce" });
  await wait_drawn(page);
  await run_frames(page, 12);
  return page;
}

/** Runs in the page. A plain scrollbar has a track with the color of the browser, not of the glass. */
function _read_card() {
  const has_plain_bar = (part: Element) => {
    const { overflowY, scrollbarWidth } = getComputedStyle(part);
    return ["auto", "scroll"].includes(overflowY) && scrollbarWidth === "auto";
  };
  return {
    has_focus: document.activeElement !== document.body,
    extra_height: document.documentElement.scrollHeight - innerHeight,
    extra_width: document.documentElement.scrollWidth - innerWidth,
    plain_bars: [...document.querySelectorAll("body *")].filter(has_plain_bar).map((part) => part.className),
  };
}

async function _check_card(name: string, theme: string): Promise<void> {
  const page = await _open_card(name, theme);
  const state = await page.evaluate(_read_card);
  assert.deepEqual(state, { has_focus: false, extra_height: 0, extra_width: 0, plain_bars: [] });
  assert.deepEqual(list_weak(await measure_text(page, _meter)), []);
  await close_page(page);
}

for (const theme of ["light", "dark"]) {
  describe(`${theme}: each card is drawn, fits, and has legible text`, { concurrency: 3 }, () => {
    _NAMES.forEach((name) => test(name, () => _check_card(name, theme)));
  });
}

test("the page can read each card", () => {
  for (const name of _NAMES) {
    const preview = _read_preview(name);
    assert.match(preview.split("\n", 1)[0]!, /^<!-- @dsCard (group="\w+" )?height=\d+ -->$/, name);
    assert.ok(preview.length < 256 * 1024, `${name} is too large`);
  }
  const bundle = readFileSync(`${_SYSTEM}/bundle.js`, "utf8");
  assert.doesNotMatch(bundle, /<\/script|<!--/);
  assert.match(bundle, /^\/\* @ds-bundle: \{"format":4,"namespace":"Pearl"/);
});

test("each component has its props in the types", () => {
  const types = readFileSync(`${_SYSTEM}/index.d.ts`, "utf8");
  for (const name of CARD_NAMES) assert.match(types, new RegExp(`(interface|type) ${name}Props\\b`), name);
  assert.doesNotMatch(types, /from "\./);
});
