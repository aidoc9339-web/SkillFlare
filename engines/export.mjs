import { writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";
export function adapters(dir, { frames, recipe }) {
  const save = (file, text) =>
    writeFileSync(join(dir, file), text, { flag: "wx" });
  save(
    "Effect.paper2dsprites",
    JSON.stringify(
      {
        meta: {
          app: "SkillFlare",
          image: "sheet.png",
          scale: "1",
          size: { w: 1536, h: 256 * Math.ceil(frames.length / 6) },
        },
        frames: frames.map(({ index, x, y, w, h }) => ({
          filename: "SF_" + String(index).padStart(3, "0"),
          frame: { x, y, w, h },
          rotated: false,
          trimmed: false,
          spriteSourceSize: { x: 0, y: 0, w, h },
          sourceSize: { w, h },
          pivot: { x: 0.5, y: 0.5 },
        })),
      },
      null,
      2,
    ),
  );
  copyFileSync(new URL("unreal.py", import.meta.url), join(dir, "unreal.py"));
  save(
    "Effect.tres",
    [
      '[gd_resource type="SpriteFrames" format=3]',
      '[ext_resource type="Texture2D" path="sheet.png" id="1_tex"]',
      ...frames.map(
        ({ index, x, y, w, h }) =>
          '[sub_resource type="AtlasTexture" id="Atlas_' +
          index +
          '"]\natlas = ExtResource("1_tex")\nregion = Rect2(' +
          [x, y, w, h].join(", ") +
          ")",
      ),
      "[resource]",
      'animations = [{"frames": [' +
        frames
          .map(
            (f) =>
              '{"duration": 1.0, "texture": SubResource("Atlas_' +
              f.index +
              '")}',
          )
          .join(", ") +
        '], "loop": true, "name": &"default", "speed": ' +
        recipe.fps +
        ".0}]",
    ].join("\n\n") + "\n",
  );
}
