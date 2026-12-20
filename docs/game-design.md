# Battle preview · 1.3

2D effects artists can inspect a cast in an offline browser editor. Select an effect, scrub to contact, adjust the layer, then compare the isolated export.

- genre2 (p. 319) and e7 (p. 97) informed the anticipation, contact and recovery poses. Self buffs leave the opponent idle.
- q2–q3 (pp. 342–343) informed the shared foot baseline and pose changes at contact. The same frame index drives both actors and the editor layers.
- Following codexguide, the prototype uses one caster and one target. Contact is timed from a representative clip, so arbitrary paths can miss the illustrated target.

In automated Chrome checks the same six-layer project produced identical sheets with Battle on and off. Frame inspection revealed that bright effects hid the caster during melee and healing. The preview now composites part of the caster back over these effects. No human playtest or game engine run was performed.

## Multi-target rehearsal · 1.4

Following genre2 (p. 319), e7 (p. 97) and q3 (p. 343), contact events drive HP, floating damage, recoil and hit counts. Target positions are fixed for one combo. Replaying events up to the requested frame makes backward seeks deterministic. A final-frame hold keeps the result readable.

Automated browser checks covered 3 × 5 meteor hits, a two-enemy single-target override, rewind, mobile layout and identical effect exports with the stage enabled or disabled. Node checks cover misses, knockouts, all 3,000 presets' HP bounds and healing. No game or human playtest was run.

## Enemy turn and recovery · 1.5

The editor uses a scripted exchange for VFX authors. Based on genre2 (p. 319), e7 (p. 97) and sp9 (p. 257), a closing enemy, ranged attacker and telegraphed boss strike use separate timings. Negative frame indices isolate enemy movement and optional healing from the export timeline. Damage and restoration are recomputed for every seek. Direct healing replaces automatic recovery.

Automated Chrome checks covered movement, damage, recovery, rewind, mode changes, mobile width and PNG parity. SkillReadability compared 16 matched 960 × 480 frames from the opening, every six frames, with effects enabled and disabled. Difference threshold 50, limits 35% screen and 5% HUD, focus rectangle (3%, 3%, 28%, 11%). The initial peak in the HP region was 28.01%. After moving the flame start below the HUD and adding a backing panel, peak screen difference was 17.74% at sample 11 and peak HUD difference 0% across all samples (first sample tied). Longest exceedance was zero. This measures sampled image differences. No human gameplay test was conducted.
