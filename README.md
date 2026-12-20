# SkillFlare · 1.7.0

**Offline 2D spell effects editor · 3,000 procedural presets · Unity / Godot / Unreal Engine**

[Download ZIP](https://github.com/aidoc9339-web/SkillFlare/releases/latest) · [엔진별 가져오기 / Engine imports](engines/README.md) · [English](#english) · [MIT](LICENSE)

## ✦ 스킬 장착 · Skill loadout

![Projectile collisions, fan shots, area pulses and healing](docs/loadout.gif)

1. **index.html → 스킬 장착**에서 현재 스킬의 이름, 발동 방식, 범위, 타수와 타격당 피해를 고른 뒤 Q·F·Z·X 중 한 칸에 장착하세요.
2. 다른 스킬을 열어 반복하세요. **편집**은 저장한 사본을 열며 수정 후 **교체**해야 슬롯에 반영됩니다. Q를 비우면 현재 편집한 효과와 자동 설정을 사용합니다.
3. **보스전 직접 플레이**에서 키 또는 화면 버튼으로 사용하세요. 전장을 클릭하거나 터치하면 위치가 고정됩니다. **자동 조준 복귀**로 해제하세요. P로 멈추면 공격별 명중 횟수와 누적 피해를 볼 수 있습니다.
4. **장착 세트 저장**으로 네 슬롯을 함께 백업하세요. **세트 불러오기**는 기존 구성을 교체합니다. [예제 세트](examples/arena-loadout.json)는 직선탄, 부채꼴 전격, 회전 참격과 회복을 담았습니다. 브라우저 로컬 저장은 파일 경로나 설정에 따라 달라질 수 있습니다.

**판정 규칙** · 원거리 스킬은 가까운 적을 향해 발사되며 처음 닿은 적에게 적중합니다. 부채꼴, 평행탄, 연속 발사와 자동 유도는 별도 궤적을 사용합니다. 그 외 원거리 효과는 직선탄으로 해석합니다. 편집기 애니메이션과 전투 궤적이 다를 수 있습니다. 근접은 시전자 위치, 대상 지정은 조준 지점 또는 보스의 시전 당시 위치에 적용됩니다. 단일 연타는 처음 맞은 대상을 추적합니다. 광역은 10프레임마다 위치를 다시 확인합니다. 한 시전에서 같은 적은 설정한 타수(1~8)를 넘겨 맞지 않습니다.

Open **Equip skills** to snapshot the current project into Q, F, Z or X. Choose the casting mode, area, hits and damage per hit. Each slot has its own 2.7 second cooldown. Clear Q to use the current editor effect. **Edit** opens a copy, and **Replace** commits changes. Use **Save set** to back up the browser-local slots or **Load set** to replace them with [the example](examples/arena-loadout.json).

Tap the battlefield to lock a point. Auto aim sends projectiles toward the nearest enemy. The first collision triggers damage, including fan, parallel, salvo and auto-seeking variants. Other ranged effects use straight flight. Melee centers on the caster. Targeted spells use the marked location or the boss's position at cast time. Single-target repeats follow the victim. Areas recheck enemy positions every 10 ticks at 60 Hz. Pause for per-slot hit and damage totals.

## ⚔ 보스전 직접 플레이 · Play boss fight

ZIP을 풀고 **index.html → ⚔ 보스전 직접 플레이**를 누르세요. 청록색 발밑 표시가 위험 범위 밖으로 나가도록 움직이세요. 부하 두 마리는 플레이어를 추적합니다. 잿불 군주(HP 8,000)를 처치하면 승리합니다.

![Direct combat highlights from all three phases](docs/arena.gif)

| 키 | 동작 | Action |
|---|---|---|
| WASD / 방향키 | 이동 | Move |
| Space | 이동 방향으로 회피, 약 0.33초 무적 | Dash with brief invulnerability |
| J | 가장 가까운 적에게 연사 | Hold to attack the nearest enemy |
| Q / F / Z / X | 장착 스킬 | Equipped skills |
| E | 체력 최대 400 회복 | Heal up to 400 HP |
| R | 메테오 광역 공격 | Meteor ultimate |
| P / Esc | 일시 정지 / 편집기로 돌아가기 | Pause / leave |

- **1단계**는 지정 범위 강타와 3방향 화염탄을 사용합니다. **체력 70% 이하**에서는 세 곳을 동시에 폭격하고 5방향 화염탄과 가로 공격을 추가합니다. **35% 이하**에서는 십자 공격과 7방향 탄막을 사용하며 예고 시간이 짧아집니다.
- 자기 회복은 시전자에게 적용되며 다른 자기 강화는 4초간 기본 공격을 강화합니다.
- 화면 버튼으로도 조작할 수 있습니다. 전투는 편집 내용을 변경하지 않으며 전투 로직은 엔진용 이펙트에 포함되지 않습니다.

Extract the full ZIP, open **index.html** and click **Play boss fight**. Move the cyan foot marker clear of red warnings. Defeat the 8,000 HP Cinder King while two minions chase you. At 70% HP he adds triple strikes, five shots and lane attacks. At 35% he adds cross strikes and seven shots with shorter warnings. On-screen controls support touch.

Self skills heal or buff basic attacks for four seconds. Arena settings are separate from engine exports.

## 자동 시연 · Scripted previews

![Boss encounter and recovery](docs/boss.gif)

## 보스전 · Boss battle

ZIP을 풀고 **index.html**에서 **보스전 → 메테오 궁극기 보기**를 눌러 보세요. 기본 세 마리 편성에서 돌진(180), 화염탄(140), 보스의 불기둥(420)을 맞은 캐릭터는 1,200 HP 중 460이 남습니다. 자동 힐로 500을 회복한 뒤 메테오로 반격합니다.

- **힐 시연**은 자동 힐 대신 회복 스킬을 직접 시전해 최대 650을 회복합니다. **자동 힐 끄기**로 다른 스킬의 시전 전 회복을 생략할 수 있습니다.
- **일반 전투**에서는 일반 몬스터만 등장합니다. **보스전**은 마지막 한 자리를 HP 3,600의 보스가 차지합니다. 한 마리를 선택하면 보스만 등장합니다.
- **전투 재생** 옆 초록색 막대로 적의 공격과 회복, 반격을 되감으세요. 아래쪽 편집 타임라인은 선택한 스킬만 다룹니다. **고정 표적**을 선택하면 적 공격을 생략합니다.
- 이 장면은 한 차례씩 주고받는 반복 시연입니다. 적은 공격 후 원래 위치로 돌아오며 매 주기 시작 시 체력이 초기화됩니다. 전투 설정은 PNG와 프로젝트 JSON에 포함되지 않습니다.

Open **index.html → Boss battle → Meteor ultimate**. The final enemy slot becomes a 3,600 HP boss. Watch the charge, fireball and telegraphed flame strike, then recover 500 HP and counterattack. **Heal demo** replaces automatic healing with a direct heal of up to 650 HP. The battle slider includes 96 opening frames at 24 FPS. The effect timeline and exports contain only your selected skill. This scripted exchange resets each cycle. Select **Dummies** to skip the enemy turn.

![메테오 궁극기 · 15 hits](docs/ultimate.gif)

## 전투 미리보기 · Battle preview

ZIP 전체를 풀고 **index.html → 고정 표적 → ✦ 메테오 궁극기 보기**를 선택하세요. 전투 화면이 닫혀 있으면 전투 미리보기를 먼저 켜세요. 세 마리가 200씩 다섯 번 맞으면 15 HIT와 3000 DMG가 표시됩니다. **발동 프레임**으로 첫 타격에 멈춘 뒤 한 프레임씩 이동하거나 0.25×로 재생하세요.

- 몬스터 1~3마리의 초기 체력은 각각 1,000입니다. 단일 대상, 소형·대형 광역, 1~8타, 타격당 피해를 조합하세요. 실제 타수는 첫 타격부터 남은 프레임 수와 체력에 따라 제한됩니다. 누적 피해는 실제로 줄어든 체력의 합입니다.
- 첫 번째 활성 공격·상태 레이어(없으면 첫 활성 레이어)의 발동 시점에 범위 안에 있는 대상을 정합니다. 직선 발사는 진행 방향과 이동 거리를 반영합니다. 그 밖의 궤적은 지정된 중심점과 범위로 단순화합니다. 연타는 같은 대상에 적용하며 자기 강화는 적에게 피해를 주지 않습니다.
- 다음 재생 주기에는 체력이 복구됩니다. 전투 설정과 체력, 캐릭터, 배경 및 피격 연출은 미리보기 전용입니다. **광휘 레이어 추가**는 편집 가능한 레이어 하나를 사용하며 JSON과 PNG에 포함됩니다.

Extract the full ZIP and open **index.html**. In Battle, select **Dummies → Meteor ultimate**. Three enemies take five 200-point hits each. **Impact frame** pauses at first contact. Step or scrub to inspect HP, damage and knockouts.

Choose 1–3 enemies, single or area targeting, 1–8 hits and damage per hit. The primary clip locks targets at impact using a circular range check. Straight shots account for heading and travel. Other trajectories use an approximate impact center. Follow-ups are limited by remaining frames and HP. Buffs spare enemies. The simulator resets each loop and stays out of exported effects and engine adapters. **Add flare layer** creates an exportable layer.

Original actor sheet generated with OpenAI ImageGen for SkillFlare. See [design notes](docs/game-design.md).

![One animated example per genre](docs/genres.gif)

## 장르별 예제 100개 · 100 genre projects

**index.html → 장르별 예제**에서 장르를 고른 뒤 카드 위에 마우스를 올려 보세요. 카드를 누르면 예고·본 동작·마무리 레이어가 열립니다. 타임라인 막대를 끌어서 발동 시점을 조절하세요. 일반기나 궁극기로 재구성하기 전에는 JSON을 저장해 두세요.

[전체 제작 예제와 편집 팁](examples/README.md) · [100개 한눈에 보기](docs/collection.png) · [도감 화면](docs/genre-picker.png)

| 장르 | 시작하기 좋은 예제 |
|---|---|
| 소환 RPG · MOBA · 무협 · 대전 격투 | [용의 승천](examples/summon/wyrm.json) · [갈고리 견인](examples/arena/hook.json) · [어검진](examples/martial/swords.json) · [반격](examples/fighter/counter.json) |
| 타워 디펜스 · 전술 전략 · SF 슈터 · 탄막 슈팅 | [자동 포탑](examples/defense/turret.json) · [격자 폭격](examples/tactics/gridstrike.json) · [드론 편대](examples/scifi/drone.json) · [장미 탄막](examples/bullet/rosette.json) |
| 로그라이크 · 덱빌딩 · 퍼즐 · 리듬 | [유물 재조합](examples/rogue/reroll.json) · [카드 융합](examples/cards/combine.json) · [연쇄 소거](examples/puzzle/cascade.json) · [화음](examples/rhythm/chord.json) |
| 레이싱 · 스포츠 · 플랫포머 · 생존 제작 | [드리프트](examples/racing/drift.json) · [감아차기](examples/sports/curveball.json) · [이단 점프](examples/platform/jump.json) · [단조](examples/survival/forge.json) |
| 농장 생활 · 공포 잠입 · 원소 마법 · 협동 레이드 | [새싹 성장](examples/cozy/sprout.json) · [감시 시야](examples/horror/vision.json) · [회오리](examples/nature/tornado.json) · [안전 구역](examples/raid/safespot.json) |

Open **Genre examples** to browse 20 genres. Hover a card and click to edit a three-layer timeline. Each [example](examples/README.md) includes a cue, action and response. The library has 3,000 combination presets. The 100 genre projects are included in that count.

![Projectile, meteor and area effects](docs/motion.gif)

## 일반기와 궁극기 만들기

1. ZIP을 풀고 **index.html**을 여세요. **투사체 / 광역 · 마법 / 근접 · 이동 / 자기 강화 / 상태이상**에서 분류를 고르세요.
2. 두 번째 메뉴에서 동작을 고르고 **일반기** 또는 **궁극기**를 누르세요. 일반기는 1개 레이어로 즉시 발동합니다. 궁극기는 5개 레이어로 시전, 본 공격과 추가타 또는 신체 효과와 오라, 마무리를 구성합니다. 기존 작업은 전환 전 저장해 두세요.
3. **광역 · 마법 → 메테오 → 궁극기**로 시작해 보세요. 오른쪽에서 각 레이어의 발사 방향과 사거리를 바꿀 수 있습니다. 타임라인의 길이로 이동 속도를 조절하세요. 가운데 빠른 예제 버튼은 새 데모를 엽니다.
4. **연계 예제 → 경로 편집 → 경로 그리기**를 누르고 화면에 경로를 그리세요. 새 경로는 선택한 레이어의 키를 대체합니다. 한 지점만 바꾸려면 그리기 모드를 끄고 프레임을 선택한 뒤 화면을 클릭하세요. 크기, 회전, 불투명도, 보간 방식도 조절할 수 있습니다. 레이어에 설정된 기존 이동 위에 더해지므로 경로만 따르게 하려면 이동을 고정으로 설정하세요.

| 분류 | 동작 |
|---|---|
| 투사체 13 | 직선, 부채꼴, 방사형, 평행 다발, 연사, 부메랑, 이중 나선, 유도탄, 도탄, 회전 탄막, 십자 포화, 분열탄, 곡사포 |
| 광역 · 마법 7 | 메테오, 유성우, 관통 광선, 연쇄 번개, 공간 흡입, 충격파, 지면 가시 |
| 근접 · 이동 6 | 고정, 횡단, 돌진, 회전, 공전, 나선 |
| 자기 강화 6 | 자가 회복, 파워업, 버서커, 보호막, 가속, 마나 회복 |
| 상태이상 10 | 중독, 석화, 둔화, 빙결, 기절, 화상, 출혈, 감전, 침묵, 저주 |

![Body effects](docs/status.gif)

연습 모형은 미리보기에만 표시됩니다. PNG를 추가하면 원본과 이펙트가 함께 출력됩니다. 석화와 빙결은 PNG의 불투명한 영역을 아래부터 물들입니다. 텍스처 합성은 편집기 전용입니다. 체력, 이동 속도, 실제 추적과 충돌 처리는 게임 코드에서 연결하세요.

[연계 예제 JSON](combo.json) · [기본 속성 효과](docs/fusion.gif) · [키프레임 편집 화면](docs/paths.png)

## 도감

압축을 풀고 **index.html**을 열면 바로 편집할 수 있습니다. **프리셋 3,000**에서 이름, 속성 또는 코드를 검색하세요. 예를 들어 **뇌염**을 검색하고 **월광 참격**과 **공전**을 고르세요. 프리셋을 선택하면 기존 작업은 한 번만 복원할 수 있으므로 중요한 설정은 먼저 JSON으로 저장하세요.

![Skill library](docs/library.png)

기존 SF0001–SF2000을 유지하고 SF2001–SF3000을 추가했습니다. 새 동작 100개에 각각 기본 효과와 속성을 조합한 10개 버전이 있습니다. 대표 예제 100개는 이 중 첫 번째 조합입니다. 제작 메뉴는 기존 42개와 새 100개를 합쳐 142개 동작을 지원합니다. 색상과 강화 등급은 개수에 포함하지 않습니다.

[6단계 강화 비교](docs/ranks.gif) · [기본 효과 10종](docs/effects.gif) · [신화 등급 예제](mythic.json) · [v0.1 호환 예제](example.json)

## 첫 번째 스킬 만들기

1. ZIP은 먼저 압축을 풀고 [index.html](index.html)을 브라우저에서 여세요. 편집기는 설치나 로그인 없이 오프라인에서 실행됩니다.
2. 처음에는 전설 등급 서리의 문, 질풍 연격, 뇌전 강타가 순서대로 재생됩니다. **JSON 열기**로 mythic.json을 열어 신화 등급을 비교하거나 **새 작업**에서 한 레이어로 시작하세요.
3. 타임라인에서 레이어 이름을 누른 다음 라이브러리의 효과와 오른쪽 강화 등급을 선택하세요. **＋ 레이어**는 한 줄을 추가하고 **데모 추가**는 세 줄을 덧붙입니다. 최대 8줄입니다. 막대 가운데를 끌어 이동하고 끝을 끌어 길이를 바꾸세요. 시작과 끝 숫자는 양 끝을 포함한 프레임 번호이며 1부터 셉니다. 재생 막대를 움직이면 일시 정지합니다.
4. ● 버튼은 표시를 전환하고 화살표는 순서를 변경합니다. 아래쪽 줄이 나중에 그려집니다. 빛 더하기는 순서를 바꿔도 같아 보일 수 있습니다. 일반 합성으로 바꾸면 겹침 순서가 선명해집니다. 빛이 너무 밝으면 불투명도를 낮추고 가장자리가 잘리면 크기를 줄이세요. 초기화는 선택한 줄에만 적용됩니다.
5. **PNG 추가****로 캐릭터나 기존 스킬 이미지 한 장을 중앙에 놓을 수 있습니다. 프레임 막대와 좌우 버튼으로 타이밍을 확인하세요.
6. **JSON 저장**으로 설정을 보관하세요. PNG 레이어는 이미지 출력에만 합성됩니다. JSON을 열면 기존 PNG가 사라지므로 다시 추가하세요.
7. **PNG Sheet**는 투명 배경의 256 × 256 px 프레임을 한 줄에 6칸씩 왼쪽부터 채웁니다. 마지막 줄의 빈칸은 제외하세요. **PNG Frame**은 현재 프레임만 저장합니다. 24프레임, 20 FPS이면 한 주기는 1.2초입니다.

![Studio 편집 화면](docs/studio.png)

## 속성 합성과 엔진 출력

선택한 레이어의 두 속성 메뉴에서 서로 다른 원소를 골라 보세요. 화염과 번개는 뇌염, 얼음과 암흑은 흑빙으로 합쳐집니다. 이동 방식을 바꾸면 중심점과 궤적이 달라집니다. 이동 중 화면을 벗어나는 효과는 크기를 줄이세요.

**게임 엔진용**으로는 JSON 저장 후 아래 CLI의 render 명령을 사용합니다. [Unity AnimationClip, Godot SpriteFrames, Unreal Paper2D Flipbook 안내](engines/README.md)를 참고하세요. 브라우저에서 불러온 PNG 원본은 설정에 포함되지 않습니다. 필요하면 같은 설정의 PNG Sheet를 내려받아 CLI의 sheet.png를 대체하세요.

## Codex · Claude Code · Antigravity

프로젝트 폴더 전체를 작업공간으로 열고 새 세션을 시작하세요. 프로젝트 스킬은 [Codex](https://developers.openai.com/codex/skills/)와 [Antigravity](https://antigravity.google/docs/skills/)용 `.agents/skills/skillflare`, [Claude Code](https://code.claude.com/docs/en/skills)용 `.claude/skills/skillflare`에 있습니다. 다른 프로젝트의 전역 설정을 변경하지 않습니다. 스킬이 검색되지 않으면 해당 SKILL.md 파일을 직접 지정하세요.

> SkillFlare로 example.json을 읽고 검기는 금색으로 바꿔줘. 번개는 전체의 45% 지점에서 시작하도록 하고, 새 폴더에 시트와 설정을 저장해 줘.

### CLI

Node.js 22 이상을 사용하세요. ZIP으로 받았다면 프로젝트 폴더 터미널에서 처음 한 번 패키지 설치가 필요합니다. Windows PowerShell에서 npm 실행이 제한되면 npm.cmd를 사용하세요.

```sh
npm ci --ignore-scripts
npm test
node cli.mjs list
node cli.mjs genres
node cli.mjs example wyrm sky.json
node cli.mjs render SF2041 SkySerpent
node cli.mjs create ultimate meteor impact.json fire
node cli.mjs render impact.json MeteorDemo
node cli.mjs search plasma
node cli.mjs render SF0123 Aurora
node cli.mjs config
node cli.mjs render example.json out
node cli.mjs render heal out-heal
```

출력 대상은 상위 폴더가 존재하는 새 폴더여야 합니다. 기존 폴더에는 덮어쓰지 않습니다. sheet.png, recipe.json, atlas.json을 생성합니다. atlas.json의 frames 배열에 각 프레임 좌표와 durationMs가 있습니다. 게임 엔진에서 좌측 위 원점을 기준으로 읽으세요. CLI는 효과만 렌더링합니다.

### MCP 옵션

세 도구 모두 프로젝트 스킬과 CLI만으로 작업할 수 있습니다. 추가로 MCP 미리보기를 원하면 각 클라이언트의 로컬 stdio 서버 설정에 이름 **skillflare**, 실행 명령 **node**, 인수 **mcp.mjs의 절대경로 한 개**를 입력하세요. 예시는 아래와 같습니다. Windows 경로에 공백이 있어도 인수를 나누지 마세요.

```json
{"command":"node","args":["C:/Projects/SkillFlare/mcp.mjs"]}
```

node cli.mjs config 명령으로 현재 설치 위치에 맞는 JSON과 TOML 설정 예시를 출력하세요. 서버는 파일을 쓰지 않는 여섯 가지 도구를 제공합니다. skillflare_genre로 장르 목록과 예제 설정을 불러오세요. skillflare_create로 일반기와 궁극기를 만들고, skillflare_search로 코드를 검색하고, skillflare_options로 선택지를 확인하고, skillflare_enhance로 한 레이어를 변경하고, skillflare_preview로 미리 볼 수 있습니다. 예를 들어 `{"id":"nova","frame":10}`은 0부터 세는 11번째 프레임 PNG와 설정을 반환합니다. 전체 시트 저장은 CLI를 사용하세요. 서버 자동 등록이나 계정 연결은 수행하지 않습니다.

## English

Choose a family and pattern above the stage, then **Basic** for one layer or **Ultimate** for five. The builder supports 142 patterns, including 100 genre-specific motions. The preview dummy never appears in exports. Attach a transparent PNG for body tinting. Try **Combo demo → Path & keys → Draw path**. Drawing replaces keys for that layer. Click a frame and change scale, rotation or alpha for precise control. Use still motion to follow the path alone.

Extract the ZIP and open **index.html** locally and click **EN**. Open **3,000 presets** to filter by shape, elemental fusion and motion. The first 2,000 combine 10 shapes × 10 fusions × 20 paths. The next 1,000 combine 100 genre motions with 10 effect kits each. Hover a card to animate it. Load **example.json** for a cross cut followed by lightning. Load mythic.json for the layered demo. Select a track and choose one of six ranks. Drag clips or their edges to move or trim them. First and Last use one-based inclusive frame numbers. Stack up to eight layers, rendered from the top row down. A still PNG can sit beneath the effects in Studio. Save the recipe separately and reattach the still after reloading. Export a transparent frame or a six-column sheet. The grid is preview-only.

Open this repository as the workspace in Codex, Claude Code or Antigravity. Install CLI dependencies with Node 22+ using the commands above. Ask the agent to use SkillFlare to edit a copy of example.json and render into a fresh directory. Each CLI export includes a PNG, a recipe and a JSON atlas with top-left pixel coordinates and millisecond durations. The optional stdio server runs with node and the absolute path to mcp.mjs. It returns a single PNG preview and recipe via skillflare_preview.

The project contains frames, fps and an array named layers. All other fields below belong to individual layers. Legacy flat recipes with overlay, delay and tint are imported as layers. Time bounds use percentages of the full cycle. A clip shorter than one frame still plays for one sample.

| Field | Values |
|---|---|
| kind, phase | project normal or ultimate, optional layer stage cast / attack / echo / finish / aura / state |
| heading, reach, shots, spread, trail | −180…180°, 10…104 px, 2…16, 10…180°, 0…100 |
| keys | up to 48 points at 0…1000 of the clip, x/y offsets, scale 1…300%, turn ±1080°, alpha 0…100%, ease linear / smooth / hold |
| id | nova, slash, fire, bolt, heal, void, shield, comet, blade, star |
| color | #RRGGBB |
| start, end | 0–99%, 1–100%, end exclusive and greater than start |
| fusion, motion | see node cli.mjs list, defaults none and still |
| visible, blend | boolean, lighter / source-over / screen |
| tier, opacity | 0–5, 0–100% |
| x, y | −128 to 128 pixels on each axis |
| power, particles | glow 0–100, particles 0–120 |
| size, angle | 20–120%, −180 to 180 degrees |
| frames, fps | 8–48 frames, 6–48 frames per second |

Numeric fields except size are integers. Previews use the browser canvas, while the CLI uses a native canvas backend. Antialiasing may differ. See [engine imports](engines/README.md) for Unity, Godot and Unreal Engine. The optional CLI command `node audit.mjs` checks all 96,000 preview frames at 64 px and rejects duplicate sequences. This version creates visual assets only. Timing, damage and collision logic belong in your game.

## License

[MIT](LICENSE) · SkillFlare contributors. Imported images and third-party packages retain their respective licenses. No external art packs are bundled.
