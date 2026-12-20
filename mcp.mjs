import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { render, all } from "./render.mjs";
const server = new McpServer({ name: "skillflare", version: "1.4.0" });
const number = (lo, hi) => z.number().int().min(lo).max(hi).optional();
const id = z.enum(all.map((a) => a[0]));
const kind = z.enum(["normal", "ultimate"]);
const extra = {
  phase: z
    .enum(["cast", "attack", "echo", "finish", "aura", "state"])
    .optional(),
  keys: z
    .array(
      z.object({
        at: z.number().int().min(0).max(1000),
        x: number(-128, 128),
        y: number(-128, 128),
        scale: number(1, 300),
        turn: number(-1080, 1080),
        alpha: number(0, 100),
        ease: z.enum(["linear", "smooth", "hold"]).optional(),
      }),
    )
    .max(48)
    .optional(),
  fusion: z.enum(["none", ...Flare.fusions.map((x) => x[0])]).optional(),
  motion: z.enum(Flare.motions.map((x) => x[0])).optional(),
  heading: number(-180, 180),
  reach: number(10, 104),
  shots: number(2, 16),
  spread: number(10, 180),
  trail: number(0, 100),
  tier: number(0, 5),
  end: number(1, 100),
  opacity: number(0, 100),
  x: number(-128, 128),
  y: number(-128, 128),
  visible: z.boolean().optional(),
  blend: z.enum(["lighter", "screen", "source-over"]).optional(),
};
const layer = z.object({
  id,
  ...extra,
  start: number(0, 99),
  particles: number(0, 120),
  power: number(0, 100),
  size: z.number().min(20).max(120).optional(),
  angle: number(-180, 180),
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
});
server.registerTool(
  "skillflare_preview",
  {
    description:
      "Preview one zero-based transparent VFX frame and return editable JSON. Use the project CLI for a full sheet.",
    inputSchema: {
      overlay: z.enum(all.map((a) => a[0])).optional(),
      tint: z
        .string()
        .regex(/^#[0-9a-f]{6}$/i)
        .optional(),
      delay: number(0, 60),
      id: id.optional(),
      ...extra,
      kind: kind.optional(),
      layers: z.array(layer).min(1).max(8).optional(),
      color: z
        .string()
        .regex(/^#[0-9a-f]{6}$/i)
        .optional(),
      particles: number(0, 120),
      angle: number(-180, 180),
      start: number(0, 99),
      size: z.number().min(20).max(120).optional(),
      power: number(0, 100),
      fps: number(6, 48),
      frames: number(8, 48),
      frame: number(0, 47),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  (args) => {
    const { png, manifest } = render(
      args,
      args.frame ?? Math.floor((args.frames ?? 24) / 2),
    );
    return {
      content: [
        { type: "text", text: JSON.stringify(manifest.recipe) },
        { type: "image", mimeType: "image/png", data: png.toString("base64") },
      ],
    };
  },
);
const text = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
});
server.registerTool(
  "skillflare_options",
  {
    description:
      "List available effect IDs, fusions, ranks and motions in Korean and English.",
    inputSchema: {},
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  () =>
    text({
      effects: all,
      fusions: Flare.fusions,
      ranks: Flare.tiers,
      motions: Flare.motions,
      groups: Flare.groups,
    }),
);
server.registerTool(
  "skillflare_enhance",
  {
    description:
      "Modify one zero-based layer and return the new project without writing files.",
    inputSchema: {
      project: z.object({
        kind: kind.optional(),
        layers: z.array(layer).min(1).max(8),
        fps: number(6, 48),
        frames: number(8, 48),
      }),
      index: z.number().int().min(0).max(7),
      changes: layer.partial(),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  ({ project, index, changes }) => text(Flare.enhance(project, index, changes)),
);
server.registerTool(
  "skillflare_search",
  {
    description:
      "Find SkillFlare presets by code, English/Korean keyword or effect. Exact codes also return an editable project.",
    inputSchema: {
      query: z.string().max(120),
      offset: number(0, Flare.catalog.length - 1),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  ({ query, offset = 0 }) => {
    const matches = Flare.search(query);
    return text({
      count: matches.length,
      items: matches.slice(offset, offset + 20),
      project: matches.length === 1 ? Flare.build(matches[0].code) : undefined,
    });
  },
);
server.registerTool(
  "skillflare_create",
  {
    description:
      "Build a normal or ultimate ability, self buff or status effect as editable layers.",
    inputSchema: {
      kind,
      motion: z.enum(Flare.motions.map((x) => x[0])),
      id: id.optional(),
      fusion: extra.fusion,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  ({ kind, motion, id, fusion }) =>
    text(Flare.create(kind, motion, id, fusion)),
);
server.registerTool(
  "skillflare_genre",
  {
    description:
      "Get an editable genre example by motion ID. Omit motion to list all 20 genres and 100 examples.",
    inputSchema: {
      motion: z.enum(Flare.entries.map((e) => e.motion)).optional(),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  ({ motion }) => text(motion ? Flare.example(motion) : Flare.genres),
);
await server.connect(new StdioServerTransport());
