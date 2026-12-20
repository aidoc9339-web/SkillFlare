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
      color: v.color ?? def[3],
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
    return { frames, fps, layers };
  }
  const tau = Math.PI * 2;
  // Quantize to the first included frame; sub-frame clips still get one sample.
  function range(p, count) {
    const first = Math.min(count - 1, Math.ceil((p.start * count) / 100));
    return [first, Math.max(first, Math.ceil((p.end * count) / 100) - 1)];
  }
  const buffers = new WeakMap();
  function draw(c, project, t, side) {
    for (const p of project.layers) {
      const [first, last] = range(p, project.frames);
      const index = Math.floor(t * project.frames + 1e-8);
      if (!p.visible || !p.opacity || index < first || index > last) continue;
      const local = (t - p.start / 100) / (p.end / 100 - p.start / 100);
      if (p.opacity === 100 && p.blend === "lighter") {
        c.save();
        c.translate((p.x * side) / 256, (p.y * side) / 256);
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
      const ctx = b.getContext("2d");
      ctx.clearRect(0, 0, side, side);
      ctx.save();
      ctx.translate((p.x * side) / 256, (p.y * side) / 256);
      layer(ctx, p, Math.max(0, local), side);
      ctx.restore();
      c.save();
      c.globalCompositeOperation = p.blend;
      c.globalAlpha = p.opacity / 100;
      c.drawImage(b, 0, 0);
      c.restore();
    }
  }
  function layer(c, p, t, side) {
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
  };
})(globalThis);
