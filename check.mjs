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
    const genre = await client.callTool({
      name: "skillflare_genre",
      arguments: { motion: "wyrm" },
    });
    assert.deepEqual(JSON.parse(genre.content[0].text), Flare.build("SF2041"));
    const made = await client.callTool({
      name: "skillflare_create",
      arguments: { kind: "ultimate", motion: "meteor" },
    });
    assert.deepEqual(
      JSON.parse(made.content[0].text),
      Flare.create("ultimate", "meteor"),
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
  assert.equal(Flare.search("뇌염").length, 300);
  assert.equal(new Set(Flare.catalog.map((x) => x.code)).size, 3000);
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
test("142 skill patterns, basic and ultimate, render and round trip", () => {
  const patterns = Flare.groups.flatMap((g) => g[3].map((m) => m[0]));
  assert.equal(new Set(patterns).size, 142);
  const surface = createCanvas(96, 96),
    ctx = surface.getContext("2d");
  for (const m of patterns)
    for (const kind of ["normal", "ultimate"]) {
      const p = Flare.create(kind, m);
      assert.equal(p.layers.length, kind === "normal" ? 1 : 5);
      assert.deepEqual(recipe(JSON.parse(JSON.stringify(p))), p);
      for (const i of [0, Math.floor(p.frames / 2), p.frames - 1]) {
        ctx.clearRect(0, 0, 96, 96);
        Flare.draw(ctx, p, i / p.frames, 96);
        const faded =
          kind === "ultimate" && !Flare.bodily(m) && i === p.frames - 1;
        assert.equal(
          ctx
            .getImageData(0, 0, 96, 96)
            .data.some((x, j) => j % 4 === 3 && x > 5),
          !faded,
          kind + " " + m + " " + i,
        );
      }
    }
});
test("Travel, radial expansion, meteor fall and animated transforms", async () => {
  async function measure(p, n) {
    const c = createCanvas(256, 256).getContext("2d");
    c.drawImage(await loadImage(render(p, n).png), 0, 0);
    const a = c.getImageData(0, 0, 256, 256).data;
    let x = 0,
      y = 0,
      r = 0,
      w = 0;
    for (let i = 0; i < 65536; i++) {
      const u = i % 256,
        v = i >> 8,
        b = a[4 * i + 3];
      x += u * b;
      y += v * b;
      r += Math.hypot(u - 128, v - 128) * b;
      w += b;
    }
    return { x: x / w, y: y / w, r: r / w };
  }
  for (const [motion, k, limit] of [
    ["forward", "x", 100],
    ["radial", "r", 28],
    ["meteor", "y", 78],
  ]) {
    const a = await measure({ motion }, 0),
      b = await measure({ motion }, motion === "meteor" ? 14 : 22);
    assert(b[k] - a[k] > limit, motion + " " + (b[k] - a[k]));
  }
  const keys = Flare.track({
    id: "nova",
    keys: [
      { at: 0, x: -55 },
      { at: 1000, x: 55, alpha: 40 },
    ],
  }).keys;
  assert.equal(Flare.sample(keys, 500).x, 0);
  assert.equal(Flare.sample(keys, 500).alpha, 70);
  assert.throws(() => recipe({ keys: [{ at: 0 }, { at: 0 }] }));
  assert.equal(Flare.build("SF0123").layers[0].motion, "fall");
});
test("all 100 genre projects match their downloadable source", () => {
  assert.equal(Flare.genres.length, 20);
  assert.equal(Flare.entries.length, 100);
  assert.equal(Flare.search("소환 RPG").length, 50);
  assert.equal(Flare.search("tower defense").length, 50);
  assert.equal(Flare.build("SF2000").layers[0].motion, "spikes");
  assert.equal(Flare.build("SF3000").layers[1].motion, "safespot");
  for (const e of Flare.entries) {
    const disk = JSON.parse(
      read("examples/" + e.genre + "/" + e.motion + ".json", "utf8"),
    );
    assert.deepEqual(disk, Flare.build("SF" + (2001 + 10 * e.number)));
    assert.deepEqual(disk, Flare.example(e.motion));
    assert.deepEqual(
      disk.layers.map((l) => l.phase),
      ["cast", "attack", "finish"],
    );
  }
});
import "./battle.js";
test("Battle cues cover every motion and stay inside the active clip", () => {
  for (const [m] of Flare.motions)
    for (const kind of ["normal", "ultimate"]) {
      const p = Flare.create(kind, m),
        { core, hit, launch, mode } = Flare.cue(p);
      const [a, b] = Flare.range(core, p.frames);
      assert(a <= launch && launch <= hit && hit <= b, m);
      if (Flare.family(m) === "self") assert.equal(mode, "self");
    }
  assert.equal(Flare.cue(recipe({ visible: false })), null);
});
test("Battle frames are seekable and leave exports intact", async () => {
  const sheet = await loadImage("art/duel.png");
  const canvas = createCanvas(960, 480),
    ctx = canvas.getContext("2d");
  for (const [m, mode] of Object.entries({
    forward: "shot",
    dash: "close",
    meteor: "target",
    healing: "self",
    stone: "target",
  })) {
    const p = Flare.create("ultimate", m),
      copy = structuredClone(p),
      cue = Flare.cue(p);
    assert.equal(cue.mode, mode);
    assert.equal(Flare.cue(p, "self").mode, "self");
    function frame(n) {
      Flare.battle(ctx, sheet, p, n);
      return canvas.toBuffer("image/png");
    }
    const hit = frame(cue.hit);
    assert(!hit.equals(frame(0)));
    assert(hit.equals(frame(cue.hit)));
    assert.deepEqual(p, copy);
  }
});
test("Meteor pulses, HP, overkill, rewind and single-target isolation", () => {
  const p = Flare.create("ultimate", "meteor", "fire"),
    hit = Flare.cue(p).hit;
  const at = (n, opts) => Flare.encounter(p, n, "auto", opts);
  assert.equal(at(hit - 1).hits, 0);
  assert.deepEqual(
    at(hit).units.map((u) => u.hp),
    [800, 800, 800],
  );
  const last = at(47);
  assert.equal(last.total, 3000);
  assert.equal(last.hits, 15);
  for (const u of last.units) {
    assert.equal(u.hp, 0);
    assert.equal(new Set(u.events.map((e) => e.frame)).size, 5);
  }
  assert.deepEqual(
    at(hit).units.map((u) => u.hp),
    [800, 800, 800],
  );
  assert.equal(at(0).total, 0);
  assert.equal(at(47, { area: "single", hits: 8, damage: 500 }).hits, 2);
  assert.deepEqual(
    at(47, { area: "small", hits: 1, damage: 50 }).units.map((u) => u.hp),
    [1000, 950, 1000],
  );
  assert.equal(at(47, { count: 2, hits: 8, damage: 50 }).hits, 16);
  assert.equal(at(47, { count: 1, hits: 8, damage: 50 }).total, 400);
  assert.equal(Flare.encounter(p, 47, "self").total, 0);
});
test("Miss, hidden clip, self buff and every preset's damage bounds", () => {
  const shot = Flare.create("normal", "forward");
  assert.equal(Flare.encounter(shot, 23).hits, 1);
  shot.layers[0].heading = 90;
  assert.equal(Flare.encounter(shot, 23).hits, 0);
  shot.layers[0].visible = false;
  assert.equal(Flare.encounter(shot, 23).hits, 0);
  for (let i = 1; i <= 3000; i++) {
    const p = Flare.build("SF" + String(i).padStart(4, "0")),
      s = Flare.encounter(p, p.frames - 1);
    if (s.plan?.mode === "self") assert.equal(s.total, 0);
    assert.equal(
      s.total,
      s.units.reduce((sum, u) => sum + 1000 - u.hp, 0),
    );
    assert(s.units.every((u) => u.hp >= 0 && u.hp <= 1000));
  }
});
test("Enemy movement, contact, boss damage and rewind", () => {
  const p = Flare.create("ultimate", "meteor", "fire");
  const at = (n, extra) =>
    Flare.encounter(p, n, "auto", { scene: "boss", ...extra });
  assert.equal(Flare.opening({ scene: "boss" }), 96);
  assert.equal(Flare.opening({ scene: "dummy" }), 0);
  assert(at(-77).units[0].x < at(-96).units[0].x);
  assert.deepEqual(
    [-96, -78, -77, -60, -41, -40, -23].map((n) => at(n).hero.hp),
    [1200, 1200, 1020, 880, 880, 460, 960],
  );
  assert.equal(at(0, { recover: false }).hero.hp, 460);
  assert.deepEqual(
    at(47).units.map((u) => u.hp),
    [0, 0, 2600],
  );
  assert.equal(at(-40).hero.hp, 460);
  assert.equal(at(-96).hero.hp, 1200);
  assert.equal(at(47, { scene: "dummy" }).hero.events.length, 0);
  assert.equal(at(-35, { scene: "wave" }).hero.hp, 740);
});
test("Direct healing replaces auto recovery and clamps at max HP", () => {
  const p = Flare.create("normal", "healing", "heal"),
    hit = Flare.cue(p).hit;
  for (const scene of ["boss", "wave"])
    for (const count of [1, 2, 3]) {
      const at = (n) => Flare.encounter(p, n, "auto", { scene, count });
      assert.equal(at(hit - 1).hero.events.length, count);
      assert.equal(at(hit).hero.hp, Math.min(1200, at(hit - 1).hero.hp + 650));
      assert.equal(at(hit).hero.events.length, count + 1);
      assert.equal(at(hit).hits, 0);
      assert.equal(at(0).hero.hp, at(hit - 1).hero.hp);
    }
});
test("Boss preview renders each incoming attack and healing deterministically", async () => {
  const sheet = await loadImage("art/duel.png"),
    p = Flare.create("normal", "forward");
  const c = createCanvas(960, 480);
  function frame(n) {
    Flare.battle(c.getContext("2d"), sheet, p, n, "auto", { scene: "boss" });
    return c.toBuffer("image/png");
  }
  const hit = frame(-40);
  for (const n of [-77, -60, -49, -23, 0]) assert(!hit.equals(frame(n)));
  assert(hit.equals(frame(-40)));
});
import "./loadout.js";
import "./arena.js";
import "./arena-view.js";
test("Live arena locks warning locations, allows a dodge, and damages only once", () => {
  for (const move of ["stay", "up", "dash"]) {
    const s = Flare.arenaStart({ id: "nova" });
    for (let i = 1; i <= 106; i++)
      Flare.arenaTick(s, {
        up: move === "up" && i > 46,
        dash: move === "dash" && i === 102,
      });
    assert.equal(s.areas[0].x, 176);
    assert.equal(s.hero.hp, move === "stay" ? 880 : 1200);
    if (move === "dash") assert(s.evades > 0);
  }
});
test("Boss changes patterns at both HP thresholds", () => {
  for (const [hp, phase, types] of [
    [5601, 1, ["slam"]],
    [5600, 2, ["slam", "slam", "slam"]],
    [2800, 3, ["row", "column"]],
  ]) {
    const s = Flare.arenaStart({ id: "nova" });
    s.boss.hp = hp;
    for (let i = 0; i < 50; i++) Flare.arenaTick(s);
    assert.equal(s.phase, phase);
    assert.deepEqual(
      s.areas.map((a) => a.kind),
      types,
    );
  }
});
test("Arena skill snapshot, healing cap and cooldown, loss and retry", () => {
  const project = Flare.create("normal", "healing", "heal"),
    s = Flare.arenaStart(project);
  s.hero.hp = 1050;
  for (let i = 0; i < 60; i++) Flare.arenaTick(s, { skill: true });
  assert.equal(s.hero.hp, 1200);
  assert.equal(s.cool.skill, 163);
  assert.equal(s.boss.hp, s.boss.max);
  assert.deepEqual(s.p, project);
  for (let i = 0; i < 1400; i++) Flare.arenaTick(s);
  assert.equal(s.result, "loss");
  const frame = s.frame;
  Flare.arenaTick(s, { heal: true });
  assert.equal(s.frame, frame);
  assert.equal(Flare.arenaStart(project).hero.hp, 1200);
});
test("Movement can win a complete three-phase fight", async () => {
  const s = Flare.arenaStart({ id: "nova" }),
    phases = new Set();
  const sheet = await loadImage("art/duel.png"),
    ctx = createCanvas(960, 540).getContext("2d");
  for (let i = 0; i < 1800 && !s.result; i++) {
    Flare.arenaTick(s, {
      up: i % 120 < 60,
      down: i % 120 >= 60,
      attack: true,
      skill: true,
      heal: true,
      ult: true,
    });
    if (!phases.has(s.phase)) Flare.drawArena(ctx, s, sheet);
    phases.add(s.phase);
  }
  assert.deepEqual([...phases], [1, 2, 3]);
  assert.equal(s.result, "win");
  assert.equal(s.boss.hp, 0);
  assert(s.hero.hp > 0);
});
function trial(settings = {}, motion = "forward") {
  const shot = Flare.equip(Flare.create("normal", motion, "fire"), {
    damage: 50,
    ...settings,
  });
  const s = Flare.arenaStart({ id: "nova" }, { f: shot });
  s.next = Infinity;
  for (const [i, e] of s.enemies.slice(1).entries())
    Object.assign(e, { x: 400 + i * 115, y: s.hero.y, cast: Infinity });
  s.aim = { x: 800, y: s.hero.y };
  return s;
}
test("Collision checks the swept path, nearest intercept and real misses", () => {
  assert.equal(
    Flare.contact({ x: 0, y: 0, dx: 200, dy: 0 }, { x: 100, y: 0 }),
    63 / 200,
  );
  const s = trial({ area: "single" });
  [s.enemies[1], s.enemies[2]] = [s.enemies[2], s.enemies[1]];
  for (let i = 0; i < 16; i++) Flare.arenaTick(s, { f: true });
  assert.equal(s.stats.f.hits, 0);
  Flare.arenaTick(s);
  assert.equal(s.stats.f.damage, 50);
  assert.deepEqual(
    s.enemies.map((e) => e.hp),
    [8000, 360, 310],
  );
  assert.equal(s.sparks[0].at, s.frame);
  assert.equal(s.missiles.length, 0);
  const miss = trial();
  miss.aim = { x: 400, y: 105 };
  Flare.arenaTick(miss, { f: true });
  for (const e of miss.enemies.slice(1)) e.y = 214;

  for (let i = 0; i < 120; i++) Flare.arenaTick(miss);
  assert.equal(miss.stats.f.damage, 0);
  assert.equal(miss.missiles.length, 0);
});
test("AoE checks positions at every pulse and single target stops at KO", () => {
  const s = trial({ area: "small", hits: 3 });
  for (let i = 1; i <= 18; i++) Flare.arenaTick(s, { f: true });
  const [, a, b] = s.enemies;
  assert.equal(a.hp, 310);
  assert.equal(b.hp, 360);
  a.y = 211;
  b.x = 409;
  for (let i = 0; i < 20; i++) Flare.arenaTick(s);
  assert.equal(a.hp, 310);
  assert.equal(b.hp, 260);
  assert.deepEqual(s.stats.f, { hits: 3, damage: 150 });
  const k = trial({ area: "single", hits: 8, damage: 200 });
  for (let i = 0; i < 110; i++) Flare.arenaTick(k, { f: true });
  assert.deepEqual(k.stats.f, { hits: 2, damage: 360 });
});
test("Independent cooldowns, snapshot integrity and fan overlap limit", () => {
  const skill = Flare.create("ultimate", "fan", "nova");
  const v = Flare.equip(skill, { area: "wide", hits: 2, damage: 25 });
  const s = Flare.arenaStart(skill, { f: v, z: v, x: v, skill: v });
  skill.layers[1].color = "#000000";
  assert.notEqual(s.slots.f.core.color, skill.layers[1].color);
  Flare.arenaTick(s, { skill: true, f: true });
  Flare.arenaTick(s, { z: true, x: true });
  assert.equal(s.cool.skill, 163);
  assert.equal(s.cool.f, 163);
  assert.equal(s.cool.z, 164);
  assert.equal(s.cool.x, 164);
  for (let i = 0; i < 120; i++) Flare.arenaTick(s);
  for (const k of Flare.slotKeys) {
    assert(s.stats[k].hits > 0);
    assert(s.stats[k].hits <= 6);
  }
  assert.throws(() => Flare.equip(skill, { hits: 9 }));
  assert.throws(() => Flare.equip(skill, { damage: -1 }));
});
