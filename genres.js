// Genre packs register before the catalog. Existing IDs are permanent.
(function (F) {
  const data = `summon|소환 RPG|Summoner RPG|b48aff
wisp|정령 소환|Wisp circle|nova
sentinel|수호 골렘|Stone sentinel|shield
flock|환영 나비떼|Phantom flock|vortex
relic|성물 강림|Sacred relic|heal
wyrm|용의 승천|Sky serpent|spiral
arena|MOBA|MOBA|50e2cb
hook|갈고리 견인|Grapple|return
lane|직선 속박|Lane snare|slow
dome|거점 장악|Capture zone|wave
switchgate|공간 교환|Position swap|cross
tether|생명 연결|Life tether|heal
martial|무협|Wuxia|ffc25e
swords|어검진|Sword array|radial
lotuspalm|연화장|Lotus palm|wave
pierce|일섬|Flash cut|dash
qi|기공탄|Chi shot|forward
seal|봉인 부적|Sealing talisman|curse
fighter|대전 격투|Fighting|ff755d
uppercut|승룡격|Rising uppercut|rise
counter|반격|Counter|shield
barrage|연속 권격|Fist barrage|salvo
heel|내려찍기|Axe kick|spikes
clash|무기 충돌|Weapon clash|cross
defense|타워 디펜스|Tower defense|ffbb53
turret|자동 포탑|Auto turret|salvo
mine|감응 지뢰|Proximity mine|wave
fence|전격 철망|Shock fence|shock
trap|톱니 덫|Jaw trap|stun
beacon|증폭 장치|Amplifier|guard
tactics|전술 전략|Tactics|6aacff
gridstrike|격자 폭격|Tile strike|meteor
rally|집결 깃발|Rally flag|powerup
bastion|방벽 전개|Barricade|shield
flank|양익 포위|Pincer|cross
supply|보급 낙하|Supply drop|heal
scifi|SF 슈터|Sci-fi shooter|52f6ff
railgun|전자기포|Railgun|beam
drone|드론 편대|Drone squadron|parallel
scan|약점 탐색|Target scanner|bolt
wormhole|웜홀 도약|Wormhole|dash
orbitallance|궤도 포격|Orbital lance|meteor
bullet|탄막 슈팅|Bullet hell|fa79f1
rosette|장미 탄막|Rose barrage|radial
lattice|격자 탄막|Lattice rain|parallel
iris|홍채 개폐|Iris gate|vortex
weave|파도 탄막|Woven bullets|helix
clock|시계추 탄막|Clock sweep|spin
rogue|로그라이크|Roguelike|b7e774
dice|운명의 주사위|Fate dice|star
satellite|위성 칼날|Saw satellites|orbit
treasure|보물 분출|Loot shower|rain
reroll|유물 재조합|Relic reroll|spin
reap|영혼 수확|Soul harvest|implosion
cards|덱빌딩|Deck builder|fbb171
drawcard|카드 뽑기|Card draw|rise
fanhand|패 펼치기|Fan hand|fan
burncard|카드 소각|Exhaust|burn
combine|카드 융합|Card merge|wave
discard|패 교체|Discard|vortex
puzzle|퍼즐|Puzzle|81dbff
match|3개 연결|Match three|star
rowclear|가로줄 제거|Row clear|beam
gravity|블록 낙하|Gravity drop|fall
swap|블록 교환|Tile swap|cross
cascade|연쇄 소거|Cascade|chain
rhythm|리듬|Rhythm|ff87c6
beat|비트 판정|Beat pulse|wave
equalizer|음량 증폭|Equalizer|spikes
chord|화음|Chord|parallel
holdnote|롱 노트|Hold note|beam
tempo|박자 가속|Tempo shift|haste
racing|레이싱|Racing|ff7352
nitro|니트로 분사|Nitro jets|dash
drift|드리프트|Drift|arc
slipstream|슬립스트림|Slipstream|forward
oil|오일 트랩|Oil slick|slow
boostpad|가속 발판|Boost pad|haste
sports|스포츠|Sports|61ffc6
curveball|감아차기|Curve shot|arc
slam|강타|Power smash|wave
saveball|슈퍼 세이브|Goal save|shield
pass|삼각 패스|Triangle pass|chain
freethrow|포물선 슛|Hoop shot|lob
platform|플랫포머|Platformer|65ccff
jump|이단 점프|Double jump|rise
wallkick|벽차기|Wall kick|bounce
zip|와이어 이동|Zipline|dash
stomp|급강하 착지|Ground pound|spikes
blink|순간 이동|Blink|star
survival|생존 · 제작|Survival crafting|eec983
camp|모닥불|Campfire|burn
harvest|자원 채집|Gather|implosion
forge|단조|Forge|wave
build|구조물 건설|Construction|guard
weather|모래 폭풍|Sandstorm|vortex
cozy|농장 · 생활|Farming sim|88e694
sprout|새싹 성장|Sprout|heal
water|물주기|Watering|rain
orchard|열매 수확|Fruit harvest|rise
fish|낚싯대 입질|Fishing bite|wave
pollinate|꽃가루 수분|Pollination|fan
horror|공포 · 잠입|Stealth horror|d492fc
vision|감시 시야|Vision cone|stun
footprint|발자국 추적|Footprints|slow
eye|심연의 눈|Watcher|curse
mist|그림자 은신|Shadow cloak|implosion
alarm|경보 발생|Alarm|shock
nature|원소 마법|Elemental magic|72ebbb
volcano|화산 폭발|Eruption|rain
tsunami|해일|Tidal wave|wave
tornado|회오리|Cyclone|vortex
glacier|빙벽|Ice wall|freeze
roots|가시 덩굴|Grasping roots|slow
raid|협동 레이드|Co-op raid|ff9178
donut|도넛 장판|Donut zone|wave
sector|부채꼴 장판|Sector zone|fan
stack|피해 분담|Stack marker|guard
spreadout|산개 유도|Spread markers|radial
safespot|안전 구역|Safe tile|shield`
    .trim()
    .split("\n")
    .map((line) => line.split("|"));
  const genres = [],
    entries = [],
    lookup = new Map();
  for (let i = 0; i < data.length; i += 6) {
    const [id, ko, en, hex] = data[i],
      rows = [];
    for (const [motion, k, e, finish] of data.slice(i + 1, i + 6)) {
      const row = [motion, k, e, "#" + hex];
      if (F.motions.some((m) => m[0] === motion))
        throw Error("Duplicate motion " + motion);
      rows.push(row);
      F.motions.push(row);
      F.extras.add(motion);
      const entry = {
        genre: id,
        ko: k,
        en: e,
        motion,
        color: row[3],
        finish,
        number: entries.length,
      };
      lookup.set(motion, entry);
      entries.push(entry);
    }
    const g = [id, ko, en, rows];
    F.groups.push(g);
    genres.push(g);
  }
  const original = F.extraFX;
  F.extraFX = (opts) => (lookup.has(opts.M) ? paint(opts) : original(opts));
  function paint({ c, p, t, M, S, R, col, orb, halo, ring, line, tau }) {
    const { sin, cos, PI, abs, sqrt, min, max, floor } = Math,
      A = t * tau,
      U = 0.5 - 0.5 * cos(A),
      W = "#f2fbff",
      B = "#65e4ff",
      G = "#ffd865",
      red = "#ff536b";
    const reps = (n, fn) => {
      for (let i = 0; i < n; i++) fn(i, (i * tau) / n);
    };
    const each = (n, fn) =>
      Array.from({ length: n }, (_, i) => fn(i, i / (n - 1)));
    const polar = (a, r, x = 0, y = 0) => [x + cos(a) * r, y + sin(a) * r];
    const ramp = (s, e) => max(0, min(1, (t - s) / (e - s)));
    const lerp = (a, b, q) => a + (b - a) * q;
    function drawAt(x, y, a, fn) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      fn();
      c.restore();
    }
    function pen(pts, w = 2, k = col, b = 1) {
      if (w >= 1.5 && b > 0.35) {
        line(pts, w + 8, k, (b * 0.055 * p.power) / 85);
        line(pts, w + 3, k, (b * 0.115 * p.power) / 85);
      }
      line(pts, w, k, b);
    }
    function fill(pts, k = col, b = 0.26) {
      line(pts, 1, k, b, true);
    }
    function shape(pts, k = col, b = 0.17, w = 2) {
      fill(pts, k, b);
      pen([...pts, pts[0]], w, k);
    }
    function box(x, y, w, h, k = col, b = 0.15) {
      shape(
        [
          [x - w / 2, y - h / 2],
          [x + w / 2, y - h / 2],
          [x + w / 2, y + h / 2],
          [x - w / 2, y + h / 2],
        ],
        k,
        b,
      );
    }
    function poly(x, y, r, n = 6, a = A, k = col, b = 0.15) {
      shape(
        each(n, (i) => polar(a + (i * tau) / n, r, x, y)),
        k,
        b,
      );
    }
    function dot(x, y, r = 6, k = col) {
      halo(x, y, r * 2.8, 0.8, k);
      fill(
        each(12, (i) => polar((tau * i) / 12, r, x, y)),
        k,
        0.98,
      );
      ring(x, y, r, 1, 1, 0.78, W);
    }
    function jewel(x, y, r = 18) {
      orb(x, y, r);
      halo(x, y, r * 0.87, 0.54);
    }
    function arc(x, y, r, a, len, w = 3, k = col) {
      pen(
        each(41, (_, q) => polar(a + q * len, r, x, y)),
        w,
        k,
      );
    }
    function arrow(x, y, a, w = 23, k = col) {
      drawAt(x, y, a, () => {
        pen(
          [
            [-w, 0],
            [0, 0],
          ],
          3,
          k,
        );
        fill(
          [
            [0, 0],
            [-10, -7],
            [-10, 7],
          ],
          k,
          1,
        );
      });
    }
    function trace(path, s = t, length = 0.32, w = 8, k = col) {
      const pts = each(22, (_, q) => path(max(0, s - q * length)));
      for (let i = 1; i < pts.length; i++)
        pen([pts[i - 1], pts[i]], w * (1 - i / 23), k, (1 - i / 23) * 0.97);
      jewel(...pts[0], 17);
    }
    function flash(x, y, q, r = 48) {
      if (q < 0 || q >= 1) return;
      halo(x, y, r, 0.95 * (1 - q));
      ring(x, y, r * sqrt(q), 1, 3, 1 - q);
      reps(12, (_, a) =>
        pen(
          [polar(a, r * q, x, y), polar(a, r * (q + 0.26), x, y)],
          2,
          W,
          1 - q,
        ),
      );
    }
    function blade(x, y, a, r = 60) {
      drawAt(x, y, a, () => {
        shape(
          [
            [-8, 0],
            [0, -6],
            [r, 0],
            [0, 6],
          ],
          col,
          0.72,
        );
        pen(
          [
            [0, 0],
            [r, 0],
          ],
          2,
          W,
        );
        pen(
          [
            [-12, 0],
            [0, 0],
          ],
          4,
          G,
        );
        pen(
          [
            [0, -11],
            [0, 11],
          ],
          3,
          G,
        );
      });
    }
    function card(x, y, a, k = col, scale = 1) {
      drawAt(x, y, a, () => {
        c.scale(scale, scale);
        box(0, 0, 56, 80, k);
        box(0, 0, 46, 70, k, 0.05);
        poly(0, 0, 16, 4, A, k);
        jewel(0, 0);
        dot(-18, -28, 3, k);
        dot(18, 28, 3, k);
      });
    }
    function tiles(fn) {
      reps(9, (i) => fn(i, ((i % 3) - 1) * 58, (floor(i / 3) - 1) * 58));
    }
    function gate(x, y, r = 44) {
      ring(x, y, r, 0.31, 3, 0.9);
      ring(x, y, r + 6, 0.32, 1, 0.8);
      reps(8, (_, a) => dot(x + r * cos(a + A), y + 0.31 * r * sin(a + A), 2));
    }
    c.save();
    const scale = (S * R) / 82;
    c.scale(scale, scale);
    c.lineCap = "round";
    c.lineJoin = "round";
    switch (M) {
      case "wisp":
        gate(0, 48);
        reps(5, (i, a) => {
          const x = 57 * cos(a + A),
            y = 17 * sin(a + A) - 40 * U;
          pen(
            [
              [0, 48],
              [x, y],
            ],
            1,
            col,
            0.55,
          );
          jewel(x, y, 21);
        });
        break;
      case "sentinel":
        gate(0, 74, 63);
        drawAt(0, 24 - 40 * U, 0, () => {
          poly(0, -36, 23, 6, 0);
          box(0, -36, 26, 5, W);
          shape([
            [-38, -9],
            [38, -9],
            [22, 44],
            [-22, 44],
          ]);
          jewel(0, 12, 23);
          for (const d of [-1, 1]) poly(d * 55, 15 * d * sin(A), 20, 5, A);
        });
        break;
      case "flock":
        reps(9, (i, a) => {
          const x = sin(a + A) * 74,
            y = cos(a * 3 + A) * 45 - 25 * U;
          drawAt(x, y, a / 4, () => {
            for (const d of [-1, 1])
              shape(
                [
                  [0, 0],
                  [d * (6 + 10 * abs(sin(A * 3 + a))), -16],
                  [14 * d, 6],
                  [0, 10],
                ],
                i % 2 ? B : col,
                0.55,
              );
            jewel(0, 0, 8);
          });
        });
        break;
      case "relic":
        gate(0, 68, 72);
        reps(7, (i) =>
          pen(
            [
              [(i - 3) * 9, -108],
              [(i - 3) * 9, 66],
            ],
            5,
            col,
            0.14,
          ),
        );
        drawAt(0, -57 + 69 * U, 0, () => {
          poly(0, 0, 43, 4, 0, G);
          poly(0, 0, 31, 4, A);
          jewel(0, 0, 34);
        });
        break;
      case "wyrm":
        gate(0, 84);
        pen(
          each(66, (_, q) => [54 * sin(9 * q + A), 82 - 160 * q]),
          6,
          col,
          0.4,
        );
        reps(25, (i) => {
          let q = i / 24,
            x = 54 * sin(9 * q + A),
            y = 82 - 160 * q;
          poly(x, y, 4 + 9 * q, 5, A + q, col, 0.24);
          if (i === 24) {
            shape(
              [
                [x - 14, y + 2],
                [x - 8, y - 14],
                [x + 8, y - 14],
                [x + 14, y + 2],
                [x, y + 11],
              ],
              G,
              0.24,
            );
            jewel(x, y, 17);
            for (const d of [-1, 1]) blade(x + 7 * d, y, -1.6 + 0.55 * d, 25);
          }
        });
        break;
      case "hook":
        {
          const x = -69 + 152 * U;
          pen(
            each(17, (i, q) => [
              -95 + (x + 95) * q,
              14 * sin(q * PI) * (1 - U),
            ]),
            3,
            col,
            0.54,
          );
          reps(17, (i) =>
            ring(
              -95 + ((x + 95) * i) / 16,
              14 * sin((i * PI) / 16) * (1 - U),
              5,
              0.63,
              1,
              0.83,
            ),
          );
          arc(x, 0, 15, -2, PI * 1.68, 5);
          arrow(x - 11, -10, -0.8, 14);
          jewel(x, 0);
        }
        break;
      case "lane":
        for (const d of [-1, 1]) {
          pen(
            [
              [-95, d * 32],
              [95, d * 32],
            ],
            2,
            col,
            0.65,
          );
          trace((q) => [-90 + 180 * q, d * 30 * cos(q * PI)], t);
          reps(5, (i) => arrow(-65 + i * 33, d * 17, 0, 13));
        }
        break;
      case "dome":
        ring(0, 0, 79, 1, 2, 0.7);
        arc(0, 0, 72, -PI / 2, A, 11);
        poly(0, 0, 42, 6, A / 6);
        jewel(0, 0, 33);
        break;
      case "switchgate":
        for (const d of [-1, 1]) {
          ring(75 * d, 0, 20, 3, 4, 0.8, d > 0 ? col : B);
          trace((q) => [75 * d * cos(PI * q), d * 40 * sin(q * PI)]);
        }
        break;
      case "tether":
        for (const d of [-1, 1]) {
          pen(each(36, (_, q) => [-78 + 156 * q, 18 * d * sin(8 * q + A)]));
          jewel(d * 78, 0, 30);
        }
        dot(156 * t - 78, 18 * sin(8 * t + A), 7, W);
        break;
      case "swords":
        reps(10, (_, a) => {
          const h = a + 0.55 * A;
          blade(...polar(h, 46 + U * 40), h + PI * 0.84, 48);
        });
        jewel(0, 0, 30);
        break;
      case "lotuspalm":
        reps(9, (_, a) =>
          drawAt(0, 0, a + A / 9, () =>
            shape(
              [
                [0, 0],
                [-19, -36],
                [0, -62 - U * 31],
                [19, -36],
              ],
              col,
              0.23,
            ),
          ),
        );
        ring(0, 0, 40, 1, 2, 0.7);
        jewel(0, 0, 34);
        break;
      case "pierce":
        trace(
          (q) => [-96 + q * 192, 45 - 90 * q],
          Math.min(1, t * 1.8),
          0.55,
          15,
        );
        reps(4, (i) =>
          pen(
            [
              [-86, 48 + i * 5],
              [92, -29 - i * 9],
            ],
            1.4,
            W,
            U,
          ),
        );
        flash(44, -22, (t - 0.45) * 1.9);
        break;
      case "qi":
        reps(5, (i, a) => {
          const x = -78 + 156 * t;
          arc(x, 0, 14 + i * 5, a + A, 1, 2);
          pen(
            [
              [x - 36, 0],
              [x, 0],
            ],
            3,
            col,
            0.38,
          );
        });
        jewel(-78 + 156 * t, 0, 39);
        break;
      case "seal":
        reps(5, (i, a) =>
          drawAt(...polar(a + A * 0.2, 61), a + A * 0.2 + PI / 2, () => {
            box(0, 0, 24, 55, G, 0.4);
            pen(
              [
                [0, -19],
                [5, -9],
                [-7, 0],
                [6, 9],
                [0, 20],
              ],
              3,
              red,
            );
          }),
        );
        jewel(0, 0, 21 + 13 * U);
        break;
      case "uppercut":
        trace((q) => [-44 + 92 * q, 71 - 159 * q * q], t, 0.4, 16);
        arc(-74, -39, 98, -0.27, 1.49, 3);
        break;
      case "counter":
        arc(-19, 0, 64, -1.35, 2.7, 7);
        trace((q) => [95 - 54 * (1 - abs(2 * q - 1)), -60 * max(0, 2 * q - 1)]);
        flash(43, 0, (t - 0.46) * 2.2);
        break;
      case "barrage":
        reps(7, (i, a) => {
          const q = (t * 2 + i / 7) % 1;
          trace(
            (z) => [-77 + 144 * z, 48 * cos(a) * (1 - z * 0.52)],
            q,
            0.45,
            7,
            i % 2 ? G : col,
          );
        });
        break;
      case "heel":
        trace(
          (q) => [68 * cos(q * PI), -77 + 135 * q * q],
          min(t * 1.35, 1),
          0.26,
          16,
        );
        pen([
          [-95, 62],
          [70, 62],
        ]);
        flash(-65, 57, (t - 0.7) * 3, 44);
        break;
      case "clash":
        for (const d of [-1, 1])
          blade(d * (78 - 29 * U), 44, d > 0 ? -2.35 : -0.79, 79);
        jewel(0, 0, 13 + 22 * U);
        flash(0, -4, (t - 0.34) * 2, 69);
        break;
      case "turret":
        poly(-65, 43, 28, 6, 0);
        drawAt(-65, 43, -0.53 + 0.33 * sin(A), () => {
          box(24, 0, 49, 16);
          jewel(0, 0);
          reps(3, (i) => dot(52 + 96 * ((t * 2 + i / 3) % 1), 0, 6));
        });
        break;
      case "mine":
        gate(0, 31, 53);
        poly(0, 7, 28, 8, 0.3);
        dot(0, 7, 6 + 4 * cos(A * 4), red);
        flash(0, 6, (t - 0.59) * 2.5, 86);
        jewel(0, 7, 15);
        break;
      case "fence":
        for (const d of [-1, 1]) {
          box(80 * d, 0, 13, 111);
          jewel(80 * d, -60);
        }
        reps(4, (j) =>
          pen(
            each(22, (i, q) => [
              -77 + 154 * q,
              (j - 1.5) * 26 + 9 * sin(i * 91 + A * 5 + j),
            ]),
            2,
            j % 2 ? W : col,
          ),
        );
        break;
      case "trap":
        for (const d of [-1, 1]) {
          const y = d * (60 - 46 * U);
          box(0, y, 141, 9);
          reps(7, (i) =>
            shape(
              [
                [-70 + i * 20, y],
                [-60 + i * 20, y - d * 24],
                [-50 + i * 20, y],
              ],
              col,
              0.4,
            ),
          );
        }
        jewel(0, 0, 17);
        break;
      case "beacon":
        gate(0, 57);
        poly(0, 0, 26, 4, 0);
        reps(3, (i) => ring(0, 0, 31 + 59 * ((t + i / 3) % 1), 0.48, 2, 0.73));
        jewel(0, 0);
        break;
      case "gridstrike":
        tiles((i, x, y) => {
          const hit = floor(t * 8) % 9 === i;
          box(x, y, 52, 52, hit ? red : col, hit ? 0.7 : 0.08);
          if (hit) {
            jewel(x, y, 31);
            pen(
              [
                [x, -102],
                [x, y],
              ],
              6,
              red,
            );
          }
        });
        break;
      case "rally":
        pen(
          [
            [-32, 74],
            [-32, -88],
          ],
          4,
          W,
        );
        shape([
          ...each(17, (_, q) => [-32 + 98 * q, -81 + 9 * sin(q * 6 + A)]),
          ...each(17, (_, q) => [66 - 98 * q, -29 + 9 * sin((1 - q) * 6 + A)]),
        ]);
        gate(-32, 74);
        jewel(11, -57, 21);
        break;
      case "bastion":
        reps(5, (i) => {
          const h = 21 + 84 * ramp(i * 0.11, 0.55 + i * 0.11),
            x = (i - 2) * 35;
          box(x, 54 - h / 2, 31, h);
          jewel(x, 54 - h, 13);
        });
        break;
      case "flank":
        for (const d of [-1, 1]) {
          trace((q) => [d * 75 * cos(q * 1.28), 66 - 112 * q]);
          arrow(d * 39, -59, d < 0 ? 0 : PI);
        }
        poly(0, -40, 18, 4, A, red);
        break;
      case "supply":
        drawAt(0, -41 + 95 * t, 0, () => {
          arc(0, -19, 52, PI, PI, 4);
          for (const d of [-1, 1])
            pen([
              [d * 52, -19],
              [d * 13, 14],
            ]);
          box(0, 32, 48, 36);
          jewel(0, 32, 16);
        });
        break;
      case "railgun":
        reps(6, (i) => ring(-78 + i * 29, 0, 7 + 9 * U, 2.8, 2, 0.82));
        trace((q) => [-95 + 190 * q, 0], t, 0.72, 12);
        pen(
          [
            [-105, 0],
            [103, 0],
          ],
          1,
          W,
        );
        break;
      case "drone":
        reps(3, (i, a) =>
          drawAt(
            -35 + 18 * sin(A + a),
            56 * (i - 1) + 10 * cos(A + a),
            0,
            () => {
              poly(0, 0, 17, 6, 0);
              for (const d of [-1, 1]) ring(d * 21, -10, 14, 0.27, 2, 0.85);
              jewel(0, 0, 14);
              arrow(38 + 56 * ((t * 2 + i / 3) % 1), 0, 0, 23);
            },
          ),
        );
        break;
      case "scan":
        reps(4, (_, a) => {
          arc(0, 0, 63 - 25 * U, a + 0.2, 1.14);
          pen([polar(a, 45), polar(a, 82)]);
        });
        pen(
          [
            [-76, 82 - 164 * t],
            [76, 82 - 164 * t],
          ],
          4,
          W,
        );
        jewel(0, 0, 24);
        break;
      case "wormhole":
        reps(13, (i, q) => {
          const z = (t + i / 13) % 1;
          ring(0, 0, 9 + 82 * z * z, 0.68, 1 + 3 * z, 1 - z * 0.7);
          dot(...polar(q + A, 9 + 82 * z * z), 3);
        });
        jewel(0, 0, 27);
        break;
      case "orbitallance":
        gate(0, 54, 67);
        reps(7, (i) =>
          pen(
            [
              [(i - 3) * (13 - 10 * U), -104],
              [(i - 3) * 4, 54],
            ],
            1 + 6 * U,
            i === 3 ? W : col,
            0.7,
          ),
        );
        jewel(0, 54, 30 + U * 17);
        break;
      case "rosette":
        reps(64, (i, a) =>
          dot(
            ...polar(a + A * 0.18, 25 + 67 * abs(sin(3 * a + A))),
            3,
            i % 2 ? col : W,
          ),
        );
        jewel(0, 0);
        break;
      case "lattice":
        reps(7, (i) =>
          reps(6, (j) =>
            dot(
              (i - 3) * 28 + 9 * sin(A + j),
              -92 + 184 * ((t + j / 6 + i * 0.06) % 1),
              4,
              i === 3 ? B : col,
            ),
          ),
        );
        jewel(0, -90, 17);
        break;
      case "iris":
        reps(12, (_, a) => {
          const h = a + A / 3;
          pen([polar(h, 95), polar(h + 1.12, 18 + 46 * U)], 4);
          dot(...polar(h + 1.12, 18 + 46 * U), 5);
        });
        jewel(0, 0, 16);
        break;
      case "weave":
        for (const d of [-1, 1])
          reps(24, (i) =>
            dot(-92 + 8 * i, d * 58 * sin(i * 0.33 + A), 4, d > 0 ? col : B),
          );
        jewel(0, 0);
        break;
      case "clock":
        ring(0, 0, 88, 1, 1, 0.6);
        reps(12, (_, a) => dot(...polar(a, 88), 5));
        for (const k of [1, 3]) arrow(...polar(A * k, 83 / k), A * k, 83 / k);
        jewel(0, 0, 20);
        break;
      case "dice":
        drawAt(0, -33 * U, A, () => {
          box(0, 0, 91, 91);
          const n = 1 + floor(5.99 * t);
          reps(n, (i, a) => dot(...polar(a, n === 1 ? 0 : 28), 7, W));
        });
        gate(0, 63, 56);
        jewel(0, 63);
        break;
      case "satellite":
        reps(3, (_, a) =>
          drawAt(...polar(a + A, 63), A * 3, () => {
            shape(each(24, (i) => polar((i * PI) / 12, i % 2 ? 29 : 20)));
            jewel(0, 0, 16);
          }),
        );
        break;
      case "treasure":
        box(0, 54, 74, 38);
        drawAt(-37, 35, -U * 1.2, () => box(37, 0, 74, 18));
        reps(14, (i, a) => {
          const q = (i / 14 + t) % 1;
          dot(105 * q * cos(a), 31 - 92 * 4 * q * (1 - q), 5, G);
        });
        jewel(0, 54, 18);
        break;
      case "reroll":
        reps(3, (i) => {
          box((i - 1) * 60, 0, 55, 85);
          poly((i - 1) * 60, 35 * sin(3 * A + i), 16, 3 + i, A);
          jewel((i - 1) * 60, 0, 14);
        });
        break;
      case "reap":
        reps(8, (i, a) =>
          trace((q) => polar(a + q * 2, 94 - 84 * q), (t + i / 8) % 1, 0.42, 5),
        );
        arc(0, 0, 45, A, 3.4, 5, W);
        break;
      case "drawcard":
        reps(3, (i) => card(-56 + i * 4, 36 - i * 6, 0, col, 0.8));
        card(-46 + 113 * U, 20 - 69 * U, 0.48 * U, G);
        break;
      case "fanhand":
        reps(5, (i) =>
          drawAt(0, 68, (i - 2) * (0.1 + 0.32 * U), () =>
            card(0, -82, 0, i === 2 ? G : col, 0.77),
          ),
        );
        break;
      case "burncard":
        card(0, 0, A * 0.08);
        reps(23, (i, a) => {
          const q = (t * 2 + i / 23) % 1,
            x = 31 * cos(a);
          pen(
            [
              [x, 46 - 90 * t],
              [x + 12 * sin(i + A), 44 - 90 * t - q * 43],
            ],
            3,
            i % 2 ? red : G,
            1 - q,
          );
        });
        break;
      case "combine":
        for (const d of [-1, 1])
          card(d * 60 * (1 - t), 0, d * (1 - t) * 0.28, d > 0 ? B : col);
        flash(0, 0, (t - 0.5) * 1.8, 90);
        break;
      case "discard":
        reps(5, (i) => {
          const q = (t + i / 5) % 1;
          card(-85 + 170 * q, 52 - 97 * sin(q * PI), q * 3, col, 0.53);
        });
        break;
      case "match":
        reps(3, (i) => {
          poly(58 * (i - 1), i === 1 ? -61 * (1 - U) : 0, 24, 4, A);
          jewel(58 * (i - 1), i === 1 ? -61 * (1 - U) : 0, 17);
        });
        flash(0, 0, (t - 0.48) * 2);
        break;
      case "rowclear":
        tiles((i, x, y) => {
          if (y !== 0 || x > -90 + 180 * t) box(x, y, 47, 47);
        });
        trace((q) => [180 * q - 90, 0], t, 0.68, 21);
        break;
      case "gravity":
        tiles((i, x, y) => {
          const h = y - ((i % 3) + 1) * 16 * (1 - t * t);
          box(x, h, 48, 48);
          if (i === 4) jewel(x, h, 26);
        });
        break;
      case "swap":
        for (const d of [-1, 1]) {
          const x = 56 * d * cos(t * PI),
            y = 42 * d * sin(t * PI);
          box(x, y, 57, 57, d > 0 ? col : B);
          jewel(x, y, 24);
        }
        break;
      case "cascade":
        tiles((i, x, y) => {
          const q = (t + 1 - i / 10) % 1;
          poly(x, y, 6 + 18 * q, 6, q * PI);
          jewel(x, y, 24 * (1 - q) + 6);
        });
        break;
      case "beat":
        reps(3, (i) => ring(0, 0, 90 - 64 * ((t * 2 + i / 3) % 1), 1, 3, 0.84));
        jewel(0, 0, 29 + 10 * cos(4 * A));
        break;
      case "equalizer":
        reps(17, (i) =>
          box(
            (i - 8) * 11,
            0,
            7,
            12 + 115 * abs(sin(A + i * 0.29) * cos(A * 2 + i)),
            i % 2 ? col : B,
            0.54,
          ),
        );
        jewel(0, 0);
        break;
      case "chord":
        reps(5, (i) =>
          pen(
            [
              [-95, i * 16 - 32],
              [95, i * 16 - 32],
            ],
            1,
            col,
            0.7,
          ),
        );
        reps(4, (i) => {
          const x = 160 * ((t + i / 4) % 1) - 80,
            y = 32 - i * 16;
          dot(x, y, 9);
          pen(
            [
              [x + 8, y],
              [x + 8, y - 43],
            ],
            3,
            W,
          );
        });
        jewel(-74, 0);
        break;
      case "holdnote":
        box(0, 0, 44, 168);
        box(0, -71 + 73 * t, 24, 146 * t + 2, B, 0.56);
        jewel(0, -71 + 146 * t, 26);
        pen(
          [
            [-72, 60],
            [72, 60],
          ],
          4,
        );
        break;
      case "tempo":
        reps(4, (i) =>
          arrow(-57 + i * 42, 0, 0, 25, i === floor(t * 4) ? W : col),
        );
        trace((q) => [80 * sin((q - 0.5) * PI), 68 - 95 * cos((q - 0.5) * PI)]);
        break;
      case "nitro":
        for (const d of [-1, 1]) {
          drawAt(38, 24 * d, 0, () => {
            shape(
              [
                [0, -12],
                [-103 - 25 * sin(A * 3 + d), 0],
                [0, 12],
              ],
              B,
              0.56,
            );
            jewel(0, 0, 19);
            box(17, 0, 28, 26);
          });
        }
        break;
      case "drift":
        for (const d of [-1, 1]) arc(0, 0, 67 + d * 10, 0, PI * (t + 1), 4);
        trace((q) => polar(PI * (q + 1), 67), t, 0.24, 10);
        break;
      case "slipstream":
        reps(7, (i) =>
          pen(
            each(32, (_, q) => [
              -95 + 190 * q,
              (i - 3) * (5 + 19 * (1 - q) ** 2) + 6 * sin(A + 6 * q),
            ]),
            2,
            col,
            0.88,
          ),
        );
        jewel(60, 5 * sin(A + 5), 27);
        break;
      case "oil":
        reps(12, (i, a) =>
          ring(32 * cos(a) * U, 16 * sin(a), 28 + 8 * sin(a + A), 0.5, 2, 0.75),
        );
        jewel(0, 0, 29);
        break;
      case "boostpad":
        reps(5, (i) => {
          const y = 66 - i * 31;
          pen(
            [
              [-43, y],
              [0, y - 19],
              [43, y],
            ],
            7,
            i === floor(t * 5) ? W : col,
          );
        });
        jewel(0, 62 - 130 * t);
        break;
      case "curveball":
        trace((q) => [-90 + 180 * q, 57 * cos(q * PI) - 43 * sin(PI * q)]);
        reps(4, (i) =>
          arc(
            90 * (2 * t - 1),
            57 * cos(t * PI) - 43 * sin(t * PI),
            20 + i * 3,
            A + i,
            0.88,
          ),
        );
        break;
      case "slam":
        trace((q) => [-68 + 135 * q, -83 + 146 * q * q], min(1, t * 1.45));
        flash(65, 63, (t - 0.67) * 3);
        pen([
          [-89, 65],
          [93, 65],
        ]);
        break;
      case "saveball":
        box(69, 0, 48, 162);
        reps(5, (i) =>
          pen(
            [
              [45, i * 29 - 58],
              [92, i * 29 - 58],
            ],
            1,
          ),
        );
        trace((q) => [
          -88 + 124 * (1 - abs(q * 2 - 1)),
          -130 * max(0, q - 0.5),
        ]);
        arc(86, 0, 52, PI * 0.65, PI * 0.7, 5, W);
        break;
      case "pass":
        {
          const pts = each(3, (i) => polar((i * tau) / 3 - PI / 2, 81));
          shape(pts, col, 0.07);
          pts.forEach(([x, y]) => dot(x, y, 11));
          trace((q) => {
            const i = floor(q * 3) % 3;
            return pts[i].map((v, j) =>
              lerp(v, pts[(i + 1) % 3][j], (q * 3) % 1),
            );
          });
        }
        break;
      case "freethrow":
        ring(56, 12, 31, 0.2, 4, 1);
        pen(
          [
            [87, -40],
            [87, 88],
          ],
          4,
        );
        trace((q) => [-86 + 160 * q, 57 - 120 * sin(PI * q)]);
        break;
      case "jump":
        trace((q) => [
          q * 146 - 73,
          73 - 84 * sin((q * PI * 2) % PI) - 64 * min(1, q * 2),
        ]);
        gate(-72, 77, 29);
        if (t > 0.48) gate(0, 14, 34);
        break;
      case "wallkick":
        for (const d of [-1, 1]) box(d * 87, 0, 12, 188);
        trace((q) => [75 * sin(2 * PI * q), 83 - 166 * q]);
        flash(-75, -42, (t - 0.75) * 4);
        break;
      case "zip":
        pen(
          [
            [-89, 71],
            [72, -75],
          ],
          2,
          W,
        );
        poly(72, -75, 14, 5, A);
        trace((q) => [-89 + 161 * q * q, 71 - 146 * q * q]);
        break;
      case "stomp":
        trace((q) => [0, -94 + 151 * q * q], min(1, t * 1.5), 0.4, 22);
        gate(0, 62, 28 + 57 * ramp(0.6, 1));
        flash(0, 55, (t - 0.64) * 2.8);
        break;
      case "blink":
        for (const d of [-1, 1]) {
          const q = d === 1 ? t : 1 - t;
          ring(69 * d, 0, 3 + q * 19, 2.7, 3, 0.9);
          jewel(69 * d, 0, 6 + 28 * q);
        }
        reps(10, (i) =>
          dot(-65 + 130 * ((t + i * 0.1) % 1), 13 * sin(i + A), 2),
        );
        break;
      case "camp":
        for (const d of [-1, 1])
          drawAt(0, 55, 0.31 * d, () => box(0, 0, 107, 14));
        reps(10, (i, a) => {
          const x = 36 * sin(a);
          shape(
            [
              [x - 12, 45],
              [x * 0.42, -25 - 39 * sin(A * 3 + a)],
              [x + 15, 45],
            ],
            i % 2 ? red : G,
            0.28,
          );
        });
        jewel(0, 29, 37);
        break;
      case "harvest":
        reps(8, (i, a) => {
          const q = (i / 8 + t) % 1;
          poly(...polar(a, 91 * (1 - q)), 8, 4, A);
        });
        box(0, 0, 42, 38);
        jewel(0, 0, 23);
        break;
      case "forge":
        box(0, 48, 126, 25);
        box(0, 73, 47, 23);
        drawAt(51, -24, -0.13 - U * 0.54, () => {
          pen(
            [
              [0, 0],
              [-72, 0],
            ],
            7,
          );
          box(-73, 0, 31, 53, W);
        });
        jewel(-7, 28, 25);
        flash(-7, 25, (t - 0.35) * 2);
        break;
      case "build":
        reps(15, (i) => {
          const x = ((i % 5) - 2) * 31,
            y = 69 - floor(i / 5) * 32;
          box(x, y, 29, 30, col, t >= i / 16 ? 0.42 : 0.03);
        });
        const j = floor(t * 14);
        jewel(((j % 5) - 2) * 31, 69 - floor(j / 5) * 32);
        break;
      case "weather":
        reps(18, (i, a) => {
          const y = i * 9 - 78,
            x = 94 * (((t * 2 + i * 0.35) % 2) - 1);
          pen(
            [
              [x - 21, y],
              [x + 18, y + 11 * sin(a + A)],
            ],
            2,
            G,
          );
        });
        jewel(61 * sin(A), 32 * cos(A), 32);
        break;
      case "sprout":
        gate(0, 73, 44);
        pen(
          [
            [0, 74],
            [0, 47 - 99 * t],
          ],
          5,
        );
        for (const d of [-1, 1])
          shape(
            [
              [0, 46],
              [53 * d * t, 7 - 36 * t],
              [43 * d * t, 49],
              [0, 52],
            ],
            col,
            0.6,
          );
        jewel(0, 47 - 99 * t, 21);
        break;
      case "water":
        arc(-48, -27, 33, PI, PI, 5);
        box(-48, -15, 65, 42);
        pen(
          [
            [-17, -9],
            [13, -34],
          ],
          11,
        );
        reps(10, (i) => {
          const q = (t + i / 10) % 1;
          dot(14 + 59 * q, -34 - 24 * q + 125 * q * q, 3, B);
        });
        gate(66, 69, 30);
        jewel(-47, -15);
        break;
      case "orchard":
        box(0, 24, 17, 102);
        reps(7, (i, a) => {
          ring(37 * cos(a), 26 * sin(a) - 37, 27, 1, 2, 0.86);
          dot(46 * cos(a), -33 + 111 * ((i / 7 + t) % 1) ** 2, 7, G);
        });
        jewel(0, -45, 22);
        break;
      case "fish":
        reps(4, (i) => ring(0, 33, 8 + 75 * ((t + i / 4) % 1), 0.29, 2, 0.82));
        pen(
          [
            [-66, -92],
            [0, 14 + 32 * U],
          ],
          2,
          W,
        );
        jewel(0, 14 + 32 * U);
        break;
      case "pollinate":
        for (const d of [-1, 1])
          reps(6, (_, a) => poly(...polar(a, 18, 63 * d, 36), 11, 6, A));
        trace((q) => [-64 * cos(q * tau), 23 - 72 * abs(sin(q * tau))]);
        break;
      case "vision":
        drawAt(-53, 50, -0.84 + sin(A) * 0.7, () => {
          shape([[0, 0], ...each(25, (_, q) => polar(q * 0.84 - 0.42, 126))]);
          jewel(0, 0, 23);
        });
        break;
      case "footprint":
        reps(7, (i) =>
          drawAt(
            (i % 2 ? 1 : -1) * 18,
            78 - i * 25,
            0.21 * (i % 2 ? 1 : -1),
            () => {
              ring(0, 0, 9, 1.6, 2, 0.36 + 0.55 * cos(i - A));
              dot(0, 17, 4);
              if (floor(t * 6) === i) jewel(0, 0);
            },
          ),
        );
        break;
      case "eye":
        for (const d of [-1, 1])
          pen(
            each(40, (_, q) => [
              -86 + 172 * q,
              d * (19 + 40 * U) * sin(PI * q),
            ]),
            4,
          );
        ring(34 * sin(A), 0, 21, 0.86, 3, 0.8);
        jewel(34 * sin(A), 0, 18);
        break;
      case "mist":
        reps(19, (i, a) => {
          const q = (t + i * 0.73) % 1;
          halo(53 * cos(a + A * 0.4), 77 - 136 * q, 32, 0.44 * sin(PI * q));
        });
        arc(0, 0, 44, A, PI * 1.42, 2);
        jewel(0, 0);
        break;
      case "alarm":
        shape(
          [
            [0, -85],
            [86, 68],
            [-86, 68],
          ],
          red,
          0.12 + U * 0.22,
          5,
        );
        pen(
          [
            [0, -42],
            [0, 12],
          ],
          10,
          W,
        );
        jewel(0, 39, 19);
        break;
      case "volcano":
        shape(
          [
            [-88, 72],
            [-18, -14],
            [18, -14],
            [88, 72],
          ],
          red,
        );
        reps(12, (i, a) => {
          const q = (t + i / 12) % 1;
          dot(q * 89 * cos(a), -14 - 237 * q * (1 - q) + 44 * q * q, 4, G);
        });
        jewel(0, -14, 32);
        break;
      case "tsunami":
        reps(6, (i) =>
          pen(
            each(45, (_, q) => [
              -90 + 180 * q,
              10 + i * 8 - 76 * Math.exp(-((q - t) ** 2) * 14),
            ]),
            4,
            i === 0 ? W : B,
          ),
        );
        jewel(-90 + 180 * t, -58, 25);
        break;
      case "tornado":
        reps(16, (i) =>
          ring(15 * sin(i * 0.21 + A), 78 - i * 10, i * 4 + 5, 0.28, 1.9, 0.78),
        );
        trace((q) => [(q * 66 + 8) * sin(q * tau * 3), 77 - 151 * q]);
        break;
      case "glacier":
        reps(7, (i) => {
          const x = (i - 3) * 26,
            h = (98 + 46 * sin(i * 32)) * ramp(i * 0.064, 0.55 + i * 0.064);
          shape(
            [
              [x - 15, 70],
              [x - 12, 84 - h],
              [x, 61 - h],
              [x + 15, 84 - h],
              [x + 16, 70],
            ],
            B,
            0.38,
          );
          pen(
            [
              [x, 70],
              [x, 65 - h],
            ],
            1,
            W,
          );
        });
        jewel(0, 46);
        break;
      case "roots":
        for (const d of [-1, 1]) {
          const pos = (q) => [
            d * (64 - 48 * q + 18 * sin(q * 10)),
            74 - 153 * q,
          ];
          pen(
            each(24, (_, q) => pos(q * t)),
            6,
          );
          reps(6, (i) => {
            const [x, y] = pos((i * t) / 6);
            shape([
              [x, y],
              [x + 16 * d, y - 17],
              [x, y - 9],
            ]);
          });
          jewel(...pos(t));
        }
        break;
      case "donut":
        reps(9, (i) => ring(0, 0, 47 + i * 5, 1, 5, 0.18 + U * 0.24, red));
        arc(0, 0, 92, -PI / 2, A, 4, W);
        jewel(0, 0, 18);
        break;
      case "sector":
        shape(
          [[0, 66], ...each(40, (_, q) => polar(-2.35 + q * 1.55, 147, 0, 66))],
          red,
          0.16 + U * 0.4,
        );
        arc(0, 66, t * 142, -2.35, 1.55, 4, G);
        jewel(0, 66, 21);
        break;
      case "stack":
        ring(0, 0, 47, 1, 3, 0.92, G);
        reps(4, (_, a) => arrow(...polar(a, 34 + 32 * (1 - U)), a + PI, 32, G));
        jewel(0, 0, 29);
        break;
      case "spreadout":
        reps(4, (_, a) => {
          const h = a + PI / 4,
            r = 19 + 65 * t;
          ring(...polar(h, r), 29, 1, 2, 0.8, red);
          jewel(...polar(h, r), 17);
          arrow(...polar(h, r + 29), h, 12);
        });
        break;
      case "safespot":
        tiles((i, x, y) => {
          const safe = i === 5;
          box(x, y, 54, 54, safe ? B : red, safe ? 0.07 : 0.15 + 0.38 * U);
          if (safe) jewel(x, y, 24);
          else
            pen(
              [
                [x - 14, y - 14],
                [x + 14, y + 14],
              ],
              2,
              red,
            );
        });
        break;
      default:
        throw Error("Unknown genre motion " + M);
    }
    c.restore();
  }

  // Each demonstration uses an anticipation cue, the principal action and a timed response.
  function example(motion, id, variant = 0) {
    const item = lookup.get(motion);
    if (!item) throw Error("Unknown example " + motion);
    const { number, color, finish } = item;
    const kit = F.all[variant];
    const core = id ?? kit[0];
    const pair = F.fusions[(number + variant) % 10];
    const cue = ["nova", "shield", "star", "void", "heal"][number % 5];
    const start = [12, 18, 9, 15, 6][number % 5];
    const late = ["raid", "defense", "tactics"].includes(item.genre);
    const end = late ? 78 : [68, 73, 65, 71, 60][number % 5];
    const move = F.motions.some((m) => m[0] === finish) ? finish : "still";
    const target = F.all.some((a) => a[0] === finish) ? finish : core;
    const spot = {
      hook: [-64, 0],
      clash: [0, -10],
      supply: [0, 76],
      railgun: [76, 0],
      orbitallance: [0, 54],
      uppercut: [40, -68],
      slam: [64, 52],
      freethrow: [60, 15],
      zip: [71, -72],
      stomp: [0, 63],
      water: [64, 60],
      sprout: [0, -48],
      safespot: [57, 0],
      sector: [0, 58],
      relic: [0, -26],
    }[motion] || [0, 0];
    return F.recipe({
      frames: 32,
      fps: [22, 24, 26, 20, 25][number % 5],
      layers: [
        {
          id: cue,
          color,
          phase: "cast",
          size: 44,
          end: start + 21,
          opacity: 68,
          keys: [
            { at: 0, scale: 42 },
            { at: 500, turn: 30 },
            { at: 1000, scale: 122, alpha: 0, turn: 80 },
          ],
        },
        {
          id: core,
          motion,
          phase: "attack",
          color,
          fusion: pair[0],
          size: 89,
          reach: 82,
          start,
          particles: 34,
        },
        {
          id: target,
          motion: move,
          phase: "finish",
          color: kit[3],
          x: spot[0],
          y: spot[1],
          reach: 38,
          shots: 5,
          particles: 18,
          size: 40,
          start: end,
          opacity: late ? 75 : 55,
          keys: [
            { at: 0, scale: 40 },
            { at: 550, scale: 95 },
            { at: 1000, scale: 118, alpha: 9 },
          ],
        },
      ],
    });
  }
  Object.assign(F, { genres, entries, example, genreInfo: lookup });
})(globalThis.Flare);
