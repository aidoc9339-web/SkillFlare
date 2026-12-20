---
name: skillflare
description: Design, enhance, preview and export 2D combat spell effects, pixel game VFX, transparent sprite sheets and SkillFlare JSON recipes. Use for 스킬 이펙트, 검기, 마법진, 타격 효과 and 스프라이트 시트 with SkillFlare.
---

Work from the SkillFlare repository root containing cli.mjs. Use Node 22+ and install missing dependencies with npm ci --ignore-scripts. No API key is needed.

Search the 1,000 procedural combinations using skillflare_search or node cli.mjs search 뇌염. Use the exact SF code to retrieve the project. For example node cli.mjs render SF0123 output creates an atlas, editable recipe, Godot resource and Paper2D import bundle. For Unity copy engines/SkillFlareImporter.cs into Assets/Editor once. Read engines/README.md for imports. Never run the Unreal import from the headless Python commandlet. Do not launch a game to validate exports.

Choose a preset by intent: nova frost circle, slash crescent, fire burst, bolt lightning, heal cross, void vortex, shield barrier, comet meteor, blade crosscut or star flash. Read any existing recipe first. Keep unspecified values for edits. Use a fresh filename for variants.

Use {"frames":24,"fps":20,"layers":[{"id":"blade","tier":4,"color":"#66bbff"},{"id":"bolt","start":35,"end":75,"opacity":80}]} as a pattern. Use 1–8 layers, 8–48 frames and 6–48 fps. Each layer has a tier from 0 to 5 (일반, 고급, 희귀, 영웅, 전설, 신화), a #RRGGBB color, start and exclusive end percentages (0 ≤ start < end ≤ 100), opacity and power 0–100, particles 0–120, size 20–120, angle -180 to 180, x and y offsets -128 to 128, visible boolean, blend lighter, source-over or screen. Use integers except for size. Later entries paint over earlier entries. Old flat id/overlay recipes still load. Do not mix flat and layered formats. Aim for readable silhouettes and avoid clipping. Use smaller sizes for outward sparks.

Run node cli.mjs list or skillflare_options to discover fusion and motion IDs. For 뇌염 use fusion plasma, for 흑빙 use obsidian. Apply changes through skillflare_enhance with project, zero-based index and changes or node cli.mjs enhance old.json new.json 0 '{"tier":5,"fusion":"plasma","motion":"arc"}'. Inspect the result. Keep the original safe.

If skillflare_preview is available, pass recipe fields and a zero-based frame for inspection. Render the requested sheet with node cli.mjs render effect.json new-output-directory. Choose a new folder with an existing parent. Inspect sheet.png for clipping, contrast and timing against atlas.json. Return the paths to sheet.png, recipe.json and atlas.json. To edit interactively open index.html and import recipe.json. The optional base PNG is a Studio-only layer and must be reattached separately. Do not claim engine integration or a playtest without checking them.
