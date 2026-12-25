/** Opens pages in Chrome for the tests and for the pictures of the README. The clock of a page moves only when a caller asks for frames. */

import assert from "node:assert/strict";
import { resolve } from "node:path";
import { after, before } from "node:test";
import { pathToFileURL } from "node:url";
import { chromium, type Browser, type BrowserContextOptions, type Page } from "playwright-core";

declare global {
  interface Window {
    /** Run this number of animation frames, 33 ms apart. */
    run_frames: (count: number) => Promise<void>;
    /** Pictures that the films of the page have painted. */
    film_count: number;
    /** Pieces of glass that Glisse has drawn. */
    glass_count: number;
  }
}

export interface PageOptions extends BrowserContextOptions {
  /** Take WebGL2 away before the page starts. */
  readonly has_gpu?: boolean;
}

const _FRAME_MS = 33.4;
const _FLAGS = ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
/** Notes of the software renderer about its own speed. */
const _RENDERER_NOTES = /GPU stall|GL Driver Message/;
/** The tests use the Chrome of the computer, or the browser at this path. */
const _browser_path = process.env.CHROMIUM;
const _notes = new WeakMap<Page, string[]>();
let _opening: Promise<Browser> | null = null;

function _open_browser(): Promise<Browser> {
  const browser_choice = _browser_path ? { executablePath: _browser_path } : { channel: "chrome" };
  return chromium.launch({ ...browser_choice, args: _FLAGS });
}

function _hold_frames(frame_ms: number): void {
  const paint = window.requestAnimationFrame.bind(window);
  const waiting = new Map<number, FrameRequestCallback>();
  let last_id = 0;
  let now_ms = 0;
  window.requestAnimationFrame = (callback) => {
    last_id += 1;
    waiting.set(last_id, callback);
    return last_id;
  };
  window.cancelAnimationFrame = (id) => { waiting.delete(id); };
  window.run_frames = async (count) => {
    for (let left = count; left > 0; left--) {
      await new Promise(paint);
      now_ms += frame_ms;
      const callbacks = [...waiting.values()];
      waiting.clear();
      callbacks.forEach((callback) => callback(now_ms));
    }
  };
}

/** The second pass of the film goes to its canvas, so each one is a new picture. All other draws are glass. */
function _count_draws(): void {
  const { drawArrays } = WebGL2RenderingContext.prototype;
  window.film_count = 0;
  window.glass_count = 0;
  WebGL2RenderingContext.prototype.drawArrays = function (this: WebGL2RenderingContext, ...details) {
    const canvas = this.canvas as HTMLCanvasElement;
    const is_film = canvas.className === "film_canvas";
    const is_picture = is_film && this.getParameter(this.FRAMEBUFFER_BINDING) === null;
    window.film_count += Number(is_picture);
    window.glass_count += Number(!is_film);
    drawArrays.apply(this, details);
  };
}

function _remove_gpu(): void {
  const native_context = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...details: [string, unknown?]) {
    return details[0] === "webgl2" ? null : native_context.apply(this, details as Parameters<typeof native_context>);
  } as typeof native_context;
}

/** All pages of the process use the same browser. */
export async function start_browser(): Promise<void> {
  _opening = _open_browser();
  await _opening;
}

export async function stop_browser(): Promise<void> {
  await (await _opening)?.close();
}

/** Call this one time in a test file. */
export function share_browser(): void {
  before(start_browser);
  after(stop_browser);
}

/** An empty page, which measures the pictures of the other pages. */
export async function open_meter(): Promise<Page> {
  const browser = await _opening!;
  return browser.newPage();
}

/** Open a file of the package. close_page looks at all warnings and errors of the page. */
export async function open_page(file: string, { has_gpu = true, ...options }: PageOptions = {}): Promise<Page> {
  const browser = await _opening!;
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 }, ...options });
  const page = await context.newPage();
  const notes: string[] = [];
  _notes.set(page, notes);
  page.on("pageerror", (error) => notes.push(`error: ${error.message}`));
  page.on("console", (message) => {
    const is_note = ["warning", "error"].includes(message.type()) && !_RENDERER_NOTES.test(message.text());
    if (is_note) notes.push(`${message.type()}: ${message.text()}`);
  });
  await page.addInitScript(_hold_frames, _FRAME_MS);
  await page.addInitScript(_count_draws);
  if (!has_gpu) await page.addInitScript(_remove_gpu);
  await page.goto(pathToFileURL(resolve(file)).href);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return page;
}

/** Close a page at the end of its test. It must not have a warning or an error. */
export async function close_page(page: Page): Promise<void> {
  assert.deepEqual(_notes.get(page), []);
  await page.context().close();
}

export function run_frames(page: Page, count: number): Promise<void> {
  return page.evaluate((frames) => window.run_frames(frames), count);
}

/**
 * Runs in the page. All glass in the window has its picture.
 * Some glass has no picture of its own: glass on glass, the lens of a tab at rest, and the panel of a sheet,
 * which comes from below the window and has the filter of the browser.
 */
function _is_drawn(): boolean {
  const is_in_window = (glass: Element) => {
    const rect = glass.getBoundingClientRect();
    const has_size = rect.width > 0 && rect.height > 0;
    const is_shown = has_size && glass.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const is_in_height = rect.bottom > 0 && rect.top < innerHeight;
    return is_shown && is_in_height;
  };
  const glasses = [...document.querySelectorAll(".lg-glass:not([data-within], [data-ahead] *, .lg-tab-lens, .lg-sheet-panel)")].filter(is_in_window);
  return glasses.length > 0 && glasses.every((glass) => glass.getAttribute("data-drawn") === "whole");
}

/** Run frames until the film and all glass in the window have their pictures. */
export async function wait_drawn(page: Page): Promise<void> {
  for (let round = 0; round < 40; round++) {
    await run_frames(page, 2);
    if (await page.evaluate(_is_drawn)) return run_frames(page, 1);
    await page.waitForTimeout(100);
  }
  assert.fail("Some glass in the window did not get its picture.");
}
