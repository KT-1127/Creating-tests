/* 図の追加分その2（材料と加工・生物育成・情報）。すべて自作の線画。 */
(function (g) {
  'use strict';
  const { FIG, ICON, line, path, circ, rect, dot, text, arrow, wrap, SYM } = g.TM_DRAW;
  const W = 'style="fill:#fff"', G = 'style="fill:#ccc"', K = 'style="fill:#111"', D = 'stroke-dasharray="4 4"', T4 = 'style="stroke-width:4"', T1 = 'style="stroke-width:1.2"';
  const ell = (x, y, rx, ry, ex) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="#111" stroke-width="2" fill="none" ${ex || ''}/>`;
  const leaf = (x, y, s) => path(`M${x} ${y} q${8 * s} -10 ${20 * s} -6 q${-4 * s} 12 ${-20 * s} 6`, W);
  // 80×80 の中に描く
  Object.assign(ICON, {
    wood: () => path('M10 52 L44 18 L72 30 L38 66 Z M10 52 V58 L38 72 V66 M38 72 L72 36 V30') + path('M18 54 L50 21 M25 58 Q40 40 57 24 M32 62 L65 27', T1),
    log: () => ell(20, 42, 12, 24) + ell(20, 42, 7, 15, T1) + ell(20, 42, 2.5, 6, T1) + path('M20 18 H62 M20 66 H62 M62 18 A12 24 0 0 1 62 66') + path('M36 30 H60 M40 44 H68 M36 56 H58', T1),
    metal: () => path('M10 50 L44 18 L72 30 L38 64 Z') + path('M24 50 L46 30 M30 53 L52 33', T1),
    plastic: () => path('M33 8 h14 v7 h-14 z M34 15 C34 24 24 24 24 34 V70 q0 4 4 4 h24 q4 0 4 -4 V34 C56 24 46 24 46 15 M24 42 h32 M24 54 h32'),
    glass: () => path('M35 6 h10 v18 q10 6 10 16 V74 H25 V40 q0 -10 10 -16 Z M30 44 v22'),
    can: () => ell(40, 14, 18, 5) + path('M22 14 V66 M58 14 V66 M22 66 A18 5 0 0 0 58 66') + ell(40, 13, 5, 1.8, T1),
    saw: () => path('M6 22 L50 34 L46 50 L8 56 Z') + path('M50 38 L76 44 M49 45 L75 51 M76 44 v7') + path('M8 22.5 l1 -5 l4 6 l1 -5 l4 6 l1 -5 l4 6 l1 -5 l4 6 l1 -5 l4 6 M8 56 l2 4 l3 -5 l2 4 l3 -5 l2 4 l3 -5 l2 4 l3 -5 l2 4 l3 -5', T1),
    hacksaw: () => path('M10 52 V24 H56 V52 M56 40 h6 l8 12 l-6 6 l-8 -10') + line(10, 52, 56, 52, 'style="stroke-width:3" stroke-dasharray="3 1.5"'),
    plane: () => path('M6 46 H74 V62 H6 Z') + path('M30 46 L44 20 L54 24 L44 46', G) + path('M36 62 l5 -7 l3 7', T1),
    hammer: () => path('M22 14 H56 V28 H22 Z M36 28 L34 74 H44 L42 28') + path('M56 17 h4 v8 h-4 M22 17 h-4 v8 h4'),
    drill: () => path('M16 70 H64 M54 70 V10 M22 10 H62 V26 H22 Z M28 26 h12 v10 h-12 z M34 36 V52') + path('M31 40 l6 3 M31 46 l6 3', T1) + path('M18 56 H54 M22 18 L10 26'),
    file: () => path('M8 52 L52 22 L58 30 L14 60 Z M55 26 L72 14') + path('M16 50 l5 7 M24 45 l5 7 M32 39 l5 7 M40 34 l5 7', T1) + line(60, 23, 73, 14, 'style="stroke-width:7"'),
    square: () => path('M8 14 H72 V22 H16 V68 H8 Z') + path('M22 14 v4 M32 14 v4 M42 14 v4 M52 14 v4 M62 14 v4 M8 30 h4 M8 40 h4 M8 50 h4 M8 60 h4', T1),
    nail: () => path('M28 12 H52 M40 12 V60 L40 72') + path('M36 12 V58 L40 70 L44 58 V12'),
    woodscrew: () => path('M24 10 H56 L45 24 V54 L40 72 L35 54 V24 Z') + path('M35 34 l10 4 M35 42 l10 4 M35 50 l10 4 M37 58 l6 3', T1),
    brush: () => path('M34 6 H46 L48 34 H32 Z M26 34 H54 V44 H26 Z M27 44 L24 70 H56 L53 44') + path('M33 46 L31 68 M40 46 V68 M47 46 L49 68', T1),
    chair: () => path('M22 8 V72 M22 42 H58 V72 M22 12 H28 V42 M22 22 H28 M22 50 H58'),
    desk: () => path('M8 24 H72 V31 H8 Z M14 31 V72 M66 31 V72 M20 31 V44 H60 V31'),
    shelf: () => rect(16, 8, 48, 64) + path('M16 30 H64 M16 51 H64 M22 30 V14 H28 V30 M28 16 H34 V30 M42 51 V36 H49 V51'),
    vise: () => path('M14 30 H34 V52 H14 Z M44 30 H60 V52 H44 Z M34 46 H44 M22 52 V68 M10 68 H56 M60 42 H74 M74 34 V50') + rect(36, 14, 6, 30, G),
    goggles: () => rect(10, 26, 60, 26, 'rx="12"') + path('M40 48 q0 -8 0 -4 M10 34 L3 30 M70 34 L77 30 M22 34 l8 -4 M46 34 l8 -4'),
    cadpc: () => rect(8, 10, 64, 44, 'rx="3"') + path('M40 54 v10 M26 66 h28') + path('M28 28 L40 20 L52 28 V40 L40 47 L28 40 Z M28 28 L40 34 L52 28 M40 34 V47', T1),
    printer3d: () => path('M12 72 H68 V12 H12 Z M12 24 H68 M34 24 h12 v8 l-6 8 l-6 -8 z') + path('M28 72 V60 H52 V72 M30 60 V52 H50 V60', T1),
    // 生物育成
    tomato: () => path('M40 74 V8') + leaf(40, 24, 1) + leaf(40, 32, -1) + leaf(40, 46, 1) + leaf(40, 54, -1) + circ(50, 58, 5, G) + circ(30, 40, 5, G) + path('M26 74 H54'),
    pot: () => path('M18 44 H62 V52 H18 Z M22 52 L27 74 H53 L58 52 M40 44 V26') + leaf(40, 30, 1) + leaf(40, 30, -1),
    seed: () => path('M6 40 H74') + ell(40, 56, 8, 5, G) + path('M40 51 C38 44 42 38 40 26') + leaf(40, 28, 1) + leaf(40, 28, -1) + path('M40 61 q-3 6 0 13', T1),
    sun: () => circ(40, 40, 14) + path('M40 10 v10 M40 60 v10 M10 40 h10 M60 40 h10 M19 19 l7 7 M54 54 l7 7 M61 19 l-7 7 M26 54 l-7 7'),
    drop: () => path('M40 10 C52 30 60 40 60 50 A20 20 0 0 1 20 50 C20 40 28 30 40 10 Z M30 52 q2 9 10 10'),
    cow: () => path('M14 34 Q14 26 24 26 H56 Q64 26 64 36 V52 H18 Q14 46 14 34 Z M20 52 V70 M27 52 V70 M52 52 V70 M59 52 V70 M64 30 L70 20 H76 V32 L70 38 H64 M70 20 l-3 -6 M14 32 q-6 8 -3 20') + path('M26 27 q6 14 14 0 Z M46 40 q8 -4 12 4 q-6 8 -12 -4', G) + path('M38 52 q3 6 7 0'),
    pig: () => ell(38, 42, 24, 16) + path('M22 55 V68 M30 58 V68 M46 58 V68 M54 55 V68 M14 40 q-7 -3 -3 -9') + circ(62, 38, 10, W) + ell(70, 39, 4, 5) + path('M56 29 l1 -8 l6 6') + dot(62, 34, 1.6),
    hen: () => path('M12 34 Q14 56 34 58 Q54 58 56 36 L58 22 A8 8 0 0 0 44 20 Q42 34 28 36 Q18 36 12 24 Z M32 58 V70 M42 57 V70 M28 70 h8 M38 70 h8 M59 20 l8 3 l-8 3') + path('M45 15 q2 -6 5 -1 q3 -5 6 1') + dot(52, 20, 1.8),
    fish: () => path('M10 40 Q30 18 56 40 Q30 62 10 40 Z M54 40 L72 26 V54 Z') + dot(20, 37, 2) + path('M28 30 q6 10 0 20'),
    tank: () => ell(40, 26, 30, 9) + path('M10 26 V58 A30 9 0 0 0 70 58 V26') + path('M24 46 q8 -8 18 0 q-10 8 -18 0 M42 46 l7 -4 v8 z', W) + dot(29, 45, 1.4),
    house2: () => path('M8 68 V38 Q40 6 72 38 V68 Z M24 68 V25 M40 68 V22 M56 68 V25 M10 48 H70') + path('M30 68 v-8 M50 68 v-8', T1),
    tunnel: () => path('M8 60 A15 22 0 0 1 38 60 M22 38 L58 26 M38 60 L74 48 M44 58 A15 22 0 0 0 28 37 M58 53 A15 22 0 0 0 42 32 M58 26 A15 22 0 0 1 74 48') + path('M4 60 H38') + path('M23 60 v-8') + leaf(23, 54, .5) + leaf(23, 54, -.5),
    mulch: () => path('M4 62 L14 40 H66 L76 62 Z', 'style="fill:#777"') + path('M25 48 V30 M54 48 V30') + leaf(25, 34, .7) + leaf(25, 34, -.7) + leaf(54, 34, .7) + leaf(54, 34, -.7),
    bag: () => path('M18 14 H62 L58 22 L64 70 H16 L22 22 Z') + text(40, 52, '肥料', 15),
    bug: () => ell(40, 44, 12, 16, G) + circ(40, 24, 6) + path('M40 30 V60 M28 38 L16 32 M28 46 H14 M29 54 L18 62 M52 38 L64 32 M52 46 H66 M51 54 L62 62 M36 19 l-6 -8 M44 19 l6 -8'),
    spray: () => path('M26 34 H54 V70 H26 Z M34 34 V24 H46 V34 M30 24 H52 V14 H30 Z M30 18 H22 M52 22 q8 2 8 10') + path('M16 12 l-6 -3 M16 18 h-8 M16 24 l-6 3', T1),
    cabbage: () => circ(40, 42, 24) + path('M40 66 V30 M40 50 q-14 -4 -18 -16 M40 50 q14 -4 18 -16 M40 38 q-8 -4 -10 -12 M40 38 q8 -4 10 -12'),
    tree: () => path('M40 8 L58 34 H50 L64 56 H16 L30 34 H22 Z M36 56 V74 H44 V56'),
    milk: () => path('M22 26 L30 10 H50 L58 26 V74 H22 Z M22 26 H58 M30 10 V5 H50 V10') + text(40, 56, '牛乳', 14),
    egg: () => path('M40 12 C54 12 62 34 62 48 A22 22 0 0 1 18 48 C18 34 26 12 40 12 Z'),
    ledshelf: () => path('M10 8 V74 M70 8 V74 M10 14 H70 M10 40 H70 M10 70 H70') + path('M18 14 v4 h44 v-4 M18 40 v4 h44 v-4') + [22, 40, 58].map(x => leaf(x, 38, .4) + leaf(x, 38, -.4) + leaf(x, 68, .4) + leaf(x, 68, -.4)).join(''),
    // 情報
    phone: () => rect(24, 6, 32, 68, 'rx="5"') + path('M24 15 H56 M24 64 H56') + circ(40, 69, 1.8),
    server: () => rect(18, 8, 44, 64) + path('M18 29 H62 M18 50 H62') + [18, 39, 60].map(y => dot(26, y, 2) + line(36, y, 56, y)).join(''),
    router: () => rect(10, 44, 60, 20, 'rx="4"') + path('M20 44 V18 M60 44 V18') + [22, 30, 38].map(x => dot(x, 54, 2)).join('') + path('M33 34 q7 -8 14 0 M28 28 q12 -13 24 0'),
    keyboard: () => rect(4, 26, 72, 30, 'rx="3"') + path('M10 34 H70 M10 41 H70', 'stroke-dasharray="5 3" style="stroke-width:4"') + line(24, 49, 56, 49, T4),
    mouse: () => rect(26, 20, 28, 46, 'rx="14"') + path('M40 20 V40 M26 40 H54 M40 20 q0 -12 14 -12'),
    display: () => rect(8, 12, 64, 44, 'rx="3"') + path('M40 56 v10 M26 68 h28 M18 24 h30 M18 33 h42 M18 42 h22'),
    cpu: () => rect(22, 22, 36, 36) + text(40, 45, 'CPU', 13) + path('M30 22 v-10 M40 22 v-10 M50 22 v-10 M30 58 v10 M40 58 v10 M50 58 v10 M22 30 h-10 M22 40 h-10 M22 50 h-10 M58 30 h10 M58 40 h10 M58 50 h10'),
    memory: () => rect(6, 28, 68, 22) + [12, 27, 42, 57].map(x => rect(x, 32, 10, 12, G)).join('') + path('M10 50 v6 M18 50 v6 M26 50 v6 M34 50 v6 M46 50 v6 M54 50 v6 M62 50 v6 M70 50 v6'),
    disk: () => rect(16, 8, 48, 64, 'rx="4"') + circ(40, 34, 19) + circ(40, 34, 5) + path('M56 64 L44 42'),
    camera: () => rect(8, 24, 64, 42, 'rx="5"') + circ(40, 45, 14) + circ(40, 45, 7) + path('M28 24 l4 -8 h16 l4 8') + dot(63, 32, 2),
    mic: () => rect(30, 8, 20, 34, 'rx="10"') + path('M22 32 v4 a18 18 0 0 0 36 0 v-4 M40 54 V68 M28 70 h24'),
    printer: () => rect(10, 30, 60, 26, 'rx="3"') + path('M22 30 V10 H58 V30 M22 46 H58 V72 H22 Z M28 55 h24 M28 63 h18') + dot(62, 37, 2),
    speaker: () => path('M14 30 H28 L46 14 V66 L28 50 H14 Z M54 30 q7 10 0 20 M61 22 q13 18 0 36'),
    lock: () => rect(18, 36, 44, 34, 'rx="4"') + path('M27 36 V26 a13 13 0 0 1 26 0 V36 M40 50 v9') + dot(40, 49, 3.5),
    mail: () => rect(8, 18, 64, 44, 'rx="3"') + path('M8 20 L40 44 L72 20'),
    cloud: () => path('M22 58 a14 14 0 0 1 0 -28 a19 19 0 0 1 36 -2 a15 15 0 0 1 2 30 Z'),
    shield: () => path('M40 8 L66 18 V40 Q64 62 40 74 Q16 62 14 40 V18 Z M28 40 l9 10 l16 -20'),
    virus: () => circ(40, 40, 16, G) + path('M40 24 V10 M40 56 V70 M24 40 H10 M56 40 H70 M29 29 L19 19 M51 51 L61 61 M51 29 L61 19 M29 51 L19 61') + dot(35, 38, 2) + dot(45, 38, 2),
    person: () => circ(40, 24, 13) + path('M16 72 Q16 44 40 44 Q64 44 64 72 Z'),
    signal: () => rect(24, 6, 32, 60, 'rx="4"') + circ(40, 22, 10) + circ(40, 48, 10, G) + path('M40 66 v10'),
    sensor: () => rect(16, 40, 48, 20, 'rx="3"') + path('M28 40 a12 12 0 0 1 24 0 M30 60 v12 M50 60 v12 M28 20 q12 -10 24 0 M33 27 q7 -6 14 0'),
    book: () => path('M40 20 Q26 10 8 16 V64 Q26 58 40 68 Q54 58 72 64 V16 Q54 10 40 20 V68'),
    note: () => path('M28 60 V18 L60 10 V52') + ell(21, 60, 8, 6, G) + ell(53, 52, 8, 6, G),
    robo: () => circ(40, 40, 30) + circ(40, 40, 8) + path('M14 26 H66') + path('M16 60 l-6 8 M64 60 l6 8', T1),
    finger: () => path('M22 72 V34 a18 20 0 0 1 36 0 V72 M29 72 V36 a11 13 0 0 1 22 0 V72 M36 72 V38 a4 5 0 0 1 8 0 V72'),
    door: () => rect(12, 10, 56, 62) + path('M40 10 V72 M32 36 h-12 l5 -5 M20 36 l5 5 M48 36 h12 l-5 -5 M60 36 l-5 5'),
    led: () => path('M26 44 V26 a14 14 0 0 1 28 0 V44 Z M22 44 H58 V50 H22 Z M33 50 V72 M47 50 V66') + path('M12 24 h-6 M68 24 h6 M18 10 l-4 -4 M62 10 l4 -4', T1)
  });

  const frame = (x, y, k) => rect(x, y, 70, 70) + rect(x + 8, y + 8, 54, 54) + (k === 1 ? path(`M${x + 8} ${y + 18} L${x + 52} ${y + 62} M${x + 18} ${y + 8} L${x + 62} ${y + 52}`) : k === 2 ? rect(x + 8, y + 8, 54, 54, G) + [[14, 14], [56, 14], [14, 56], [56, 56]].map(a => dot(x + a[0], y + a[1], 2)).join('') : k === 3 ? [[8, 8, 1, 1], [62, 8, -1, 1], [8, 62, 1, -1], [62, 62, -1, -1]].map(a => path(`M${x + a[0]} ${y + a[1]} h${14 * a[2]} v${4 * a[3]} h${-10 * a[2]} v${10 * a[3]} h${-4 * a[2]} z`, K)).join('') : '');
  // 等角図の投影。x:右下、y:左下、z:上
  const iso = (ox, oy, s) => (x, y, z) => `${(ox + (x - y) * .866 * s).toFixed(1)} ${(oy + (x + y) * .5 * s - z * s).toFixed(1)}`;
  const poly = (P, l, ex) => path('M' + l.map(a => P(...a)).join(' L') + ' Z', ex || W);
  const step = (ox, oy, s) => { const P = iso(ox, oy, s); // 段のある立体（正面は左手前の面）
    return poly(P, [[0, 2, 0], [2, 2, 0], [2, 2, 1], [1, 2, 1], [1, 2, 2], [0, 2, 2]]) + poly(P, [[2, 2, 0], [2, 0, 0], [2, 0, 1], [2, 2, 1]]) + poly(P, [[1, 2, 1], [2, 2, 1], [2, 0, 1], [1, 0, 1]]) + poly(P, [[1, 2, 1], [1, 0, 1], [1, 0, 2], [1, 2, 2]]) + poly(P, [[0, 2, 2], [1, 2, 2], [1, 0, 2], [0, 0, 2]]); };
  const lines = (s, x, y, size, a) => String(s).split('|').map((t, i, l) => text(x, y + 4.5 + (i - (l.length - 1) / 2) * 15, t, size || 12, a)).join('');
  // 流れ図の部品
  const term = (x, y, t) => rect(x - 38, y - 12, 76, 24, 'rx="12"') + lines(t, x, y), proc = (x, y, t, w) => rect(x - (w || 110) / 2, y - 16, w || 110, 32) + lines(t, x, y, 11.5), dec = (x, y, t) => path(`M${x} ${y - 25} L${x + 78} ${y} L${x} ${y + 25} L${x - 78} ${y} Z`) + lines(t, x, y, 11.5);

  // 図の中の記号。選択肢のア〜エとまぎれないように、記号で答えない問題では A・B にする
  const mk = (p, i) => (p.L || 'アイウエ')[i];
  Object.assign(FIG, {
    table: p => { const w = p.w || p.rows[0].map(() => 100), h = 27, X = w.reduce((a, b) => a.concat(a[a.length - 1] + b), [6]), n = p.rows.length; return wrap(X[X.length - 1] + 6, n * h + 12, rect(6, 6, X[X.length - 1] - 6, h, 'style="fill:#e4e4e4"') + p.rows.map((r, i) => r.map((c, j) => rect(X[j], 6 + i * h, w[j], h, T1) + text(X[j] + w[j] / 2, 6 + i * h + 18, c, 12.5)).join('')).join('')); },
    grain: () => wrap(400, 118, [0, 200].map((x, k) => path(`M${x + 20} 62 L${x + 60} 38 H${x + 180} L${x + 140} 62 Z M${x + 20} 62 V72 H${x + 140} V62 M${x + 140} 72 L${x + 180} 48 V38`) + (k ? [0, 1, 2, 3, 4, 5].map(i => line(x + 38 + i * 19, 61, x + 76 + i * 19, 39, T1)) : [44, 50, 56].map(y => line(x + 20 + (62 - y) * 1.67 + 5, y, x + 140 + (62 - y) * 1.67 - 5, y, T1))).join('') + path(`M${x + 24} 72 l8 14 h-16 z M${x + 136} 72 l8 14 h-16 z`, G) + arrow(x + 98, 8, x + 98, 46) + text(x + 112, 20, '力', 13) + text(x + 85, 108, k ? 'B' : 'A', 14)).join('')),
    rings: p => wrap(385, 130, circ(80, 64, 54) + [44, 34, 24, 14, 5].map(r => circ(80, 64, r, T1)).join('') + rect(84, 58, 48, 11, G) + rect(56, 22, 50, 11, G) + line(132, 63, 176, 84, T1) + text(180, 90, mk(p, 0) + '（中心を通る向きに切った板）', 12, 'start') + line(106, 27, 176, 34, T1) + text(180, 38, mk(p, 1) + '（年輪に接する向きに切った板）', 12, 'start')),
    frames: p => wrap(100 * p.list.length + 10, 100, p.list.map((k, i) => frame(20 + 100 * i, 6, k) + text(55 + 100 * i, 95, 'アイウエ'[i], 14)).join('')),
    push: () => wrap(200, 104, path('M40 90 L62 16 H142 L120 90 Z') + path('M50 82 L68 24 H132 L112 82 Z') + arrow(8, 22, 54, 22) + text(26, 14, '力', 13)),
    beams: p => { const u = p.u || 11; let x = 20; return wrap(p.list.length * 120 + 20, 128, p.list.map((a, i) => { const cx = 70 + 120 * i, w = a[0] * u, h = a[1] * u; return arrow(cx, 6, cx, 92 - h) + rect(cx - w / 2, 96 - h, w, h, G) + text(cx + w / 2 + 6, 96 - h / 2 + 4, a[1], 12, 'start') + text(cx, 110, a[0], 12) + text(cx - w / 2 - 14, 92, 'ABCD'[i], 14); }).join('') + text(10, 124, '数字は辺の長さの比。上から力がはたらく。', 11, 'start')); },
    tough: () => wrap(420, 92, path('M20 16 H60 V24 H44 V56 H60 V64 H20 V56 H36 V24 H20 Z', G) + path('M120 16 H128 V56 H164 V64 H120 Z', G) + circ(230, 40, 24, G) + circ(230, 40, 17, W) + path('M284 50 q9 -26 18 0 t18 0 t18 0 t18 0 t18 0 t18 0') + text(40, 84, 'I形', 12.5) + text(142, 84, '山形', 12.5) + text(230, 84, 'パイプ', 12.5) + text(340, 84, '波形の板', 12.5)),
    nailjoint: p => wrap(250, 118, rect(20, 24, 160, 20, G) + rect(76, 44, 34, 66) + line(93, 18, 93, 44 + 50, 'style="stroke-width:3"') + line(85, 18, 101, 18, T4) + line(188, 24, 200, 24, T1) + line(188, 44, 200, 44, T1) + arrow(194, 8, 194, 24) + arrow(194, 60, 194, 44) + text(206, 39, `${p.t}mm`, 13, 'start') + text(124, 82, 'くぎ', 12, 'start') + line(94, 78, 121, 78, T1)),
    blade: () => wrap(320, 108, path('M10 86 H112 L116 90 H310') + path('M112 88 L150 14 L196 42 Z', G) + path('M112 86 Q92 74 98 54') + arrow(260, 30, 205, 30) + text(236, 22, '動く向き', 12) + text(58, 104, '材料', 12) + text(152, 48, '刃', 13) + text(82, 46, '切りくず', 12)),
    sawteeth: () => wrap(400, 96, path('M20 60 V20 H170 V60 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 l-8 14 l-8 -14 h-6') + path('M220 56 V20 H370 V56 l-24 18 l-2 -18 l-24 18 l-2 -18 l-24 18 l-2 -18 l-24 18 l-2 -18 l-24 18 l-2 -18 z') + text(95, 92, 'ア（細かい刃）', 12.5) + text(295, 92, 'イ（大きい刃）', 12.5)),
    views: () => wrap(330, 160, (() => { const P = iso(80, 68, 30); return poly(P, [[0, 2, 0], [2, 2, 0], [2, 2, 2], [0, 2, 2]]) + poly(P, [[2, 2, 0], [2, 0, 0], [2, 0, 2], [2, 2, 2]]) + poly(P, [[0, 2, 2], [2, 2, 2], [2, 0, 2], [0, 0, 2]]); })().replace(/style="fill:#fff"/g, W) + text(230, 60, '縦・横・高さの比', 12.5) + text(230, 80, '1：1：1', 15) + line(20, 128, 150, 128, T1) + text(39, 124, '30°', 11) + text(124, 124, '30°', 11)),
    cabinet: () => wrap(330, 130, rect(40, 46, 70, 70) + path('M40 46 L65 21 H135 L110 46 M135 21 V91 L110 116') + line(110, 116, 160, 116, T1) + text(137, 111, '45°', 11) + text(240, 70, '横：高さ：奥行き', 12.5) + text(240, 90, '1：1：？', 15)),
    solid: () => wrap(200, 150, step(96, 72, 34) + arrow(12, 140, 44, 122) + text(16, 116, '正面', 13)),
    proj: () => { const s = 22, O = (x, y, k) => k === 0 ? path(`M${x} ${y} h${s} v${s} h${s} v${s} h${-2 * s} z`) : k === 1 ? rect(x, y, 2 * s, 2 * s) + line(x, y + s, x + 2 * s, y + s) : k === 2 ? rect(x, y, 2 * s, 2 * s) + line(x + s, y, x + s, y + 2 * s) : path(`M${x + s} ${y} h${s} v${2 * s} h${-2 * s} v${-s} h${s} z`); return wrap(570, 150, step(80, 72, 32) + arrow(6, 134, 34, 118) + text(14, 112, '正面', 13) + [1, 0, 2, 3].map((k, i) => O(190 + 95 * i, 50, k) + text(212 + 95 * i, 118, 'アイウエ'[i], 14)).join('')); },
    thirdpos: p => wrap(270, 150, rect(40, 74, 62, 46) + text(71, 101, '正面図', 12.5) + rect(40, 14, 62, 46) + text(71, 41, mk(p, 0), 14) + rect(120, 74, 46, 46) + text(143, 101, mk(p, 1), 14) + text(100, 142, '第三角法による図の並べ方', 12)),
    linetypes: () => wrap(360, 120, line(50, 18, 330, 18, 'style="stroke-width:3.5"') + line(50, 46, 330, 46, 'style="stroke-width:1.6" stroke-dasharray="9 5"') + line(50, 74, 330, 74, 'style="stroke-width:1.4" stroke-dasharray="26 5 3 5"') + line(50, 102, 330, 102, 'style="stroke-width:1.4" stroke-dasharray="26 5 3 5 3 5"') + [22, 50, 78, 106].map((y, i) => text(24, y, 'アイウエ'[i], 14)).join('')),
    dims: p => wrap(340, 140, path('M40 26 H190 A20 20 0 0 1 210 46 V96 H40 Z', 'style="stroke-width:3"') + circ(100, 62, 14, 'style="stroke-width:3"') + line(80, 62, 120, 62, 'style="stroke-width:1" stroke-dasharray="9 3 2 3"') + line(100, 42, 100, 82, 'style="stroke-width:1" stroke-dasharray="9 3 2 3"') + line(110, 52, 140, 14, T1) + text(144, 16, p.hole || 'φ20', 14, 'start') + line(204, 32, 232, 18, T1) + text(236, 20, p.r || 'R10', 14, 'start') + text(170, 86, p.t || 't12', 14) + line(40, 100, 40, 122, T1) + line(210, 100, 210, 122, T1) + arrow(125, 116, 40, 116) + arrow(125, 116, 210, 116) + text(125, 134, p.w || '100', 13)),
    material: p => wrap(430, 100, rect(20, 24, 380, 44, 'style="stroke-width:3"') + line(20 + 380 * p.a / p.L, 24, 20 + 380 * p.a / p.L, 68) + line(24 + 380 * p.a / p.L, 24, 24 + 380 * p.a / p.L, 68) + line(24 + 380 * (p.a + p.b) / p.L, 24, 24 + 380 * (p.a + p.b) / p.L, 68) + text(20 + 190 * p.a / p.L, 51, `部品1：${p.a}`, 12.5) + text(22 + 380 * (p.a + p.b / 2) / p.L, 51, `部品2：${p.b}`, 12.5) + arrow(210, 84, 20, 84) + arrow(210, 84, 400, 84) + text(210, 80, '', 12) + text(210, 98, `板の長さ ${p.L}mm`, 12) + text(22 + 380 * p.a / p.L, 17, p.g ? `すき間 ${p.g}mm` : '', 12)),
    // 生物
    soil: p => { const c = (x, y, r) => circ(x, y, r, 'style="fill:#bbb;stroke-width:1"'); let a = '', b = ''; [[35, 30], [85, 28], [58, 66], [112, 66], [28, 92], [86, 100]].forEach(q => { for (let i = 0; i < 7; i++) a += c(+(q[0] + (i ? 11 * Math.cos(i * 1.047) : 0)).toFixed(1), +(q[1] + (i ? 11 * Math.sin(i * 1.047) : 0)).toFixed(1), 5.5); }); for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) b += c(212 + x * 12 + (y % 2) * 6, 18 + y * 11, 5.5); return wrap(360, 148, rect(10, 10, 130, 104) + a + rect(204, 10, 138, 104) + b + text(75, 138, mk(p, 0), 15) + text(273, 138, mk(p, 1), 15)); },
    npk: p => wrap(330, 170, path('M110 128 V20', 'style="stroke-width:3"') + leaf(110, 40, 1.8) + leaf(110, 56, -1.8) + leaf(110, 88, 1.8) + leaf(110, 100, -1.8) + circ(132, 66, 8, G) + circ(122, 80, 8, G) + line(40, 128, 190, 128) + path('M110 128 q-20 10 -34 34 M110 128 q-4 16 -8 36 M110 128 q10 16 14 36 M110 128 q24 8 36 30') + line(148, 36, 204, 30, T1) + text(208, 34, p.a, 12.5, 'start') + line(140, 68, 204, 74, T1) + text(208, 78, p.b, 12.5, 'start') + line(142, 150, 204, 148, T1) + text(208, 152, p.c, 12.5, 'start')),
    prune: p => wrap(330, 172, path('M110 160 V22', 'style="stroke-width:3.5"') + leaf(110, 22, .8) + leaf(110, 24, -.8) + path('M110 70 L176 44 M110 70 L44 48 M110 124 L176 98 M110 124 L44 102') + leaf(172, 46, 1) + leaf(48, 50, -1) + leaf(172, 100, 1) + leaf(48, 104, -1) + path('M110 70 L132 42') + leaf(131, 44, .6) + leaf(130, 46, -.5) + line(90, 160, 130, 160) + circ(110, 18, 15, D) + circ(132, 40, 13, D) + line(125, 14, 214, 14, T1) + text(218, 18, mk(p, 0) + '（茎の先端）', 12.5, 'start') + line(145, 38, 214, 36, T1) + text(218, 66, '（葉のつけ根の芽）', 12, 'start') + text(218, 48, mk(p, 1), 12.5, 'start')),
    fert: () => wrap(340, 160, line(40, 12, 40, 124) + arrow(40, 124, 320, 124) + text(16, 12, '収量', 12, 'start') + text(300, 142, '肥料の量', 12) + path('M40 118 C90 100 120 28 175 26 C225 26 262 60 300 92', 'style="stroke-width:3"') + line(120, 16, 120, 124, D) + line(225, 16, 225, 124, D) + text(80, 156, '不足', 12) + text(172, 156, '適量', 12) + text(262, 156, '多すぎ', 12)),
    crop: () => wrap(420, 92, [['1年目', 'トマト', 'ナス科'], ['2年目', '？', ''], ['3年目', 'トウモロコシ', 'イネ科'], ['4年目', 'ダイコン', 'アブラナ科']].map((a, i) => text(54 + 104 * i, 16, a[0], 12.5) + rect(10 + 104 * i, 24, 88, 46, 'rx="5"') + lines(a[1] + (a[2] ? '|（' + a[2] + '）' : ''), 54 + 104 * i, 47, 12) + (i < 3 ? arrow(99 + 104 * i, 47, 113 + 104 * i, 47) : '')).join('') + text(210, 88, '同じ畑で育てる作物の順番', 11.5)),
    graph: p => { const M = p.max, n = p.list.length, w = 56; return wrap(60 + w * n, 158, line(44, 12, 44, 120) + line(44, 120, 50 + w * n, 120) + [0, .5, 1].map(k => text(38, 124 - 100 * k, String(M * k), 11, 'end') + line(41, 120 - 100 * k, 44, 120 - 100 * k)).join('') + p.list.map((a, i) => rect(56 + w * i, 120 - 100 * a[1] / M, 32, 100 * a[1] / M, G) + text(72 + w * i, 114 - 100 * a[1] / M, a[1], 11.5) + text(72 + w * i, 136, a[0], 11.5)).join('') + text(46, 154, p.t || '', 11.5, 'start')); },
    // 情報
    pixels: p => { const s = 18, r = p.rows, n = r[0].length; return wrap(n * s * (p.hide ? 1 : 2) + (p.hide ? 20 : 70), r.length * s + 20, r.map((l, y) => [...l].map((c, x) => rect(10 + x * s, 10 + y * s, s, s, c === '1' ? 'style="fill:#555;stroke-width:1"' : 'style="fill:#fff;stroke-width:1"')).join('')).join('') + (p.hide ? '' : arrow(18 + n * s, 10 + r.length * s / 2, 46 + n * s, 10 + r.length * s / 2) + r.map((l, y) => text(58 + n * s, 24 + y * s, y === p.q ? '？' : [...l].join(' '), 13, 'start')).join(''))); },
    adc: () => { let a = 'M20 60', b = ''; for (let i = 1; i <= 120; i++) a += ` L${20 + i} ${(60 - 34 * Math.sin(i / 120 * 2 * Math.PI)).toFixed(1)}`; for (let i = 0; i < 10; i++) { const h = Math.round((34 * Math.sin((i + .5) / 10 * 2 * Math.PI)) / 8) * 8; b += rect(200 + i * 13, 60 - Math.max(h, 0), 13, Math.max(Math.abs(h), 1), G); } return wrap(360, 130, path(a, 'style="stroke-width:3"') + arrow(20, 60, 150, 60) + arrow(156, 40, 188, 40) + b + arrow(198, 60, 344, 60) + text(80, 122, '連続して変化する', 12.5) + text(268, 122, '区切って数値で表す', 12.5)); },
    res: () => wrap(300, 128, [[20, 8, 'A'], [170, 4, 'B']].map(a => { const s = 88 / a[1]; let o = ''; for (let y = 0; y < a[1]; y++) for (let x = 0; x < a[1]; x++) { const d = Math.hypot(x + .5 - a[1] / 2, y + .5 - a[1] / 2) / a[1]; o += rect(a[0] + x * s, 8 + y * s, s, s, `style="fill:${d < .43 ? '#777' : '#fff'};stroke-width:.8"`); } return o + text(a[0] + 44, 118, a[2], 14); }).join('')),
    net: p => wrap(460, 128, ICONg('laptop', 0, 14) + ICONg('router', 100, 14) + ICONg('cloud', 196, 10) + ICONg('server', 340, 12) + path('M74 58 H108 M172 58 H206 M268 54 H354') + text(40, 104, 'コンピュータ', 12) + text(140, 104, p.r || 'ルータ', 12) + text(238, 104, 'インターネット', 12) + text(380, 104, p.s || 'サーバ', 12)),
    url: p => { const P = [['https://', 58], ['www.example.ed.jp', 136], ['/news/index.html', 122]]; let x = 14; return wrap(344, 74, P.map((a, i) => { const s = text(x + a[1] / 2, 28, a[0], 14.5, 'middle', `textLength="${a[1] - 6}" lengthAdjust="spacingAndGlyphs"`) + line(x + 3, 38, x + a[1] - 5, 38) + text(x + a[1] / 2, 60, mk(p, i), 14); x += a[1]; return s; }).join('')); },
    packet: () => wrap(400, 104, rect(10, 34, 78, 34) + text(49, 56, 'データ', 13) + arrow(92, 51, 118, 51) + [0, 1, 2].map(i => rect(124 + i * 52, 38, 44, 26) + text(146 + i * 52, 56, `${i + 1}/3`, 12.5)).join('') + arrow(282, 51, 308, 51) + rect(312, 34, 78, 34) + text(351, 56, 'データ', 13) + text(49, 88, '送る側', 12) + text(198, 88, '小さく分けて送る', 12) + text(351, 88, '受け取る側', 12)),
    crypt: () => wrap(420, 104, ICONg('laptop', 0, 6) + arrow(74, 44, 112, 44) + rect(116, 28, 82, 34) + text(157, 50, 'こんにちは', 12.5) + arrow(200, 45, 222, 45) + rect(226, 28, 82, 34, G) + text(267, 50, 'x7#Qa9%z', 12.5) + arrow(310, 45, 342, 45) + ICONg('server', 340, 6) + text(212, 88, '読み取れない形に変えて送る', 12.5)),
    chart: p => {
      if (p.k === 'seq') { const l = p.list; return wrap(190, 60 + l.length * 48 + 36, term(95, 20, '始め') + l.map((t, i) => arrow(95, 32 + i * 48 + (i ? 2 : 0), 95, 50 + i * 48) + proc(95, 66 + i * 48, t, 150)).join('') + arrow(95, 34 + l.length * 48, 95, 52 + l.length * 48) + term(95, 64 + l.length * 48, '終わり')); }
      if (p.k === 'if') return wrap(340, 206, term(150, 18, '始め') + arrow(150, 30, 150, 46) + dec(150, 72, p.c) + path('M72 72 H62 V108') + arrow(62, 104, 62, 114) + path('M228 72 H260 V108') + arrow(260, 104, 260, 114) + text(62, 64, 'はい', 12) + text(250, 64, 'いいえ', 12) + proc(66, 130, p.a) + proc(260, 130, p.b) + path('M66 146 V164 H260 V146 M150 164 V172') + arrow(150, 164, 150, 180) + term(150, 192, '終わり'));
      return wrap(300, 212, term(120, 18, '始め') + arrow(120, 30, 120, 56) + dec(120, 82, p.c) + arrow(120, 107, 120, 128) + text(134, 122, 'はい', 12, 'start') + proc(120, 146, p.a, 130) + path('M120 162 V172 H16 V43 H112') + arrow(104, 43, 119, 43) + path('M198 82 H240 V176') + arrow(240, 170, 240, 184) + text(214, 74, 'いいえ', 12) + term(240, 196, '終わり'));
    },
    turtle: p => { const n = p.n, R = 46, a = [...Array(n)].map((_, i) => { const t = -Math.PI / 2 + Math.PI / n + i * 2 * Math.PI / n; return `${(70 + R * Math.cos(t)).toFixed(1)} ${(62 + R * Math.sin(t)).toFixed(1)}`; }); return wrap(330, 124, path('M' + a.join(' L') + ' Z', 'style="stroke-width:3"') + rect(160, 14, 158, 28, 'style="fill:#e4e4e4"') + text(239, 33, 'くり返す（？回）', 12.5) + rect(176, 42, 142, 26) + text(247, 59, `${p.d}歩 前に進む`, 12) + rect(176, 68, 142, 26) + text(247, 85, `右に ${360 / n}度 回る`, 12) + path('M160 42 V104 H318 V94')); },
    // エネルギーの製作
    solder: p => wrap(330, 96, [20, 130, 240].map((x, i) => line(x - 6, 62, x + 76, 62, T4) + rect(x + 32, 16, 6, 46, W) + (i === 0 ? path(`M${x + 10} 60 Q${x + 28} 52 ${x + 32} 32 H${x + 38} Q${x + 42} 52 ${x + 60} 60 Z`, G) : i === 1 ? circ(x + 35, 42, 17, G) : path(`M${x + 14} 60 Q${x + 18} 48 ${x + 30} 60 Z`, G)) + text(x + 35, 88, mk(p, i), 14)).join('')),
    vehicle: () => wrap(310, 128, rect(105, 22, 70, 84) + [[92, 30], [175, 30]].map(a => rect(a[0], a[1], 13, 26, G)).join('') + rect(133, 88, 14, 14, G) + rect(110, 34, 24, 18) + rect(146, 34, 24, 18) + line(98, 26, 80, 14, T1) + text(76, 17, '左のモータ', 12, 'end') + line(182, 26, 214, 14, T1) + text(217, 17, '右のモータ', 12, 'start') + arrow(140, 18, 140, 2) + text(152, 12, '前', 12) + text(140, 122, '上から見た車', 12))
  });
  function ICONg(k, x, y) { return `<g transform="translate(${x} ${y})">${ICON[k]()}</g>`; }
  g.TM_FIG_NAMES = Object.keys(FIG); g.TM_ICONS = Object.keys(ICON);

  // 問題データを書きやすくする道具（questions2.js、questions3.js で使う）
  const isI = f => Array.isArray(f) && Array.isArray(f[0]);
  const fg = f => !f ? undefined : isI(f) ? { n: 'icons', p: { list: f } } : Array.isArray(f) ? { n: f[0], p: f[1] || {} } : f;
  const ab = f => { const x = fg(f); if (x && ['rings', 'thirdpos', 'soil', 'prune', 'solder', 'url'].includes(x.n)) x.p = Object.assign({}, x.p, { L: 'ABCD' }); return x; };
  const Q = {
    U: (u, l) => l.forEach(q => { if (!q.pic) q.pic = true; g.TM_QUESTIONS.push(Object.assign({ u }, q)); }),
    C: (id, k, d, q, fig, c, ex) => Object.assign({ id, k, d, t: 'choice', q, fig: ab(fig), c }, ex),
    W: (id, k, d, q, fig, a, no, ex) => Object.assign({ id, k, d, t: 'word', q, fig: ab(fig), a, c: [a].concat(no) }, ex),
    E: (id, d, lines, q, fig, a, rub, ex) => Object.assign({ id, k: '思', d, t: 'essay', lines, q, fig: fg(fig), a: '（例）' + a, rub }, ex),
    // 数値が変わる計算問題。f(r) は { q, a(数), unit, no:[まちがいの数], fig, ex }
    N: (id, k, d, f) => ({ id, k, d, t: 'calc', g: r => { const m = f(r); return Object.assign({}, m, { fig: fg(m.fig), a: String(+(+m.a).toFixed(3)), c: r.nums(m.a, m.no, m.unit) }); } }),
    // 図の中の記号で答える
    X: (id, k, d, q, fig, n, ans, ex) => Object.assign({ id, k, d, t: 'choice', fix: true, n, ans, q, fig: fg(fig) }, ex)
  };
  g.TM_Q = Q;
})(typeof window !== 'undefined' ? window : globalThis);
