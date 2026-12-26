/* 問題データと書き出しの点検。 node tools/check.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
['figures', 'units', 'questions', 'figures2', 'figures3', 'questions2', 'questions3', 'questions4', 'explain', 'core'].forEach(f => require('../js/' + f + '.js'));
const B = TM_QUESTIONS, ul = TM.unitList(); let n = 0, eq = 0;
assert.equal(new Set(B.map(q => q.id)).size, B.length, 'id重複');
for (const q of B) {
  assert(ul[q.u], q.id + ' 単元'); assert('知思'.includes(q.k) && [1, 2, 3].includes(q.d) && TM.TYPE[q.t], q.id);
  const next = Object.values(ul).map(u => u.p).filter(p => p > ul[q.u].p).sort((a, b) => a - b)[0];
  if (q.p) assert(q.p >= ul[q.u].p && (q.p < next || q.u === '3-3-2'), q.id + ' ページ');
  for (let s = 1; s <= (q.g ? 300 : 3); s++) {
    const it = TM.make(q, s * 7919); n++;
    assert(it.q && !/undefined|NaN/.test(JSON.stringify(it)), q.id + JSON.stringify(it));
    if (it.fig) { assert(!/undefined|NaN/.test(TM_FIG(it.fig)), q.id + ' 図'); if (!it.need) { it.hide = true; assert(!/(^|[。、\n])図(の|は|で|に)|上の図|下の図/.test(TM.qText(it)), q.id + ' 図なしの文'); assert.equal(TM.figOf(it), null); it.hide = false; } }
    assert(it.fig, q.id + ' 図がない');
    // 解説：全問にある。選択肢の順番が変わる問題では、記号（ア〜エ）で説明しない
    assert(it.ex && !/undefined|NaN|null/.test(it.ex), q.id + ' 解説がない'); if (!it.fix) assert(!/(^|[。、（])[ア-エ](は|の|が|を|に)/.test(it.ex), q.id + ' 解説の記号');
    // 解説の式が正しい（× ÷ ＋ − の式と、＝ の右の数）
    for (const m of it.ex.matchAll(/([0-9.()（） ×÷＋+−]+[×÷＋+−][0-9.()（） ×÷＋+−]*?) ?[＝=] ?([0-9.]+)/g)) { const v = Function('return ' + m[1].replace(/×/g, '*').replace(/÷/g, '/').replace(/＋/g, '+').replace(/−/g, '-').replace(/（/g, '(').replace(/）/g, ')'))(); eq++; assert(Math.abs(v - m[2]) < 1e-6 * Math.max(1, Math.abs(v)), q.id + ' 解説の式：' + it.ex); }
    if (it.t === 'choice') { for (const v of 'AB') { const o = TM.optsOf(it, v); assert(o.opts.length >= (it.fix ? 2 : 3) && new Set(o.opts).size === o.opts.length && o.opts[o.ans] === it.opts[it.ans], q.id); if (v === 'B' && !it.fix) assert.notEqual(o.ans, it.ans, q.id + ' B版'); } }
    else { assert(it.a, q.id); if (it.t !== 'essay') { assert(it.c.length === 4 && new Set(it.c).size === 4, q.id + it.c); assert.equal(it.c[0], it.a + (it.unit || ''), q.id); } if (it.t === 'calc') assert(it.a.length < 7, q.id + it.a); }
  }
}
// ほかの形（選択式にする・書かせる）
const alt = {}; for (const q of B) {
  const f = TM.altForm(q); if (!f) continue; alt[f] = (alt[f] || 0) + 1;
  for (let s = 1; s <= (q.g ? 60 : 2); s++) {
    const a = TM.make(q, s), it = TM.make(q, s, f), w = [it.q, it.nq].filter(Boolean); n++;
    assert(it.form === f && it.t === { pick: 'choice', write: 'word', why: 'essay' }[f] && it.d >= 1 && it.d <= 3, q.id);
    if (f === 'pick') { assert(new Set(it.opts).size === 4 && it.opts[it.ans] === a.c[0], q.id); assert(w.every(x => /選びなさい。$/.test(x) && !/字で|カタカナで/.test(x)), q.id + it.q); }
    if (f === 'write') { assert(it.a === a.opts[a.ans] && it.c.length === 4 && w.every(x => /答えなさい。$/.test(x)), q.id + it.q); assert(!(it.q + JSON.stringify(it.fig)).includes(it.a), q.id + ' 答えが見えている：' + it.a); }
    if (f === 'why') assert(it.a.includes(a.opts[a.ans]) && it.rub && w.every(x => /[^、]を説明しなさい。$/.test(x)), q.id + it.q);
  }
}
for (const u of Object.keys(ul)) assert(B.some(q => q.u === u), u + ' 問題がない');
const units = [...new Set(B.map(q => q.u))];
const mk = (o) => { const r = TM.autoSelect(B, Object.assign({ units, types: ['choice', 'word', 'calc', 'essay'], n: 30, think: 40, level: 'std', essay: 3 }, o)); return r; };
for (let s = 1; s <= 300; s++) { const r = mk({ seed: s, n: 5 + s % 40 }); assert.equal(r.items.length, 5 + s % 40); assert.equal(new Set(r.items.map(i => i.id)).size, r.items.length); assert(r.items.filter(i => i.t === 'essay').length <= 3); for (const T of [50, 100]) { TM.setPoints(r.items, T); assert.equal(TM.totals(r.items).all, T); } }
for (let s = 1; s < 60; s++) { const r = mk({ seed: s, fig: false }); assert(r.items.every(i => !TM.figOf(i))); }
// Googleフォーム：フォームの代わりを用意して、作ったプログラムを実際に動かす
const r = mk({ seed: 5 }); TM.setPoints(r.items, 100);
const t = { title: 'テスト"</script>', note: '注意\n2行目', cfg: { minutes: 50, paper: 'A4', two: true }, items: r.items };
for (const v of 'AB') {
  const img = {}; r.items.filter(i => i.fig).forEach(i => img[i.uid] = 'AAAA');
  const D = TM.formData(t, v, true, img), log = []; let pts = 0, correct = 0, images = 0, pub, made;
  const item = k => { const o = { setTitle: () => o, setRequired: () => o, setPoints: p => { pts += p; return o; }, createChoice: (s, c) => ({ s, c }), setChoices: c => { assert.equal(c.filter(x => x.c).length, 1); correct++; return o; }, setFeedbackForIncorrect: () => o, setGeneralFeedback: () => o, setImage: () => { images++; return o; } }; return o; };
  const form = { setTitle: () => form, setDescription: () => form, setIsQuiz: () => form, setShuffleQuestions: () => form, getId: () => 'id', getPublishedUrl: () => 'viewurl', setPublished: b => { pub = b; }, getEditUrl: () => 'editurl' };
  ['TextItem', 'PageBreakItem', 'ImageItem', 'MultipleChoiceItem', 'ParagraphTextItem'].forEach(k => form['add' + k] = () => item(k));
  const fb = { setText: () => fb, build: () => ({}) };
  const G = { FormApp: { create: (n, p) => { made = p; return form; }, createFeedback: () => fb, openById: () => form }, Utilities: { newBlob: () => 1, base64Decode: () => 1 }, Logger: { log: s => log.push(s) } };
  vm.runInNewContext(TM.gas(D) + '\nテストを作る();', G); assert(log[0].includes('editurl') && log[0].includes('viewurl')); assert.equal(made, false);
  const one = [pts, correct, images]; pts = correct = images = 0;
  // ボタン1つの方法（ウェブアプリ）
  const H = h => { const o = { h, setTitle: () => o, addMetaTag: () => o }; return o; }; G.HtmlService = { createHtmlOutput: H };
  const c2 = vm.createContext(G); vm.runInContext(TM.SERVER, c2); c2.P = { parameter: { data: JSON.stringify(D) } };
  const page = vm.runInContext('doPost(P)', c2).h; assert.equal((page.match(/<\/script>/g) || []).length, 1); assert(vm.runInContext('doGet()', c2).h.includes('準備ができました')); assert(vm.runInContext('doPost({parameter:{}})', c2).h.includes('受け取れません'));
  if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'server.html'), page);
  c2.J = JSON.stringify(D); assert.equal(vm.runInContext('createTest(J)', c2).view, 'viewurl'); assert.deepEqual([pts, correct, images], one); vm.runInContext('publishTest("id",true)', c2); assert.equal(pub, true);
  assert.equal(pts, 100); assert.equal(correct, r.items.filter(i => i.t !== 'essay').length); assert.equal(images, r.items.filter(i => i.fig).length);
}
// 採点
const m = {}; r.items.forEach((i, k) => m[i.uid] = i.t === 'essay' ? 1 : k % 2 ? 'o' : 'x'); const sc = TM.scoreRow(r.items, m); assert(sc.done && sc.all === sc.知 + sc.思);
assert(TM.csv(t, [{ name: '=1+1', m }]).includes("'=1+1"));
console.log(`OK 問題${B.length}問、ほかの形${JSON.stringify(alt)}、点検した出題パターン${n}通り、解説の式${eq}個`, Object.fromEntries(units.map(u => [u, B.filter(q => q.u === u).length])));
if (process.argv[2]) for (const k of 'qak') fs.writeFileSync(path.join(process.argv[2], `t_${k}.docx`), TM.docx(t, 'A', k, {}));
