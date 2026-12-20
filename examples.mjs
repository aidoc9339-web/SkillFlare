// Rebuild the editable project examples and bilingual index from the genre definitions.
import "./engine.js";
import "./skills.js";
import "./genres.js";
import "./catalog.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const tips = [
  "정령과 소환진의 등장 간격을 바꿔 보세요. / Stagger the summoning circle and apparition.",
  "기술을 쓸 방향과 도착 지점을 먼저 정하세요. / Mark direction and destination first.",
  "칼날과 내공의 회전 속도를 달리하세요. / Vary the spin of blades and energy.",
  "타격 프레임에 마무리 효과의 시작을 맞추세요. / Align the response with contact.",
  "설치와 발동 사이에 경고 시간을 두세요. / Leave a warning before activation.",
  "타일 중심과 영향을 받는 범위를 확인하세요. / Align the impact with tile centers.",
  "조준선과 발사체가 겹치는 시간을 줄여 보세요. / Separate targeting and firing.",
  "탄환 사이의 빈 공간이 읽히도록 발광을 낮춰 보세요. / Keep openings between bullets visible.",
  "중심 효과에 다른 유물을 얹어 보세요. / Layer an alternate relic at the center.",
  "패가 정지한 직후 결과가 나타나도록 조절하세요. / Delay the result until the hand settles.",
  "한 줄씩 시차를 두고 반복하세요. / Offset the start of each row.",
  "24 FPS에서 12프레임 간격으로 120 BPM을 표현해 보세요. / Space beats 12 frames apart at 24 fps for 120 BPM.",
  "주행 방향에 맞춰 발사 방향과 잔상을 조정하세요. / Align trails with travel.",
  "공이 닿는 프레임을 골라 작은 섬광을 더하세요. / Add a flash at contact.",
  "착지점을 기준으로 파동 레이어를 배치하세요. / Place the wave at the landing point.",
  "채집 전후의 크기를 키프레임으로 구분하세요. / Use scale keys to show collection.",
  "채도를 낮추려면 색상 메뉴에서 흰색 쪽으로 옮기세요. / Choose paler colors for softer effects.",
  "경보 전에 시야 범위를 읽을 수 있게 하세요. / Show the vision cone before the alarm.",
  "서로 다른 속성으로 같은 동작을 비교하세요. / Test the same motion with different elements.",
  "경고와 실제 위험 구간의 경계를 가리지 마세요. / Keep the danger boundary clear through impact.",
];
const lines = [
  "# 장르별 프로젝트 · Genre projects",
  "",
  "Open an example JSON in Studio or render it with the CLI. Each file contains an editable cue, action and finish. Codes refer to the first of ten combinations per motion.",
  "",
  "편집기에서 **JSON 열기**를 선택해 아래 파일을 불러오세요. 같은 동작의 나머지 조합은 전체 프리셋에서 찾을 수 있습니다.",
  "",
];
for (const [i, [id, ko, en, rows]] of Flare.genres.entries()) {
  mkdirSync(join("examples", id), { recursive: true });
  lines.push(
    "## " + ko + " · " + en,
    "",
    tips[i],
    "",
    "| Code | 예제 · Example | JSON |",
    "|---|---|---|",
  );
  for (const [motion, k, e] of rows) {
    const entry = Flare.catalog.find((x) => x.motion === motion);
    const path = id + "/" + motion + ".json";
    writeFileSync(
      join("examples", path),
      JSON.stringify(Flare.build(entry.code), null, 2) + "\n",
    );
    lines.push(
      "| " +
        entry.code +
        " | " +
        k +
        " · " +
        e +
        " | [" +
        motion +
        "](" +
        path +
        ") |",
    );
  }
  lines.push("");
}
writeFileSync("examples/README.md", lines.join("\n"));
