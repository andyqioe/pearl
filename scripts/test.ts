/** Runs the tests: node scripts/test.ts [file name] [test name]. Run scripts/build.ts and scripts/site.ts first. */

import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";
import { basename } from "node:path";
import { build } from "esbuild";

const _OUT = "dist/tests";
const [_file_name = "", _test_name = "."] = process.argv.slice(2);
const _sources = globSync("tests/*.test.ts").filter((file) => file.includes(_file_name));

await build({
  entryPoints: _sources,
  outdir: _OUT,
  bundle: true,
  packages: "external",
  platform: "node",
  format: "esm",
  outExtension: { ".js": ".mjs" },
  loader: { ".glsl": "text" },
  logLevel: "warning",
});
const _files = _sources.map((file) => `${_OUT}/${basename(file, ".ts")}.mjs`);
const { status } = spawnSync(process.execPath, ["--test", `--test-name-pattern=${_test_name}`, ..._files], { stdio: "inherit" });
process.exit(status ?? 1);
