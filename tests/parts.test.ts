/** Tests of the parts that Pearl adds to Glisse: Field, TextArea, List, Tip and Toast. */

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Page } from "playwright-core";
import { close_page, open_page, run_frames, share_browser, type PageOptions } from "./browser";

type Place = Partial<Record<"left" | "top" | "right" | "bottom", number>>;

declare global {
  interface Window {
    show_parts: (place?: Place, toast?: { words: string }) => void;
  }
}

share_browser();

/** These tests do not look at the glass, so they do not wait for the GPU. */
async function _open_parts(options: PageOptions = {}): Promise<Page> {
  const page = await open_page("tests/pages/parts.html", { reducedMotion: "reduce", has_gpu: false, ...options });
  await page.waitForSelector("#save", { state: "attached" });
  return page;
}

test("a field gives its control a name, also when the control has an id", async () => {
  const page = await _open_parts();
  const controls = [
    ["textbox", "Guest"], ["slider", "Water heat"], ["switch", "Jets"], ["combobox", "Tub"],
    ["combobox", "Oil"], ["checkbox", "Towels"], ["textbox", "Note"],
  ] as const;
  for (const [role, name] of controls) {
    assert.equal(await page.getByRole(role, { name, exact: true }).count(), 1, `${role} ${name}`);
  }
  await close_page(page);
});

test("a click on the name goes to the control, and the note describes it", async () => {
  const page = await _open_parts();
  await page.locator("label", { hasText: "Guest" }).first().click();
  const note = await page.evaluate(() => document.getElementById(document.activeElement!.getAttribute("aria-describedby")!)?.textContent);
  assert.equal(note, "First name only.");
  await page.locator("label", { hasText: "Jets" }).click();
  assert.equal(await page.getByRole("switch").getAttribute("aria-checked"), "true");
  await close_page(page);
});

test("a text area gives its text to the page, and its class goes to the glass", async () => {
  const page = await _open_parts();
  await page.getByRole("textbox", { name: "Note" }).fill("Open the window");
  await page.getByText("15 letters").waitFor();
  assert.equal(await page.locator(".area_glass > textarea[name=note]").count(), 1);
  await close_page(page);
});

test("a list is a list for a screen reader", async () => {
  const page = await _open_parts();
  const rows = page.getByRole("list", { name: "Tubs" }).getByRole("listitem");
  assert.equal(await rows.count(), 2);
  assert.match(await rows.first().innerText(), /North tub\s+Empty\s+Fill/);
  await close_page(page);
});

test("a tip opens for the mouse and for the keyboard, and closes with Escape", async () => {
  const page = await _open_parts();
  await page.evaluate(() => window.show_parts({ left: 200, top: 300 }));
  const [tip, timer] = [page.getByRole("tooltip"), page.getByRole("button", { name: "Timer" })];
  await timer.hover();
  await tip.waitFor();
  await page.mouse.move(5, 5);
  await tip.waitFor({ state: "hidden" });
  await page.locator("#save").focus();
  await page.keyboard.press("Tab");
  await tip.waitFor();
  await page.keyboard.press("Escape");
  await tip.waitFor({ state: "hidden" });
  await close_page(page);
});

test("a tap does not open a tip", async () => {
  const page = await _open_parts({ hasTouch: true, isMobile: true });
  await page.evaluate(() => window.show_parts({ left: 200, top: 300 }));
  await page.getByRole("button", { name: "Timer" }).tap();
  assert.ok(await page.getByRole("tooltip").isHidden());
  await close_page(page);
});

test("a tip stays in the window", async () => {
  const page = await _open_parts({ viewport: { width: 320, height: 500 } });
  const corners: Place[] = [{ left: 0, top: 0 }, { right: 0, top: 0 }, { right: 0, bottom: 0 }];
  for (const place of corners) {
    await page.evaluate((corner) => window.show_parts(corner), place);
    await page.mouse.move(160, 250);
    await page.getByRole("button", { name: "Timer" }).hover();
    await page.getByRole("tooltip").waitFor();
    const box = (await page.getByRole("tooltip").boundingBox())!;
    const is_in_width = box.x >= 0 && box.x + box.width <= 320;
    assert.ok(is_in_width && box.y >= 0, `${JSON.stringify(place)}: ${JSON.stringify(box)}`);
  }
  await close_page(page);
});

test("a toast speaks in a region that is there from the start, and closes itself", async () => {
  const page = await _open_parts();
  const region = page.getByRole("status").filter({ hasText: "Saved." });
  assert.equal(await page.locator(".pearl_toast_place[role=status]").innerText(), "");
  await page.locator("#save").click();
  await region.waitFor();
  await region.waitFor({ state: "detached", timeout: 3000 });
  await close_page(page);
});

test("a toast stays while the pointer or the focus is on it", async () => {
  const page = await _open_parts();
  const toast = page.locator(".pearl_toast");
  await page.locator("#save").click();
  await toast.hover();
  await page.waitForTimeout(1500);
  assert.equal(await toast.count(), 1);
  await toast.getByRole("button", { name: "Undo" }).focus();
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1500);
  assert.equal(await toast.count(), 1, "the focus holds it");
  await page.locator("#save").focus();
  await toast.waitFor({ state: "detached", timeout: 3000 });
  await close_page(page);
});

test("the next toast closes itself, also when the action took away the first one", async () => {
  const page = await _open_parts();
  const toast = page.locator(".pearl_toast");
  await page.locator("#save").click();
  await toast.getByRole("button", { name: "Undo" }).click();
  await toast.waitFor({ state: "detached", timeout: 800 });
  await page.locator("#save").click();
  await toast.waitFor();
  await toast.waitFor({ state: "detached", timeout: 3000 });
  await close_page(page);
});

test("new words start the time of a toast again", async () => {
  const page = await _open_parts();
  await page.locator("#save").click();
  await page.waitForTimeout(700);
  await page.evaluate(() => window.show_parts({}, { words: "Saved again." }));
  await page.waitForTimeout(700);
  assert.equal(await page.locator(".pearl_toast").innerText(), "Saved again.\nUndo");
  await close_page(page);
});

test("with forced colors each part has a border, and the film goes away", async () => {
  const page = await _open_parts({ forcedColors: "active" });
  await page.locator("#save").click();
  await run_frames(page, 2);
  assert.ok(await page.locator(".film_canvas").isHidden());
  const styles = await page.evaluate(() => [".pearl_list", ".pearl_area", ".pearl_toast"].map((name) => getComputedStyle(document.querySelector(name)!).borderTopStyle));
  assert.deepEqual(styles, ["solid", "solid", "solid"]);
  await close_page(page);
});
