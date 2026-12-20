// The arena uses a fixed 60 Hz clock. World coordinates are ground contact points.
(function (F) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cd = {
    dash: 90,
    attack: 26,
    skill: 162,
    f: 162,
    z: 162,
    x: 162,
    heal: 480,
    ult: 600,
  };
  function start(project, loadout = {}) {
    const p = F.recipe(project);
    const slots = {};
    for (const k of F.slotKeys) {
      const entry = loadout[k] || (k === "skill" && F.cue(p) ? { p } : null);
      if (entry) slots[k] = F.buildSlot(F.equip(entry.p, entry));
    }
    const hero = {
      x: 176,
      y: 365,
      hp: 1200,
      max: 1200,
      face: 1,
      dx: 1,
      dy: 0,
      guard: 0,
    };
    const boss = { x: 790, y: 330, hp: 8000, max: 8000, boss: true };
    return {
      p,
      slots,
      aim: null,
      missiles: [],
      pulses: [],
      sparks: [],
      combo: 0,
      lastHit: -100,
      stats: Object.fromEntries(
        [...F.slotKeys, "ult"].map((k) => [k, { hits: 0, damage: 0 }]),
      ),
      hero,
      boss,
      enemies: [
        boss,
        { x: 488, y: 265, hp: 360, max: 360, ready: 40 },
        { x: 604, y: 446, hp: 360, max: 360, ready: 92 },
      ],
      frame: 0,
      phase: 1,
      next: 46,
      pattern: 0,
      cool: { attack: 0, dash: 0, skill: 0, f: 0, z: 0, x: 0, heal: 0, ult: 0 },
      areas: [],
      shots: [],
      fx: [],
      labels: [],
      result: "",
      evades: 0,
    };
  }
  function tick(s, input = {}) {
    if (s.result) return;
    const h = s.hero,
      b = s.boss,
      t = ++s.frame;
    const float = (e, text, color) =>
      s.labels.push({
        x: e.x,
        y: e.y - (e.boss ? 157 : 104),
        text,
        color,
        at: t,
      });
    function hurt(e, amount) {
      if (!e.hp) return;
      if (e === h && h.guard > t) {
        if (h.dash > t) s.evades++;
        return;
      }
      const hit = Math.min(e.hp, amount);
      e.hp -= hit;
      e.hurt = t + 9;
      float(e, "−" + hit, e === h ? "#ff8477" : "#ffe392");
      if (e === h) h.guard = t + 28;
    }
    function heal(value) {
      const gain = Math.min(h.max - h.hp, value);
      h.hp += gain;
      float(h, "+" + gain, "#71ffbd");
    }
    function cast(p, kind, value, duration) {
      const cue = F.cue(p);
      if (!cue) return;
      const self = cue.mode === "self";
      const healing =
        cue.core.motion === "healing" ||
        (cue.core.id === "heal" && cue.core.motion === "still");
      s.fx.push({
        p,
        kind,
        value,
        self,
        healing,
        at: t,
        end: t + duration,
        hit: t + Math.round((duration * cue.hit) / p.frames),
        x: b.x,
        y: b.y,
      });
      h.cast = t + 16;
    }
    let x = Number(!!input.right) - Number(!!input.left),
      y = Number(!!input.down) - Number(!!input.up);
    const len = Math.hypot(x, y);
    if (len && !(h.dash > t)) {
      h.dx = x / len;
      h.dy = y / len;
    }
    if (input.dash && t >= s.cool.dash) {
      h.dash = t + 12;
      h.guard = Math.max(h.guard, t + 20);
      s.cool.dash = t + cd.dash;
    }
    h.run = !!len || h.dash > t;
    const speed = h.dash > t ? 12 : len ? 3.9 : 0;
    h.x = clamp(h.x + h.dx * speed, 46, 914);
    h.y = clamp(h.y + h.dy * speed, 211, 481);
    h.face = b.x < h.x ? -1 : 1;
    if (!(h.dash > t)) {
      if (input.attack && t >= s.cool.attack) {
        const target = s.enemies
          .filter((e) => e.hp)
          .sort((a, b) => dist(a, h) - dist(b, h))[0];
        h.face = target.x < h.x ? -1 : 1;
        s.shots.push({
          x: h.x,
          y: h.y,
          target,
          damage: h.buff > t ? 150 : 100,
        });
        h.cast = t + 11;
        s.cool.attack = t + cd.attack;
      }
      for (const k of F.slotKeys)
        if (input[k] && t >= s.cool[k] && s.slots[k]) {
          F.castSlot(s, k);
          s.cool[k] = t + cd[k];
        }
      if (input.heal && t >= s.cool.heal && h.hp < h.max) {
        cast(F.create("normal", "healing", "heal"), "heal", 400, 46);
        s.cool.heal = t + cd.heal;
      }
      if (input.ult && t >= s.cool.ult) {
        s.slots.ult ??= F.buildSlot(
          F.equip(F.create("ultimate", "meteor", "fire"), {
            area: "wide",
            damage: 192,
            hits: 5,
          }),
        );
        F.castSlot(s, "ult");
        s.cool.ult = t + cd.ult;
      }
    }
    s.fx = s.fx.filter((f) => t < f.end);
    for (const f of s.fx) {
      if (f.self) {
        f.x = h.x;
        f.y = h.y;
      }
      if (t !== f.hit || (!f.self && !f.cast)) continue;
      if (f.self) {
        if (f.healing) heal(f.value);
        else {
          h.buff = t + 240;
          float(h, "POWER", "#a4f7ff");
        }
      } else s.pulses.push({ cast: f.cast, x: f.x, y: f.y, at: t });
    }
    F.advance(s, hurt);
    s.shots = s.shots.filter((q) => {
      if (q.target) {
        const d = dist(q, q.target);
        if (!q.target.hp) return false;
        if (d < 37) {
          hurt(q.target, q.damage);
          return false;
        }
        q.dx = ((q.target.x - q.x) * 12) / d;
        q.dy = ((q.target.y - q.y) * 12) / d;
      }
      q.x += q.dx;
      q.y += q.dy;
      if (!q.target && dist(q, h) < 26) {
        hurt(h, 190);
        return false;
      }
      return q.x >= -10 && q.x <= 970 && q.y > 110 && q.y < 560;
    });
    s.labels = s.labels.filter((l) => t - l.at < 42);
    if (!b.hp) {
      s.result = h.hp ? "win" : "loss";
      return;
    }
    const phase = b.hp <= b.max * 0.35 ? 3 : b.hp <= b.max * 0.7 ? 2 : 1;
    if (phase !== s.phase) {
      s.phase = phase;
      s.pattern = 0;
      s.next = t + 30;
      s.shift = t + 66;
    }
    b.y = 336 + Math.sin(t * 0.019) * 74;
    b.x = 769 + Math.sin(t * 0.011) * 44;
    const warn = (kind, x, y, r, delay, power, source = b) => {
      s.areas.push({ kind, x, y, r, at: t, hit: t + delay, power, source });
      source.cast = t + delay + 8;
    };
    if (t >= s.next) {
      const sequence = [
        [],
        ["slam", "fan"],
        ["triple", "fan", "row"],
        ["cross", "storm", "triple", "row"],
      ][phase];
      const type = sequence[s.pattern++ % sequence.length],
        delay = [0, 58, 48, 40][phase];
      s.next = t + [0, 113, 92, 75][phase];
      if (type === "fan" || type === "storm") {
        const angle = Math.atan2(h.y - b.y, h.x - b.x),
          count = type === "storm" ? 7 : phase === 2 ? 5 : 3;
        for (let i = 0; i < count; i++) {
          warn("ray", b.x, b.y, 0, delay, 190);
          s.areas.at(-1).angle = angle + (i - (count - 1) / 2) * 0.21;
        }
      } else if (type === "row" || type === "cross") {
        warn("row", h.x, h.y, 49, delay, 300);
        if (type === "cross") warn("column", h.x, h.y, 62, delay, 300);
      } else {
        for (const d of type === "triple" ? [-188, 0, 188] : [0])
          warn("slam", h.x + d, h.y, type === "triple" ? 84 : 106, delay, 320);
      }
    }
    for (const e of s.enemies.slice(1)) {
      if (!e.hp || e.cast >= t) continue;
      const d = dist(e, h);
      if (d > 64) {
        e.x += ((h.x - e.x) * 1.64) / d;
        e.y += ((h.y - e.y) * 1.64) / d;
      } else if (t >= e.ready) {
        warn("claw", h.x, h.y, 74, 34, 135, e);
        e.ready = t + 116;
      }
    }
    s.areas = s.areas.filter((a) => a.source.hp && t < a.hit + 13);
    for (const a of s.areas) {
      if (a.hit !== t) continue;
      if (a.kind === "ray") {
        const speed = s.phase === 3 ? 6 : 5;
        s.shots.push({
          x: a.x,
          y: a.y,
          dx: speed * Math.cos(a.angle),
          dy: speed * Math.sin(a.angle),
        });
        continue;
      }
      const d =
        a.kind === "row"
          ? Math.abs(h.y - a.y)
          : a.kind === "column"
            ? Math.abs(h.x - a.x)
            : dist(h, a);
      if (d <= a.r) hurt(h, a.power);
      else s.evades++;
    }
    if (!h.hp) s.result = "loss";
  }
  Object.assign(F, { arenaStart: start, arenaTick: tick, cooldowns: cd });
})(globalThis.Flare);
