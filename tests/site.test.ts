/** Tests of the showcase page. */

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Locator, Page } from "playwright-core";
import { close_page, open_meter, open_page, run_frames, share_browser, wait_drawn, type PageOptions } from "./browser";
import { list_weak, measure_text, TEXT_GOAL } from "./contrast";

const _SITE = "dist/site/index.html";
/** The bar at the top covers this much of the window. */
const _BAR_PX = 76;
const _WINDOW = { width: 1200, height: 900 };
/** The contrast that WCAG 2 asks for, level AAA. */
const _MORE_GOAL = 7;
/** Lines that one stop hides partly come again at the next stop. */
const _OVERLAP_PX = 60;

share_browser();

/** Most tests do not look at the glass, so they do not wait for the GPU. */
async function _open_site(options: PageOptions = {}): Promise<Page> {
  const page = await open_page(_SITE, { viewport: _WINDOW, reducedMotion: "reduce", has_gpu: false, ...options });
  await page.waitForSelector(".hero");
  await run_frames(page, 2);
  return page;
}

function _pick(host: Page | Locator, group: string, choice: string): Promise<void> {
  return host.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: choice }).click();
}

/** The sample at the top of the page. Some examples in the gallery have the same names. */
function _find_bath(page: Page): Locator {
  return page.getByRole("group", { name: "Evening bath" });
}

function _read_clipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

/** Go through the page from top to bottom, and list the text that is hard to read. */
async function _read_weak(page: Page, has_gpu: boolean, goal = TEXT_GOAL): Promise<string[]> {
  const meter = await open_meter();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const weak: string[] = [];
  for (let top = 0; top < height - _BAR_PX; top += _WINDOW.height - _BAR_PX - _OVERLAP_PX) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await run_frames(page, 3); // The first frame tells the page which section is in the window.
    if (has_gpu) await wait_drawn(page);
    weak.push(...list_weak(await measure_text(page, meter, _BAR_PX), goal));
  }
  await meter.close();
  return weak;
}

for (const colorScheme of ["light", "dark"] as const) {
  for (const has_gpu of [true, false]) {
    test(`${colorScheme}: all text of the page has its contrast ${has_gpu ? "with" : "without"} a GPU`, async () => {
      const page = await _open_site({ colorScheme, has_gpu });
      assert.deepEqual(await _read_weak(page, has_gpu), []);
      await close_page(page);
    });
  }
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`${colorScheme}: all text has more contrast when the system asks for it`, async () => {
    const page = await _open_site({ colorScheme, contrast: "more" });
    assert.deepEqual(await _read_weak(page, false, _MORE_GOAL), []);
    await close_page(page);
  });
}

test("each control of the page has a name", async () => {
  const page = await _open_site();
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  const controls = nodes.filter((node) => !node.ignored && node.properties?.some(({ name, value }) => name === "focusable" && value.value));
  assert.ok(controls.length > 100);
  assert.deepEqual(controls.filter((node) => !node.name?.value).map((node) => node.role?.value), []);
  await close_page(page);
});

test("the page does not scroll sideways on a phone", async () => {
  const page = await _open_site({ viewport: { width: 360, height: 740 } });
  const read_overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(await read_overflow(), 0);
  await page.getByRole("button", { name: "Sections" }).click();
  await page.getByRole("menuitem", { name: "Components" }).waitFor();
  assert.equal(await read_overflow(), 0);
  const menu = (await page.getByRole("menu").first().boundingBox())!;
  assert.ok(menu.x >= 0 && menu.x + menu.width <= 360, "the menu is in the window");
  await page.getByRole("menuitem", { name: "Lens" }).click();
  await page.waitForFunction(() => location.hash === "#lens");
  await close_page(page);
});

test("the bath fills, tells it, and drains", async () => {
  const page = await _open_site();
  const bath = _find_bath(page);
  await bath.getByRole("button", { name: "Start soak" }).click();
  await bath.getByText("Filling").waitFor();
  await bath.getByText("180 of 180 l").waitFor({ timeout: 15_000 });
  assert.match(await page.locator(".pearl_toast").innerText(), /The tub is full\. The water has 38 °C\./);
  await bath.getByRole("button", { name: "Drain the tub" }).click();
  await bath.getByText("0 of 180 l", { exact: true }).waitFor();
  await bath.getByText("Empty").waitFor();
  await close_page(page);
});

test("a scene changes the heat, the bubbles and the calm of the film", async () => {
  const page = await _open_site();
  const bath = _find_bath(page);
  await _pick(bath, "Scene", "Clear");
  assert.equal(await bath.getByRole("slider", { name: "Water heat" }).inputValue(), "36.5");
  assert.equal(await bath.getByRole("slider", { name: "Bubbles" }).inputValue(), "5");
  assert.equal(await page.getByRole("slider", { name: "Calm", exact: true }).inputValue(), "75");
  await close_page(page);
});

test("the theme control changes the theme, and follows a change from outside", async () => {
  const page = await _open_site({ colorScheme: "light" });
  const pearl = page.getByRole("radio", { name: "Pearl" }).first();
  assert.ok(await pearl.isChecked());
  await _pick(page, "Theme", "Night");
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).colorScheme), "dark");
  await page.evaluate(() => { document.documentElement.dataset["theme"] = "light"; });
  await page.waitForFunction(() => document.querySelector<HTMLInputElement>("header [role=radio], header input[type=radio]")!.matches(":checked, [aria-checked=true]"), null, { polling: 50 });
  await close_page(page);
});

test("the code of a component opens, and the copy goes to the clipboard", async () => {
  const page = await _open_site({ permissions: ["clipboard-read", "clipboard-write"] });
  await page.getByRole("button", { name: "Show the code of Menu", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Copy the code" }).click();
  await page.getByText("The code of Menu is on the clipboard.").waitFor();
  assert.match(await _read_clipboard(page), /^import .*Menu.* from "pearl-glass";$/m);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await close_page(page);
});

test("a refused copy tells it", async () => {
  const page = await _open_site();
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("no permission")); });
  await page.getByRole("button", { name: "Copy the tokens" }).click();
  await page.getByText("The browser did not allow the copy.").waitFor();
  await close_page(page);
});

function _read_token(host: Locator, token: string): Promise<string> {
  return host.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name).trim(), token);
}

test("the lens changes only the drops, and the copy gives its tokens", async () => {
  const page = await _open_site({ permissions: ["clipboard-read", "clipboard-write"] });
  await _pick(page, "Lens", "Prism");
  assert.equal(await _read_token(page.locator(".drop").first(), "--lg-glass-dispersion"), "6");
  assert.notEqual(await _read_token(page.locator("#lens .pearl_card"), "--lg-glass-dispersion"), "6");
  await page.getByRole("button", { name: "Copy the tokens" }).click();
  await page.getByText("The tokens are on the clipboard.").waitFor();
  assert.match(await _read_clipboard(page), /^:root \{\n {2}--lg-glass-bend: 3\.4;\n {2}--lg-glass-dispersion: 6;/);
  await close_page(page);
});

test("a drop moves with the arrow keys and with the pointer, and stays in its area", async () => {
  const page = await _open_site();
  const drop = page.getByRole("button", { name: "Large drop" });
  await drop.scrollIntoViewIfNeeded();
  const start = (await drop.boundingBox())!;
  await drop.focus();
  await page.keyboard.press("ArrowRight");
  const nudged = (await drop.boundingBox())!;
  assert.ok(Math.abs(nudged.x - start.x - 12) < 1);
  const drag = async (step_x: number, step_y: number) => {
    const box = (await drop.boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 40 + step_x, box.y + 40 + step_y);
    await page.mouse.up();
    return (await drop.boundingBox())!;
  };
  const dragged = await drag(20, 30);
  const is_under_pointer = Math.abs(dragged.x - nudged.x - 20) < 2 && Math.abs(dragged.y - nudged.y - 30) < 2;
  assert.ok(is_under_pointer, "the drop stays under the pointer");
  const area = (await page.locator(".drops").boundingBox())!;
  const held = await drag(-900, 0);
  assert.ok(Math.abs(held.x - area.x) < 2, "the drop stops at the edge of its area");
  await close_page(page);
});
