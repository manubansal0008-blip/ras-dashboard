/* RRR Shala — coloured presentation for Today's News (#newsbody) and Rajasthan Specific (#rsbody).
   Loaded by cms-loader.js. Only adds classes/styles; headings' text is left unchanged so news-interactive.js keeps working. */
(function () {
  'use strict';
  var PAL = [
    [/rajasthan|राजस्थान/i, '#ea580c', '#fff7ed'],
    [/international|अंतरराष्ट्रीय|अंतर्राष्ट्रीय|neighbour|पड़ोस|diplomac/i, '#7c3aed', '#f5f3ff'],
    [/polity|राजव्यवस्था|governance|शासन|judici|न्याय|law|विधि|criminal|आपराधिक|tribal|जनजातीय/i, '#2563eb', '#eff6ff'],
    [/econom|अर्थ|infra|अवसंरचना|energy|ऊर्जा|trade|व्यापार|bank|agri|कृषि/i, '#059669', '#ecfdf5'],
    [/environment|पर्यावरण|ecolog|wetland|आर्द्रभूमि|climate|जलवायु|wildlife|वन्य/i, '#0d9488', '#f0fdfa'],
    [/science|विज्ञान|space|अंतरिक्ष|tech|प्रौद्योगिकी|palaeo|जीवाश्म/i, '#4f46e5', '#eef2ff'],
    [/health|स्वास्थ्य|education|शिक्षा|social|समाज|women|महिला|child|बच्च/i, '#db2777', '#fdf2f8'],
    [/security|सुरक्षा|defence|रक्षा|cyber|साइबर|terror|आतंक/i, '#dc2626', '#fef2f2'],
    [/disaster|आपदा|mine|खान/i, '#d97706', '#fffbeb'],
    [/history|इतिहास|culture|संस्कृति|art|कला|heritage|धरोहर/i, '#92400e', '#fef3c7'],
    [/sport|खेल|person|व्यक्ति|award|पुरस्कार/i, '#0891b2', '#ecfeff']
  ];
  var DEF = ['#475569', '#f8fafc'];
  function pick(t) { for (var i = 0; i < PAL.length; i++) if (PAL[i][0].test(t)) return [PAL[i][1], PAL[i][2]]; return DEF; }

  var css = [
    '#newsbody,#rsbody,#latest-en,#latest-hi,.ns-host{counter-reset:nsn}',
    '.ns-card{border-left:6px solid var(--ns-c)!important;background:linear-gradient(100deg,var(--ns-t) 0,#fff 55%)!important;box-shadow:0 2px 10px rgba(15,23,42,.06)!important;border-radius:14px!important;transition:transform .15s,box-shadow .15s}',
    '.ns-card:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(15,23,42,.10)!important}',
    '.ns-card .ns-head{color:#0f172a;font-size:15.5px;line-height:1.4;display:block}',
    '.ns-card .ns-head::before{counter-increment:nsn;content:counter(nsn);display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:50%;background:var(--ns-c);color:#fff;font-size:12px;font-weight:700;margin-right:8px;vertical-align:1px}',
    '.ns-card .chip,.ns-card .qtag{background:var(--ns-c)!important;color:#fff!important;border-color:var(--ns-c)!important;font-weight:600;white-space:nowrap}',
    '.ns-card ul{list-style:none!important;margin:10px 0 6px 0!important;padding:0!important}',
    '.ns-card ul>li{position:relative;padding:6px 8px 6px 26px;margin:4px 0;border-radius:8px;line-height:1.6}',
    '.ns-card ul>li::before{content:"";position:absolute;left:9px;top:14px;width:8px;height:8px;border-radius:50%;background:var(--ns-c);opacity:.75}',
    '.ns-card ul>li.ns-lead{background:#fff;border:1px solid var(--ns-c);border-left-width:4px;font-weight:500;color:#0f172a}',
    '.ns-card ul>li.ns-lead::before{background:var(--ns-c);opacity:1}',
    '.ns-card ul>li:nth-child(even):not(.ns-lead){background:rgba(255,255,255,.65)}',
    '.ns-card ul>li.ns-k{background:#fff!important;border:1px solid #e2e8f0;border-left:4px solid var(--k);padding:9px 12px 9px 14px;margin:9px 0;font-weight:400}',
    '.ns-card ul>li.ns-k::before{display:none}',
    '.ns-card ul>li.ns-k .ns-lab{display:inline-block;color:#fff;background:var(--k);border-radius:6px;padding:1px 9px;margin-right:7px;font-size:12.5px;letter-spacing:.2px}',
    '.ns-k-what{--k:#2563eb}.ns-k-who{--k:#7c3aed}.ns-k-where{--k:#0d9488}.ns-k-why{--k:#d97706}.ns-k-how{--k:#059669}.ns-k-gk{--k:#475569}',
    '.ns-card ul>li.ns-k-q{--k:#1e3a8a;background:#eef2ff!important;border:1px solid #c7d2fe;border-left:4px solid #1e3a8a;margin-top:16px;font-weight:600;color:#1e1b4b}',
    '.ns-card ul>li.ns-k-fr{--k:#334155;background:#f8fafc!important;border:1px dashed #94a3b8;border-left:4px solid #334155}',
    '.ns-fr-line{display:block;padding:4px 0 4px 10px;margin-top:4px;border-left:2px solid #cbd5e1}',
    '.ns-fr-line b{color:#1e3a8a}',
    '.ns-num{font-weight:700;color:var(--ns-c);background:var(--ns-t);border-radius:5px;padding:0 3px;white-space:nowrap}',
    '.ns-lab{font-weight:700;color:var(--ns-c)}',
    '.ns-card .nx-gk li{border-color:var(--ns-c)!important;background:var(--ns-t)!important}',
    '.ns-card .nx-gk li .nx-tag{color:var(--ns-c)!important}',
    '.ns-banner{background:linear-gradient(120deg,#1e293b,#334155 55%,#ea580c)!important;color:#fff!important;border:0!important;border-radius:14px!important}',
    '.ns-banner b{color:#fff!important;font-size:16px;letter-spacing:.2px}',
    '.ns-legend{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 2px}.ns-legend span{font-size:11.5px;padding:2px 9px;border-radius:99px;color:#fff}',
    '@media(max-width:640px){.ns-card .ns-head{font-size:14.5px}.ns-card ul>li{padding-left:22px}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var NUM = /(₹\s?[\d,.]+(?:\s?(?:lakh|crore|billion|million|trillion|लाख|करोड़|अरब))?|\$\s?[\d,.]+(?:\s?(?:billion|million|trillion|bn|अरब))?|€\s?[\d,.]+(?:\s?(?:billion|bn|अरब))?|\b\d[\d,.]*\s?(?:%|per cent|प्रतिशत|km|किमी|MW|GW|GWh|ha|हेक्टेयर|crore|करोड़|lakh|लाख|billion|million|अरब|years?|वर्ष|days?|दिन)|\b\d{1,2}\s(?:January|February|March|April|May|June|July|August|September|October|November|December|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्तूबर|अक्टूबर|नवंबर|दिसंबर)(?:\s(?:19|20)\d{2})?|\b(?:19|20)\d{2}(?:-\d{2})?\b)/g;

  function markNums(li) {
    var w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT, null, false), nodes = [], n;
    while ((n = w.nextNode())) { if (n.parentNode && n.parentNode.classList && (n.parentNode.classList.contains('ns-num') || n.parentNode.classList.contains('ns-lab'))) continue; nodes.push(n); }
    nodes.forEach(function (tn) {
      var s = tn.nodeValue; NUM.lastIndex = 0; if (!NUM.test(s)) return; NUM.lastIndex = 0;
      var f = document.createDocumentFragment(), last = 0, m;
      while ((m = NUM.exec(s))) { if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index))); var sp = document.createElement('span'); sp.className = 'ns-num'; sp.textContent = m[0]; f.appendChild(sp); last = m.index + m[0].length; }
      if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
      tn.parentNode.replaceChild(f, tn);
    });
  }
  function markLabel(li) {
    var fc = li.firstChild; if (!fc || fc.nodeType !== 3) return;
    var m = fc.nodeValue.match(/^(\s*[^:।]{2,48}:\s)/); if (!m || /Static GK|स्थैतिक GK/.test(m[1])) return;
    var sp = document.createElement('span'); sp.className = 'ns-lab'; sp.textContent = m[1];
    fc.nodeValue = fc.nodeValue.slice(m[1].length); li.insertBefore(sp, fc);
  }
  var KEYS = [
    ['what', /^\s*(What|क्या)\s*:/], ['who', /^\s*(Who|कौन)\s*:/], ['where', /^\s*(Where|कहाँ|कहां)[^:]{0,12}:/],
    ['why', /^\s*(Why|क्यों)[^:]{0,14}:/], ['how', /^\s*(How|कैसे)[^:]{0,18}:/],
    ['q', /^\s*(Mains question|Mains प्रश्न)[^:]{0,24}:/], ['fr', /^\s*(Answer framework|उत्तर का ढाँचा)\s*:/]
  ];
  function keyOf(t) { for (var i = 0; i < KEYS.length; i++) if (KEYS[i][1].test(t)) return KEYS[i][0]; return ''; }
  function cleanLabel(li) {
    var fc = li.firstChild; if (fc && fc.nodeType === 3) fc.nodeValue = fc.nodeValue.replace(/\s*\((?:Secure Synopsis|सिक्योर सिनॉप्सिस)\)/, '');
  }
  function esc(x) { return x.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function splitFramework(li) {
    var lab = li.querySelector('.ns-lab'); if (!lab) return;
    var rest = li.textContent.slice(lab.textContent.length);
    var parts = rest.split(/\s(?=(?:[A-F]\.\s)|(?:Conclusion|निष्कर्ष))/);
    if (parts.length < 2) return;
    var h = '';
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      var m = p.match(/^([A-F]\.|Conclusion|निष्कर्ष|Intro|परिचय)/);
      h += '<span class="ns-fr-line">' + (m ? '<b>' + esc(m[1]) + '</b>' + esc(p.slice(m[1].length)) : esc(p)) + '</span>';
    });
    while (lab.nextSibling) li.removeChild(lab.nextSibling);
    li.insertAdjacentHTML('beforeend', h);
  }
  function style(host, raj) {
    if (!host) return;
    [].slice.call(host.querySelectorAll('.card')).forEach(function (card) {
      if (card.dataset.ns || card.closest('.nx-map') || card.closest('.nx-bar') || card.closest('.nx-quiz')) return;
      var b = card.querySelector('b'); var ul = card.querySelector('ul');
      if (b && !ul && card.children.length === 1 && /News digest|समाचार सार/.test(b.textContent)) { card.dataset.ns = '1'; card.classList.add('ns-banner'); return; }
      if (!ul) return;
      card.dataset.ns = '1';
      var chip = card.querySelector('.chip,.qtag');
      var c = raj ? pick('rajasthan') : pick(chip ? chip.textContent : ''); if (!raj && c === DEF && b) c = pick(b.textContent);
      card.style.setProperty('--ns-c', c[0]); card.style.setProperty('--ns-t', c[1]);
      card.classList.add('ns-card');
      var h = card.querySelector('h3') || b; if (h) h.classList.add('ns-head');
      [].slice.call(ul.children).forEach(function (li, i) {
        if (li.dataset.ns) return; li.dataset.ns = '1';
        if (/^\s*(Static GK|स्थैतिक GK)\s*:/.test(li.textContent)) { if (host.id === 'newsbody' || host.id === 'rsbody') return; li.classList.add('ns-k', 'ns-k-gk'); var g = li.firstChild; if (g && g.nodeType === 3) { var gm = g.nodeValue.match(/^(\s*(?:Static GK|स्थैतिक GK)\s*:\s)/); if (gm) { var gs = document.createElement('span'); gs.className = 'ns-lab'; gs.textContent = gm[1]; g.nodeValue = g.nodeValue.slice(gm[1].length); li.insertBefore(gs, g); } } markNums(li); return; }
        var k = keyOf(li.textContent);
        if (k) { cleanLabel(li); li.classList.add('ns-k', 'ns-k-' + k); markLabel(li); if (k === 'fr') splitFramework(li); if (k !== 'q') markNums(li); return; }
        if (i === 0) li.classList.add('ns-lead');
        markLabel(li); markNums(li);
      });
    });
  }
  var tm = null;
  function run() { tm = null; style(document.getElementById('newsbody'), false); style(document.getElementById('rsbody'), true); style(document.getElementById('latest-en'), false); style(document.getElementById('latest-hi'), false); [].slice.call(document.querySelectorAll('.ns-host')).forEach(function (h) { style(h, false); }); }
  try { new MutationObserver(function () { if (tm) return; tm = setTimeout(run, 650); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  run();
})();
