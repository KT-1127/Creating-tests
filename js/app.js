/* 画面。データはこのブラウザの中（localStorage）だけに保存する。外に出るのは、フォームを作るときの問題データ（先生のGoogleへ）だけ。アクセス解析には、問題・氏名・点数を渡さない。 */
(function () {
  'use strict';
  const { esc, br, KANA, TYPE, VIEW, qText, figOf } = TM, $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)];
  const BANK = TM_QUESTIONS, UL = TM.unitList(), KEY = 'gijutsu-test.v1';
  const main = $('#main'), dlg = $('#dlg');
  const blank = () => ({ id: TM.uid(), figv: 1, title: '技術科 テスト', note: '答えはすべて解答用紙に書きなさい。', units: [], cfg: { minutes: 50, total: 100, n: 25, think: 35, level: 'std', maxEssay: 2, fig: true, types: ['choice', 'word', 'calc', 'essay'], paper: 'B4L', two: false, toChoice: true }, items: [], rows: [], at: Date.now() });
  let db = { cur: null, tests: {} }, tab = 'range';
  let ver = 'A', kind = 'q';
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.tests) db = s; } catch (e) { /* 読めないときは新規 */ }
  if (!db.tests[db.cur]) { const t = blank(); db.cur = t.id; db.tests[t.id] = t; }
  // 前の版で作ったテストに、増えた図をつける（問題文を書き直したものはそのまま）
  Object.values(db.tests).forEach(t => { if (t.figv) return; t.figv = 1; t.items.forEach(it => { const s = BANK.find(q => q.id === it.id); if (!s || (it.fig && it.fig.img)) return; const m = TM.make(s, it.seed); if (m.q !== it.q) return; if (!it.fig) it.fig = m.fig; if (m.nq) it.nq = m.nq; if (m.need) it.need = true; }); });
  const T = () => db.tests[db.cur];
  function save() {
    T().at = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { toast('保存できませんでした。「保存したテスト」からファイルに書き出してください。'); return false; }
  }
  let tm; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), 3800); }
  const graded = () => T().rows.some(r => Object.keys(r.m).length);
  function download(name, data, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name.replace(/[\\/:*?"<>|]/g, '_'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function modal(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $$('[data-close]', dlg).forEach(b => b.onclick = () => dlg.close()); }

  function go(t) {
    if (t !== 'range' && !T().items.length) { toast('先に、範囲を選んで問題を作ってください。'); t = 'range'; }
    tab = t; $$('#tabs button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    ({ range: vRange, edit: vEdit, out: vOut, grade: vGrade })[t](); window.scrollTo(0, 0);
  }

  // ---------- 1 範囲と条件 ----------
  function vRange() {
    const t = T(), c = t.cfg, cnt = {}, seed = TM.newSeed(); BANK.forEach(q => cnt[q.u] = (cnt[q.u] || 0) + 1);
    main.innerHTML = `<div class="two"><section class="card"><h2>出題する範囲</h2><p class="sub">出題したい内容を選んでください。編の名前を押すと、単元が開きます。全部で${BANK.length}問あります。</p>` +
      TM_UNITS.map(h => { const ls = h.ch.flatMap(x => x.list.map(l => l[0])), has = ls.reduce((s, u) => s + (cnt[u] || 0), 0); return `<details class="part"${ls.some(u => t.units.includes(u)) ? ' open' : ''}><summary>${h.name}<span class="sub">　${has}問</span></summary><p class="row" style="margin:8px 0 0"><button class="sm" data-all="${h.id}">「${h.name}」を全部選ぶ</button></p>` + h.ch.map(x => `<div class="chap row">${x.no}章　${x.name}${x.list.some(l => cnt[l[0]]) ? `<button class="sm" data-all="${h.id}-${x.no}">この章を全部選ぶ</button>` : ''}</div>` + x.list.map(l => cnt[l[0]] ? `<label class="un"><input type="checkbox" data-u="${l[0]}"${t.units.includes(l[0]) ? ' checked' : ''}><span>${l[1]}</span><span class="sub">${cnt[l[0]]}問</span></label>` : `<div class="un off"><span>${l[1]}</span><span class="sub">問題なし</span></div>`).join('')).join('') + '</details>'; }).join('') +
      `</section><section class="card"><h2>テストの条件</h2><div class="f">
      <label for="cT">テストの名前</label><input type="text" id="cT" value="${esc(t.title)}">
      <label for="cM">時間（分）</label><input type="number" id="cM" min="5" max="100" value="${esc(c.minutes)}">
      <label for="cP">満点</label><input type="number" id="cP" min="5" max="200" value="${esc(c.total)}">
      <label for="cN">問題の数</label><input type="number" id="cN" min="1" max="60" value="${esc(c.n)}">
      <label for="cK">思考・判断・表現の問題の割合</label><div><input type="range" id="cK" min="0" max="100" step="5" value="${c.think}"> <output id="cKo"></output></div>
      <label for="cL">むずかしさ</label><select id="cL"><option value="easy">やさしめ</option><option value="std">標準</option><option value="hard">むずかしめ</option></select>
      <span>問題の形式</span><div class="row">${Object.keys(TYPE).filter(k => k !== 'essay').map(k => `<label><input type="checkbox" data-ty="${k}"${c.types.includes(k) ? ' checked' : ''}> ${TYPE[k]}</label>`).join('')}</div>
      <label for="cF">図</label><select id="cF"><option value="1">入れる</option><option value="">入れない</option></select>
      <label for="cE">記述の数</label><div><input type="number" id="cE" min="0" max="15" value="${c.types.includes('essay') ? esc(c.maxEssay) : 0}"> 問</div></div>
      <div id="info" class="plan" aria-live="polite"></div><button class="pri big" id="mk">この条件で問題を作る</button>
      <p class="sub">用意された問題の中から、単元がかたよらないように選びます。生成AIは使っていません。選んだあと、差し替えや書き直しができます。</p></section></div>`;
    $('#cL').value = c.level; $('#cF').value = c.fig === false ? '' : '1';
    const num = (id, lo, hi, d) => { const v = Math.round(+$(id).value); return isFinite(v) && $(id).value !== '' ? Math.min(hi, Math.max(lo, v)) : d; };
    // 「作る」を押したときと同じ選び方で先に選んでみて、内訳と、できない条件を見せる
    const plan = () => TM.autoSelect(BANK, { units: t.units, types: c.types, n: c.n, think: c.think, level: c.level, essay: c.types.includes('essay') ? c.maxEssay : 0, fig: c.fig, seed });
    const planHtml = p => {
      if (!t.units.length) return '<p>左の一覧から、出題する単元を選んでください。</p>';
      if (!p.items.length) return '<p class="warn">この条件に合う問題がありません。単元か、問題の形式を増やしてください。</p>';
      const n = f => p.items.filter(f).length, all = p.items.length, th = n(i => i.k === '思'), es = n(i => i.t === 'essay'), d = [1, 2, 3].map(x => n(i => i.d === x)), want = c.n * c.think / 100, w = [];
      if (p.short) w.push(`この範囲で作れるのは${all}問までです。${c.n}問にするには、単元か形式を増やしてください。`);
      if (p.thinkShort) w.push(`思考・判断・表現は、${th}問までしか選べません。`);
      else if (!p.short && th - want > 1) w.push(`思考・判断・表現が、決めた割合より多くなります（${Math.round(100 * th / all)}%）。${es > want ? '記述の数を減らすと、割合に近づきます。' : '知識・技能の問題が足りないためです。'}`);
      if (p.essayShort) w.push(`記述は、この範囲では${es}問までです。`);
      if (!p.short && c.level === 'hard' && d[2] < all * 0.3) w.push('この範囲は★★★の問題が少ないため、あまりむずかしくなりません。');
      if (!p.short && c.level === 'easy' && d[0] < all * 0.3) w.push('この範囲は★の問題が少ないため、あまりやさしくなりません。');
      if (!p.short && p.pool < c.n * 1.5) w.push('問題の数に余裕がないので、作り直しても同じ問題が多く出ます。');
      return `<p><b>この条件で作ると、${all}問</b></p><ul><li>知識・技能${all - th}問、思考・判断・表現${th}問</li><li>★${d[0]}問、★★${d[1]}問、★★★${d[2]}問（★が多いほど、むずかしい）</li><li>記述は${es}問</li></ul>${w.map(x => `<p class="warn">${x}</p>`).join('')}`;
    };
    const read = () => {
      t.units = $$('[data-u]').filter(x => x.checked).map(x => x.dataset.u); t.title = $('#cT').value.trim() || '技術科 テスト';
      Object.assign(c, { minutes: num('#cM', 5, 100, 50), n: num('#cN', 1, 60, 25), think: +$('#cK').value, level: $('#cL').value, fig: !!$('#cF').value, maxEssay: num('#cE', 0, 15, 2), types: $$('[data-ty]').filter(x => x.checked).map(x => x.dataset.ty) });
      if (c.maxEssay) c.types.push('essay');
      c.total = Math.max(c.n, num('#cP', 5, 200, 100));
      const p = plan();
      $('#cKo').textContent = c.think + '%'; $('#mk').disabled = !p.items.length;
      $('#info').innerHTML = planHtml(p);
      save();
    };
    main.oninput = main.onchange = read; read();
    $$('[data-all]').forEach(b => b.onclick = () => { const l = $$(`[data-u^="${b.dataset.all}-"]`), on = !l.every(x => x.checked); l.forEach(x => x.checked = on); read(); });
    $('#mk').onclick = () => {
      if (t.items.length && !confirm(graded() ? '採点の記録もふくめて、いまのテストを作り直します。よいですか？' : 'いまの問題を消して、作り直します。よいですか？')) return;
      const r = plan();
      t.items = r.items; t.rows = []; TM.setPoints(t.items, c.total); save(); main.oninput = main.onchange = null; go('edit');
      if (r.short) toast(`条件に合う問題が足りず、${r.items.length}問になりました。単元や形式を増やすと、もっと選べます。`);
    };
  }

  // ---------- 2 問題を整える ----------
  const qBody = it => `<p>${br(qText(it))}</p>${figOf(it) ? `<div class="fig">${TM.figHtml(it)}</div>` : ''}` + (it.t === 'choice' ? (it.fix ? `<p class="ok">正解：${KANA[it.ans]}</p>` : `<ul class="o">${it.opts.map((o, i) => `<li class="${i === it.ans ? 'ok' : ''}">${KANA[i]}　${esc(o)}${i === it.ans ? '（正解）' : ''}</li>`).join('')}</ul>`) : `<p class="ok">${it.t === 'essay' ? '解答例' : '正解'}：${br(it.a)}${esc(it.unit || '')}</p>`);
  const tags = q => `<span class="tag t${q.k}">${VIEW[q.k]}</span> <span class="tag">${TYPE[q.t]}</span> <span class="tag">${'★'.repeat(q.d)}</span>`;
  // 同じ問題を、ほかの形（選択式、語句、記述）に変えるボタンの名前
  const formName = it => { const q = BANK.find(x => x.id === it.id), f = q && TM.altForm(q); return !f ? '' : it.form ? (q.t === 'choice' ? '選択式に戻す' : '書かせる形に戻す') : { pick: '選択式にする', write: '語句を書かせる', why: '記述にする' }[f]; };
  function vEdit() {
    main.oninput = main.onchange = null;
    const t = T(), y = window.scrollY, tt = TM.totals(t.items), off = tt.all !== t.cfg.total;
    main.innerHTML = `<div class="bar row sp"><div><b>${t.items.length}問</b>　合計 <b class="${off ? 'warn' : ''}">${tt.all}点</b>${off ? `<span class="warn">（満点は${t.cfg.total}点の設定です）</span>` : ''}　<span class="sub">知識・技能${tt.知}点／思考・判断・表現${tt.思}点</span></div>
      <div class="row"><button id="fit">配点を${t.cfg.total}点に合わせる</button><button id="figs">${t.items.some(i => i.fig && !i.need && !i.hide) ? '図をすべて外す' : '図をすべて入れる'}</button><button id="add">問題を選んで足す</button><button id="own">自分で問題を作る</button><button class="pri" id="nx">印刷・フォームへ</button></div></div>` +
      TM.groups(t.items).map(gp => `<h2 class="gh">大問${gp.no}　${esc(gp.name)}</h2>` + gp.list.map((it, i) => `<article class="q" data-q="${it.uid}"><div class="row sp"><div><b>(${i + 1})</b> ${tags(it)}</div></div>${qBody(it)}
      <div class="act"><label>配点 <input type="number" min="1" max="100" value="${it.pts}" data-pts aria-label="配点"></label><button class="sm" data-a="ans">解答を直す</button><button class="sm" data-a="edit">問題を書き直す</button><button class="sm" data-a="swap">ほかの問題に差し替え</button>${it.fig ? (it.need ? '<span class="sub">図が必要な問題</span>' : `<button class="sm" data-a="fig">${it.hide ? '図を入れる' : '図を外す'}</button>`) : ''}${formName(it) ? `<button class="sm" data-a="form">${formName(it)}</button>` : ''}${it.vary ? '<button class="sm" data-a="vary">数値や出題を変える</button>' : ''}<button class="sm" data-a="up" aria-label="上へ"${i ? '' : ' disabled'}>↑</button><button class="sm" data-a="down" aria-label="下へ"${i < gp.list.length - 1 ? '' : ' disabled'}>↓</button><button class="sm" data-a="del">消す</button></div></article>`).join('')).join('');
    window.scrollTo(0, y);
    $('#fit').onclick = () => { TM.setPoints(t.items, Math.max(t.cfg.total, t.items.length)); save(); vEdit(); };
    $('#figs').onclick = () => { const off = t.items.some(i => i.fig && !i.need && !i.hide); t.items.forEach(i => { if (i.fig && !i.need) i.hide = off; }); t.cfg.fig = !off; save(); vEdit(); if (off && t.items.some(i => i.need)) toast('図がないと答えられない問題は、図を残しました。いらないときは「差し替え」てください。'); };
    $('#add').onclick = bankDlg; $('#own').onclick = () => editDlg(null); $('#nx').onclick = () => go('out');
    $$('[data-pts]').forEach(x => x.onchange = () => { const it = t.items.find(i => i.uid === x.closest('[data-q]').dataset.q); it.pts = Math.min(100, Math.max(1, Math.round(+x.value) || 1)); save(); vEdit(); });
    $$('[data-a]').forEach(b => b.onclick = () => {
      const id = b.closest('[data-q]').dataset.q, i = t.items.findIndex(x => x.uid === id), it = t.items[i], a = b.dataset.a;
      const src = BANK.find(q => q.id === it.id), put = n => { n.pts = it.pts; if (n.fig && !n.need && (it.fig ? it.hide : t.cfg.fig === false)) n.hide = true; t.items[i] = n; dropMarks(it.uid); };
      if (a === 'edit') return editDlg(it); if (a === 'ans') return editDlg(it, true);
      if ((a === 'del' || a === 'swap' || a === 'vary' || a === 'form') && t.rows.some(r => r.m[it.uid] != null) && !confirm('この問題の採点の記録も消えます。よいですか？')) return;
      if (a === 'fig') it.hide = !it.hide;
      if (a === 'del') { t.items.splice(i, 1); dropMarks(it.uid); if (!t.items.length) { save(); return go('range'); } }
      if (a === 'vary') { let n, k = 0; do n = TM.make(src, TM.newSeed(), it.form); while (n.q + JSON.stringify([n.fig, n.a]) === it.q + JSON.stringify([it.fig, it.a]) && ++k < 30); put(n); }
      if (a === 'form') {
        const key = x => JSON.stringify([x.q, x.opts, x.a, x.ans, x.ok]);
        if (key(TM.make(src, it.seed, it.form)) !== key(it) && !confirm('先生が書き直した所は、元の文に戻ります。よいですか？')) return;
        put(TM.make(src, it.seed, it.form ? undefined : TM.altForm(src)));
      }
      if (a === 'swap') {
        const used = t.items.map(x => x.id), l = BANK.filter(q => q.u === it.u && !used.includes(q.id) && (t.cfg.fig !== false || !q.need));
        const best = [l.filter(q => q.k === it.k && q.t === it.t), l.filter(q => q.k === it.k), l].find(x => x.length);
        if (!best) return toast('この単元には、もう使っていない問題がありません。');
        const q = best[Math.floor(Math.random() * best.length)]; put(TM.make(q, TM.newSeed()));
        if (q.k !== it.k) toast('同じ観点の問題がないため、別の観点の問題にしました。');
      }
      if (a === 'up' || a === 'down') { const g = t.items.filter(x => x.u === it.u), o = g[g.indexOf(it) + (a === 'up' ? -1 : 1)], j = t.items.indexOf(o); t.items[i] = o; t.items[j] = it; }
      save(); vEdit();
    });
  }
  const dropMarks = u => T().rows.forEach(r => delete r.m[u]);

  function bankDlg() {
    const t = T(), us = [...new Set(BANK.map(q => q.u))]; let fu = t.units.length === 1 ? t.units[0] : '', fk = '', ft = '';
    const samples = {}; BANK.forEach(q => samples[q.id] = TM.make(q, 12345));
    const draw = () => {
      const used = t.items.map(x => x.id), l = BANK.filter(q => (fu ? q.u === fu : (!t.units.length || t.units.includes(q.u))) && (!fk || q.k === fk) && (!ft || q.t === ft));
      const sel = (id, v, all, o) => `<select id="${id}" aria-label="${all}"><option value="">${all}</option>${o.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
      const y = dlg.scrollTop;
      modal(`<div class="row sp"><h2>問題を選んで足す</h2><button data-close>閉じる</button></div><div class="row">${sel('fu', fu, '選んだ範囲すべて', us.map(u => [u, UL[u].name]))}${sel('fk', fk, 'すべての観点', Object.entries(VIEW))}${sel('ft', ft, 'すべての形式', Object.entries(TYPE))}<span class="sub">${l.length}問</span></div>` +
        l.map(q => { const it = samples[q.id], u = used.includes(q.id); return `<div class="li"><div>${tags(q)} <span class="sub">${UL[q.u].name}</span><div class="q" style="border:0;padding:0;margin:0">${qBody(it)}</div></div><button data-add="${q.id}" ${u ? 'disabled' : ''}>${u ? '追加済み' : '足す'}</button></div>`; }).join(''));
      dlg.scrollTop = y;
      $('#fu').onchange = e => { fu = e.target.value; draw(); }; $('#fk').onchange = e => { fk = e.target.value; draw(); }; $('#ft').onchange = e => { ft = e.target.value; draw(); };
      $$('[data-add]', dlg).forEach(b => b.onclick = () => { const q = BANK.find(x => x.id === b.dataset.add), it = samples[q.id]; if (t.cfg.fig === false && it.fig && !it.need) it.hide = true; it.uid = TM.uid(); it.pts = { choice: 3, word: 3, calc: 4, essay: 7 }[q.t]; t.items.push(it); samples[q.id] = TM.make(q, 12345); save(); vEdit(); draw(); });
    };
    draw();
  }

  function editDlg(it, only, back) { // only：解答だけを直す　back：直したあとに戻る画面
    const isNew = !it, t = T(), opened = t.id, w = it ? JSON.parse(JSON.stringify(it)) : { uid: TM.uid(), id: 'own', u: t.units[0] || BANK[0].u, k: '知', d: 2, t: 'choice', q: '', opts: ['', '', '', ''], ans: 0, pts: 3, ex: '', fig: null };
    const q0 = qText(w); w.q = q0; let wr = [];
    const draw = () => {
      const ch = w.t === 'choice';
      modal(`<h2>${isNew ? '自分で問題を作る' : only ? '解答を直す' : '問題を書き直す'}</h2>${only ? `<div class="q"><p>${br(q0)}</p>${figOf(w) ? `<div class="fig">${TM.figHtml(w)}</div>` : ''}</div>` : ''}<div class="f">
      ${isNew ? `<label for="eu">単元</label><select id="eu">${Object.values(UL).map(u => `<option value="${u.id}"${u.id === w.u ? ' selected' : ''}>${u.part}：${u.name}</option>`).join('')}</select><label for="et">形式</label><select id="et">${Object.entries(TYPE).map(([a, b]) => `<option value="${a}"${a === w.t ? ' selected' : ''}>${b}</option>`).join('')}</select>` : ''}
      ${only ? '' : `<label for="ek">観点</label><select id="ek">${Object.entries(VIEW).map(([a, b]) => `<option value="${a}"${a === w.k ? ' selected' : ''}>${b}</option>`).join('')}</select>
      <label for="eq">問題文</label><textarea id="eq" rows="4">${esc(w.q)}</textarea>`}
      ${ch ? (w.fix ? `<span>正解の記号</span><select id="ef">${w.opts.map((o, i) => `<option value="${i}"${i === w.ans ? ' selected' : ''}>${o}</option>`).join('')}</select>` : w.opts.map((o, i) => `<label><input type="radio" name="ea" value="${i}"${i === w.ans ? ' checked' : ''}> ${KANA[i]} が正解</label><input type="text" data-o="${i}" value="${esc(o)}" aria-label="選択肢${KANA[i]}">`).join('')) :
        `<label for="ea">${w.t === 'essay' ? '解答例' : '正解'}</label><textarea id="ea" rows="${w.t === 'essay' ? 3 : 1}">${esc(w.a || '')}</textarea>${w.t === 'calc' ? `<label for="eun">単位</label><input type="text" id="eun" value="${esc(w.unit || '')}">` : ''}${w.t !== 'essay' ? `<label for="eok">別解（任意）</label><div><input type="text" id="eok" value="${esc((w.ok || []).join('、'))}"><div class="sub">2つ以上あるときは「、」で区切ってください。</div></div><span>まちがいの選択肢<br><small>（任意）</small></span><div>${[0, 1, 2].map(i => `<input type="text" data-w="${i}" value="${esc((w.c || [])[i + 1] || '')}" aria-label="まちがいの選択肢${i + 1}" style="margin-bottom:6px">`).join('')}<div class="sub">Googleフォームで4択に直すときに使います。紙のテストには出ません。</div></div>` : ''}${w.t === 'essay' ? `<label for="er">採点の目安</label><textarea id="er" rows="2">${esc(w.rub || '')}</textarea><label for="el">解答欄の行数</label><input type="number" id="el" min="1" max="12" value="${w.lines || 3}">` : ''}`}
      <label for="ex">解説（任意）</label><textarea id="ex" rows="2">${esc(w.ex || '')}</textarea>
      ${only ? '' : `<span>図（任意）</span><div>${w.fig ? `<div class="q" style="padding:6px"><div class="fig">${TM.figHtml(w)}</div></div><button id="fd" class="sm">図をはずす</button> ` : ''}<input type="file" id="ff" accept="image/png,image/jpeg,image/webp" aria-label="図の画像を選ぶ"><div class="sub">教科書やほかの人の図を使うときは、著作権に注意してください。</div></div>`}</div>
      ${ch && t.cfg.two && !w.fix ? '<p class="sub">選択肢の並びはA版のものです。B版の記号は自動で合わせます。</p>' : ''}<p class="warn" id="em"></p><div class="row"><button class="pri" id="es">${isNew ? 'テストに足す' : only ? 'この解答にする' : '書き直す'}</button><button data-close>やめる</button></div>`);
      if (!only && w.fig && !w.fig.img && !isNew && it.vary) $('#em').textContent = '図の中の数値は変わりません。数値を変えるときは「数値や出題を変える」を使うか、図をはずしてください。';
      const read = () => {
        if (!only) { w.k = $('#ek').value; w.q = $('#eq').value.trim(); } w.ex = $('#ex').value.trim(); if (isNew) w.u = $('#eu').value;
        if (ch) { if (w.fix) w.ans = +$('#ef').value; else { w.opts = $$('[data-o]', dlg).map(x => x.value.trim()); w.ans = +($('[name=ea]:checked', dlg) || { value: 0 }).value; } }
        else { w.a = $('#ea').value.trim(); if (w.t === 'calc') w.unit = $('#eun').value.trim(); if (w.t !== 'essay') { w.ok = $('#eok').value.split(/[、,，]/).map(x => x.trim()).filter(Boolean); wr = $$('[data-w]', dlg).map(x => x.value.trim()); w.c = [w.a + (w.unit || '')].concat(wr); } if (w.t === 'essay') { w.rub = $('#er').value.trim(); w.lines = Math.min(12, Math.max(1, Math.round(+$('#el').value) || 3)); } }
      };
      if (isNew) $('#et').onchange = e => { read(); w.t = e.target.value; if (w.t === 'choice') { w.opts = ['', '', '', '']; w.ans = 0; } draw(); };
      if ($('#fd')) $('#fd').onclick = () => { read(); w.fig = null; delete w.need; delete w.hide; draw(); };
      if ($('#ff')) $('#ff').onchange = async e => { read(); try { w.fig = { img: await shrink(e.target.files[0]) }; delete w.hide; delete w.nq; draw(); } catch (x) { $('#em').textContent = '画像を読み込めませんでした。PNGかJPEGの画像を選んでください。'; } };
      $('#es').onclick = () => {
        read(); const bad = m => { $('#em').textContent = m; };
        if (T().id !== opened) return dlg.close();
        if (!w.q) return bad('問題文を入れてください。');
        if (ch && !w.fix) { const right = w.opts[w.ans], o = w.opts.filter(Boolean); if (!right) return bad('正解にした選択肢に、文を入れてください。'); if (o.length < 2) return bad('選択肢を2つ以上入れてください。'); if (new Set(o).size < o.length) return bad('同じ選択肢があります。'); w.opts = o; w.ans = o.indexOf(right); }
        if (!ch && !w.a) return bad('正解を入れてください。');
        if (w.t === 'word' || w.t === 'calc') { // 4択に直すための選択肢は、まちがいが1つもなければ使わない
          const l = wr.filter(Boolean), all = [w.a + (w.unit || '')].concat(l);
          if (new Set(all).size < all.length) return bad('正解と同じものや、重なっているものが「まちがいの選択肢」にあります。別のものに直してください。');
          if (l.length) w.c = all; else delete w.c;
        }
        if (!isNew) { if (w.q === q0 && w.fig) w.q = it.q; else delete w.nq; }
        if (isNew) t.items.push(w); else t.items[t.items.findIndex(x => x.uid === it.uid)] = w;
        save(); dlg.close(); (back || vEdit)(); if (!isNew && t.rows.some(r => r.m[it.uid] != null)) toast('採点の記録はそのまま残っています。○×を見直してください。');
      };
    };
    draw();
  }
  async function shrink(file) {
    const u = URL.createObjectURL(file);
    try { const im = await loadImg(u), k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.85); } finally { URL.revokeObjectURL(u); }
  }
  const loadImg = src => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });
  async function pictures(items) {
    const out = {};
    for (const it of items) if (figOf(it)) {
      const im = await loadImg(it.fig.img || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TM_FIG(it.fig))), k = it.fig.img ? 1 : 2, c = document.createElement('canvas');
      c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const b64 = c.toDataURL('image/png').split(',')[1]; out[it.uid] = { b64, png: Uint8Array.from(atob(b64), x => x.charCodeAt(0)), w: im.width, h: im.height };
    }
    return out;
  }

  // ---------- 3 印刷・フォーム ----------
  const NAMES = { q: '問題用紙', a: '解答用紙', k: '模範解答' };
  const sheet = (k, v) => `<div class="sheet ${T().cfg.paper === 'B4L' ? (k === 'q' ? 'L' : 'B4') : T().cfg.paper}">${k === 'q' ? TM.questionHtml(T(), v) : TM.answerHtml(T(), v, k === 'k')}</div>`;
  function vOut() {
    main.oninput = main.onchange = null;
    const t = T(), c = t.cfg; if (!c.two) ver = 'A';
    main.innerHTML = `<div class="two"><section class="card"><h2>紙で配る</h2><div class="f">
      <label for="oN">生徒への注意書き</label><textarea id="oN" rows="2">${esc(t.note)}</textarea>
      <label for="oP">用紙の大きさ</label><select id="oP"><option value="B4L">B4 横・2段（紙の枚数が少ない）</option><option value="B4">B4 縦</option><option value="A4">A4 縦</option></select>
      <span>A版・B版</span><label><input type="checkbox" id="o2"${c.two ? ' checked' : ''}> 選択肢の順番だけが違うB版も作る</label></div>
      <p class="row" style="margin-top:14px"><button class="pri" id="pAll">3種類をまとめて印刷</button><button id="pOne">表示中の用紙だけ印刷</button><button id="wd">表示中の用紙をWordで保存</button></p>
      <p class="sub">印刷画面で「ヘッダーとフッター」を外すと、日付やファイル名が入りません。「PDFに保存」も選べます。</p></section>
      <section class="card"><h2>Googleフォームで配る</h2><label><input type="checkbox" id="oC"${c.toChoice ? ' checked' : ''}> 語句・計算の問題を4択に直して、自動採点できるようにする</label>
      <p class="sub">外した場合、語句・計算は先生がフォームの画面で採点します。記述はどちらの場合も先生が採点します。</p>
      ${formUrl() ? `<p><button class="pri big" id="g1">フォームを作る（URLが出ます）</button></p><p class="sub">Googleの画面が開きます。初めてのときは許可を求められます。許可したら、この画面に戻って、もう一度押してください。</p><p class="row"><button class="sm" id="gp">貼り付けて作る方法を見る</button>${myUrl() ? '<button class="sm" id="gz">登録したURLを消す</button>' : ''}</p>` : `<p style="margin-top:14px"><b>どちらでも、同じフォームができます。違うのは、2回目からの手間です。</b></p><div class="choice2"><div class="rec"><b>これから何回も作る先生（おすすめ）</b><div class="flow"><span class="when">1回目</span><span class="st hv">Googleで設定</span><i aria-hidden="true">→</i><span class="st bt">ボタンを押す</span><i aria-hidden="true">→</i><span class="st ur">URLが出る</span></div><div class="flow"><span class="when">2回目から</span><span class="st bt">ボタンを押す</span><i aria-hidden="true">→</i><span class="st ur">URLが出る</span></div><p class="sub">設定は最初の1回だけです。</p><button class="pri" id="gu">最初の設定を始める</button></div><div><b>今回だけ作る先生</b><div class="flow"><span class="when">1回目</span><span class="st hv">プログラムを貼り付ける</span><i aria-hidden="true">→</i><span class="st ur">URLが出る</span></div><div class="flow"><span class="when">2回目から</span><span class="st hv">プログラムを貼り付ける</span><i aria-hidden="true">→</i><span class="st ur">URLが出る</span></div><p class="sub">設定はいりませんが、作るたびに貼り付けます。</p><button id="gp">今回だけ作る</button></div></div><p class="sub">1回目の手間は、どちらもほぼ同じです。迷ったら「おすすめ」を選んでください。</p>`}</section></div>
      <section class="card"><div class="row sp"><div class="row" role="group" aria-label="表示する用紙">${Object.entries(NAMES).map(([k, n]) => `<button data-k="${k}" class="${k === kind ? 'pri' : ''}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div>${c.two ? `<div class="row">${['A', 'B'].map(v => `<button data-v="${v}" class="${v === ver ? 'pri' : ''}" aria-pressed="${v === ver}">${v}版</button>`).join('')}</div>` : ''}</div><div class="pv" style="margin-top:12px" tabindex="0" aria-label="用紙の見本">${sheet(kind, ver)}</div></section>`;
    if (kind === 'k') { // 模範解答は、押すとその場で直せる
      $('.pv').insertAdjacentHTML('beforebegin', '<p class="tip"><b>解答は直せます。</b>直したい解答や、下の表の解説を押してください。</p>');
      $$('.pv [data-it]').forEach(x => { const f = () => { const y = window.scrollY; editDlg(t.items.find(i => i.uid === x.dataset.it), true, () => { vOut(); window.scrollTo(0, y); }); }; x.tabIndex = 0; x.setAttribute('role', 'button'); x.onclick = f; x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    }
    $('#oP').value = c.paper;
    $('#oN').onchange = e => { t.note = e.target.value; save(); vOut(); }; $('#oP').onchange = e => { c.paper = e.target.value; save(); vOut(); };
    $('#o2').onchange = e => { c.two = e.target.checked; save(); vOut(); }; $('#oC').onchange = e => { c.toChoice = e.target.checked; save(); };
    $$('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; vOut(); }); $$('[data-v]').forEach(b => b.onclick = () => { ver = b.dataset.v; vOut(); });
    const pr = list => { $('#pageSize').textContent = `@page{size:${c.paper === 'A4' ? 'A4' : '257mm 364mm'};margin:13mm 14mm}@page yoko{size:364mm 257mm;margin:12mm 14mm}`; $('#print').innerHTML = list.map(x => sheet(x[0], x[1])).join(''); const ti = document.title; document.title = t.title; window.print(); document.title = ti; };
    $('#pOne').onclick = () => pr([[kind, ver]]); $('#pAll').onclick = () => pr((c.two ? ['A', 'B'] : ['A']).flatMap(v => ['q', 'a', 'k'].map(k => [k, v])));
    $('#wd').onclick = async () => { try { const k = kind, v = ver, p = k === 'q' ? await pictures(t.items) : {}; download(`${t.title}${c.two ? '_' + v : ''}_${NAMES[k]}.docx`, TM.docx(t, v, k, p), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); toast('Wordファイルを保存しました。'); } catch (e) { toast('Wordファイルを作れませんでした。'); } };
    if ($('#gp')) $('#gp').onclick = async () => { const d = await formPack(); if (d) showGuide('paste', TM.gas(d)); };
    if ($('#gu')) $('#gu').onclick = () => showGuide('setup', TM.SERVER);
    if ($('#gz')) $('#gz').onclick = () => { if (confirm('登録したURLを消します。よいですか？')) { try { localStorage.removeItem(FKEY); } catch (e) { /* 保存がないとき */ } vOut(); } };
    if ($('#g1')) $('#g1').onclick = async () => {
      // 押した直後に画面を開いておく（あとから開くと、ブラウザに止められることがあるため）
      const w = window.open('', 'tmform'), d = await formPack(); if (!d) { if (w) w.close(); return; }
      if (!w) return toast('新しい画面を開けませんでした。ブラウザの「ポップアップ」を許可してください。');
      // 見えない別枠の中から送る。このページのフォームで送ると、先生のURLがアクセス解析に記録されてしまうため
      const fr = document.createElement('iframe'); fr.hidden = true; document.body.append(fr); const x = fr.contentDocument;
      const f = x.createElement('form'); f.method = 'POST'; f.action = formUrl(); f.target = 'tmform'; const i = x.createElement('input'); i.type = 'hidden'; i.name = 'data'; i.value = JSON.stringify(d); f.append(i); x.body.append(f); f.submit(); setTimeout(() => fr.remove(), 5000);
    };
  }
  const FKEY = 'gijutsu-form-app';
  const myUrl = () => { try { const u = localStorage.getItem(FKEY) || ''; return TM_GUIDE.okUrl(u) ? u : ''; } catch (e) { return ''; } };
  const formUrl = () => myUrl() || (TM_GUIDE.okUrl(window.TM_FORM_APP || '') ? window.TM_FORM_APP : '');
  async function formPack() {
    const t = T(), v = ver;
    try { const p = await pictures(t.items), b = {}; Object.keys(p).forEach(k => b[k] = p[k].b64); return TM.formData(t, v, t.cfg.toChoice, b); } catch (e) { toast('フォーム用のデータを作れませんでした。'); return null; }
  }
  function showGuide(k, code) {
    modal(`<div class="row sp"><h2>${k === 'setup' ? '最初の設定（1回だけ）' : '今回だけ作る'}</h2><button data-close>閉じる</button></div><div id="gd"></div><details class="sub" style="margin-top:10px"><summary>うまくいかないとき</summary><p>絵は略図です。ボタンの言葉や場所は、Googleの変更で少し違うことがあります。</p><p>学校のアカウントでは、管理者の設定で使えないことがあります。そのときは、情報担当の先生に確認してください。</p><p>プログラムがするのは、新しいフォームを作ることと、作ったフォームの公開を切りかえることだけです。${k === 'paste' ? '正解も入っているので、生徒には渡さないでください。' : ''}</p></details>`);
    const p = TM_GUIDE.guide($('#gd'), k, code, u => { try { localStorage.setItem(FKEY, u); } catch (e) { return toast('登録できませんでした。'); } dlg.close(); vOut(); toast('準備ができました。「フォームを作る」を押すと、URLが出ます。'); });
    dlg.addEventListener('close', p.stop, { once: true });
  }

  // ---------- 4 採点 ----------
  function vGrade() {
    main.oninput = main.onchange = null;
    const t = T(), f = TM.flat(t.items), tt = TM.totals(t.items);
    if (!t.rows.length) {
      main.innerHTML = `<section class="card"><h2>紙のテストを採点する</h2><p>生徒の人数を入れてください。○×を押していくと、合計と観点別の点数、問題ごとの正答率が出ます。</p><p class="row"><label>人数 <input type="number" id="gn" min="1" max="200" value="35"></label><button class="pri" id="gs">採点を始める</button></p><p class="sub">採点の記録は、このパソコンのこのブラウザの中だけに保存されます。どこにも送信しません。</p></section>`;
      $('#gs').onclick = () => { const n = Math.min(200, Math.max(1, Math.round(+$('#gn').value) || 35)); t.rows = Array.from({ length: n }, () => ({ name: '', m: {} })); save(); vGrade(); }; return;
    }
    const cellH = (x, r, i) => { const m = r.m[x.it.uid]; return x.it.t === 'essay' ? `<select data-e="${i}|${x.it.uid}" aria-label="${i + 1}番 ${x.label}"><option value="">−</option>${Array.from({ length: x.it.pts + 1 }, (_, k) => `<option${TM.mark(x.it, m) === k ? ' selected' : ''}>${k}</option>`).join('')}</select>` : `<button data-c="${i}|${x.it.uid}" class="${m === 'o' ? 'mo' : m === 'x' ? 'mx' : ''}" aria-label="${i + 1}番 ${x.label} ${m === 'o' ? '正解' : m === 'x' ? '不正解' : '未採点'}">${m === 'o' ? '○' : m === 'x' ? '×' : '−'}</button>`; };
    main.innerHTML = `<div class="row sp" style="margin-bottom:10px"><div><h2 style="margin:0">採点</h2><span class="sub">押すたびに − → ○ → × と変わります。まちがいだけ × にして「残りを○」を押すと速く進みます。記述は点数を選びます。</span></div><div class="row"><button id="gc">1人増やす</button><button id="gx">Excelで開ける形（CSV）で保存</button><button id="gd">記録を消す</button></div></div>
      <div class="gt"><table><thead><tr><th class="st">番号</th><th>氏名（任意）</th>${f.map(x => `<th title="${esc(x.it.q)}">${x.label}<br><small>${x.it.k}${x.it.pts}${x.it.t === 'essay' ? '' : ' ' + esc(TM.ansText(x.it, 'A').slice(0, 8))}</small></th>`).join('')}<th></th><th>知<br><small>／${tt.知}</small></th><th>思<br><small>／${tt.思}</small></th><th>合計<br><small>／${tt.all}</small></th></tr></thead>
      <tbody>${t.rows.map((r, i) => `<tr data-r="${i}"><th class="st">${i + 1}</th><td><input type="text" data-n="${i}" value="${esc(r.name)}" aria-label="${i + 1}番の氏名"></td>${f.map(x => `<td>${cellH(x, r, i)}</td>`).join('')}<td><button class="sm" style="width:auto;padding:2px 8px" data-rest="${i}">残りを○</button></td><td data-s="知"></td><td data-s="思"></td><td data-s="all"></td></tr>`).join('')}</tbody>
      <tfoot><tr><th class="st"></th><th>正答率・得点率</th>${f.map(x => `<td data-p="${x.it.uid}"></td>`).join('')}<th>平均</th><td data-m="知"></td><td data-m="思"></td><td data-m="all"></td></tr></tfoot></table></div><p class="sub" id="gi"></p>${t.cfg.two ? '<p class="sub">見出しの記号はA版の正解です。B版は、B版の模範解答を見て○×をつけてください（問題の番号は同じです）。</p>' : ''}`;
    const sum = () => {
      const done = [];
      t.rows.forEach((r, i) => { const s = TM.scoreRow(t.items, r.m), tr = $(`[data-r="${i}"]`); if (s.done) done.push(s); ['知', '思', 'all'].forEach(k => $(`[data-s="${k}"]`, tr).innerHTML = s.n ? (k === 'all' ? `<b>${s[k]}</b>${s.done ? '' : '<small class="warn"> 途中</small>'}` : s[k]) : ''); });
      f.forEach(x => { const l = t.rows.map(r => TM.mark(x.it, r.m[x.it.uid])).filter(v => v != null); $(`[data-p="${x.it.uid}"]`).textContent = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length / x.it.pts * 100) + '%' : ''; });
      ['知', '思', 'all'].forEach(k => $(`[data-m="${k}"]`).textContent = done.length ? (done.reduce((a, s) => a + s[k], 0) / done.length).toFixed(1) : '');
      $('#gi').textContent = `採点が終わった人：${done.length}／${t.rows.length}人。平均は、採点が終わった人だけで計算しています。欠席の人は「−」のままにしてください。`;
    };
    const paint = b => { const [i, u] = b.dataset.c.split('|'), m = t.rows[i].m[u]; b.className = m === 'o' ? 'mo' : m === 'x' ? 'mx' : ''; b.textContent = m === 'o' ? '○' : m === 'x' ? '×' : '−'; b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/\S+$/, m === 'o' ? '正解' : m === 'x' ? '不正解' : '未採点')); };
    $$('[data-c]').forEach(b => b.onclick = () => { const [i, u] = b.dataset.c.split('|'), m = t.rows[i].m; if (!m[u]) m[u] = 'o'; else if (m[u] === 'o') m[u] = 'x'; else delete m[u]; paint(b); save(); sum(); });
    $$('[data-e]').forEach(s => s.onchange = () => { const [i, u] = s.dataset.e.split('|'); if (s.value === '') delete t.rows[i].m[u]; else t.rows[i].m[u] = +s.value; save(); sum(); });
    $$('[data-n]').forEach(x => x.onchange = () => { t.rows[x.dataset.n].name = x.value.trim(); save(); });
    $$('[data-rest]').forEach(b => b.onclick = () => { const i = b.dataset.rest; f.forEach(x => { if (x.it.t !== 'essay' && !t.rows[i].m[x.it.uid]) t.rows[i].m[x.it.uid] = 'o'; }); $$('[data-c]', $(`[data-r="${i}"]`)).forEach(paint); save(); sum(); });
    $('#gc').onclick = () => { t.rows.push({ name: '', m: {} }); save(); vGrade(); };
    $('#gx').onclick = () => download(`${t.title}_採点.csv`, TM.csv(t, t.rows), 'text/csv');
    $('#gd').onclick = () => { if (confirm('このテストの採点の記録（氏名と点数）をすべて消します。元に戻せません。よいですか？')) { t.rows = []; save(); vGrade(); } };
    sum();
  }

  // ---------- 保存したテスト ----------
  function libDlg() {
    const l = Object.values(db.tests).sort((a, b) => b.at - a.at);
    modal(`<div class="row sp"><h2>保存したテスト</h2><button data-close>閉じる</button></div><p class="sub">テストは、このブラウザの中に自動で保存されます。別のパソコンで使うときや、控えを残すときは、ファイルに書き出してください。</p><p class="row"><button class="pri" id="ln">新しいテストを作る</button><label class="row">ファイルから読み込む <input type="file" id="li" accept=".json,application/json"></label></p>` +
      l.map(t => `<div class="li" data-t="${t.id}"><div><b>${esc(t.title)}</b>${t.id === db.cur ? ' <span class="tag">いま開いている</span>' : ''}<br><span class="sub">${t.items.length}問・${new Date(t.at).toLocaleString('ja-JP')}${t.rows.length ? '・採点の記録あり' : ''}</span></div><button data-l="open">開く</button><button data-l="copy">写しを作る</button><button data-l="exp">書き出す</button><button data-l="del">消す</button></div>`).join(''));
    const open = id => { db.cur = id; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('保存できませんでした。'); } dlg.close(); go(T().items.length ? 'edit' : 'range'); };
    $('#ln').onclick = () => { const t = blank(); db.tests[t.id] = t; open(t.id); };
    $('#li').onchange = async e => {
      try { const x = clean(JSON.parse(await e.target.files[0].text())); db.tests[x.id] = x; open(x.id); toast('読み込みました。'); } catch (err) { toast('このファイルは読み込めませんでした。このアプリで書き出したファイルを選んでください。'); }
    };
    $$('[data-l]', dlg).forEach(b => b.onclick = () => {
      const id = b.closest('[data-t]').dataset.t, t = db.tests[id], a = b.dataset.l;
      if (a === 'open') open(id);
      if (a === 'copy') { const n = JSON.parse(JSON.stringify(t)); n.id = TM.uid(); n.title += '（写し）'; n.rows = []; n.at = Date.now(); db.tests[n.id] = n; open(n.id); }
      if (a === 'exp') { const n = JSON.parse(JSON.stringify(t)); n.rows = []; download(`${t.title}.json`, JSON.stringify({ app: KEY, test: n }), 'application/json'); toast('書き出しました。氏名と点数は入っていません。'); }
      if (a === 'del' && confirm(`「${t.title}」を消します。採点の記録も消え、元に戻せません。よいですか？`)) { delete db.tests[id]; if (db.cur === id) { const n = Object.values(db.tests)[0] || blank(); db.tests[n.id] = n; db.cur = n.id; go('range'); } try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* 次の保存で書く */ } libDlg(); }
    });
  }
  // 読み込んだファイルは、決まった形だけを受け取る
  function clean(o) {
    if (!o || o.app !== KEY || !o.test || !Array.isArray(o.test.items)) throw new Error('形式');
    const s = (v, d) => typeof v === 'string' ? v : (d || ''), n = (v, lo, hi, d) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d, x = o.test, b = blank(), c = x.cfg || {};
    b.title = s(x.title, b.title); b.note = s(x.note); b.units = (Array.isArray(x.units) ? x.units : []).filter(u => UL[u]);
    Object.assign(b.cfg, { minutes: n(c.minutes, 5, 100, 50), total: n(c.total, 5, 200, 100), n: n(c.n, 1, 60, 25), think: n(c.think, 0, 100, 35), level: ['easy', 'std', 'hard'].includes(c.level) ? c.level : 'std', maxEssay: n(c.maxEssay, 0, 10, 2), fig: c.fig !== false, types: Object.keys(TYPE).filter(k => (c.types || []).includes(k)), paper: ['B4', 'B4L'].includes(c.paper) ? c.paper : 'A4', two: !!c.two, toChoice: c.toChoice !== false });
    b.items = x.items.map(i => {
      if (!TYPE[i.t] || !VIEW[i.k] || !UL[i.u]) throw new Error('問題');
      const src = BANK.find(q => q.id === i.id), r = { uid: TM.uid(), id: src ? src.id : 'own', u: i.u, k: i.k, t: i.t, d: n(i.d, 1, 3, 2), pts: n(i.pts, 1, 100, 2), q: s(i.q), ex: s(i.ex), vary: !!(src && src.g), fig: null };
      if (i.nq) r.nq = s(i.nq); if (i.need) r.need = true; if (i.hide) r.hide = true;
      if (i.fig) { if (typeof i.fig.img === 'string') { if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(i.fig.img)) throw new Error('図'); r.fig = { img: i.fig.img }; } else { const f = { n: i.fig.n, p: i.fig.p || {} }; if (!TM_FIG_NAMES.includes(f.n) || /[<>&"']/.test(JSON.stringify(Object.values(f.p).flat()).replace(/"/g, ''))) throw new Error('図'); TM_FIG(f); r.fig = f; } }
      if (i.t === 'choice') { if (!Array.isArray(i.opts) || i.opts.length < 2 || i.opts.length > 8) throw new Error('選択肢'); r.opts = i.opts.map(v => s(v)); r.ans = n(i.ans, 0, r.opts.length - 1, 0); if (i.fix) r.fix = true; }
      else { r.a = s(i.a); r.ok = (Array.isArray(i.ok) ? i.ok : []).map(v => s(v)); if (i.unit) r.unit = s(i.unit); if (Array.isArray(i.c)) r.c = i.c.map(v => s(v)); if (i.t === 'essay') { r.lines = n(i.lines, 1, 12, 3); r.rub = s(i.rub); } }
      return r;
    });
    return b;
  }
  $$('#tabs button').forEach(b => b.onclick = () => go(b.dataset.tab)); $('#btnLib').onclick = libDlg;
  go(T().items.length ? 'edit' : 'range');
})();
