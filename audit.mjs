import { createHash } from "node:crypto";
import { createCanvas } from "@napi-rs/canvas";
import { draw, recipe } from "./render.mjs";
import assert from "node:assert/strict";
const { catalog, build } = Flare;
const hashes = new Set(),
  canvas = createCanvas(64, 64),
  ctx = canvas.getContext("2d");
const [from, to] = process.argv.slice(2).map(Number);
const sample = catalog.slice(from, to);
for (const { code } of sample) {
  const p = build(code),
    hash = createHash("sha256");
  assert.deepEqual(recipe(p), p);
  for (let i = 0; i < p.frames; i++) {
    ctx.clearRect(0, 0, 64, 64);
    draw(ctx, p, i / p.frames, 64);
    const data = ctx.getImageData(0, 0, 64, 64).data;
    assert(
      data.some((x, j) => j % 4 === 3 && x > 80),
      code + " empty frame " + i,
    );
    hash.update(data);
  }
  const digest = hash.digest("hex");
  assert(!hashes.has(digest), "Duplicate animation " + code);
  hashes.add(digest);
  if (to) console.log(digest);
  if (hashes.size % 100 === 0) console.log(hashes.size + " checked");
}
assert.equal(hashes.size, sample.length);
if (!to) assert.equal(hashes.size, 2000);
console.log("OK:", hashes.size, "distinct 32-frame previews, 64x64");
