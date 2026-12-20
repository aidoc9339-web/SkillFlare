import "./engine.js";
import "./skills.js";
import "./genres.js";
import "./catalog.js";
import { createCanvas } from "@napi-rs/canvas";
export const { recipe, all, draw } = globalThis.Flare;
export function render(input, frame = null) {
  const p = recipe(input),
    s = 256,
    cols = frame === null ? 6 : 1;
  if (
    frame !== null &&
    (!Number.isInteger(frame) || frame < 0 || frame >= p.frames)
  )
    throw Error("Invalid frame index");
  const total = frame === null ? p.frames : 1;
  const sheet = createCanvas(s * cols, s * Math.ceil(total / cols)),
    c = sheet.getContext("2d");
  const frames = [];
  for (let i = 0; i < total; i++) {
    const tile = createCanvas(s, s),
      x = (i % cols) * s,
      y = Math.floor(i / cols) * s;
    draw(tile.getContext("2d"), p, (frame ?? i) / p.frames, s);
    c.drawImage(tile, x, y);
    frames.push({
      index: frame ?? i,
      x,
      y,
      w: s,
      h: s,
      durationMs: 1000 / p.fps,
    });
  }
  return { png: sheet.toBuffer("image/png"), manifest: { recipe: p, frames } };
}