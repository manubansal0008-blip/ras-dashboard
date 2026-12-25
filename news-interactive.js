/* RRR Shala — interactive layer for Today's News, Editorial answer writing and the Rajasthan district map.
   Loaded by cms-loader.js. Works on top of the existing renderers (renderNews / edCard) without changing them. */
(function () {
  'use strict';
  function LG() { try { return (typeof LANG !== 'undefined' ? LANG : window.LANG) || 'en'; } catch (e) { return window.LANG || 'en'; } }
  function HI() { return LG() === 'hi'; }
  function L(en, hi) { return HI() ? hi : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hasNews() { return typeof NEWS_BYDATE !== 'undefined'; }

  /* ---------- styles ---------- */
  var css = [
    '.nx-bar{position:sticky;top:0;z-index:5;background:#fff;border:1px solid #e6e1d6;border-radius:12px;padding:10px 12px;margin:10px 0;box-shadow:0 2px 6px rgba(0,0,0,.05)}',
    '.nx-prog{height:8px;background:#eef0f4;border-radius:99px;overflow:hidden;margin-top:6px}.nx-prog i{display:block;height:100%;background:linear-gradient(90deg,#10b981,#059669);width:0;transition:width .4s}',
    '.nx-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.nx-chip{border:1px solid #d9dce5;background:#fafbfc;border-radius:99px;padding:4px 11px;font-size:12.5px;cursor:pointer}.nx-chip.on{background:#1f2a44;color:#fff;border-color:#1f2a44}',
    '.nx-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.nx-btn{border:1px solid #d9dce5;background:#fff;border-radius:8px;padding:5px 10px;font-size:12.5px;cursor:pointer}.nx-btn.on{background:#ecfdf5;border-color:#10b981;color:#047857;font-weight:600}.nx-btn.bm.on{background:#fff7e6;border-color:#f59e0b;color:#b45309}',
    '.nx-card-read{opacity:.72}.nx-card-read b:first-child{text-decoration:line-through;text-decoration-color:#10b98188}',
    '.nx-gk{list-style:none;margin:6px 0 0 -18px!important}.nx-gk li{background:#f5f3ff;border:1px dashed #a78bfa;border-radius:10px;padding:7px 10px;margin:5px 0;cursor:pointer;position:relative}',
    '.nx-gk li .nx-ans{filter:blur(5px);transition:filter .25s;user-select:none}.nx-gk li.open .nx-ans{filter:none;user-select:auto}.nx-gk li .nx-tag{font-weight:700;color:#6d28d9;margin-right:4px}.nx-gk li .nx-hint{position:absolute;right:10px;top:7px;font-size:11px;color:#7c3aed}.nx-gk li.open .nx-hint{display:none}',
    '.nx-quiz{background:#fff;border:2px solid #1f2a44;border-radius:14px;padding:14px;margin:14px 0}.nx-q{border-top:1px solid #eef0f4;padding:10px 0}.nx-q:first-of-type{border-top:0}.nx-qt{white-space:pre-line;font-weight:600;font-size:14px}',
    '.nx-op{display:block;width:100%;text-align:left;border:1px solid #d9dce5;background:#fafbfc;border-radius:9px;padding:7px 10px;margin:5px 0;cursor:pointer;font-size:13.5px}.nx-op.ok{background:#ecfdf5;border-color:#10b981}.nx-op.bad{background:#fef2f2;border-color:#ef4444}',
    '.nx-exp{background:#f8fafc;border-left:3px solid #64748b;padding:7px 10px;margin-top:6px;font-size:13px;border-radius:0 8px 8px 0}',
    '.nx-score{font-size:15px;font-weight:700;margin-top:8px}',
    '.nx-map{background:#fff;border:1px solid #e6e1d6;border-radius:12px;padding:12px;margin:10px 0}#nx-leaf{height:420px;border-radius:10px;margin-top:8px}.nx-list .card{margin:8px 0}',
    '.nx-pin{background:#c2410c;color:#fff;border-radius:99px;min-width:22px;height:22px;line-height:22px;text-align:center;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}.nx-pin.z{background:#94a3b8}',
    '.ea-tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.ea-timer{font-variant-numeric:tabular-nums;font-weight:700;color:#b45309}',
    '.ea-cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}@media(max-width:760px){.ea-cmp{grid-template-columns:1fr}}',
    '.ea-pane{background:#fff;border:1px solid #e6e1d6;border-radius:10px;padding:10px;font-size:13.5px;line-height:1.6}.ea-pane h4{margin:0 0 6px;font-size:13.5px}',
    '.ea-kp{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.ea-kp span{border-radius:99px;padding:3px 9px;font-size:12px}.ea-kp .y{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0}.ea-kp .n{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ================= 1. INTERACTIVE NEWS ================= */
  var READ = 'rrr_news_read', BM = 'rrr_news_bm';
  var curFilter = 'all';
  function hashOf(d) { return (d.head_en || '').slice(0, 80); }
  function findDate(host) {
    var b = host.querySelector('.card b'); var dates = Object.keys(NEWS_BYDATE);
    var heads = [].slice.call(host.querySelectorAll('.card')).filter(function (c) { return !c.closest('.nx-map'); }).map(function (c) { var x = c.querySelector('b'); return x ? x.textContent.trim() : ''; });
    for (var i = 0; i < dates.length; i++) {
      var dg = (NEWS_BYDATE[dates[i]] || {}).digest || [];
      for (var j = 0; j < dg.length; j++) { if (heads.indexOf(dg[j].head_en) >= 0 || heads.indexOf(dg[j].head_hi) >= 0) return dates[i]; }
    }
    return null;
  }
  function itemFor(date, card) {
    var b = card.querySelector('b'); if (!b) return null; var t = b.textContent.trim();
    return ((NEWS_BYDATE[date] || {}).digest || []).filter(function (d) { return d.head_en === t || d.head_hi === t; })[0] || null;
  }
  function enhanceNews() {
    var host = document.getElementById('newsbody'); if (!host || !hasNews()) return;
    if (host.dataset.nxDone === host.innerHTML.length + '') return;
    var date = findDate(host); if (!date) return;
    var e = NEWS_BYDATE[date]; var dg = e.digest || [];
    var read = ls(READ, {}), bm = ls(BM, {});
    var cards = [].slice.call(host.querySelectorAll('.card')).filter(function (c) { return !c.closest('.nx-map') && itemFor(date, c); });
    if (!cards.length) return;
    var topics = [];
    cards.forEach(function (card) {
      var d = itemFor(date, card); var key = date + '|' + hashOf(d);
      card.dataset.nxTopic = d.topic_en || ''; card.dataset.nxKey = key;
      if (!topics.some(function (t) { return t.en === d.topic_en; })) topics.push({ en: d.topic_en || '', hi: d.topic_hi || d.topic_en || '' });
      // Static GK points -> tap-to-reveal flashcards
      var ul = card.querySelector('ul');
      if (ul && !card.querySelector('.nx-gk')) {
        var gk = document.createElement('ul'); gk.className = 'nx-gk';
        [].slice.call(ul.children).forEach(function (li) {
          var tx = li.textContent; var m = tx.match(/^\s*(Static GK|स्थैतिक GK)\s*:\s*/);
          if (m) {
            var n = document.createElement('li');
            n.innerHTML = '<span class="nx-tag">🧠 ' + esc(m[1]) + '</span><span class="nx-ans">' + esc(tx.slice(m[0].length)) + '</span><span class="nx-hint">' + L('tap to reveal', 'देखने हेतु टैप करें') + '</span>';
            n.onclick = function () { n.classList.toggle('open'); };
            gk.appendChild(n); li.remove();
          }
        });
        if (gk.children.length) ul.insertAdjacentElement('afterend', gk);
      }
      if (!card.querySelector('.nx-acts')) {
        var a = document.createElement('div'); a.className = 'nx-acts';
        a.innerHTML = '<button class="nx-btn rd">✓ ' + L('Mark as read', 'पढ़ लिया') + '</button><button class="nx-btn bm">☆ ' + L('Save', 'सेव करें') + '</button>';
        var rd = a.querySelector('.rd'), bb = a.querySelector('.bm');
        function paint() {
          var r = !!ls(READ, {})[key], s = !!ls(BM, {})[key];
          rd.classList.toggle('on', r); card.classList.toggle('nx-card-read', r); rd.innerHTML = r ? '✓ ' + L('Read', 'पढ़ ली') : '✓ ' + L('Mark as read', 'पढ़ लिया');
          bb.classList.toggle('on', s); bb.innerHTML = s ? '★ ' + L('Saved', 'सेव है') : '☆ ' + L('Save', 'सेव करें');
        }
        rd.onclick = function () { var o = ls(READ, {}); if (o[key]) delete o[key]; else o[key] = Date.now(); lsSet(READ, o); paint(); updBar(); };
        bb.onclick = function () { var o = ls(BM, {}); if (o[key]) delete o[key]; else o[key] = { date: date, head_en: d.head_en, head_hi: d.head_hi }; lsSet(BM, o); paint(); };
        (card.querySelector('div[style*="flex:1"]') || card).appendChild(a); paint();
      }
    });
    // toolbar
    var bar = host.querySelector('.nx-bar'); var fresh = !bar || bar.dataset.k !== date + LG();
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'nx-bar';
      var first = cards[0]; first.parentNode.insertBefore(bar, first);
    }
    bar.dataset.k = date + LG();
    if (fresh) bar.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b id="nx-cnt"></b><span style="display:flex;gap:6px"><button class="nx-btn" id="nx-trkbtn">📚 ' + L('Trackers', 'ट्रैकर') + '</button><button class="nx-btn" id="nx-mapbtn">🗺️ ' + L('Rajasthan map', 'राजस्थान मानचित्र') + '</button><a class="nx-btn" href="#nx-quiz" style="text-decoration:none;color:inherit">📝 ' + L('Quick check', 'झटपट जाँच') + '</a></span></div><div class="nx-prog"><i id="nx-pg"></i></div>' +
      '<div class="nx-chips"><span class="nx-chip" data-f="all">' + L('All', 'सभी') + '</span><span class="nx-chip" data-f="bm">★ ' + L('Saved', 'सेव की हुई') + '</span><span class="nx-chip" data-f="unread">' + L('Unread', 'बिना पढ़ी') + '</span>' +
      topics.map(function (t) { return '<span class="nx-chip" data-f="t:' + esc(t.en) + '">' + esc(HI() ? t.hi : t.en) + '</span>'; }).join('') + '</div>';
    bar.querySelectorAll('.nx-chip').forEach(function (c) { c.onclick = function () { curFilter = c.dataset.f; applyFilter(); }; });
    if (fresh) { bar.querySelector('#nx-mapbtn').onclick = function () { openMap(host, bar); }; bar.querySelector('#nx-trkbtn').onclick = function () { openTrackers(host, bar); }; }
    function updBar() {
      var r = ls(READ, {}); var n = cards.filter(function (c) { return r[c.dataset.nxKey]; }).length;
      var el = bar.querySelector('#nx-cnt'); if (el) el.textContent = L('Read today: ' + n + ' / ' + cards.length, 'आज पढ़ी: ' + n + ' / ' + cards.length) + (n === cards.length ? ' 🎉' : '');
      var pg = bar.querySelector('#nx-pg'); if (pg) pg.style.width = Math.round(n / cards.length * 100) + '%';
      if (curFilter === 'unread') applyFilter();
    }
    function applyFilter() {
      var r = ls(READ, {}), s = ls(BM, {});
      bar.querySelectorAll('.nx-chip').forEach(function (c) { c.classList.toggle('on', c.dataset.f === curFilter); });
      cards.forEach(function (c) {
        var k = c.dataset.nxKey, show = true;
        if (curFilter === 'bm') show = !!s[k]; else if (curFilter === 'unread') show = !r[k]; else if (curFilter.indexOf('t:') === 0) show = c.dataset.nxTopic === curFilter.slice(2);
        c.style.display = show ? '' : 'none';
      });
    }
    updBar(); applyFilter();
    // quick check from this date's MCQs
    var qs = (e.items || []).filter(function (q) { return q && q.eo; });
    var oldq = host.querySelector('.nx-quiz');
    if (oldq && oldq.dataset.k !== date + LG()) { oldq.remove(); oldq = null; }
    if (!oldq && qs.length) { var qb = quizBox(qs, date); qb.dataset.k = date + LG(); host.appendChild(qb); }
    host.dataset.nxDone = host.innerHTML.length + '';
  }
  function quizBox(qs, date) {
    var box = document.createElement('div'); box.className = 'nx-quiz'; box.id = 'nx-quiz';
    var score = 0, done = 0;
    box.innerHTML = '<b style="font-size:16px">📝 ' + L('Quick check — test yourself on today\'s news', 'झटपट जाँच — आज की ख़बरों पर ख़ुद को परखें') + '</b><div class="small muted">' + L('Tap an option; the answer and explanation appear at once.', 'विकल्प पर टैप करें; उत्तर व व्याख्या तुरंत दिखेगी।') + '</div>';
    qs.forEach(function (q, i) {
      var opts = (HI() && q.ho && Object.keys(q.ho).length) ? q.ho : q.eo; var qt = (HI() && q.hq) ? q.hq : q.eq;
      var d = document.createElement('div'); d.className = 'nx-q';
      d.innerHTML = '<div class="nx-qt">' + (i + 1) + '. ' + esc(qt) + '</div>' + ['A', 'B', 'C', 'D'].filter(function (k) { return opts[k] != null; }).map(function (k) { return '<button class="nx-op" data-k="' + k + '">(' + k + ') ' + esc(opts[k]) + '</button>'; }).join('') + '<div class="nx-res"></div>';
      d.querySelectorAll('.nx-op').forEach(function (b) {
        b.onclick = function () {
          if (d.dataset.done) return; d.dataset.done = '1'; done++;
          var ok = b.dataset.k === q.a; if (ok) score++;
          b.classList.add(ok ? 'ok' : 'bad'); var right = d.querySelector('.nx-op[data-k="' + q.a + '"]'); if (right) right.classList.add('ok');
          d.querySelector('.nx-res').innerHTML = '<div class="nx-exp"><b>' + (ok ? L('Correct! ', 'सही! ') : L('Not quite. ', 'ग़लत। ')) + '</b>' + esc(HI() ? (q.exp_hi || q.exp_en || '') : (q.exp_en || '')) + '</div>';
          try { if (typeof record === 'function' && q.id) record(q.id, ok); } catch (x) {}
          if (done === qs.length) { var sc = document.createElement('div'); sc.className = 'nx-score'; sc.textContent = L('Your score: ' + score + ' / ' + qs.length, 'आपका स्कोर: ' + score + ' / ' + qs.length) + (score === qs.length ? ' 🏆' : ''); box.appendChild(sc); var h = ls('rrr_news_quiz', {}); h[date] = score + '/' + qs.length; lsSet('rrr_news_quiz', h); }
        };
      });
      box.appendChild(d);
    });
    return box;
  }

  /* ================= 2. RAJASTHAN DISTRICT MAP ================= */
  // [English, Hindi, lat, lon, extra place names that belong to the district]
  var DIST = [
    ['Ajmer', 'अजमेर', 26.45, 74.64, ['Pushkar', 'पुष्कर', 'Kishangarh', 'किशनगढ़']],
    ['Alwar', 'अलवर', 27.55, 76.60, ['Sariska', 'सरिस्का']],
    ['Balotra', 'बालोतरा', 25.83, 72.24, ['Pachpadra', 'पचपदरा']],
    ['Banswara', 'बांसवाड़ा', 23.55, 74.44, []],
    ['Baran', 'बारां', 25.10, 76.51, []],
    ['Barmer', 'बाड़मेर', 25.75, 71.39, []],
    ['Beawar', 'ब्यावर', 26.10, 74.32, []],
    ['Bharatpur', 'भरतपुर', 27.22, 77.49, ['Keoladeo', 'केवलादेव']],
    ['Bhilwara', 'भीलवाड़ा', 25.35, 74.63, []],
    ['Bikaner', 'बीकानेर', 28.02, 73.31, []],
    ['Bundi', 'बूंदी', 25.44, 75.64, ['बूँदी']],
    ['Chittorgarh', 'चित्तौड़गढ़', 24.88, 74.62, ['Rawatbhata', 'रावतभाटा', 'Chittaurgarh', 'चित्तौड़']],
    ['Churu', 'चूरू', 28.30, 74.95, ['Salasar', 'सालासर']],
    ['Dausa', 'दौसा', 26.89, 76.34, []],
    ['Deeg', 'डीग', 27.47, 77.33, []],
    ['Dholpur', 'धौलपुर', 26.70, 77.89, []],
    ['Didwana-Kuchaman', 'डीडवाना-कुचामन', 27.40, 74.57, ['Didwana', 'डीडवाना', 'Kuchaman', 'कुचामन']],
    ['Dungarpur', 'डूंगरपुर', 23.84, 73.71, ['डूँगरपुर']],
    ['Hanumangarh', 'हनुमानगढ़', 29.58, 74.33, ['Kalibangan', 'कालीबंगा']],
    ['Jaipur', 'जयपुर', 26.91, 75.79, ['Sambhar', 'सांभर']],
    ['Jaisalmer', 'जैसलमेर', 26.92, 70.91, ['Pokhran', 'पोकरण', 'Kuldhara', 'कुलधरा', 'Khuri', 'खुड़ी']],
    ['Jalore', 'जालोर', 25.35, 72.62, ['Jalor', 'जालौर']],
    ['Jhalawar', 'झालावाड़', 24.60, 76.16, []],
    ['Jhunjhunu', 'झुंझुनूं', 28.13, 75.40, ['झुंझुनू', 'Khetri', 'खेतड़ी', 'Mandawa', 'मंडावा', 'Nawalgarh', 'नवलगढ़']],
    ['Jodhpur', 'जोधपुर', 26.24, 73.02, ['Luni', 'लूणी']],
    ['Karauli', 'करौली', 26.50, 77.02, []],
    ['Khairthal-Tijara', 'खैरथल-तिजारा', 27.80, 76.64, ['Bhiwadi', 'भिवाड़ी', 'Tijara', 'तिजारा']],
    ['Kota', 'कोटा', 25.18, 75.83, []],
    ['Kotputli-Behror', 'कोटपूतली-बहरोड़', 27.70, 76.20, ['Neemrana', 'नीमराना', 'Behror', 'बहरोड़']],
    ['Nagaur', 'नागौर', 27.20, 73.73, []],
    ['Pali', 'पाली', 25.77, 73.32, ['Sojat', 'सोजत']],
    ['Phalodi', 'फलोदी', 27.13, 72.36, ['Bhadla', 'भड़ला']],
    ['Pratapgarh', 'प्रतापगढ़', 24.03, 74.78, []],
    ['Rajsamand', 'राजसमंद', 25.07, 73.88, ['Nathdwara', 'नाथद्वारा', 'Kumbhalgarh', 'कुंभलगढ़']],
    ['Salumbar', 'सलूम्बर', 24.13, 74.05, ['सलूंबर', 'Salumber', 'Jaisamand', 'जयसमंद', 'Dhebar', 'ढेबर', 'Lasadiya', 'लसाड़िया', 'Sarada', 'सराड़ा']],
    ['Sawai Madhopur', 'सवाई माधोपुर', 26.02, 76.35, ['Ranthambore', 'रणथंभौर']],
    ['Sikar', 'सीकर', 27.61, 75.14, ['Khatu', 'खाटू', 'Ramgarh Shekhawati', 'रामगढ़ शेखावाटी']],
    ['Sirohi', 'सिरोही', 24.88, 72.86, ['Mount Abu', 'माउंट आबू']],
    ['Sri Ganganagar', 'श्रीगंगानगर', 29.90, 73.88, ['Ganganagar', 'गंगानगर', 'Suratgarh', 'सूरतगढ़']],
    ['Tonk', 'टोंक', 26.17, 75.79, ['Bisalpur', 'बीसलपुर']],
    ['Udaipur', 'उदयपुर', 24.58, 73.71, []]
  ];
  function reOf(dist) {
    var terms = [dist[0], dist[1]].concat(dist[4] || []);
    var en = terms.filter(function (t) { return /^[A-Za-z]/.test(t); }).map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/-/g, '[- ]?'); });
    var hi = terms.filter(function (t) { return !/^[A-Za-z]/.test(t); }).map(function (t) { return t.replace(/-/g, '[- ]?'); });
    return { en: en.length ? new RegExp('\\b(' + en.join('|') + ')\\b') : null, hi: hi.length ? new RegExp('(?<![\\u0900-\\u097F])(' + hi.join('|') + ')(?![\\u0900-\\u097F])') : null };
  }
  function allStories() {
    var out = [];
    if (hasNews()) Object.keys(NEWS_BYDATE).forEach(function (dt) {
      ((NEWS_BYDATE[dt] || {}).digest || []).forEach(function (d) {
        out.push({ date: dt, kind: 'news', head_en: d.head_en, head_hi: d.head_hi, topic_en: d.topic_en, topic_hi: d.topic_hi, pts_en: d.points_en || [], pts_hi: d.points_hi || [], text: [d.head_en, d.head_hi].concat(d.points_en || [], d.points_hi || []).join(' ') });
      });
    });
    if (typeof RAJSPEC_BYDATE !== 'undefined') Object.keys(RAJSPEC_BYDATE).forEach(function (dt) {
      ((RAJSPEC_BYDATE[dt] || {}).items || []).forEach(function (d) {
        var ae = Array.isArray(d.about_en) ? d.about_en : [d.about_en || ''], ah = Array.isArray(d.about_hi) ? d.about_hi : [d.about_hi || ''];
        out.push({ date: dt, kind: 'raj', head_en: d.topic_en, head_hi: d.topic_hi, topic_en: d.theme_en, topic_hi: d.theme_hi, pts_en: [d.why_en || ''].concat(ae), pts_hi: [d.why_hi || ''].concat(ah), text: [d.topic_en, d.topic_hi, d.why_en, d.why_hi].concat(ae, ah).join(' ') });
      });
    });
    return out.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }
  function byDistrict() {
    var st = allStories(), map = {};
    DIST.forEach(function (ds) { var r = reOf(ds); map[ds[0]] = st.filter(function (s) { return (r.en && r.en.test(s.text)) || (r.hi && r.hi.test(s.text)); }); });
    return map;
  }
  var leafLoading = null;
  function loadLeaflet() {
    if (window.L && window.L.map) return Promise.resolve();
    if (leafLoading) return leafLoading;
    leafLoading = new Promise(function (res, rej) {
      var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c);
      var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return leafLoading;
  }
  function fmtDate(dt) { try { return new Date(dt + 'T00:00:00').toLocaleDateString(HI() ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return dt; } }
  function storyCard(s) {
    var pts = (HI() ? s.pts_hi : s.pts_en).filter(Boolean).slice(0, 4).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b style="flex:1">' + esc(HI() ? s.head_hi : s.head_en) + '</b><span class="chip">' + (s.kind === 'raj' ? L('Rajasthan Specific', 'राजस्थान विशेष') : esc(HI() ? s.topic_hi : s.topic_en)) + '</span></div><div class="small muted">' + fmtDate(s.date) + '</div><ul style="margin:6px 0 0 18px;font-size:13.5px;line-height:1.55">' + pts + '</ul></div>';
  }
  function showDistrict(list, ds, items) {
    list.innerHTML = '<div style="font-weight:700;margin-top:10px">📍 ' + esc(HI() ? ds[1] : ds[0]) + ' — ' + items.length + ' ' + L(items.length === 1 ? 'story' : 'stories', 'ख़बरें') + '</div>' +
      (items.length ? items.slice(0, 25).map(storyCard).join('') : '<div class="small muted" style="margin-top:6px">' + L('No story mentions this district yet.', 'इस ज़िले से जुड़ी कोई ख़बर अभी नहीं है।') + '</div>');
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function openMap(host, bar) {
    var box = host.querySelector('.nx-map:not(.nx-trk)');
    if (box) { box.remove(); return; }
    box = document.createElement('div'); box.className = 'nx-map';
    box.innerHTML = '<b>🗺️ ' + L('Rajasthan news by district', 'ज़िलेवार राजस्थान की ख़बरें') + '</b><div class="small muted">' + L('Tap a district to see every story that mentions it (towns such as Suratgarh count for Sri Ganganagar). Numbers show how many stories.', 'किसी ज़िले पर टैप करें — उससे जुड़ी सभी ख़बरें दिखेंगी (जैसे सूरतगढ़ की ख़बर श्रीगंगानगर में)। संख्या ख़बरों की गिनती है।') + '</div>' +
      '<select id="nx-dsel" style="margin-top:8px;padding:6px;max-width:100%"><option value="">' + L('— or choose a district —', '— या ज़िला चुनें —') + '</option></select><div id="nx-leaf"></div><div class="nx-list"></div>';
    bar.insertAdjacentElement('afterend', box);
    var list = box.querySelector('.nx-list'), sel = box.querySelector('#nx-dsel');
    var bd = byDistrict();
    DIST.slice().sort(function (a, b) { return (HI() ? a[1] : a[0]).localeCompare(HI() ? b[1] : b[0]); }).forEach(function (ds) {
      var o = document.createElement('option'); o.value = ds[0]; o.textContent = (HI() ? ds[1] : ds[0]) + ' (' + bd[ds[0]].length + ')'; sel.appendChild(o);
    });
    sel.onchange = function () { var ds = DIST.filter(function (x) { return x[0] === sel.value; })[0]; if (ds) showDistrict(list, ds, bd[ds[0]]); };
    loadLeaflet().then(function () {
      var Lf = window.L; var m = Lf.map(box.querySelector('#nx-leaf'), { scrollWheelZoom: false }).setView([26.6, 73.9], 6);
      Lf.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: '&copy; OpenStreetMap' }).addTo(m);
      DIST.forEach(function (ds) {
        var n = bd[ds[0]].length;
        var ic = Lf.divIcon({ className: '', html: '<div class="nx-pin' + (n ? '' : ' z') + '" title="' + esc(ds[0]) + '">' + n + '</div>', iconSize: [24, 24], iconAnchor: [12, 12] });
        Lf.marker([ds[2], ds[3]], { icon: ic, title: HI() ? ds[1] : ds[0] }).addTo(m).bindTooltip(HI() ? ds[1] : ds[0]).on('click', function () { sel.value = ds[0]; showDistrict(list, ds, bd[ds[0]]); });
      });
      try { m.fitBounds([[23.0, 69.5], [30.2, 78.3]]); } catch (e) {}
    }).catch(function () { box.querySelector('#nx-leaf').innerHTML = '<div class="small muted" style="padding:10px">' + L('Map could not load — use the district list above.', 'मानचित्र लोड नहीं हुआ — ऊपर की ज़िला सूची का उपयोग करें।') + '</div>'; box.querySelector('#nx-leaf').style.height = 'auto'; });
  }


  /* ================= 4. TRACKERS ================= */
  var TRK = [
    { id: 'scheme', ic: '📋', en: 'Rajasthan schemes', hi: 'राजस्थान योजना ट्रैकर', raj: true,
      re: /\b(Yojana|Scheme|Mission|Abhiyan|Policy|Programme|Campaign)\b|(?<![\u0900-\u097F])(?:योजना|मिशन|अभियान|नीति|कार्यक्रम)/ },
    { id: 'report', ic: '📊', en: 'Reports & indices', hi: 'रिपोर्ट व सूचकांक', raj: false,
      re: /\b(Index|Indices|Report|Survey|Ranking|Ranked|Survekshan|Census|NFHS|ASER|PLFS)\b|(?<![\u0900-\u097F])(?:सूचकांक|रिपोर्ट|सर्वेक्षण|सर्वेक्षण|रैंकिंग|जनगणना)/ },
    { id: 'person', ic: '🏅', en: 'Rajasthan persons & awards', hi: 'राजस्थान के व्यक्ति व पुरस्कार', raj: true,
      re: /\b(Award|Awards|Awarded|Prize|Padma|Ratna|Medal|Medals|Gold|Silver|Bronze|Title|Champion|Honoured|Appointed|Felicitated)\b|(?<![\u0900-\u097F])(?:पुरस्कार|सम्मान|पदक|स्वर्ण|रजत|कांस्य|ख़िताब|खिताब|चैंपियन|नियुक्त|पद्म)/ },
    { id: 'species', ic: '🐅', en: 'Species & protected areas', hi: 'प्रजातियाँ व संरक्षित क्षेत्र', raj: false,
      re: /\b(Species|Sanctuary|National Park|Tiger Reserve|Tigers?|Leopards?|Wildlife|Ramsar|Wetland|IUCN|Bustard|Godawan|Cheetahs?|Conservation Reserve|Biodiversity|Birds?|Vultures?|Turtles?|Elephants?|Wolf|Caracal|Chinkara|Blackbuck)\b|(?<![\u0900-\u097F])(?:प्रजाति|अभयारण्य|राष्ट्रीय उद्यान|टाइगर रिज़र्व|बाघ|तेंदुआ|वन्यजीव|रामसर|आर्द्रभूमि|गोडावण|चीता|जैव विविधता|पक्षी|पक्षि|गिद्ध|कछुआ|हाथी|भेड़िया|कैराकल|चिंकारा|काला हिरण)/ }
  ];
  var RAJRE = null;
  function isRajText(st) {
    if (st.kind === 'raj') return true;
    if (/Rajasthan|राजस्थान/.test(st.text)) return true;
    if (!RAJRE) RAJRE = DIST.map(reOf);
    return RAJRE.some(function (r) { return (r.en && r.en.test(st.text)) || (r.hi && r.hi.test(st.text)); });
  }
  function schemeNames(st) {
    var t = [st.head_en || ''].concat(st.pts_en || []).join(' ');
    var m = t.match(/(?:\b(?:Mukhyamantri|Pradhan Mantri|PM|Rajasthan|Chief Minister'?s?|Mission|Atal|Indira|Rajiv|Mahatma|Deendayal|Viksit Bharat)\b[\w'’ –-]{0,40}?\b(?:Yojana|Scheme|Mission|Abhiyan|Policy)(?:\s\d{4})?)|(?:\b[A-Z][a-z]+(?:\s[A-Z][\w'’-]+){0,4}\s(?:Yojana|Abhiyan)\b)/g) || [];
    var seen = {}; return m.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(function (x) { var k = x.toLowerCase(); if (seen[k] || x.length < 8) return false; seen[k] = 1; return true; }).slice(0, 4);
  }
  function trkData(t) {
    return allStories().filter(function (st) {
      var inHead = t.re.test((st.head_en || '') + ' ' + (st.head_hi || ''));
      var nPts = (st.pts_en || []).filter(function (p) { return t.re.test(p); }).length;
      if (!inHead && nPts < 2) return false;
      if (t.raj && !isRajText(st)) return false;
      return true;
    });
  }
  function trkCard(st, t) {
    var pts = (HI() ? st.pts_hi : st.pts_en).filter(Boolean);
    var hit = pts.filter(function (p) { return t.re.test(p); }); if (!hit.length) hit = pts;
    var names = t.id === 'scheme' ? schemeNames(st) : [];
    return '<div class="card" data-txt="' + esc(((st.head_en || '') + ' ' + (st.head_hi || '') + ' ' + pts.join(' ')).toLowerCase()) + '" data-names="' + esc(names.join('|').toLowerCase()) + '"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b style="flex:1">' + esc(HI() ? st.head_hi : st.head_en) + '</b><span class="chip">' + (st.kind === 'raj' ? L('Rajasthan Specific', 'राजस्थान विशेष') : esc(HI() ? st.topic_hi : st.topic_en)) + '</span></div><div class="small muted">' + fmtDate(st.date) + '</div>' +
      (names.length ? '<div class="nx-chips" style="margin-top:4px">' + names.map(function (n) { return '<span class="nx-chip" style="cursor:default;background:#eef6ff;border-color:#bfdbfe">📋 ' + esc(n) + '</span>'; }).join('') + '</div>' : '') +
      '<ul style="margin:6px 0 0 18px;font-size:13.5px;line-height:1.55">' + hit.slice(0, 4).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
  }
  function openTrackers(host, bar, which) {
    var box = host.querySelector('.nx-trk');
    if (box && !which) { box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.className = 'nx-map nx-trk'; bar.insertAdjacentElement('afterend', box); }
    var cur = which || 'scheme';
    function draw() {
      var t = TRK.filter(function (x) { return x.id === cur; })[0]; var data = trkData(t);
      var counts = {}; TRK.forEach(function (x) { counts[x.id] = x.id === cur ? data.length : null; });
      var nameIdx = {};
      if (t.id === 'scheme') data.forEach(function (st) { schemeNames(st).forEach(function (n) { var k = n.toLowerCase(); nameIdx[k] = nameIdx[k] || { n: n, c: 0 }; nameIdx[k].c++; }); });
      var top = Object.keys(nameIdx).map(function (k) { return nameIdx[k]; }).filter(function (x) { return x.c >= 2; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 24);
      box.innerHTML = '<b>📚 ' + L('Trackers — all stories so far, sorted automatically', 'ट्रैकर — अब तक की सारी ख़बरें, अपने-आप छँटी हुई') + '</b>' +
        '<div class="nx-chips">' + TRK.map(function (x) { return '<span class="nx-chip' + (x.id === cur ? ' on' : '') + '" data-t="' + x.id + '">' + x.ic + ' ' + esc(HI() ? x.hi : x.en) + '</span>'; }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><input id="nx-tq" placeholder="' + L('Search in this tracker…', 'इस ट्रैकर में खोजें…') + '" style="flex:1;min-width:180px;padding:7px 10px;border:1px solid #d9dce5;border-radius:8px"><span class="small muted" id="nx-tn">' + data.length + ' ' + L('stories', 'ख़बरें') + '</span></div>' +
        (top.length ? '<div class="small muted" style="margin-top:8px">' + L('Schemes that appear most often — tap to filter:', 'सबसे ज़्यादा आई योजनाएँ — टैप कर छाँटें:') + '</div><div class="nx-chips" id="nx-tnames">' + top.map(function (x) { return '<span class="nx-chip" data-n="' + esc(x.n.toLowerCase()) + '">' + esc(x.n) + ' (' + x.c + ')</span>'; }).join('') + '</div>' : '') +
        '<div class="nx-list" id="nx-tlist">' + (data.length ? data.slice(0, 300).map(function (st) { return trkCard(st, t); }).join('') : '<div class="small muted" style="margin-top:8px">' + L('Nothing yet.', 'अभी कुछ नहीं।') + '</div>') + '</div>';
      box.querySelectorAll('.nx-chip[data-t]').forEach(function (c) { c.onclick = function () { cur = c.dataset.t; draw(); }; });
      var q = box.querySelector('#nx-tq'), list = box.querySelector('#nx-tlist'), nSel = '';
      function filt() {
        var v = (q.value || '').toLowerCase().trim(), n = 0;
        list.querySelectorAll('.card').forEach(function (c) { var ok = (!v || c.dataset.txt.indexOf(v) >= 0) && (!nSel || (c.dataset.names || '').split('|').indexOf(nSel) >= 0); c.style.display = ok ? '' : 'none'; if (ok) n++; });
        box.querySelector('#nx-tn').textContent = n + ' ' + L('stories', 'ख़बरें');
      }
      q.oninput = filt;
      box.querySelectorAll('#nx-tnames .nx-chip').forEach(function (c) { c.onclick = function () { nSel = nSel === c.dataset.n ? '' : c.dataset.n; box.querySelectorAll('#nx-tnames .nx-chip').forEach(function (x) { x.classList.toggle('on', x.dataset.n === nSel); }); filt(); }; });
    }
    draw();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= 3. EDITORIAL: SUBMIT -> MODEL ANSWER ================= */
  var ANS = 'rrr_ed_ans';
  var timers = {};
  function fmtT(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function modelHtml(s) { return esc(s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function enhanceEditorial() {
    document.querySelectorAll('.edqbox').forEach(function (box) {
      if (box.dataset.ea) return;
      var ta = box.querySelector('textarea.edta'); if (!ta) return;
      var eid = ta.id.replace(/^eta-/, ''); box.dataset.ea = '1';
      var saved = ls(ANS, {})[eid]; if (saved && saved.t && !ta.value) { ta.value = saved.t; try { ta.dispatchEvent(new Event('input')); } catch (e) {} }
      var mins = /\b(15|20)\s*(marks|अंक)/.test(box.textContent) ? 11 : 7;
      var tools = document.createElement('div'); tools.className = 'ea-tools';
      tools.innerHTML = '<button class="btn ghost ea-start">⏱ ' + L('Start ' + mins + '-min timer', mins + ' मिनट टाइमर शुरू') + '</button><span class="ea-timer"></span><span style="flex:1"></span><button class="btn amber ea-sub">✅ ' + L('Submit & see model answer', 'जमा करें और आदर्श उत्तर देखें') + '</button>';
      ta.insertAdjacentElement('afterend', tools);
      var tEl = tools.querySelector('.ea-timer');
      tools.querySelector('.ea-start').onclick = function () {
        clearInterval(timers[eid]); var left = mins * 60; tEl.textContent = fmtT(left); tEl.style.color = '#b45309';
        timers[eid] = setInterval(function () { left--; tEl.textContent = left >= 0 ? fmtT(left) : L('Time up! ', 'समय समाप्त! ') + fmtT(-left); if (left < 0) tEl.style.color = '#b91c1c'; }, 1000);
      };
      var out = document.createElement('div'); box.appendChild(out);
      tools.querySelector('.ea-sub').onclick = function () {
        var txt = ta.value.trim();
        if (!txt) { out.innerHTML = '<div class="small" style="color:#b91c1c;margin-top:6px">' + L('Write your answer first — the model answer opens after you submit.', 'पहले अपना उत्तर लिखें — जमा करने के बाद आदर्श उत्तर खुलेगा।') + '</div>'; return; }
        clearInterval(timers[eid]);
        var d = (typeof EDQA !== 'undefined' && EDQA[eid]) || {};
        var model = HI() ? (d.model_hi || d.model_en) : d.model_en; var kp = (HI() ? d.kp_hi : d.kp_en) || [];
        var low = txt.toLowerCase(); var words = txt.split(/\s+/).filter(Boolean).length;
        var chips = kp.map(function (k) { var key = (k || '').toLowerCase(), f = key.split(/\s+/)[0]; var hit = key && (low.indexOf(key) >= 0 || (f.length > 3 && low.indexOf(f) >= 0)); return '<span class="' + (hit ? 'y' : 'n') + '">' + (hit ? '✓ ' : '✗ ') + esc(k) + '</span>'; }).join('');
        var hits = (chips.match(/class="y"/g) || []).length;
        var o = ls(ANS, {}); o[eid] = { t: txt, at: Date.now(), w: words }; lsSet(ANS, o);
        out.innerHTML = '<div class="ea-cmp"><div class="ea-pane"><h4>✍️ ' + L('Your answer', 'आपका उत्तर') + ' <span class="small muted">(' + words + ' ' + L('words', 'शब्द') + (tEl.textContent ? ' · ' + esc(tEl.textContent) : '') + ')</span></h4>' + esc(txt).replace(/\n/g, '<br>') + '</div>' +
          '<div class="ea-pane" style="background:#fffdf5;border-color:#f0d49a"><h4>⭐ ' + L('Model answer', 'आदर्श उत्तर') + '</h4>' + (model ? modelHtml(model) : L('Model answer not available for this question.', 'इस प्रश्न का आदर्श उत्तर उपलब्ध नहीं है।')) + '</div></div>' +
          (kp.length ? '<div style="margin-top:8px;font-size:13px"><b>' + L('Keywords you used: ', 'आपके उत्तर में आए मुख्य शब्द: ') + hits + ' / ' + kp.length + '</b><div class="ea-kp">' + chips + '</div></div>' : '') +
          '<div class="small muted" style="margin-top:6px">' + L('Compare structure (intro–body–way forward–conclusion), facts and examples. Your answer is saved on this device.', 'ढाँचे (भूमिका–मुख्य भाग–आगे की राह–निष्कर्ष), तथ्यों व उदाहरणों की तुलना करें। आपका उत्तर इसी डिवाइस पर सुरक्षित है।') + '</div>';
        out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });
  }

  /* ---------- run whenever the views re-render ---------- */
  var tm = null;
  function run() { tm = null; try { enhanceNews(); } catch (e) { console.warn('nx news', e); } try { enhanceEditorial(); } catch (e) { console.warn('nx ed', e); } }
  try { new MutationObserver(function () { if (tm) return; tm = setTimeout(run, 400); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  run();
  window.rrrNX = { run: run, byDistrict: byDistrict, DIST: DIST, TRK: TRK, trkData: trkData, schemeNames: schemeNames };
})();
