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
    const options = await client.callTool({
      name: "skillflare_options",
      arguments: {},
    });
    assert.equal(JSON.parse(options.content[0].text).fusions.length, 10);
    const change = await client.callTool({
      name: "skillflare_enhance",
      arguments: {
        project: { layers: [{ id: "nova" }, { id: "bolt" }] },
        index: 1,
        changes: { tier: 3, fusion: "rift" },
      },
    });
    assert.equal(JSON.parse(change.content[0].text).layers[1].fusion, "rift");
    const search = await client.callTool({
      name: "skillflare_search",
      arguments: { query: "SF0123" },
    });
    assert.deepEqual(
      JSON.parse(search.content[0].text).project,
      Flare.build("SF0123"),
    );
    const result = await client.callTool({
      name: "skillflare_preview",
      arguments: { id: "blade", color: "#ff0055", frame: 3 },
    });
    assert.equal(JSON.parse(result.content[0].text).layers[0].color, "#ff0055");
    assert.deepEqual(
      Buffer.from(result.content[1].data, "base64"),
      render({ id: "blade", color: "#ff0055" }, 3).png,
    );
    const args = {
      layers: [
        { id: "fire", tier: 5 },
        { id: "star", start: 24, opacity: 70, blend: "screen" },
      ],
      frame: 10,
    };
    const multi = await client.callTool({
      name: "skillflare_preview",
      arguments: args,
    });
    assert.deepEqual(
      Buffer.from(multi.content[1].data, "base64"),
      render(args, 10).png,
    );
  } finally {
    await client.close();
  }
});
test("six distinct ranks and bounded timeline", () => {
  assert.equal(
    new Set(
      Array.from({ length: 6 }, (_, tier) =>
        render({ id: "slash", tier }, 10).png.toString("base64"),
      ),
    ).size,
    6,
  );
  for (const v of [
    { layers: [] },
    { layers: Array(9).fill({ id: "bolt" }) },
    { tier: 6 },
    { start: 30, end: 30 },
    { opacity: -1 },
  ])
    assert.throws(() => recipe(v));
  const empty = render({ visible: false }, 0).png;
  const v = {
    layers: [
      { id: "heal", start: 25, end: 50 },
      { id: "nova", visible: false },
    ],
  };
  for (let i of [0, 5, 12, 23]) assert.deepEqual(render(v, i).png, empty);
  for (let i of [6, 11]) assert.notDeepEqual(render(v, i).png, empty);
  assert.notDeepEqual(render({ id: "fire", start: 99 }, 23).png, empty);
  assert.deepEqual(render({ opacity: 0 }, 0).png, empty);
  const old = { id: "blade", overlay: "bolt", delay: 30 };
  assert.deepEqual(recipe(recipe(old)), recipe(old));
  const layers = [
    { id: "nova", blend: "source-over" },
    { id: "fire", blend: "source-over", opacity: 85 },
  ];
  assert.notDeepEqual(
    render({ layers }, 6).png,
    render({ layers: [...layers].reverse() }, 6).png,
  );
});
test("catalog search, legacy settings, and engine descriptors", async () => {
  const { adapters } = await import("./engines/export.mjs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { mkdtempSync, rmSync } = await import("node:fs");
  assert.equal(Flare.search("뇌염").length, 100);
  assert.equal(new Set(Flare.catalog.map((x) => x.code)).size, 1000);
  const temp = mkdtempSync(join(tmpdir(), "skillflare-test-"));
  try {
    const p = Flare.build("SF1000");
    const { manifest } = render(p);
    adapters(temp, manifest);
    const ue = JSON.parse(read(join(temp, "Effect.paper2dsprites"), "utf8"));
    assert.equal(ue.frames.length, 32);
    assert.deepEqual(ue.frames[31].frame, { x: 256, y: 1280, w: 256, h: 256 });
    assert.equal(
      read(join(temp, "Effect.tres"), "utf8").match(/region = Rect2/g).length,
      32,
    );
  } finally {
    rmSync(temp, { recursive: true });
  }
});
