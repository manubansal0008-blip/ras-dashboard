/* fast-latest: hide stale static news until fresh CMS news is ready; show cached copy instantly */
(function(){try{var st=document.createElement('style');st.id='rrrLatestHide';st.textContent='#latest-en>*,#latest-hi>*{visibility:hidden}#latest-en::before,#latest-hi::before{content:"Loading today\u2019s news\u2026";display:block;padding:12px;color:#667}';var shown=false;['en','hi'].forEach(function(L){var b=document.getElementById('latest-'+L),c=null;try{c=localStorage.getItem('rrrLatest_'+L)}catch(e){}if(b&&c){b.innerHTML=c;shown=true;}});if(!shown&&!document.getElementById('rrrLatestHide'))document.head.appendChild(st);if(shown)document.querySelectorAll('#rrrLatestHide').forEach(function(x){x.remove()});window.__rrrRevealLatest=function(){document.querySelectorAll('#rrrLatestHide').forEach(function(x){x.remove()});['en','hi'].forEach(function(L){var b=document.getElementById('latest-'+L);if(b)try{localStorage.setItem('rrrLatest_'+L,b.innerHTML)}catch(e){}});};setTimeout(function(){var x=document.getElementById('rrrLatestHide');if(x)x.remove();},8000);}catch(e){}})();
/* RRR Shala CMS loader — merges admin-panel content (Firestore "cms") into the site,
   (no admin button is shown on the public site). Add before </body> in index.html:
   <script src="/cms-loader.js"></script>                                              */
(function () {

  // Load question layout (RPSC style) and paid Full Length Tests
  var rrrV = Math.floor(Date.now() / 3600000); // new version every hour so visitors always get the latest
  ['/q-format.js?v=' + rrrV, '/paid-mocks.js?v=' + rrrV].forEach(function (src) {
    try { var s = document.createElement('script'); s.src = src; s.defer = true; (document.head || document.documentElement).appendChild(s); } catch (e) {}
  });

  // Hide "PRO" / "SOON" badges everywhere on the site
  try {
    var st = document.createElement('style');
    st.textContent = '.badge.pro,.badge.soon{display:none!important}.edcard .row .chip[style*="good-bg"]{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
   
  // Footer stamp: show the date the site was last updated (auto)
  function fixStamp() {
    try {
      var d = new Date(document.lastModified); if (isNaN(d)) return;
      var txt = 'updated ' + d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      document.querySelectorAll('.sitefoot span').forEach(function (s) { if (/^\s*(build|updated)\s/i.test(s.textContent)) s.textContent = txt; });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fixStamp); else fixStamp();
   
  // Visitor count fallback: if the +1 request hangs, show the stored total
  setTimeout(function () {
    try {
      var el = document.getElementById('vcount');
      if (!el || /\d/.test(el.textContent)) return;
      fetch('https://abacus.jasoncameron.dev/get/rrrshala-com/visits').then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.value != null && !/\d/.test(el.textContent)) el.textContent = Number(d.value).toLocaleString();
      }).catch(function () {});
    } catch (e) {}
  }, 4000);

  // Visitor count: show the last known total instantly, then update when the counter replies
  try {
    var vcEl = document.getElementById('vcount');
    if (vcEl) {
      var vcLast = null; try { vcLast = localStorage.getItem('rrr_vc'); } catch (e) {}
      if (vcLast && !/\d/.test(vcEl.textContent)) vcEl.textContent = vcLast;
      new MutationObserver(function () {
        var t = vcEl.textContent; if (/\d/.test(t)) { try { localStorage.setItem('rrr_vc', t); } catch (e) {} }
      }).observe(vcEl, { childList: true, characterData: true, subtree: true });
    }
  } catch (e) {}

  // Footer + sidebar links: About Us and RAS exam-guide pages
  function addGuideLinks() {
    try {
      var hi = (document.documentElement.lang || '').indexOf('hi') === 0 || /[?&]lang=hi/.test(location.search);
      var p = hi ? '/hi' : '';
      var foot = document.querySelector('.sitefoot');
      if (foot && !document.getElementById('rrrGuideLinks')) {
        var s = document.createElement('div'); s.id = 'rrrGuideLinks'; s.style.cssText = 'margin-top:6px';
        s.innerHTML = '<a href="/about/">' + (hi ? 'हमारे बारे में' : 'About Us') + '</a> · ' +
          '<a href="' + p + '/ras/ras-syllabus-changes-2026/">' + (hi ? 'पाठ्यक्रम बदलाव 2026' : 'Syllabus Changes 2026') + '</a> · ' +
          '<a href="' + p + '/ras/ras-cut-off/">' + (hi ? 'कट ऑफ' : 'RAS Cut Off') + '</a> · ' +
          '<a href="' + p + '/ras/ras-previous-year-papers/">' + (hi ? 'पिछले प्रश्न-पत्र' : 'Previous Year Papers') + '</a> · ' +
          '<a href="' + p + '/ras/">' + (hi ? 'RAS परीक्षा गाइड' : 'RAS Exam Guide') + '</a> · ' +
          '<a href="/mains-pyq/">' + (hi ? 'मुख्य परीक्षा PYQ' : 'RAS Mains PYQ') + '</a>' + ' · <a href="/mains-practice/">' + (hi ? 'मुख्य परीक्षा अभ्यास प्रश्न' : 'Mains Practice Questions') + '</a>';
        foot.appendChild(s);
      }
      var nav = document.querySelector('nav.nav');
      if (nav && !document.getElementById('rrrAboutNav')) {
        var b = document.createElement('button'); b.id = 'rrrAboutNav'; b.type = 'button';
        b.innerHTML = '<span class="lf"><span class="ic">👥</span><span class="tx">' + (hi ? 'हमारे बारे में' : 'About Us') + '</span></span>';
        b.addEventListener('click', function (e) { e.stopPropagation(); location.href = '/about/'; });
        nav.appendChild(b);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addGuideLinks); else addGuideLinks();

  function ready(fn) {
    var n = 0;
    (function wait() {
      if (window.firebase && firebase.apps && firebase.apps.length) return fn();
      if (++n > 100) return; // ~10 s
      setTimeout(wait, 100);
    })();
  }

  function has(name) { try { return typeof eval(name) !== 'undefined'; } catch (e) { return false; } }

  function upsert(arr, entry) {
    var i = arr.findIndex(function (e) { return e.date === entry.date; });
    if (i >= 0) arr[i] = entry; else arr.push(entry);
    arr.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  function merge(type, d) {
    if (!d || !d.date) return;
    if (type === 'news' && has('NEWS')) {
      upsert(NEWS, d);
      NEWS_BYDATE[d.date] = d;
      NEWS_DATES[d.date] = { label_en: d.label_en, label_hi: d.label_hi, ids: (d.items || []).map(function (q) { return q.id; }) };
    } else if (type === 'rajspec' && has('RAJSPEC')) {
      upsert(RAJSPEC, d);
      RAJSPEC_BYDATE[d.date] = d;
      RAJSPEC_DATES[d.date] = { label_en: d.label_en, label_hi: d.label_hi, ids: [] };
      (d.items || []).forEach(function (it) { (it.mcqs || []).forEach(function (q) { BYID[q.id] = q; }); });
    } else if (type === 'edit' && has('EDIT')) {
      upsert(EDIT, d);
      EDIT_BYDATE[d.date] = d;
      EDIT_DATES[d.date] = { label_en: d.label_en, label_hi: d.label_hi, ids: [] };
    } else if (type === 'dailyquiz' && has('DD_DATES')) {
      var qs = d.questions || [];
      qs.forEach(function (q, i) {
        q.id = q.id || ('DD-' + d.date + '-' + (i + 1));
        q.y = q.y || 'DD'; q.date = q.date || d.date; q.n = q.n || i + 1; q.th = q.th || 'Daily Digest';
        BYID[q.id] = q;
        if (has('ALL') && !ALL.some(function (x) { return x.id === q.id; })) ALL.push(q);
      });
      DD_DATES[d.date] = { label_en: d.label_en, label_hi: d.label_hi, ids: qs.map(function (q) { return q.id; }) };
      if (has('DDMETA') && d.date >= (DDMETA.date || '')) { DDMETA.date = d.date; DDMETA.label_en = d.label_en; DDMETA.label_hi = d.label_hi; }
    } else if (type === 'mock' && d.code) {
      window.RRRMOCKS = window.RRRMOCKS || {};
      (d.questions || []).forEach(function (q) { BYID[q.id] = q; });
      window.RRRMOCKS[d.code] = d;
    } else if (type === 'sujas' && has('SUJASQ') && d.code) {
      var gi = SUJASQ.findIndex(function (g) { return g.code === d.code; });
      if (gi >= 0) SUJASQ[gi] = d; else SUJASQ.unshift(d);
      (d.questions || []).forEach(function (q) { BYID[q.id] = q; });
    }
  }

  // Remove "Why it matters for RAS" and source lines from all current-affairs content
  function stripRelev() {
    if (has('RAJSPEC')) RAJSPEC.forEach(function (e) { (e.items || []).forEach(function (it) { delete it.relev_en; delete it.relev_hi; delete it.src; }); });
    if (has('NEWS')) NEWS.forEach(function (e) { (e.digest || []).forEach(function (it) { delete it.src; }); });
    if (has('EDIT')) EDIT.forEach(function (e) { (e.items || []).forEach(function (it) { delete it.src; }); });
  }

  // Homepage "Today's News" + "Recent daily editions": always show the latest admin content
  function refreshLatest() {
    try {
      var sec = document.getElementById('latest'); if (!sec || !has('NEWS_BYDATE')) return;
      var nd = Object.keys(NEWS_BYDATE).sort(), last = nd[nd.length - 1]; if (!last) return;
      var z = NEWS_BYDATE[last], qd = has('DD_DATES') ? Object.keys(DD_DATES).sort().slice(-7).reverse() : [];
      var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
      var CH = 'background:#eef1f7;color:#26314f;text-decoration:none;font-weight:600;font-size:13px;border-radius:8px;padding:6px 11px';
      ['en', 'hi'].forEach(function (L) {
        var box = document.getElementById('latest-' + L); if (!box) return;
        var hi = L === 'hi', k = hi ? '_hi' : '_en';
        var links = box.querySelector('nav div[style*="font-size:13px"]'); links = links ? links.outerHTML : '';
        var lbl = hi ? (z.label_hi || last) : (z.label_en || last);
        var arts = (z.digest || []).map(function (it, ix) {
          var pts = it['points' + k] || it.points_en || [];
          return '<article class="card"><h3>' + esc(it['head' + k] || it.head_en) + '</h3><ul>' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' + (it.map ? (function (m) { var d = 0.6 * Math.pow(2, 8 - (m.zoom || 8)); var bb = [m.lon - d, m.lat - d * 0.6, m.lon + d, m.lat + d * 0.6].map(function (x) { return (+x).toFixed(4); }).join(','); return '<div class="rrr-map" style="margin-top:8px"><iframe title="map" loading="lazy" style="width:100%;height:230px;border:0;border-radius:10px" src="https://www.openstreetmap.org/export/embed.html?bbox=' + bb + '&layer=mapnik&marker=' + m.lat + ',' + m.lon + '"></iframe><div class="small muted" style="margin-top:3px">📍 ' + esc(m.label || '') + '</div></div>'; })(it.map) : '') + (window.rrrInfo ? window.rrrInfo(it, hi, ix) : '') + '</article>';
        }).join('');
        var chips = qd.map(function (d) { var e = DD_DATES[d]; return '<a href="/' + (hi ? 'hi/' : '') + 'current-affairs/' + d + '/" style="' + CH + '">' + esc(hi ? e.label_hi : e.label_en) + '</a>'; }).join('');
        var navT = hi ? 'हाल की दैनिक प्रस्तुतियाँ' : 'Recent daily editions';
        box.innerHTML = '<h2>' + (hi ? 'आज की ख़बरें · ' : 'Today’s News · ') + esc(lbl) + '</h2>' + arts +
          '<nav aria-label="' + navT + '" style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><h2 style="font-size:15px;margin:0 0 8px">' + navT + '</h2><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' + chips + '</div>' + links + '</nav>';
      });
      if (window.__rrrRevealLatest) window.__rrrRevealLatest();
    } catch (e) { console.warn('latest refresh failed', e); }
  }

  // Daily Quiz: show only the latest day's 5 questions
  function patchDailyQuiz() {
    if (typeof window.renderDailyQuiz !== 'function' || window.__dq5) return;
    var orig = window.renderDailyQuiz; window.__dq5 = true;
    window.renderDailyQuiz = function () {
      try {
        var hi = LANG === 'hi', dd = Object.keys(DD_DATES).sort(), last = dd[dd.length - 1];
        var list = (last ? DD_DATES[last].ids : []).map(function (id) { return BYID[id]; }).filter(Boolean).slice(0, 10);
        if (!list.length) return orig.apply(this, arguments);
        var lbl = hi ? DD_DATES[last].label_hi : DD_DATES[last].label_en;
        document.getElementById('view-dailyquiz').innerHTML = '<div class="card"><h2 class="h-sec">' + t('dailyquiz') + '</h2><p class="small muted">' +
          (hi ? 'आज की समसामयिकी से त्वरित प्रश्न (राष्ट्रीय + राजस्थान) — तुरंत उत्तर व व्याख्या।' : "Quick questions from today's current affairs (National + Rajasthan) — instant answers and explanations.") +
          '</p><div class="small muted" style="margin-top:6px">' + list.length + ' ' + t('qs') + ' · ' + lbl + '</div></div>' +
          list.map(function (q) { return qCard(q); }).join('');
      } catch (e) { return orig.apply(this, arguments); }
    };
  }


  // News Anchor: prefer Indian-accent voices (en-IN, then hi-IN), let visitor choose, remember choice
  function patchAnchorVoice() {
    if (window.__ivoice || typeof window.pickVoice !== 'function') return;
    window.__ivoice = true;
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
    function score(v, want) {
      var L = (v.lang || '').toLowerCase().replace(/_/g, '-'), n = (v.name || '').toLowerCase(), s = 0;
      if (want === 'en') { if (L.indexOf('en-in') === 0) s = 100; else if (L.indexOf('hi') === 0) s = 60; else if (L.indexOf('en') === 0) s = 10; else return -1; }
      else { if (L.indexOf('hi') === 0) s = 100; else return -1; }
      if (/natural|neural|online|enhanced|premium/.test(n)) s += 20;
      if (/google/.test(n)) s += 12;
      if (/neerja|heera|swara|kalpana|aditi|raveena|lekha|rishi|prabhat|madhur|india|hindi|हिन्दी/.test(n)) s += 8;
      if (/heera|neerja|swara|kalpana|lekha|aditi/.test(n)) s += 5; // female anchor voices first
      return s;
    }
    function ranked(lang) {
      var want = lang === 'hi' ? 'hi' : 'en', vs = [];
      try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
      return vs.map(function (v) { return { v: v, s: score(v, want) }; }).filter(function (x) { return x.s >= 0; })
        .sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.v; });
    }
    window.pickVoice = function (lang) {
      var list = ranked(lang), saved = ls('rrrVoice_' + (lang === 'hi' ? 'hi' : 'en'));
      for (var i = 0; i < list.length; i++) if (list[i].name === saved) return list[i];
      return list[0] || null;
    };
    if (typeof window._aNext === 'function') {
      window._aNext = function (st) {
        if (_aI >= _aQ.length) { _aStopKeep(); if (st) st.textContent = ''; return; }
        var u = new SpeechSynthesisUtterance(_aQ[_aI]); var v = window.pickVoice(LANG);
        u.lang = v ? v.lang : (LANG === 'hi' ? 'hi-IN' : 'en-IN'); if (v) u.voice = v;
        u.rate = anchorRate; u.pitch = 1;
        u.onend = function () { _aI++; window._aNext(st); }; u.onerror = function () { _aI++; window._aNext(st); };
        window.speechSynthesis.speak(u);
      };
    }
    window.rrrSetVoice = function (name) { ls('rrrVoice_' + (LANG === 'hi' ? 'hi' : 'en'), name); };
    function label(v) {
      var L = (v.lang || '').toLowerCase().replace(/_/g, '-');
      var tag = L.indexOf('en-in') === 0 ? '🇮🇳 EN' : L.indexOf('hi') === 0 ? '🇮🇳 हिं' : L.toUpperCase();
      return tag + ' · ' + (v.name || '').replace(/Microsoft |Google |\(.*?\)| - .*/g, '').trim().slice(0, 22);
    }
    if (typeof window.anchorPlayer === 'function') {
      var origPlayer = window.anchorPlayer;
      window.anchorPlayer = function (date) {
        var html = origPlayer.apply(this, arguments);
        try {
          var list = ranked(LANG), cur = window.pickVoice(LANG);
          if (list.length > 1) {
            var sel = '<select onchange="rrrSetVoice(this.value)" title="voice" style="padding:6px 8px;margin-right:4px;max-width:190px">' +
              list.slice(0, 12).map(function (v) { var nm = (v.name || '').replace(/"/g, ''); return '<option value="' + nm + '"' + (cur && v.name === cur.name ? ' selected' : '') + '>' + label(v) + '</option>'; }).join('') + '</select>';
            html = html.replace('<button class="btn amber"', sel + '<button class="btn amber"');
          }
          var hasIndian = list.some(function (v) { var L = (v.lang || '').toLowerCase().replace(/_/g, '-'); return L.indexOf('en-in') === 0 || L.indexOf('hi') === 0; });
          if (!hasIndian) html = html.replace('<div id="anchorstatus"', '<div class="small muted" style="margin-top:6px">' + (LANG === 'hi' ? 'इस डिवाइस में भारतीय आवाज़ उपलब्ध नहीं है — फ़ोन की Text-to-speech सेटिंग में Hindi / English (India) आवाज़ डाउनलोड करें।' : 'No Indian voice on this device — install "English (India)" or Hindi in your phone/PC text-to-speech settings.') + '</div><div id="anchorstatus"');
        } catch (e) {}
        return html;
      };
    }
    function refreshBar() {
      try {
        var bar = document.querySelector('.anchorbar'); if (!bar || bar.querySelector('select[title=voice]')) return;
        var b = bar.querySelector('button.btn.amber'); var m = b && (b.getAttribute('onclick') || '').match(/anchorPlay\('([^']+)'\)/);
        if (m) bar.outerHTML = window.anchorPlayer(m[1]);
      } catch (e) {}
    }
    try { window.speechSynthesis.addEventListener('voiceschanged', refreshBar); } catch (e) {}
    setTimeout(refreshBar, 1500);
    document.addEventListener('click', function () { setTimeout(refreshBar, 300); }, true);
  }

  // RRR full-length mock tests: list them first in the Mock Test view; unlock the Mock tile on Home
  function patchMocks() {
    if (window.__rrrmock) return; window.__rrrmock = true;
    try {
      if (window.__LOCKED) delete window.__LOCKED.mock;
      document.querySelectorAll('#nav [data-v="mock"]').forEach(function (b) {
        b.classList.remove('locked'); b.removeAttribute('aria-disabled');
        var bd = b.querySelector('.badge'); if (bd) bd.remove();
        b.onclick = function (e) { if (e) e.preventDefault(); show('mock'); };
      });
    } catch (e) {}
    if (typeof window.renderMock === 'function') {
      var oR = window.renderMock;
      window.renderMock = function () {
        var r = oR.apply(this, arguments);
        try {
          var sel = document.getElementById('mkpaper'), M = window.RRRMOCKS || {};
          if (sel && !window.__mockActive) {
            Object.keys(M).sort().reverse().forEach(function (c) {
              var o = document.createElement('option'); o.value = c; o.textContent = LANG === 'hi' ? M[c].label_hi : M[c].label_en; sel.insertBefore(o, sel.firstChild);
            });
            if (Object.keys(M).length) {
              var first = Object.keys(M).sort()[0]; sel.value = first;
              var card = sel.closest('.card'); if (card && !document.getElementById('rrrmocknote')) {
                var n = document.createElement('p'); n.id = 'rrrmocknote'; n.className = 'small muted'; n.style.marginTop = '10px';
                n.textContent = LANG === 'hi' ? 'RRR मॉक टेस्ट: RPSC पैटर्न पर नए 150 प्रश्न · 3 घंटे · प्रत्येक प्रश्न 4/3 अंक (कुल 200) · गलत उत्तर पर 1/3 कटौती।' : 'RRR Mock Tests: fresh 150 questions on the RPSC pattern · 3 hours · 4/3 mark each (200 total) · 1/3 negative marking.';
                card.appendChild(n);
              }
            }
          }
        } catch (e) {}
        return r;
      };
    }
    if (typeof window.startMock === 'function') {
      var oS = window.startMock;
      window.startMock = function () {
        var sel = document.getElementById('mkpaper'), M = window.RRRMOCKS || {};
        if (!sel || !M[sel.value]) return oS.apply(this, arguments);
        var mins = +document.getElementById('mktime').value;
        mock = { set: M[sel.value].questions.slice(), ans: {}, end: Date.now() + mins * 60000, paper: sel.value };
        window.__mockActive = true; renderMockRun();
        clearInterval(window.__mt); window.__mt = setInterval(tickMock, 1000);
      };
    }
    if (typeof window.submitMock === 'function') {
      var oSub = window.submitMock;
      window.submitMock = function () {
        var isRRR = mock && window.RRRMOCKS && window.RRRMOCKS[mock.paper];
        var r = oSub.apply(this, arguments);
        if (isRRR) try {
          var cor = 0, wr = 0; mock.set.forEach(function (q) { var a = mock.ans[q.id]; if (a && a !== '__NA__') { if (a === q.a) cor++; else wr++; } });
          var big = document.querySelector('#view-mock .big');
          if (big) big.innerHTML = ((cor - wr / 3) * 4 / 3).toFixed(2) + ' / 200';
        } catch (e) {}
        return r;
      };
    }
    if (typeof window.renderHome === 'function') {
      var oH = window.renderHome;
      window.renderHome = function () {
        var r = oH.apply(this, arguments);
        try {
          document.querySelectorAll('#view-home .tile.locked').forEach(function (t) {
            if (/150/.test(t.textContent)) { t.classList.remove('locked'); t.style.cursor = 'pointer'; t.onclick = function () { show('mock'); }; var b = t.querySelector('.badge'); if (b) b.remove(); }
          });
        } catch (e) {}
        return r;
      };
    }
  }

  ready(function () {
    patchDailyQuiz();
    patchMocks();
    patchAnchorVoice();
    stripRelev();
    try { if (window.__cur_v === 'caraj' && typeof render === 'function') render('caraj'); } catch (e) {}
    var db = firebase.firestore();
    db.collection('cms').where('published', '==', true).get().then(function (snap) {
      var n = 0;
      snap.forEach(function (doc) {
        var x = doc.data();
        try { merge(x.type, JSON.parse(x.json)); n++; } catch (e) { console.warn('cms entry skipped', doc.id, e); }
      });
      stripRelev();
      refreshLatest();
      if (n && typeof render === 'function') { try { render(window.__cur_v || 'home'); } catch (e) {} }
    }).catch(function (e) { console.warn('cms load failed', e); });

  });
})();


/* Rajasthan Specific cards: optional sections only, no source tag, no empty "Practice questions" heading */
(function () {
  function patch() {
    if (typeof window.rsCard !== 'function' || typeof L2 !== 'function') return false;
    window.rsCard = function (it) {
      var theme = L2(it.theme_en, it.theme_hi), h = '<div class="card edcard">';
      if (theme) h += '<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="chip">' + esc(theme) + '</span></div>';
      h += '<h2 style="font-size:17px;color:var(--brand);margin:8px 0 2px">' + esc(L2(it.topic_en, it.topic_hi)) + '</h2>';
      var sec = function (en, hi, body) { return '<div class="edh">' + L2(en, hi) + '</div>' + body; };
      if (L2(it.why_en, it.why_hi)) h += sec('Why in news', 'समाचार में क्यों', '<p class="edp">' + L2(it.why_en, it.why_hi) + '</p>');
      if ((L2(it.about_en, it.about_hi) || []).length) h += sec('About &amp; key facts', 'परिचय व मुख्य तथ्य', '<div class="eddata">' + edList(L2(it.about_en, it.about_hi)) + '</div>');
      if (L2(it.issue_en, it.issue_hi)) h += sec('The issue', 'मुद्दा', '<p class="edp">' + L2(it.issue_en, it.issue_hi) + '</p>');
      if ((L2(it.steps_en, it.steps_hi) || []).filter(Boolean).length) h += sec('Government steps', 'सरकारी कदम', edList(L2(it.steps_en, it.steps_hi)));
      if (L2(it.stake_en, it.stake_hi)) h += sec('Stakeholders', 'हितधारक', '<p class="edp">' + L2(it.stake_en, it.stake_hi) + '</p>');
      if ((it.mcqs || []).length) h += sec('Practice questions', 'अभ्यास प्रश्न', it.mcqs.map(function (q) { return qCard(q); }).join(''));
      return h + '</div>';
    };
    return true;
  }
  if (!patch()) document.addEventListener('DOMContentLoaded', patch);
})();


/* Flash banner: exam-day notice (edit FLASH below; it hides itself after "until") */
(function () {
  var FLASH = {
    until: '2026-12-06',
    en: 'Best wishes to all RAS Prelims 2026 candidates! Tap for exam-day Dos & Don\'ts →',
    hi: 'RAS प्रारम्भिक परीक्षा 2026 के सभी अभ्यर्थियों को हार्दिक शुभकामनाएँ! परीक्षा दिवस के Dos & Don\'ts देखें →'
  };
  var NOTE = {
    en: {
      title: 'All the best for RAS Prelims 2026!',
      sub: 'Sunday, 6 December 2026 · 12:00 noon – 3:00 PM · Team RRRSHALA',
      dos: 'Dos', donts: 'Don\'ts',
      d: [
        'Reach the centre early. The gate closes at 11:00 AM sharp; no entry after that.',
        'Carry the printed admit card (with a recent, clear photo) and an original photo ID.',
        'Use the blue ball-point pen as instructed on your admit card.',
        'Fill exactly one bubble for every question. If you are not attempting a question, fill option E.',
        'Use the extra 10 minutes at the end to check that no question is left without a bubble.',
        'Fill roll number and booklet series on the OMR sheet carefully.',
        'Read each question fully, especially "NOT / incorrect" and statement-based questions.',
        'Attempt sure questions first; mark doubtful ones and come back to them.'
      ],
      n: [
        'Do not carry a mobile phone, smartwatch, Bluetooth device, calculator or any electronic item.',
        'Do not go with only the exam-city slip. It is not an admit card.',
        'Do not leave questions without any bubble (A–E). Leaving more than 10% blank can lead to disqualification.',
        'Do not guess blindly. One-third mark is deducted for every wrong answer.',
        'Do not fold or damage the OMR sheet, use whitener, or overwrite a bubble.',
        'Do not start new topics this morning; revise only what you know.',
        'Do not panic on a tough question. Move on and return later.'
      ],
      tipT: 'Motivational tip',
      tip: 'You have prepared for months; trust that preparation. One tough question does not decide your result, a calm mind does. Take a deep breath, read carefully and give your best. Your hard work will speak today!',
      foot: 'Always follow the instructions printed on your admit card and given by the invigilator.'
    },
    hi: {
      title: 'RAS प्रारम्भिक परीक्षा 2026 के लिए हार्दिक शुभकामनाएँ!',
      sub: 'रविवार, 6 दिसंबर 2026 · दोपहर 12:00 – 3:00 बजे · टीम RRRSHALA',
      dos: 'क्या करें', donts: 'क्या न करें',
      d: [
        'केन्द्र पर समय से पहले पहुँचें। गेट ठीक 11:00 बजे बंद होगा, उसके बाद प्रवेश नहीं मिलेगा।',
        'प्रिंटेड प्रवेश-पत्र (हाल की साफ़ फ़ोटो सहित) और मूल फ़ोटो पहचान-पत्र साथ रखें।',
        'प्रवेश-पत्र के निर्देशानुसार नीले बॉल-पॉइंट पेन का ही प्रयोग करें।',
        'हर प्रश्न का कोई एक ही गोला भरें। जो प्रश्न हल नहीं कर रहे, उसमें विकल्प E भरें।',
        'अंत में मिलने वाले अतिरिक्त 10 मिनट में जाँचें कि कोई प्रश्न बिना गोले के न रहे।',
        'OMR शीट पर रोल नंबर और पुस्तिका सीरीज़ ध्यान से भरें।',
        'हर प्रश्न पूरा पढ़ें, विशेषकर "असत्य / सही नहीं" और कथन-आधारित प्रश्न।',
        'पहले पक्के प्रश्न हल करें; संदेह वाले प्रश्नों पर निशान लगाकर बाद में लौटें।'
      ],
      n: [
        'मोबाइल, स्मार्टवॉच, ब्लूटूथ, कैलकुलेटर या कोई भी इलेक्ट्रॉनिक उपकरण साथ न ले जाएँ।',
        'केवल परीक्षा-शहर की सूचना पर्ची लेकर न जाएँ। वह प्रवेश-पत्र नहीं है।',
        'कोई प्रश्न बिना गोले (A–E) के न छोड़ें। 10% से अधिक प्रश्न खाली छोड़ने पर अयोग्य घोषित किया जा सकता है।',
        'अंधाधुंध अनुमान न लगाएँ। हर गलत उत्तर पर एक-तिहाई अंक कटेगा।',
        'OMR शीट को न मोड़ें, न फाड़ें, व्हाइटनर न लगाएँ और गोले पर ओवरराइटिंग न करें।',
        'आज सुबह कोई नया टॉपिक शुरू न करें; जो पढ़ा है वही दोहराएँ।',
        'कठिन प्रश्न पर घबराएँ नहीं। आगे बढ़ें, बाद में लौटें।'
      ],
      tipT: 'प्रेरक सुझाव',
      tip: 'आपने महीनों मेहनत की है, उस तैयारी पर भरोसा रखें। एक कठिन प्रश्न परिणाम तय नहीं करता, शांत मन करता है। गहरी साँस लें, ध्यान से पढ़ें और अपना सर्वश्रेष्ठ दें। आज आपकी मेहनत बोलेगी!',
      foot: 'प्रवेश-पत्र पर छपे और वीक्षक द्वारा दिए गए निर्देशों का ही पालन करें।'
    }
  };
  function isHi() { return (typeof LANG !== 'undefined' && LANG === 'hi'); }
  function showNote() {
    var old = document.getElementById('rrrNote'); if (old) old.remove();
    var t = NOTE[isHi() ? 'hi' : 'en'];
    function list(a, c) { return '<ul style="margin:6px 0 14px;padding-left:20px">' + a.map(function (x) { return '<li style="margin:5px 0;color:' + c + '">' + x + '</li>'; }).join('') + '</ul>'; }
    var ov = document.createElement('div');
    ov.id = 'rrrNote';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px';
    ov.innerHTML = '<div style="background:#fff;color:#23252e;max-width:640px;width:100%;max-height:88vh;overflow:auto;border-radius:14px;padding:20px 22px;font:15px/1.5 system-ui,sans-serif;position:relative;box-shadow:0 10px 30px rgba(0,0,0,.3)">' +
      '<button aria-label="Close" data-x="1" style="position:absolute;right:12px;top:8px;background:none;border:0;font:700 24px system-ui;color:#23252e;cursor:pointer">×</button>' +
      '<div style="font:800 20px system-ui,sans-serif;color:#b3261e;margin-right:24px">🎯 ' + t.title + '</div>' +
      '<div style="color:#555;font-size:13px;margin:4px 0 14px">' + t.sub + '</div>' +
      '<div style="background:#fff7e0;border-left:4px solid #e8a020;border-radius:8px;padding:10px 12px;margin-bottom:14px"><div style="font-weight:600">🌟 ' + NOTE.hi.tip + '</div></div>' +
      '<div style="font-weight:800;color:#1b7a3a">✅ ' + t.dos + '</div>' + list(t.d, '#23252e') +
      '<div style="font-weight:800;color:#b3261e">❌ ' + t.donts + '</div>' + list(t.n, '#23252e') +
      '<div style="font-size:12.5px;color:#666;border-top:1px solid #eee;padding-top:10px">' + t.foot + '</div></div>';
    ov.onclick = function (e) { if (e.target === ov || e.target.getAttribute('data-x')) ov.remove(); };
    document.body.appendChild(ov);
  }
  function showFlash() {
    if (document.getElementById('rrrFlash')) return;
    if (new Date() > new Date(FLASH.until + 'T23:59:59+05:30')) return;
    try { if (localStorage.getItem('rrrFlashClosed') === FLASH.en) return; } catch (e) {}
    var hi = isHi();
    var bar = document.createElement('div');
    bar.id = 'rrrFlash';
    bar.style.cssText = 'position:sticky;top:0;z-index:9998;display:flex;align-items:center;gap:10px;justify-content:center;' +
      'background:linear-gradient(90deg,#e8a020,#f7d977);color:#23252e;font:700 14px system-ui,sans-serif;padding:9px 40px 9px 14px;' +
      'text-align:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.15)';
    bar.innerHTML = '<span style="background:#b3261e;color:#fff;border-radius:6px;padding:2px 7px;font-size:11px;animation:rrrBlink 1.2s infinite">' +
      (hi ? 'आज' : 'TODAY') + '</span><span>' + (hi ? FLASH.hi : FLASH.en) + '</span>' +
      '<button aria-label="Close" style="position:absolute;right:10px;background:none;border:0;font:700 18px system-ui;color:#23252e;cursor:pointer">×</button>';
    var st = document.createElement('style'); st.textContent = '@keyframes rrrBlink{50%{opacity:.35}}'; document.head.appendChild(st);
    bar.onclick = function (e) {
      if (e.target.tagName === 'BUTTON') { bar.remove(); try { localStorage.setItem('rrrFlashClosed', FLASH.en); } catch (x) {} return; }
      showNote();
    };
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showFlash); else showFlash();
})();

// Current Affairs mock set: latest 100 questions, fixed 100 minutes
(function () {
  function apply() {
    if (typeof window.startMock !== 'function' || typeof CA === 'undefined') return setTimeout(apply, 500);
    if (window.__ca100) return; window.__ca100 = true;
    var oS = window.startMock;
    window.startMock = function () {
      var sel = document.getElementById('mkpaper');
      if (!sel || sel.value !== 'ca') return oS.apply(this, arguments);
      mock = { set: CA.slice(-100), ans: {}, end: Date.now() + 100 * 60000, paper: 'ca' };
      window.__mockActive = true; renderMockRun();
      clearInterval(window.__mt); window.__mt = setInterval(tickMock, 1000);
    };
    var oR = window.renderMock;
    if (typeof oR === 'function') window.renderMock = function () {
      var r = oR.apply(this, arguments);
      try {
        var sel = document.getElementById('mkpaper'), tm = document.getElementById('mktime');
        if (sel) {
          var o = sel.querySelector('option[value="ca"]');
          if (o) o.textContent = LANG === 'hi' ? 'CA सेट (100 प्रश्न · 100 मिनट)' : 'Current Affairs set (100 Q · 100 min)';
          var sync = function () {
            if (!tm) return;
            if (sel.value === 'ca') {
              if (!tm.querySelector('option[value="100"]')) { var x = document.createElement('option'); x.value = '100'; x.textContent = '100'; tm.appendChild(x); }
              tm.value = '100'; tm.disabled = true;
            } else tm.disabled = false;
          };
          sel.addEventListener('change', sync); sync();
        }
      } catch (e) {}
      return r;
    };
  }
  apply();
})();

// Current Affairs Quiz: its own section, kept separate from the Sujas quiz
(function () {
  function isCA(g) { return /^Current Affairs Quiz/i.test((g && g.label_en) || ''); }
  function setMode(ca) {
    if (typeof SUJASQ === 'undefined') return;
    var seen = {}, all = [];
    SUJASQ.concat(window.__sjStash || []).forEach(function (g) { if (g && !seen[g.code]) { seen[g.code] = 1; all.push(g); } });
    var keep = all.filter(function (g) { return isCA(g) === ca; });
    window.__sjStash = all.filter(function (g) { return isCA(g) !== ca; });
    SUJASQ.splice.apply(SUJASQ, [0, SUJASQ.length].concat(keep));
    if (!keep.some(function (g) { return g.code === window.__sjm; }) && window.__sjm !== 'ALL') window.__sjm = keep[0] ? keep[0].code : 'ALL';
  }
  function label() { return LANG === 'hi' ? 'करंट अफेयर्स क्विज़' : 'Current Affairs Quiz'; }
  function init() {
    if (typeof window.renderSujas !== 'function' || typeof window.show !== 'function' || typeof SUJASQ === 'undefined') return setTimeout(init, 400);
    if (window.__caq) return; window.__caq = true;
    var oR = window.renderSujas;
    window.renderSujas = function () {
      if (!window.__sjActive) setMode(!!window.__caMode);
      var r = oR.apply(this, arguments);
      try {
        var el = document.getElementById('view-sujas'), hi = LANG === 'hi';
        el.querySelectorAll('p').forEach(function (p) { if (/Copying\/downloading|कॉपी\/डाउनलोड/.test(p.textContent)) p.remove(); });
        if (window.__caMode && !window.__sjActive) {
          var h = el.querySelector('h2.h-sec'); if (h) h.textContent = label();
          var ds = h && h.nextElementSibling; if (ds) ds.textContent = hi ? 'मासिक करंट अफेयर्स प्रश्न। माह व प्रश्न-संख्या चुनकर क्विज़ शुरू करें।' : 'Monthly current affairs questions. Choose a month and set size, then start the quiz.';
        }
        if (window.__caMode) { var vt = document.getElementById('vtitle'); if (vt) vt.textContent = label(); }
      } catch (e) {}
      return r;
    };
    var oS = window.show;
    window.show = function (v) {
      if (v === 'caquiz') {
        if (!window.__caMode) window.__sjActive = false;
        window.__caMode = true;
        var r = oS.call(this, 'sujas');
        document.querySelectorAll('#nav [data-v]').forEach(function (b) { b.classList.toggle('active', b.dataset.v === 'caquiz'); });
        return r;
      }
      if (v === 'sujas' && window.__caMode) { window.__caMode = false; window.__sjActive = false; }
      return oS.apply(this, arguments);
    };
    try { show = window.show; } catch (e) {}
    var dq = document.querySelector('#nav [data-v="dailyquiz"]');
    if (dq && !document.querySelector('#nav [data-v="caquiz"]')) {
      var b = dq.cloneNode(true); b.dataset.v = 'caquiz'; b.classList.remove('active');
      b.removeAttribute('onclick'); b.onclick = function (e) { if (e) e.preventDefault(); window.show('caquiz'); };
      b.innerHTML = '📝 ' + label();
      dq.parentNode.insertBefore(b, dq.nextSibling);
    }
    if (typeof window.botSheet === 'function') {
      var oB = window.botSheet;
      window.botSheet = function (w) {
        var r = oB.apply(this, arguments);
        try {
          if (w === 'quiz') {
            var p = document.getElementById('botsheet-panel'), it = p && p.querySelector('.sh-item');
            if (it && !p.querySelector('[data-caq]')) {
              var n = it.cloneNode(false); n.setAttribute('data-caq', '1'); n.removeAttribute('onclick');
              n.innerHTML = '<span>📝 ' + label() + '</span>';
              n.onclick = function () { try { botClose(); } catch (e) {} window.show('caquiz'); };
              var last = p.querySelectorAll('.sh-item'); last = last[last.length - 1]; last.parentNode.insertBefore(n, last.nextSibling);
            }
          }
        } catch (e) {}
        return r;
      };
    }
  }
  init();
})();

// News maps: items with a "map" field ({lat, lon, zoom, label}) get a small location map under the card
(function () {
  function bbox(m) { var z = m.zoom || 5, d = 180 / Math.pow(2, z); return [m.lon - d, m.lat - d / 2, m.lon + d, m.lat + d / 2].map(function (x) { return x.toFixed(3); }).join(','); }
  function addMaps() {
    var host = document.getElementById('newsbody');
    if (!host || typeof NEWS_BYDATE === 'undefined') return;
    var vn = document.getElementById('view-news');
    if (vn) {
      vn.querySelectorAll('.small.muted, .muted.small').forEach(function (el) {
        var tx = el.textContent.trim();
        if (/^(Source|स्रोत)\s*:/i.test(tx)) el.remove();
        else if (/The Hindu|Hindustan|TOI/.test(tx)) el.textContent = LANG === 'hi' ? 'द्विभाषी दैनिक समाचार सार। नीचे कैलेंडर से दिनांक चुनें।' : 'Bilingual daily news digest. Pick a date below.';
      });
    }
    var items = [];
    Object.keys(NEWS_BYDATE).forEach(function (k) { ((NEWS_BYDATE[k] || {}).digest || []).forEach(function (d) { if (d && d.map) items.push(d); }); });
    if (!items.length) return;
    host.querySelectorAll('.card').forEach(function (card) {
      if (card.querySelector('.rrr-map')) return;
      var b = card.querySelector('b'); if (!b) return;
      var t = b.textContent.trim();
      var d = items.filter(function (x) { return x.head_en === t || x.head_hi === t; })[0];
      if (!d) return;
      var m = d.map, box = document.createElement('div');
      box.className = 'rrr-map'; box.style.cssText = 'margin-top:8px';
      box.innerHTML = '<iframe title="map" loading="lazy" style="width:100%;height:230px;border:0;border-radius:10px" src="https://www.openstreetmap.org/export/embed.html?bbox=' + bbox(m) + '&layer=mapnik&marker=' + m.lat + ',' + m.lon + '"></iframe>' +
        '<div class="small muted" style="margin-top:3px">📍 ' + (m.label || '') + '</div>';
      (card.querySelector('ul') || card).insertAdjacentElement('afterend', box);
    });
  }
  var ob = new MutationObserver(function () { clearTimeout(window.__rrrMapT); window.__rrrMapT = setTimeout(addMaps, 150); });
  function start() { ob.observe(document.body, { childList: true, subtree: true }); addMaps(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* rrr-info: mind-map / infographic card for news items that carry an "info" field */
(function () {
  var COL = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];
  function e(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var STY = ['tiles', 'radial', 'spine', 'flow', 'table', 'band'];
  function lis(l, fs) { return (l || []).map(function (x) { return '<li>' + e(x) + '</li>'; }).join(''); }
  window.rrrInfo = function (it, hi, ix) {
    var f = it && it.info; if (!f) return '';
    var c = hi ? (f.c_hi || f.c_en) : f.c_en, br = (hi ? (f.b_hi || f.b_en) : f.b_en) || [];
    var h = 0; String(f.c_en || '').split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 997; });
    var st = f.s || STY[(typeof ix === 'number' ? ix : h) % STY.length];
    var wrap = 'class="rrr-info" data-style="' + st + '" style="margin-top:10px;border-radius:12px;';
    if (st === 'radial') {
      var pos = ['1/1', '1/3', '3/1', '3/3', '2/1', '2/3'];
      return '<div ' + wrap + 'padding:12px;background:#f7f9fc;border:1px solid #dfe6f1">' +
        '<div style="display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:auto auto auto;gap:8px;align-items:center">' +
        '<div style="grid-area:2/2;justify-self:center;width:118px;height:118px;border-radius:50%;background:radial-gradient(circle,#1f2a44,#34466e);color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:13px;padding:10px;box-shadow:0 0 0 6px #dfe6f1">' + e(c) + '</div>' +
        br.slice(0, 6).map(function (b, i) { var col = COL[i % COL.length]; return '<div style="grid-area:' + pos[i] + ';background:#fff;border:2px solid ' + col + ';border-radius:14px;padding:7px 9px"><div style="font-weight:700;color:' + col + ';font-size:12.5px">' + e(b.t) + '</div><ul style="margin:3px 0 0;padding-left:15px;font-size:12px;line-height:1.4">' + lis(b.l) + '</ul></div>'; }).join('') +
        '</div></div>';
    }
    if (st === 'spine') {
      return '<div ' + wrap + 'padding:12px 12px 6px;background:#fffdf7;border:1px dashed #d8c9a3">' +
        '<div style="font-weight:800;font-size:14px;color:#7a4b00;margin-bottom:8px">🌳 ' + e(c) + '</div>' +
        '<div style="border-left:3px solid #d8c9a3;margin-left:8px;padding-left:14px">' +
        br.map(function (b, i) { var col = COL[i % COL.length]; return '<div style="position:relative;margin-bottom:10px"><span style="position:absolute;left:-22px;top:3px;width:13px;height:13px;border-radius:50%;background:' + col + ';border:2px solid #fffdf7"></span><b style="color:' + col + ';font-size:13px">' + e(b.t) + '</b><div style="font-size:12.5px;color:#333;line-height:1.45">' + (b.l || []).map(e).join(' &nbsp;•&nbsp; ') + '</div></div>'; }).join('') +
        '</div></div>';
    }
    if (st === 'flow') {
      return '<div ' + wrap + 'padding:12px;background:#f3fbf7;border:1px solid #cfe9dc">' +
        '<div style="text-align:left;font-weight:800;color:#065f46;font-size:14px;margin-bottom:8px">➤ ' + e(c) + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:stretch">' +
        br.map(function (b, i) { var col = COL[(i + 1) % COL.length]; return (i ? '<div style="align-self:center;font-size:18px;color:#94a3b8">➜</div>' : '') + '<div style="flex:1 1 140px;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)"><div style="background:' + col + ';color:#fff;font-weight:700;font-size:12.5px;padding:5px 9px">' + (i + 1) + '. ' + e(b.t) + '</div><ul style="margin:6px 0;padding-left:20px;font-size:12px;line-height:1.4">' + lis(b.l) + '</ul></div>'; }).join('') +
        '</div></div>';
    }
    if (st === 'table') {
      return '<div ' + wrap + 'overflow:hidden;border:1px solid #e5e7eb;background:#fff">' +
        '<div style="background:#7c3aed;color:#fff;font-weight:700;padding:8px 12px;font-size:14px">📋 ' + e(c) + '</div>' +
        '<table style="width:100%;border-collapse:collapse;font-size:12.5px">' +
        br.map(function (b, i) { return '<tr style="background:' + (i % 2 ? '#faf5ff' : '#fff') + '"><td style="padding:7px 10px;font-weight:700;color:#5b21b6;width:32%;vertical-align:top;border-top:1px solid #ede9fe">' + e(b.t) + '</td><td style="padding:7px 10px;border-top:1px solid #ede9fe;line-height:1.45">' + (b.l || []).map(e).join('<br>') + '</td></tr>'; }).join('') +
        '</table></div>';
    }
    if (st === 'band') {
      return '<div ' + wrap + 'overflow:hidden;background:#fff;border:1px solid #fde2c4">' +
        '<div style="background:linear-gradient(90deg,#f59e0b,#ef4444);color:#fff;padding:10px 12px;font-weight:800;font-size:15px">⚡ ' + e(c) + '</div>' +
        '<div style="padding:8px 12px">' +
        br.map(function (b, i) { var col = COL[(i + 2) % COL.length]; return '<div style="display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:' + (i < br.length - 1 ? '1px dotted #f3d9b5' : '0') + '"><span style="flex:0 0 auto;background:' + col + '1a;color:' + col + ';border:1px solid ' + col + ';border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700">' + e(b.t) + '</span><span style="font-size:12.5px;line-height:1.5">' + (b.l || []).map(e).join(' · ') + '</span></div>'; }).join('') +
        '</div></div>';
    }
    return '<div ' + wrap + 'border:1px solid #e6e1d6;padding:12px;background:#fbfaf6">' +
      '<div style="text-align:center;margin-bottom:10px"><span style="display:inline-block;background:#1f2a44;color:#fff;font-weight:700;padding:7px 14px;border-radius:999px;font-size:14px">🧠 ' + e(c) + '</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">' +
      br.map(function (b, i) { var col = COL[i % COL.length]; return '<div style="border-top:4px solid ' + col + ';background:#fff;border-radius:10px;padding:8px 10px;box-shadow:0 1px 2px rgba(0,0,0,.06)"><div style="font-weight:700;color:' + col + ';font-size:13px;margin-bottom:4px">' + e(b.t) + '</div><ul style="margin:0;padding-left:16px;font-size:12.5px;line-height:1.45">' + lis(b.l) + '</ul></div>'; }).join('') +
      '</div></div>';
  };
  function addInfo() {
    var host = document.getElementById('newsbody'); if (!host || typeof NEWS_BYDATE === 'undefined') return;
    var items = []; Object.keys(NEWS_BYDATE).forEach(function (k) { ((NEWS_BYDATE[k] || {}).digest || []).forEach(function (d) { if (d && d.info) items.push(d); }); });
    if (!items.length) return;
    host.querySelectorAll('.card').forEach(function (card, ci) {
      if (card.querySelector('.rrr-info')) return;
      var b = card.querySelector('b'); if (!b) return; var t = b.textContent.trim();
      var d = items.filter(function (x) { return x.head_en === t || x.head_hi === t; })[0]; if (!d) return;
      var hi = d.head_hi === t && d.head_en !== t;
      var w = document.createElement('div'); w.innerHTML = window.rrrInfo(d, hi, ci);
      var anchor = card.querySelector('.rrr-map') || card.querySelector('ul') || b;
      anchor.insertAdjacentElement('afterend', w.firstChild);
    });
  }
  var tm = null;
  try { new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = null; try { addInfo(); } catch (x) {} }, 300); }).observe(document.body, { childList: true, subtree: true }); } catch (x) {}
})();

// RAS Mains 2026: new syllabus items tab (content and code in /mains-new.js)
(function () {
  try { var s = document.createElement('script'); s.src = '/mains-new.js?t=' + Math.floor(Date.now() / 600000); s.defer = true; document.head.appendChild(s); } catch (e) {}
})();

// RAS Mains PYQ model answers tab (content and code in /mains-pyq.js)
(function () {
  try { var s = document.createElement('script'); s.src = '/mains-pyq.js?t=' + Math.floor(Date.now() / 600000); s.defer = true; document.head.appendChild(s); } catch (e) {}
})();

// Home flash notice: Daily Mains module — picks the current module by IST date (no edit needed when a module ends)
(function () {
  var MODS = [
    { p: '/sociology-daily/', s: '2026-12-14', e: '2026-12-20', en: 'Sociology Daily', hi: 'समाजशास्त्र दैनिक', sc: 'Sociology', de: '14–20 Dec', dh: '14–20 दिसंबर' },
    { p: '/management-daily/', s: '2026-12-21', e: '2026-12-27', en: 'Management Daily', hi: 'प्रबंधन दैनिक', sc: 'Management', de: '21–27 Dec', dh: '21–27 दिसंबर' },
    { p: '/accounting-auditing-daily/', s: '2026-12-28', e: '2027-01-03', en: 'Accounting & Auditing Daily', hi: 'लेखांकन एवं अंकेक्षण दैनिक', sc: 'Accounting_Auditing', de: '28 Dec – 3 Jan', dh: '28 दिसंबर – 3 जनवरी' },
    { p: '/behaviour-daily/', s: '2027-01-04', e: '2027-01-10', en: 'Behaviour Daily', hi: 'व्यवहार दैनिक', sc: 'Behaviour', de: '4–10 Jan', dh: '4–10 जनवरी' },
    { p: '/ethics-daily/', s: '2027-01-18', e: '2027-01-24', en: 'Ethics Daily', hi: 'नीतिशास्त्र दैनिक', sc: 'Ethics', de: '18–24 Jan', dh: '18–24 जनवरी' }
  ];
  function hi() { return (document.documentElement.lang || '').indexOf('hi') === 0; }
  function istToday() { var d = new Date(Date.now() + 5.5 * 3600000); return d.toISOString().slice(0, 10); }
  function pick() {
    var t = istToday(), cur = null, next = null;
    for (var i = 0; i < MODS.length; i++) {
      if (t >= MODS[i].s && t <= MODS[i].e) cur = MODS[i];
      else if (t < MODS[i].s && !next) next = MODS[i];
    }
    return { cur: cur, next: next };
  }
  function btn(href, txt, bg, blank) {
    return '<a href="' + href + '"' + (blank ? ' target="_blank" rel="noopener"' : '') + ' style="display:inline-block;margin-top:6px;margin-right:8px;padding:5px 12px;border-radius:8px;background:' + bg + ';color:#fff;font-weight:700;text-decoration:none">' + txt + '</a>';
  }
  function sched(m, h) { return '/RAS_Mains_2026_' + m.sc + '_Daily_Schedule_' + (h ? 'Hindi' : 'English') + '_RRRShala.pdf'; }
  function add() {
    var home = document.getElementById('view-home'); if (!home || home.querySelector('.soc-flash')) return;
    var hero = home.querySelector('.hero'); if (!hero) return;
    var r = pick(); if (!r.cur && !r.next) return;
    var h = hi(), d = document.createElement('div'), m = r.cur || r.next, live = !!r.cur;
    d.className = 'ak-flash soc-flash';
    d.style.cssText = 'margin:14px 0;padding:14px 16px;border-radius:12px;background:#e8f4ee;border:1px solid #b9dcc8;border-left:5px solid #2e9e5b';
    var html = '<div style="font-weight:700;font-size:16px;margin-bottom:4px">&#128227; ' +
      (live ? (h ? 'नया मॉड्यूल — ' + m.hi + ' (' + m.dh + ')' : 'New module — ' + m.en + ' (' + m.de + ')')
            : (h ? 'अगला मॉड्यूल — ' + m.hi + ' (' + m.dh + ')' : 'Next module — ' + m.en + ' (' + m.de + ')')) +
      ' <span class="ak-new">' + (live ? (h ? 'अब उपलब्ध' : 'LIVE') : (h ? 'जल्द' : 'SOON')) + '</span></div><div style="font-size:14px">' +
      (h ? 'हर टॉपिक पर सुबह 9 बजे नोट्स व अभ्यास प्रश्न और रात 9 बजे आदर्श उत्तर। '
         : 'Notes and practice questions on each topic at 9 AM; model answers at 9 PM. ') +
      (live ? btn(m.p, h ? 'आज का मॉड्यूल खोलें →' : 'Open today\'s module →', '#2e9e5b') : '') +
      btn(sched(m, h), '&#128196; ' + (h ? 'समय सारणी (PDF)' : 'Time schedule (PDF)'), '#1d6b45', true);
    if (live && r.next) {
      html += '<div style="font-size:13px;margin-top:8px;color:#2b4a3a">' + (h ? 'अगला मॉड्यूल: ' + r.next.hi + ' (' + r.next.dh + ') — ' : 'Next: ' + r.next.en + ' (' + r.next.de + ') — ') +
        '<a href="' + sched(r.next, h) + '" target="_blank" rel="noopener" style="color:#1d6b45;font-weight:700">' + (h ? 'समय सारणी' : 'schedule') + '</a></div>';
    }
    d.innerHTML = html + '</div>';
    hero.parentNode.insertBefore(d, hero.nextSibling);
  }
  function start() {
    add();
    var home = document.getElementById('view-home');
    try { if (home) new MutationObserver(function () { add(); }).observe(home, { childList: true }); } catch (x) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();

// Interactive layer: news read-tracking/filters/flashcards/quick check, Rajasthan district map, editorial submit -> model answer (/news-interactive.js)
(function () {
  try { var s = document.createElement('script'); s.src = '/news-interactive.js?t=' + Math.floor(Date.now() / 600000); s.defer = true; document.head.appendChild(s); } catch (e) {}
})();

// Coloured cards for Today's News and Rajasthan Specific (/news-style.js)
(function () {
  try { var s = document.createElement('script'); s.src = '/news-style.js?t=' + Math.floor(Date.now() / 600000); s.defer = true; document.head.appendChild(s); } catch (e) {}
})();

// Current Affairs Mains Practice Questions (/mains-practice/): sidebar button, mobile sheet item, homepage notice
(function () {
  var U = '/mains-practice/';
  function hi() { return (document.documentElement.lang || '').indexOf('hi') === 0; }
  function nm() { return hi() ? 'करंट अफ़ेयर्स मुख्य परीक्षा अभ्यास प्रश्न' : 'Current Affairs Mains Practice Questions'; }
  function add() {
    try {
      var nav = document.getElementById('nav'), b = document.getElementById('mpqNav');
      if (nav && !b) {
        b = document.createElement('button'); b.id = 'mpqNav'; b.type = 'button';
        b.innerHTML = '<span class="lf"><span class="ic">✍️</span><span class="tx" style="white-space:normal;overflow:visible;text-align:left;line-height:1.3"></span></span>';
        b.addEventListener('click', function (e) { e.stopPropagation(); location.href = U; });
        var after = nav.querySelector('[data-v="mainspyq"]') || nav.querySelector('[data-v="mainsnew"]') || nav.querySelector('[data-v="mains"]');
        if (after && after.parentNode) after.parentNode.insertBefore(b, after.nextSibling); else nav.appendChild(b);
      }
      if (b && b.querySelector('.tx').textContent !== nm()) b.querySelector('.tx').textContent = nm();
      var pnl = document.getElementById('botsheet-panel'), ref = pnl && pnl.querySelector('[data-pq],[data-mn]');
      if (ref && !pnl.querySelector('[data-mpq]')) {
        var it = document.createElement('div'); it.className = ref.className; it.setAttribute('data-mpq', '1'); it.innerHTML = '<span>✍️ ' + nm() + '</span>';
        it.addEventListener('click', function () { location.href = U; }); ref.parentNode.insertBefore(it, ref.nextSibling);
      }
      var home = document.getElementById('view-home'), hero = home && (home.querySelector('.soc-flash') || home.querySelector('.hero'));
      if (hero && !home.querySelector('.mpq-flash')) {
        var d = document.createElement('a'); d.className = 'mpq-flash'; d.href = U;
        d.style.cssText = 'display:block;margin:14px 0;padding:14px 16px;border-radius:12px;background:#fdf3dc;border:1px solid #ecd49a;color:#23252e;text-decoration:none';
        d.innerHTML = '<b style="font-size:16px">✍️ ' + nm() + ' →</b><div style="font-size:14px">' + (hi() ? 'माहवार प्रश्न, मॉडल उत्तर, समयबद्ध लेखन और लघु टेस्ट' : 'Month-wise questions, model answers, timed writing and mini tests') + '</div>';
        hero.parentNode.insertBefore(d, hero.nextSibling);
      }
    } catch (e) {}
  }
  var tm = null;
  function later() { if (tm) return; tm = setTimeout(function () { tm = null; add(); }, 300); }
  function start() { add(); try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();


// "Explained" video series card on the homepage
(function () {
  function hi() { return (document.documentElement.lang || '').indexOf('hi') === 0; }
  function add() {
    try {
      var home = document.getElementById('view-home'), hero = home && home.querySelector('.hero'); if (!hero) return;
      var k = hi() ? 'hi' : 'en', d = home.querySelector('.expl-flash');
      if (!d) { d = document.createElement('a'); d.className = 'expl-flash'; d.href = '/explained/cuba-america/'; d.style.cssText = 'display:flex;gap:14px;align-items:center;margin:14px 0;padding:12px 14px;border-radius:12px;background:#23252e;color:#fff;text-decoration:none'; hero.parentNode.insertBefore(d, hero.nextSibling); }
      if (d.getAttribute('data-l') === k) return;
      d.setAttribute('data-l', k);
      d.innerHTML = '<img src="/explained/cuba-america/thumbnail.jpg" alt="" style="width:128px;border-radius:8px;flex:none"><div><b style="font-size:16px;color:#f3c97a">▶ Explained · ' + (hi() ? 'नया वीडियो' : 'New video') + '</b><div style="font-size:14px">' + (hi() ? 'क्यूबा से इतना क्यों चिढ़ता है अमेरिका? भारत की रोटी से बम तक की कहानी' : 'Why is America so angry with Cuba? From the Bread of India to bombs') + '</div></div>';
    } catch (e) {}
  }
  var tm = null;
  function later() { if (tm) return; tm = setTimeout(function () { tm = null; add(); }, 300); }
  function start() { add(); try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
// Channel links row at the end of the homepage. To add Telegram, put its https://t.me/... address in TG.
(function () {
  var YT = 'https://www.youtube.com/@RRRSHALA', YT_LIVE = true, TG = ''; // YT_LIVE = true once the channel has videos
  function hi() { return (document.documentElement.lang || '').indexOf('hi') === 0; }
  function btn(u, bg, t) { return '<a href="' + u + '" target="_blank" rel="noopener" style="display:inline-block;margin:6px 8px 0 0;padding:9px 16px;border-radius:9px;background:' + bg + ';color:#fff;font-weight:700;font-size:14px;text-decoration:none">' + t + '</a>'; }
  function add() {
    try {
      var home = document.getElementById('view-home'); if (!home || !home.querySelector('.hero')) return;
      var d = home.querySelector('.chan-row'), k = hi() ? 'hi' : 'en';
      if (!d) { d = document.createElement('div'); d.className = 'chan-row'; d.style.cssText = 'margin:16px 0;padding:14px 16px;border-radius:12px;background:#fff;border:1px solid #e4e2da;color:#23252e'; home.appendChild(d); }
      if (d.getAttribute('data-l') === k) return;
      d.setAttribute('data-l', k);
      d.innerHTML = '<b style="font-size:16px">' + (hi() ? 'RRRSHALA से जुड़ें' : 'Connect with RRRSHALA') + '</b><div>' +
        (YT_LIVE ? btn(YT, '#c4161c', hi() ? '▶ YouTube चैनल' : '▶ YouTube channel') :
          '<span style="display:inline-block;margin:6px 8px 0 0;padding:9px 16px;border-radius:9px;background:#f3f1ea;border:1px solid #d9d5c8;color:#23252e;font-weight:700;font-size:14px">▶ ' + (hi() ? 'YouTube चैनल: जल्द आ रहा है' : 'YouTube channel: Coming soon') + '</span>') +
        (TG ? btn(TG, '#1d76a8', hi() ? '✈ Telegram चैनल' : '✈ Telegram channel') : '') + '</div>';
    } catch (e) {}
  }
  var tm = null;
  function later() { if (tm) return; tm = setTimeout(function () { tm = null; add(); }, 300); }
  function start() { add(); try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// Handwritten answer upload (photo) with queued evaluation (/answer-upload.js)
(function () {
  try { var s = document.createElement('script'); s.src = '/answer-upload.js?t=' + Math.floor(Date.now() / 600000); s.defer = true; document.head.appendChild(s); } catch (e) {}
})();
