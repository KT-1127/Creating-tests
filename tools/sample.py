"""サンプル問題（sample.html）の用紙を作り直す。テスト作成フォルダで  python tools/sample.py
アプリの「3種類をまとめて印刷」をそのまま動かして、PDFとページの画像を作る。必要なもの：playwright（Chrome）、pymupdf、pillow"""
import io, pathlib
import pymupdf
from PIL import Image
from playwright.sync_api import sync_playwright

# 問題の番号:並びや数値を決める数:形（why は記述）
ITEMS = ("m211:1 q702:1 m701:1 m705:1 m711:1 b801:1 n203:1 n204:1 n306:10 n302:1:why "
         "e402:2 e407:7 e409:1 e503:1 e508:5 i204:3 i211:1 ic02:7 ic07:1 if01:18")
OUT = pathlib.Path("img/sample")
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    g = b.new_page(viewport={"width": 1300, "height": 900})
    g.route(lambda u: u.startswith("http"), lambda r: r.abort())
    g.add_init_script("window.print=()=>{}")
    url = pathlib.Path("app.html").resolve().as_uri()
    g.goto(url)
    pts = g.evaluate("""L => {
      const items = L.split(' ').map(x => { const [id, s, f] = x.split(':'); return TM.make(TM_QUESTIONS.find(q => q.id === id), +s, f); });
      TM.setPoints(items, 100);
      const t = { id: 'sample', figv: 1, title: '技術科 サンプルテスト', note: '答えはすべて解答用紙に書きなさい。', units: [...new Set(items.map(i => i.u))],
        cfg: { minutes: 50, total: 100, n: items.length, think: 45, level: 'std', maxEssay: 2, fig: true, types: ['choice', 'word', 'calc', 'essay'], paper: 'B4L', two: false, toChoice: true }, items, rows: [], at: Date.now() };
      localStorage.setItem('gijutsu-test.v1', JSON.stringify({ cur: 'sample', tests: { sample: t } }));
      return [items.length, TM.totals(items), items.filter(i => !i.ex).map(i => i.id)];
    }""", ITEMS)
    assert not pts[2], pts
    print(pts)
    g.goto(url)
    g.click("[data-tab=out]")
    g.click("#pAll")
    g.pdf(path="sample.pdf", prefer_css_page_size=True, print_background=True)
    b.close()

for f in OUT.glob("*.webp"):
    f.unlink()
d = pymupdf.open("sample.pdf")
n = {}
order = iter("qak")  # 題名のあるページから、次の用紙が始まる（問題用紙、解答用紙、模範解答の順）
for pg in d:
    if "サンプルテスト" in pg.get_text():
        kind = next(order)
    n[kind] = n.get(kind, 0) + 1
    im = Image.open(io.BytesIO(pg.get_pixmap(dpi=150).tobytes("png"))).convert("RGB")
    f = OUT / f"{kind}{n[kind]}.webp"
    im.save(f, quality=82, method=6)
    print(f, im.size, f.stat().st_size // 1024, "KB")
