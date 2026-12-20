(function (F) {
  const slots = ["skill", "f", "z", "x"];
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function equip(project, settings = {}) {
    const p = F.recipe(project);
    const {
      area = "auto",
      hits = 0,
      damage = 0,
      mode = "auto",
      name = "",
    } = settings;
    if (
      !["auto", "single", "small", "wide"].includes(area) ||
      !["auto", "shot", "close", "target", "self"].includes(mode) ||
      !Number.isInteger(hits) ||
      hits < 0 ||
      hits > 8 ||
      !Number.isInteger(damage) ||
      damage < 0 ||
      damage > 1000 ||
      typeof name !== "string"
    )
      throw Error("Invalid skill settings");
    const cue = F.cue(p, mode);
    if (!cue) throw Error("No visible effect");
    return { p, area, hits, damage, mode, name: name.trim().slice(0, 20) };
  }
  function buildSlot(entry) {
    const { p, mode, area, damage, hits } = entry;
    const { core, mode: type, hit } = F.cue(p, mode);
    const m = core.motion,
      ult = p.kind === "ultimate";
    const count =
      type === "self"
        ? 1
        : hits ||
          (ult
            ? 5
            : [
                  "rain",
                  "salvo",
                  "beam",
                  "barrage",
                  "poison",
                  "burn",
                  "spin",
                ].includes(m)
              ? 3
              : 1);
    const radius =
      area === "single"
        ? 0
        : area === "small"
          ? 100
          : area === "wide"
            ? 225
            : type === "close"
              ? 145
              : type === "shot" && !ult
                ? 0
                : ult
                  ? 225
                  : 145;
    const value = damage || Math.round((ult ? 530 : 410) / count);
    // Arena travel replaces sprite-sheet displacement. Keep authored effects on
    // their launch, moving and contact anchors instead of replaying the flight twice.
    function anchored(list, travels = false) {
      if (type !== "shot" || !list.length) return null;
      const layers = list.map((l) => ({
        ...l,
        start: 0,
        end: 100,
        x: 0,
        y: 0,
        motion: travels ? "still" : l.motion,
      }));
      return { ...p, layers };
    }
    const wind = anchored(
      p.layers.filter((l) => l.phase === "cast" && l !== core),
    );
    const orb = anchored(
      p.layers.filter(
        (l) => l === core || !["cast", "finish"].includes(l.phase),
      ),
      true,
    );
    const burst =
      anchored(p.layers.filter((l) => l.phase === "finish" && l !== core)) ||
      orb;
    return {
      ...entry,
      wind,
      burst,
      type,
      core,
      orb,
      radius,
      count,
      value,
      hit,
      delay: Math.round((55 * hit) / p.frames),
    };
  }
  // Earliest intersection on a movement segment, including overlapping starts.
  function contact(q, e) {
    const x = q.x - e.x,
      y = q.y - e.y,
      r = e.boss ? 58 : 37;
    const a = q.dx * q.dx + q.dy * q.dy,
      b = x * q.dx + y * q.dy,
      c = x * x + y * y - r * r;
    if (c <= 0) return 0;
    const d = b * b - a * c;
    if (!a || d < 0) return Infinity;
    const t = (-b - Math.sqrt(d)) / a;
    return t >= 0 && t <= 1 ? t : Infinity;
  }
  function castSlot(s, k) {
    const slot = s.slots[k],
      { core, type, p, delay } = slot,
      h = s.hero,
      t = s.frame;
    const target =
      s.aim ||
      (type === "shot"
        ? s.enemies
            .filter((e) => e.hp)
            .sort((a, b) => distance(h, a) - distance(h, b))[0]
        : s.boss);
    const origin = type === "self" || type === "close" ? h : target;
    const cast = { slot, k, counts: new Map() };
    h.cast = t + 16;
    if (type === "shot") {
      if (slot.wind)
        s.fx.push({
          p: slot.wind,
          kind: "wind",
          x: h.x,
          y: h.y,
          at: t,
          hit: Infinity,
          end: t + 18,
        });
      const fan = core.motion === "fan",
        parallel = core.motion === "parallel",
        salvo = core.motion === "salvo",
        spread = fan || parallel || salvo ? core.shots : 1;
      const angle =
        Math.atan2(target.y - h.y, target.x - h.x) +
        (core.heading * Math.PI) / 180;
      h.face = Math.cos(angle) < 0 ? -1 : 1;
      for (let i = 0; i < spread; i++) {
        const dir =
          angle +
          (fan ? (core.spread * (i / (spread - 1) - 0.5) * Math.PI) / 180 : 0);
        s.missiles.push({
          x:
            h.x -
            Math.sin(angle) * (parallel ? (i - (spread - 1) / 2) * 18 : 0),
          y:
            h.y +
            Math.cos(angle) * (parallel ? (i - (spread - 1) / 2) * 18 : 0),
          dx: Math.cos(dir) * 11,
          dy: Math.sin(dir) * 11,
          cast,
          at: t + (salvo ? i * 4 : 0),
          seek: core.motion === "seek" && !s.aim ? target : null,
        });
      }
    } else {
      s.fx.push({
        p,
        kind: k,
        cast,
        x: origin.x,
        y: origin.y,
        self: type === "self",
        healing:
          core.motion === "healing" ||
          (core.id === "heal" && core.motion === "still"),
        at: t,
        end: t + 55,
        hit: t + delay,
        value: slot.value,
      });
    }
  }
  function advance(s, hurt) {
    const t = s.frame;
    s.missiles = s.missiles.filter((q) => {
      if (q.at > t) return true;
      if (q.seek?.hp) {
        const a = Math.atan2(q.seek.y - q.y, q.seek.x - q.x);
        q.dx = Math.cos(a) * 11;
        q.dy = Math.sin(a) * 11;
      }
      let first = Infinity,
        victim;
      for (const e of s.enemies) {
        if (!e.hp) continue;
        const d = contact(q, e);
        if (d < first) {
          first = d;
          victim = e;
        }
      }
      q.x += q.dx * Math.min(1, first);
      q.y += q.dy * Math.min(1, first);
      if (victim) {
        const { slot } = q.cast;
        s.pulses.push({ cast: q.cast, x: q.x, y: q.y, at: t, victim });
        if (!q.cast.exploded) {
          q.cast.exploded = true;
          s.fx.push({
            p: slot.burst,
            kind: "impact",
            x: q.x,
            y: q.y,
            at: t,
            end: t + 32,
            hit: t,
          });
        }
        return false;
      }
      return (
        t - q.at < 110 && q.x >= 0 && q.x <= 960 && q.y >= 100 && q.y <= 540
      );
    });
    s.sparks = s.sparks.filter((e) => t - e.at < 12);
    s.pulses = s.pulses.filter((field) => {
      const { cast, at, victim } = field,
        { slot, counts } = cast;
      if ((t - at) % 10) return true;
      let targets = s.enemies.filter(
        (e) => e.hp && distance(field, e) <= (slot.radius || 65),
      );
      if (!slot.radius) {
        if (t === at)
          field.lock =
            victim ||
            targets.sort((a, b) => distance(a, field) - distance(b, field))[0];
        targets = field.lock?.hp ? [field.lock] : [];
        if (field.lock) {
          field.x = field.lock.x;
          field.y = field.lock.y;
        }
      }
      for (const e of targets) {
        const previous = counts.get(e);
        if (previous && (previous.n >= slot.count || t - previous.t < 10))
          continue;
        counts.set(e, { n: (previous?.n || 0) + 1, t });
        const before = e.hp;
        hurt(e, slot.value);
        s.sparks.push({ x: e.x, y: e.y, at: t, color: slot.core.color });
        s.combo = t - s.lastHit > 90 ? 1 : s.combo + 1;
        s.lastHit = t;
        s.stats[cast.k].hits++;
        s.stats[cast.k].damage += before - e.hp;
      }
      return t - at < (slot.count - 1) * 10;
    });
  }
  Object.assign(F, {
    slotKeys: slots,
    equip,
    buildSlot,
    contact,
    castSlot,
    advance,
  });
})(globalThis.Flare);
