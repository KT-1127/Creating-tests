/* 画面に関係しない処理：問題の選び方、配点、用紙の組み立て、Word と Googleフォームへの書き出し */
(function (g) {
  'use strict';
  const KANA = 'アイウエオカキク';
  const TYPE = { choice: '選択', word: '語句', calc: '計算', essay: '記述' };
  const VIEW = { 知: '知識・技能', 思: '思考・判断・表現' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = s => esc(s).replace(/\n/g, '<br>');
  const newSeed = () => Math.floor(Math.random() * 2 ** 31);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = {
      next: f,
      pick: l => l[Math.floor(f() * l.length)],
      shuf: l => { const b = l.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
      // 数値の選択肢を、重なりのない4つにする（最初が正解）
      nums: (e, others, unit) => {
        const fmt = x => String(+(+x).toFixed(3)), out = [fmt(e)];
        const add = x => { const s = fmt(x); if (out.length < 4 && isFinite(x) && x > 0 && !out.includes(s)) out.push(s); };
        others.forEach(add);
        for (let m = 2; out.length < 4; m++) add(e * (m + 0.5));
        return out.map(s => s + (unit || ''));
      }
    };
    return r;
  }

  // 問題データ → 出題用の1問
  function make(q, seed, form) {
    const r = rng(seed);
    let m = Object.assign({}, q, q.g ? q.g(r) : {});
    if (form) m = reform(q, m, form);
    const it = { uid: uid(), id: q.id, seed, u: q.u, p: q.p, k: q.k, d: m.d, t: m.t, q: m.q, fig: m.fig || null, ex: m.ex || '', vary: !!q.g, pts: 2 };
    if (m.nq) it.nq = m.nq; if (m.need) it.need = true;
    if (form) it.form = form;
    if (m.t === 'choice') {
      if (m.fix) { it.fix = true; it.opts = KANA.slice(0, m.n).split(''); it.ans = m.ans; }
      else { const c = r.shuf(m.c); it.opts = c; it.ans = c.indexOf(m.c[0]); }
    } else {
      it.a = m.a; it.ok = m.ok || [];
      if (m.unit) it.unit = m.unit;
      if (m.c) it.c = m.c;
      if (m.t === 'essay') { it.lines = m.lines || 3; it.rub = m.rub || ''; }
    }
    return it;
  }
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return h >>> 0; };
  // A版・B版の選択肢の並び。B版は必ずA版と違う順番になる
  function optsOf(it, ver) {
    if (ver !== 'B' || it.fix || it.opts.length < 2) return { opts: it.opts, ans: it.ans };
    const idx = it.opts.map((_, i) => i), r = rng(hash(it.uid) + 99);
    let p = r.shuf(idx);
    if (p.every((x, i) => x === i) || p.indexOf(it.ans) === it.ans) { const sh = 1 + Math.floor(r.next() * (idx.length - 1)); p = idx.map(i => (i + sh) % idx.length); }
    return { opts: p.map(i => it.opts[i]), ans: p.indexOf(it.ans) };
  }
  // 図を外しているときは、図がなくても答えられる問題文にする
  const qText = it => it.hide && it.nq ? it.nq : it.q;
  const figOf = it => it.hide && !it.need ? null : it.fig;
  const ansText = (it, ver) => { if (it.t === 'choice') return KANA[optsOf(it, ver).ans]; return it.a + (it.unit || ''); };

  /* 1つの問題を、ほかの形でも出せるようにする
     pick：語句・計算を選択式に　write：用語を選ぶ問題を語句に　why：理由などを選ぶ問題を記述に */
  const WHAT = /何というか選びなさい。$/, WHY = /(として|として、)?、?(最も適切なもの|正しいもの|適切なもの)?を選びなさい。$/;
  function altForm(q) {
    if ((q.t === 'word' || q.t === 'calc') && (q.g || q.c)) return 'pick';
    if (q.t !== 'choice' || q.fix) return null;
    if (q.why) return 'why';
    return q.write || (q.write !== false && !q.g && WHAT.test(q.q)) ? 'write' : null;
  }
  const FORM_T = { pick: 'choice', write: 'word', why: 'essay' };
  const levelOf = (q, form) => form === 'pick' ? Math.max(1, q.d - 1) : form === 'write' ? Math.min(3, q.d + 1) : form === 'why' ? 3 : q.d;
  function reform(q, m, form) {
    const o = Object.assign({}, m), both = f => { o.q = f(o.q); if (o.nq) o.nq = f(o.nq); };
    o.t = FORM_T[form]; o.d = levelOf(q, form);
    if (form === 'pick') both(x => /答えなさい。$/.test(x) && q.t === 'word' ? x.replace(/、?(漢字[0-9]字|カタカナ|アルファベット[0-9]文字)で答えなさい。$/, '選びなさい。').replace(/答えなさい。$/, '選びなさい。') : x + '答えは、次の中から選びなさい。');
    if (form === 'write') { both(x => x.replace(/選びなさい。$/, '答えなさい。')); o.a = m.c[0]; }
    if (form === 'why') { both(x => x.replace(WHY, 'を説明しなさい。')); o.a = '（例）' + m.c[0] + '。'; o.lines = 2; o.rub = '解答例と同じ内容か、ほかの正しい内容が書けていれば満点。一部だけのときは、半分の配点。'; }
    return o;
  }

  /* 自動で選ぶ。単元にかたよりが出ないように、選んだ数が少ない単元から1問ずつ取る
     essay は記述の数。やさしめ・むずかしめでは、同じ問題のほかの形も使う */
  function autoSelect(bank, o) {
    const r = rng(o.seed == null ? newSeed() : o.seed), used = new Set(o.exclude || []), level = o.level || 'std';
    const W = { easy: [10, 3, 0.4], std: [3, 4, 2], hard: [0.4, 3, 10] }[level], types = o.types.filter(t => t !== 'essay'), essay = Math.min(o.n, o.essay || 0);
    const pool = [];
    bank.forEach(q => {
      if (!o.units.includes(q.u) || (o.fig === false && q.need)) return;
      const alt = altForm(q), at = FORM_T[alt], own = q.t === 'essay' || types.includes(q.t);
      if (own) pool.push({ q, t: q.t, w: W[q.d - 1] });
      if (at === 'essay') pool.push({ q, form: alt, t: at, w: W[2] * 0.4 });
      else if (alt && types.includes(at) && (!own || level === (alt === 'pick' ? 'easy' : 'hard'))) pool.push({ q, form: alt, t: at, w: W[levelOf(q, alt) - 1] });
    });
    const cnt = {}, out = [];
    const take = (view, es) => {
      const c = pool.filter(x => !used.has(x.q.id) && (x.t === 'essay') === !!es && (!view || x.q.k === view));
      if (!c.length) return false;
      const min = Math.min(...c.map(x => cnt[x.q.u] || 0));
      const l = c.map(x => [x, x.w * ((cnt[x.q.u] || 0) === min ? 1 : level === 'std' ? 0 : (cnt[x.q.u] || 0) === min + 1 ? 0.2 : 0)]).filter(x => x[1]);
      let v = r.next() * l.reduce((s, x) => s + x[1], 0), p = l[l.length - 1][0];
      for (const x of l) { v -= x[1]; if (v < 0) { p = x[0]; break; } }
      used.add(p.q.id); cnt[p.q.u] = (cnt[p.q.u] || 0) + 1; out.push(p); return true;
    };
    const think = Math.round(o.n * o.think / 100), nThink = () => out.filter(x => x.q.k === '思').length;
    while (out.length < essay) if (!take(null, true)) break;
    const gotEssay = out.length;
    while (nThink() < think && out.length < o.n) if (!take('思')) break;
    const gotThink = nThink();
    while (out.length < o.n) if (!take('知')) break;
    while (out.length < o.n) if (!take()) break;
    const ord = ['choice', 'word', 'calc', 'essay']; out.sort((a, b) => ord.indexOf(a.t) - ord.indexOf(b.t)); // 記述は大問の最後
    return { items: out.map(x => { const it = make(x.q, Math.floor(r.next() * 2 ** 31), x.form); if (o.fig === false && it.fig) it.hide = true; return it; }), short: o.n - out.length, thinkShort: Math.max(0, think - gotThink), essayShort: essay - gotEssay, pool: new Set(pool.filter(x => x.t !== 'essay').map(x => x.q.id)).size };
  }

  /* 配点を合計点に合わせる */
  function setPoints(items, total) {
    if (!items.length) return;
    const w = it => ({ choice: 2, word: 2, calc: 3, essay: 5 }[it.t] + (it.k === '思' && it.t !== 'essay' ? 0.6 : 0));
    const sum = items.reduce((s, i) => s + w(i), 0);
    const L = items.map(it => { const x = total * w(it) / sum, b = Math.max(1, Math.floor(x)); return { it, b, f: x - b }; });
    let rest = total - L.reduce((s, x) => s + x.b, 0);
    const up = L.slice().sort((a, b) => b.f - a.f || b.it.d - a.it.d);
    for (let i = 0; rest > 0; i++, rest--) up[i % up.length].b++;
    for (let i = 0; rest < 0 && L.some(x => x.b > 1); i++) { const x = up[up.length - 1 - (i % up.length)]; if (x.b > 1) { x.b--; rest++; } }
    L.forEach(x => { x.it.pts = x.b; });
  }

  const unitList = () => { const m = {}; g.TM_UNITS.forEach(h => h.ch.forEach(c => c.list.forEach(l => { m[l[0]] = { id: l[0], name: l[1], p: l[2], part: h.name }; }))); return m; };
  const unitOrder = () => Object.keys(unitList());
  // 大問（単元ごと）にまとめる
  function groups(items) {
    const m = new Map(); items.forEach(it => { if (!m.has(it.u)) m.set(it.u, []); m.get(it.u).push(it); });
    const ord = unitOrder(), ul = unitList();
    return [...m.entries()].sort((a, b) => (ord.indexOf(a[0]) + 999 * (ord.indexOf(a[0]) < 0)) - (ord.indexOf(b[0]) + 999 * (ord.indexOf(b[0]) < 0)))
      .map(([u, list], i) => ({ no: i + 1, u, name: ul[u] ? ul[u].name : 'そのほか', list }));
  }
  function totals(items) {
    const t = { all: 0, 知: 0, 思: 0 }; items.forEach(i => { t.all += i.pts; t[i.k] += i.pts; }); return t;
  }
  const figHtml = it => { const f = figOf(it); return f ? (f.img ? `<img src="${esc(f.img)}" alt="">` : g.TM_FIG(f)) : ''; };
  const lead = gp => gp.list.length > 1 ? `次の(1)〜(${gp.list.length})の問いに答えなさい。` : '次の問いに答えなさい。';

  // ---------- 印刷用の用紙 ----------
  const verLabel = (t, v) => t.cfg.two ? `（${v}）` : '';
  function headHtml(t, ver, kind) {
    const s = t.cfg;
    return `<header class="ph"><div class="ph-t">${esc(t.title)}${verLabel(t, ver)}<small>${kind}</small></div><div class="ph-m">${s.minutes ? esc(s.minutes) + '分・' : ''}${totals(t.items).all}点満点</div></header>`;
  }
  const nameHtml = '<div class="nm"><span>　　年　　組　　番</span><span>氏名　　　　　　　　　　　　　　</span></div>';
  function questionHtml(t, ver) {
    return headHtml(t, ver, '問題用紙') + (t.note ? `<p class="note">${br(t.note)}</p>` : '') + '<div class="cols">' + groups(t.items).map(gp =>
      `<section class="dg"><h2><b>${gp.no}</b>${esc(gp.name)}　<span>${lead(gp)}</span></h2>` + gp.list.map((it, i) => {
        let o = '';
        if (it.t === 'choice' && !it.fix) { const c = optsOf(it, ver).opts, short = c.every(x => x.length <= 12); o = `<ol class="op${short ? ' sh' : ''}">${c.map((x, j) => `<li><i>${KANA[j]}</i>${esc(x)}</li>`).join('')}</ol>`; }
        const f = figHtml(it);
        // 幅のせまい図は、問題文の右に置いて場所を節約する
        const w = +(/^<svg[^>]* width="(\d+)/.exec(f) || [0, 0])[1], side = w > 0 && w <= 350;
        const t1 = `<div class="qt"><b>(${i + 1})</b><div>${br(qText(it))}<em>［${it.pts}点］</em></div></div>`;
        return side ? `<div class="qq side"><div>${t1}${o}</div><div class="fg">${f}</div></div>` : `<div class="qq">${t1}${f ? `<div class="fg">${f}</div>` : ''}${o}</div>`;
      }).join('') + '</section>').join('') + '</div>';
  }
  function answerHtml(t, ver, key) {
    const tt = totals(t.items), box = (l, v) => `<div class="sc"><span>${l}</span><b>／${v}</b></div>`;
    let h = headHtml(t, ver, key ? '模範解答' : '解答用紙') + (key ? '' : nameHtml) + `<div class="scs">${box('知識・技能', tt.知)}${box('思考・判断・表現', tt.思)}${box('合計', tt.all)}</div>`;
    h += groups(t.items).map(gp => `<section class="ag"><h2>${gp.no}</h2><div class="cells">${gp.list.map((it, i) => {
      const v = key ? `<strong>${br(ansText(it, ver))}</strong>` : '';
      const st = it.t === 'essay' && !key ? ` style="min-height:${(it.lines || 3) * 7.5}mm"` : '';
      return `<div class="cell c-${it.t}"${key ? ` data-it="${it.uid}"` : ''}><span class="cn">(${i + 1})<small>${it.k}${it.pts}</small></span><div class="cb"${st}>${v}${it.unit && !key ? `<span class="un">${esc(it.unit)}</span>` : ''}</div></div>`;
    }).join('')}</div></section>`).join('');
    if (key) {
      h += `<h3 class="kx">解説・採点の目安</h3><table class="kt"><tr><th>番号</th><th>観点</th><th>配点</th><th>別解・解説・採点の目安</th></tr>` + groups(t.items).map(gp => gp.list.map((it, i) =>
        `<tr data-it="${it.uid}"><td>${gp.no}(${i + 1})</td><td>${it.k}</td><td>${it.pts}</td><td>${[it.ok && it.ok.length ? '別解：' + esc(it.ok.join('、')) : '', br(it.ex), br(it.rub)].filter(Boolean).join('<br>')}</td></tr>`).join('')).join('') + '</table>';
    }
    return h;
  }

  // ---------- Word（.docx） ----------
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) { // 圧縮なしのZIP
    const te = new TextEncoder(), parts = [], cen = []; let off = 0;
    const hd = (n, f) => { const b = new Uint8Array(n); f(new DataView(b.buffer)); return b; };
    files.forEach(([name, data]) => {
      const nb = te.encode(name), d = typeof data === 'string' ? te.encode(data) : data, c = crc32(d);
      const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nb.length, true); };
      parts.push(hd(30, v => { v.setUint32(0, 0x04034b50, true); common(v, 4); }), nb, d);
      cen.push(hd(46, v => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, off, true); }), nb);
      off += 30 + nb.length + d.length;
    });
    const cs = cen.reduce((s, b) => s + b.length, 0);
    const all = parts.concat(cen, [hd(22, v => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, cs, true); v.setUint32(16, off, true); })]);
    const out = new Uint8Array(all.reduce((s, b) => s + b.length, 0)); let p = 0; all.forEach(b => { out.set(b, p); p += b.length; });
    return out;
  }
  // pics: { uid: {png:Uint8Array, w, h} }（w,h は画面上のピクセル）
  function docx(t, ver, kind, pics) {
    const xe = s => esc(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ''));
    const run = (s, o) => { o = o || {}; return String(s).split('\n').map((x, i) => `<w:r><w:rPr><w:rFonts w:ascii="BIZ UDPGothic" w:hAnsi="BIZ UDPGothic" w:eastAsia="BIZ UDPゴシック"/>${o.b ? '<w:b/>' : ''}${o.red ? '<w:color w:val="C00000"/>' : ''}<w:sz w:val="${o.sz || 21}"/></w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${xe(x)}</w:t></w:r>`).join(''); };
    const para = (runs, o) => { o = o || {}; return `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after || 40}"/><w:ind w:left="${o.left || 0}" w:hanging="${o.hang || 0}"/>${o.jc ? `<w:jc w:val="${o.jc}"/>` : ''}</w:pPr>${runs}</w:p>`; };
    const files = [], rels = []; let nPic = 0;
    const pic = it => {
      const x = pics && pics[it.uid]; if (!x) return '';
      nPic++; const id = 'rImg' + nPic, k = Math.min(1, 480 / x.w), cx = Math.round(x.w * k * 9525 * 0.9), cy = Math.round(x.h * k * 9525 * 0.9);
      files.push([`word/media/image${nPic}.png`, x.png]); rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${nPic}.png"/>`);
      return para(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${nPic}" name="図${nPic}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${nPic}" name="図${nPic}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`, { jc: 'center', keep: true });
    };
    const two = t.cfg.paper === 'B4L' && kind === 'q', pg = two ? [20636, 14570] : t.cfg.paper === 'A4' ? [11906, 16838] : [14570, 20636], W = pg[0] - 2 * 1021;
    const cell = (w, inner, sp) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${sp ? `<w:gridSpan w:val="${sp}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
    const table = (grid, rows) => `<w:tbl><w:tblPr><w:tblW w:w="${grid.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="6" w:space="0" w:color="333333"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${grid.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
    const row = (cells, h) => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${h}" w:hRule="atLeast"/></w:trPr>${cells}</w:tr>`;
    const tt = totals(t.items), name = { q: '問題用紙', a: '解答用紙', k: '模範解答' }[kind];
    let b = para(run(t.title + verLabel(t, ver), { b: 1, sz: 30 }) + run(`　${name}　${t.cfg.minutes ? t.cfg.minutes + '分・' : ''}${tt.all}点満点`), { after: 120 });
    if (kind === 'q') {
      if (t.note) b += para(run(t.note), { after: 120 });
      groups(t.items).forEach(gp => {
        b += para(run(`${gp.no}　${gp.name}　`, { b: 1, sz: 23 }) + run(lead(gp)), { before: 200, after: 80, keep: true });
        gp.list.forEach((it, i) => {
          b += para(run(`(${i + 1}) ${qText(it)}［${it.pts}点］`), { left: 420, hang: 420, before: 80, keep: !!figOf(it) || it.t === 'choice' }) + pic(it);
          if (it.t === 'choice' && !it.fix) optsOf(it, ver).opts.forEach((x, j) => { b += para(run(`${KANA[j]}　${x}`), { left: 1000, hang: 420, after: 10 }); });
        });
      });
    } else {
      if (kind === 'a') b += para(run('　　年　　組　　番　　氏名　　　　　　　　　　　　　'), { jc: 'right', after: 120 });
      const s3 = Math.floor(W / 3);
      b += table([s3, s3, s3], row([['知識・技能', tt.知], ['思考・判断・表現', tt.思], ['合計', tt.all]].map(x => cell(s3, para(run(`${x[0]}　　　　／${x[1]}`)))).join(''), 480));
      const n = 620, v = Math.floor(W / 3) - n, G = [n, v, n, v, n, v], RW = v * 3 + n * 2;
      groups(t.items).forEach(gp => {
        b += para(run(String(gp.no), { b: 1, sz: 23 }), { before: 160, after: 40, keep: true });
        let rows = '', buf = [];
        const flush = () => { if (!buf.length) return; while (buf.length < 3) buf.push(null); rows += row(buf.map(x => x ? cell(n, para(run(`(${x.i})`), { jc: 'center' }) + para(run(x.it.k + x.it.pts, { sz: 14 }), { jc: 'center', after: 0 })) + cell(v, kind === 'k' ? para(run(ansText(x.it, ver), { red: 1, b: 1 }), { jc: 'center' }) : para(run(x.it.unit || ''), { jc: 'right' })) : cell(n, para('')) + cell(v, para(''))).join(''), 560); buf = []; };
        gp.list.forEach((it, i) => { if (it.t === 'essay') { flush(); rows += row(cell(n, para(run(`(${i + 1})`), { jc: 'center' }) + para(run(it.k + it.pts, { sz: 14 }), { jc: 'center', after: 0 })) + cell(RW, para(kind === 'k' ? run(it.a, { red: 1 }) : ''), 5), kind === 'k' ? 560 : (it.lines || 3) * 510); } else { buf.push({ it, i: i + 1 }); if (buf.length === 3) flush(); } });
        flush(); b += table(G, rows);
      });
      if (kind === 'k') {
        b += para(run('解説・採点の目安', { b: 1 }), { before: 240 });
        groups(t.items).forEach(gp => gp.list.forEach((it, i) => { b += para(run(`${gp.no}(${i + 1})　${it.k}・${it.pts}点　${[it.ok && it.ok.length ? '別解：' + it.ok.join('、') : '', it.ex, it.rub].filter(Boolean).join('　')}`, { sz: 18 }), { left: 900, hang: 900 }); }));
      }
    }
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const doc = `${X}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${b}<w:p/><w:sectPr><w:pgSz w:w="${pg[0]}" w:h="${pg[1]}"${two ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="850" w:right="1021" w:bottom="850" w:left="1021" w:header="400" w:footer="400" w:gutter="0"/>${two ? '<w:cols w:num="2" w:space="680"/>' : ''}</w:sectPr></w:body></w:document>`;
    return zip([['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
      ['_rels/.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
      ['word/document.xml', doc], ['word/_rels/document.xml.rels', `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`]].concat(files));
  }

  // ---------- Googleフォーム（Apps Script のプログラムを作る） ----------
  function formData(t, ver, toChoice, imgs) {
    return { title: t.title + verLabel(t, ver), note: (t.note || '').split('\n').filter(x => !x.includes('解答用紙')).join('\n'), groups: groups(t.items).map(gp => ({ title: `${gp.no}　${gp.name}`, qs: gp.list.map((it, i) => {
      const x = { q: `(${i + 1}) ${qText(it)}`, pts: it.pts, ex: it.ex || '' };
      if (imgs && imgs[it.uid]) x.img = imgs[it.uid];
      if (it.t === 'choice') { const o = optsOf(it, ver); x.t = 'c'; x.o = o.opts; x.a = o.ans; }
      else if (it.t !== 'essay' && toChoice && it.c && it.c.length > 1) { const o = rng(hash(it.uid) + (ver === 'B' ? 5 : 3)).shuf(it.c); x.t = 'c'; x.o = o; x.a = o.indexOf(it.c[0]); }
      else { x.t = it.t === 'essay' ? 'p' : 't'; x.key = it.a + (it.unit || ''); if (it.unit) x.q += `（単位：${it.unit}）`; }
      return x;
    }) })) };
  }
  function gas(data) {
    // U+2028/2029 は古い環境で改行とみなされるため置きかえる
    const json = JSON.stringify(data).replace(/\u2028|\u2029/g, ' ');
    return `// テスト作成アプリが作ったプログラムです。「テストを作る」を実行すると、Googleフォームのテストができます。
var DATA = ${json};

function テストを作る() {
  var u = makeForm_(DATA);
  Logger.log('できました。\\n先生用（中身の確認・公開）： ' + u.edit + '\\n生徒用（公開してから配る）： ' + u.view);
}
${BUILD}`;
  }
  // フォームを組み立てる部分（貼り付ける方法と、ボタン1つの方法で同じものを使う）
  const BUILD = `
function makeForm_(D) {
  var form = FormApp.create(D.title, false); // 公開しない状態で作る
  form.setTitle(D.title).setDescription(D.note).setIsQuiz(true);
  form.setShuffleQuestions(false);
  ['年', '組', '番号', '氏名'].forEach(function (s) { form.addTextItem().setTitle(s).setRequired(true); });
  D.groups.forEach(function (g) {
    form.addPageBreakItem().setTitle(g.title);
    g.qs.forEach(function (q) {
      if (q.img) form.addImageItem().setTitle(q.q.split(' ')[0] + ' の図').setImage(Utilities.newBlob(Utilities.base64Decode(q.img), 'image/png', 'zu.png'));
      if (q.t === 'c') {
        var it = form.addMultipleChoiceItem().setTitle(q.q).setPoints(q.pts);
        it.setChoices(q.o.map(function (s, i) { return it.createChoice(s, i === q.a); }));
        if (q.ex) it.setFeedbackForIncorrect(FormApp.createFeedback().setText(q.ex).build());
      } else {
        var tx = q.t === 'p' ? form.addParagraphTextItem() : form.addTextItem();
        tx.setTitle(q.q).setPoints(q.pts);
        tx.setGeneralFeedback(FormApp.createFeedback().setText('解答例：' + q.key).build());
      }
    });
  });
  return { id: form.getId(), edit: form.getEditUrl(), view: form.getPublishedUrl() };
}
`;
  // 一度だけ準備するウェブアプリ。アプリからテストを受け取り、開いた先生のドライブにフォームを作る
  const SERVER = `// 技術科テスト作成アプリの「フォームを作る」ボタン用プログラムです。
// 開いた先生のアカウントで動き、フォームは、その先生のドライブにできます。
function doGet() {
  return page_('<h1>準備ができました</h1><p>この画面は閉じて、テスト作成アプリに戻り、「フォームを作る」をもう一度押してください。</p>');
}
function doPost(e) {
  var D;
  try { D = JSON.parse(e.parameter.data); if (!D.groups || !D.title) throw 0; } catch (x) { return page_('<h1>テストを受け取れませんでした</h1><p>テスト作成アプリに戻り、もう一度「フォームを作る」を押してください。</p>'); }
  var json = JSON.stringify(D).replace(/</g, '\\\\u003c').replace(/[\\u2028\\u2029]/g, ' ');
  return page_('<h1>Googleフォームを作ります</h1><p>テスト：<b id="t"></b>（<span id="n"></span>問）</p>' +
    '<p id="a"><button id="go">このテストのフォームを作る</button></p><p id="m" role="status"></p>' +
    '<div id="r" hidden><h2>1. 中身を確かめる（先生用）</h2><p><a id="e" target="_blank" rel="noopener">フォームの編集画面を開く</a></p>' +
    '<h2>2. 生徒に配るURL</h2><p><input id="v" readonly> <button id="cp">コピー</button></p>' +
    '<h2>3. テストを始める</h2><p id="s">いまは公開していないので、生徒は回答できません。</p><p><button id="on">公開して、回答を受け付ける</button> <button id="off" class="w" disabled>公開をやめる</button></p></div>' +
    '<script>var D=' + json + ',R,$=function(i){return document.getElementById(i)};' +
    '$("t").textContent=D.title;$("n").textContent=D.groups.reduce(function(s,g){return s+g.qs.length},0);' +
    'function ng(x){$("m").textContent="うまくいきませんでした："+(x&&x.message||x);$("go").disabled=false}' +
    '$("go").onclick=function(){this.disabled=true;$("m").textContent="作っています。1分ほどかかることがあります。このまま待ってください。";' +
    'google.script.run.withFailureHandler(ng).withSuccessHandler(function(r){R=r;$("a").hidden=true;$("m").textContent="できました！";$("e").href=r.edit;$("v").value=r.view;$("r").hidden=false}).createTest(JSON.stringify(D))};' +
    '$("cp").onclick=function(){$("v").select();document.execCommand("copy");this.textContent="コピーしました"};' +
    'function pub(b){$("on").disabled=$("off").disabled=true;$("s").textContent="切りかえています…";google.script.run.withFailureHandler(function(x){$("s").textContent="切りかえられませんでした。編集画面の「公開」で切りかえてください。";$("on").disabled=b?false:true;$("off").disabled=!$("on").disabled}).withSuccessHandler(function(){$("s").textContent=b?"公開中です。生徒は、上のURLから回答できます。":"公開をやめました。生徒は回答できません。";$("on").disabled=b;$("off").disabled=!b}).publishTest(R.id,b)}' +
    '$("on").onclick=function(){pub(true)};$("off").onclick=function(){pub(false)};<\/script>');
}
function createTest(json) { return makeForm_(JSON.parse(json)); }
function publishTest(id, on) { FormApp.openById(id).setPublished(!!on); return true; }
function page_(body) {
  return HtmlService.createHtmlOutput('<!DOCTYPE html><html lang="ja"><head><base target="_top"><style>body{font:16px/1.8 sans-serif;max-width:640px;margin:24px auto;padding:0 16px;color:#1d2b2a}h1{font-size:22px;color:#0b6b5d}h2{font-size:16px;margin:22px 0 4px}button{font:inherit;padding:9px 18px;border:0;border-radius:8px;background:#0b6b5d;color:#fff;cursor:pointer}button:disabled{opacity:.4}.w{background:#5a6b69}input{font:inherit;width:60%;padding:8px}</style></head><body>' + body + '</body></html>')
    .setTitle('Googleフォームを作る').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
${BUILD}`;

  // ---------- 採点 ----------
  // m: 'o' | 'x' | 数値 | 未入力
  const mark = (it, m) => m === 'o' ? it.pts : m === 'x' ? 0 : (typeof m === 'number' ? Math.min(it.pts, Math.max(0, m)) : null);
  function scoreRow(items, row) {
    const s = { all: 0, 知: 0, 思: 0, n: 0 }; items.forEach(it => { const v = mark(it, row[it.uid]); if (v != null) { s.n++; s.all += v; s[it.k] += v; } });
    s.done = items.length > 0 && s.n === items.length; return s;
  }
  const flat = items => groups(items).flatMap(gp => gp.list.map((it, i) => ({ it, label: `${gp.no}(${i + 1})` })));
  function csv(t, rows) {
    const f = flat(t.items), c = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const L = [['番号', '氏名'].concat(f.map(x => x.label), '知識・技能', '思考・判断・表現', '合計', '状態'), ['', '配点'].concat(f.map(x => x.it.pts), totals(t.items).知, totals(t.items).思, totals(t.items).all, '')];
    rows.forEach((r, i) => { const s = scoreRow(t.items, r.m); L.push([i + 1, r.name].concat(f.map(x => mark(x.it, r.m[x.it.uid])), s.n ? [s.知, s.思, s.all] : ['', '', ''], s.done ? '採点済み' : s.n ? '途中' : '未採点')); });
    return '\ufeff' + L.map(r => r.map(c).join(',')).join('\r\n');
  }
  g.TM = { KANA, TYPE, VIEW, esc, br, uid, newSeed, rng, make, optsOf, qText, figOf, ansText, autoSelect, altForm, setPoints, unitList, groups, totals, figHtml, questionHtml, answerHtml, docx, formData, gas, SERVER, mark, scoreRow, flat, csv };
})(typeof window !== 'undefined' ? window : globalThis);
