/** Builds dist/site/: the showcase page, with React and Pearl beside it. Run scripts/build.ts first. */

import { cpSync, mkdirSync } from "node:fs";
import { build } from "esbuild";
import { CLASSIC, GUIDE_PLUGIN } from "./bundle.ts";

const _OUT = "dist/site";
/** Files of the page, and where they come from. */
const _COPIES: Readonly<Record<string, string>> = {
  "index.html": "site/index.html",
  "site.css": "site/site.css",
  "pass": "site/pass",
  "pearl/pearl.js": "dist/pearl.js",
  "pearl/pearl.css": "dist/pearl.css",
  "pearl/fonts": "fonts",
  "pearl/licenses": "dist/licenses",
  "pearl/react.js": "node_modules/react/umd/react.production.min.js",
  "pearl/react-dom.js": "node_modules/react-dom/umd/react-dom.production.min.js",
};

mkdirSync(_OUT, { recursive: true });
for (const [name, source] of Object.entries(_COPIES)) cpSync(source, `${_OUT}/${name}`, { recursive: true });
await build({ ...CLASSIC, plugins: [...CLASSIC.plugins!, GUIDE_PLUGIN], entryPoints: ["site/main.tsx"], outfile: `${_OUT}/site.js` });
