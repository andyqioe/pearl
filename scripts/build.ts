/** Builds dist/: index.js (module), pearl.js (classic script), pearl.css, the fonts, the licenses and the types of Glisse. Emit the types of Pearl first. */

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { CLASSIC, SHARED } from "./bundle.ts";
import { write_tokens, type TokenFile } from "./tokens.ts";

const _NOTICE = "/*! Pearl liquid glass, Copyright (c) 2026 andyqioe, MIT license. It contains Glisse 1.0.2, Copyright (c) 2026 Kelvin Zhang, MIT license. The license texts are in the folder licenses. */";

/** The package has Glisse inside, so its types must be there too. */
function _add_glisse_types(): void {
  const types = readFileSync("dist/types/index.d.ts", "utf8");
  writeFileSync("dist/types/index.d.ts", types.replaceAll('"glisse"', '"./glisse"'));
  cpSync("node_modules/glisse/dist/index.d.ts", "dist/types/glisse.d.ts");
}

mkdirSync("dist", { recursive: true });
const tokens = JSON.parse(readFileSync("tokens.json", "utf8")) as TokenFile;
writeFileSync("dist/pearl.css", `${write_tokens(tokens)}\n${readFileSync("css/pearl.css", "utf8")}`);
cpSync("fonts", "dist/fonts", { recursive: true });
cpSync("licenses", "dist/licenses", { recursive: true });
cpSync("LICENSE", "dist/licenses/pearl-MIT.txt");
_add_glisse_types();
await Promise.all([
  build({ ...SHARED, entryPoints: ["src/index.ts"], format: "esm", jsx: "automatic", external: ["react", "react-dom"], banner: { js: `"use client";\n${_NOTICE}` }, outfile: "dist/index.js" }),
  build({ ...CLASSIC, entryPoints: ["src/index.ts"], globalName: "Pearl", minify: true, banner: { js: _NOTICE }, outfile: "dist/pearl.js" }),
]);
