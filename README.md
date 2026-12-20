# SkillFlare · 0.2.0

**2D 전투 이펙트 편집기** · [English](#english) · [MIT](LICENSE)

![같은 월광 참격의 강화 등급 비교](docs/ranks.gif)

[기본 효과 10종](docs/effects.gif) · [신화 등급 예제](mythic.json) · [v0.1 호환 예제](example.json)

## 첫 번째 스킬 만들기

1. ZIP은 먼저 압축을 풀고 [index.html](index.html)을 브라우저에서 여세요. 편집기는 설치나 로그인 없이 오프라인에서 실행됩니다.
2. 처음에는 전설 등급 서리의 문, 질풍 연격, 뇌전 강타가 순서대로 재생됩니다. **JSON 열기**로 mythic.json을 열어 신화 등급을 비교하거나 **새 작업**에서 한 레이어로 시작하세요.
3. 타임라인에서 레이어 이름을 누른 다음 라이브러리의 효과와 오른쪽 강화 등급을 선택하세요. **＋ 레이어**는 한 줄을 추가하고 **데모 추가**는 세 줄을 덧붙입니다. 최대 8줄입니다. 막대 가운데를 끌어 이동하고 끝을 끌어 길이를 바꾸세요. 시작과 끝 숫자는 양 끝을 포함한 프레임 번호이며 1부터 셉니다. 재생 막대를 움직이면 일시 정지합니다.
4. ● 버튼은 표시를 전환하고 화살표는 순서를 변경합니다. 아래쪽 줄이 나중에 그려집니다. 빛 더하기는 순서를 바꿔도 같아 보일 수 있습니다. 일반 합성으로 바꾸면 겹침 순서가 선명해집니다. 빛이 너무 밝으면 불투명도를 낮추고 가장자리가 잘리면 크기를 줄이세요. 초기화는 선택한 줄에만 적용됩니다.
5. **PNG 추가****로 캐릭터나 기존 스킬 이미지 한 장을 중앙에 놓을 수 있습니다. 프레임 막대와 좌우 버튼으로 타이밍을 확인하세요.
6. **JSON 저장**으로 설정을 보관하세요. PNG 레이어는 이미지 출력에만 합성됩니다. JSON을 열면 기존 PNG가 사라지므로 다시 추가하세요.
7. **PNG Sheet**는 투명 배경의 256 × 256 px 프레임을 한 줄에 6칸씩 왼쪽부터 채웁니다. 마지막 줄의 빈칸은 제외하세요. **PNG Frame**은 현재 프레임만 저장합니다. 24프레임, 20 FPS이면 한 주기는 1.2초입니다.

![Studio 편집 화면](docs/studio.png)

## 개발 로드맵

| 버전 | 목표 |
|---|---|
| v0.2 | 실시간 편집기, 다중 레이어 타임라인, 6단계 강화 |
| v0.3 | 기존 스킬 강화 기능 확장 및 속성 합성 |
| v0.4 | Codex·Claude Code·Antigravity 스킬과 MCP 연동 고도화 |
| v0.5 | Unity·Godot·Unreal Engine 전용 연동 |
| v1.0 | 스킬 1,000종 이상과 공식 오픈소스 배포 |

v0.2에서는 PNG 시트와 CLI의 JSON 아틀라스를 제공합니다. v0.5의 목표는 세 엔진에서 시트를 프레임으로 나누고 재생 속도와 순서를 적용하는 과정을 자동화하는 것입니다.

현재 기본 효과는 10종입니다. 등급과 색상 변형을 별도 스킬로 집계하지 않습니다.

## Codex · Claude Code · Antigravity

프로젝트 폴더 전체를 작업공간으로 열고 새 세션을 시작하세요. 프로젝트 스킬은 [Codex](https://developers.openai.com/codex/skills/)와 [Antigravity](https://antigravity.google/docs/skills/)용 `.agents/skills/skillflare`, [Claude Code](https://code.claude.com/docs/en/skills)용 `.claude/skills/skillflare`에 있습니다. 다른 프로젝트의 전역 설정을 변경하지 않습니다. 스킬이 검색되지 않으면 해당 SKILL.md 파일을 직접 지정하세요.

> SkillFlare로 example.json을 읽고 검기는 금색으로 바꿔줘. 번개는 전체의 45% 지점에서 시작하도록 하고, 새 폴더에 시트와 설정을 저장해 줘.

### CLI

Node.js 22 이상을 사용하세요. ZIP으로 받았다면 프로젝트 폴더 터미널에서 처음 한 번 패키지 설치가 필요합니다. Windows PowerShell에서 npm 실행이 제한되면 npm.cmd를 사용하세요.

```sh
npm ci --ignore-scripts
npm test
node cli.mjs list
node cli.mjs render example.json out
node cli.mjs render heal out-heal
```

출력 대상은 상위 폴더가 존재하는 새 폴더여야 합니다. 기존 폴더에는 덮어쓰지 않습니다. sheet.png, recipe.json, atlas.json을 생성합니다. atlas.json의 frames 배열에 각 프레임 좌표와 durationMs가 있습니다. 게임 엔진에서 좌측 위 원점을 기준으로 읽으세요. CLI는 효과만 렌더링합니다.

### MCP 옵션

세 도구 모두 프로젝트 스킬과 CLI만으로 작업할 수 있습니다. 추가로 MCP 미리보기를 원하면 각 클라이언트의 로컬 stdio 서버 설정에 이름 **skillflare**, 실행 명령 **node**, 인수 **mcp.mjs의 절대경로 한 개**를 입력하세요. 예시는 아래와 같습니다. Windows 경로에 공백이 있어도 인수를 나누지 마세요.

```json
{"command":"node","args":["C:/Projects/SkillFlare/mcp.mjs"]}
```

서버는 파일을 쓰지 않는 skillflare_preview 도구 하나를 제공합니다. 예를 들어 `{"id":"nova","frame":10}`은 0부터 세는 11번째 프레임 PNG와 설정을 반환합니다. 전체 시트 저장은 CLI를 사용하세요. 서버 자동 등록이나 계정 연결은 수행하지 않습니다.

## English

Open **index.html** locally and click **EN**. Load **example.json** for a cross cut followed by lightning. Load mythic.json for the layered demo. Select a track and choose one of six ranks. Drag clips or their edges to move or trim them. First and Last use one-based inclusive frame numbers. Stack up to eight layers, rendered from the top row down. A still PNG can sit beneath the effects in Studio. Save the recipe separately and reattach the still after reloading. Export a transparent frame or a six-column sheet. The grid is preview-only.

Open this repository as the workspace in Codex, Claude Code or Antigravity. Install CLI dependencies with Node 22+ using the commands above. Ask the agent to use SkillFlare to edit a copy of example.json and render into a fresh directory. Each CLI export includes a PNG, a recipe and a JSON atlas with top-left pixel coordinates and millisecond durations. The optional stdio server runs with node and the absolute path to mcp.mjs. It returns a single PNG preview and recipe via skillflare_preview.

The project contains frames, fps and an array named layers. All other fields below belong to individual layers. Legacy flat recipes with overlay, delay and tint are imported as layers. Time bounds use percentages of the full cycle. A clip shorter than one frame still plays for one sample.

| Field | Values |
|---|---|
| id | nova, slash, fire, bolt, heal, void, shield, comet, blade, star |
| color | #RRGGBB |
| start, end | 0–99%, 1–100%, end exclusive and greater than start |
| visible, blend | boolean, lighter / source-over / screen |
| tier, opacity | 0–5, 0–100% |
| x, y | −128 to 128 pixels on each axis |
| power, particles | glow 0–100, particles 0–120 |
| size, angle | 20–120%, −180 to 180 degrees |
| frames, fps | 8–48 frames, 6–48 frames per second |

Numeric fields except size are integers. Previews use the browser canvas, while the CLI uses a native canvas backend. Antialiasing may differ. Dedicated Unity, Godot and Unreal Engine integration is planned for v0.5. This version creates visual assets only. Timing, damage and collision logic belong in your game.

## License

[MIT](LICENSE) · SkillFlare contributors. Imported images and third-party packages retain their respective licenses. No external art packs are bundled.
