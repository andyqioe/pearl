/** What each section can do with the page. */

import type { FilmTune, Tone } from "pearl-glass";
import { createContext, useContext } from "react";

/** These functions stay the same, so a section that uses them does not render again when the film changes. */
export interface PageTools {
  change_film(change: Partial<FilmTune>): void;
  stop_film(is_stopped: boolean): void;
  notify(text: string, tone: Tone): void;
}

export const ToolsContext = createContext<PageTools | null>(null);
export const TuneContext = createContext<FilmTune | null>(null);

export function use_tools(): PageTools {
  return useContext(ToolsContext)!;
}

export function use_tune(): FilmTune {
  return useContext(TuneContext)!;
}

/** The browser can refuse the copy, so the message tells what happened. */
export async function copy_text(text: string, notice: string, notify: PageTools["notify"]): Promise<void> {
  const is_copied = await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (is_copied) return notify(notice, "success");
  notify("The browser did not allow the copy.", "warning");
}
