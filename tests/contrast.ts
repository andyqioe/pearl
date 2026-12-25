/** Measures the contrast between text and the real pixels behind it. */

import type { Page } from "playwright-core";

/** One line of text in the window. */
export interface TextSpot {
  readonly text: string;
  /** Luminance of the ink. */
  readonly ink: number;
  readonly is_disabled: boolean;
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface TextContrast extends TextSpot {
  /** Contrast at the worst part of the ground. */
  readonly contrast: number;
}

/** The contrast that WCAG 2 asks for, level AA. */
export const TEXT_GOAL = 4.5;

/** Runs in the page. */
function _list_spots(bar_px: number): TextSpot[] {
  const decode = (byte: number) => (byte / 255 <= 0.04045 ? byte / 255 / 12.92 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
  const measure_ink = (style: CSSStyleDeclaration) => {
    const [red = 0, green = 0, blue = 0] = style.color.match(/[\d.]+/g)!.map(Number);
    return 0.2126 * decode(red) + 0.7152 * decode(green) + 0.0722 * decode(blue);
  };
  const dialog = document.querySelector("dialog[open]");
  /** The words of the selected tab are there two times, and one of them has no ink. */
  const has_ink = (host: Element) => !getComputedStyle(host).color.endsWith(", 0)");
  const is_hidden = (host: Element) => {
    const is_behind = dialog !== null && !dialog.contains(host);
    const is_ahead = host.closest("[data-ahead]:not([open]), [hidden]") !== null;
    const is_shown = host.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && has_ink(host);
    const is_covered = is_behind || is_ahead;
    return is_covered || !is_shown;
  };
  /** Text for a screen reader is 1 px wide. A bar at the top covers what scrolls behind it. */
  const is_in_window = (rect: DOMRect, host: Element) => {
    const least_top = host.closest(".bar, dialog, .pearl_toast") ? 0 : bar_px;
    const is_in_height = rect.top > least_top && rect.bottom < innerHeight;
    const is_in_width = rect.left >= 0 && rect.right <= innerWidth && rect.width > 2;
    return is_in_height && is_in_width;
  };
  const create_spot = (text: string, host: Element, rect: DOMRect, style: CSSStyleDeclaration): TextSpot => ({
    text: text.trim().slice(0, 40),
    ink: measure_ink(style),
    is_disabled: host.closest(":disabled, [data-disabled], [aria-disabled=true]") !== null,
    left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom,
  });
  const spots: TextSpot[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const host = node.parentElement!;
    const range = document.createRange();
    range.selectNodeContents(node);
    const has_text = node.textContent!.trim() !== "" && !["SCRIPT", "STYLE", "OPTION", "TEXTAREA"].includes(host.tagName) && !is_hidden(host);
    const rects = has_text ? [...range.getClientRects()].filter((rect) => is_in_window(rect, host)) : [];
    rects.forEach((rect) => spots.push(create_spot(node!.textContent!, host, rect, getComputedStyle(host))));
  }
  /** The first line of a field. A person can write to its end, but a placeholder is only at its start. */
  const pen = new OffscreenCanvas(1, 1).getContext("2d")!;
  const measure_field = (field: HTMLInputElement) => {
    const rect = field.getBoundingClientRect();
    const { paddingLeft, paddingTop, fontSize, font } = getComputedStyle(field);
    pen.font = font;
    const line_px = Number.parseFloat(fontSize) * 1.5;
    const line_top = field.tagName === "TEXTAREA" ? Number.parseFloat(paddingTop) : (rect.height - line_px) / 2;
    const words_px = Number.parseFloat(paddingLeft) + pen.measureText(field.placeholder).width;
    return new DOMRect(rect.left, rect.top + line_top, field.value ? field.clientWidth : words_px, line_px);
  };
  const fields = [...document.querySelectorAll<HTMLInputElement>("textarea, input:not([type=range], [type=checkbox], [type=radio], [type=hidden])")];
  for (const field of fields.filter((one) => !is_hidden(one) && is_in_window(one.getBoundingClientRect(), one))) {
    spots.push(create_spot(field.value || field.placeholder, field, measure_field(field), getComputedStyle(field, field.value ? null : "::placeholder")));
  }
  return spots;
}

/** Runs in an empty page. The spots come back with the contrast at the worst 2 percent of their pixels. */
async function _measure_spots({ picture, spots }: { picture: string; spots: TextSpot[] }): Promise<TextContrast[]> {
  const decode = (byte: number) => (byte / 255 <= 0.04045 ? byte / 255 / 12.92 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob());
  const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
  context.drawImage(image, 0, 0);
  return spots.map((spot) => {
    const { data: bytes } = context.getImageData(spot.left, spot.top, Math.max(1, spot.right - spot.left), Math.max(1, spot.bottom - spot.top));
    const contrasts = Array.from({ length: bytes.length / 4 }, (_, pixel) => {
      const luma = 0.2126 * decode(bytes[pixel * 4]!) + 0.7152 * decode(bytes[pixel * 4 + 1]!) + 0.0722 * decode(bytes[pixel * 4 + 2]!);
      return (Math.max(luma, spot.ink) + 0.05) / (Math.min(luma, spot.ink) + 0.05);
    }).sort((first, second) => first - second);
    return { ...spot, contrast: contrasts[Math.floor(contrasts.length * 0.02)]! };
  });
}

/** Without the transitions, the text is away at once. */
const _NO_TEXT = `
  *, *::before, *::after, *::placeholder { transition: none !important; color: transparent !important; caret-color: transparent !important; text-decoration-color: transparent !important }
  svg { opacity: 0 !important }`;

/**
 * Find all text in the window, hide it, and measure the pixels that were behind it.
 * bar_px is the height of a bar that covers the text at the top of the window.
 */
export async function measure_text(page: Page, meter: Page, bar_px = 0): Promise<TextContrast[]> {
  const spots = await page.evaluate(_list_spots, bar_px);
  const style = await page.addStyleTag({ content: _NO_TEXT });
  const picture = await page.screenshot({ scale: "css" });
  await style.evaluate((element) => (element as Element).remove());
  return meter.evaluate(_measure_spots, { picture: picture.toString("base64"), spots });
}

/** Texts that do not have their contrast, one line for each. A disabled control has no limit in WCAG 2. */
export function list_weak(texts: readonly TextContrast[], goal = TEXT_GOAL): string[] {
  return texts
    .filter((spot) => !spot.is_disabled && spot.contrast < goal)
    .map((spot) => `${spot.contrast.toFixed(2)}: ${spot.text} (${Math.round(spot.left)}, ${Math.round(spot.top)})`);
}
