// All dimensions in design pixels, all times normalized to one cycle.
(function (root) {
  const all = [
    ["nova", "서리의 문", "Frost gate", "#54daff"],
    ["slash", "월광 참격", "Lunar slash", "#ac82ff"],
    ["fire", "태양 폭발", "Solar burst", "#ff752e"],
    ["bolt", "뇌전 강타", "Thunder strike", "#859eff"],
    ["heal", "생명의 축복", "Bloom", "#43efaf"],
    ["void", "심연의 소용돌이", "Vortex", "#d65eff"],
    ["shield", "황금 방벽", "Aegis", "#ffc856"],
    ["comet", "혜성 낙하", "Meteor", "#ff507e"],
    ["blade", "질풍 연격", "Cross cut", "#36efe8"],
    ["star", "별빛 섬광", "Star flare", "#ffe4a0"],
  ];
  const tiers = [
    ["일반", "Common", "#a9b6cf"],
    ["고급", "Fine", "#52eabc"],
    ["희귀", "Rare", "#60bdff"],
    ["영웅", "Epic", "#c094ff"],
    ["전설", "Legendary", "#ffb853"],
    ["신화", "Mythic", "#ff799d"],
  ];
  const elements = [
    ["fire", "화염", "Fire", "#ff7735"],
    ["ice", "얼음", "Ice", "#51ddff"],
    ["bolt", "번개", "Bolt", "#ffe66d"],
    ["void", "암흑", "Void", "#be65ff"],
    ["leaf", "자연", "Nature", "#5affb3"],
  ];
  const fusions = [
    ["steam", "증기 폭풍", "Steam", 0, 1],
    ["plasma", "뇌염", "Plasma", 0, 2],
    ["eclipse", "흑염", "Eclipse", 0, 3],
    ["bloom", "홍련", "Ember bloom", 0, 4],
    ["storm", "빙뢰", "Frost storm", 1, 2],
    ["obsidian", "흑빙", "Black ice", 1, 3],
    ["lotus", "설련", "Snow lotus", 1, 4],
    ["rift", "공허뢰", "Rift", 2, 3],
    ["thorn", "가시 번개", "Thunder thorn", 2, 4],
    ["venom", "독무", "Venom", 3, 4],
  ];
  const motions = [
    ["still", "고정", "Still"],
    ["sweep", "횡단", "Sweep"],
    ["fall", "강하", "Fall"],
    ["rise", "상승", "Rise"],
    ["orbit", "공전", "Orbit"],
    ["dash", "돌진", "Dash"],
    ["spiral", "나선", "Spiral"],
    ["pulse", "맥동", "Pulse"],
    ["spin", "회전", "Spin"],
    ["arc", "포물선", "Arc"],
    ["forward", "직선 발사", "Forward"],
    ["fan", "부채꼴 발사", "Fan"],
    ["radial", "방사형 확산", "Radial"],
    ["meteor", "메테오", "Meteor strike"],
    ["rain", "유성우", "Meteor shower"],
    ["beam", "관통 광선", "Beam"],
    ["chain", "연쇄 번개", "Chain lightning"],
    ["implosion", "공간 흡입", "Implosion"],
    ["wave", "충격파", "Shockwave"],
    ["spikes", "지면 가시", "Earth spikes"],
  ];
  function num(v, k, d, lo, hi) {
    const n = v[k] ?? d;
    if (!Number.isInteger(n) || n < lo || n > hi)
      throw Error(k + " " + lo + "–" + hi);
    return n;
  }
  function track(v) {
    const def = all.find((a) => a[0] === v.id);
    if (!def) throw Error("Unknown preset");
    const p = {
      id: def[0],
      fusion: v.fusion ?? "none",
      motion: v.motion ?? "still",
      color: v.color ?? motions.find((m) => m[0] === v.motion)?.[3] ?? def[3],
      visible: v.visible ?? true,
      blend: v.blend ?? "lighter",
      size: v.size ?? 90,
    };
    if (
      !motions.some((m) => m[0] === p.motion) ||
      (p.fusion !== "none" && !fusions.some((x) => x[0] === p.fusion))
    )
      throw Error("Unknown motion or fusion");
    if (typeof p.color !== "string" || !/^#[0-9a-f]{6}$/i.test(p.color))
      throw Error("Use #rrggbb");
    if (
      typeof p.visible !== "boolean" ||
      !["lighter", "source-over", "screen"].includes(p.blend)
    )
      throw Error("Invalid layer");
    if (!Number.isFinite(p.size) || p.size < 20 || p.size > 120)
      throw Error("Size 20–120");
    for (const args of [
      ["power", 78, 0, 100],
      ["particles", 56, 0, 120],
      ["start", 0, 0, 99],
      ["end", 100, 1, 100],
      ["angle", 0, -180, 180],
      ["tier", 0, 0, 5],
      ["opacity", 100, 0, 100],
      ["x", 0, -128, 128],
      ["y", 0, -128, 128],
    ])
      p[args[0]] = num(v, ...args);
    for (const spec of [
      ["heading", 0, -180, 180],
      ["reach", 90, 10, 104],
      ["shots", 8, 2, 16],
      ["spread", 80, 10, 180],
      ["trail", 64, 0, 100],
    ])
      p[spec[0]] = num(v, ...spec);
    if (v.phase !== undefined) {
      if (
        !["cast", "attack", "echo", "finish", "aura", "state"].includes(v.phase)
      )
        throw Error("Invalid phase");
      p.phase = v.phase;
    }
    if (v.keys !== undefined) {
      if (!Array.isArray(v.keys) || v.keys.length > 48)
        throw Error("Up to 48 keys");
      p.keys = v.keys
        .map((k) => {
          const ease = k.ease ?? "linear";
          if (!["linear", "smooth", "hold"].includes(ease))
            throw Error("Invalid easing");
          return {
            at: num(k, "at", -1, 0, 1000),
            x: num(k, "x", 0, -128, 128),
            y: num(k, "y", 0, -128, 128),
            scale: num(k, "scale", 100, 1, 300),
            turn: num(k, "turn", 0, -1080, 1080),
            alpha: num(k, "alpha", 100, 0, 100),
            ease,
          };
        })
        .sort((a, b) => a.at - b.at);
      if (p.keys.some((k, i) => i && k.at === p.keys[i - 1].at))
        throw Error("Duplicate key time");
    }
    if (p.start >= p.end) throw Error("Start must precede end");
    return p;
  }
  function recipe(v = {}) {
    if (!v || typeof v !== "object" || Array.isArray(v))
      throw Error("Expected recipe");
    const frames = num(v, "frames", 24, 8, 48),
      fps = num(v, "fps", 20, 6, 48);
    let layers;
    if (v.layers !== undefined) {
      if (!Array.isArray(v.layers) || !v.layers.length || v.layers.length > 8)
        throw Error("1–8 layers");
      layers = v.layers.map(track);
    } else {
      const base = track({ id: "nova", ...v });
      layers = [base];
      if (v.overlay)
        layers.push(
          track({
            ...base,
            id: v.overlay,
            color: v.tint,
            start: v.delay ?? 30,
            size: Math.max(20, base.size * 0.83),
            particles: Math.floor(base.particles * 0.5),
          }),
        );
    }
    const result = { frames, fps, layers };
    if (v.kind !== undefined) {
      if (!["normal", "ultimate"].includes(v.kind)) throw Error("Invalid kind");
      result.kind = v.kind;
    }
    return result;
  }
  const tau = Math.PI * 2;
  // Quantize to the first included frame; sub-frame clips still get one sample.
  function range(p, count) {
    const first = Math.min(count - 1, Math.ceil((p.start * count) / 100));
    return [first, Math.max(first, Math.ceil((p.end * count) / 100) - 1)];
  }
  const buffers = new WeakMap();
  function sample(keys, at) {
    const result = {
      at,
      x: 0,
      y: 0,
      turn: 0,
      scale: 100,
      alpha: 100,
      ease: "linear",
    };
    if (!keys?.length) return result;
    const next = keys.findIndex((k) => k.at >= at);
    if (next <= 0 || keys[next].at === at)
      return { ...keys[Math.max(0, next < 0 ? keys.length - 1 : next)], at };
    const a = keys[next - 1],
      b = keys[next],
      q = (at - a.at) / (b.at - a.at);
    const w =
      a.ease === "hold" ? 0 : a.ease === "smooth" ? q * q * (3 - 2 * q) : q;
    for (const k of ["x", "y", "scale", "turn", "alpha"])
      result[k] = a[k] + w * (b[k] - a[k]);
    result.ease = a.ease;
    return result;
  }
  function place(ctx, p, k, side) {
    ctx.translate(((p.x + k.x) * side) / 256, ((p.y + k.y) * side) / 256);
    if (k.turn || k.scale !== 100) {
      ctx.translate(side / 2, side / 2);
      ctx.rotate((k.turn * tau) / 360);
      ctx.scale(k.scale / 100, k.scale / 100);
      ctx.translate(-side / 2, -side / 2);
    }
  }
  function draw(c, project, t, side) {
    for (const p of project.layers) {
      const [first, last] = range(p, project.frames);
      const index = Math.floor(t * project.frames + 1e-8);
      if (!p.visible || !p.opacity || index < first || index > last) continue;
      const local = isShot(p.motion)
        ? last === first
          ? 0.5
          : (index - first) / (last - first)
        : (t - p.start / 100) / (p.end / 100 - p.start / 100);
      const key = sample(
        p.keys,
        Math.round((1000 * (index - first)) / Math.max(1, last - first)),
      );
      const opacity = (p.opacity * key.alpha) / 100;
      if (!opacity) continue;
      if (opacity === 100 && p.blend === "lighter") {
        c.save();
        place(c, p, key, side);
        layer(c, p, Math.max(0, local), side);
        c.restore();
        continue;
      }
      let b = buffers.get(c);
      if (!b || b.width !== side) {
        b =
          typeof document === "undefined"
            ? new c.canvas.constructor(side, side)
            : document.createElement("canvas");
        b.width = b.height = side;
        buffers.set(c, b);
      }
      const ctx = b.getContext("2d", {
        willReadFrequently: !!c.getContextAttributes?.().willReadFrequently,
      });
      ctx.clearRect(0, 0, side, side);
      ctx.save();
      place(ctx, p, key, side);
      layer(ctx, p, Math.max(0, local), side);
      ctx.restore();
      c.save();
      c.globalCompositeOperation = p.blend;
      c.globalAlpha = opacity / 100;
      c.drawImage(b, 0, 0);
      c.restore();
    }
  }
  const shotTypes = new Set(motions.slice(10).map((row) => row[0]));
  const isShot = (motion) =>
    shotTypes.has(motion) || !!root.Flare?.extras?.has(motion);
  const projectiles = new WeakMap();
  // Work in 256px atlas coordinates. The selected skill is the animated projectile core.
  function spectacle(c, p, t, sprite) {
    const col = p.color,
      S = p.size / 90,
      R = p.reach,
      M = p.motion;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    function line(pts, width, color, alpha = 1, fill = false) {
      c.globalAlpha = clamp(alpha);
      c.strokeStyle = c.fillStyle = color;
      c.lineWidth = width;
      c.beginPath();
      for (const [x, y] of pts) c.lineTo(x, y);
      if (fill) c.fill();
      else c.stroke();
    }
    function halo(x, y, r, power = 1, color = col) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.18, color);
      g.addColorStop(1, color + "00");
      c.globalAlpha = clamp((power * p.power) / 85);
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function orb(x, y, r, alpha = 1) {
      c.globalAlpha = clamp(alpha);
      c.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    }
    function ring(x, y, r, ratio, width, alpha, color = col) {
      c.beginPath();
      c.ellipse(x, y, r, r * ratio, 0, 0, tau);
      c.globalAlpha = clamp(alpha);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
    function burst(x, y, q, r) {
      const a = 1 - q * 0.57;
      ring(x, y, r * Math.sqrt(q), 0.25, 2, a);
      ring(x, y, r * Math.sqrt(q) * 0.8, 0.24, 1, a, "white");
      halo(x, y, r * 0.85, 1.7 * a);
      orb(x, y - 5, r * (0.3 + 0.42 * Math.sin(q * Math.PI)), a);
      for (let i = 0; i < p.particles; i++) {
        const vx = Math.sin(i * 42) * (0.45 + 0.55 * Math.cos(i * 74)),
          vy = 0.45 + 0.8 * Math.abs(Math.sin(i * 53));
        const px = x + r * vx * q,
          py = y - r * (vy * q * 2.1 - 1.58 * q * q);
        line(
          [
            [px, py],
            [px - 7 * vx, py + 6 * (vy - 1.5 * q)],
          ],
          1 + (i % 3) * 0.45,
          i % 4 ? col : "white",
          a,
        );
      }
    }
    if (root.Flare.extras?.has(M)) {
      root.Flare.extraFX({ c, p, t, M, S, R, col, orb, halo, ring, line, tau });
      return;
    }
    if (M === "meteor" || M === "rain") {
      const count = M === "rain" ? p.shots : 1;
      for (let i = 0; i < count; i++) {
        const q = count === 1 ? t : (t - (0.52 * i) / (count - 1)) / 0.48;
        if (q < 0 || q > 1) continue;
        const dx = count === 1 ? 0 : (((i * 0.618 + 0.5) % 1) - 0.5) * 159;
        const ground = count === 1 ? R * 0.72 : 25 + 45 * Math.sin(i * 24);
        const r = (count === 1 ? 29 : 13) * S;
        if (q >= 0.64) {
          burst(dx, ground, (q - 0.64) / 0.36, r * 2.85);
          continue;
        }
        const v = q / 0.64,
          d = 0.35 * v + 0.65 * v * v;
        const x = dx + (1 - d) * R * (count === 1 ? 0.52 : 0.32),
          y = -R + (ground + R) * d;
        c.save();
        c.translate(x, y);
        c.rotate(count === 1 ? 0.294 : 0.23);
        const len = p.trail * 1.9;
        if (len) {
          const grad = c.createLinearGradient(0, 0, 0, -len);
          grad.addColorStop(0, "#fff7ce");
          grad.addColorStop(0.22, col);
          grad.addColorStop(1, col + "00");
          for (let j = 0; j < 15; j++) {
            const h = len * (0.55 + 0.43 * Math.sin(j * 12 + t * 32)),
              w = (j - 7) * r * 0.08;
            line(
              [
                [w - r * 0.16, 1],
                [w * 1.7, -h * 0.45],
                [w * 1.5 + Math.sin(j * 9 + t * 46) * r * 0.32, -h],
                [w + r * 0.19, 0],
              ],
              1,
              grad,
              0.6,
              true,
            );
          }
          for (let j = 0; j < p.particles / 2; j++) {
            const a = (t * 2.7 + j * 0.618) % 1,
              X = r * Math.sin(j * 42) * (1 + a);
            line(
              [
                [X, -a * len],
                [X, -a * len - 7],
              ],
              1.1,
              j % 3 ? col : "white",
              1 - a,
            );
          }
        }
        halo(0, 0, r * 1.48, 0.76);
        orb(0, 0, r * 1.2);
        c.restore();
      }
    } else if (M === "beam") {
      const q = clamp((t - 0.14) * 4),
        x = -R + 2 * R * q,
        w = (0.18 + 0.82 * Math.sin(t * Math.PI)) * S;
      orb(-R, 0, 22 * S);
      halo(-R, 0, 42);
      for (const [width, alpha] of [
        [48, 0.1],
        [25, 0.25],
        [13, 0.57],
        [5, 1],
      ])
        line(
          [
            [-R, 0],
            [x, 0],
          ],
          width * w,
          width === 5 ? "white" : col,
          alpha,
        );
      for (let k = 0; k < 3; k++)
        line(
          Array.from({ length: 51 }, (_, i) => [
            -R + ((x + R) * i) / 50,
            w * 13 * Math.sin(i * 0.33 + k * 2.09 - t * 23),
          ]),
          1.4,
          col,
          0.9,
        );
      for (let i = 0; i < p.particles; i++) {
        const z = (i * 0.618 + t * 3) % 1,
          X = -R + (x + R) * z,
          Y = Math.sin(i * 73) * 22 * w;
        line(
          [
            [X, Y],
            [Math.min(x, X + 12), Y],
          ],
          1,
          col,
          0.8,
        );
      }
      halo(x, 0, 42 * S);
      orb(x, 0, 20 * S);
    } else if (M === "chain") {
      const at = (i) => [-R + (2 * R * i) / p.shots, Math.sin(i * 2.17) * 45];
      const k = t * p.shots * 1.32;
      orb(...at(0), 19 * S);
      for (let i = 0; i < Math.min(p.shots, k); i++) {
        const [x, y] = at(i),
          [X, Y] = at(i + 1),
          q = clamp(k - i),
          a = clamp(1.3 - (k - i) / 5);
        const pts = Array.from({ length: 17 }, (_, j) => {
          const f = (j / 16) * q,
            noise =
              Math.sin(j * 113 + i * 30 + Math.floor(t * 32) * 16) *
              10 *
              Math.sin(Math.PI * f);
          return [x + (X - x) * f + noise, y + (Y - y) * f + noise * 0.67];
        });
        line(pts, 7 * S, col, a * 0.36);
        line(pts, 2 * S, "white", a);
        halo(...pts[16], 22 * S, a);
        orb(...pts[16], (9 + 10 * a) * S, Math.max(0.42, a));
      }
    } else if (M === "implosion") {
      for (let i = 0; i < p.shots; i++) {
        c.save();
        c.rotate(tau * (i / p.shots + t * 1.3));
        const r = R * (1 - t);
        const pts = Array.from({ length: 21 }, (_, j) => [
          (r + j) * Math.cos(-j * 0.07),
          (r + j) * Math.sin(-j * 0.07),
        ]);
        line(pts, 2, col, 0.65);
        orb(r, 0, 13 * S, 0.9);
        c.restore();
      }
      orb(0, 0, (12 + 37 * t * t) * S);
      halo(0, 0, 45 * t + 3, 0.82);
    } else if (M === "wave") {
      const r = R * (1 - (1 - t) ** 2);
      orb(0, 0, (17 + 18 * (1 - t)) * S, 1 - 0.65 * t);
      for (let i = 0; i < 5; i++)
        ring(
          0,
          0,
          Math.max(0.1, r - i * 3),
          1,
          i === 1 ? 3 : 1,
          1 - i * 0.16,
          i === 1 ? "white" : col,
        );
      for (let i = 0; i < p.particles; i++) {
        const h = i * 2.399,
          d = r * (1 + 0.1 * Math.sin(i * 67 + t * 8)),
          l = 4 + 12 * Math.sin(i * 21) ** 2;
        line(
          [
            [d * Math.cos(h), d * Math.sin(h)],
            [(d - l) * Math.cos(h), (d - l) * Math.sin(h)],
          ],
          1.5,
          col,
          0.92,
        );
      }
      for (let i = 0; i < p.shots; i++) {
        const h = (tau * i) / p.shots + t * 0.51;
        halo(r * Math.cos(h), r * Math.sin(h), 12 * S);
      }
    } else {
      for (let i = 0; i < p.shots; i++) {
        const q = (t - (0.65 * i) / (p.shots - 1)) / 0.35;
        if (q < 0 || q > 1) continue;
        const x = -R + (2 * R * i) / (p.shots - 1),
          y = 42 + Math.sin(i * 54) * 6,
          w = Math.min(22, (1.4 * R) / p.shots);
        const h =
          (0.13 + 0.87 * Math.sin(Math.PI * q) ** 0.65) *
          (86 + 27 * Math.cos(i * 40)) *
          S;
        line(
          [
            [x - w, y],
            [x - 7, y - h * 0.5],
            [x + h * 0.21, y - h],
            [x + w, y],
          ],
          1,
          col,
          0.73,
          true,
        );
        line(
          [
            [x, y],
            [x + h * 0.21, y - h],
            [x + w * 0.65, y - h * 0.4],
          ],
          1,
          "#ffffff",
          0.71,
          true,
        );
        orb(x, y, 18 * S);
        halo(x, y, 22);
      }
    }
  }
  function volley(c, p, t, side) {
    const single = p.motion === "forward",
      fan = p.motion === "fan";
    const count = single ? 1 : p.shots,
      heading = (p.heading * tau) / 360;
    const progress = Math.min(1, Math.max(0, (t - 0.08) / 0.83));
    const step = progress * (1.2 - 0.2 * progress);
    const origin = single ? -p.reach : fan ? -p.reach * 0.65 : 0;
    const length = step * p.reach * (single ? 2 : fan ? 1.65 : 1);
    const radius =
      (((single ? 28 : fan ? 16 : 17) * p.size) / 90) *
      (0.65 + 0.35 * Math.min(1, t / 0.1));
    const res = Math.max(48, Math.ceil((side * radius) / 128));
    let sprite = projectiles.get(c);
    if (!sprite || sprite.width !== res) {
      sprite =
        typeof document === "undefined"
          ? new c.canvas.constructor(res, res)
          : document.createElement("canvas");
      sprite.width = sprite.height = res;
      projectiles.set(c, sprite);
    }
    const g = sprite.getContext("2d", {
      willReadFrequently: !!c.getContextAttributes?.().willReadFrequently,
    });
    g.clearRect(0, 0, res, res);
    layer(g, { ...p, motion: "still", size: 94 }, t, res);
    c.save();
    c.translate(side / 2, side / 2);
    c.scale(side / 256, side / 256);
    c.rotate(heading);
    c.translate(origin, 0);
    c.globalCompositeOperation = "lighter";
    function ring(x, r, alpha) {
      c.globalAlpha = alpha;
      c.strokeStyle = p.color;
      c.lineWidth = 1.3;
      c.beginPath();
      c.arc(x, 0, r, 0, tau);
      c.stroke();
    }
    if (!single && !fan && p.motion !== "radial") {
      spectacle(c, p, t, sprite);
      c.restore();
      return;
    }
    if (t < 0.48) ring(0, 4 + 52 * t, 1 - t / 0.48);
    for (let i = 0; i < count; i++) {
      const angle = single
        ? 0
        : fan
          ? ((i / (count - 1) - 0.5) * p.spread * tau) / 360
          : (i * tau) / count;
      c.save();
      c.rotate(angle);
      c.translate(length, 0);
      const tail =
        Math.min(length, p.trail * (single ? 1.25 : 0.78)) *
        (1 - 0.65 * Math.max(0, (t - 0.91) / 0.09));
      if (tail > 0) {
        const grad = c.createLinearGradient(-tail, 0, 0, 0);
        grad.addColorStop(0, p.color + "00");
        grad.addColorStop(0.7, p.color + "ac");
        grad.addColorStop(1, "white");
        c.fillStyle = grad;
        for (const width of [0.48, 0.18, 0.05]) {
          c.globalAlpha = width > 0.3 ? 0.42 : 0.86;
          const w = radius * width;
          c.beginPath();
          c.moveTo(-tail, 0);
          c.quadraticCurveTo(-tail * 0.25, -w * 0.4, 0, -w);
          c.lineTo(0, w);
          c.quadraticCurveTo(-tail * 0.25, w * 0.4, -tail, 0);
          c.fill();
        }
        for (let k = 0; k < Math.ceil(p.particles / 6); k++) {
          const v = (k * 0.618 + t * 1.7) % 1,
            y = Math.sin(k * 52 + i * 17) * radius * (0.2 + v * 0.6);
          c.globalAlpha = 1 - v;
          c.fillStyle = k % 3 ? p.color : "#ffffff";
          c.fillRect(-tail * v, y, radius * 0.15, 0.9);
        }
      }
      if (t > 0.86) ring(0, radius * (0.2 + (t - 0.86) * 6), 0.92);
      c.globalAlpha = single ? 1 : Math.min(1, 1 / count + step * 2.4);
      c.drawImage(sprite, -radius, -radius, 2 * radius, 2 * radius);
      c.restore();
    }
    c.restore();
  }
  function layer(c, p, t, side) {
    if (isShot(p.motion)) return volley(c, p, t, side);
    const a = t * tau,
      u = 0.5 - 0.5 * Math.cos(a),
      f = p.power / 100,
      col = p.color,
      rgb = col.match(/\w\w/g).map((x) => parseInt(x, 16)),
      ice = "rgb(" + rgb.map((x) => Math.round(177 + x * 0.3)).join(",") + ")";
    let seed = 777;
    function r() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    c.save();
    c.translate(side / 2, side / 2);
    c.scale((side * p.size) / 51200, (side * p.size) / 51200);
    switch (p.motion) {
      case "sweep":
        c.translate(270 * t - 135, 30 * Math.sin(a));
        break;
      case "fall":
        c.translate(0, 280 * t * t - 140);
        break;
      case "rise":
        c.translate(25 * Math.sin(a * 2), 130 - 260 * t);
        break;
      case "orbit":
        c.translate(80 * Math.cos(a), 80 * Math.sin(a));
        break;
      case "dash":
        c.translate(140 * Math.tanh(7 * (t - 0.5)), 60 - 120 * t);
        c.rotate(-0.35);
        break;
      case "spiral":
        c.translate(
          110 * (1 - t) * Math.cos(2 * a),
          110 * (1 - t) * Math.sin(2 * a),
        );
        c.rotate(a);
        break;
      case "pulse":
        c.scale(0.56 + 0.54 * u, 0.56 + 0.54 * u);
        break;
      case "spin":
        c.rotate(-a);
        break;
      case "arc":
        c.translate(260 * t - 130, 75 - 180 * Math.sin(t * Math.PI));
        break;
    }
    c.rotate((p.angle * tau) / 360);
    c.globalCompositeOperation = "lighter";
    function glow(x, y, R, b = 0.5, color = col) {
      const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, color);
      g.addColorStop(0.35, color + "66");
      g.addColorStop(1, color + "00");
      c.globalAlpha = Math.min(1, b * f);
      c.fillStyle = g;
      c.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    function path(pts, w = 2, b = 1, color = col, fill = false) {
      c.beginPath();
      for (const [x, y] of pts) c.lineTo(x, y);
      c.globalAlpha = Math.min(1, Math.max(0, b));
      c.lineWidth = w;
      c.strokeStyle = c.fillStyle = color;
      if (fill) c.fill();
      else c.stroke();
    }
    function polar(R, h) {
      return [R * Math.cos(h), R * Math.sin(h)];
    }
    function arc(R, h, len, w, b, color = col, n = 88) {
      path(
        Array.from({ length: n + 1 }, (_, i) => polar(R, h + (len * i) / n)),
        w,
        b,
        color,
      );
    }
    function gem(x, y, s, b = 1, k = 0.26) {
      path(
        [
          [x, y - s],
          [x + s * k, y],
          [x, y + s],
          [x - s * k, y],
        ],
        1,
        b,
        ice,
        true,
      );
    }
    function star(x, y, s, b = 1) {
      glow(x, y, Math.min(s * 2, 215), b);
      gem(x, y, s, b, 0.13);
      path(
        [
          [x - s * 0.84, y],
          [x, y - 1.8],
          [x + s * 0.84, y],
          [x, y + 1.8],
        ],
        1,
        b,
        ice,
        true,
      );
    }
    function rune(R, h, N) {
      arc(R, h, tau, 1.6, 0.9);
      arc(R - 5, h, tau, 1, 0.52);
      for (let i = 0; i < N; i++) {
        c.save();
        c.rotate(h + (i * tau) / N);
        path(
          [
            [-5, -R + 11],
            [0, -R + 19],
            [5, -R + 11],
            [0, -R + 8],
            [-5, -R + 11],
          ],
          1.6,
          0.85,
        );
        path(
          [
            [0, -R + 12],
            [0, -R + 24],
          ],
          1,
          0.8,
          ice,
        );
        for (let j = 1; j < 5; j++) {
          let z = (j * tau) / N / 5 - tau / 4;
          path([polar(R - 10, z), polar(R - (j % 2 ? 14 : 18), z)], 1.4, 0.65);
        }
        c.restore();
      }
    }
    // Each rank adds motion at a different radius. Keep the core silhouette readable.
    const fusionIndex = fusions.findIndex((e) => e[0] === p.fusion);
    if (fusionIndex >= 0) {
      const pair = fusions[fusionIndex];
      for (let k = 0; k < 2; k++) {
        const type = pair[k + 3],
          color = elements[type][3],
          count = 5 + type;
        for (let i = 0; i < count; i++) {
          c.save();
          const theta =
            (tau * i) / count + (k ? 1 : -1) * a + fusionIndex * 0.29;
          c.rotate(theta);
          const R = 144 + 32 * Math.cos(a * 2 + (tau * i) / count) + k * 28;
          glow(R, 0, 42, 0.64, color);
          switch (type) {
            case 0:
              path(
                [
                  [R - 12, 10],
                  [R - 28, -34],
                  [R - 19, -27],
                  [R - 30, -76],
                  [R + 8, -32],
                  [R + 11, 4],
                  [R, 18],
                ],
                1,
                0.82,
                color,
                true,
              );
              path(
                [
                  [R - 2, 9],
                  [R - 10, -35],
                  [R + 6, -9],
                ],
                1,
                0.93,
                "#ffe797",
                true,
              );
              break;
            case 1:
              path(
                [
                  [R - 22, 0],
                  [R, -12],
                  [R + 45, 0],
                  [R, 12],
                  [R - 22, 0],
                ],
                2,
                0.93,
                color,
              );
              path(
                [
                  [R - 21, 0],
                  [R + 43, 0],
                  [R, -11],
                ],
                1,
                0.62,
                color,
                true,
              );
              break;
            case 2: {
              const pts = Array.from({ length: 15 }, (_, j) =>
                polar(R + 11 * Math.sin(j * 19 + 5 * a + i), j * 0.048),
              );
              path(pts, 5, 0.42, color);
              path(pts, 1.5, 1, color);
              break;
            }
            case 3:
              for (let j = 0; j < 4; j++)
                arc(R + j * 3, -0.56, 0.48, 3, 0.7 - j * 0.13, color);
              star(R, 0, 13);
              break;
            case 4:
              path(
                [
                  [R - 28, 0],
                  [R - 6, -19],
                  [R + 25, -16],
                  [R + 49, 0],
                  [R + 15, 11],
                  [R - 6, 14],
                ],
                1,
                0.69,
                color,
                true,
              );
              path(
                [
                  [R - 28, 0],
                  [R + 41, -1],
                ],
                1.7,
                0.9,
                ice,
              );
              break;
          }
          c.restore();
        }
      }
    }
    if (p.tier) {
      const gold = "#ffb641";
      for (let i = 0; i < 6; i++) {
        const h = a + (i * tau) / 6;
        const R = 165 + 13 * Math.sin(2 * a + (i * tau) / 3);
        glow(...polar(R, h), 40, 0.58);
        star(...polar(R, h), 9 + 6 * u);
        arc(R, h - 0.48, 0.44, 2, 0.68);
      }
      if (p.tier >= 2) {
        for (let i = 0; i < 18; i++) {
          c.save();
          c.rotate((i * tau) / 18 - a / 3);
          const d = 190 + 7 * Math.cos(a + 2 * i);
          path(
            [
              [d - 13, 0],
              [d, 5],
              [d + 16, 0],
              [d, -5],
              [d - 13, 0],
            ],
            1.8,
            0.95,
          );
          path(
            [
              [d - 6, 0],
              [d + 11, 0],
            ],
            2,
            0.87,
            ice,
          );
          c.restore();
        }
      }
      if (p.tier >= 3) {
        for (let i = 0; i < 3; i++) {
          const h = (i * tau) / 3 - a;
          for (let j = 0; j < 25; j++) {
            const q = j / 25,
              R = 215 - 66 * q * q,
              z = h - q * 1.66;
            arc(R, z, 0.077, 5 * (1 - q), 1 - q * 0.93, j < 5 ? ice : col, 4);
            if (j % 3 === 0) glow(...polar(R, z), 22, 0.46 * (1 - q));
          }
          star(...polar(215, h), 24);
        }
      }
      if (p.tier >= 4) {
        for (let i = 0; i < 8; i++) {
          c.save();
          c.rotate((i * tau) / 8 + a / 8);
          const d = 224 + 10 * u;
          path(
            [
              [181, 0],
              [211, 10],
              [d + 14, 0],
              [211, -10],
              [181, 0],
            ],
            2,
            0.96,
            gold,
          );
          path(
            [
              [195, 0],
              [211, 6],
              [d + 8, 0],
              [211, -6],
            ],
            1,
            0.87,
            gold,
            true,
          );
          glow(211, 0, 32, 0.68, gold);
          gem(211, 0, 9);
          arc(210, 0.08, 0.61, 1.6, 0.85, gold);
          c.restore();
        }
      }
      if (p.tier === 5) {
        for (let i = 0; i < 12; i++) {
          const h = (i * tau) / 12 + a / 6;
          const pts = [];
          for (let j = 0; j < 17; j++) {
            const R = 138 + j * 6 + Math.sin(19 * i + 9 * j + a * 4) * 8;
            pts.push(
              polar(R, h + j * 0.019 + 0.03 * Math.sin(i * 4 + j * 7 + a * 6)),
            );
          }
          path(pts, 5, 0.32, "#ff4499");
          path(pts, 1.5, 0.99, ice);
          glow(...pts[16], 32, 0.95, "#ff348d");
          star(...pts[16], 8 + 10 * u);
        }
        arc(126 + t * 124, 0, tau, 3, Math.sin(t * Math.PI) * 0.72, "#ff8fc5");
      }
    }
    function cut(h) {
      c.save();
      c.rotate(h);
      let bands = [[], [], []],
        edge = [];
      for (let i = 0; i <= 88; i++) {
        const q = i / 88,
          z = q * 3.95 - 3.1 + 0.7 * u,
          w = Math.sin(q * Math.PI) ** 1.5;
        const pt = (s, H) => [
          197 * Math.cos(H) * s,
          121 * Math.sin(H) * s + 52,
        ];
        const P = pt(1, z);
        if (i % 3 == 0) glow(...P, 58, 0.24 * w);
        edge.push(P);
        [0.44, 0.21, 0.067].forEach((back, j) =>
          bands[j].push(pt(1 - back * w, z)),
        );
      }
      bands.forEach((band, i) =>
        path(
          [...edge, ...band.reverse()],
          1,
          [0.23, 0.8, 1][i],
          i === 2 ? ice : col,
          true,
        ),
      );
      c.restore();
    }
    const id = p.id;
    glow(0, 0, 230, 0.24 + 0.24 * u);
    if (id === "nova" || id === "shield") {
      let R = 148 + 10 * u;
      rune(R + 16, a / 6, 12);
      arc(R - 14, 0, tau, 2, 0.95);
      arc(R - 20, 0, tau, 1, 0.55);
      for (let j = 0; j < 2; j++)
        arc(R - 17, a / 3 + j * Math.PI, tau, 2, 0.68, col, 3);
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i * tau) / 6 + a / 3);
        glow(R, 0, 52, 0.74);
        star(R + 16, 0, 11 + u * 9);
        arc(R + 23, 0.05, 0.95, 3, 0.65);
        path(
          [
            [R - 18, 0],
            [R + 12, -9],
            [R + 43, 0],
            [R + 12, 9],
            [R - 18, 0],
          ],
          2,
          0.95,
        );
        if (id === "nova") {
          let x = 114 + 6 * u;
          path(
            [
              [18, 0],
              [72, -12],
              [x, 0],
              [72, 12],
            ],
            1,
            0.55,
            col,
            true,
          );
          path(
            [
              [8, 0],
              [x, 0],
            ],
            3,
            1,
            ice,
          );
          for (let j of [1, -1])
            path(
              [
                [37, 0],
                [69, 31 * j],
                [62, 12 * j],
                [94, 20 * j],
                [80, 7 * j],
              ],
              2,
              0.95,
            );
        }
        c.restore();
      }
      if (id === "shield") {
        let s = [
          [0, -92],
          [75, -55],
          [61, 23],
          [42, 58],
          [0, 98],
          [-42, 58],
          [-61, 23],
          [-75, -55],
          [0, -92],
        ];
        path(s, 1, 0.22, col, true);
        path(s, 6, 1);
        path(s, 2, 1, ice);
        gem(0, 0, 69, 0.85, 0.45);
      }
      glow(0, 0, 105, 1);
      star(0, 0, 42 + u * 18);
    } else if (id === "slash" || id === "blade") {
      cut(-0.65);
      if (id === "blade") cut(0.65);
      star(97, -90, 34 * u);
    } else if (id === "bolt") {
      for (let k = -2; k <= 2; k++) {
        let pts = [[0, -203]];
        for (let i = 1; i < 15; i++)
          pts.push([
            k * i * 4 + Math.sin(i * 27 + Math.floor(t * 12) + k) * 32,
            -203 + i * 24,
          ]);
        for (let q of pts) glow(...q, k ? 30 : 72, 0.45);
        path(pts, k ? 2 : 12, 0.85);
        path(pts, k ? 1 : 4, 0.9, ice);
      }
      star(0, 134, 64);
      glow(0, 134, 97);
    } else if (id === "heal") {
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * tau) / 8 + a / 8);
        arc(144, 0, 0.55, 4, 0.8);
        gem(0, 110, 39, 0.55, 0.45);
        c.restore();
      }
      for (let j = 0; j < 2; j++) {
        c.rotate(tau / 4);
        path(
          [
            [-69, 0],
            [69, 0],
          ],
          39,
          0.87,
        );
        path(
          [
            [-69, 0],
            [69, 0],
          ],
          25,
          0.87,
          ice,
        );
      }
      glow(0, 0, 160, 0.9);
    } else if (id === "void") {
      for (let i = 0; i < 8; i++) {
        let pts = [];
        for (let j = 0; j < 82; j++) {
          let q = j / 82,
            P = polar(51 + q * q * 146, a + (i * tau) / 8 + q * 3);
          pts.push(P);
          if (j % 5 === 0) glow(...P, 43, 0.33);
        }
        path(pts, 2, 0.83);
        path(pts.slice(0, 35), 5, 0.9);
      }
      arc(50, 0, tau, 4, 1, ice);
    } else if (id === "comet") {
      c.save();
      c.rotate(0.76);
      c.translate(0, 105 * u - 42);
      for (let i = 0; i < 28; i++) {
        let x = r() * 97 - 48;
        path(
          [
            [x - 9, 0],
            [x, -90 - r() * 110],
            [x + 9, 0],
          ],
          1,
          0.4,
          col,
          true,
        );
      }
      for (let j = 0; j < 6; j++) glow(0, -j * 12, 88, 0.68);
      arc(55, 0, tau, 6, 1);
      star(0, 0, 60);
      c.restore();
    } else {
      for (let i = 0; i < 32; i++) {
        c.save();
        c.rotate((i * tau) / 32 + a / 8);
        let L = (i % 4 ? 50 + r() * 70 : 184) * (0.7 + 0.3 * u);
        path(
          [
            [0, -L],
            [-14, -25],
            [14, -25],
          ],
          1,
          0.7,
          col,
          true,
        );
        gem(0, -L * 0.49, L * 0.49, 0.7, 0.05);
        glow(0, -L * 0.6, 49, 0.43);
        c.restore();
      }
      arc(63 + 116 * t, 0, tau, 5, 1 - t);
      star(0, 0, id === "star" ? 209 : 83);
      if (id === "fire")
        for (let i = 0; i < 44; i++) {
          let P = polar(r() * 149, r() * tau);
          glow(P[0], P[1] - 40 * u, 20 + r() * 36, 0.72, "#ff490a");
        }
    }
    for (let i = 0; i < p.particles; i++) {
      let q = (r() + t) % 1,
        h = r() * tau,
        L = 2 + r() * 7,
        b = Math.sin(q * Math.PI),
        [x, y] = polar(64 + q * 167, h + 0.22 * q);
      if (id === "heal") y = 191 - 382 * q;
      glow(x, y, L * 3, 0.76 * b);
      if (i % 6 === 0) star(x, y, L * 1.7, b);
      else gem(x, y, L, b, 0.43);
    }
    c.restore();
  }
  function enhance(input, index, changes) {
    const p = recipe(input);
    if (!Number.isInteger(index) || !p.layers[index])
      throw Error("Layer index out of range");
    p.layers[index] = track({ ...p.layers[index], ...changes });
    return p;
  }
  root.Flare = {
    all,
    recipe,
    draw,
    tiers,
    track,
    range,
    enhance,
    elements,
    fusions,
    motions,
    isShot,
    sample,
  };
})(globalThis);
