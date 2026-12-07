/* RRRSHALA: RAS Mains PYQ model answers tab (loaded by cms-loader.js; data in /mains-pyq-data.js) */
(function () {
  if (window.__rrrPyq) return; window.__rrrPyq = true;
  var V = 'mainspyq';
  function hi() { return (document.documentElement.lang || '').indexOf('hi') === 0; }
  function T(en, h) { return hi() ? h : en; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var PQ = null, loading = false, cur = '2024-1', q = '';
  try { var h0 = location.hash.replace('#', ''); var m0 = h0.match(/^mainspyq-(.+)$/); if (m0) cur = m0[1]; } catch (e) {}
  function load(cb) {
    if (PQ) return cb();
    if (loading) return; loading = true;
    var s = document.createElement('script');
    s.src = '/mains-pyq-data.js?t=' + Math.floor(Date.now() / 600000);
    s.onload = function () { PQ = window.PQ_DATA || []; loading = false; if (!PQ.some(function (p) { return p.key === cur; }) && PQ.length) cur = PQ[0].key; cb(); };
    s.onerror = function () { loading = false; var el = document.getElementById('view-' + V); if (el) el.innerHTML = '<div class="card pq-empty">' + T('Could not load. Please refresh the page.', 'लोड नहीं हो सका। कृपया पेज रीफ़्रेश करें।') + '</div>'; };
    document.head.appendChild(s);
  }

  var css = '' +
    '#view-mainspyq .pq-years{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 0;border-bottom:2px solid #e8a020}' +
    '#view-mainspyq .pq-year{border:1px solid #d8d4c6;border-bottom:none;background:#faf6ec;border-radius:8px 8px 0 0;padding:8px 18px;cursor:pointer;color:#23252e;font:inherit;font-weight:700}' +
    '#view-mainspyq .pq-year.on{background:#e8a020;border-color:#e8a020}' +
    '#view-mainspyq .pq-chips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 10px}' +
    '#view-mainspyq{-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '#view-mainspyq input{-webkit-user-select:text;user-select:text}' +
    '@media print{#view-mainspyq{display:none!important}}' +
    'body.pq-on .content>:not(#view-mainspyq){display:none!important}' +

    '#view-mainspyq .pq-chip{border:1px solid #d8d4c6;background:#fff;border-radius:20px;padding:6px 14px;cursor:pointer;color:#23252e;font:inherit}' +
    '#view-mainspyq .pq-chip.on{background:#e8a020;border-color:#e8a020}' +
    '#view-mainspyq .pq-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '#view-mainspyq .pq-tools input{flex:1;min-width:180px;padding:8px 12px;border:1px solid #d8d4c6;border-radius:8px;font:inherit}' +
    '#view-mainspyq .pq-tools button{padding:8px 12px;border:1px solid #d8d4c6;border-radius:8px;background:#fff;cursor:pointer;font:inherit}' +
    '#view-mainspyq .pq-unit{margin:18px 0 8px;font-size:16px;font-weight:700;color:#23252e;border-left:4px solid #e8a020;padding-left:10px}' +
    '#view-mainspyq details.pq-it{margin:0 0 10px;padding:0;overflow:hidden}' +
    '#view-mainspyq details.pq-it>summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;gap:10px;align-items:flex-start}' +
    '#view-mainspyq details.pq-it>summary::-webkit-details-marker{display:none}' +
    '#view-mainspyq .pq-n{flex:none;background:#23252e;color:#fff;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700;margin-top:2px}' +
    '#view-mainspyq .pq-q{flex:1;line-height:1.55;font-weight:600}' +
    '#view-mainspyq .pq-m{flex:none;font-size:12px;color:#7a6a3a;background:#fbf1dc;border-radius:10px;padding:2px 8px;margin-top:2px}' +
    '#view-mainspyq .pq-ar{flex:none;transition:transform .2s;margin-top:2px}' +
    '#view-mainspyq details[open] .pq-ar{transform:rotate(90deg)}' +
    '#view-mainspyq .pq-a{padding:4px 18px 16px;border-top:1px solid #eee;line-height:1.75}' +
    '#view-mainspyq .pq-a p{margin:10px 0}' +
    '#view-mainspyq .pq-a ul,#view-mainspyq .pq-a ol{margin:8px 0;padding-left:22px}' +
    '#view-mainspyq .pq-a li{margin:4px 0}' +
    '#view-mainspyq .pq-a h4{margin:12px 0 6px}' +
    '#view-mainspyq .pq-tw{overflow-x:auto;margin:10px 0}' +
    '#view-mainspyq table{border-collapse:collapse;width:100%;font-size:14px}' +
    '#view-mainspyq th,#view-mainspyq td{border:1px solid #e2ddd0;padding:6px 8px;vertical-align:top;text-align:left}' +
    '#view-mainspyq th{background:#faf6ec}' +
    '#view-mainspyq .pq-intro{line-height:1.7}' +
    '#view-mainspyq .pq-empty{padding:16px;color:#777}' +
    '#view-mainspyq .pq-fig{margin:12px 0;padding:8px;background:#fff;border:1px solid #eee;border-radius:8px;overflow-x:auto}' +
    '#view-mainspyq blockquote{margin:10px 0;padding:10px 14px;border-left:3px solid #e8a020;background:#fffaf0}' +
    '#view-mainsnew .pq-link{display:block;cursor:pointer;border:1px dashed #e8a020;background:#fffaf0}' +
    'body.dark #view-mainspyq .pq-year{background:rgba(255,255,255,.06);color:inherit}' +
    'body.dark #view-mainspyq .pq-chip,body.dark #view-mainspyq .pq-tools input,body.dark #view-mainspyq .pq-tools button{background:transparent;color:inherit}' +
    'body.dark #view-mainspyq th{background:rgba(255,255,255,.06)}';

  var ROMAN = ['', 'I', 'II', 'III', 'IV'];
  function yr(k) { return String(k).split('-')[0]; }
  function pn(k) { return String(k).split('-')[1]; }
  function years() { var a = []; PQ.forEach(function (x) { var y = yr(x.key); if (a.indexOf(y) < 0) a.push(y); }); return a; }
  function paper() { for (var i = 0; i < PQ.length; i++) if (PQ[i].key === cur) return PQ[i]; return PQ[0]; }

  function setHash() { try { history.replaceState(null, '', '#' + V + '-' + cur); } catch (e) {} }
  function inView(t) { var el = document.getElementById('view-' + V); return el && !el.classList.contains('hidden') && t && el.contains(t); }
  function guard() {
    ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { if (inView(e.target) && !(e.target.tagName === 'INPUT')) { e.preventDefault(); } }, true);
    });
    document.addEventListener('keydown', function (e) {
      var el = document.getElementById('view-' + V); if (!el || el.classList.contains('hidden')) return;
      if (e.target && e.target.tagName === 'INPUT') return;
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 'c' || k === 'a' || k === 'x' || k === 'p' || k === 's')) { e.preventDefault(); }
    }, true);
  }
  function render() {
    var el = document.getElementById('view-' + V); if (!el) return;
    if (!PQ) { el.innerHTML = '<div class="card pq-empty">' + T('Loading model answers…', 'मॉडल उत्तर लोड हो रहे हैं…') + '</div>'; load(render); return; }
    var p = paper(), ql = q.trim().toLowerCase();
    var html = '<div class="card"><h2 class="h-sec">' + T('RAS Mains PYQ: Model Answers', 'RAS Mains PYQ: मॉडल उत्तर') + '</h2>' +
      '<p class="small muted">' + T('Previous-year RAS Mains questions with model answers in Hindi, written for the new syllabus (9 January 2026). Tap a question to open its answer.',
        'पिछले वर्षों के RAS Mains प्रश्न और उनके मॉडल उत्तर (हिन्दी), नए पाठ्यक्रम (09-01-2026) के अनुसार। उत्तर देखने के लिए प्रश्न पर क्लिक करें।') + '</p>' +
      '<div class="pq-years">' + years().map(function (y) { return '<button class="pq-year' + (y === yr(cur) ? ' on' : '') + '" data-y="' + y + '">' + y + '</button>'; }).join('') + '</div>' +
      '<div class="pq-chips">' + PQ.filter(function (x) { return yr(x.key) === yr(cur); }).map(function (x) { return '<button class="pq-chip' + (x.key === cur ? ' on' : '') + '" data-k="' + x.key + '">' + T('Paper ', 'प्रश्नपत्र ') + (ROMAN[+pn(x.key)] || pn(x.key)) + '</button>'; }).join('') + '</div>' +
      '<div class="pq-tools"><input type="search" id="pq-s" placeholder="' + T('Search in this paper…', 'इस प्रश्नपत्र में खोजें…') + '" value="' + esc(q) + '">' +
      '<button id="pq-open">' + T('Open all', 'सभी खोलें') + '</button><button id="pq-close">' + T('Close all', 'सभी बंद करें') + '</button></div></div>';
    if (p.intro && !ql) html += '<details class="card pq-it"><summary><span class="pq-q">' + T('About these answers', 'उत्तरों के बारे में') + '</span><span class="pq-ar">▸</span></summary><div class="pq-a pq-intro">' + p.intro + '</div></details>';
    var shown = 0;
    p.units.forEach(function (u) {
      var items = u.qs.filter(function (x) { return !ql || (x.q + ' ' + x.a.replace(/<[^>]+>/g, ' ')).toLowerCase().indexOf(ql) >= 0; });
      if (!items.length) return;
      html += '<div class="pq-unit">' + esc(u.t) + '</div>';
      if (u.pre && !ql) html += '<div class="card pq-a">' + u.pre + '</div>';
      items.forEach(function (x) {
        shown++;
        html += '<details class="card pq-it" id="pq-' + p.key + '-' + x.n + '"' + (ql ? ' open' : '') + '><summary><span class="pq-n">' + T('Q', 'प्र.') + ' ' + esc(x.n) + '</span><span class="pq-q">' + esc(x.q) + '</span>' +
          (x.m ? '<span class="pq-m">' + x.m + ' ' + T('marks', 'अंक') + '</span>' : '') + '<span class="pq-ar">▸</span></summary><div class="pq-a">' + x.a + '</div></details>';
      });
    });
    if (!shown) html += '<div class="card pq-empty">' + T('No question matches your search.', 'खोज से मेल खाता कोई प्रश्न नहीं मिला।') + '</div>';
    el.innerHTML = html;
    var s = document.getElementById('pq-s');
    if (s) {
      s.addEventListener('input', function () { q = s.value; var pos = s.selectionStart; render(); var n = document.getElementById('pq-s'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
    }
    el.querySelectorAll('.pq-year').forEach(function (b) { b.addEventListener('click', function () { var y = b.getAttribute('data-y'), n = pn(cur), k = y + '-' + n; if (!PQ.some(function (x) { return x.key === k; })) { var f = PQ.filter(function (x) { return yr(x.key) === y; })[0]; k = f ? f.key : cur; } cur = k; q = ''; setHash(); render(); window.scrollTo(0, 0); }); });
    el.querySelectorAll('.pq-chip').forEach(function (b) { b.addEventListener('click', function () { cur = b.getAttribute('data-k'); q = ''; setHash(); render(); window.scrollTo(0, 0); }); });
    var o = document.getElementById('pq-open'), c = document.getElementById('pq-close');
    o && o.addEventListener('click', function () { el.querySelectorAll('details.pq-it').forEach(function (d) { d.open = true; }); });
    c && c.addEventListener('click', function () { el.querySelectorAll('details.pq-it').forEach(function (d) { d.open = false; }); });
    var t = document.getElementById('vtitle'); if (t && !el.classList.contains('hidden')) t.textContent = T('RAS Mains PYQ: Model Answers', 'RAS Mains PYQ: मॉडल उत्तर');
  }

  function open() {
    var el = document.getElementById('view-' + V); if (!el) return;
    document.querySelectorAll('.content > .view').forEach(function (v) { v.classList.add('hidden'); });
    el.classList.remove('hidden');
    document.body.classList.add('pq-on');
    document.querySelectorAll('#nav [data-v]').forEach(function (b) { b.classList.remove('active'); });
    var nb = document.querySelector('#nav [data-v="' + V + '"]'); nb && nb.classList.add('active');
    try { document.body.classList.remove('navopen', 'menu-open', 'sidebar-open'); } catch (x) {}
    render(); window.scrollTo(0, 0);
  }

  function link() {
    var mv = document.getElementById('view-mainsnew');
    if (!mv || mv.querySelector('.pq-link')) return;
    var a = document.createElement('div'); a.className = 'card pq-link';
    a.innerHTML = '<b>📝 ' + T('RAS Mains PYQ: Model Answers', 'RAS Mains PYQ: मॉडल उत्तर') + ' →</b><div class="small muted">' + T('2024, 2023 & 2021 papers, question-wise answers', '2024, 2023 व 2021 के प्रश्नपत्र, प्रश्नवार उत्तर') + '</div>';
    a.addEventListener('click', open);
    mv.insertBefore(a, mv.children[1] || null);
  }

  function setup() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    guard();
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-v],[data-mn],.botsheet-bg') : null; if (b && b.getAttribute('data-v') !== V) document.body.classList.remove('pq-on'); }, true);
    var content = document.querySelector('.content');
    if (content && !document.getElementById('view-' + V)) {
      var d = document.createElement('div'); d.id = 'view-' + V; d.className = 'view hidden'; content.appendChild(d);
    }
    var nav = document.getElementById('nav');
    if (nav && !nav.querySelector('[data-v="' + V + '"]')) {
      var b = document.createElement('button'); b.setAttribute('data-v', V);
      b.innerHTML = '<span class="lf"><span class="ic">📝</span><span class="tx">RAS Mains PYQ: Answers</span></span>';
      var after = nav.querySelector('[data-v="mainsnew"]') || nav.querySelector('[data-v="mains"]');
      if (after && after.parentNode) after.parentNode.insertBefore(b, after.nextSibling); else nav.appendChild(b);
      b.addEventListener('click', function (e) { e.preventDefault(); open(); });
    }
    var os = window.show;
    if (typeof os === 'function') {
      window.show = function (x) {
        if (x === V) { open(); return; }
        document.body.classList.remove('pq-on');
        var r = os.apply(this, arguments);
        var el = document.getElementById('view-' + V); el && el.classList.add('hidden');
        var nb = document.querySelector('#nav [data-v="' + V + '"]'); nb && nb.classList.remove('active');
        if (x === 'mainsnew') setTimeout(link, 50);
        return r;
      };
    }
    var ob = window.botSheet;
    if (typeof ob === 'function') {
      window.botSheet = function () {
        var r = ob.apply(this, arguments);
        setTimeout(function () {
          var pnl = document.getElementById('botsheet-panel'); if (!pnl || pnl.querySelector('[data-pq]')) return;
          var ref = pnl.querySelector('[data-mn]'); if (!ref) return;
          var it = document.createElement('div'); it.className = ref.className; it.setAttribute('data-pq', '1');
          it.innerHTML = '<span>📝 RAS Mains PYQ: Answers</span>';
          it.addEventListener('click', function () { var bg = document.querySelector('.botsheet-bg'); bg && bg.click(); open(); });
          ref.parentNode.insertBefore(it, ref.nextSibling);
        }, 120);
        return r;
      };
    }
    try { new MutationObserver(function () { var el = document.getElementById('view-' + V); if (el && !el.classList.contains('hidden')) render(); setTimeout(link, 80); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (x) {}
    link();
    if (/^mainspyq/.test(location.hash.replace('#', ''))) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setTimeout(setup, 0);
})();
