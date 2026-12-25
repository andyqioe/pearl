/** Reads the guide folder. Each component has an example and a README there. */

import { readFileSync } from "node:fs";
import type { CardName } from "../guide/cards.ts";

export function read_code(name: CardName): string {
  return readFileSync(`guide/${name}/example.tsx`, "utf8");
}

export function read_rules(name: CardName): string {
  return readFileSync(`guide/${name}/README.md`, "utf8");
}

/** The first paragraph of the README. */
export function read_summary(name: CardName): string {
  return read_rules(name).split("\n\n", 1)[0]!.trim();
}
