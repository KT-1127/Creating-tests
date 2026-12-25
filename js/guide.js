/* Googleフォームを作る手順の、動く説明。案内役はチャッピー（口の形は変えない）。画面の絵は略図。 */
(function (g) {
  'use strict';
  const { esc } = TM;
  // ---------- チャッピー（KT-Tech-Lab 共通の部品を、React を使わない形にしたもの） ----------
  const P = { tail: [566, 298, 377, 572], apple: [759, 86, 198, 249], body: [212, 595, 437, 378], patch: [499, 623, 119, 253], armR: [557, 622, 127, 241], earL: [164, 57, 218, 251], earR: [558, 60, 175, 250], head: [141, 179, 619, 462] };
  const EYES = [[296.2, 409.5, 27, 46.6, 3.6, 288.5, 384, 7.5, 10], [544.5, 417.1, 28, 46, 3.1, 536, 391, 6.2, 7.8]];
  const im = k => { const [x, y, w, h] = P[k]; return `<image href="img/chappy/${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; };
  function chappy(mood) {
    const eyes = EYES.map(e => mood === 'happy' ? `<path d="M${e[0] - 25},${e[1] + 10} Q${e[0]},${e[1] - 40} ${e[0] + 25},${e[1] + 10}" fill="none" stroke="#3AB7C2" stroke-width="14" stroke-linecap="round"/>` : `<g transform="rotate(${e[4]} ${e[0]} ${e[1]})"><ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}" fill="url(#cpEye)"/><ellipse cx="${e[5]}" cy="${e[6]}" rx="${e[7]}" ry="${e[8]}" transform="rotate(-18 ${e[5]} ${e[6]})" fill="#E8FCFD" opacity=".92"/></g>`).join('');
    return `<svg class="cp cp-${mood || 'normal'}" viewBox="128 46 846 934" aria-hidden="true"><defs><linearGradient id="cpEye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FC5D0"/><stop offset="1" stop-color="#2EA6B3"/></linearGradient><radialGradient id="cpSh"><stop offset="0" stop-color="#1D3A36" stop-opacity=".22"/><stop offset="1" stop-color="#1D3A36" stop-opacity="0"/></radialGradient></defs><ellipse class="cp-shadow" cx="448" cy="966" rx="210" ry="18" fill="url(#cpSh)"/><g class="cp-all"><g class="cp-tail">${im('tail')}<g class="cp-apple">${im('apple')}</g></g>${im('body')}<g class="cp-patch">${im('patch')}</g><g class="cp-armR">${im('armR')}</g><g class="cp-head"><g class="cp-earL">${im('earL')}</g><g class="cp-earR">${im('earR')}</g>${im('head')}<g class="cp-face"><g class="cp-look"><g class="cp-eyes">${eyes}</g></g><g class="cp-mouth"><path d="M367,474 C371,494 383,499 393,498 C405,497 412,490 416,484 C421,491 428,499 440,500 C452,500 464,493 469,474" fill="none" stroke="#3AB7C2" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g></g></g></g></svg>`;
  }
  // ---------- 画面の略図（640×330） ----------
  const T = (x, y, s, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 15}" fill="${o.c || '#1d2b2a'}" text-anchor="${o.a || 'start'}"${o.b ? ' font-weight="bold"' : ''}>${esc(s)}</text>`; };
  const R = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(o && o.r) == null ? 6 : o.r}" fill="${f}" stroke="${(o && o.st) || 'none'}" stroke-width="1.5"/>`;
  const B = (x, y, w, h, s, on) => R(x, y, w, h, on ? '#1a62c5' : '#fff', { st: on ? '#1a62c5' : '#9aa9a7' }) + T(x + w / 2, y + h / 2 + 5.5, s, { a: 'middle', c: on ? '#fff' : '#1d2b2a', b: 1 });
  const win = (addr, body) => R(0, 0, 640, 330, '#fff', { st: '#8a9997', r: 10 }) + R(0, 0, 640, 34, '#e8edec', { r: 10 }) + [18, 36, 54].map(x => `<circle cx="${x}" cy="17" r="5" fill="#b3c0be"/>`).join('') + R(76, 7, 540, 20, '#fff', { r: 10 }) + T(90, 22, addr, { s: 13, c: '#4d5c5a' }) + body;
  const CODE = ['// テスト作成アプリが作ったプログラム', 'var DATA = { … };', '', 'function テストを作る() {', '  …', '}'], SCODE = ['// 「フォームを作る」ボタン用プログラム', 'function doGet() {', '  …', '}', 'function doPost(e) {', '  …'];
  const editor = o => win('script.google.com', T(16, 58, '無題のプロジェクト', { b: 1 }) + R(500, 42, 124, 28, '#1a62c5') + T(562, 61, 'デプロイ ▾', { a: 'middle', c: '#fff', b: 1 }) + `<path d="M0 78 H640 M0 114 H640" stroke="#ccd6d4"/>` +
    R(120, 83, 74, 26, o.saved ? '#fff' : '#fff3cd', { st: '#9aa9a7' }) + `<path d="M130 89 h11 l4 4 v11 h-15 z M133 89 v5 h7 v-5 M133 104 v-6 h9 v6" fill="none" stroke="#1d2b2a" stroke-width="1.6"/>` + T(152, 101, '保存', { s: 14 }) + B(206, 83, 78, 26, '▷ 実行') + (o.fn ? R(300, 83, 170, 26, '#fff', { st: '#9aa9a7' }) + T(310, 101, o.fn + ' ▾', { s: 14 }) : '') +
    R(12, 122, 616, o.log ? 84 : 196, o.sel ? '#cfe0fb' : '#fbfcfc', { st: '#ccd6d4' }) + (o.code || []).slice(0, o.log ? 3 : 7).map((s, i) => T(52, 146 + i * 25, s, { s: 15 }) + T(36, 146 + i * 25, String(i + 1), { s: 13, a: 'end', c: '#8a9997' })).join('') + (o.key ? R(410, 236, 196, 54, '#1d2b2a', { r: 10 }) + T(508, 270, o.key, { a: 'middle', c: '#fff', s: 21, b: 1 }) : '') + (o.log || '') + (o.over || ''));
  const dlg = (title, body) => `<rect x="0" y="34" width="640" height="296" fill="#1d2b2a" opacity=".45"/>` + R(110, 66, 420, 232, '#fff', { r: 12 }) + T(132, 98, title, { s: 18, b: 1 }) + body;
  const EMPTY = ['function myFunction() {', '', '}'];
  const lockScene = (after) => [
    { v: editor({ code: after.code, fn: after.fn, saved: 1, over: dlg('承認が必要です', T(132, 132, 'フォームを作るために、許可が必要です。') + B(390, 246, 120, 34, '権限を確認', 1)) }), to: [450, 264] },
    { v: win('accounts.google.com', T(320, 86, 'アカウントを選択', { a: 'middle', s: 19, b: 1 }) + R(170, 112, 300, 50, '#fff', { st: '#9aa9a7' }) + `<circle cx="198" cy="137" r="14" fill="#8cc3b8"/>` + T(224, 142, '自分の学校のアカウント')), to: [330, 140] }];
  const STEP = {
    copy: { t: 'プログラムをコピーする', say: '下の「プログラムをコピー」を押してね。長い文字がコピーされるけれど、中身は読まなくて大丈夫だよ。', act: 'copy', taps: [{ v: win('テスト作成アプリ', B(200, 140, 240, 54, 'プログラムをコピー', 1)), to: [330, 170] }], end: win('テスト作成アプリ', R(200, 140, 240, 54, '#0b6b5d') + T(320, 173, 'コピーしました', { a: 'middle', c: '#fff', s: 18, b: 1 })) },
    open: { t: 'Googleの画面を開く', say: '下のボタンで「Google Apps Script」を開いてね。Googleが用意している、プログラムを動かす場所だよ。学校のアカウントで入ってね。', act: 'open', taps: [{ v: win('テスト作成アプリ', B(190, 140, 260, 54, 'Googleの画面を開く', 1)), to: [330, 170] }], end: editor({ code: EMPTY, saved: 1, fn: 'myFunction' }) },
    paste: code => ({ t: '全部消して、貼り付ける', say: '白い所を1回クリックしてから、キーボードの「Ctrl」を押したまま「A」。全部選べたら、「Ctrl」を押したまま「V」で貼り付けだよ。', act: 'copy2', taps: [{ v: editor({ code: EMPTY, saved: 1 }), to: [250, 200] }, { v: editor({ code: EMPTY, saved: 1, sel: 1, key: 'Ctrl ＋ A' }), hold: 1500 }, { v: editor({ code, key: 'Ctrl ＋ V' }), hold: 1500 }], end: editor({ code }) }),
    save: (code, fn) => ({ t: '保存する', say: '上にあるフロッピーの形の「保存」を押してね。', taps: [{ v: editor({ code }), to: [160, 98] }], end: editor({ code, saved: 1, fn }) }),
    run: { t: '「実行」を押す', say: '「実行」のとなりが「テストを作る」になっているのを見てから、「実行」を押してね。', taps: [{ v: editor({ code: CODE, saved: 1, fn: 'テストを作る' }), to: [246, 98] }], end: editor({ code: CODE, saved: 1, fn: 'テストを作る', log: R(12, 214, 616, 104, '#f3f6f5', { st: '#ccd6d4' }) + T(26, 238, '実行ログ', { b: 1 }) + T(26, 266, '実行開始') }) },
    warn: { t: '確認の画面が出たら', say: '「確認されていません」と出ることがあるよ。いま自分で貼り付けたプログラムだから出る表示なんだ。「詳細」→「移動」→「許可」の順に押してね。ほかで見つけたプログラムでは、進まないでね。', taps: [
      { v: win('accounts.google.com', T(320, 92, 'このアプリは Google で確認されていません', { a: 'middle', s: 19, b: 1 }) + T(110, 262, '詳細', { c: '#1a62c5', b: 1, s: 17 }) + B(400, 240, 150, 34, '安全なページに戻る')), to: [126, 258] },
      { v: win('accounts.google.com', T(320, 92, 'このアプリは Google で確認されていません', { a: 'middle', s: 19, b: 1 }) + T(110, 160, '詳細を非表示') + T(110, 262, '無題のプロジェクト（安全ではないページ）に移動', { c: '#1a62c5', b: 1 })), to: [220, 258] },
      { v: win('accounts.google.com', T(320, 92, 'アクセスを求めています', { a: 'middle', s: 19, b: 1 }) + R(110, 126, 420, 46, '#f3f6f5') + `<path d="M126 149 l7 7 l12 -14" fill="none" stroke="#1a62c5" stroke-width="3"/>` + T(158, 154, 'Google フォームの作成・編集') + B(290, 240, 110, 36, 'キャンセル') + B(420, 240, 110, 36, '許可', 1)), to: [476, 260] }], end: win('script.google.com', T(320, 180, '許可できました', { a: 'middle', s: 22, b: 1, c: '#0b6b5d' })) },
    log: { t: 'URLが出る', say: '少し待つと、下の「実行ログ」にURLが2つ出るよ。まず「先生用」を開いて、中身を確かめてね。', taps: [{ v: editor({ code: CODE, saved: 1, fn: 'テストを作る', log: R(12, 214, 616, 104, '#f3f6f5', { st: '#ccd6d4' }) + T(26, 238, '実行ログ', { b: 1 }) + T(26, 266, '先生用：') + T(92, 266, 'https://docs.google.com/forms/…/edit', { c: '#1a62c5' }) + T(26, 294, '生徒用：') + T(92, 294, 'https://docs.google.com/forms/…/viewform', { c: '#1a62c5' }) }), to: [230, 262] }], end: win('docs.google.com/forms/…/edit', R(90, 60, 460, 60, '#e2f0ec') + T(112, 97, '技術科 テスト', { s: 21, b: 1 }) + R(90, 134, 460, 70, '#fff', { st: '#ccd6d4' }) + T(112, 164, '(1) 発電機とモータについて…') + `<circle cx="120" cy="186" r="6" fill="none" stroke="#5a6b69"/>`) },
    publish: { t: 'テストの日に「公開」する', say: 'できたフォームは、まだ公開していないよ。テストを始めるときに右上の「公開」を押して、「生徒用」のURLをClassroomなどで配ってね。', taps: [{ v: win('docs.google.com/forms/…/edit', T(20, 62, '技術科 テスト', { b: 1 }) + B(530, 44, 90, 32, '公開', 1) + R(90, 96, 460, 60, '#e2f0ec') + T(112, 133, '技術科 テスト', { s: 21, b: 1 })), to: [580, 64] }], end: win('docs.google.com/forms/…/edit', T(20, 62, '技術科 テスト', { b: 1 }) + R(516, 44, 106, 32, '#0b6b5d') + T(569, 65, '公開済み', { a: 'middle', c: '#fff', b: 1 }) + R(90, 96, 460, 60, '#e2f0ec') + T(112, 133, '技術科 テスト', { s: 21, b: 1 }) + T(112, 205, '生徒用のURLを配れば、テスト開始', { s: 19, b: 1, c: '#0b6b5d' })), mood: 'happy', move: 'is-jump' },
    deploy: { t: '「新しいデプロイ」を選ぶ', say: '右上の青い「デプロイ」を押して、「新しいデプロイ」を選んでね。「デプロイ」は、使えるように置くという意味だよ。', taps: [{ v: editor({ code: SCODE, saved: 1 }), to: [566, 58] }, { v: editor({ code: SCODE, saved: 1, over: R(430, 76, 194, 100, '#fff', { st: '#8a9997' }) + T(448, 106, '新しいデプロイ', { b: 1 }) + T(448, 136, 'デプロイを管理') + T(448, 164, 'デプロイをテスト') }), to: [500, 102] }], end: editor({ code: SCODE, saved: 1, over: dlg('新しいデプロイ', T(132, 136, '種類の選択　⚙')) }) },
    conf: { t: '3か所を選んで「デプロイ」', say: '歯車から「ウェブアプリ」を選んでね。実行するのは「アクセスしているユーザー」、使えるのは「全員」のうち **Googleアカウントを持つ人** の方だよ。学校の中だけで使うなら、学校の名前を選んでね。', taps: [
      { v: editor({ code: SCODE, saved: 1, over: dlg('新しいデプロイ', T(132, 136, '種類の選択') + T(226, 138, '⚙', { s: 22 }) + R(250, 118, 170, 36, '#fff', { st: '#8a9997' }) + T(264, 142, 'ウェブアプリ', { b: 1 })) }), to: [330, 138] },
      { v: editor({ code: SCODE, saved: 1, over: dlg('ウェブアプリ', T(132, 128, '次のユーザーとして実行', { s: 14 }) + R(132, 136, 376, 32, '#fff3cd', { st: '#9aa9a7' }) + T(144, 158, 'ウェブアプリにアクセスしているユーザー ▾') + T(132, 190, 'アクセスできるユーザー', { s: 14 }) + R(132, 198, 376, 32, '#fff', { st: '#9aa9a7' }) + T(144, 220, '自分のみ ▾')) }), to: [320, 154] },
      { v: editor({ code: SCODE, saved: 1, over: dlg('ウェブアプリ', T(132, 128, '次のユーザーとして実行', { s: 14 }) + R(132, 136, 376, 32, '#fff', { st: '#9aa9a7' }) + T(144, 158, 'ウェブアプリにアクセスしているユーザー ▾') + T(132, 190, 'アクセスできるユーザー', { s: 14 }) + R(132, 198, 376, 32, '#fff3cd', { st: '#9aa9a7' }) + T(144, 220, 'Google アカウントを持つ全員 ▾') + B(400, 248, 108, 34, 'デプロイ', 1)) }), to: [460, 266] }], end: editor({ code: SCODE, saved: 1, over: dlg('新しいデプロイ', T(132, 140, '準備しています…')) }) },
    url: { t: 'URLをコピーして、ここに入れる', say: '「ウェブアプリ」のURL（最後が **/exec** のもの）をコピーして、下の欄に貼り付けてね。これで準備は終わり。次からはボタン1つだよ！', act: 'url', taps: [{ v: editor({ code: SCODE, saved: 1, over: dlg('デプロイを更新しました', T(132, 140, 'ウェブアプリ', { b: 1 }) + T(132, 172, 'https://script.google.com/macros/s/…/exec', { c: '#1a62c5' }) + B(132, 192, 96, 32, 'コピー')) }), to: [184, 210] }], end: win('テスト作成アプリ', T(150, 120, 'ウェブアプリのURL') + R(150, 132, 340, 38, '#fff', { st: '#0b6b5d' }) + T(162, 157, 'https://script.google.com/…/exec', { s: 14 }) + B(260, 194, 120, 40, '登録する', 1)), mood: 'happy' }
  };
  const FLOW = {
    paste: [STEP.copy, STEP.open, STEP.paste(CODE), STEP.save(CODE, 'テストを作る'), STEP.run, { t: '許可する（初めてのとき）', say: '初めて使うときだけ、許可を聞かれるよ。「権限を確認」を押して、自分のアカウントを選んでね。', taps: lockScene({ code: CODE, fn: 'テストを作る' }), end: win('accounts.google.com', T(320, 180, 'つぎの確認へ…', { a: 'middle', s: 20 })) }, STEP.warn, STEP.log, STEP.publish],
    setup: [Object.assign({}, STEP.copy, { say: 'この準備は1回だけだよ。まず、下の「プログラムをコピー」を押してね。' }), STEP.open, STEP.paste(SCODE), STEP.save(SCODE), STEP.deploy, STEP.conf, { t: '「アクセスを承認」が出たら', say: '「アクセスを承認」と出たら押して、自分のアカウントを選んでね。「確認されていません」と出たら、「詳細」→「移動」→「許可」だよ。出ないときは、そのまま次へ進んでね。', taps: [{ v: editor({ code: SCODE, saved: 1, over: dlg('新しいデプロイ', T(132, 134, 'データへのアクセスを承認してください。') + B(370, 246, 138, 34, 'アクセスを承認', 1)) }), to: [440, 264] }].concat(lockScene({ code: SCODE })[1], STEP.warn.taps), end: STEP.warn.end }, STEP.url]
  };
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const okUrl = u => /^https:\/\/script\.google\.com\/(a\/(macros\/)?[\w.-]+\/|)?(macros\/)?s\/[\w-]+\/exec$/.test(u);

  /* root に手順を表示する。戻り値の stop() で動きを止める */
  function guide(root, kind, code, onUrl) {
    const steps = FLOW[kind], calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let n = 0, timers = [], paused = false, copied = false;
    const later = (f, ms) => timers.push(setTimeout(f, ms)), clear = () => { timers.forEach(clearTimeout); timers = []; };
    async function copy(b) { let ok = true; try { await navigator.clipboard.writeText(code); } catch (e) { const a = document.createElement('textarea'); a.value = code; root.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } copied = ok; b.textContent = ok ? 'コピーしました' : 'コピーできませんでした。もう一度押してください'; }
    function play() {
      clear(); const s = steps[n], scr = root.querySelector('.gd-scr'), cur = root.querySelector('.gd-cur'), rip = root.querySelector('.gd-rip'), at = p => { cur.style.transform = `translate(${p[0]}px,${p[1]}px)`; };
      const ring = p => `<circle class="gd-ring" cx="${p[0]}" cy="${p[1]}" r="26" fill="none" stroke="#e8590c" stroke-width="4"/>`;
      if (calm || paused) { const l = s.taps.filter(x => x.to).pop() || s.taps[0]; scr.innerHTML = l.v + (l.to ? ring(l.to) : ''); if (l.to) at(l.to); return; }
      let t = 0; cur.style.transition = 'none'; at([590, 300]); void cur.getBoundingClientRect(); cur.style.transition = '';
      s.taps.forEach(x => {
        later(() => { scr.innerHTML = x.v + (x.to ? ring(x.to) : ''); if (x.to) later(() => at(x.to), 500); }, t);
        if (x.to) { later(() => { rip.classList.remove('on'); void rip.getBoundingClientRect(); rip.classList.add('on'); }, t + 1650); t += 2200; } else t += x.hold;
      });
      later(() => { scr.innerHTML = s.end; }, t); later(play, t + 2600);
    }
    function draw() {
      const s = steps[n], last = n === steps.length - 1;
      root.innerHTML = `<div class="gd-stage"><svg viewBox="0 0 640 330" role="img" aria-label="${esc(s.t)}の画面の略図" font-family="'BIZ UDPGothic','Yu Gothic UI','Meiryo',sans-serif"><g class="gd-scr"></g><g class="gd-cur"><circle class="gd-rip" r="20" fill="none" stroke="#e8590c" stroke-width="5"/><path d="M0 0 L0 24 L6 18 L11 28 L16 26 L11 16 L19 16 Z" fill="#fff" stroke="#1d2b2a" stroke-width="2" stroke-linejoin="round"/></g></svg></div>
        <div class="gd-bar"><div class="fig">${chappy(s.mood)}</div><div class="gd-bub" aria-live="polite"><h3>${n + 1}. ${esc(s.t)}</h3><p>${rich(s.say)}</p>${s.act === 'copy' || s.act === 'copy2' ? `<button class="${s.act === 'copy' ? 'pri' : 'sm'}" data-g="copy">${s.act === 'copy' ? 'プログラムをコピー' : 'もう一度コピーする'}</button>` : s.act === 'open' ? '<a class="pri" style="display:inline-block;padding:6px 14px;border-radius:8px;text-decoration:none" href="https://script.google.com/create" target="_blank" rel="noopener">Googleの画面を開く</a>' : s.act === 'url' ? '<div class="row"><input type="text" id="gurl" style="flex:1;min-width:220px" placeholder="https://script.google.com/macros/s/…/exec" aria-label="ウェブアプリのURL"><button class="pri" data-g="url">登録する</button></div><p class="warn" id="gerr"></p>' : ''}</div></div>
        <div class="gd-nav"><button data-g="back"${n ? '' : ' disabled'}>もどる</button><span class="row"><span class="gd-dots" aria-hidden="true">${steps.map((_, i) => `<i class="${i === n ? 'on' : i < n ? 'ok' : ''}"></i>`).join('')}</span><span class="sub">${n + 1}／${steps.length}</span>${calm ? '' : `<button class="sm" data-g="pause">${paused ? '動かす' : '止める'}</button>`}</span>${last ? '<button data-close>終わる</button>' : '<button class="pri" data-g="next">できた。つぎへ</button>'}</div>`;
      const q = k => root.querySelector(`[data-g=${k}]`), on = (k, f) => { if (q(k)) q(k).onclick = f; };
      on('back', () => { n--; draw(); }); on('next', () => { n++; draw(); }); on('pause', () => { paused = !paused; draw(); }); on('copy', e => copy(e.target));
      on('url', () => { const u = root.querySelector('#gurl').value.trim(); if (!okUrl(u)) { root.querySelector('#gerr').textContent = 'このURLは使えません。「https://script.google.com/」で始まり、「/exec」で終わるURLを入れてください。'; return; } onUrl(u); });
      if (last) root.querySelector('[data-close]').onclick = () => root.closest('dialog').close();
      if (!calm) { const c = root.querySelector('.cp'), m = s.move || (n ? 'is-talk' : 'is-wave'); c.classList.add(m); later(() => c.classList.remove(m), 1700); }
      play0();
    }
    const play0 = () => { const keep = timers; timers = []; play(); timers = timers.concat(keep); };
    draw(); return { stop: () => { timers.forEach(clearTimeout); timers = []; root.innerHTML = ''; } };
  }
  g.TM_GUIDE = { guide, okUrl, FLOW };
})(window);
