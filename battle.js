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
  function battle(c, sheet, p, n, override = "auto") {
    const plan = cue(p, override),
      { core, mode, hit, launch } = plan || { hit: Infinity, launch: Infinity };
    const self = mode === "self",
      close = mode === "close",
      shot = mode === "shot",
      ult = p.kind === "ultimate";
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
    const x = 176 + dash * 438,
      knock = land && !self ? Math.sin(Math.PI * clip(u * 1.36)) : 0,
      ex = 760 + knock * 56;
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
    function actor(i, x, lift = 0, alpha = 1) {
      const [a, b, w, h] = cells[i],
        s = i < 8 ? 0.55 : 0.68;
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
    for (const a of [x, ex]) ellipse(a, y, 101, 13, "#060717b0");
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
    const pose =
      !plan || u > 0.82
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
    actor(
      !land || self ? 8 : u < 0.27 ? 10 : u < 0.55 ? 11 : u < 0.8 ? 9 : 8,
      ex,
      knock * 18,
    );
    if (plan) {
      const hand = x + (pose === 3 ? 84 : 43);
      if (n <= launch || self)
        glow(hand, cy, 38 + pre * 45, color, 0.89 * (1 - u));
      // Use the editor renderer and its exact frame, keys and layer order.
      for (const l of p.layers) {
        if (!l.visible || !l.opacity) continue;
        const cast = l.phase === "cast",
          travel = shot && !cast && l.phase !== "finish";
        let ax = self ? x : cast ? hand : close ? 700 : 755,
          ay = cy,
          side = self || F.family(l.motion) === "status" ? 312 : 398;
        if (travel) {
          side = 668;
          ax = 502;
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
      if (shot && n >= launch && !land) {
        const q = clip((n - launch) / Math.max(1, hit - launch)),
          head = 260 + 450 * q;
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
      if (land) {
        const px = self ? x + 40 : 714,
          fade = clip(1 - u * 1.35);
        glow(px, cy, 139 * k, color, fade * 0.45);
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
    c.restore();
    return plan;
  }
  Object.assign(F, { cue, battle });
})(globalThis.Flare);
