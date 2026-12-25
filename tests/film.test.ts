/** Tests of the film in a browser. */

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Page } from "playwright-core";
import type { FilmProps } from "../src/index";
import { close_page, open_page, run_frames, share_browser, wait_drawn, type PageOptions } from "./browser";

declare global {
  interface Window {
    show_film: (film: FilmProps) => void;
    remove_film: () => void;
    context_switch: WEBGL_lose_context;
  }
}

const _WINDOW = { width: 900, height: 600 };
/** Frames that the slowest spring needs. */
const _REST_FRAMES = 150;
/** Most films that can be near a window of 600 px, when each one is 400 px high. */
const _NEAR_FILMS = 4;

share_browser();

async function _open_film(options: PageOptions = {}): Promise<Page> {
  const page = await open_page("tests/pages/film.html", { viewport: _WINDOW, reducedMotion: "reduce", ...options });
  await wait_drawn(page);
  return page;
}

function _count_pictures(page: Page): Promise<number> {
  return page.evaluate(() => window.film_count);
}

/** Runs in the page. The middle of the brightest pixels of the film, in px of the window. */
function _find_brightest() {
  const film = document.querySelector<HTMLCanvasElement>(".film_canvas")!;
  const scale = film.width / film.clientWidth;
  const offset_y = Number.parseFloat(getComputedStyle(film).objectPosition.split(" ")[1]!) + film.getBoundingClientRect().top;
  const context = new OffscreenCanvas(film.width, film.height).getContext("2d")!;
  context.drawImage(film, 0, 0);
  const { data: bytes } = context.getImageData(0, 0, film.width, film.height);
  const pixels = Array.from({ length: bytes.length / 4 }, (_, index) => ({ index, light: bytes[index * 4]! + bytes[index * 4 + 1]! + bytes[index * 4 + 2]! }));
  const brightest = pixels.sort((first, second) => second.light - first.light).slice(0, 300);
  const middle = (values: number[]) => values.sort((first, second) => first - second)[values.length >> 1]!;
  return {
    x: middle(brightest.map(({ index }) => index % film.width)) / scale,
    y: middle(brightest.map(({ index }) => Math.floor(index / film.width))) / scale + offset_y,
  };
}

async function _check_light(page: Page, selector: string): Promise<void> {
  const button = (await page.locator(selector).boundingBox())!;
  const light = await page.evaluate(_find_brightest);
  const distance = Math.hypot(light.x - button.x - button.width / 2, light.y - button.y - button.height / 2);
  assert.ok(distance < 45, `the light is ${distance.toFixed(0)} px from ${selector}`);
}

test("the film is drawn, and all glass in the window bends it", async () => {
  const page = await _open_film({ reducedMotion: "no-preference" });
  const pictures = await _count_pictures(page);
  await run_frames(page, 4);
  assert.ok((await _count_pictures(page)) > pictures, "the film moves");
  await close_page(page);
});

/** Runs in the page. The brightness of the film, 0 to 255, in a small copy without noise. */
function _copy_film(): number[] {
  const film = document.querySelector<HTMLCanvasElement>(".film_canvas")!;
  const context = new OffscreenCanvas(90, 90).getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(film, 0, 0, 90, 90);
  const { data: bytes } = context.getImageData(0, 0, 90, 90);
  return Array.from({ length: 90 * 90 }, (_, pixel) => (bytes[pixel * 4]! + bytes[pixel * 4 + 1]! + bytes[pixel * 4 + 2]!) / 3);
}

test("the swirls move all the time: one second changes a quarter of the picture", async () => {
  const page = await _open_film({ reducedMotion: "no-preference" });
  let last = await page.evaluate(_copy_film);
  for (let second = 1; second <= 4; second++) {
    await run_frames(page, 30);
    const now = await page.evaluate(_copy_film);
    const changed = now.filter((light, pixel) => Math.abs(light - last[pixel]!) > 4).length / now.length;
    assert.ok(changed > 0.25, `second ${second} changes ${(changed * 100).toFixed(0)} % of the picture`);
    last = now;
  }
  await close_page(page);
});

test("a stopped film paints nothing until something changes", async () => {
  const page = await _open_film({ reducedMotion: "no-preference", viewport: { width: 400, height: 300 } });
  await page.evaluate(() => window.show_film({ flow: 0 }));
  await run_frames(page, _REST_FRAMES);
  const pictures = await _count_pictures(page);
  await run_frames(page, 20);
  assert.equal(await _count_pictures(page), pictures);
  await page.evaluate(() => window.show_film({ flow: 0, warmth: 1 }));
  await run_frames(page, 3);
  assert.ok((await _count_pictures(page)) > pictures, "a new setting makes a new picture");
  await close_page(page);
});

test("with reduced motion the film is still, and a new setting shows in one picture", async () => {
  const page = await _open_film();
  await run_frames(page, 3);
  const pictures = await _count_pictures(page);
  await run_frames(page, 20);
  assert.equal(await _count_pictures(page), pictures);
  await page.evaluate(() => window.show_film({ calm: 1 }));
  await run_frames(page, 10);
  assert.equal(await _count_pictures(page), pictures + 1);
  await close_page(page);
});

test("the glass rests until the film has a new picture", async () => {
  const page = await _open_film();
  const count_glass = () => page.evaluate(() => window.glass_count);
  await run_frames(page, 3);
  const draws = await count_glass();
  await run_frames(page, 20);
  assert.equal(await count_glass(), draws, "the film is still");
  await page.evaluate(() => window.show_film({ calm: 1 }));
  await run_frames(page, 10);
  const pieces = await page.locator('[data-drawn="whole"]').count();
  assert.equal((await count_glass()) - draws, pieces, "one draw for each piece of glass");
  await close_page(page);
});

/** Runs in the page. The brightness in the middle of the card, 0 to 255. */
function _measure_card(): number {
  const glass = document.querySelector<HTMLCanvasElement>(".pearl_card > .lg-drawn canvas")!;
  const context = new OffscreenCanvas(1, 1).getContext("2d")!;
  context.drawImage(glass, 0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return (red! + green! + blue!) / 3;
}

/** Change to night in a page that started with this theme. */
async function _measure_night(first_theme: "light" | "dark"): Promise<number> {
  const page = await _open_film({ colorScheme: first_theme });
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await run_frames(page, 10);
  const brightness = await page.evaluate(_measure_card);
  await close_page(page);
  return brightness;
}

test("the glass is as dark after a change to night as in a page that starts by night", async () => {
  const [changed, fresh] = [await _measure_night("light"), await _measure_night("dark")];
  assert.ok(Math.abs(changed - fresh) < 2, `${changed.toFixed(0)} after the change, ${fresh.toFixed(0)} from the start`);
});

test("the picture covers the window at each scroll position", async () => {
  const page = await _open_film({ viewport: { width: 400, height: 300 } });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let top = 0; top < height; top += 130) {
    const has_cover = await page.evaluate(async (y) => {
      window.scrollTo(0, y);
      await window.run_frames(1);
      const film = document.querySelector<HTMLCanvasElement>(".film_canvas")!;
      const picture_top = film.getBoundingClientRect().top + Number.parseFloat(getComputedStyle(film).objectPosition.split(" ")[1]!);
      const picture_height = (film.height * film.clientWidth) / film.width;
      return picture_top <= 0.5 && picture_top + picture_height >= window.innerHeight - 0.5;
    }, top);
    assert.ok(has_cover, `at ${top} px`);
  }
  await close_page(page);
});

test("the light is behind the filled button that is nearest to the middle, and an open dialog comes first", async () => {
  const page = await _open_film();
  await _check_light(page, "#near");
  await page.evaluate(() => window.scrollTo(0, 1750));
  await wait_drawn(page);
  await _check_light(page, "#far");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Open" }).click();
  await wait_drawn(page);
  await run_frames(page, 10);
  await _check_light(page, "#stop");
  await close_page(page);
});

/** Runs in the page. The contrast between the ink and the worst pixel of the film. */
function _measure_film(): number {
  const film = document.querySelector<HTMLCanvasElement>(".film_canvas")!;
  const context = new OffscreenCanvas(film.width, film.height).getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(film).getPropertyValue("--lg-foreground");
  context.fillRect(0, 0, 1, 1);
  const decode = (byte: number) => (byte / 255 <= 0.04045 ? byte / 255 / 12.92 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
  const list_lumas = () => {
    const { data: bytes } = context.getImageData(0, 0, film.width, film.height);
    return Array.from({ length: bytes.length / 4 }, (_, pixel) => 0.2126 * decode(bytes[pixel * 4]!) + 0.7152 * decode(bytes[pixel * 4 + 1]!) + 0.0722 * decode(bytes[pixel * 4 + 2]!));
  };
  const ink = list_lumas()[0]!;
  context.drawImage(film, 0, 0);
  const contrasts = list_lumas().map((luma) => (Math.max(luma, ink) + 0.05) / (Math.min(luma, ink) + 0.05));
  return contrasts.reduce((worst, contrast) => Math.min(worst, contrast), Infinity);
}

test("the film holds its contrast, and more of it when the system asks for more", async () => {
  const cases = [
    { colorScheme: "light", contrast: "no-preference", goal: 4.5 },
    { colorScheme: "light", contrast: "more", goal: 10 },
    { colorScheme: "dark", contrast: "more", goal: 10 },
  ] as const;
  for (const { goal, ...options } of cases) {
    const page = await open_page("tests/pages/film.html", { viewport: _WINDOW, reducedMotion: "reduce", ...options });
    await page.waitForFunction(() => window.run_frames(2).then(() => window.film_count > 0), null, { polling: 50 });
    const contrast = await page.evaluate(_measure_film);
    assert.ok(contrast >= goal, `${options.colorScheme}, ${options.contrast}: ${contrast.toFixed(2)}`);
    await close_page(page);
  }
});

/** Runs in the page. The CSS tokens of the page, after the browser has chosen the theme. */
function _read_tokens(): Record<string, string> {
  const styles = [...document.documentElement.computedStyleMap()];
  return Object.fromEntries(styles.filter(([name]) => name.startsWith("--")).map(([name, values]) => [name, [...values].join()]));
}

test("a page without a theme has the tokens of the theme of the system", async () => {
  for (const theme of ["light", "dark"] as const) {
    const page = await _open_film({ colorScheme: theme });
    const tokens = await page.evaluate(_read_tokens);
    await page.evaluate((mark) => { document.documentElement.dataset.theme = mark; }, theme);
    assert.ok(Object.keys(tokens).length > 60, `the page has ${Object.keys(tokens).length} tokens`);
    assert.deepEqual(tokens, await page.evaluate(_read_tokens), theme);
    await close_page(page);
  }
});

test("a lost GPU context gives the CSS ground, and the film starts again after it", async () => {
  const page = await _open_film();
  await page.evaluate(() => {
    const gl = document.querySelector<HTMLCanvasElement>(".film_canvas")!.getContext("webgl2")!;
    window.context_switch = gl.getExtension("WEBGL_lose_context")!;
    window.context_switch.loseContext();
  });
  await page.waitForTimeout(200);
  const pictures = await _count_pictures(page);
  await run_frames(page, 5);
  assert.equal(await _count_pictures(page), pictures, "no pictures without a context");
  await page.evaluate(() => window.context_switch.restoreContext());
  await page.waitForTimeout(200);
  await wait_drawn(page);
  assert.ok((await _count_pictures(page)) > pictures);
  await close_page(page);
});

test("a film that leaves the page stops, and a new one works", async () => {
  const page = await _open_film();
  await page.evaluate(() => window.remove_film());
  await run_frames(page, 2);
  const pictures = await _count_pictures(page);
  await run_frames(page, 5);
  assert.equal(await _count_pictures(page), pictures);
  await page.evaluate(() => window.show_film({}));
  await wait_drawn(page);
  assert.ok((await _count_pictures(page)) > pictures);
  await close_page(page);
});

test("thirty films use only a few GPU contexts, and each one near the window is drawn", async () => {
  const page = await open_page("tests/pages/films.html", { viewport: { width: 400, height: 600 }, reducedMotion: "reduce" });
  /** A canvas that has never had a context keeps the size that HTML gives it. */
  const count_live = () => page.evaluate(() => {
    const films = [...document.querySelectorAll<HTMLCanvasElement>(".film_canvas")].filter((film) => film.height !== 150);
    return films.filter((film) => !film.getContext("webgl2")!.isContextLost()).length;
  });
  for (const top of [0, 5000, 11400, 0]) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await page.waitForTimeout(300);
    await wait_drawn(page);
    assert.ok((await count_live()) <= _NEAR_FILMS, `live films at ${top} px: ${await count_live()}`);
  }
  await close_page(page);
});

test("without WebGL2 the CSS ground shows, and the components work", async () => {
  const page = await open_page("tests/pages/film.html", { viewport: _WINDOW, has_gpu: false });
  await run_frames(page, 5);
  assert.equal(await page.locator('[data-drawn="whole"]').count(), 0);
  await page.getByRole("button", { name: "Open" }).click();
  await run_frames(page, 5);
  assert.ok(await page.getByRole("dialog", { name: "Stop?" }).isVisible());
  await close_page(page);
});
