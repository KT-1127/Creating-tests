/* 図の追加分。身の回りのものの絵（ICON）と、場面の図。すべて自作の線画。 */
(function (g) {
  'use strict';
  const { FIG, line, path, circ, rect, dot, text, arrow, wrap, SYM } = g.TM_DRAW;
  const W = 'style="fill:#fff"', G = 'style="fill:#ccc"', D = 'stroke-dasharray="4 4"';
  const spark = (x, y) => path(`M${x - 12} ${y} l7 -3 l-3 -8 l8 5 l4 -8 l2 9 l9 0 l-7 6 l5 8 l-9 -3 l-4 8 l-3 -8 l-9 2 z`, W);
  // 80×80 の中に描く
  const ICON = {
    heater: () => rect(14, 10, 52, 54, 'rx="4"') + [22, 34, 46].map(y => path(`M22 ${y} h36`, 'style="stroke-width:4"')).join('') + path('M20 64 v8 M60 64 v8') + circ(40, 57, 2.5),
    bulb: () => circ(40, 30, 19) + path('M33 48 v12 h14 v-12 M33 54 h14 M36 60 v5 h8 v-5') + path('M40 3 v-1 M12 30 h-6 M74 30 h-6 M20 10 l-4 -4 M60 10 l4 -4'),
    fan: () => circ(40, 28, 23) + circ(40, 28, 4) + path('M40 24 C32 8 48 8 40 24 M43 30 C62 28 56 44 43 30 M37 30 C18 28 24 44 37 30') + path('M40 51 v20 M24 72 h32'),
    solar: () => path('M18 34 h50 l-8 34 h-50 z M35 34 l-8 34 M52 34 l-8 34 M14 51 h50') + circ(18, 14, 7) + path('M18 3 v-1 M29 14 h2 M5 14 h2 M26 6 l2 -2 M10 6 l-2 -2 M26 22 l3 3'),
    wind: () => path('M40 30 L36 74 H44 Z') + circ(40, 27, 3.5) + path('M40 23 C35 12 38 4 41 2 C44 10 44 16 40 23 M43 29 C54 32 60 38 61 42 C52 42 46 38 43 29 M37 29 C28 38 22 40 18 40 C20 33 28 29 37 29'),
    hydro: () => path('M8 24 H34 L48 70 H8 Z') + path('M10 34 q5 -4 10 0 t10 0') + path('M48 70 q6 -4 12 0 t12 0') + path('M34 30 Q52 34 54 64', D),
    plant: () => path('M8 72 V44 l14 -8 v8 l14 -8 v36 M36 72 V14 h12 V72 M48 72 V44 h22 V72 M5 72 h70') + path('M42 9 q4 -8 12 -4 q8 -4 12 3'),
    geo: () => path('M8 70 L30 26 h12 L64 70 Z') + path('M30 18 q-4 -5 0 -9 t0 -8 M40 18 q-4 -5 0 -9 t0 -8') + path('M22 60 q8 -8 14 0 t14 0'),
    pylon: () => path('M28 74 L37 8 h6 L52 74 M20 20 h40 M16 34 h48 M34 34 L48 54 M46 34 L32 54 M31 54 h18 M20 20 v5 M60 20 v5 M16 34 v5 M64 34 v5'),
    substation: () => rect(14, 32, 52, 36) + path('M24 32 v-12 M40 32 v-12 M56 32 v-12 M20 20 h8 M36 20 h8 M52 20 h8 M20 26 h8 M36 26 h8 M52 26 h8') + path('M42 40 l-8 11 h8 l-5 10'),
    pole: () => path('M40 74 V6 M22 14 h36 M26 22 h28') + rect(44, 28, 14, 20, 'rx="3"') + path('M22 14 v-4 M58 14 v-4'),
    house: () => path('M8 38 L40 12 L72 38 M16 33 V70 H64 V33') + rect(34, 48, 13, 22) + rect(22, 42, 8, 8),
    factory: () => path('M8 72 V40 l18 -12 v12 l18 -12 v12 h26 V72 Z M54 40 V12 h9 V40') + rect(16, 52, 8, 8) + rect(32, 52, 8, 8) + path('M58 7 q6 -6 12 0'),
    plug: () => rect(24, 30, 32, 28, 'rx="6"') + path('M33 30 V14 M47 30 V14', 'style="stroke-width:5"') + path('M40 58 q0 12 12 12 h12'),
    outlet: () => rect(20, 8, 40, 64, 'rx="5"') + path('M34 20 v12 M46 20 v12 M34 46 v12 M46 46 v12', 'style="stroke-width:3.5"'),
    laptop: () => rect(18, 16, 44, 34, 'rx="3"') + path('M18 50 L8 64 H72 L62 50 M32 58 h16'),
    adapter: () => rect(18, 26, 44, 30, 'rx="4"') + path('M18 41 H4 M62 41 H76') + text(40, 46, '？', 17),
    kettle: () => path('M22 28 h30 l6 42 H16 Z M52 34 h12 v26 h-7 M22 32 l-10 -4 l7 14 M30 28 q7 -10 14 0'),
    fridge: () => rect(20, 6, 40, 68, 'rx="4"') + path('M20 30 h40 M27 16 v8 M27 38 v16'),
    washer: () => rect(14, 10, 52, 62, 'rx="4"') + path('M14 24 h52') + circ(40, 47, 16) + circ(57, 17, 2.5) + path('M28 48 q6 -5 12 0 t12 0'),
    aircon: () => rect(6, 20, 68, 24, 'rx="5"') + path('M12 37 h56 M20 52 q-4 6 0 12 M40 52 q-4 6 0 12 M60 52 q-4 6 0 12'),
    vacuum: () => rect(46, 12, 16, 28, 'rx="6"') + path('M50 40 L26 64 M12 70 h26 l-4 -8 h-14 z M62 18 q10 6 0 16'),
    iron: () => path('M8 60 H72 Q68 32 40 32 Q16 36 8 60 Z M34 32 V18 H62 V38 M12 66 h58'),
    tv: () => rect(8, 14, 64, 42, 'rx="3"') + path('M40 56 v10 M26 66 h28'),
    meter: () => rect(20, 6, 40, 52, 'rx="5"') + rect(26, 12, 28, 14) + text(40, 23, '1.52', 10) + circ(40, 41, 9) + path('M40 41 l5 -6 M30 58 q-2 14 -16 15 M50 58 q2 14 16 15'),
    car: () => path('M6 54 V42 l12 -4 l10 -14 h24 l10 14 l12 4 V54 Z M30 26 v12 M20 38 h42') + circ(22, 56, 8, W) + circ(58, 56, 8, W),
    battery: () => rect(26, 16, 28, 54, 'rx="3"') + rect(34, 9, 12, 7) + text(40, 34, '＋', 15) + text(40, 62, '−', 15),
    charger: () => rect(10, 26, 60, 42, 'rx="5"') + rect(18, 33, 16, 28, 'rx="2"') + rect(42, 33, 16, 28, 'rx="2"') + path('M23 33 v-4 h6 v4 M47 33 v-4 h6 v4 M40 26 V8') + path('M64 34 v6'),
    button: () => rect(18, 22, 44, 40, 'rx="6"') + circ(40, 42, 12) + circ(40, 42, 7, G),
    clock: () => circ(40, 40, 28) + path('M40 22 V40 L52 48'),
    bolt: () => path('M22 12 h36 v14 h-36 z M31 26 V70 h18 V26 M31 36 l18 5 M31 46 l18 5 M31 56 l18 5'),
    spring: () => path('M20 14 h40 M22 20 L58 28 L22 36 L58 44 L22 52 L58 60 M20 66 h40'),
    mixer: () => rect(12, 14, 50, 26, 'rx="11"') + path('M20 14 q16 -14 32 0 M28 40 v12 M44 40 v12') + path('M28 52 q-10 12 0 20 q10 -8 0 -20 M44 52 q-10 12 0 20 q10 -8 0 -20'),
    motor: () => circ(40, 40, 24) + text(40, 48, 'M', 24),
    cell: () => rect(16, 18, 48, 44) + text(40, 47, '？', 20),
    battery2: () => ICON.battery()
  };
  const ico = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})">${ICON[k]()}</g>`;
  const box = (x, y, w, h, t, size) => { const l = String(t).split('|'); return rect(x, y, w, h, 'rx="5"') + l.map((s, i) => text(x + w / 2, y + h / 2 + 4.5 + (i - (l.length - 1) / 2) * 16, s, size || 12)).join(''); };
  Object.assign(FIG, {
    // 絵を横にならべる。arrow で矢印、「|」で改行
    icons: p => { const n = p.list.length, w = p.arrow ? 128 : 112; return wrap(w * n + 10, p.list.some(x => (x[1] || '').includes('|')) ? 124 : 108, p.list.map((x, i) => ico(x[0], 5 + w * i + (w - 80) / 2, 2) + String(x[1] || '').split('|').map((s, j) => text(5 + w * i + w / 2, 100 + 16 * j, s, 12.5)).join('') + (p.arrow && i < n - 1 ? arrow(5 + w * (i + 1) - 17, 42, 5 + w * (i + 1) + 17, 42) : '')).join('')); },
    blocks: p => { const w = p.w || 108, n = p.list.length; return wrap((w + 32) * n - 12, 62, p.list.map((t, i) => box(10 + (w + 32) * i, 8, w, 46, t) + (i < n - 1 ? arrow(12 + (w + 32) * i + w, 31, 8 + (w + 32) * (i + 1), 31) : '')).join('')); },
    coil: () => wrap(330, 120, rect(15, 42, 66, 28) + text(32, 61, 'N', 15) + text(64, 61, 'S', 15) + line(48, 42, 48, 70) + arrow(30, 28, 70, 28) + arrow(70, 28, 30, 28) + text(50, 18, '動かす', 12) + [0, 1, 2, 3, 4].map(i => `<ellipse cx="${130 + i * 13}" cy="56" rx="9" ry="28" stroke="#111" stroke-width="2" fill="none"/>`).join('') + text(156, 104, 'コイル', 12) + path('M121 60 V112 H270 V80 M191 56 H232') + circ(254, 56, 23, W) + path('M254 62 L264 42') + text(254, 74, '検流計', 9)),
    genmotor: () => wrap(420, 118, ico('motor', 12, 4) + path('M52 28 V8 h16', 'style="stroke-width:3"') + path('M76 34 H140 M76 52 H140') + ico('bulb', 122, 4) + text(100, 105, '発電機と電球', 13) + ico('battery', 218, 4) + path('M272 34 H296 M272 52 H296') + ico('motor', 278, 4) + path('M342 44 h26') + `<ellipse cx="372" cy="44" rx="6" ry="28" stroke="#111" stroke-width="2" fill="none"/>` + text(310, 105, '電池・モータ・プロペラ', 13)),
    thermal: () => wrap(430, 120, box(8, 34, 78, 52, '燃料を燃やす|ボイラ', 11.5) + arrow(88, 48, 126, 48) + text(107, 40, '蒸気', 11) + path('M128 40 L188 26 V82 L128 68 Z') + text(160, 59, 'タービン', 11.5) + line(188, 54, 214, 54, 'style="stroke-width:5"') + rect(214, 34, 72, 40) + text(250, 58, '発電機', 12) + path('M286 54 H330') + ico('pylon', 318, 14) + text(358, 108, '送電線', 12)),
    mix: () => { const L = [['火力', 45], ['原子力', 15], ['水力', 15], ['太陽光', 15], ['その他', 10]]; let x = 15; return wrap(440, 88, text(220, 16, 'ある国の発電量の割合（架空の例）', 12.5) + L.map((a, i) => { const w = a[1] * 4.1, s = rect(x, 26, w, 34, i % 2 ? G : W) + text(x + w / 2, 47, a[0], 11) + text(x + w / 2, 76, a[1] + '%', 11); x += w; return s; }).join('')); },
    demand: () => wrap(360, 150, line(40, 15, 40, 120) + arrow(40, 120, 345, 120) + text(20, 12, '使用量', 11, 'start') + [0, 6, 12, 18, 24].map(h => text(40 + h * 12, 137, h, 11) + line(40 + h * 12, 118, 40 + h * 12, 122)).join('') + text(352, 148, '時刻（時）', 11, 'end') + path('M40 88 C80 98 100 92 122 70 C150 34 175 30 200 32 C225 34 240 28 262 36 C295 50 310 74 328 84', 'style="stroke-width:3"')),
    solarday: () => wrap(370, 150, line(40, 15, 40, 120) + arrow(40, 120, 350, 120) + text(20, 12, '発電量', 11, 'start') + [0, 6, 12, 18, 24].map(h => text(40 + h * 12, 137, h, 11)).join('') + text(362, 148, '時刻（時）', 11, 'end') + path('M40 120 H112 C140 116 158 26 184 26 C210 26 228 116 256 120 H328', 'style="stroke-width:3"') + path('M112 119 C140 116 160 98 184 98 C208 98 228 116 256 119', 'stroke-dasharray="6 5"') + text(232, 48, '晴れの日', 12, 'start') + text(232, 92, '雨の日', 12, 'start') + line(229, 88, 200, 98)),
    grid: p => { const L = [['plant', '発電所'], ['pylon', '送電線'], ['substation', '配電用変電所'], ['pole', '電柱'], ['house', '家庭']]; return wrap(490, p.mark ? 142 : 108, L.map((a, i) => ico(a[0], 8 + 96 * i, 2) + text(48 + 96 * i, 98, a[1], 12) + (i < 4 ? line(84 + 96 * i, 40, 108 + 96 * i, 40) : '')).join('') + (p.mark ? path('M20 108 v8 H232 v-8 M246 108 v8 H470 v-8') + text(126, 134, p.mark[0], 13) + text(358, 134, p.mark[1], 13) : '')); },
    simple: p => wrap(270, 150, SYM.battery(130, 118) + path('M100 118 H40 V38 H100 M160 118 H220 V38 H160') + (p.box ? line(100, 38, 104, 38) + line(156, 38, 160, 38) + rect(104, 22, 52, 32) + text(130, 43, p.box, 13) : SYM[p.load || 'lamp'](130, 38)) + text(130, 14, p.top || '', 13) + text(130, 148, p.bottom || '', 13) + (p.i ? arrow(40, 98, 40, 62) + text(50, 84, p.i, 13, 'start') : '') + (p.side ? text(228, 82, p.side, 13, 'start') : '')),
    cells: () => wrap(360, 170, SYM.lamp(85, 30) + SYM.battery(85, 110) + path('M55 30 H25 V110 H55 M115 30 H145 V110 H115') + text(85, 160, '乾電池1個', 13) + SYM.lamp(265, 30) + SYM.battery(265, 85) + SYM.battery(265, 125) + path('M235 30 H205 V125 H235 M295 30 H325 V125 H295') + line(205, 85, 235, 85) + line(295, 85, 325, 85) + dot(205, 85) + dot(325, 85) + text(265, 160, '乾電池2個（並列）', 13)),
    leak: p => wrap(360, 130, ico('outlet', 10, 10, 1.05) + path('M74 40 H130') + ico('washer', 128, 8, 1.15) + line(10, 112, 350, 112) + spark(214, 52) + circ(270, 40, 8) + path('M270 48 V82 L258 112 M270 82 L282 112 M270 58 L232 56 M270 58 L286 74') + (p.earth ? path('M150 90 V112 M140 118 h20 M144 123 h12') + text(118, 106, 'アース線', 11) : '') + text(300, 26, '漏れた電気', 11) + text(330, 126, '地面', 11)),
    short: () => wrap(350, 95, ico('outlet', 6, 6) + path('M66 38 H160 L176 46 M66 52 H160 L176 46 M176 46 L192 38 H270 M176 46 L192 52 H270') + spark(178, 46) + rect(270, 28, 66, 34) + text(303, 50, '機器', 13) + text(178, 84, '傷んだコード', 12)),
    track: () => wrap(330, 124, rect(20, 8, 26, 98) + text(4, 118, '壁のコンセント', 10.5, 'start') + rect(76, 34, 62, 46, 'rx="7"') + path('M46 45 H76 M46 69 H76', 'style="stroke-width:5"') + [[52, 37], [60, 52], [66, 60], [54, 60], [68, 40], [58, 78], [66, 76], [51, 51]].map(a => dot(a[0], a[1], 2.6)).join('') + path('M138 57 H200') + path('M62 54 L110 14 H150') + text(154, 18, 'ほこりと湿気', 12.5, 'start') + text(108, 98, '電源プラグ', 12)),
    taplabel: p => wrap(300, 92, rect(20, 24, 220, 44, 'rx="9"') + [0, 1, 2].map(i => path(`M${48 + i * 42} 36 v18 M${60 + i * 42} 36 v18`, 'style="stroke-width:3.5"')).join('') + text(200, 51, p.t, 13) + path('M240 46 h48') + text(130, 86, 'テーブルタップ', 12)),
    cord: () => wrap(340, 100, ico('outlet', 4, 8) + path('M62 46 H100') + [0, 1, 2, 3, 4].map(i => `<ellipse cx="${132 + i * 7}" cy="46" rx="26" ry="${20 + i * 2}" stroke="#111" stroke-width="2" fill="none"/>`).join('') + rect(136, 18, 20, 58, G) + path('M186 46 H252') + ico('heater', 250, 6) + text(146, 94, '束ねたコード', 12)),
    panel: () => wrap(400, 140, rect(20, 30, 130, 78, 'rx="4"') + text(85, 22, '分電盤', 13) + [0, 1, 2].map(i => rect(38 + 34 * i, 48, 24, 42) + rect(45 + 34 * i, 56, 10, 14, G)).join('') + ['台所', '居間', '寝室'].map((s, i) => path(`M${50 + 34 * i} 90 V${118 - i * 6 + 4} H200 V${22 + i * 46} H250`) + rect(250, 6 + i * 46, 110, 32) + text(305, 27 + i * 46, s + 'の回路', 12)).join('')),
    bike: p => { const L = p.labels || {}; const lb = (k, x, y, tx, ty, a) => L[k] ? line(x, y, tx, ty, 'style="stroke-width:1.2"') + text(a === 'start' ? tx + 3 : a === 'end' ? tx - 3 : tx, ty + (a ? 4 : 8), L[k], 12.5, a || 'middle', 'stroke="#fff" stroke-width="4" paint-order="stroke"') : ''; return wrap(400, 178, circ(120, 112, 44) + circ(278, 112, 44) + circ(120, 112, 9) + circ(192, 118, 15) + line(120, 103, 192, 103) + line(120, 121, 192, 133) + path('M120 112 L160 58 L192 118 M160 58 H246 L192 118 M242 46 L278 112 M242 46 h18 M160 58 l-4 -14 M144 43 h24', 'style="stroke-width:3"') + path('M192 118 L206 142 M198 143 h17', 'style="stroke-width:3.5"') + rect(252, 63, 12, 8, G) + lb('wheel', 84, 136, 52, 160, 'end') + lb('rear', 114, 106, 96, 30, 'end') + lb('chain', 152, 127, 146, 168, '') + lb('crank', 199, 131, 222, 150, 'start') + lb('pedal', 206, 143, 214, 173, 'start') + lb('front', 192, 104, 214, 28, '') + lb('brake', 260, 65, 306, 44, 'start')); },
    wiper: () => wrap(260, 125, path('M40 105 Q38 30 60 22 H200 Q222 30 220 105 Z') + line(95, 103, 60, 52, 'style="stroke-width:4"') + line(160, 103, 125, 52, 'style="stroke-width:4"') + path('M66 45 A62 62 0 0 1 135 55 M131 48 A62 62 0 0 1 200 58', D) + arrow(130, 51, 136, 57) + arrow(195, 54, 201, 60)),
    work: p => wrap(360, 100, line(20, 78, 345, 78) + rect(80, 38, 46, 40, G) + rect(262, 38, 46, 40, D) + arrow(24, 58, 78, 58) + text(48, 48, p.f + 'N', 14) + line(80, 86, 80, 94) + line(262, 86, 262, 94) + arrow(82, 90, 260, 90) + text(172, 72, p.d + 'm', 14)),
    mech: p => {
      const teeth = (x, y, r, n) => circ(x, y, r - 3) + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#111" stroke-width="6" pathLength="${n * 2}" stroke-dasharray="1 1"/>` + dot(x, y);
      if (p.k === 'rack') { let d = 'M30 96 H250 V84'; for (let x = 250; x > 30; x -= 11) d += ` l-2 -8 h-4 l-2 8 h-3`; return wrap(280, 115, teeth(140, 46, 27, 16) + path(d + ' V96') + arrow(176, 20, 190, 36) + arrow(200, 108, 250, 108)); }
      if (p.k === 'worm') return wrap(280, 130, teeth(140, 44, 32, 24) + path('M60 88 H220 V112 H60 Z') + line(35, 100, 60, 100, 'style="stroke-width:6"') + line(220, 100, 245, 100, 'style="stroke-width:6"') + Array.from({ length: 13 }, (_, i) => line(66 + i * 12, 112, 74 + i * 12, 88)).join(''));
      if (p.k === 'bevel') return wrap(280, 135, path('M90 100 L190 100 L170 74 L110 74 Z') + Array.from({ length: 9 }, (_, i) => line(98 + i * 10.5, 100, 114 + i * 6.6, 74)).join('') + line(140, 100, 140, 126, 'style="stroke-width:7"') + path('M200 92 L200 12 L174 34 L174 70 Z') + Array.from({ length: 8 }, (_, i) => line(200, 84 - i * 9.4, 174, 66 - i * 4.1)).join('') + line(200, 52, 240, 52, 'style="stroke-width:7"'));
      return wrap(280, 100, teeth(105, 48, 32, 18) + teeth(174, 48, 32, 18));
    },
    axes: () => wrap(340, 112, circ(70, 48, 22) + dot(70, 48) + circ(270, 48, 32) + dot(270, 48) + arrow(48, 14, 84, 12) + rect(135, 32, 62, 32, D) + text(166, 54, '？', 17) + text(70, 104, '回す軸', 12) + text(270, 104, '回される軸', 12)),
    fricgear: () => wrap(400, 118, circ(60, 48, 30) + circ(126, 48, 36) + dot(60, 48) + dot(126, 48) + text(92, 110, '摩擦車', 13) + circ(270, 48, 27) + circ(336, 48, 33) + `<circle cx="270" cy="48" r="30" fill="none" stroke="#111" stroke-width="6" pathLength="32" stroke-dasharray="1 1"/><circle cx="336" cy="48" r="36" fill="none" stroke="#111" stroke-width="6" pathLength="38" stroke-dasharray="1 1"/>` + dot(270, 48) + dot(336, 48) + text(302, 110, '歯車', 13)),
    engine: p => wrap(290, 175, path('M90 26 V104 M160 26 V104 M90 26 H108 M142 26 H160 M108 26 V10 M142 26 V10') + rect(92, 56, 66, 26, G) + line(125, 70, 142, 134, 'style="stroke-width:6"') + circ(125, 138, 26) + dot(125, 138, 4) + (p.fire ? spark(125, 40) + arrow(176, 50, 176, 88) : '') + line(158, 68, 196, 60, 'style="stroke-width:1.2"') + text(200, 64, 'ピストン', 12.5, 'start') + line(160, 32, 196, 28, 'style="stroke-width:1.2"') + text(200, 32, 'シリンダ', 12.5, 'start') + line(150, 146, 196, 146, 'style="stroke-width:1.2"') + text(200, 150, 'クランク軸', 12.5, 'start')),
    turbine: () => wrap(330, 110, arrow(20, 38, 92, 38) + arrow(20, 54, 92, 54) + arrow(20, 70, 92, 70) + text(52, 26, '蒸気', 13) + [0, 1, 2, 3].map(i => path(`M${108 + i * 20} ${40 - i * 6} L${116 + i * 20} ${36 - i * 6} V${72 + i * 6} L${108 + i * 20} ${68 + i * 6} Z`, G)).join('') + line(100, 54, 235, 54, 'style="stroke-width:5"') + path('M214 40 A16 16 0 0 1 214 70') + arrow(220, 66, 212, 71) + text(262, 58, '軸', 13) + text(148, 106, '羽根', 12)),
    bearing: () => wrap(300, 128, circ(80, 60, 48) + circ(80, 60, 38) + circ(80, 60, 20) + Array.from({ length: 8 }, (_, i) => circ(+(80 + 29 * Math.cos(i * Math.PI / 4)).toFixed(1), +(60 + 29 * Math.sin(i * Math.PI / 4)).toFixed(1), 7.5, G)).join('') + circ(80, 60, 12, 'style="fill:#888"') + line(84, 56, 166, 30, 'style="stroke-width:1.2"') + text(170, 34, '回転する軸', 12.5, 'start') + line(107, 70, 166, 84, 'style="stroke-width:1.2"') + text(170, 88, '鋼球（玉）', 12.5, 'start')),
    press: () => wrap(260, 118, ico('spring', 20, 16) + arrow(60, 2, 60, 26) + arrow(130, 58, 166, 58) + path('M182 44 h40 M184 48 L220 53 L184 58 L220 63 L184 68 L220 73 M182 78 h40') + arrow(202, 14, 202, 40) + text(60, 112, '力を加える前', 11.5) + text(202, 112, '縮んだところ', 11.5)),
    bolts: () => wrap(360, 108, ico('bolt', 14, 6, 1) + ico('bolt', 134, 24, 0.75) + ico('bolt', 246, 40, 0.52) + text(54, 102, 'A社', 12.5) + text(164, 102, 'B社', 12.5) + text(267, 102, 'C社', 12.5)),
    balance: p => wrap(320, 128, path('M160 18 V104 M130 106 h60') + line(62, 48, 258, 22, 'style="stroke-width:3"') + path('M62 48 L36 78 H88 Z M258 22 L232 52 H284 Z') + box(24, 80, 76, 28, p.a, 12.5) + box(220, 54, 76, 28, p.b, 12.5)),
    warming: () => wrap(360, 135, line(40, 14, 40, 108) + arrow(40, 108, 340, 108) + text(16, 12, '世界の平均気温', 11, 'start') + text(326, 126, '年', 12) + path('M46 92 L70 96 L94 86 L118 90 L142 80 L166 82 L190 68 L214 70 L238 52 L262 50 L286 32 L310 26', 'style="stroke-width:3"') + text(150, 40, '（変化のようすを表した図）', 10.5)),
    earth: () => wrap(380, 135, path('M10 122 Q190 76 370 122') + path('M20 76 Q190 26 360 76', D) + path('M20 62 Q190 12 360 62', D) + circ(46, 22, 13) + arrow(64, 34, 142, 92) + arrow(188, 96, 200, 52) + arrow(222, 48, 244, 98) + text(190, 122, '地球の表面', 12) + text(66, 92, '太陽の光', 11.5) + text(170, 72, '熱', 12) + text(316, 44, '？', 17)),
    fuelcell: () => wrap(380, 118, text(48, 34, '水素', 14) + arrow(70, 30, 130, 44) + text(48, 88, '酸素', 14) + arrow(70, 82, 130, 68) + rect(132, 24, 90, 64) + text(177, 64, '？', 22) + arrow(222, 44, 282, 30) + text(312, 35, '電気', 14) + arrow(222, 68, 282, 82) + text(306, 88, '水', 14)),
    bars: () => { const b = (y, n, L) => { let x = 74; return text(40, y + 21, n, 14) + L.map((v, i) => { const w = v * 2.9, s = rect(x, y, w, 30, ['style="fill:#fff"', G, 'style="fill:#888"'][i]) + (v > 8 ? text(x + w / 2, y + 20, v, 12) : ''); x += w; return s; }).join(''); }; return wrap(400, 128, b(8, 'P', [20, 70, 5]) + b(50, 'Q', [40, 30, 10]) + rect(80, 98, 16, 12, W) + text(102, 109, '製造', 12, 'start') + rect(160, 98, 16, 12, G) + text(182, 109, '走行', 12, 'start') + rect(240, 98, 16, 12, 'style="fill:#888"') + text(262, 109, '廃棄', 12, 'start')); }
  });
  g.TM_FIG_NAMES = Object.keys(FIG); g.TM_ICONS = Object.keys(ICON);  g.TM_DRAW.ICON = ICON;

  /* どの問題にどの図をつけるか */
  const ic = (...l) => ({ n: 'icons', p: { list: l } }), F = (n, p) => ({ n, p: p || {} });
  const MAP = {
    e101: ic(['outlet', '電気エネルギー'], ['bulb', '光'], ['heater', '熱'], ['fan', '動力']), e102: ic(['heater', '電気ストーブ'], ['bulb', 'LEDライト'], ['fan', '扇風機'], ['solar', '太陽電池']),
    e104: ic(['bulb', '照明'], ['fan', '扇風機'], ['tv', 'テレビ']), e106: ic(['bulb', '照明器具A|消費電力 54W'], ['bulb', '照明器具B|消費電力 8W']), e107: ic(['bulb', '照明'], ['heater', 'ストーブ'], ['fan', '扇風機'], ['tv', 'テレビ']),
    e201: F('coil'), e202: F('genmotor'), e203: ic(['hydro', '水力'], ['wind', '風力'], ['solar', '太陽光']), e204: ic(['plant', '火力'], ['hydro', '水力'], ['wind', '風力'], ['geo', '地熱'], ['solar', '太陽光']), e205: F('thermal'), e206: ic(['solar', '太陽電池'], ['house', '家庭']), e207: F('mix'), e208: F('demand'), e209: F('solarday'),
    e302: F('simple', { load: 'lamp', bottom: '乾電池', i: '電流' }), e303: ic(['charger', '充電器と電池']), e304: ic(['house', '西日本の家|？Hz'], ['house', '東日本の家|？Hz']), e305: F('grid', { mark: ['高い電圧で送る', '電圧を下げて送る'] }), e306: F('grid', { mark: ['送電', '？'] }), e307: { n: 'icons', p: { arrow: 1, list: [['outlet', 'コンセント'], ['adapter', 'ACアダプタ'], ['laptop', 'ノートパソコン']] } },
    e403: F('simple', { load: 'lamp', top: '？', bottom: '電源', side: '導線' }), e408: F('cells'), e410: ic(['button', 'ボタン1'], ['button', 'ボタン2'], ['button', 'ボタン3'], ['cell', 'ブザー（つなぎ方）']), e411: ic(['meter', '回路計']), e412: ic(['iron', '電気アイロン']),
    e501: F('leak'), e502: F('short'), e503: F('track'), e504: F('taplabel', { t: '15A 125V' }), e505: F('leak', { earth: 1 }), e506: F('panel'), e508: F('taplabel', { t: '定格 15A' }), e509: F('cord'), e510: ic(['house', '停電している家'], ['heater', '電気ストーブ']), e511: ic(['fridge', '冷蔵庫'], ['outlet', 'コンセント']),
    e601: F('blocks', { w: 122, list: ['？|動力を生み出す', '伝動機|動力を伝える', '作業機|仕事をする'] }), e602: ic(['fan', '扇風機']), e603: F('bike', { labels: { chain: 'チェーン', pedal: 'ペダル', wheel: '後輪' } }), e604: F('wiper'), e606: F('bike', { labels: { pedal: 'ペダル', crank: 'クランク', chain: 'チェーン', rear: 'スプロケット', wheel: '後輪' } }),
    e703: F('gears', { a: 12, b: 36 }), e705: F('axes'), e708: F('fricgear'), e804: F('blocks', { w: 118, list: ['モータ|（回転運動）', '？', 'のこぎりの刃|（往復直線運動）'] }), e806: F('engine'), e807: F('engine', { fire: 1 }), e808: F('turbine'), e809: F('piston', { f: '小さい力 ', a: '小', b: '大 ' }),
    e901: ic(['bolt', 'ねじ'], ['spring', 'ばね']), e902: F('bearing'), e903: F('press'), e904: F('bolts'), e905: F('bike', { labels: { brake: 'ブレーキとリム', chain: 'チェーン', pedal: 'ペダル' } }), e906: ic(['car', '自動車'], ['washer', '洗濯機'], ['aircon', 'エアコン']), e907: F('bike'),
    ea01: F('balance', { a: '性能', b: '価格' }), ea02: ic(['vacuum', 'コードレス掃除機']), ea03: ic(['fan', '扇風機']), ea04: ic(['vacuum', '掃除機'], ['fridge', '冷蔵庫'], ['aircon', 'エアコン']),
    eb01: ic(['factory', '工場'], ['car', '自動車'], ['aircon', '冷暖房']), eb02: F('warming'), eb03: F('earth'), eb04: ic(['plant', '火力'], ['hydro', '水力'], ['wind', '風力'], ['solar', '太陽光']),
    ec01: F('fuelcell'), ec02: F('blocks', { w: 84, list: ['原料の採取', '製造', '使用', '廃棄・|リサイクル'] }), ec03: F('blocks', { w: 118, list: ['空気から|熱を集める', '圧縮して|温度を上げる', '熱を利用する'] }), ec04: F('bars'), ec05: ic(['fridge', '今の冷蔵庫|（10年使用）'], ['fridge', '新しい冷蔵庫|（消費電力が少ない）'])
  };
  // 図がないと答えられない問題（図を入れない設定では選ばれない）
  const NEED = ['e301', 'e401', 'e402', 'e801', 'e802'];
  // 図を外したときに使う問題文
  const NQ = {
    e407: '同じ種類の豆電球と乾電池を使って、次の回路を作った。\n　回路A：乾電池1個に、豆電球1個をつなぐ\n　回路B：乾電池1個に、豆電球2個を直列につなぐ\n　回路C：乾電池1個に、豆電球2個を並列につなぐ\n豆電球1個あたりの明るさについて正しく述べているものを選びなさい。',
    e706: '2台の自転車がある。ペダル側のスプロケットの歯数はどちらも32枚で、後輪側の歯数は、自転車Aが28枚、自転車Bが14枚である。坂道を上りやすいのはどちらか。理由とともに正しく述べているものを選びなさい。',
    e803: 'たまご形などの特別な輪郭をもつ部品を回転させ、その輪郭に沿ってロッドなどを動かす仕組みを何というか答えなさい。'
  };
  g.TM_QUESTIONS.forEach(q => { if (MAP[q.id]) { q.fig = MAP[q.id]; q.extra = true; } if (NQ[q.id]) q.nq = NQ[q.id]; if (NEED.includes(q.id)) q.need = true; q.pic = !!(q.fig || q.g); });
})(typeof window !== 'undefined' ? window : globalThis);
