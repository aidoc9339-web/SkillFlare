"use strict";
const $ = (id) => document.getElementById(id),
  { recipe, all, draw } = Flare;
let p = recipe(),
  n = 0,
  en = false,
  playing = true,
  last = 0,
  img = null,
  thumbs = [];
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
function render(c, i, s) {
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
  draw(c, p, i / p.frames, s);
}
function preview() {
  const c = $("view").getContext("2d");
  c.clearRect(0, 0, 768, 768);
  render(c, n, 768);
  $("count").textContent = n + 1 + " / " + p.frames;
  $("time").textContent = (n / p.fps).toFixed(2) + " s";
  $("seek").value = n;
  const bar = $("strip"),
    d = bar.getContext("2d"),
    w = bar.width / thumbs.length;
  d.clearRect(0, 0, bar.width, 94);
  thumbs.forEach((x, i) => {
    d.fillStyle =
      i === Math.floor((n * thumbs.length) / p.frames) ? "#534879" : "#0c0e16";
    d.fillRect(i * w, 0, w - 4, 94);
    d.drawImage(x, i * w + (w - 94) / 2, 0, 94, 94);
  });
}
function update() {
  n %= p.frames;
  $("seek").max = p.frames - 1;
  $("rate").textContent = p.fps + " FPS";
  $("color").value = p.color;
  $("hex").value = p.color.toUpperCase();
  thumbs = Array.from({ length: 12 }, (_, i) => {
    const x = canvas(94);
    render(x.getContext("2d"), Math.floor((i * p.frames) / 12), 94);
    return x;
  });
  preview();
}
function setup() {
  const a = all.find((v) => v[0] === p.id);
  $("title").textContent = a[en ? 2 : 1];
  $("sub").textContent = a[en ? 1 : 2];
  $("presets").replaceChildren();
  for (const v of all) {
    const button = document.createElement("button"),
      ic = canvas(96);
    draw(ic.getContext("2d"), recipe({ id: v[0], particles: 16 }), 0.43, 96);
    button.innerHTML =
      "<span>" + v[en ? 2 : 1] + "<small>" + v[en ? 1 : 2] + "</small></span>";
    button.prepend(ic);
    button.classList.toggle("chosen", v[0] === p.id);
    button.onclick = () => {
      p = recipe({ ...p, id: v[0], color: v[3] });
      n = 0;
      setup();
    };
    $("presets").append(button);
  }
  $("overlay").replaceChildren(
    new Option(say("＋ 효과 겹치기", "+ Layer effect"), ""),
  );
  for (const v of all) $("overlay").add(new Option(v[en ? 2 : 1], v[0]));
  $("overlay").value = p.overlay || "";
  $("tint").hidden = !p.overlay;
  $("tint").value = p.tint || "#ffffff";
  $("controls").replaceChildren();
  for (const [k, ko, eng, min, max] of [
    ["delay", "추가 효과 시작 (%)", "Layer delay (%)", 0, 60],
    ["power", "발광", "Glow", 0, 100],
    ["particles", "입자 수", "Particles", 0, 120],
    ["size", "크기 (%)", "Scale (%)", 40, 120],
    ["angle", "회전 (°)", "Angle (°)", -180, 180],
    ["start", "시작 지점 (%)", "Delay (%)", 0, 60],
    ["frames", "프레임 수", "Frames", 8, 48],
    ["fps", "재생 속도", "FPS", 6, 48],
  ]) {
    if (k === "delay" && !p.overlay) continue;
    const d = document.createElement("div");
    d.innerHTML =
      '<label><span class="row">' +
      say(ko, eng) +
      '<output class="push">' +
      p[k] +
      '</output></span><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      p[k] +
      '"></label>';
    d.querySelector("input").oninput = (e) => {
      p[k] = Number(e.target.value);
      d.querySelector("output").value = p[k];
      update();
    };
    $("controls").append(d);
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
    p.color = col;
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
$("overlay").onchange = (e) => {
  p = recipe({ ...p, overlay: e.target.value, tint: undefined });
  setup();
};
$("tint").oninput = (e) => {
  p.tint = e.target.value;
  update();
};
$("color").oninput = (e) => {
  p.color = e.target.value;
  update();
};
$("grid").onclick = () =>
  $("grid").setAttribute("aria-pressed", $("stage").classList.toggle("grid"));
$("reset").onclick = () => {
  p = recipe({ id: p.id });
  n = 0;
  setup();
};
function play(on) {
  playing = on;
  $("play").textContent = on ? "Ⅱ" : "▶";
}
function seek(i) {
  play(false);
  n = (i + p.frames) % p.frames;
  preview();
}
$("prev").onclick = () => seek(n - 1);
$("next").onclick = () => seek(n + 1);
$("seek").oninput = (e) => seek(+e.target.value);
$("strip").onclick = (e) =>
  seek(Math.floor((e.offsetX / $("strip").clientWidth) * p.frames));
$("play").onclick = () => play(!playing);
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = p.id + name;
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
  const c = x.getContext("2d");
  for (let i = 0; i < ct; i++) {
    const tile = canvas(256);
    render(tile.getContext("2d"), one ? n : i, 256);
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
        if (!v?.id) throw Error("Missing id");
        p = recipe(v);
        img = null;
        n = 0;
      } else {
        if (file.type !== "image/png") throw Error("PNG only");
        const x = await createImageBitmap(file);
        img = x;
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
  if (playing && now - last >= 1000 / p.fps) {
    n = (n + 1) % p.frames;
    last = now - ((now - last) % (1000 / p.fps));
    preview();
  }
  requestAnimationFrame(tick);
}
setup();
requestAnimationFrame(tick);
