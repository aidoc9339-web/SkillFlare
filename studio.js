"use strict";
const $ = (id) => document.getElementById(id),
  { recipe, all, draw, tiers, track } = Flare;
const demo = [
  { id: "nova", tier: 4, size: 82, particles: 38 },
  { id: "blade", color: "#ce80ff", size: 74, start: 18, end: 82, opacity: 76 },
  { id: "bolt", color: "#ffd078", start: 40, end: 68, opacity: 80, size: 78 },
];
let quickSession = null;
let p = recipe({ layers: demo }),
  active = 0,
  n = 0,
  en = false,
  playing = true,
  last = 0,
  img = null,
  drag = null;
const current = () => p.layers[active];
const say = (a, b) => (en ? b : a);
function info() {
  $("msg").textContent = img
    ? say(
        "PNG는 이미지 출력에만 포함됩니다. JSON을 열 때 다시 추가하세요.",
        "PNG included in image exports only. Reattach it after opening JSON.",
      )
    : say(
        "투명 PNG 한 장 위에 효과를 합성합니다. 배경 격자는 내보내지 않습니다.",
        "Overlay effects on a still PNG. The grid is preview only.",
      );
}
function canvas(size) {
  const e = document.createElement("canvas");
  e.width = e.height = size;
  return e;
}
function trainingTarget(c, s) {
  c.save();
  c.scale(s / 256, s / 256);
  c.translate(128, 128);
  function plate(pts, color) {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = "#9cb1d7";
    c.lineWidth = 1;
    c.stroke();
  }
  const a = "#2c3952",
    b = "#536888";
  for (const d of [1, -1]) {
    c.save();
    c.scale(d, 1);
    plate(
      [
        [5, 9],
        [21, 9],
        [24, 36],
        [17, 43],
        [8, 38],
      ],
      a,
    );
    plate(
      [
        [14, 41],
        [25, 38],
        [28, 64],
        [37, 68],
        [37, 73],
        [12, 73],
      ],
      b,
    );
    plate(
      [
        [19, -29],
        [30, -31],
        [39, -8],
        [31, -4],
        [19, -16],
      ],
      a,
    );
    plate(
      [
        [31, -4],
        [40, -9],
        [45, 11],
        [39, 19],
        [32, 13],
      ],
      b,
    );
    c.restore();
  }
  plate(
    [
      [-20, -30],
      [0, -36],
      [20, -30],
      [16, 10],
      [0, 18],
      [-16, 10],
    ],
    a,
  );
  plate(
    [
      [-25, -28],
      [0, -32],
      [25, -28],
      [17, -10],
      [0, 1],
      [-17, -10],
    ],
    b,
  );
  plate(
    [
      [0, -25],
      [8, -17],
      [0, -8],
      [-8, -17],
    ],
    "#a8d5ea",
  );
  plate(
    [
      [-16, -54],
      [-9, -63],
      [9, -63],
      [16, -54],
      [13, -37],
      [0, -30],
      [-13, -37],
    ],
    a,
  );
  plate(
    [
      [-12, -50],
      [12, -50],
      [7, -45],
      [-7, -45],
    ],
    "#abcdf7",
  );
  c.restore();
}
function render(c, i, s, previewOnly = false) {
  const mannequin =
    previewOnly &&
    !img &&
    p.layers.some((l) => Flare.bodily(l.motion) && l.visible);
  if (previewOnly) $("target").hidden = !mannequin || !!img;
  if (mannequin) trainingTarget(c, s);
  if (img) {
    const z = s / Math.max(img.width, img.height);
    c.drawImage(
      img,
      (s - img.width * z) / 2,
      (s - img.height * z) / 2,
      img.width * z,
      img.height * z,
    );
  }
  if (img || mannequin)
    for (const l of p.layers) {
      const [a, b] = Flare.range(l, p.frames);
      if (
        !l.visible ||
        i < a ||
        i > b ||
        !["stone", "freeze", "poison", "rage"].includes(l.motion)
      )
        continue;
      const t = (i - a) / Math.max(1, b - a),
        q = ["poison", "rage"].includes(l.motion) ? 1 : Math.min(1, t * 1.85);
      c.save();
      c.globalCompositeOperation = "source-atop";
      c.globalAlpha =
        (l.opacity / 100) *
        (["poison", "rage"].includes(l.motion)
          ? 0.15 + 0.12 * Math.sin(t * 12)
          : 0.77);
      c.fillStyle = l.color;
      c.fillRect(0, s * (1 - q), s, s * q);
      if (l.motion === "stone" || l.motion === "freeze") {
        c.beginPath();
        c.rect(0, s * (1 - q), s, s * q);
        c.clip();
        c.scale(s / 256, s / 256);
        for (let j = 0; j < 128; j++) {
          const x = (j * 67) % 256,
            y = (j * 93) % 256;
          c.globalAlpha = (0.36 * l.opacity) / 100;
          c.strokeStyle = j % 2 ? "#394358" : "#efffff";
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x - 8, y + 14);
          c.lineTo(x + 4, y + 24);
          c.stroke();
        }
      }
      c.restore();
    }
  draw(c, p, i / p.frames, s);
}
const sheet = new Image();
let fighting = false,
  intro = 0;
function openingFrames() {
  return fighting ? Flare.opening(battleOptions()) : 0;
}
function replay() {
  intro = -openingFrames();
  n = 0;
  play(true);
  preview();
}
$("restart").onclick = replay;
$("combatSeek").oninput = (e) =>
  jumpRound(Number(e.target.value) - openingFrames());
function jumpRound(frame) {
  play(false);
  const len = openingFrames() + p.frames;
  const pos = ((frame + openingFrames() + len) % len) - openingFrames();
  intro = Math.min(0, pos);
  n = Math.max(0, pos);
  preview();
}
$("scene").onchange = replay;
$("recover").onchange = () => preview();
$("showHeal").onclick = () => {
  if (quickSession !== JSON.stringify(p) || img) {
    prior = { p, active, n, img };
    $("restore").hidden = false;
  }
  $("family").value = "self";
  populatePatterns();
  $("pattern").value = "healing";
  $("aim").value = "auto";
  p = Flare.create("normal", "healing", "heal");
  img = null;
  quickSession = JSON.stringify(p);
  active = n = 0;
  setup();
  replay();
};
function switchStage(on) {
  if (on) globalThis.finishKeys?.();
  fighting = on;
  intro = on && playing ? -openingFrames() : 0;
  if (intro) n = 0;
  $("stage").classList.toggle("battling", on);
  $("fight").setAttribute("aria-pressed", String(on));
  for (const id of ["aim", "speed", "impact", "cue", "encounter"])
    $(id).hidden = !on;
  preview();
}
sheet.onload = () => {
  $("fight").disabled = false;
  if (playing && !img && $("anim").hidden) switchStage(true);
};
sheet.onerror = () => {
  $("fight").textContent = "art/duel.png ?";
};
sheet.src = "art/duel.png";
$("fight").onclick = () => switchStage(!fighting);
for (const id of ["keyMode", "grid"])
  $(id).addEventListener("click", () => switchStage(false), true);
for (const key of ["aim", "mobCount", "area", "strikes", "damage"])
  $(key).onchange = () => preview();
function battleOptions() {
  return {
    scene: $("scene").value,
    recover: $("recover").value === "on",
    count: +$("mobCount").value,
    area: $("area").value,
    hits: +$("strikes").value,
    damage: +$("damage").value,
  };
}
$("showUlt").onclick = () => {
  if (quickSession !== JSON.stringify(p) || img) {
    prior = { p, active, n, img };
    $("restore").hidden = false;
  }
  intro = 0;
  $("aim").value = "auto";
  $("area").value = "auto";
  $("mobCount").value = "3";
  $("strikes").value = "0";
  $("damage").value = "0";
  $("family").value = "area";
  populatePatterns();
  $("pattern").value = "meteor";
  p = Flare.create("ultimate", "meteor", "fire");
  img = null;
  quickSession = JSON.stringify(p);
  active = 1;
  n = 0;
  setup();
  replay();
};
$("impact").onclick = () => {
  const cue = Flare.cue(p, $("aim").value);
  if (cue) seek(cue.hit);
};
$("boost").onclick = () => {
  if (p.layers.length >= 8) return;
  const cue = Flare.cue(p),
    l = cue?.core || current(),
    at = Math.floor((100 * (cue?.hit || 0)) / p.frames);
  const self = cue?.mode === "self";
  p.layers.push(
    track({
      id: "star",
      motion: self ? "guard" : "wave",
      color: l.color,
      tier: 4,
      phase: "finish",
      size: 97,
      reach: 82,
      particles: 74,
      start: Math.max(0, at - 5),
      end: 100,
      opacity: 81,
      x: cue?.mode === "shot" ? 78 : 0,
      y: l.motion === "meteor" ? 55 : 0,
      keys: [
        { at: 0, scale: 55 },
        { at: 410, turn: 45 },
        { at: 1000, turn: 132, alpha: 0 },
      ],
    }),
  );
  active = p.layers.length - 1;
  n = cue?.hit || 0;
  setup();
  play(true);
};
function preview() {
  $("round").hidden = !openingFrames();
  $("recover").disabled = !openingFrames();
  if (n !== 0 || !openingFrames()) intro = 0;
  $("boost").disabled = p.layers.length >= 8 || !Flare.cue(p);
  if (fighting) {
    const cue = Flare.battle(
      $("duel").getContext("2d"),
      sheet,
      p,
      intro || n,
      $("aim").value,
      battleOptions(),
    );
    $("combatSeek").max = openingFrames() + p.frames - 1;
    $("combatSeek").value = openingFrames() + (intro || n);
    $("phase").textContent = intro
      ? intro < -33
        ? say("적 공격", "Incoming")
        : cue?.hero.auto
          ? say("자동 회복", "Healing")
          : say("대기", "Ready")
      : say("내 스킬", "My skill");
    $("impact").disabled = !cue;
    $("cue").textContent = cue
      ? $("aim").querySelector('[value="' + cue.mode + '"]').textContent +
        "  ·  " +
        (n < cue.launch
          ? say("시전", "Cast")
          : n < cue.hit
            ? say("전개", "Release")
            : n === cue.hit
              ? cue.mode === "self"
                ? say("강화", "Buff")
                : cue.hits
                  ? say("명중", "Hit")
                  : say("빗나감", "Miss")
              : cue.units.some((unit) => unit.events.at(-1)?.frame === n)
                ? say("연타", "Hit")
                : say("여운", "Recovery")) +
        "  /  " +
        (cue.hit + 1) +
        " F  ·  " +
        say("전투 장면은 PNG에서 제외", "Stage excluded from PNG")
      : say("표시할 레이어 없음", "No visible layers");
    if (intro)
      $("cue").textContent =
        $("phase").textContent +
        " · " +
        (openingFrames() + intro + 1) +
        " / " +
        openingFrames();
  } else {
    const c = $("view").getContext("2d");
    c.clearRect(0, 0, 768, 768);
    render(c, n, 768, true);
    globalThis.drawKeys?.(c);
  }
  $("count").textContent = n + 1 + " / " + p.frames;
  $("time").textContent = (n / p.fps).toFixed(2) + " s";
  $("seek").value = n;
  $("tracks").style.setProperty("--pos", (100 * n) / p.frames + "%");
}
function update() {
  n %= p.frames;
  $("seek").max = p.frames - 1;
  $("rate").textContent = p.fps + " FPS";
  $("color").value = current().color;
  $("hex").value = current().color.toUpperCase();
  const [first, last] = Flare.range(current(), p.frames);
  $("first").max = last + 1;
  $("last").min = first + 1;
  $("last").max = p.frames;
  $("first").value = first + 1;
  $("last").value = last + 1;
  $("total").textContent =
    p.layers.length + " / 8 · " + (p.frames / p.fps).toFixed(2) + " s";
  $("tracks").style.setProperty("--step", 100 / p.frames + "%");
  for (const [i, row] of [...$("tracks").children].entries()) {
    const l = p.layers[i],
      bar = row.querySelector(".clip");
    row.classList.toggle("selected", active === i);
    row.style.setProperty("--tone", l.color);
    bar.style.left = l.start + "%";
    bar.style.width = l.end - l.start + "%";
    bar.style.opacity = l.visible ? 1 : 0.35;
    const text =
      tiers[l.tier][en ? 1 : 0] + " · " + l.start + "–" + l.end + "%";
    bar.title = text;
    bar.querySelector("span").textContent = bar.clientWidth > 130 ? text : "";
  }
  preview();
}
for (const id of ["first", "last"])
  $(id).onchange = (e) => {
    const box = e.target;
    if (!box.value || !box.checkValidity()) {
      update();
      return;
    }
    n = Number(box.value) - 1;
    play(false);
    if (id === "first") current().start = Math.floor((n * 100) / p.frames);
    else current().end = Math.floor(((n + 1) * 100) / p.frames);
    if (current().start >= current().end)
      current().start = Math.floor((n * 100) / p.frames);
    update();
  };
$("blank").onclick = () => {
  if (
    !confirm(
      say(
        "저장하지 않은 변경을 지우고 새 작업을 시작할까요?",
        "Discard unsaved edits and start a new project?",
      ),
    )
  )
    return;
  p = recipe();
  active = n = 0;
  img = null;
  setup();
};
function timeline() {
  $("tracks").replaceChildren();
  p.layers.forEach((l, i) => {
    const el = document.createElement("div");
    el.className = "track";
    el.innerHTML =
      '<div class="label"><button class="eye"></button><button class="choose"></button></div><div class="lane"><div class="clip"><i data-edge="start"></i><span></span><i data-edge="end"></i></div></div>';
    const [eye, name] = el.querySelectorAll("button"),
      lane = el.querySelector(".lane"),
      clip = el.querySelector(".clip");
    eye.textContent = l.visible ? "●" : "○";
    eye.title = say("표시 전환", "Visibility");
    eye.onclick = () => {
      l.visible = !l.visible;
      setup();
    };
    name.textContent =
      i +
      1 +
      "  " +
      (l.phase
        ? {
            cast: ["시전", "Cast"],
            attack: ["공격", "Attack"],
            echo: ["추가타", "Echo"],
            finish: ["마무리", "Finish"],
            state: ["상태", "State"],
            aura: ["오라", "Aura"],
          }[l.phase][en ? 1 : 0] + " · "
        : "") +
      (Flare.isShot(l.motion)
        ? Flare.motions.find((m) => m[0] === l.motion)
        : all.find((v) => v[0] === l.id))[en ? 2 : 1];
    name.onclick = () => {
      active = i;
      const [a, b] = Flare.range(l, p.frames);
      if (n < a || n > b) n = a;
      setup();
    };
    lane.onclick = (e) => {
      if (e.target === lane)
        seek(
          Math.min(
            p.frames - 1,
            Math.floor((e.offsetX / lane.clientWidth) * p.frames),
          ),
        );
    };
    clip.onpointerdown = (e) => {
      if (e.button !== 0) return;
      play(false);
      active = i;
      drag = {
        x: e.clientX,
        start: l.start,
        end: l.end,
        edge: e.target.dataset.edge,
        width: lane.clientWidth,
      };
      clip.setPointerCapture(e.pointerId);
      update();
    };
    clip.onpointermove = (e) => {
      if (!drag || !clip.hasPointerCapture(e.pointerId)) return;
      const d = Math.round(((e.clientX - drag.x) * 100) / drag.width);
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      if (!d && drag.start === l.start && drag.end === l.end) return;
      const min = Math.ceil(100 / p.frames);
      if (drag.edge === "start")
        l.start = clamp(drag.start + d, 0, Math.max(0, l.end - min));
      else if (drag.edge === "end")
        l.end = clamp(drag.end + d, Math.min(100, l.start + min), 100);
      else {
        const shift = clamp(d, -drag.start, 100 - drag.end);
        l.start = drag.start + shift;
        l.end = drag.end + shift;
      }
      n = Flare.range(l, p.frames)[drag.edge === "end" ? 1 : 0];
      update();
    };
    clip.onlostpointercapture = () => {
      drag = null;
      setup();
    };
    $("tracks").append(el);
  });
  $("add").disabled = $("copy").disabled = p.layers.length === 8;
  $("demo").disabled = p.layers.length > 5;
  $("del").disabled = p.layers.length === 1;
  $("up").disabled = active === 0;
  $("down").disabled = active === p.layers.length - 1;
}
function append(...ls) {
  p.layers.push(...ls.map(track));
  active = p.layers.length - ls.length;
  setup();
}
$("demo").onclick = () => append(...demo);
$("add").onclick = () =>
  append({
    id: current().id === "slash" ? "fire" : "slash",
    size: 76,
    opacity: 85,
  });
$("copy").onclick = () => append({ ...current() });
$("del").onclick = () => {
  p.layers.splice(active, 1);
  active = Math.min(active, p.layers.length - 1);
  setup();
};
for (const [btn, dir] of [
  ["up", -1],
  ["down", 1],
])
  $(btn).onclick = () => {
    const l = p.layers.splice(active, 1)[0];
    active += dir;
    p.layers.splice(active, 0, l);
    setup();
  };
function fusionUI(l) {
  const { fusions, elements, motions } = Flare;
  const pair = fusions.find((f) => f[0] === l.fusion);
  for (const [j, k] of ["a", "b"].entries()) {
    const box = $(k);
    box.replaceChildren(
      new Option(say("없음", "None"), "-1"),
      ...elements.map((e, i) => new Option(e[en ? 2 : 1], i)),
    );
    box.value = pair ? pair[3 + j] : -1;
    box.onchange = () => {
      const [a, b] = [+$("a").value, +$("b").value].sort((x, y) => x - y);
      const f = fusions.find((x) => x[3] === a && x[4] === b);
      l.fusion = f?.[0] ?? "none";
      $("mix").textContent = f
        ? f[en ? 2 : 1]
        : say("두 속성 선택", "Pick two");
      update();
    };
  }
  $("mix").textContent = pair
    ? pair[en ? 2 : 1]
    : say("두 속성 선택", "Pick two");
  $("motion").replaceChildren(
    ...motions.map((x) => new Option(x[en ? 2 : 1], x[0])),
  );
  $("motion").value = l.motion;
  $("motion").onchange = (e) => {
    l.motion = e.target.value;
    const tone = Flare.motions.find((m) => m[0] === l.motion)[3];
    if (tone) l.color = tone;
    setup();
  };
}
const showcase = [
  ["fire", "#ff7535", "plasma"],
  ["slash", "#73f6ff", "storm"],
  ["nova", "#64baff", "obsidian"],
  ["fire", "#ff742e", "plasma"],
  ["fire", "#ff9435", "eclipse"],
  ["star", "#6fcbff", "rift"],
  ["bolt", "#b298ff", "storm"],
  ["void", "#b061ff", "rift"],
  ["shield", "#42ffc8", "lotus"],
  ["nova", "#65c6ff", "obsidian"],
];
function quickUI() {
  $("quick").replaceChildren();
  Flare.motions.slice(10, 20).forEach(([motion, ko, eng], i) => {
    const b = document.createElement("button");
    b.textContent = say(ko, eng);
    b.dataset.mode = motion;
    b.classList.toggle("chosen", current().motion === motion);
    b.title = say(
      "열어서 재생 · 이전 작업으로 복원",
      "Play demo · restore with Previous project",
    );
    b.onclick = () => {
      if (quickSession !== JSON.stringify(p) || img) {
        prior = { p, active, n, img };
        $("restore").hidden = false;
      }

      const [id, color, fusion] = showcase[i];
      p = recipe({
        frames: 40,
        fps: 25,
        layers: [
          {
            id,
            color,
            fusion,
            motion,
            shots: [8, 5, 10, 8, 6, 8, 5, 12, 12, 8][i],
            trail: 88,
            size: 90,
          },
        ],
      });
      quickSession = JSON.stringify(p);
      active = n = 0;
      img = null;
      setup();
      play(true);
    };
    $("quick").append(b);
  });
}
function populatePatterns() {
  const group = Flare.groups.find((g) => g[0] === $("family").value);
  $("pattern").replaceChildren(
    ...group[3].map((m) => new Option(m[en ? 2 : 1], m[0])),
  );
}
function maker() {
  const g = $("family").value || "projectile",
    m = $("pattern").value;
  $("family").replaceChildren(
    ...Flare.groups.map((x) => new Option(x[en ? 2 : 1], x[0])),
  );
  $("family").value = g;
  populatePatterns();
  if (m) $("pattern").value = m;
  $("family").onchange = populatePatterns;
  for (const kind of ["normal", "ultimate"]) {
    $(kind).classList.toggle("on", p.kind === kind);
    $(kind).onclick = () => {
      if (quickSession !== JSON.stringify(p)) {
        prior = { p, active, n, img };
        $("restore").hidden = false;
      }
      const motion = $("pattern").value;
      const base =
        p.layers.find((l) => l.phase === "attack" || l.phase === "state") ||
        current();
      p = Flare.create(kind, motion, base.id, base.fusion);
      quickSession = JSON.stringify(p);
      active = kind === "ultimate" ? 1 : 0;
      n = 0;
      setup();
      play(true);
    };
  }
  $("kind").textContent = p.kind
    ? p.layers.length + say(" 레이어", " layers")
    : "";
}
function setup() {
  maker();
  globalThis.syncKeys?.();
  quickUI();
  fusionUI(current());
  const l = current();
  timeline();
  $("tiers").replaceChildren();
  tiers.forEach(([ko, eng, tone], i) => {
    const b = document.createElement("button");
    b.textContent = say(ko, eng);
    b.classList.toggle("on", l.tier === i);
    b.style.setProperty("--tone", tone);
    b.onclick = () => {
      l.tier = i;
      setup();
    };
    $("tiers").append(b);
  });
  $("blend").replaceChildren(
    ...[
      ["lighter", "빛 더하기", "Add"],
      ["source-over", "일반 합성", "Normal"],
      ["screen", "스크린", "Screen"],
    ].map(([mode, ko, eng]) => new Option(say(ko, eng), mode)),
  );
  $("blend").value = l.blend;
  $("blend").onchange = (e) => {
    l.blend = e.target.value;
    update();
  };

  const a = all.find((v) => v[0] === l.id);
  $("title").textContent = Flare.isShot(l.motion)
    ? Flare.motions.find((x) => x[0] === l.motion)[en ? 2 : 1]
    : a[en ? 2 : 1];
  $("sub").textContent = Flare.isShot(l.motion)
    ? Flare.bodily(l.motion)
      ? say("신체 효과", "Body FX")
      : a[en ? 2 : 1]
    : a[en ? 1 : 2];
  $("presets").replaceChildren();
  for (const v of all) {
    const button = document.createElement("button"),
      ic = canvas(96);
    draw(ic.getContext("2d"), recipe({ id: v[0], particles: 16 }), 0.43, 96);
    button.innerHTML =
      "<span>" + v[en ? 2 : 1] + "<small>" + v[en ? 1 : 2] + "</small></span>";
    button.prepend(ic);
    button.classList.toggle("chosen", v[0] === l.id);
    button.onclick = () => {
      l.id = v[0];
      if (Flare.bodily(l.motion)) l.motion = "still";
      l.color = v[3];
      l.visible = true;
      n = Math.min(p.frames - 1, Math.ceil((l.start * p.frames) / 100));
      setup();
    };
    $("presets").append(button);
  }
  $("controls").replaceChildren();
  $("global").replaceChildren();
  for (const [k, ko, eng, min, max] of [
    ...(Flare.isShot(l.motion)
      ? [
          [
            "heading",
            Flare.bodily(l.motion) ? "오라 방향 (°)" : "발사 방향 (°)",
            "Heading (°)",
            -180,
            180,
          ],
          ...(Flare.bodily(l.motion)
            ? []
            : [["reach", "사거리", "Reach", 10, 104]]),
          ...([
            "parallel",
            "salvo",
            "seek",
            "vortex",
            "split",
            "fan",
            "radial",
            "rain",
            "chain",
            "implosion",
            "wave",
            "spikes",
          ].includes(l.motion)
            ? [["shots", "개수", "Count", 2, 16]]
            : []),
          ...(["fan", "split"].includes(l.motion)
            ? [["spread", "퍼짐 각도 (°)", "Spread (°)", 10, 180]]
            : []),
          ...(Flare.family(l.motion) === "projectile" ||
          ["meteor", "rain"].includes(l.motion)
            ? [["trail", "꼬리 길이", "Trail", 0, 100]]
            : []),
        ]
      : []),
    ["opacity", "불투명도", "Opacity", 0, 100],
    ["power", "발광", "Glow", 0, 100],
    ["particles", "입자 수", "Particles", 0, 120],
    ["size", "크기 (%)", "Scale (%)", 20, 120],
    ["angle", "회전 (°)", "Angle (°)", -180, 180],
    ["x", "가로 위치", "X offset", -128, 128],
    ["y", "세로 위치", "Y offset", -128, 128],
    ["frames", "프레임 수", "Frames", 8, 48],
    ["fps", "재생 속도", "FPS", 6, 48],
  ]) {
    const global = ["frames", "fps"].includes(k),
      obj = global ? p : l;
    const d = document.createElement("div");
    d.innerHTML =
      '<label><span class="row">' +
      say(ko, eng) +
      '<output class="push">' +
      Math.round(obj[k]) +
      '</output></span><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      Math.round(obj[k]) +
      '"></label>';
    d.querySelector("input").oninput = (e) => {
      obj[k] = Number(e.target.value);
      d.querySelector("output").value = obj[k];
      update();
    };
    $(global ? "global" : "controls").append(d);
  }
  info();
  update();
}
for (const col of [
  "#54daff",
  "#52f6ae",
  "#fff09e",
  "#ff883a",
  "#ff4775",
  "#cf6eff",
  "#7987ff",
]) {
  const b = document.createElement("button");
  b.style.background = col;
  b.title = col;
  b.onclick = () => {
    current().color = col;
    update();
  };
  $("colors").append(b);
}
$("lang").onclick = () => {
  en = !en;
  document.documentElement.lang = en ? "en" : "ko";
  $("lang").textContent = en ? "KO" : "EN";
  for (const e of document.querySelectorAll("[data-en]")) {
    e.dataset.ko ??= e.textContent;
    e.textContent = en ? e.dataset.en : e.dataset.ko;
  }
  setup();
};
$("color").oninput = (e) => {
  current().color = e.target.value;
  update();
};
$("grid").onclick = () =>
  $("grid").setAttribute("aria-pressed", $("stage").classList.toggle("grid"));
$("reset").onclick = () => {
  p.layers[active] = track({ id: current().id });
  n = 0;
  setup();
};
function play(on) {
  if (on) globalThis.finishKeys?.();
  playing = on;
  last = performance.now();
  $("play").textContent = on ? "Ⅱ" : "▶";
}
function seek(i) {
  play(false);
  intro = 0;
  n = (i + p.frames) % p.frames;
  preview();
}
$("prev").onclick = () => jumpRound((intro || n) - 1);
$("next").onclick = () => jumpRound((intro || n) + 1);
$("seek").oninput = (e) => seek(+e.target.value);
$("play").onclick = () => play(!playing);
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = p.layers[0].id + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("save").onclick = () =>
  save(
    new Blob([JSON.stringify(p, null, 2)], { type: "application/json" }),
    ".json",
  );
$("export").onclick = () => {
  const one = $("format").selectedIndex === 1,
    ct = one ? 1 : p.frames,
    w = Math.min(6, ct),
    x = canvas(256 * w);
  x.height = 256 * Math.ceil(ct / w);
  const c = x.getContext("2d", { willReadFrequently: true });
  for (let i = 0; i < ct; i++) {
    const tile = canvas(256);
    render(
      tile.getContext("2d", { willReadFrequently: true }),
      one ? n : i,
      256,
    );
    c.drawImage(tile, (i % w) * 256, Math.floor(i / w) * 256);
  }
  x.toBlob((b) => save(b, one ? "-" + n + ".png" : "-sheet.png"));
};
for (const key of ["load", "base"])
  $(key).onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (key === "load") {
        const v = JSON.parse(await file.text());
        if (!v?.id && !v?.layers) throw Error("Missing id");
        p = recipe(v);
        quickSession = null;
        active = 0;
        img = null;
        n = 0;
      } else {
        if (file.type !== "image/png") throw Error("PNG only");
        const x = await createImageBitmap(file);
        img = x;
        switchStage(false);
      }
      setup();
    } catch (err) {
      $("msg").textContent = err.message;
    }
  };
$("remove").onclick = () => {
  img = null;
  info();
  update();
};
function tick(now) {
  const interval =
    1000 / ((intro ? 24 : p.fps) * (fighting ? Number($("speed").value) : 1));
  const hold = fighting && n === p.frames - 1 ? 380 : 0;
  if (playing && now - last >= interval + hold) {
    if (intro < 0) intro++;
    else {
      n = (n + (fighting ? 1 : Math.floor((now - last) / interval))) % p.frames;
      if (n === 0) intro = -openingFrames();
    }
    last = now - ((now - last) % interval);
    preview();
  }
  requestAnimationFrame(tick);
}
window.addEventListener("resize", update);
setup();
requestAnimationFrame(tick);
let page = 0,
  prior = null,
  hover = null;
let examplesOnly = false;
function refreshLibrary() {
  $("catalog").classList.toggle("examples", examplesOnly);
  $("unique").classList.toggle("picked", examplesOnly);
  $("every").classList.toggle("picked", !examplesOnly);
  const list = Flare.search($("query").value).filter(
    (e) =>
      (!examplesOnly || e.variant === 0) &&
      [
        ["genre", "genre"],
        ["shape", "id"],
        ["element", "fusion"],
        ["path", "motion"],
      ].every(([k, v]) => !$(k).value || $(k).value === e[v]),
  );
  // Interleave families in the gallery instead of showing near neighbors first.
  list.sort(
    (a, b) =>
      ((Number(a.code.slice(2)) * 137) % 3000) -
      ((Number(b.code.slice(2)) * 137) % 3000),
  );
  const total = Math.max(1, Math.ceil(list.length / 12));
  page = Math.min(page, total - 1);
  $("results").textContent =
    list.length + (examplesOnly ? " / 100" : " / 3,000");
  $("page").textContent = page + 1 + " / " + total;
  $("back").disabled = page === 0;
  $("more").disabled = page === total - 1;
  $("cards").replaceChildren();
  hover = null;
  if (!list.length)
    $("cards").textContent = say(
      "조건에 맞는 스킬이 없습니다.",
      "No matching presets.",
    );
  for (const item of list.slice(12 * page, 12 * page + 12)) {
    const b = document.createElement("button"),
      pic = canvas(180),
      code = document.createElement("small"),
      project = Flare.build(item.code);
    code.textContent = item.code;
    b.append(code, pic);
    if (item.genre) {
      const em = document.createElement("em");
      em.textContent = item[en ? "genreEn" : "genreKo"];
      b.append(em);
    }
    b.append(
      examplesOnly
        ? Flare.genreInfo.get(item.motion)[en ? "en" : "ko"]
        : item[en ? "en" : "ko"],
    );
    const paint = (i) => {
      const ctx = pic.getContext("2d");
      ctx.clearRect(0, 0, 180, 180);
      draw(ctx, project, i / 32, 180);
    };
    paint(13);
    b.onmouseenter = b.onfocus = () => {
      hover = (frame) =>
        paint(Math.floor((frame * project.fps) / 1000) % project.frames);
      hover.card = paint;
    };
    b.onmouseleave = b.onblur = () => {
      if (hover?.card === paint) hover = null;
      paint(13);
    };
    b.onclick = () => {
      prior = { p, active, n, img };
      $("restore").hidden = false;
      quickSession = null;
      p = project;
      active = item.genre ? 1 : 0;
      n = 0;
      img = null;
      if (item.genre) {
        $("family").value = item.genre;
        populatePatterns();
        $("pattern").value = item.motion;
      }
      setup();
      $("catalog").close();
      play(true);
    };
    $("cards").append(b);
  }
}
setInterval(() => {
  if (hover && $("catalog").open) hover(performance.now());
}, 1000 / 24);
$("restore").onclick = () => {
  if (!prior) return;
  ({ p, n, active, img } = prior);
  prior = null;
  quickSession = false;
  $("restore").hidden = true;
  setup();
};
function switchBrowse(examples, reset = false) {
  examplesOnly = examples;
  page = 0;
  for (const k of ["shape", "element", "path"]) $(k).value = "";
  if (reset) {
    $("genre").value = "";
    $("query").value = "";
  }
  refreshLibrary();
}
$("unique").onclick = () => switchBrowse(true);
$("every").onclick = () => switchBrowse(false);
$("examples").onclick = () => openPicker(true);
$("library").onclick = () => openPicker(false);
function openPicker(examples) {
  for (const [k, arr, ko, eng] of [
    ["genre", Flare.genres, "모든 장르", "All genres"],
    ["shape", all, "기본 효과", "Shape"],
    ["element", Flare.fusions, "속성 합성", "Fusion"],
    [
      "path",
      [...Flare.motions.slice(0, 20), ...Flare.genres.flatMap((g) => g[3])],
      "이동 방식",
      "Motion",
    ],
  ]) {
    const selected = $(k).value;
    $(k).replaceChildren(
      new Option(say(ko, eng), ""),
      ...arr.map((e) => new Option(e[en ? 2 : 1], e[0])),
    );
    $(k).value = selected;
  }
  $("query").placeholder = say(
    "이름 또는 코드 검색 · 뇌염, SF0123",
    "Search name or code · plasma, SF0123",
  );
  switchBrowse(examples, true);
  $("catalog").showModal();
  $("query").focus();
}
for (const k of ["query", "genre", "shape", "element", "path"])
  $(k).oninput = () => {
    page = 0;
    if (k === "query" && /^sf\d/i.test($("query").value)) examplesOnly = false;
    refreshLibrary();
  };
$("back").onclick = () => {
  page--;
  refreshLibrary();
};
$("more").onclick = () => {
  page++;
  refreshLibrary();
};
$("close").onclick = () => $("catalog").close();