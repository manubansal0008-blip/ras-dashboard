"""Build static, indexable pages from mains-practice/bank.json.
Writes /mains-practice/all/ (hub), /mains-practice/paper-1..3/ (full text by syllabus unit) and /mains-practice/q-<n>/ (one bilingual page per question), and adds new URLs to sitemap.xml. Safe to re-run."""
import json, os, re, html, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = 'https://www.rrrshala.com/mains-practice/'
E = lambda s: html.escape(str(s or ''), quote=True)
Q = json.load(open(f'{R}/mains-practice/bank.json', encoding='utf-8')); Q.sort(key=lambda q: (q['mo'], q['n']), reverse=False)
ma = sorted(d for d in os.listdir(f'{R}/mains-answers') if os.path.isdir(f'{R}/mains-answers/{d}'))[0]
STYLE = re.search(r'<style>.*?</style>', open(f'{R}/mains-answers/{ma}/index.html', encoding='utf-8').read(), re.S).group(0)
ME = 'January February March April May June July August September October November December'.split(); mon = lambda m: ME[int(m[5:]) - 1] + ' ' + m[:4]
def page(path, title, desc, body, ld=''):
    os.makedirs(f'{R}/mains-practice/{path}', exist_ok=True)
    open(f'{R}/mains-practice/{path}/index.html', 'w', encoding='utf-8').write(f'''<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{B}{path}/"><link rel="icon" href="/favicon-64.png"><meta property="og:title" content="{E(title)}"><meta property="og:image" content="https://www.rrrshala.com/og-cover.jpg">{STYLE}{ld}<script src="/mains-practice/guard.js" defer></script></head><body><header class="top"><a class="logo" href="/">RRRSHALA</a><a class="lang" href="/mains-practice/">Practice</a></header><div class="wrap"><p class="crumb"><a href="/">Home</a> &rsaquo; <a href="/mains-practice/">Current Affairs Mains Practice Questions</a></p>{body}<footer>© RRRSHALA</footer></div></body></html>''')
def ans(d, hi):
    o = f'<div class="card" lang="{"hi" if hi else "en"}"><p><b>{E(d["q"])}</b></p>' + (f'<p>{E(d["i"])}</p>' if d.get('i') else '')
    for h, b in d['s']:
        o += f'<h3>{E(h)}</h3><ul>' + ''.join(f'<li>{E(p[0])}' + (f' <span class="src"><b>{"उदा." if hi else "Eg"}:</b> {E(p[1])}</span>' if len(p) > 1 else '') + '</li>' for p in b) + '</ul>'
    return o + f'<p><b>{"निष्कर्ष" if hi else "Conclusion"}:</b> {E(d["c"])}</p></div>'
for i, q in enumerate(Q):
    nav = ''.join(f'<a href="/mains-practice/q-{x["n"]}/">{l}</a>' for x, l in ((Q[i-1] if i else None, '← पिछला'), (Q[i+1] if i+1 < len(Q) else None, 'अगला →')) if x)
    ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": q['hi']['t'], "inLanguage": ["hi", "en"], "publisher": {"@type": "Organization", "name": "RRRSHALA"}}, ensure_ascii=False) + '</script>'
    page(f'q-{q["n"]}', f'{q["hi"]["t"]} | {q["en"]["t"]} | RAS Mains', q['hi']['q'], f'<h1>{E(q["hi"]["t"])}</h1><p><span class="qtag">Paper {q["p"]}</span><span class="qtag">{q["m"]} अंक</span><span class="qtag">{mon(q["mo"])}</span></p><h2>मॉडल उत्तर</h2>{ans(q["hi"], 1)}<h2>{E(q["en"]["t"])}</h2>{ans(q["en"], 0)}<a class="cta" href="/mains-practice/#q-{q["n"]}">समय के साथ उत्तर लिखें →</a><div class="daynav">{nav}</div>', ld)
U = {m[0]: m[1:] for m in re.findall(r"\b(I{1,3}\d[ABC]?):\['(I+)','([^']*)','([^']*)'\]", open(f'{R}/mains-practice/index.html', encoding='utf-8').read())}
PAP = [(i, p, [q for q in Q if q['p'] == p]) for i, p in enumerate(('I', 'II', 'III'), 1)]
pdf = lambda i: f'/mains-practice/rrrshala-ras-mains-2026-paper-{i}.pdf'
links = lambda: ''.join(f'<p><b>प्रश्न-पत्र {p} / Paper {p}</b> ({len(L)}): <a href="/mains-practice/paper-{i}/">यहीं पढ़ें / Read here</a> | <a href="{pdf(i)}">PDF ({os.path.getsize(R + pdf(i)) / 1048576:.1f} MB)</a></p>' for i, p, L in PAP)
for i, p, L in PAP:
    toc = txt = ''; n = 0
    for u in U:
        if U[u][0] != p: continue
        toc += f'<li><a href="#{u}">{E(U[u][2])} / {E(U[u][1])}</a></li>'; txt += f'<h2 id="{u}">{E(U[u][2])}<br>{E(U[u][1])}</h2>'
        for q in sorted((x for x in L if x['u'] == u), key=lambda x: (-x['m'], x['mo'], x['n'])):
            n += 1; txt += f'<details><summary>{n}. {E(q["hi"]["t"])} / {E(q["en"]["t"])} ({q["m"]})</summary>{ans(q["hi"], 1)}{ans(q["en"], 0)}</details>'
    assert n == len(L)
    page(f'paper-{i}', f'RAS Mains Paper {p}: Current Affairs Mains Practice Questions 2026 | RRRSHALA', f'RAS मुख्य परीक्षा प्रश्न-पत्र {p} के {n} अभ्यास प्रश्न, सिलेबस की यूनिट के अनुसार, हिंदी और अंग्रेज़ी मॉडल उत्तर सहित।', f'<h1>Current Affairs Mains Practice Questions</h1><p>प्रश्न-पत्र {p} / Paper {p}: जनवरी से दिसंबर 2026, {n} प्रश्न, मॉडल उत्तर सहित। उत्तर देखने के लिए प्रश्न दबाएँ। / Tap a question to see its answer.</p><a class="cta" href="{pdf(i)}">PDF डाउनलोड करें / Download PDF</a><ul>{toc}</ul><div class="faq">{txt}</div>')
body = '<h1>Current Affairs Mains Practice Questions</h1><p>करंट अफ़ेयर्स मुख्य परीक्षा अभ्यास प्रश्न, मॉडल उत्तर सहित</p>' + links()
for m in sorted({q['mo'] for q in Q}, reverse=True):
    body += f'<h2>{mon(m)}</h2><ul>' + ''.join(f'<li><a href="/mains-practice/q-{q["n"]}/">{E(q["hi"]["t"])} / {E(q["en"]["t"])}</a> (Paper {q["p"]}, {q["m"]})</li>' for q in Q if q['mo'] == m) + '</ul>'
page('all', 'Current Affairs Mains Practice Questions: RAS Mains 2026 | RRRSHALA', 'RAS मुख्य परीक्षा के माहवार अभ्यास प्रश्न, हिंदी और अंग्रेज़ी मॉडल उत्तर सहित।', body)
p = f'{R}/sitemap.xml'; s = open(p, encoding='utf-8').read(); d = datetime.date.today().isoformat(); add = ''
for u in [B, B + 'all/'] + [f'{B}paper-{i}/' for i in (1, 2, 3)] + [f'{B}q-{q["n"]}/' for q in Q]:
    if f'<loc>{u}</loc>' not in s: add += f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{d}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n'
open(p, 'w', encoding='utf-8').write(s.replace('</urlset>', add + '</urlset>'))
print(len(Q), 'questions;', add.count('<url>'), 'new sitemap URLs')
