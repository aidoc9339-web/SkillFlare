import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { render, all } from "./render.mjs";
const server = new McpServer({ name: "skillflare", version: "0.1.0" });
const number = (lo, hi) => z.number().int().min(lo).max(hi).optional();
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
      id: z.enum(all.map((a) => a[0])),
      color: z
        .string()
        .regex(/^#[0-9a-f]{6}$/i)
        .optional(),
      particles: number(0, 120),
      angle: number(-180, 180),
      start: number(0, 60),
      size: number(40, 120),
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
await server.connect(new StdioServerTransport());
