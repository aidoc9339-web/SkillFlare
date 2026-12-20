import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { render, all, recipe } from "./render.mjs";
const [cmd, arg, dir] = process.argv.slice(2);
if (cmd === "list") console.table(all);
else if (cmd === "render" && arg && dir) {
  const p = recipe(
    arg.endsWith(".json")
      ? JSON.parse(readFileSync(arg, "utf8").replace(/^\uFEFF/, ""))
      : { id: arg },
  );
  const { png, manifest } = render(p);
  mkdirSync(dir); // New directory only. Preserve earlier exports.
  for (const [name, data] of [
    ["sheet.png", png],
    ["recipe.json", JSON.stringify(p, null, 2)],
    ["atlas.json", JSON.stringify(manifest, null, 2)],
  ])
    writeFileSync(join(dir, name), data, { flag: "wx" });
  console.log(resolve(dir));
} else {
  console.log(
    "node cli.mjs list | node cli.mjs render <preset or file.json> <new folder>",
  );
  process.exitCode = cmd === "--help" ? 0 : 1;
}
