// A frame-addressable rehearsal. No game state or export layers are mutated.
(function (F) {
  const clip = (x) => Math.max(0, Math.min(1, x)),
    tau = Math.PI * 2;
  const cells = [
    [30, 5, 250, 313],
    [428, 50, 248, 268],
    [786, 30, 278, 288],
    [1170, 45, 328, 273],
    [36, 430, 282, 224],
    [410, 380, 277, 274],
    [786, 370, 306, 284],
    [1170, 372, 338, 282],
    [14, 703, 340, 302],
    [385, 729, 355, 276],
    [775, 689, 368, 316],
    [1157, 766, 370, 239],
  ];
  function cue(p, override = "auto") {
    const visible = p.layers.filter((l) => l.visible && l.opacity);
    const core =
      visible.find((l) => ["attack", "state"].includes(l.phase)) || visible[0];
    if (!core) return null;
    const m = core.motion,
      g = F.family(m);
    let mode =
      g === "self" || (m === "still" && ["shield", "heal"].includes(core.id))
        ? "self"
        : g === "fighter" ||
            ["dash", "sweep", "spin", "uppercut", "pierce", "stomp"].includes(
              m,
            ) ||
            (m === "still" && ["blade", "slash"].includes(core.id))
          ? "close"
          : (g === "projectile" &&
                !["radial", "cross", "vortex"].includes(m)) ||
              ["beam", "chain", "railgun", "hook", "lane", "qi"].includes(m)
            ? "shot"
            : "target";
    if (override !== "auto") mode = override;
    const [a, b] = F.range(core, p.frames);
    const at =
      mode === "self"
        ? 0.31
        : mode === "shot"
          ? ["beam", "chain", "return"].includes(m)
            ? 0.39
            : m === "forward"
              ? 0.83
              : 0.76
          : m === "meteor"
            ? 0.64
            : g === "status"
              ? 0.22
              : 0.43;
    const impact =
      m === "meteor" && mode === "target"
        ? Math.ceil(
            ((core.start + (core.end - core.start) * at) * p.frames) / 100,
          )
        : a + Math.round((b - a) * at);
    const hit = Math.min(b, impact);
    return {
      core,
      mode,
      hit,
      launch: Math.min(hit, Math.max(a, Math.floor(hit * 0.38))),
    };
  }
  // Negative frames form the enemy turn. Frame zero remains the first exported frame.
  const healFX = F.create("normal", "healing", "heal");
  function opening(options) {
    return ["boss", "wave"].includes(options.scene) ? 96 : 0;
  }
  function turn(units, plan, n, options) {
    const active = opening(options) > 0,
      events = [];
    let hp = 1200;
    function adjust(frame, amount) {
      if (n < frame) return;
      const value = Math.max(-hp, Math.min(1200 - hp, amount));
      hp += value;
      if (value) events.push({ frame, value });
    }
    if (active) {
      units.forEach((u, i) => {
        const melee = !u.boss && i === 0;
        u.attack = u.boss ? -40 : melee ? -77 : i === 1 ? -60 : -44;
        const age = n - u.attack;
        const step = (t) => clip((t + 15) / 14) * clip(1 - t / 13);
        const distance = melee ? u.x - 302 : u.boss ? 20 : 31;
        if (!melee || Math.abs(u.x - step(0) * distance - 176) <= 140)
          adjust(u.attack, u.boss ? -420 : melee ? -180 : -140);
        u.age = age;
        u.walk = step(age);
        u.x -= u.walk * distance;
        u.melee = melee;
      });
    }
    const healing =
      plan?.mode === "self" &&
      (plan.core.motion === "healing" ||
        (plan.core.motion === "still" && plan.core.id === "heal"));
    const auto = active && !healing && options.recover !== false;
    if (auto) adjust(-23, 500);
    if (healing && active) adjust(plan.hit, 650);
    return { hp, events, auto, active };
  }

  // Resolve the same events for playback, scrubbing and single-frame stepping.
  function encounter(p, n, override = "auto", options = {}) {
    const plan = cue(p, override);
    const { core, mode, hit } = plan || {};
    const count = [1, 2, 3].includes(options.count) ? options.count : 3;
    const ult = p.kind === "ultimate",
      m = core?.motion;
    const wide =
      options.area === "wide" ||
      options.area === "small" ||
      ((!options.area || options.area === "auto") &&
        (ult ||
          [
            "meteor",
            "rain",
            "radial",
            "wave",
            "spin",
            "spikes",
            "nova",
            "implosion",
            "chain",
            "fan",
            "vortex",
            "cross",
            "tornado",
            "volcano",
            "donut",
          ].includes(m) ||
          (m === "still" && core.id === "nova")));
    const radius = wide ? (options.area === "small" ? 100 : 227) : 0;
    const units = Array.from({ length: count }, (_, i) => ({
      x: 660 + 182 * (i - (count - 1) / 2),
      boss: options.scene === "boss" && i === count - 1,
      max: options.scene === "boss" && i === count - 1 ? 3600 : 1000,
      hp: options.scene === "boss" && i === count - 1 ? 3600 : 1000,
      events: [],
    }));
    const target = wide ? 660 : units[0].x;
    const result = {
      plan,
      units,
      target,
      radius,
      total: 0,
      hits: 0,
      beats: [],
      center: target,
      alt: 269,
    };
    result.hero = turn(units, plan, n, options);
    if (n < 0 || !plan || mode === "self") return result;
    const [a, b] = F.range(core, p.frames);
    const basis =
      options.hits ||
      (ult
        ? 5
        : [
              "rain",
              "barrage",
              "beam",
              "salvo",
              "burn",
              "poison",
              "bleed",
              "chain",
              "spin",
            ].includes(m)
          ? 3
          : 1);
    const times = Math.min(basis, p.frames - hit);
    const power =
      options.damage ||
      Math.round((45 + core.power + core.tier * 15) * (ult ? 1.095 : 1));
    const sample = (frame) =>
      F.sample(
        core.keys,
        Math.round(((frame - a) * 1000) / Math.max(1, b - a)),
      );
    const key = sample(hit);
    const side =
      mode === "shot"
        ? Math.round(((target - 260) * 256) / 164)
        : F.family(m) === "status"
          ? 312
          : 398;
    result.center += ((core.x + key.x) * side) / 256;
    result.alt += ((core.y + key.y) * side) / 256;
    // Straight projectiles use the same eased trajectory and transformation as volley().
    if (mode === "shot" && m === "forward") {
      const f = clip(((hit - a) / Math.max(1, b - a) - 0.08) / 0.83);
      const d =
        (((core.reach * (2 * f * (1.2 - 0.2 * f) - 1) * side) / 256) *
          key.scale) /
        100;
      const rad = ((core.heading + key.turn) * tau) / 360;
      result.center += (260 - target) / 2 + Math.cos(rad) * d;
      result.alt += Math.sin(rad) * d;
    }
    const victims = units
      .filter(
        (unit) =>
          Math.hypot(unit.x - result.center, 288 - result.alt) <= radius + 70,
      )
      .sort(
        (a, b) => Math.abs(a.x - result.center) - Math.abs(b.x - result.center),
      );
    if (!wide) victims.splice(1);
    const end = Math.min(
      p.frames - 1,
      hit + Math.max(times - 1, Math.round((p.frames - hit) * 0.7)),
    );
    for (let i = 0; i < times; i++) {
      const frame =
        hit + Math.round(((end - hit) * i) / Math.max(1, times - 1));
      if (frame > n || !key.alpha || !key.scale) continue;
      result.beats.push(frame);
      for (const unit of victims) {
        if (!unit.hp) continue;
        const damage = Math.min(unit.hp, power);
        unit.hp -= damage;
        unit.events.push({ frame, damage });
        result.total += damage;
        result.hits++;
      }
    }
    return result;
  }

  function battle(c, sheet, p, n, override = "auto", options = {}) {
    const state = encounter(p, n, override, options);
    const { target, units, radius, beats, center, alt, hero } = state,
      plan = n < 0 ? null : state.plan,
      { core, mode, hit, launch } = plan || { hit: Infinity, launch: Infinity };
    const self = mode === "self",
      close = mode === "close",
      shot = mode === "shot",
      ult = n >= 0 && p.kind === "ultimate";
    const t = n / p.frames,
      pre = clip(n / Math.max(1, hit)),
      after = (n - hit) / Math.max(1, p.frames - hit),
      u = clip(after),
      land = n >= hit;
    const color = core?.color || "#57dfff",
      k = ult ? 1.35 : 1;
    const dash = close
      ? clip((pre - 0.29) / 0.64) * (1 - clip((u - 0.33) / 0.58))
      : 0;
    const recent = hero.events.at(-1),
      dt = recent ? n - recent.frame : Infinity;
    const hurt = recent?.value < 0 && dt < 9,
      healing = hero.auto && n >= -33 && n < 0;
    const x = 176 + dash * (target - 98 - 176) - (hurt ? 26 * (1 - dt / 9) : 0);
    const y = 368,
      cy = 269;
    function glow(x, y, r, tone, alpha = 1) {
      if (r <= 0 || alpha <= 0) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = clip(alpha);
      const b = c.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, tone);
      b.addColorStop(1, tone + "00");
      c.fillStyle = b;
      c.fillRect(x - r, y - r, r * 2, r * 2);
      c.restore();
    }
    function ellipse(x, y, r, h, tone, stroke = false) {
      c.beginPath();
      c.ellipse(x, y, r, h, 0, 0, tau);
      if (stroke) {
        c.strokeStyle = tone;
        c.stroke();
      } else {
        c.fillStyle = tone;
        c.fill();
      }
    }
    function line(x, y, X, Y, w, tone) {
      c.strokeStyle = tone;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.stroke();
    }
    function actor(i, x, lift = 0, alpha = 1, boss = false) {
      const [a, b, w, h] = cells[i],
        s = i < 8 ? 0.55 : boss ? 0.64 : 0.46;
      c.save();
      c.globalAlpha = alpha;
      c.drawImage(
        sheet,
        a,
        b,
        w,
        h,
        Math.round(x - (w * s) / 2),
        Math.round(y - h * s - lift),
        Math.round(w * s),
        Math.round(h * s),
      );
      c.restore();
    }
    c.save();
    const sky = c.createLinearGradient(0, 0, 0, 480);
    ["#080e28", "#233166", "#895388", "#221935", "#07091c"].forEach((v, i) =>
      sky.addColorStop(i / 4, v),
    );
    c.fillStyle = sky;
    c.fillRect(0, 0, 960, 480);
    glow(467, 122, 186, "#679eff", 0.58);
    ellipse(467, 122, 54, 54, "#bbeaff");
    ellipse(481, 111, 49, 49, "#455194");
    for (let i = 1; i < 105; i++)
      glow(
        (i * 149) % 960,
        (i * 71) % 207,
        1 + (i % 3),
        "#bcffff",
        0.62 + 0.35 * Math.cos(t * tau + i),
      );
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#423e71", "#282956", "#141933"][j];
      c.beginPath();
      c.moveTo(-20, 350);
      for (let i = 0; i < 26; i++)
        c.lineTo(
          i * 40,
          208 +
            42 * j +
            31 * Math.sin(i * 2.4 + j) +
            26 * Math.cos(i * 1.4 - j) -
            Math.abs(i - 12) * 5,
        );
      c.lineTo(980, 350);
      c.fill();
    }
    for (const a of [28, 308, 652, 932]) {
      const h = a === 28 || a === 932 ? 190 : 83;
      c.fillStyle = "#11152d";
      c.fillRect(a - 17, 331 - h, 34, h);
      c.fillRect(a - 24, 331 - h, 48, 9);
      line(a - 16, 334 - h, a + 16, 334 - h, 2, "#5086ae");
      glow(a, 319 - h, 45, "#31bdff", 0.64);
      ellipse(a, 320 - h, 4, 9, "#aaffff");
    }
    const floor = c.createLinearGradient(0, 326, 0, 480);
    floor.addColorStop(0, "#39416a");
    floor.addColorStop(1, "#06091a");
    c.fillStyle = floor;
    c.fillRect(0, 326, 960, 154);
    for (let i = -7; i <= 7; i++)
      line(480 + i * 81, 326, 480 + i * 180, 480, 2, "#11142d88");
    for (const b of [326, 344, 375, 421]) line(0, b, 960, b, 1, "#7181aa66");
    ellipse(x, y, 101, 13, "#060717b0");
    if (radius && plan && !self && n >= launch) {
      c.lineWidth = 2;
      ellipse(center, y, radius, 35, color + "24");
      ellipse(center, y, radius, 35, color + "bb", true);
    }
    for (const unit of units) {
      const age = unit.events.length ? n - unit.events.at(-1).frame : Infinity;
      const push = clip(1 - age / 6);
      ellipse(unit.x, y, 72, 9, "#060717b0");
      const a = unit.age;
      const moving = unit.walk > 0;
      if (unit.boss) {
        glow(unit.x, 255, 143, "#ff432b", 0.35);
        for (const side of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const h = unit.x + side * (78 + j * 10),
              v = 168 + 24 * j + 6 * Math.cos(t * tau);
            c.beginPath();
            c.moveTo(unit.x, 295);
            c.lineTo(h, v);
            c.lineTo(h + side * 6, v + 50);
            c.lineTo(unit.x, 336);
            c.fillStyle = "#52152e";
            c.fill();
            c.lineWidth = 2;
            c.strokeStyle = "#ff9961";
            c.stroke();
          }
      }
      actor(
        moving
          ? a >= -3 && a <= 3
            ? 9
            : a < -8
              ? 11
              : 8
          : !unit.hp
            ? 11
            : age <= 1
              ? 10
              : age <= 3
                ? 11
                : age <= 5
                  ? 9
                  : 8,
        unit.x + push * 17,
        unit.boss && a >= -12 && a < 0
          ? 32 * Math.sin((-a * Math.PI) / 12)
          : moving
            ? Math.abs(Math.sin(a * 0.56)) * 7
            : push * 10,
        unit.hp ? 1 : 0.24,
        unit.boss,
      );
    }
    if (plan) {
      glow(x, 360, 115, color, 0.24);
      c.lineWidth = 2;
      for (const r of [89, 99])
        ellipse(x, 365, r, r * 0.17, color + "a0", true);
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16 + t * tau;
        glow(x + 94 * Math.cos(a), 365 + 16 * Math.sin(a), 5, color);
      }
    }
    if (close && dash > 0 && dash < 1)
      for (let i = 3; i > 0; i--)
        actor(5, x - i * 40 * (land ? -1 : 1), 7, 0.36 / i);
    const pose = hurt
      ? 4
      : healing
        ? n < -23
          ? 1
          : 3
        : !plan || u > 0.82
          ? 0
          : close
            ? pre < 0.3
              ? 4
              : pre < 0.8
                ? 5
                : !land
                  ? 6
                  : u < 0.34
                    ? 7
                    : 5
            : u > 0.55
              ? 1
              : land || n >= launch
                ? 3
                : pre < 0.21
                  ? 1
                  : 2;
    actor(pose, x, pose === 5 ? 10 : 0);
    if (plan && options.effects !== false) {
      const hand = x + (pose === 3 ? 84 : 43);
      if (n <= launch || self)
        glow(hand, cy, 38 + pre * 45, color, 0.89 * (1 - u));
      // Use the editor renderer and its exact frame, keys and layer order.
      for (const l of p.layers) {
        if (!l.visible || !l.opacity) continue;
        const cast = l.phase === "cast",
          travel = shot && !cast && l.phase !== "finish";
        let ax = self ? x : cast ? hand : target,
          ay = cy,
          side = self || F.family(l.motion) === "status" ? 312 : 398;
        if (travel) {
          side = Math.round(((target - 260) * 256) / 164);
          ax = (target + 260) / 2;
        }
        if (cast || l.phase === "finish") {
          side = 322;
          ax -= (l.x * side) / 256;
          ay -= (l.y * side) / 256;
        }
        if (l.motion === "meteor") ay -= (l.reach * 0.72 * side) / 256;
        c.save();
        c.translate(ax - side / 2, ay - side / 2);
        F.draw(c, { ...p, layers: [l] }, n / p.frames, side);
        c.restore();
      }
      if (self || close)
        actor(pose, x, pose === 5 ? 10 : 0, self ? 0.48 : 0.34);
      if (shot && core.motion !== "forward" && n >= launch && !land) {
        const q = clip((n - launch) / Math.max(1, hit - launch)),
          head = 260 + (target - 260) * q;
        for (let i = 0; i < 7; i++) {
          const b = (i - 3) * 5;
          line(
            Math.max(260, head - 140 + i * 9),
            cy + b,
            head,
            cy,
            2,
            color + "92",
          );
        }
        glow(head, cy, 52 * k, color, 0.85);
        glow(head, cy, 13, "#ffffff");
      }
      if (land && (self || state.hits)) {
        const px = self ? x + 40 : center,
          fade = clip(1 - u * 1.35);
        glow(px, self ? cy : alt, 139 * k, color, fade * 0.45);
        glow(px, cy, 36 * k, "#ffffff", fade * 0.72);
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = fade;
        c.lineWidth = 2;
        ellipse(px, cy, 22 + u * 171 * k, 22 + u * 171 * k, color, true);
        for (let i = 0; i < (ult ? 52 : 28); i++) {
          const a = i * 2.4,
            r = (34 + u * (139 + (i % 8) * 24)) * k,
            dx = Math.cos(a),
            dy = Math.sin(a),
            h = self ? -126 * u : 116 * u * u;
          const X = px + dx * r,
            Y = cy + dy * r + h;
          line(
            X,
            Y,
            X - dx * ((i % 5) + 2) * 5,
            Y - dy * ((i % 5) + 2) * 5,
            1 + (i % 3),
            i % 3 ? color : "#fff9da",
          );
          if (i % 4 === 0) {
            glow(X, Y, 14, color);
            line(X - 6, Y, X + 6, Y, 1, "white");
            line(X, Y - 7, X, Y + 7, 2, "white");
          }
        }
        c.restore();
      }
    }
    for (let i = 1; i < 39; i++)
      glow(
        (i * 179) % 960,
        408 - ((i * 39 + 94 * t) % 151),
        2 + (i % 4),
        i % 2 ? "#ff9251" : "#5fdaff",
        0.68,
      );
    function label(text, x, y, size, fill, align = "center") {
      c.save();
      c.font = "900 " + size + "px Arial, sans-serif";
      c.textAlign = align;
      c.lineJoin = "round";
      c.lineWidth = 5;
      c.strokeStyle = "#0b0b24";
      c.strokeText(text, x, y);
      c.fillStyle = fill;
      c.fillText(text, x, y);
      c.restore();
    }
    if (hero.active) {
      if (options.effects !== false) {
        for (const unit of units) {
          const age = unit.age;
          if (unit.boss && age >= -20 && age < 9) {
            const a = clip(1 + age / 20);
            c.save();
            c.globalAlpha = clip(1 - age / 9);
            c.lineWidth = 3;
            ellipse(176, 365, 128, 25, "#ff3d3560");
            ellipse(176, 365, 128, 25, "#ffad58", true);
            ellipse(176, 365, 128 * a, 25 * a, "#ffcd74", true);
            if (age < 0) {
              label("!", 298, 171, 46, "#ffbf67");
              for (let j = 0; j < 3; j++)
                line(80 + j * 95, 80, 80 + j * 95, 330, 2, "#ff523e66");
            } else {
              for (let j = 0; j < 3; j++) {
                const bx = 86 + j * 90;
                glow(bx, 300, 146, "#ff340b", 0.6);
                for (const [w, col] of [
                  [52, "#ff412c69"],
                  [18, "#ff802b"],
                  [5, "#ffedd0"],
                ])
                  line(bx, 79, bx, 355, w, col);
              }
            }
            c.restore();
          } else if (!unit.melee && !unit.boss && age >= -15 && age < 0) {
            const q = 1 + age / 15,
              px = unit.x - 54 + (230 - unit.x) * q,
              py = 288 - 54 * Math.sin(q * Math.PI);
            for (let i = 6; i >= 0; i--)
              glow(px + i * 10, py, 24 - i * 2, "#ff4928", 1 - i / 8);
            glow(px, py, 12, "#ffffbc");
          } else if (unit.melee && age >= -3 && age <= 2) {
            c.save();
            c.strokeStyle = "#ffac57";
            c.lineWidth = 6;
            c.beginPath();
            c.arc(271, 278, 73, 2 + age * 0.16, 4.35 + age * 0.16);
            c.stroke();
            c.restore();
          }
        }
        if (hurt) {
          c.save();
          c.globalAlpha = 1 - dt / 9;
          glow(186, 293, 84, "#ff493b", 0.85);
          for (let j = 0; j < 12; j++) {
            const a = (j * tau) / 12,
              r = 25 + dt * 9;
            line(
              186 + r * Math.cos(a),
              293 + r * Math.sin(a),
              186 + (r + 20) * Math.cos(a),
              293 + (r + 20) * Math.sin(a),
              3,
              "#ffe2a6",
            );
          }
          c.restore();
        }
        if (healing) {
          c.save();
          c.translate(22, 113);
          F.draw(c, healFX, (n + 33) / 33, 308);
          c.restore();
        }
        if (recent?.value > 0 && dt < 20) {
          for (let i = 0; i < 7; i++) {
            const a = 87 + i * 31,
              b = 350 - ((i * 57 + dt * 6) % 159);
            glow(a, b, 22, "#23ffac", 0.6);
            line(a - 6, b, a + 6, b, 4, "#87ffca");
            line(a, b - 6, a, b + 6, 4, "#87ffca");
          }
        }
      }
      c.fillStyle = "#0a1027";
      c.fillRect(26, 10, 276, 60);
      c.fillStyle = "#071324";
      c.fillRect(38, 45, 246, 18);
      c.fillStyle = "#32e2cd";
      c.fillRect(41, 48, (240 * hero.hp) / 1200, 12);
      label("HP  " + hero.hp + " / 1200", 42, 37, 21, "#b6fff6", "left");
      if (dt < 16) {
        const plus = recent.value > 0;
        label(
          (plus ? "+" : "−") + Math.abs(recent.value),
          177,
          197 - dt * 4,
          38,
          plus ? "#68ffc0" : "#ff7968",
        );
      }
    }

    if (plan && ult) {
      label("✦  U L T I M A T E", 48, 94, 22, "#ffdf89", "left");
      line(48, 106, 242, 106, 2, "#f5ba59");
    }
    if (plan && !self) {
      const age = n - beats.at(-1);
      if (age >= 0 && age < 5 && radius && state.hits) {
        c.save();
        c.globalAlpha = (5 - age) / 5;
        c.lineWidth = 4;
        ellipse(
          center,
          alt,
          radius * (0.72 + 0.07 * age),
          55 + age * 9,
          color,
          true,
        );
        c.restore();
      }
      if (state.hits)
        label(
          state.hits + " HIT   /   " + state.total + " DMG",
          44,
          ult ? 145 : 108,
          28,
          "#fff2b4",
          "left",
        );
      else if (land) label("MISS", target, 199, 26, "#dfdeff");
    }
    for (const unit of units) {
      const a = unit.x,
        age = unit.events.length ? n - unit.events.at(-1).frame : Infinity;
      if (age < 5) {
        c.save();
        c.globalAlpha = 1 - age / 5;
        if (ult) {
          for (let j = 0; j < 8; j++) {
            const node = (i) => a + Math.sin(i * 43 + a + n) * 18;
            line(node(j), j * 36, node(j + 1), (j + 1) * 36, 10, color + "80");
            line(node(j), j * 36, node(j + 1), (j + 1) * 36, 2, "#fffef3");
          }
        }
        glow(a, 282, 86, color, 0.73);
        for (let i = 0; i < 10; i++) {
          const d = (i * tau) / 10 + age * 0.09,
            r = 16 + age * 11;
          line(
            a + r * Math.cos(d),
            282 + r * Math.sin(d),
            a + (r + 22) * Math.cos(d),
            282 + (r + 22) * Math.sin(d),
            3,
            "#fff3ac",
          );
        }
        c.restore();
      }
      c.save();
      if (unit.boss) c.translate(0, -65);
      c.fillStyle = "#090a1a";
      c.fillRect(a - 72, 192, 144, 17);
      c.fillStyle = "#ffc779";
      c.fillRect(
        a - 69,
        195,
        (138 *
          (unit.hp + (unit.events.at(-1)?.damage || 0) * clip(1 - age / 6))) /
          unit.max,
        11,
      );
      c.fillStyle = unit.hp <= 300 ? "#ff4343" : "#f66285";
      c.fillRect(a - 69, 195, (138 * unit.hp) / unit.max, 11);
      label(
        unit.hp
          ? (unit.boss ? "BOSS  " : "") + unit.hp + " / " + unit.max
          : "K.O.",
        a,
        185,
        19,
        unit.hp && !unit.boss ? "#fff" : "#ffcb6c",
      );
      c.restore();
      unit.events.slice(-3).forEach(({ frame, damage }, i, list) => {
        const dt = n - frame,
          rank = list.length - i - 1;
        if (dt >= 12) return;
        c.save();
        c.globalAlpha = clip((12 - dt) / 5);
        label(
          "−" + damage,
          a + (rank % 2 ? -21 : 9),
          (unit.boss ? 90 : 154) -
            (unit.boss ? 3 : 6) * dt -
            (unit.boss ? 15 : 22) * rank,
          rank ? 24 : dt < 2 ? 40 : 33,
          ult ? "#ffdf65" : "#ffffff",
        );
        c.restore();
      });
    }
    c.restore();
    return state.plan ? { ...state.plan, ...state } : null;
  }
  Object.assign(F, { cue, battle, encounter, opening, cells });
})(globalThis.Flare);
