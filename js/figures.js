/* 問題に使う図。すべてこのアプリのために描いた線画（SVG）で、教科書の図は使っていない。 */
(function (g) {
  'use strict';
  const S = 'stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const line = (x1, y1, x2, y2, ex) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S} ${ex || ''}/>`;
  const path = (d, ex) => `<path d="${d}" ${S} ${ex || ''}/>`;
  const circ = (x, y, r, ex) => `<circle cx="${x}" cy="${y}" r="${r}" ${S} ${ex || ''}/>`;
  const rect = (x, y, w, h, ex) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${S} ${ex || ''}/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 3.5}" fill="#111"/>`;
  const text = (x, y, t, size, anchor, ex) => `<text x="${x}" y="${y}" font-size="${size || 14}" text-anchor="${anchor || 'middle'}" fill="#111" ${ex || ''}>${t}</text>`;
  // 矢印（先端つき）
  function arrow(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 9;
    const p = (d) => `${(x2 - L * Math.cos(a + d)).toFixed(1)} ${(y2 - L * Math.sin(a + d)).toFixed(1)}`;
    return line(x1, y1, x2, y2) + path(`M${p(0.45)} L${x2} ${y2} L${p(-0.45)}`);
  }
  const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'BIZ UDPGothic','Yu Gothic','Meiryo',sans-serif"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;

  // 電気用図記号。中心 (x,y)、左右に長さ30の導線がつく
  const led = (x, y) => arrow(x + 4, y - 17, x + 14, y - 29) + arrow(x + 13, y - 13, x + 23, y - 25);
  const diode = (x, y) => line(x - 30, y, x + 30, y) + path(`M${x - 10} ${y - 12} L${x + 11} ${y} L${x - 10} ${y + 12} Z`, 'style="fill:#fff"') + line(x + 11, y - 12, x + 11, y + 12) + line(x - 10, y, x + 11, y);
  const SYM = {
    motor: (x, y) => line(x - 30, y, x - 15, y) + line(x + 15, y, x + 30, y) + circ(x, y, 15) + text(x, y + 6, 'M', 17),
    lamp: (x, y) => line(x - 30, y, x - 15, y) + line(x + 15, y, x + 30, y) + circ(x, y, 15) + line(x - 10.6, y - 10.6, x + 10.6, y + 10.6) + line(x - 10.6, y + 10.6, x + 10.6, y - 10.6),
    battery: (x, y) => line(x - 30, y, x - 4, y) + line(x + 4, y, x + 30, y) + line(x - 4, y - 16, x - 4, y + 16) + line(x + 4, y - 8, x + 4, y + 8, 'style="stroke-width:4"'),
    resistor: (x, y) => line(x - 30, y, x - 17, y) + line(x + 17, y, x + 30, y) + rect(x - 17, y - 7, 34, 14),
    varres: (x, y) => SYM.resistor(x, y) + arrow(x - 15, y + 18, x + 15, y - 18),
    capacitor: (x, y) => line(x - 30, y, x - 4, y) + line(x + 4, y, x + 30, y) + line(x - 4, y - 14, x - 4, y + 14) + line(x + 4, y - 14, x + 4, y + 14),
    diode: diode,
    led: (x, y) => diode(x, y) + led(x, y),
    switch: (x, y) => line(x - 30, y, x - 13, y) + line(x - 13, y, x + 12, y - 13) + line(x + 13, y, x + 30, y)
  };
  const FIG = {
    symbol: (p) => wrap(120, 74, SYM[p.s](60, 40)),
    symbols: (p) => wrap(110 * p.list.length, 100, p.list.map((s, i) => SYM[s](55 + 110 * i, 45) + text(55 + 110 * i, 92, 'アイウエ'[i], 15)).join('')),
    // 直流・交流のグラフ
    waves: () => {
      const ax = (x, n) => line(x, 15, x, 105) + arrow(x, 60, x + 125, 60) + text(x + 4, 12, '電流', 11, 'start') + text(x + 122, 76, '時間', 11) + text(x - 9, 64, '0', 11) + text(x + 60, 128, n, 15);
      let sin = 'M175 60'; for (let i = 1; i <= 110; i++) sin += ` L${175 + i} ${(60 - 30 * Math.sin(i / 110 * 4 * Math.PI)).toFixed(1)}`;
      return wrap(495, 135, ax(20, 'ア') + ax(175, 'イ') + ax(330, 'ウ') + `<g style="stroke-width:3">` + path('M20 32 H130', 'style="stroke-width:3.5"') + path(sin, 'style="stroke-width:3.5"') + path('M330 60 L440 25', 'style="stroke-width:3.5"') + '</g>');
    },
    // エネルギーの流れ
    flow: (p) => wrap(400, 130, rect(10, 30, 110, 46) + text(65, 50, '供給される', 12) + text(65, 67, `エネルギー ${p.inp}J`, 12) +
      arrow(120, 53, 158, 53) + rect(160, 30, 80, 46) + text(200, 58, '機器', 15) + arrow(240, 53, 278, 53) + rect(280, 30, 112, 46) + text(336, 50, '目的に使われる', 12) + text(336, 67, `エネルギー ${p.out}J`, 12) +
      arrow(200, 76, 200, 104) + text(200, 122, '目的以外に放出されるエネルギー', 12)),
    // 豆電球の直列・並列
    bulbs: () => {
      const L = SYM.lamp, B = SYM.battery;
      const one = L(75, 30) + B(75, 105) + path('M45 30 H20 V105 H45') + path('M105 30 H130 V105 H105') + text(75, 140, '回路A', 14);
      const ser = L(205, 30) + L(265, 30) + B(235, 105) + path('M175 30 H165 V105 H205') + path('M295 30 H305 V105 H265') + text(235, 140, '回路B', 14);
      const par = L(395, 25) + L(395, 68) + B(395, 105) + path('M365 25 H340 V105 H365') + path('M425 25 H450 V105 H425') + line(340, 68, 365, 68) + line(425, 68, 450, 68) + dot(340, 68) + dot(450, 68) + text(395, 140, '回路C', 14);
      return wrap(470, 150, one + ser + par);
    },
    // LEDと電流制限抵抗
    ledckt: (p) => wrap(300, 160, SYM.battery(150, 125) + SYM.resistor(95, 40) + SYM.led(205, 40) + path('M65 40 H40 V125 H120') + line(125, 40, 175, 40) + path('M235 40 H262 V125 H180') +
      text(150, 157, `電源 ${p.v}V`, 13) + text(95, 68, '抵抗 R', 13) + text(205, 70, `LED ${p.f}V`, 13)),
    // テーブルタップ
    tap: (p) => wrap(400, 120, rect(20, 45, 60, 34) + text(50, 67, '100V', 13) + line(80, 62, 130, 62) + rect(130, 45, 90, 34, 'rx="8"') + text(175, 60, 'テーブル', 11) + text(175, 74, 'タップ', 11) +
      path('M220 55 H245 V28 H265') + path('M220 69 H245 V95 H265') + rect(265, 10, 125, 36) + text(327, 33, `${p.a} ${p.aw}W`, 12) + rect(265, 77, 125, 36) + text(327, 100, `${p.b} ${p.bw}W`, 12)),
    // かみ合う2つの歯車
    gears: (p) => {
      const k = 2.0, ra = Math.max(26, p.a * k * 0.75), rb = Math.max(26, p.b * k * 0.75), h = 2 * Math.max(ra, rb) + 66, cy = h / 2 - 16, xa = ra + 16, xb = xa + ra + rb + 4;
      const gear = (x, r, n, name) => circ(x, cy, r - 3) + `<circle cx="${x}" cy="${cy}" r="${r}" fill="none" stroke="#111" stroke-width="6" pathLength="${n * 2}" stroke-dasharray="1 1"/>` + dot(x, cy) + text(x, h - 22, name, 14) + text(x, h - 5, `歯数${n}`, 13);
      const w = Math.ceil(xb + rb + 16);
      return wrap(w, Math.ceil(h), gear(xa, ra, p.a, 'A') + gear(xb, rb, p.b, 'B'));
    },
    // 自転車のチェーン
    chain: (p) => {
      const one = (x, r, n) => { const cx = x + 25, c2 = x + 135; return circ(cx, 55, r) + circ(c2, 55, 32) + dot(cx, 55) + dot(c2, 55) + line(cx, 55 - r, c2, 23) + line(cx, 55 + r, c2, 87) + text(cx, 108, '後輪側', 12) + text(cx, 123, n + '枚', 12) + text(c2, 108, 'ペダル側', 12) + text(c2, 123, p.f + '枚', 12); };
      return wrap(400, 150, one(15, 25, p.big) + one(215, 12, p.small) + text(92, 145, '自転車A', 14) + text(292, 145, '自転車B', 14));
    },
    // 2段の歯車
    gear2: (p) => {
      const G = (x, r, n) => circ(x, 60, r - 2) + `<circle cx="${x}" cy="60" r="${r}" fill="none" stroke="#111" stroke-width="5" pathLength="${n * 2}" stroke-dasharray="1 1"/>`;
      return wrap(400, 150, G(50, 18, p.a) + G(105, 36, p.b) + G(105, 17, p.c) + G(168, 45, p.d) + dot(50, 60) + dot(105, 60) + dot(168, 60) +
        text(45, 110, `A 歯数${p.a}`, 12) + text(45, 126, '（駆動軸）', 12) + text(235, 24, `B 歯数${p.b}（Aとかみ合う）`, 12, 'start') + text(235, 48, `C 歯数${p.c}（Bと同じ軸）`, 12, 'start') + text(235, 72, `D 歯数${p.d}（Cとかみ合う）`, 12, 'start') + text(168, 126, 'D（被動軸）', 12) + text(105, 110, 'B・C', 12));
    },
    // リンク機構
    link: (p) => {
      const bar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="9" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
      const pin = (x, y) => circ(x, y, 4, 'style="fill:#fff"');
      const ground = (x, y) => line(x - 12, y + 12, x + 12, y + 12) + [-8, 0, 8].map(d => line(x + d, y + 12, x + d - 6, y + 19)).join('') + path(`M${x} ${y} L${x - 8} ${y + 12} M${x} ${y} L${x + 8} ${y + 12}`);
      if (p.k === 'slider') return wrap(330, 135, circ(70, 75, 36, 'stroke-dasharray="4 5" style="stroke-width:1.2"') + ground(70, 75) + bar(70, 75, 95, 49) + bar(95, 49, 215, 75) + rect(195, 60, 45, 30) + line(165, 92, 310, 92) + line(165, 58, 192, 58) + line(243, 58, 310, 58) + pin(70, 75) + pin(95, 49) + pin(215, 75) + text(68, 54, 'A', 14) + text(218, 110, 'スライダ', 12) + arrow(262, 75, 300, 75) + arrow(300, 75, 262, 75));
      if (p.k === 'parallel') return wrap(300, 145, circ(70, 80, 40, 'stroke-dasharray="4 5" style="stroke-width:1.2"') + circ(210, 80, 40, 'stroke-dasharray="4 5" style="stroke-width:1.2"') + ground(70, 80) + ground(210, 80) + bar(70, 80, 95, 49) + bar(210, 80, 235, 49) + bar(95, 49, 235, 49) + [[70, 80], [210, 80], [95, 49], [235, 49]].map(a => pin(a[0], a[1])).join('') + text(96, 70, 'A', 14) + text(236, 70, 'C', 14) + text(165, 38, 'B', 14) + text(140, 138, 'AとC、BとA・C間の固定部分は、それぞれ長さが等しい', 11));
      return wrap(300, 150, circ(75, 105, 32, 'stroke-dasharray="4 5" style="stroke-width:1.2"') + ground(75, 105) + ground(205, 105) + bar(75, 105, 88, 76) + bar(88, 76, 222, 36) + bar(222, 36, 205, 105) + [[75, 105], [205, 105], [88, 76], [222, 36]].map(a => pin(a[0], a[1])).join('') + text(68, 92, 'A', 14) + text(150, 46, 'B', 14) + text(230, 78, 'C', 14) + path('M196 22 Q224 10 252 26') );
    },
    // 断面積の異なるピストン
    piston: (p) => wrap(330, 165, path('M50 45 V140 H290 V45 M90 45 V110 H200 V45') + rect(51, 58, 38, 12, 'style="fill:#bbb"') + rect(201, 58, 88, 12, 'style="fill:#bbb"') + arrow(70, 22, 70, 55) + arrow(245, 55, 245, 22) + text(70, 15, typeof p.f === 'number' ? `${p.f}N` : p.f, 14) + text(245, 15, typeof p.f === 'number' ? '？ N' : '大きい力', 14) + text(70, 90, `${p.a}`, 12) + text(70, 104, typeof p.a === 'number' ? 'mm²' : '', 11) + text(245, 92, typeof p.b === 'number' ? `${p.b}mm²` : p.b, 13) + text(145, 130, '水', 13)),
    // カム
    cam: () => wrap(210, 170, rect(98, 12, 14, 70) + rect(82, 82, 46, 8) + path('M88 38 V58 H62 M122 38 V58 H148') + path('M105 90 C88 90 92 112 82 124 A25 25 0 1 0 128 124 C118 112 122 90 105 90 Z') + dot(105, 135) + path('M150 118 A46 46 0 0 1 143 160') + path('M151 155 L143 160 L143 150') + text(140, 30, 'ロッド', 12, 'start') + text(50, 140, 'カム', 12))
  };
  g.TM_DRAW = { FIG, line, path, circ, rect, dot, text, arrow, wrap, SYM };
  g.TM_FIG = (f) => f ? (f.img ? null : FIG[f.n](f.p || {})) : null;
  g.TM_FIG_NAMES = Object.keys(FIG);
})(typeof window !== 'undefined' ? window : globalThis);
