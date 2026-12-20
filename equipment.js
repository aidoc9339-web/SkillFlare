(function (F) {
  const storage = "skillflare.arena.loadout.1";
  const keyName = (k) => (k === "skill" ? "Q" : k.toUpperCase());
  function title(slot) {
    if (!slot) return say("빈 슬롯", "Empty");
    const l = F.cue(slot.p).core,
      row = (l.motion === "still" ? F.all : F.motions).find(
        (r) => r[0] === (l.motion === "still" ? l.id : l.motion),
      );
    return slot.name || row?.[en ? 2 : 1] || l.id;
  }
  function read(data) {
    if (
      data?.format !== "SkillFlare-kit-1" ||
      !Array.isArray(data.slots) ||
      data.slots.length !== 4
    )
      throw Error("Invalid set");
    const result = {};
    F.slotKeys.forEach((k, i) => {
      const v = data.slots[i];
      if (v !== null) {
        if (!Array.isArray(v?.p?.layers)) throw Error("Invalid skill");
        result[k] = F.equip(v.p, v);
      }
    });
    return result;
  }
  let kit = {},
    memoryOnly = false;
  try {
    const data = localStorage.getItem(storage);
    if (data) kit = read(JSON.parse(data));
  } catch {
    memoryOnly = true;
  }
  const serialize = () =>
    JSON.stringify(
      {
        format: "SkillFlare-kit-1",
        slots: F.slotKeys.map((k) => kit[k] || null),
      },
      null,
      2,
    );
  function persist(message) {
    try {
      localStorage.setItem(storage, serialize());
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }
    render();
    $("kitStatus").textContent =
      message +
      (memoryOnly
        ? say(" · 세트 파일을 저장하세요.", " · Save a set file.")
        : "");
  }
  function settings() {
    return {
      mode: $("kitMode").value,
      area: $("kitArea").value,
      hits: +$("kitHits").value,
      damage: +$("kitDmg").value,
      name: $("slotName").value,
    };
  }
  function render() {
    const rows = $("kitRows");
    rows.replaceChildren();
    for (const k of F.slotKeys) {
      const v = kit[k],
        key = keyName(k),
        row = document.createElement("article");
      const badge = document.createElement("strong"),
        desc = document.createElement("div"),
        info = document.createElement("small");
      badge.textContent = key;
      desc.textContent = v
        ? title(v)
        : k === "skill"
          ? say("편집기 연동", "Current effect")
          : say("빈 슬롯", "Empty");
      if (v) {
        const slot = F.buildSlot(v);
        info.textContent =
          $("kitMode").querySelector('[value="' + slot.type + '"]')
            .textContent +
          (slot.type === "self"
            ? ""
            : " · " +
              slot.count +
              " × " +
              slot.value +
              " · " +
              (slot.radius ? slot.radius + " px" : say("단일", "Single")));
        badge.style.color = slot.core.color;
      }
      desc.append(info);
      const set = document.createElement("button"),
        remove = document.createElement("button");
      set.textContent = v ? say("교체", "Replace") : say("장착", "Equip");
      set.dataset.slot = k;
      set.disabled = !F.cue(p);
      set.onclick = () => {
        kit[k] = F.equip(p, settings());
        persist(key + say(" 장착 완료", " equipped"));
      };
      remove.textContent = say("해제", "Clear");
      remove.disabled = !v;
      remove.onclick = () => {
        delete kit[k];
        persist(key + say(" 해제", " cleared"));
      };
      row.append(badge, desc);
      if (v) {
        const open = document.createElement("button");
        open.textContent = say("편집", "Edit");
        open.dataset.edit = k;
        open.onclick = () => {
          prior = { p, active, n, img };
          $("restore").hidden = false;
          quickSession = null;
          p = F.recipe(v.p);
          active = n = intro = 0;
          img = null;
          $("aim").value = v.mode;
          $("area").value = v.area;
          $("strikes").value = String(v.hits);
          $("damage").value = String(v.damage);
          if (!$("damage").value) $("damage").value = "0";
          $("kit").close();
          setup();
          play(true);
        };
        row.append(open);
      }
      row.append(set, remove);
      rows.append(row);
    }
  }
  $("equipOpen").onclick = () => {
    for (const [to, from] of [
      ["kitMode", "aim"],
      ["kitArea", "area"],
      ["kitHits", "strikes"],
      ["kitDmg", "damage"],
    ]) {
      $(to).replaceChildren(
        ...Array.from(
          $(from).options,
          (x) => new Option(x.textContent, x.value),
        ),
      );
      $(to).value = $(from).value;
    }
    $("slotName").value = "";
    $("slotName").placeholder = say(
      "스킬 이름 (선택)",
      "Skill name (optional)",
    );
    $("sourceSkill").textContent = F.cue(p)
      ? title({ p }) + " · " + p.layers.length + say("개 레이어", " layers")
      : say("표시할 레이어를 켜세요.", "Enable a layer.");
    $("kitStatus").textContent = memoryOnly
      ? say(
          "브라우저 저장 불가 · 파일로 저장하세요.",
          "Storage unavailable. Save to file.",
        )
      : "";
    render();
    $("kit").showModal();
  };
  $("kitClose").onclick = () => $("kit").close();
  $("kitSave").onclick = () =>
    save(
      new Blob([serialize()], { type: "application/json" }),
      "-loadout.json",
    );
  $("kitLoad").onclick = () => $("kitFile").click();
  $("kitFile").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error("Size");
      const next = read(JSON.parse(await file.text()));
      kit = next;
      persist(say("세트를 불러왔습니다.", "Set loaded."));
    } catch {
      $("kitStatus").textContent = say(
        "잘못된 세트입니다. 기존 장착을 유지합니다.",
        "Invalid set. Current slots retained.",
      );
    }
  };
  F.equipment = { get: () => kit, title, keyName };
})(Flare);
