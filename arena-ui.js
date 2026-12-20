(function () {
  const box = $("arena"),
    canvas = $("field"),
    ctx = canvas.getContext("2d");
  const keys = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    Space: "dash",
    KeyJ: "attack",
    KeyQ: "skill",
    KeyF: "f",
    KeyZ: "z",
    KeyX: "x",
    KeyE: "heal",
    KeyR: "ult",
  };
  let s,
    paused,
    previous,
    lastTime,
    request,
    acc = 0;
  const held = new Map(),
    press = new Set();
  function reset() {
    held.clear();
    press.clear();
  }
  function input(id, k) {
    held.set(id, k);
    press.add(k);
  }
  function newRound() {
    reset();
    s = Flare.arenaStart(p, Flare.equipment.get());
    for (const k of Flare.slotKeys) {
      const btn = box.querySelector('[data-act="' + k + '"]'),
        slot = s.slots[k];
      btn.disabled = !slot;
      btn.querySelector("span").textContent =
        Flare.equipment.keyName(k) + " " + Flare.equipment.title(slot);
      btn.title = btn.querySelector("span").textContent;
      btn.style.borderColor = slot?.core.color || "";
    }
    $("aimAuto").textContent = say("자동 조준", "Auto aim");
    paused = false;
    acc = 0;
    lastTime = performance.now();
    paint();
  }
  function paint() {
    Flare.drawArena(ctx, s, sheet, en);
    const done = s.result,
      overlay = done || paused;
    $("arenaMessage").hidden = !overlay;
    $("arenaMessage").textContent = done
      ? (done === "win"
          ? say("승리 · 잿불 군주 처치", "Victory · Boss defeated")
          : say("패배 · 다시 도전하세요", "Defeat · Try again")) +
        "   " +
        (s.frame / 60).toFixed(1) +
        "s"
      : say("일시 정지", "Paused");
    if (overlay) {
      const list = document.createElement("small");
      list.textContent = Object.entries(s.stats)
        .filter(([, v]) => v.hits)
        .map(
          ([k, v]) =>
            (k === "ult" ? "R" : Flare.equipment.keyName(k)) +
            "  " +
            v.hits +
            " HIT · " +
            v.damage +
            " DMG",
        )
        .join("     /     ");
      if (list.textContent) $("arenaMessage").append(list);
    }
    $("pauseRound").disabled = !!done;
    $("pauseRound").textContent = paused
      ? say("계속", "Resume")
      : say("정지", "Pause");
    for (const button of box.querySelectorAll("[data-act]")) {
      const k = button.dataset.act,
        wait = Math.max(0, (s.cool[k] || 0) - s.frame);
      button.style.setProperty(
        "--wait",
        (100 * wait) / Flare.cooldowns[k] + "%",
      );
      button.querySelector("small").textContent =
        Flare.slotKeys.includes(k) && !s.slots[k]
          ? "—"
          : wait
            ? (wait / 60).toFixed(1) + "s"
            : say("준비", "Ready");
    }
  }
  function loop(now) {
    if (!box.open) return;
    if (!paused && !s.result) {
      acc += Math.min(0.12, Math.max(0, (now - lastTime) / 1000));
      while (acc >= 1 / 60) {
        const input = Object.fromEntries(
          [...held.values(), ...press].map((k) => [k, true]),
        );
        Flare.arenaTick(s, input);
        press.clear();
        acc -= 1 / 60;
      }
      paint();
    }
    lastTime = now;
    request = requestAnimationFrame(loop);
  }
  function pause() {
    if (!box.open || s.result) return;
    paused = !paused;
    reset();
    lastTime = performance.now();
    paint();
  }
  $("enterArena").onclick = () => {
    if (!sheet.naturalWidth) return;
    previous = playing;
    play(false);
    box.showModal();
    newRound();
    canvas.focus();
    request = requestAnimationFrame(loop);
  };
  canvas.onpointerdown = (e) => {
    if (paused || s.result) return;
    const r = canvas.getBoundingClientRect(),
      scale = Math.min(r.width / 960, r.height / 540);
    const x = (e.clientX - r.left - r.width / 2) / scale + 480,
      y = (e.clientY - r.top - r.height / 2) / scale + 270;
    if (x < 0 || x > 960 || y < 100 || y > 540) return;
    const enemy = s.enemies.find(
      (a) =>
        a.hp &&
        Math.abs(a.x - x) < (a.boss ? 62 : 35) &&
        a.y - y >= 0 &&
        a.y - y < (a.boss ? 150 : 80),
    );
    s.aim = enemy ? { x: enemy.x, y: enemy.y } : { x, y };
    $("aimAuto").textContent = say("자동 조준 복귀", "Reset aim");
  };
  $("aimAuto").onclick = () => {
    s.aim = null;
    $("aimAuto").textContent = say("자동 조준", "Auto aim");
  };
  $("pauseRound").onclick = pause;
  $("retry").onclick = newRound;
  $("leaveArena").onclick = () => box.close();
  box.onclose = () => {
    cancelAnimationFrame(request);
    reset();
    play(previous);
  };
  window.addEventListener("blur", () => {
    if (box.open && !paused && !s.result) pause();
  });
  window.addEventListener("keydown", (e) => {
    if (!box.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = keys[e.code];
    if (k || e.code === "KeyP") e.preventDefault();
    if (e.repeat) return;
    if (e.code === "KeyP") pause();
    if (k && !paused && !s.result) input(e.code, k);
  });
  window.addEventListener("keyup", (e) => held.delete(e.code));
  for (const btn of box.querySelectorAll("[data-act],[data-dir]")) {
    const k = btn.dataset.act || btn.dataset.dir;
    btn.oncontextmenu = (e) => e.preventDefault();
    btn.onpointerdown = (e) => {
      e.preventDefault();
      if (paused || s.result) return;
      btn.setPointerCapture(e.pointerId);
      input(e.pointerId, k);
    };
    btn.onpointerup =
      btn.onlostpointercapture =
      btn.onpointercancel =
        (e) => held.delete(e.pointerId);
    btn.onclick = (e) => {
      if (e.detail === 0 && !paused && !s.result) press.add(k);
    };
  }
})();
