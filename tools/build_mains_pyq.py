"""Build static, Google-indexable pages for the RAS Mains PYQ model answers in mains-pyq-data.js.

Writes:
  /mains-pyq/                         hub: every year and paper
  /mains-pyq/<year>/paper-<n>/        one page per paper: all questions, unit-wise, linked
  /mains-pyq/<year>/paper-<n>/q-<k>/  one page per question with its model answer
and adds every URL to sitemap.xml. Reads only files in the repo, so it is safe to re-run any time.
Runs in .github/workflows/static-pages.yml (daily, and whenever mains-pyq-data.js changes)."""
import json, os, re, html

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = 'https://www.rrrshala.com'
E = lambda s: html.escape(str(s or ''), quote=True)
ROMAN = {'1': 'I', '2': 'II', '3': 'III', '4': 'IV'}
PAPER_NAME = {'1': 'सामान्य अध्ययन-I', '2': 'सामान्य अध्ययन-II', '3': 'सामान्य अध्ययन-III', '4': 'सामान्य हिन्दी एवं सामान्य अंग्रेज़ी'}
APP = f'{B}/#view-mainspyq'

src = open(f'{REPO}/mains-pyq-data.js', encoding='utf-8').read()
DATA = json.loads(src[src.index('['):src.rstrip().rstrip(';').rindex(']') + 1])

# same look as the existing /mains-answers/ pages
_ma = sorted(d for d in os.listdir(f'{REPO}/mains-answers') if os.path.isdir(f'{REPO}/mains-answers/{d}'))[0]
STYLE = re.search(r'<style>.*?</style>', open(f'{REPO}/mains-answers/{_ma}/index.html', encoding='utf-8').read(), re.S).group(0)
EXTRA = ('<style>.ans{background:#fff;border:1px solid #e4e8f2;border-radius:12px;padding:16px 18px;margin:14px 0}'
         '.ans svg{max-width:100%;height:auto}.qlist{list-style:none;padding:0;margin:8px 0}'
         '.qlist li{margin:0;border-bottom:1px solid #eceff5}.qlist a{display:block;padding:9px 4px;text-decoration:none;color:#23252e}'
         '.qlist a:hover{background:#fff}.mk{color:#6b7488;font-size:12.5px;white-space:nowrap;margin-left:6px}'
         '.pn{display:flex;justify-content:space-between;gap:10px;margin:22px 0;flex-wrap:wrap}'
         '.pn a{background:#fff;border:1px solid #e4e8f2;border-radius:10px;padding:9px 13px;text-decoration:none;color:#23252e;font-weight:600;font-size:14px;max-width:48%}</style>')


def plain(h, n=None):
    t = re.sub(r'<svg.*?</svg>', ' ', h, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
    t = re.sub(r'\s+', ' ', t).strip()
    if n and len(t) > n:
        t = t[:n].rsplit(' ', 1)[0] + '…'
    return t


def qlab(q, k):
    n = str(q.get('n') or '').strip()
    return f'प्रश्न {n}' if n else f'खंड {k}'


def paper_label(year, p): return f'RAS Mains {year} पेपर {ROMAN[p]}'
def paper_url(year, p): return f'{B}/mains-pyq/{year}/paper-{p}/'
def q_url(year, p, k): return f'{paper_url(year, p)}q-{k}/'


def page(title, desc, canon, crumbs, body, ld):
    cr = ' › '.join(f'<a href="{u}">{E(t)}</a>' if u else E(t) for t, u in crumbs)
    bl = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": t, "item": u or canon} for i, (t, u) in enumerate(crumbs)]}
    lds = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in [bl] + ld)
    return f'''<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="article"><meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}">
<meta property="og:image" content="{B}/og-cover.jpg"><meta property="og:locale" content="hi_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-64.png">
{STYLE}{EXTRA}{lds}</head><body>
<header class="top"><a class="logo" href="{B}/">RRRSHALA</a><a class="lang" href="{B}/mains-pyq/">RAS Mains PYQ</a></header>
<div class="wrap"><p class="crumb">{cr}</p>
{body}
<p><a class="cta" href="{APP}">ऐप में सभी प्रश्न व मॉडल उत्तर पढ़ें →</a></p>
<p class="crumb"><a href="{B}/mains-pyq/">सभी वर्ष व प्रश्नपत्र</a> · <a href="{B}/mains-answers/">दैनिक मुख्य परीक्षा उत्तर</a> · <a href="{B}/ras/">RAS परीक्षा गाइड</a></p>
</div></body></html>'''


files = {}
papers = []  # (year, p, d, flat)
for d in DATA:
    year, p = d['key'].split('-')
    flat = []
    for u in d['units']:
        for q in u['qs']:
            flat.append((u['t'], q))
    papers.append((year, p, d, flat))

for year, p, d, flat in papers:
    pl = paper_label(year, p)
    base_crumbs = [('RRRSHALA', f'{B}/'), ('RAS Mains PYQ', f'{B}/mains-pyq/'), (pl, paper_url(year, p))]
    # question pages
    for i, (unit, q) in enumerate(flat):
        k = i + 1
        qt = plain(q['q'])
        mk = f"{q.get('m')} अंक" if q.get('m') else ''
        title = f"{plain(q['q'], 70)} — {pl} {qlab(q, k)} मॉडल उत्तर"
        desc = f"{pl} ({PAPER_NAME.get(p, '')}) {qlab(q, k)}{' (' + mk + ')' if mk else ''}: {plain(q['q'], 80)} — मॉडल उत्तर: {plain(q['a'], 110)}"
        prev_ = f'<a href="{q_url(year, p, k - 1)}">← {E(qlab(flat[k - 2][1], k - 1))}</a>' if k > 1 else '<span></span>'
        next_ = f'<a href="{q_url(year, p, k + 1)}">{E(qlab(flat[k][1], k + 1))} →</a>' if k < len(flat) else '<span></span>'
        body = (f'<p class="src">{E(pl)} · {E(PAPER_NAME.get(p, ""))} · {E(unit)}{" · " + mk if mk else ""}</p>'
                f'<h1>{E(qt)}</h1><h2>मॉडल उत्तर</h2><div class="ans">{q["a"]}</div>'
                f'<div class="pn">{prev_}{next_}</div>'
                f'<p class="crumb"><a href="{paper_url(year, p)}">← {E(pl)} के सभी प्रश्न</a></p>')
        ld = [{"@context": "https://schema.org", "@type": "Article", "headline": plain(q['q'], 110), "inLanguage": "hi",
               "about": f"RPSC RAS Mains {year}", "publisher": {"@type": "Organization", "name": "RRRSHALA", "url": B + '/'},
               "mainEntityOfPage": q_url(year, p, k), "image": f"{B}/og-cover.jpg"}]
        files[f'mains-pyq/{year}/paper-{p}/q-{k}/index.html'] = page(
            title, desc, q_url(year, p, k), base_crumbs + [(qlab(q, k), None)], body, ld)
    # paper page
    lst, cur = [], None
    for i, (unit, q) in enumerate(flat):
        if unit != cur:
            if cur is not None: lst.append('</ul>')
            lst.append(f'<h2>{E(unit)}</h2><ul class="qlist">'); cur = unit
        mk = f'<span class="mk">{E(q.get("m"))} अंक</span>' if q.get('m') else ''
        lst.append(f'<li><a href="{q_url(year, p, i + 1)}"><b>{E(q["n"]) + "." if str(q.get("n") or "").strip() else "•"}</b> {E(plain(q["q"]))}{mk}</a></li>')
    lst.append('</ul>')
    others = ' · '.join(f'<a href="{paper_url(y2, p2)}">{y2} पेपर {ROMAN[p2]}</a>' for y2, p2, _, _ in papers if (y2, p2) != (year, p))
    body = (f'<h1>{E(pl)} — सभी प्रश्न व मॉडल उत्तर</h1><div class="intro">{d.get("intro", "")}</div>'
            + ''.join(lst) + f'<h2>अन्य प्रश्नपत्र</h2><p>{others}</p>')
    files[f'mains-pyq/{year}/paper-{p}/index.html'] = page(
        f'{pl} ({PAPER_NAME.get(p, "")}) — प्रश्नपत्र व मॉडल उत्तर | RPSC RAS',
        f'RPSC RAS मुख्य परीक्षा {year} पेपर {ROMAN[p]} ({PAPER_NAME.get(p, "")}) के सभी {len(flat)} प्रश्न, इकाई-वार, नए पैटर्न के अनुसार मॉडल उत्तर सहित। निःशुल्क।',
        paper_url(year, p), base_crumbs[:2] + [(pl, None)], body, [])

# hub
years = sorted({y for y, _, _, _ in papers}, reverse=True)
hub = ['<h1>RAS Mains Previous Year Questions (PYQ) — मॉडल उत्तर सहित</h1>',
       f'<p class="intro">RPSC RAS मुख्य परीक्षा के पिछले वर्षों के प्रश्नपत्रों ({", ".join(years)}) के सभी {sum(len(f) for *_, f in papers)} प्रश्न, '
       'प्रत्येक के मॉडल उत्तर के साथ — 2026 के संशोधित पाठ्यक्रम एवं शब्द-सीमा के अनुसार। किसी भी प्रश्न पर क्लिक कर उसका उत्तर पढ़ें।</p>']
for y in years:
    hub.append(f'<h2>RAS Mains {y}</h2><div class="related">')
    hub += [f'<a href="{paper_url(y, p)}">पेपर {ROMAN[p]} · {E(PAPER_NAME.get(p, ""))} ({len(f)} प्रश्न)</a>' for y2, p, _, f in papers if y2 == y]
    hub.append('</div>')
files['mains-pyq/index.html'] = page(
    f'RAS Mains PYQ ({min(years)}–{max(years)}) — सभी प्रश्न व मॉडल उत्तर हिंदी में | RRRSHALA',
    f'RPSC RAS मुख्य परीक्षा {", ".join(years)} के पेपर I–IV के सभी प्रश्न, मॉडल उत्तर सहित, नए पैटर्न (2026) के अनुसार। निःशुल्क, हिंदी में।',
    f'{B}/mains-pyq/', [('RRRSHALA', f'{B}/'), ('RAS Mains PYQ', None)], ''.join(hub), [])

# sitemap: add any URL not already listed
sm_path = f'{REPO}/sitemap.xml'
sm = open(sm_path, encoding='utf-8').read()
have = set(re.findall(r'<loc>([^<]+)</loc>', sm))
add = ''
for path in sorted(files):
    u = f'{B}/{path[:-len("index.html")]}'
    if u in have: continue
    pr = '0.8' if path.count('/') <= 3 else '0.6'
    add += f'  <url>\n    <loc>{u}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>{pr}</priority>\n  </url>\n'
if add:
    sm = sm.replace('</urlset>', add + '</urlset>')
    open(sm_path, 'w', encoding='utf-8').write(sm)

for pth, c in files.items():
    fp = f'{REPO}/{pth}'; os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp, 'w', encoding='utf-8').write(c)
print(len(files), 'Mains PYQ pages written;', add.count('<url>'), 'new sitemap URLs')
