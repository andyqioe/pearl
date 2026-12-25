/** Builds dist/system/project/: the files of the design system page. Run scripts/build.ts and the types first. */

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";
import { CARD_NAMES, Opening, read_card, type CardName } from "../guide/cards.ts";
import { CLASSIC } from "./bundle.ts";
import { read_code, read_rules } from "./guide.ts";

const _OUT = "dist/system/project";
const _GLISSE_TYPES = "node_modules/glisse/dist/index.d.ts";
/** Declarations of Pearl that the page shows. */
const _OWN_TYPES = ["film/look", "film", "parts/tone", "parts/chip", "parts/field", "parts/list", "parts/text_area", "parts/tip", "parts/toast"];

/** Files of the page, and where they come from. */
const _COPIES: Readonly<Record<string, string>> = {
  "README.md": "system/README.md",
  "tokens.json": "tokens.json",
  "components/Cover/preview.html": "system/Cover/preview.html",
  "components/lib/react.production.min.js": "node_modules/react/umd/react.production.min.js",
  "components/lib/react-dom.production.min.js": "node_modules/react-dom/umd/react-dom.production.min.js",
  "fonts": "fonts",
  "licenses": "dist/licenses",
};

/* ---- cards ---- */

/** The function of system/card.tsx that opens the card. */
const _OPENERS: Readonly<Record<Opening, string>> = {
  [Opening.NONE]: "null",
  [Opening.CLICK]: "press",
  [Opening.HOVER]: "point_at",
};

/** An open overlay needs room below its button. */
const _PLACES: Readonly<Record<Opening, string>> = {
  [Opening.NONE]: "center",
  [Opening.CLICK]: "start center",
  [Opening.HOVER]: "center",
};

function _write_entry(name: CardName): string {
  const { opening = Opening.NONE, has_film = false } = read_card(name);
  const call = has_film ? "show_film(Example)" : `show_card(Example, ${_OPENERS[opening]})`;
  return `
    import Example from ${JSON.stringify(resolve(`guide/${name}/example.tsx`))};
    import { point_at, press, show_card, show_film } from ${JSON.stringify(resolve("system/card.tsx"))};
    ${call};`;
}

async function _bundle_card(name: CardName): Promise<string> {
  const stdin = { contents: _write_entry(name), resolveDir: ".", loader: "tsx" as const };
  const { outputFiles } = await build({ ...CLASSIC, stdin, minifySyntax: true, write: false });
  return outputFiles[0]!.text;
}

async function _write_preview(name: CardName): Promise<string> {
  const { group, height, is_wide = false, opening = Opening.NONE } = read_card(name);
  return `<!-- @dsCard group="${group}" height=${height} -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${name}</title>
<style>
  /* A scroll over an open part moves the page around the card. */
  * { overscroll-behavior: auto !important; }
  .card { display: grid; place-items: ${_PLACES[opening]}; padding: 24px; }
  .card_place { ${is_wide ? "width: min(560px, 100%)" : "max-width: 100%"}; }
</style>
</head>
<body>
<div id="root"></div>
<script>
${await _bundle_card(name)}</script>
</body>
</html>
`;
}

async function _write_component(name: CardName): Promise<void> {
  const folder = `${_OUT}/components/${name}`;
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/preview.html`, await _write_preview(name));
  writeFileSync(`${folder}/README.md`, `${read_rules(name)}\n## Example\n\n\`\`\`tsx\n${read_code(name)}\`\`\`\n`);
}

/* ---- bundle ---- */

/** The first line tells the page the name of the global and the order of the components. */
function _write_bundle(): string {
  const components = CARD_NAMES.map((name) => ({ name }));
  return `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: "Pearl", components })} */\n${readFileSync("dist/pearl.js", "utf8")}`;
}

/** The page writes the tokens itself, but it does not know which theme is dark. */
function _write_styles(): string {
  const schemes = ["light", "dark"].map((theme) => `[data-theme="${theme}"] { color-scheme: ${theme}; }`);
  return `${schemes.join("\n")}\n\n${readFileSync("css/pearl.css", "utf8")}`;
}

/** The page reads all props from one file, so the declarations of Glisse and Pearl go into one, without the imports between them. */
function _write_types(): string {
  const glisse_types = `/* Glisse 1.0.2, Copyright (c) 2026 Kelvin Zhang, MIT license. */\n${readFileSync(_GLISSE_TYPES, "utf8")}`;
  const own_types = _OWN_TYPES.map((name) => readFileSync(`dist/types/${name}.d.ts`, "utf8").replace(/^import .*\n/gm, ""));
  return [glisse_types, "/* Pearl */", ...own_types].join("\n");
}

mkdirSync(`${_OUT}/components`, { recursive: true });
for (const [name, source] of Object.entries(_COPIES)) cpSync(source, `${_OUT}/${name}`, { recursive: true });
writeFileSync(`${_OUT}/components/bundle.js`, _write_bundle());
writeFileSync(`${_OUT}/components/bundle.css`, _write_styles());
writeFileSync(`${_OUT}/components/index.d.ts`, _write_types());
await Promise.all(CARD_NAMES.map(_write_component));
