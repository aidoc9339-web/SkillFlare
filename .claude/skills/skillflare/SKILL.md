---
name: skillflare
description: Design, enhance, preview and export 2D combat spell effects, pixel game VFX, transparent sprite sheets and SkillFlare JSON recipes. Use for 스킬 이펙트, 검기, 마법진, 타격 효과 and 스프라이트 시트 with SkillFlare.
---

Work from the SkillFlare repository root containing cli.mjs. Use Node 22+ and install missing dependencies with npm ci --ignore-scripts. No API key is needed.

Choose a preset by intent: nova frost circle, slash crescent, fire burst, bolt lightning, heal cross, void vortex, shield barrier, comet meteor, blade crosscut or star flash. Read any existing recipe first. Keep unspecified values for edits. Use a fresh filename for variants.

Write a JSON object like {"id":"blade","color":"#66bbff","power":88,"particles":75,"size":92,"angle":0,"frames":24,"fps":20,"start":0}. Integer limits: power (glow) 0–100, particles 0–120, size percent 40–120, angle degrees -180–180, frames 8–48, fps 6–48, start (delay percent) 0–60. Color is #RRGGBB. To stack a second effect include "overlay":"bolt","tint":"#ffeeaa","delay":30 in the same recipe. The second layer uses a preset ID, an independent color and a delay percent from 0 to 60. Aim for readable silhouettes and avoid clipping. Use smaller sizes for outward sparks.

If skillflare_preview is available, pass recipe fields and a zero-based frame for inspection. Render the requested sheet with node cli.mjs render effect.json new-output-directory. Choose a new folder with an existing parent. Inspect sheet.png for clipping, contrast and timing against atlas.json. Return the paths to sheet.png, recipe.json and atlas.json. To edit interactively open index.html and import recipe.json. The optional base PNG is a Studio-only layer and must be reattached separately. Do not claim engine integration or a playtest without checking them.
