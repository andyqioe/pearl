/** Settings and plugins of esbuild that the build scripts share. */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { BuildOptions, Plugin } from "esbuild";
import { CARD_NAMES } from "../guide/cards.ts";
import { read_code, read_summary } from "./guide.ts";

/** Glisse asks here what a canvas shows. The answer is the number of the frame, so it draws all glass again in each frame. */
const _FRAME_ANSWER = "shot ?? media.currentTime : frame;";
/** The film puts the look of each picture on its canvas. With this answer the glass rests until the next picture. */
const _PICTURE_ANSWER = "shot ?? media.currentTime : media.film_look ?? frame;";

function _change_glisse(code: string): string {
  const has_answer = code.split(_FRAME_ANSWER).length === 2;
  if (!has_answer) throw new Error("This version of Glisse is new to Pearl. Find the line that tells what a canvas shows.");
  return code.replace(_FRAME_ANSWER, _PICTURE_ANSWER);
}

const _GLISSE_PLUGIN: Plugin = {
  name: "glisse",
  setup(build) {
    build.onLoad({ filter: /[\\/]glisse[\\/]dist[\\/]index\.js$/ }, ({ path }) => ({ contents: _change_glisse(readFileSync(path, "utf8")) }));
  },
};

export const SHARED: BuildOptions = {
  bundle: true,
  target: "es2022",
  loader: { ".glsl": "text" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [_GLISSE_PLUGIN],
  legalComments: "none",
  logLevel: "warning",
};

/** A classic script has no imports, so these packages come from globals of the page. */
const _GLOBALS: Readonly<Record<string, string>> = {
  "react": "module.exports = window.React;",
  "react-dom": "module.exports = window.ReactDOM;",
  "react-dom/client": "module.exports = window.ReactDOM;",
  "react/jsx-runtime": `
    const { createElement, Fragment } = window.React;
    const jsx = (type, props, key) => createElement(type, key === undefined ? props : { ...props, key });
    module.exports = { jsx, jsxs: jsx, Fragment };`,
  "pearl-glass": "module.exports = window.Pearl;",
};

export const GLOBALS_PLUGIN: Plugin = {
  name: "globals",
  setup(build) {
    build.onResolve({ filter: /^(react|react-dom|react-dom\/client|react\/jsx-runtime|pearl-glass)$/ }, ({ path }) => ({ path, namespace: "globals" }));
    build.onLoad({ filter: /.*/, namespace: "globals" }, ({ path }) => ({ contents: _GLOBALS[path]! }));
  },
};

/** A classic script that takes React and Pearl from the page. JSX becomes React.createElement, which stays readable. */
export const CLASSIC: BuildOptions = {
  ...SHARED,
  format: "iife",
  jsx: "transform",
  tsconfigRaw: { compilerOptions: { jsx: "react" } },
  plugins: [_GLISSE_PLUGIN, GLOBALS_PLUGIN],
};

function _write_lessons(): string {
  const imports = CARD_NAMES.map((name) => `import ${name} from ${JSON.stringify(resolve(`guide/${name}/example.tsx`))};`);
  const lessons = CARD_NAMES.map((name) => `${name}: { summary: ${JSON.stringify(read_summary(name))}, code: ${JSON.stringify(read_code(name))}, Example: ${name} },`);
  return `${imports.join("\n")}\nexport const LESSONS = {\n${lessons.join("\n")}\n};`;
}

/** Makes the module "pearl:guide" (see site/guide.d.ts). */
export const GUIDE_PLUGIN: Plugin = {
  name: "guide",
  setup(build) {
    build.onResolve({ filter: /^pearl:guide$/ }, ({ path }) => ({ path, namespace: "guide" }));
    build.onLoad({ filter: /.*/, namespace: "guide" }, () => ({ contents: _write_lessons(), resolveDir: "." }));
  },
};
