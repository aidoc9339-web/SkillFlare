// 10 shapes × 10 physical element pairs × 20 motion paths.
// Each entry is generated on demand, keeping the offline package small.
(function (F) {
  const catalog = [];
  for (const group of [
    F.motions.slice(0, 10),
    F.motions.slice(10, 13),
    F.motions.slice(13, 20),
  ])
    for (const form of F.all)
      for (const fx of F.fusions)
        for (const motion of group) {
          const code = "SF" + String(catalog.length + 1).padStart(4, "0");
          const labels = [1, 2].map((i) =>
            [fx[i], form[i], motion[i]].join(" · "),
          );
          const item = {
            code,
            id: form[0],
            fusion: fx[0],
            motion: motion[0],
            ko: labels[0],
            en: labels[1],
          };
          catalog.push(item);
        }
  for (const entry of F.entries) {
    const genre = F.genres.find((g) => g[0] === entry.genre);
    for (const [variant, kit] of F.all.entries()) {
      const code = "SF" + String(catalog.length + 1).padStart(4, "0");
      const fx = F.fusions[(entry.number + variant) % 10];
      catalog.push({
        code,
        genre: genre[0],
        genreKo: genre[1],
        genreEn: genre[2],
        fusionKo: fx[1],
        fusionEn: fx[2],
        id: kit[0],
        motion: entry.motion,
        fusion: fx[0],
        variant,
        ko: entry.ko + " · " + kit[1],
        en: entry.en + " · " + kit[2],
      });
    }
  }
  function build(code) {
    const entry = catalog.find((e) => e.code === code);
    if (!entry) throw Error("Unknown catalog code");
    const { id, fusion, motion } = entry;
    if (entry.genre) return F.example(motion, id, entry.variant);
    const pair = F.fusions.find((e) => e[0] === fusion);
    const color = F.elements[pair[3]][3],
      tint = F.elements[pair[4]][3];
    const j = F.motions.findIndex((m) => m[0] === motion);
    if (F.isShot(motion))
      return F.recipe({
        frames: 32,
        fps: 24,
        layers: [
          {
            id,
            fusion,
            motion,
            color,
            particles: 42,
            shots: motion === "fan" || motion === "rain" ? 5 : 8,
            size: 90,
            reach: 90,
          },
        ],
      });
    const [start, end, x, y] = [
      [32, 97, 0, 0],
      [58, 100, 63, 0],
      [65, 100, 0, 63],
      [56, 100, 0, -51],
      [18, 84, 0, 0],
      [48, 90, 55, -22],
      [61, 100, 0, 0],
      [29, 76, 0, 0],
      [20, 92, 0, 0],
      [66, 100, 54, 20],
    ][j];
    const finisher = [
      "nova",
      "bolt",
      "void",
      "heal",
      "star",
      "shield",
      "nova",
      "bolt",
      "blade",
      "void",
    ][F.fusions.indexOf(pair)];
    return F.recipe({
      frames: 32,
      fps: 24,
      layers: [
        {
          id,
          fusion,
          motion,
          color,
          size: [87, 62, 62, 64, 70, 60, 67, 83, 85, 61][j],
          particles: 36,
        },
        {
          id: finisher,
          color: tint,
          start,
          end,
          x,
          y,
          size: 44,
          opacity: 61,
          particles: 20,
          angle: (24 * j) % 180,
        },
      ],
    });
  }
  function search(query = "") {
    const words = query.toLowerCase().trim().split(/\s+/);
    return catalog.filter((e) => {
      const line = Object.values(e).join(" ").toLowerCase();
      return words.every((w) => line.includes(w));
    });
  }
  Object.assign(F, { catalog, build, search });
})(globalThis.Flare);
