(function (F) {
  const groups = [
    [
      "projectile",
      "투사체",
      "Projectiles",
      [
        ...F.motions.slice(10, 13),
        ["parallel", "평행 다발", "Parallel"],
        ["salvo", "연사", "Salvo"],
        ["return", "부메랑", "Boomerang"],
        ["helix", "이중 나선", "Double helix"],
        ["seek", "유도탄", "Seeking"],
        ["bounce", "도탄", "Ricochet"],
        ["vortex", "회전 탄막", "Spiral barrage"],
        ["cross", "십자 포화", "Crossfire"],
        ["split", "분열탄", "Split shot"],
        ["lob", "곡사포", "Lob"],
      ],
    ],
    ["area", "광역 · 마법", "Area & magic", F.motions.slice(13, 20)],
    [
      "close",
      "근접 · 이동",
      "Melee & movement",
      [0, 1, 5, 8, 4, 6].map((i) => F.motions[i]),
    ],
    [
      "self",
      "자기 강화",
      "Self buffs",
      [
        ["healing", "자가 회복", "Healing", "#53ffac"],
        ["powerup", "파워업", "Power up", "#ffd35a"],
        ["rage", "버서커", "Berserker", "#ff3628"],
        ["guard", "보호막", "Barrier", "#60caff"],
        ["haste", "가속", "Haste", "#34ffe6"],
        ["mana", "마나 회복", "Mana regen", "#6895ff"],
      ],
    ],
    [
      "status",
      "상태이상",
      "Status ailments",
      [
        ["poison", "중독", "Poison", "#a8ee31"],
        ["stone", "석화", "Petrify", "#aeb4c6"],
        ["slow", "둔화", "Slow", "#ad82ff"],
        ["freeze", "빙결", "Freeze", "#62deff"],
        ["stun", "기절", "Stun", "#ffda52"],
        ["burn", "화상", "Burn", "#ff6926"],
        ["bleed", "출혈", "Bleed", "#ff315d"],
        ["shock", "감전", "Shock", "#dbbaff"],
        ["silence", "침묵", "Silence", "#f196ee"],
        ["curse", "저주", "Curse", "#bf4eff"],
      ],
    ],
  ];
  const extras = new Set();
  for (const group of groups)
    for (const row of group[3])
      if (!F.motions.some((m) => m[0] === row[0])) {
        F.motions.push(row);
        extras.add(row[0]);
      }
  function family(mode) {
    return groups.find((g) => g[3].some((m) => m[0] === mode))?.[0];
  }
  function bodily(mode) {
    return ["self", "status"].includes(family(mode));
  }
  function create(kind, motion, id = "fire", fusion = "none") {
    const row = F.motions.find((m) => m[0] === motion);
    if (!row) throw Error("Unknown motion");
    const color = row[3] || F.all.find((x) => x[0] === id)?.[3],
      body = bodily(motion),
      ult = kind === "ultimate";
    const core = {
      id,
      color,
      fusion,
      motion,
      shots: motion === "fan" ? 5 : 8,
      phase: body ? "state" : "attack",
      size: body ? 94 : 82,
    };
    if (!ult)
      return F.recipe({
        kind,
        frames: body ? 40 : 24,
        fps: 24,
        layers: [core],
      });
    const travel =
      family(motion) === "projectile" &&
      !["radial", "cross", "return", "vortex"].includes(motion);
    const endX = travel ? 79 : 0,
      endY = motion === "meteor" ? 57 : body ? 65 : 0;
    const layers = [
      {
        id: "nova",
        color,
        x: travel ? -80 : 0,
        y: body ? 60 : 0,
        end: 32,
        tier: 3,
        size: travel ? 34 : 62,
        phase: "cast",
        keys: [
          { at: 0, scale: 20 },
          { at: 650, turn: 60 },
          { at: 1000, turn: 130, alpha: 0 },
        ],
      },
      { ...core, start: 15, end: body ? 100 : 85, tier: 4, reach: 82 },
      body
        ? {
            id: "star",
            motion: "guard",
            color,
            phase: "aura",
            opacity: 48,
            start: 22,
            size: 110,
          }
        : {
            ...core,
            start: 31,
            end: 91,
            phase: "echo",
            size: 59,
            color: "#c1aaff",
            opacity: 65,
            heading: travel ? 0 : 12,
            y: travel ? -18 : 0,
            reach: 82,
          },
      {
        id: "star",
        motion: "wave",
        color,
        start: body ? 24 : 72,
        x: endX,
        y: endY,
        phase: "finish",
        reach: travel || body || endY ? 44 : 96,
        keys: [{ at: 0 }, { at: 550 }, { at: 1000, alpha: 0 }],
      },
      {
        id: body ? "heal" : "fire",
        motion: body ? "powerup" : "radial",
        color,
        start: body ? 33 : 75,
        phase: "finish",
        x: body ? 0 : endX,
        y: body ? 0 : endY,
        shots: 12,
        reach: travel || endY ? 45 : 89,
        size: body ? 90 : 62,
        opacity: 76,
        keys: [{ at: 0 }, { at: 650 }, { at: 1000, alpha: 0 }],
      },
    ];
    return F.recipe({ kind, frames: 48, fps: 22, layers });
  }
  function extraFX({ c, p, t, M, S, R, col, orb, halo, ring, line, tau }) {
    if (family(M) === "projectile") {
      const N = p.shots,
        D = R;
      function fly(path, q, size = 13) {
        const pts = Array.from({ length: 15 }, (_, j) =>
          path(Math.max(0, q - (j * p.trail) / 4500)),
        );
        if (p.trail)
          for (let k = 1; k < pts.length; k++) {
            line(
              [pts[k - 1], pts[k]],
              size * S * (1 - k / 15) * 0.9,
              col,
              0.25,
            );
            line(
              [pts[k - 1], pts[k]],
              size * S * (1 - k / 15) * 0.24,
              k < 4 ? "white" : col,
              0.86 - k * 0.05,
            );
          }
        orb(...pts[0], size * S);
        halo(...pts[0], size * S * 0.74, 0.74);
      }
      if (M === "return")
        fly(
          (q) => [
            -D + 2 * D * Math.sin(q * Math.PI),
            -D * 0.54 * Math.sin(q * tau),
          ],
          t,
          21,
        );
      if (M === "bounce")
        fly(
          (q) => [
            -D + 2 * D * q,
            1.4 * D * (Math.abs(((q * 4 + 0.5) % 2) - 1) - 0.5),
          ],
          t,
          18,
        );
      if (M === "lob")
        fly(
          (q) => [-D + 2 * D * q, D * (0.58 - 1.5 * Math.sin(q * Math.PI))],
          t,
          20,
        );
      if (M === "split" && t < 0.35)
        fly((q) => [-D + D * 0.75 * q, 0], t / 0.35, 20);
      for (let i = 0; i < (M === "cross" ? 4 : N); i++) {
        const v = i / (N - 1) - 0.5,
          h = (tau * i) / N;
        if (M === "parallel")
          fly((q) => [(2 * q - 1) * D, v * D * 1.5], t, Math.min(15, 82 / N));
        if (M === "salvo") {
          const q = (t - (0.62 * i) / (N - 1)) / 0.38;
          if (q >= 0 && q <= 1)
            fly(
              (z) => [
                (2 * z - 1) * D,
                Math.sin(i * 32) * 14 * Math.sin(z * Math.PI),
              ],
              q,
              16,
            );
        }
        if (M === "helix" && i < 2)
          fly(
            (q) => [
              (2 * q - 1) * D,
              Math.sin(q * tau * 2 + i * Math.PI) * D * 0.4,
            ],
            t,
            18,
          );
        if (M === "seek")
          fly(
            (q) => [
              (2 * q - 1) * D,
              v * D * 2 * Math.sin(q * Math.PI) + Math.sin(q * tau) * 15,
            ],
            t,
          );
        if (M === "vortex")
          fly(
            (q) => [
              q * D * Math.cos(h + q * tau * 0.76),
              q * D * Math.sin(h + q * tau * 0.76),
            ],
            t,
          );
        if (M === "cross")
          fly(
            (q) => [
              (2 * q - 1) * D * Math.cos((tau * i) / 4),
              (2 * q - 1) * D * Math.sin((tau * i) / 4),
            ],
            t,
            17,
          );
        if (M === "split" && t >= 0.35)
          fly(
            (q) => [
              -0.25 * D + 1.24 * D * q * Math.cos((v * p.spread * tau) / 360),
              1.24 * D * q * Math.sin((v * p.spread * tau) / 360),
            ],
            (t - 0.35) / 0.65,
          );
      }
      return;
    }
    const wave = 0.5 - 0.5 * Math.cos(2 * t * tau),
      hot = ["rage", "burn"].includes(M);
    const floor = 77,
      alpha = 0.66 + 0.3 * wave;
    c.save();
    c.scale(S, S);
    if (p.tier > 0) {
      for (let i = 0; i < p.tier * 2; i++) {
        const h = (t * tau) / (p.tier + 1) + (tau * i) / (p.tier * 2);
        const x = 68 * Math.cos(h),
          y = 72 * Math.sin(h);
        line(
          [
            [x - 3, y],
            [x, y - 7],
            [x + 3, y],
            [x, y + 7],
          ],
          1,
          p.tier >= 4 ? "#ffba4a" : col,
          0.9,
          true,
        );
        halo(x, y, 12, alpha);
      }
    }
    ring(0, floor, 57 + wave * 6, 0.24, 1.7, alpha);
    ring(0, floor, 48 + wave * 3, 0.24, 1, 0.55);
    for (let i = 0; i < 12; i++) {
      const h = (i * tau) / 12 + (t * tau) / 3;
      halo(55 * Math.cos(h), floor + 13 * Math.sin(h), 7, 0.78);
    }
    if (["healing", "mana", "poison", "bleed"].includes(M)) {
      const down = M === "bleed",
        tox = M === "poison";
      for (let i = 0; i < 16; i++) {
        const q = (i * 0.618 + t) % 1,
          x = 54 * Math.cos(i * 73) + 6 * Math.sin(q * tau + i),
          y = down ? -59 + 136 * q : floor - 151 * q;
        const b = Math.sin(Math.PI * q),
          r = 3 + 5 * b;
        halo(x, y, r * 2, 0.72 * b);
        if (tox) {
          ring(x, y, r * 0.74, 1, 1.1, b);
          line(
            [
              [x - r * 0.31, y - 2],
              [x - 1, y - r * 0.4],
            ],
            1.8,
            "white",
            b,
          );
        } else if (down)
          line(
            [
              [x, y - 12],
              [x - 3, y],
              [x, y + 4],
              [x + 3, y],
            ],
            1,
            col,
            b,
            true,
          );
        else if (M === "healing") {
          for (const z of [0, 1])
            line(
              [
                [x - r * z, y - r * (1 - z)],
                [x + r * z, y + r * (1 - z)],
              ],
              r * 0.52,
              col,
              b,
            );
        } else
          line(
            [
              [x, y - r],
              [x - 4, y],
              [x, y + r],
              [x + 4, y],
            ],
            1,
            col,
            b,
            true,
          );
      }
      if (tox)
        for (let i = 0; i < 10; i++)
          halo(
            44 * Math.cos(i * 6.9 + t * tau),
            51 + 16 * Math.cos(i * 11 + t * tau),
            36,
            0.17,
          );
    } else if (hot || M === "powerup" || M === "haste") {
      for (let i = 0; i < 28; i++) {
        const q = (i * 0.618 + t * (hot ? 3 : 2)) % 1,
          x = (i % 2 ? -1 : 1) * (28 + 32 * Math.abs(Math.sin(26 * i))),
          y = floor - q * 141;
        const len = 15 + 44 * Math.sin(i * 42) ** 2;
        const b = Math.sin(q * Math.PI);
        if (hot) {
          line(
            [
              [x - 6, y],
              [x - 8, y - len * 0.4],
              [x + Math.sin(i + t * 33) * 9, y - len],
              [x + 5, y - len * 0.4],
              [x + 6, y],
            ],
            1,
            col,
            0.6 * b,
            true,
          );
          halo(x, y, 21, b * 0.68);
        } else
          line(
            [
              [x, y],
              [x + (M === "haste" ? 24 : 0), y - len],
            ],
            1 + (i % 3),
            col,
            b,
          );
      }
      if (M === "rage")
        for (const d of [-1, 1]) {
          const x = 14 * d,
            y = -40;
          line(
            [
              [x - 10 * d, y + 3],
              [x + 11 * d, y - 4],
              [x + 5 * d, y + 3],
            ],
            1,
            "#ff3010",
            1,
            true,
          );
          halo(x, y, 15, 0.8);
        }
      if (M === "powerup")
        for (let i = 0; i < 3; i++)
          ring(0, 70 - ((t + i / 3) % 1) * 145, 55, 0.24, 1.2, 0.58);
    } else if (M === "guard") {
      ring(0, 0, 85 + wave * 3, 1.09, 3, 0.7);
      for (let i = 0; i < 10; i++) {
        const h = (t * tau) / 5 + (i * tau) / 10,
          x = 84 * Math.cos(h),
          y = 92 * Math.sin(h);
        line(
          Array.from({ length: 7 }, (_, j) => [
            x + 13 * Math.cos((j * tau) / 6),
            y + 13 * Math.sin((j * tau) / 6),
          ]),
          1.4,
          col,
          alpha,
        );
      }
    } else if (M === "stun") {
      ring(0, -77, 44, 0.27, 1, 0.7);
      for (let i = 0; i < 4; i++) {
        const h = t * tau + (i * tau) / 4,
          x = 44 * Math.cos(h),
          y = -77 + 12 * Math.sin(h);
        line(
          Array.from({ length: 10 }, (_, j) => [
            x + (j % 2 ? 5 : 12) * Math.cos((j * tau) / 10 + t * tau),
            y + (j % 2 ? 5 : 12) * Math.sin((j * tau) / 10 + t * tau),
          ]),
          1,
          col,
          1,
          true,
        );
        halo(x, y, 16, 0.78);
      }
    } else if (M === "silence" || M === "curse") {
      ring(0, -78, 19, 1, 2, alpha);
      line(
        [
          [-13, -91],
          [13, -65],
        ],
        3,
        col,
      );
      if (M === "curse") {
        line(
          [
            [13, -91],
            [-13, -65],
          ],
          3,
          col,
        );
        orb(0, -78, 28);
      }
      for (let i = 0; i < 6; i++)
        halo(
          44 * Math.cos(i + t * tau),
          -65 + 19 * Math.sin(i + t * tau),
          8,
          0.6,
        );
    } else if (M === "shock") {
      for (let d of [-1, 1]) {
        const pts = Array.from({ length: 24 }, (_, i) => [
          d * (42 + 14 * Math.sin(67 * i + Math.floor(t * 24) * 4)),
          i * 7 - 85,
        ]);
        line(pts, 5, col, 0.4);
        line(pts, 1.5, "white");
      }
    } else if (M === "slow") {
      for (let j = 0; j < 3; j++) {
        const y = 31 + j * 14 + wave * 4;
        ring(0, y, 42, 0.25, 2, 0.7);
        for (let k = 0; k < 10; k++) {
          const h = (k * tau) / 10 - (t * tau) / 4;
          ring(42 * Math.cos(h), y + 10 * Math.sin(h), 5, 0.65);
        }
      }
      for (let x of [-54, 54])
        line(
          [
            [x - 9, 10],
            [x, 19 + wave * 5],
            [x + 9, 10],
          ],
          3,
          col,
        );
    } else {
      const rock = M === "stone",
        q = Math.min(1, t * 1.85);
      for (let i = 0; i < 10; i++) {
        const x = (i - 4.5) * 11,
          h = q * (28 + Math.sin(i * 31) ** 2 * 78);
        line(
          [
            [x - 10, 75],
            [x - 8, 75 - h * 0.78],
            [x + (rock ? 1 : x * 0.29), 75 - h],
            [x + 9, 75 - h * (rock ? 0.83 : 0.47)],
            [x + 9, 75],
          ],
          1,
          col,
          rock ? 0.41 : 0.6,
          true,
        );
        line(
          [
            [x - 8, 75 - h * 0.78],
            [x + (rock ? 1 : x * 0.29), 75 - h],
            [x + 9, 75 - h * (rock ? 0.83 : 0.47)],
          ],
          1.6,
          "white",
          0.66,
        );
      }
    }
    c.restore();
  }
  Object.assign(F, { family, groups, create, bodily, extras, extraFX });
})(globalThis.Flare);
