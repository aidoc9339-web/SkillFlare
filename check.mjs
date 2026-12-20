import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { render, all, recipe } from "./render.mjs";
import { loadImage, createCanvas } from "@napi-rs/canvas";
import { readFileSync as read } from "node:fs";
test("10 animated effects, transparent edges and deterministic output", async () => {
  assert.equal(all.length, 10);
  for (const [id] of all) {
    const { png, manifest } = render({ id });
    const img = await loadImage(png);
    assert.deepEqual(
      [img.width, img.height, manifest.frames.length],
      [1536, 1024, 24],
    );
    const c = createCanvas(1536, 1024).getContext("2d");
    c.drawImage(img, 0, 0);
    const data = (i) => c.getImageData(0, i * 256, 256, 256).data;
    const d = data(0);
    assert.equal(d[3], 0);
    assert(d.some((v, i) => i % 4 === 3 && v > 150));
    assert.notDeepEqual(d, data(2), id);
    assert.deepEqual(render({ id }, 2).png, render({ id }, 2).png);
  }
});
test("input and boundary checks", () => {
  for (const x of [
    { color: "red" },
    { frames: 49 },
    { particles: -2 },
    { fps: 1 },
    { id: "unknown" },
  ])
    assert.throws(() => recipe(x));
  assert.throws(() => render({ frames: 8 }, 8));
  assert.equal(render({ frames: 8 }).manifest.frames.at(-1).x, 256);
  assert.deepEqual(
    read(".agents/skills/skillflare/SKILL.md"),
    read(".claude/skills/skillflare/SKILL.md"),
  );
});
test("real stdio MCP round trip", async () => {
  const client = new Client({ name: "test", version: "1" });
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args: ["mcp.mjs"] }),
  );
  try {
    const result = await client.callTool({
      name: "skillflare_preview",
      arguments: { id: "blade", color: "#ff0055", frame: 3 },
    });
    assert.equal(JSON.parse(result.content[0].text).color, "#ff0055");
    assert.deepEqual(
      Buffer.from(result.content[1].data, "base64"),
      render({ id: "blade", color: "#ff0055" }, 3).png,
    );
  } finally {
    await client.close();
  }
});
