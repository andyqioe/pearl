/**
 * Takes the pictures of the README: node scripts/shots.ts [name]. Run scripts/build.ts and scripts/site.ts first.
 * It needs Chrome, as the tests do, and ffmpeg for the moving picture.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { open_page, run_frames, start_browser, stop_browser, wait_drawn, type PageOptions } from "../tests/browser.ts";

const _OUT = "docs";
const _SITE = "dist/site/index.html";
const _WIDE: PageOptions = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 };
const _PHONE: PageOptions = { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const _THEMES = [{ name: "day", scheme: "light" }, { name: "night", scheme: "dark" }] as const;

const [_picked_name = ""] = process.argv.slice(2);

const _MOVE_PICTURES = 72;
/** Frames of the page between two pictures of the moving film. The page has 30 frames in one second. */
const _MOVE_STEP = 2;
const _MOVE_RATE = 15;

interface Shot {
  readonly name: string;
  readonly options: PageOptions;
  /** Change the page before the picture. */
  readonly prepare?: (page: Page) => Promise<void>;
}

async function _go_to(page: Page, section: string): Promise<void> {
  await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: "instant" }), section);
}

const _SHOTS: readonly Shot[] = [
  { name: "wide", options: _WIDE },
  { name: "phone", options: _PHONE },
  { name: "parts", options: { ..._WIDE, viewport: { width: 1280, height: 1500 } }, prepare: (page) => _go_to(page, "components") },
];

async function _take_shot({ name, options, prepare }: Shot, theme: (typeof _THEMES)[number]): Promise<void> {
  const page = await open_page(_SITE, { ...options, colorScheme: theme.scheme });
  await prepare?.(page);
  await wait_drawn(page);
  await page.screenshot({ path: `${_OUT}/${name}_${theme.name}.jpg`, quality: 86, type: "jpeg" });
  await page.context().close();
}

/** The first screen while the film flows, as an animated WebP. */
async function _film_page(): Promise<void> {
  const folder = mkdtempSync(join(tmpdir(), "pearl-"));
  const page = await open_page(_SITE, { viewport: { width: 1000, height: 625 } });
  await wait_drawn(page);
  for (let count = 0; count < _MOVE_PICTURES; count++) {
    await run_frames(page, _MOVE_STEP);
    await page.screenshot({ path: `${folder}/${String(count).padStart(3, "0")}.jpg`, quality: 95, type: "jpeg" });
  }
  await page.context().close();
  const source = ["-framerate", `${_MOVE_RATE}`, "-i", `${folder}/%03d.jpg`];
  // The encoder "libwebp" keeps each picture whole. "libwebp_anim" reuses old blocks, and the slow swirls then break into squares.
  const target = ["-c:v", "libwebp", "-loop", "0", "-quality", "66", "-compression_level", "5", `${_OUT}/film.webp`];
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...source, ...target], { stdio: "inherit" });
}

mkdirSync(_OUT, { recursive: true });
await start_browser();
for (const shot of _SHOTS.filter(({ name }) => name.includes(_picked_name))) {
  for (const theme of _THEMES) await _take_shot(shot, theme);
}
if ("film".includes(_picked_name)) await _film_page();
await stop_browser();
