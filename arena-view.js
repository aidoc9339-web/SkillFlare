(function (F) {
  function drawArena(c, s, sheet, en = false) {
    const h = s.hero,
      b = s.boss,
      t = s.frame,
      pi = Math.PI * 2,
      phase = s.phase;
    const warm = ["", "#ff955f", "#ff618e", "#da82ff"][phase];
    const text = (msg, x, y, size, color = "#fff", align = "center") => {
      c.font = "bold " + size + "px Arial,sans-serif";
      c.textAlign = align;
      c.lineWidth = 4;
      c.strokeStyle = "#090e21";
      c.strokeText(msg, x, y);
      c.fillStyle = color;
      c.fillText(msg, x, y);
    };
    function rect(x, y, w, height, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, height);
    }
    function line(x, y, X, Y, w, col) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.stroke();
    }
    function ring(x, y, r, ry, col, fill = false) {
      c.beginPath();
      c.ellipse(x, y, r, ry, 0, 0, pi);
      if (fill) {
        c.fillStyle = col;
        c.fill();
      } else {
        c.lineWidth = 2;
        c.strokeStyle = col;
        c.stroke();
      }
    }
    function light(x, y, r, col) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      c.save();
      c.globalCompositeOperation = "lighter";
      rect(x - r, y - r, 2 * r, 2 * r, g);
      c.restore();
    }
    c.save();
    const grad = c.createLinearGradient(0, 0, 0, 540);
    ["#090d24", "#393171", warm, "#2b3255", "#0d1328"].forEach((v, i) =>
      grad.addColorStop([0, 0.22, 0.36, 0.37, 1][i], v),
    );
    rect(0, 0, 960, 540, grad);
    light(480, 139, 104, warm + "99");
    ring(480, 139, 44, 44, "#fff5e3", true);
    ring(480, 139, 38, 38, "#201c40", true);
    for (let i = 0; i < 90; i++)
      rect((i * 163) % 960, (i * 73) % 184, 2, 2, "#fff6dba0");
    for (let j = 0; j < 2; j++) {
      c.fillStyle = j ? "#141633" : "#322653";
      c.beginPath();
      c.moveTo(0, 202);
      for (let i = 0; i < 33; i++)
        c.lineTo(
          i * 30,
          156 + j * 24 + 19 * Math.sin(i * 2.78 + j) - Math.abs(i - 16) * 2,
        );
      c.lineTo(960, 202);
      c.fill();
    }
    for (let i = -8; i <= 8; i++)
      line(480 + i * 62, 201, 480 + i * 126, 540, 2, "#7988cb30");
    for (let i = 0; i < 7; i++)
      line(
        0,
        202 + i * 36 + i * i * 3,
        960,
        202 + i * 36 + i * i * 3,
        2,
        "#8d99c235",
      );
    for (const r of [206, 224]) ring(480, 344, r, r * 0.54, "#91a5f524");
    for (const a of [35, 267, 693, 925]) {
      rect(a - 11, 131, 22, 70, "#11172c");
      rect(a - 18, 130, 36, 9, "#0a0d20");
      light(a, 121, 43, warm);
      ring(a, 121, 4, 8 + Math.sin(t * 0.2), "#fff1ba", true);
    }
    for (const e of [h, ...s.enemies])
      if (e.hp) ring(e.x, e.y, e.boss ? 78 : 40, 10, "#08081cba", true);
    for (const a of s.areas) {
      const q = Math.min(1, (t - a.at) / (a.hit - a.at)),
        col = q === 1 ? "#ffdd98" : "#ff534b";
      c.save();
      c.globalAlpha = q === 1 ? 1 - (t - a.hit) / 13 : 1;
      if (a.kind === "ray") {
        line(
          a.x,
          a.y,
          a.x + 1100 * Math.cos(a.angle),
          a.y + 1100 * Math.sin(a.angle),
          2 + q * 4,
          col + "b5",
        );
      } else if (["row", "column"].includes(a.kind)) {
        const row = a.kind === "row";
        const bar = (r, col) =>
          row
            ? rect(0, a.y - r, 960, 2 * r, col)
            : rect(a.x - r, 160, 2 * r, 380, col);
        bar(a.r, col + "66");
        bar(a.r * q, col + "66");
        bar(2, "#ffe2bf");
      } else {
        ring(a.x, a.y, a.r, a.r, col + "4a", true);
        ring(a.x, a.y, a.r, a.r, col);
        ring(a.x, a.y, a.r * q, a.r * q, "#ffcc87");
        if (q === 1) {
          light(a.x, a.y - 50, a.r, col);
          line(a.x, a.y - 155, a.x, a.y, 22, col);
        }
      }
      c.restore();
    }
    function actor(e) {
      const player = e === h,
        x = e.x,
        y = e.y,
        face = player ? h.face : h.x < x ? 1 : -1;
      const i = player
        ? h.hurt > t
          ? 4
          : h.dash > t
            ? 5
            : h.cast > t
              ? 3
              : h.run
                ? 5
                : 0
        : e.hurt > t
          ? 10
          : e.cast > t
            ? 9
            : 8;
      const [sx, sy, w, height] = F.cells[i],
        z = player ? 0.345 : e.boss ? 0.485 : 0.26;
      if (e.boss) {
        light(x, y - 90, 116, warm + "69");
        for (const side of [-1, 1])
          for (let j = 0; j < phase + 1; j++) {
            const a = x + side * (72 + 9 * j),
              v = y - 150 + j * 21 + Math.cos(t * 0.06) * 5;
            line(x, y - 46, a, v, 11, "#491d35");
            line(x, y - 47, a, v, 3, warm);
            light(a, v, 15, warm);
          }
      }
      c.save();
      const lift =
        player && h.run
          ? Math.abs(Math.sin(t * 0.27)) * 6
          : !player && !e.boss && !(e.cast > t)
            ? Math.abs(Math.sin(t * 0.21)) * 4
            : 0;
      if (player && h.dash > t) {
        for (let j = 3; j >= 1; j--) {
          c.save();
          c.translate(x - h.dx * j * 21, y - h.dy * j * 21 - lift);
          c.scale(face, 1);
          c.globalAlpha = 0.41 / j;
          c.drawImage(
            sheet,
            sx,
            sy,
            w,
            height,
            (-w * z) / 2,
            -height * z,
            w * z,
            height * z,
          );
          c.restore();
        }
        light(x - h.dx * 31, y - h.dy * 31 - 40, 55, "#47f5ff97");
      }
      c.translate(x, y - lift);
      c.scale(face, 1);
      if (player && h.guard > t) c.globalAlpha = 0.68;
      c.drawImage(
        sheet,
        sx,
        sy,
        w,
        height,
        (-w * z) / 2,
        -height * z,
        w * z,
        height * z,
      );
      c.restore();
      if (!player && !e.boss) {
        rect(x - 28, y - 90, 56, 6, "#090c20");
        rect(x - 28, y - 90, (56 * e.hp) / e.max, 5, "#fa7776");
      }
      if (e.hurt > t) light(x, y - 50, 44, player ? "#ff756580" : "#fff6bd61");
      if (player && h.guard > t) ring(x, y - 48, 55, 65, "#72faff");
      if (player && h.buff > t) ring(x, y, 54, 14, "#b28bff");
    }
    for (const e of [...s.enemies, h]
      .filter((e) => e.hp)
      .sort((a, b) => a.y - b.y))
      actor(e);
    if (s.aim) {
      const { x, y } = s.aim;
      ring(x, y, 18, 18, "#76ffe9");
      line(x - 24, y, x + 24, y, 2, "#76ffe9");
      line(x, y - 24, x, y + 24, 2, "#76ffe9");
    }
    for (const a of s.pulses) {
      const r = a.cast.slot.radius;
      if (!r) continue;
      const col = a.cast.slot.core.color;
      ring(a.x, a.y, r, r, col + "18", true);
      ring(a.x, a.y, r, r, col + "bc");
      const k = (((t - a.at) % 10) + 1) / 10;
      ring(a.x, a.y, r * k, r * k, col + "7a");
    }
    for (const q of s.missiles) {
      if (q.at > t) continue;
      const slot = q.cast.slot,
        col = slot.core.color;
      const y = q.y - 45;
      line(q.x - 6 * q.dx, y - 6 * q.dy, q.x, y, 10, col + "88");
      line(q.x - 4 * q.dx, y - 4 * q.dy, q.x, y, 3, "#ebffff");
      light(q.x, y, 34, col);
      ring(q.x, q.y, 8, 4, col, true);
      c.save();
      c.translate(q.x - 33, y - 33);
      F.draw(c, slot.orb, 0.15 + ((t - q.at) % 30) / 45, 66);
      c.restore();
    }
    for (const f of s.fx) {
      const side = f.self ? 213 : f.kind === "ult" ? 387 : 264;
      c.save();
      c.translate(f.x - side / 2, f.y - 57 - side / 2);
      F.draw(c, f.p, (t - f.at) / (f.end - f.at), side);
      c.restore();
      if (t >= f.hit && t < f.hit + 12)
        ring(
          f.x,
          f.y,
          20 + 8 * (t - f.hit),
          14 + 3 * (t - f.hit),
          f.self ? "#67ffb9" : "#ffd282",
        );
    }
    for (const spark of s.sparks) {
      const age = t - spark.at;
      c.save();
      c.globalAlpha = 1 - age / 12;
      light(spark.x, spark.y - 45, 46, spark.color);
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 8 + 0.14 * age,
          dx = Math.cos(a),
          dy = Math.sin(a),
          r = 11 + age * 4;
        line(
          spark.x + dx * r,
          spark.y - 45 + dy * r,
          spark.x + dx * (r + 19),
          spark.y - 45 + dy * (r + 19),
          3,
          "#fff6c5",
        );
      }
      c.restore();
    }
    if (s.combo && t - s.lastHit < 90)
      text(s.combo + " HIT", 32, 111, 25, "#ffda8a", "left");
    for (const q of s.shots) {
      const y = q.y - 23,
        col = q.target ? "#52deff" : "#ff5130";
      line(q.x, q.y, q.x, y, 1, col);
      ring(q.x, q.y, 7, 4, col, true);
      line(q.x, q.y - 23, q.x - 4 * q.dx, y - 4 * q.dy, 6, col);
      light(q.x, y, 27, col);
      ring(q.x, y, q.target ? 6 : 10, q.target ? 6 : 10, "#fff6ca", true);
    }
    ring(h.x, h.y, 12, 6, "#6ffbff", true);
    for (const l of s.labels) {
      c.save();
      c.globalAlpha = Math.min(1, (42 - t + l.at) / 12);
      text(l.text, l.x, Math.max(101, l.y - (t - l.at) * 1.25), 24, l.color);
      c.restore();
    }
    rect(0, 0, 960, 76, "#090d20ec");
    function bar(e, x, w, name, col) {
      text(name, x, 31, 18, col, "left");
      text(e.hp + " / " + e.max, x + w, 31, 18, "white", "right");
      rect(x, 44, w, 11, "#38344e");
      rect(x, 44, (w * e.hp) / e.max, 11, col);
    }
    bar(h, 25, 301, en ? "HERO" : "플레이어", "#63efdc");
    bar(b, 390, 545, en ? "CINDER KING" : "잿불 군주", warm);
    for (const pct of [0.35, 0.7]) rect(390 + 545 * pct, 41, 3, 17, "#0b1023");
    text("P" + phase, 689, 31, 20, warm);
    if (s.shift > t)
      text(
        (en ? "PHASE " : "페이즈 ") +
          phase +
          "   ·   " +
          (en
            ? phase === 2
              ? "Barrage"
              : "Rage"
            : phase === 2
              ? "연속 폭격"
              : "광폭화"),
        480,
        108,
        24,
        warm,
      );
    c.restore();
  }
  F.drawArena = drawArena;
})(globalThis.Flare);
