"use strict";
const $ = (id) => document.getElementById(id),
  { recipe, all, draw, tiers, track } = Flare;
const demo = [
  { id: "nova", tier: 4, size: 82, particles: 38 },
  { id: "blade", color: "#ce80ff", size: 74, start: 18, end: 82, opacity: 76 },
  { id: "bolt", color: "#ffd078", start: 40, end: 68, opacity: 80, size: 78 },
];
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
      i + 1 + "  " + all.find((v) => v[0] === l.id)[en ? 2 : 1];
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
    update();
  };
}
function setup() {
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
    button.classList.toggle("chosen", v[0] === l.id);
    button.onclick = () => {
      l.id = v[0];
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
  playing = on;
  last = performance.now();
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
        if (!v?.id && !v?.layers) throw Error("Missing id");
        p = recipe(v);
        active = 0;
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
    n = (n + Math.floor(((now - last) * p.fps) / 1000)) % p.frames;
    last = now - ((now - last) % (1000 / p.fps));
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
function refreshLibrary() {
  const list = Flare.search($("query").value).filter((e) =>
    [
      ["shape", "id"],
      ["element", "fusion"],
      ["path", "motion"],
    ].every(([k, v]) => !$(k).value || $(k).value === e[v]),
  );
  // Interleave families in the gallery instead of showing near neighbors first.
  list.sort(
    (a, b) =>
      ((Number(a.code.slice(2)) * 137) % 1000) -
      ((Number(b.code.slice(2)) * 137) % 1000),
  );
  const total = Math.max(1, Math.ceil(list.length / 12));
  page = Math.min(page, total - 1);
  $("results").textContent = list.length + " / 1,000";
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
    b.append(code, pic, item[en ? "en" : "ko"]);
    const paint = (i) => {
      const ctx = pic.getContext("2d");
      ctx.clearRect(0, 0, 180, 180);
      draw(ctx, project, i / 32, 180);
    };
    paint(13);
    b.onmouseenter = b.onfocus = () => {
      hover = paint;
    };
    b.onmouseleave = b.onblur = () => {
      if (hover === paint) hover = null;
      paint(13);
    };
    b.onclick = () => {
      prior = { p, active, n, img };
      $("restore").hidden = false;
      p = project;
      active = n = 0;
      img = null;
      setup();
      $("catalog").close();
      play(true);
    };
    $("cards").append(b);
  }
}
setInterval(() => {
  if (hover && $("catalog").open)
    hover(Math.floor(performance.now() * 0.024) % 32);
}, 1000 / 24);
$("restore").onclick = () => {
  if (!prior) return;
  ({ p, n, active, img } = prior);
  prior = null;
  $("restore").hidden = true;
  setup();
};
$("library").onclick = () => {
  for (const [k, arr, ko, eng] of [
    ["shape", all, "기본 효과", "Shape"],
    ["element", Flare.fusions, "속성 합성", "Fusion"],
    ["path", Flare.motions, "이동 방식", "Motion"],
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
  refreshLibrary();
  $("catalog").showModal();
  $("query").focus();
};
for (const k of ["query", "shape", "element", "path"])
  $(k).oninput = () => {
    page = 0;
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
