// Studio-only guides. The engine interpolates the same data for every exporter.
(() => {
  const history = new WeakMap();
  let drawing = false,
    stroke = null;
  const fields = [
    ["x", "X", "X", -128, 128],
    ["y", "Y", "Y", -128, 128],
    ["scale", "크기 %", "Scale %", 1, 300],
    ["turn", "회전 °", "Turn °", -1080, 1080],
    ["alpha", "불투명도 %", "Alpha %", 0, 100],
  ];
  function time() {
    const [a, b] = Flare.range(current(), p.frames);
    const frame = Math.min(b, Math.max(a, n)) - a;
    const same = current().keys?.find(
      (k) => Math.round((k.at * (b - a)) / 1000) === frame,
    );
    return same?.at ?? Math.round((1000 * frame) / Math.max(1, b - a));
  }
  function jump(at) {
    const [a, b] = Flare.range(current(), p.frames);
    n = a + Math.round(((b - a) * at) / 1000);
  }
  function key() {
    const k = Flare.sample(current().keys, time());
    for (const [id] of fields) k[id] = Math.round(k[id]);
    return k;
  }
  function put(keys) {
    const l = current(),
      stack = history.get(l) || [];
    stack.push(l.keys || []);
    if (stack.length > 24) stack.shift();
    history.set(l, stack);
    l.keys = track({ ...l, keys }).keys;
    refresh();
    preview();
  }
  function write(delta = {}) {
    const k = { ...key(), ...delta };
    const keys = (current().keys || []).filter((x) => x.at !== k.at);
    if (keys.length >= 48) {
      $("keyHelp").textContent = say(
        "최대 48개입니다. 키 하나를 삭제하세요.",
        "48-key limit. Remove a key first.",
      );
      return;
    }
    put([...keys, k]);
  }
  function refresh() {
    const l = current(),
      k = key(),
      list = l.keys || [];
    $("values").replaceChildren();
    for (const [id, ko, eng, min, max] of fields) {
      const label = document.createElement("label"),
        input = document.createElement("input");
      input.type = "number";
      input.min = min;
      input.max = max;
      input.value = k[id];
      input.id = "key_" + id;
      input.onchange = () => {
        if (input.checkValidity() && input.value !== "")
          write({ [id]: +input.value });
        else input.value = k[id];
      };
      label.append(say(ko, eng), input);
      $("values").append(label);
    }
    $("curve").value = k.ease;
    $("dropKey").disabled = !list.some((x) => x.at === k.at);
    $("undoKeys").disabled = !history.get(l)?.length;
    $("ink").classList.toggle("on", drawing);
    $("keyList").replaceChildren();
    const [first, last] = Flare.range(l, p.frames);
    list.forEach((v) => {
      const b = document.createElement("button");
      b.textContent =
        "◆ " + (first + 1 + Math.round((v.at * (last - first)) / 1000));
      b.classList.toggle("on", v.at === k.at);
      b.onclick = () => {
        jump(v.at);
        preview();
      };
      $("keyList").append(b);
    });
    $("keyHelp").textContent = drawing
      ? say(
          "미리보기에 선을 그리면 선택한 레이어의 경로가 바뀝니다.",
          "Draw to replace this layer’s path.",
        )
      : say(
          "프레임을 고른 뒤 화면을 클릭하세요. 좌표는 레이어 중심 기준입니다.",
          "Seek and click the stage. Offsets are relative to the layer center.",
        );
  }
  function mode(on) {
    $("anim").hidden = !on;
    $("quick").hidden = on;
    $("quick").style.display = on ? "none" : "grid";
    $("stage").classList.toggle("edit", on);
    $("keyMode").classList.toggle("on", on);
    drawing = false;
    stroke = null;
    if (on) {
      play(false);
      jump(time());
      refresh();
    }
    preview();
  }
  $("keyMode").onclick = () => mode($("anim").hidden);
  $("ink").onclick = () => {
    drawing = !drawing;
    refresh();
  };
  $("curve").onchange = () => write({ ease: $("curve").value });
  $("stamp").onclick = () => write();
  $("dropKey").onclick = () =>
    put((current().keys || []).filter((k) => k.at !== time()));
  $("undoKeys").onclick = () => {
    current().keys = history.get(current()).pop();
    refresh();
    preview();
  };
  globalThis.finishKeys = () => {
    if (!$("anim").hidden) mode(false);
  };
  globalThis.syncKeys = () => {
    if (!$("anim").hidden) {
      drawing = false;
      stroke = null;
      jump(time());
      refresh();
    }
  };
  let prevTime = -1;
  globalThis.drawKeys = (c) => {
    if ($("anim").hidden) return;
    if (time() !== prevTime) {
      prevTime = time();
      refresh();
    }
    const l = current(),
      pts = stroke || l.keys || [];
    c.save();
    c.scale(3, 3);
    c.translate(128 + l.x, 128 + l.y);
    c.lineWidth = 0.8;
    c.strokeStyle = "#fff";
    c.setLineDash([2, 2]);
    c.beginPath();
    for (const v of pts) c.lineTo(v.x, v.y);
    c.stroke();
    c.setLineDash([]);
    for (const v of pts) {
      c.fillStyle = "#be93ff";
      c.fillRect(v.x - 1.2, v.y - 1.2, 2.4, 2.4);
    }
    const k = key();
    c.beginPath();
    c.arc(k.x, k.y, 4, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  };
  function point(e) {
    const r = $("view").getBoundingClientRect(),
      s = 256 / Math.min(r.width, r.height);
    const clamp = (v) => Math.min(128, Math.max(-128, Math.round(v)));
    return {
      x: clamp((e.clientX - r.left - r.width / 2) * s - current().x),
      y: clamp((e.clientY - r.top - r.height / 2) * s - current().y),
    };
  }
  $("view").onpointerdown = (e) => {
    if ($("anim").hidden || e.button !== 0) return;
    jump(time());
    if (!drawing) {
      write(point(e));
      return;
    }
    stroke = [point(e)];
    $("view").setPointerCapture(e.pointerId);
  };
  $("view").onpointermove = (e) => {
    if (stroke) {
      stroke.push(point(e));
      preview();
    }
  };
  $("view").onpointercancel = () => {
    stroke = null;
    preview();
  };
  $("view").onpointerup = (e) => {
    if (!stroke) return;
    stroke.push(point(e));
    const [a, b] = Flare.range(current(), p.frames),
      points = stroke;
    stroke = null;
    drawing = false;
    const dist = [0];
    for (let i = 1; i < points.length; i++)
      dist.push(
        dist.at(-1) +
          Math.hypot(
            points[i].x - points[i - 1].x,
            points[i].y - points[i - 1].y,
          ),
      );
    const size = Math.min(16, b - a + 1, points.length),
      keys = [];
    for (let i = 0; i < size; i++) {
      const u = i / Math.max(1, size - 1),
        target = u * dist.at(-1);
      let j = 1;
      while (j < dist.length - 1 && dist[j] < target) j++;
      const f = (target - dist[j - 1]) / (dist[j] - dist[j - 1] || 1);
      n = a + Math.round(u * (b - a));
      const k = key();
      for (const id of ["x", "y"])
        k[id] = Math.round(
          points[j - 1][id] + (points[j][id] - points[j - 1][id]) * f,
        );
      keys.push(k);
    }
    n = a;
    put(keys);
  };
  $("sequence").onclick = () => {
    prior = { p, active, n, img };
    $("restore").hidden = false;
    quickSession = null;
    p = recipe({
      frames: 48,
      fps: 24,
      layers: [
        {
          id: "nova",
          color: "#b790ff",
          tier: 3,
          x: -76,
          y: 30,
          size: 40,
          end: 39,
          keys: [
            { at: 0, scale: 22 },
            { at: 500, turn: 60 },
            { at: 1000, turn: 145, alpha: 0 },
          ],
        },
        {
          id: "fire",
          color: "#ff973a",
          fusion: "plasma",
          size: 22,
          start: 18,
          end: 64,
          keys: [
            { at: 0, x: -76, y: 30, scale: 42 },
            { at: 300, x: -37, y: -47, scale: 85, turn: 60 },
            { at: 550, x: 5, y: -66, turn: 120 },
            { at: 780, x: 42, y: -32, turn: 180 },
            { at: 1000, x: 58, y: 24, turn: 235 },
          ],
        },
        {
          id: "star",
          motion: "wave",
          x: 58,
          y: 24,
          reach: 61,
          start: 60,
          color: "#ff7949",
          keys: [{ at: 0 }, { at: 1000, alpha: 0 }],
        },
        {
          id: "slash",
          motion: "radial",
          shots: 10,
          reach: 54,
          color: "#ffcd5a",
          size: 65,
          start: 60,
          keys: [{ at: 0 }, { at: 640 }, { at: 1000, alpha: 10 }],
        },
      ],
    });
    active = 1;
    n = 0;
    img = null;
    setup();
    play(true);
  };
})();
