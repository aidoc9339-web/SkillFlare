import { adapters } from "./engines/export.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { render, all, recipe } from "./render.mjs";
const [cmd, arg, dir, index, patch] = process.argv.slice(2);
if (cmd === "genres")
  console.table(
    Flare.entries.map(({ genre, motion, ko, en, number }) => ({
      genre,
      motion,
      ko,
      en,
      example: "SF" + (2001 + number * 10),
    })),
  );
else if (cmd === "example") {
  writeFileSync(dir, JSON.stringify(Flare.example(arg), null, 2), {
    flag: "wx",
  });
} else if (cmd === "create") {
  if (!index || !["normal", "ultimate"].includes(arg))
    throw Error(
      "node cli.mjs create normal|ultimate motion output.json [base]",
    );
  writeFileSync(index, JSON.stringify(Flare.create(arg, dir, patch), null, 2), {
    flag: "wx",
  });
} else if (cmd === "search")
  console.table(Flare.search(process.argv.slice(3).join(" ")));
else if (cmd === "list") {
  for (const rows of [all, Flare.fusions, Flare.motions]) console.table(rows);
} else if (cmd === "enhance") {
  const p = Flare.enhance(
    JSON.parse(readFileSync(arg, "utf8").replace(/^\uFEFF/, "")),
    Number(index),
    JSON.parse(patch),
  );
  writeFileSync(dir, JSON.stringify(p, null, 2), { flag: "wx" });
} else if (cmd === "config") {
  const args = [new URL("./mcp.mjs", import.meta.url)];
  const command = process.execPath;
  const { fileURLToPath } = await import("node:url");
  const paths = args.map((x) => fileURLToPath(x));
  console.log(
    JSON.stringify(
      { mcpServers: { skillflare: { command, args: paths } } },
      null,
      2,
    ),
  );
  console.log(
    "[mcp_servers.skillflare]\ncommand = " +
      JSON.stringify(command) +
      "\nargs = " +
      JSON.stringify(paths),
  );
} else if (cmd === "render" && arg && dir) {
  const p = recipe(
    arg.endsWith(".json")
      ? JSON.parse(readFileSync(arg, "utf8").replace(/^\uFEFF/, ""))
      : /^sf\d{4}$/i.test(arg)
        ? Flare.build(arg.toUpperCase())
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
  adapters(dir, manifest);
  console.log(resolve(dir));
} else {
  console.log(
    "node cli.mjs genres | example motion file.json | create normal|ultimate motion output.json [base] | search query | list | config | enhance input.json new.json index patchJSON | node cli.mjs render <preset or file.json> <new folder>",
  );
  process.exitCode = cmd === "--help" ? 0 : 1;
}
