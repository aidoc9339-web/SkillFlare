# SkillFlare · 0.1.0

**2D 전투 이펙트 편집기** · [English](#english) · [MIT](LICENSE)

![효과 10종 미리보기](docs/effects.gif)

## 첫 번째 스킬 만들기

1. ZIP은 먼저 압축을 풀고 [index.html](index.html)을 브라우저에서 여세요. 편집기는 설치나 로그인 없이 오프라인에서 실행됩니다.
2. **JSON 열기**로 [example.json](example.json)을 불러오세요. 청록색 검기 두 줄이 교차한 뒤 전체 시간의 30% 지점에서 보라색 번개가 시작됩니다.
3. **효과 겹치기** 메뉴에서 다른 효과를 선택해 보세요. 옆 색상 칸과 추가 효과 시작 슬라이더는 두 번째 효과만 바꿉니다. 크기, 회전, 발광과 입자 수는 두 효과에 함께 적용됩니다. 큰 효과의 테두리가 잘리면 크기를 줄이세요.
4. **PNG 추가**로 캐릭터나 기존 스킬 이미지 한 장을 중앙에 놓을 수 있습니다. 프레임 막대와 좌우 버튼으로 타이밍을 확인하세요.
5. **JSON 저장**으로 설정을 보관하세요. PNG 레이어는 이미지 출력에만 합성됩니다. JSON을 열면 기존 PNG가 사라지므로 다시 추가하세요.
6. **PNG Sheet**는 투명 배경의 256 × 256 px 프레임을 한 줄에 6칸씩 왼쪽부터 채웁니다. 마지막 줄의 빈칸은 제외하세요. **PNG Frame**은 현재 프레임만 저장합니다. 24프레임, 20 FPS이면 한 주기는 1.2초입니다.

![Studio 편집 화면](docs/studio.png)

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

Open **index.html** locally and click **EN**. Load **example.json** for a cross cut followed by lightning. Select a base effect, add an optional second effect with independent tint and delay, then scrub the timeline. A still PNG can sit beneath the effects in Studio. Save the recipe separately and reattach the still after reloading. Export a transparent frame or a six-column sheet. The grid is preview-only.

Open this repository as the workspace in Codex, Claude Code or Antigravity. Install CLI dependencies with Node 22+ using the commands above. Ask the agent to use SkillFlare to edit a copy of example.json and render into a fresh directory. Each CLI export includes a PNG, a recipe and a JSON atlas with top-left pixel coordinates and millisecond durations. The optional stdio server runs with node and the absolute path to mcp.mjs. It returns a single PNG preview and recipe via skillflare_preview.

| Field | Values |
|---|---|
| id, optional overlay | nova, slash, fire, bolt, heal, void, shield, comet, blade, star |
| color, tint | #RRGGBB for primary and secondary effects |
| start, delay | independent start times, 0–60% |
| power, particles | glow 0–100, particles 0–120 |
| size, angle | 40–120%, −180 to 180 degrees |
| frames, fps | 8–48 frames, 6–48 frames per second |

Numeric fields are integers. Previews use the browser canvas, while the CLI uses a native canvas backend. Antialiasing may differ. This version creates visual assets only. Timing, damage and collision logic belong in your game.

## License

[MIT](LICENSE) · SkillFlare contributors. Imported images and third-party packages retain their respective licenses. No external art packs are bundled.
