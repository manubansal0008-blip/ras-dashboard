/* RRRSHALA — Daily Module page (Sociology Daily, Accounting & Auditing Daily ...).
   The page sets window.DAILY_SUBJ ('soc', 'acc', ...). Topics come from daily_weeks/{subj};
   each PDF opens only after its release time (checked by Firestore, not just by this page). */
(function () {
  var SUBJ = window.DAILY_SUBJ;
  var CFG = { apiKey: 'AIzaSyC1h0iHOgH2i1PQviNLn1pqhpvADuKG-7c', authDomain: 'rrrshala-c2972.firebaseapp.com', projectId: 'rrrshala-c2972',
    storageBucket: 'rrrshala-c2972.firebasestorage.app', messagingSenderId: '959909527846', appId: '1:959909527846:web:ac1b8d74a34d3223d641e7' };
  var root = document.getElementById('daily');
  var css = 'body{margin:0;font-family:system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari",sans-serif;background:#f4f7f5;color:#1f2a24}' +
    '.wrap{max-width:860px;margin:0 auto;padding:18px}header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1d6b45;padding-bottom:8px}' +
    'header a{color:#1d6b45;font-weight:800;font-size:22px;text-decoration:none;letter-spacing:1px}h1{font-size:24px;margin:16px 0 4px}.sub{color:#555;font-size:14px}' +
    '.chips{margin:12px 0;display:flex;gap:8px;flex-wrap:wrap}.chip{background:#1d6b45;color:#fff;border-radius:20px;padding:5px 12px;font-size:13px;font-weight:700}' +
    '.chip.l{background:#e8f3ec;color:#1d6b45}.chip.l a{color:#1d6b45}.card{background:#fff;border:1px solid #d6e2da;border-radius:12px;padding:14px 16px;margin:12px 0}' +
    '.dh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.dn{font-weight:800;color:#1d6b45;font-size:18px}.dt{color:#666;font-size:14px}' +
    '.tt{margin:6px 0 10px;font-weight:600;line-height:1.5}.te{color:#555;font-size:14px;margin:-4px 0 6px;line-height:1.45}' +
    '.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.lg{min-width:58px;font-size:13px;font-weight:700;color:#555}' +
    '.b{display:inline-block;padding:8px 12px;border-radius:8px;background:#1d6b45;color:#fff;border:0;font:inherit;font-weight:700;font-size:14px;cursor:pointer}' +
    '.b small{font-weight:400;opacity:.85;margin-left:4px}.b.lock{background:#e3e7e4;color:#777;cursor:default}.b.busy{opacity:.6}' +
    '.note{color:#777;font-size:13px;margin-top:6px}footer{margin:24px 0 8px;color:#777;font-size:13px;text-align:center}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  root.innerHTML = '<div class="wrap"><header><a href="/">RRRSHALA</a><span style="color:#555;font-size:13px">rrrshala.com</span></header><p class="sub">लोड हो रहा है… / Loading…</p></div>';

  var files = {}, week = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(d, lang) {
    return d.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }
  var LBL = {
    hi: { am: '&#128221; नोट्स व अभ्यास प्रश्न', pm: '&#9989; आदर्श उत्तर', amT: 'सुबह 11 बजे', pmT: 'रात 9 बजे', soon: 'जल्द', at: 'उपलब्ध : ' },
    en: { am: '&#128221; Notes &amp; Practice Questions', pm: '&#9989; Model Answers', amT: '11 AM', pmT: '9 PM', soon: 'Soon', at: 'Opens ' }
  };

  function btn(day, slot, lang) {
    var id = SUBJ + '_d' + day + '_' + slot + '_' + lang, f = files[id], L = LBL[lang], tm = slot === 'am' ? L.amT : L.pmT;
    if (!f) return '<span class="b lock">' + L[slot] + ' <small>' + L.soon + '</small></span>';
    var t = f.publishAt.toDate(), open = Date.now() >= t.getTime();
    return '<button class="b' + (open ? '' : ' lock') + '" data-id="' + id + '" data-name="' + esc(f.name) + '" data-t="' + t.getTime() + '">' + L[slot] +
      ' <small>' + (open ? tm : L.at + fmt(t, lang)) + '</small></button>';
  }

  function render() {
    var w = week, h = '<div class="wrap"><header><a href="/">RRRSHALA</a><span style="color:#555;font-size:13px">rrrshala.com</span></header>' +
      '<h1>' + esc(w.title_hi) + '</h1><div class="sub">' + esc(w.sub_hi || '') + '</div>' +
      '<div class="chips"><span class="chip">सुबह 11 बजे : नोट्स व अभ्यास प्रश्न</span><span class="chip">रात 9 बजे : आदर्श उत्तर / बुलेट पॉइंट</span>' +
      (w.schedule_hi ? '<span class="chip l"><a href="' + esc(w.schedule_hi) + '" target="_blank" rel="noopener">समय सारणी (PDF)</a></span>' : '') +
      (w.schedule_en ? '<span class="chip l"><a href="' + esc(w.schedule_en) + '" target="_blank" rel="noopener">Schedule (PDF)</a></span>' : '') + '</div>';
    (w.days || []).forEach(function (d) {
      h += '<div class="card"><div class="dh"><span class="dn">दिवस ' + d.d + ' · Day ' + d.d + '</span><span class="dt">' + esc(d.date_hi || '') + '</span></div>' +
        '<div class="tt">' + (d.title_hi || '') + '</div><div class="te">' + (d.title_en || '') + '</div>' +
        '<div class="row"><span class="lg">हिंदी</span>' + btn(d.d, 'am', 'hi') + btn(d.d, 'pm', 'hi') + '</div>' +
        '<div class="row"><span class="lg">English</span>' + btn(d.d, 'am', 'en') + btn(d.d, 'pm', 'en') + '</div></div>';
    });
    h += '<p class="note">हर PDF अपने तय समय पर अपने-आप खुल जाएगी — पेज दोबारा खोलने की ज़रूरत नहीं। · Each PDF opens automatically at its time.</p><footer>RRRSHALA · rrrshala.com</footer></div>';
    root.innerHTML = h;
  }

  function b64ToBlob(b64) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: 'application/pdf' });
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.b[data-id]');
    if (!b || b.classList.contains('lock') || b.classList.contains('busy')) return;
    var win = window.open('', '_blank');
    b.classList.add('busy');
    firebase.firestore().collection('daily_blobs').doc(b.dataset.id).get().then(function (s) {
      var url = URL.createObjectURL(b64ToBlob(s.data().b64));
      if (win && !win.closed) { win.location.href = url; }
      else { var a = document.createElement('a'); a.href = url; a.download = b.dataset.name; document.body.appendChild(a); a.click(); a.remove(); }
      setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    }).catch(function () {
      if (win) win.close();
      alertBox(b);
    }).then(function () { b.classList.remove('busy'); });
  });
  function alertBox(b) {
    var t = new Date(+b.dataset.t), s = b.querySelector('small');
    b.classList.add('lock'); if (s) s.textContent = 'उपलब्ध : ' + fmt(t, 'hi');
  }

  function start() {
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    var db = firebase.firestore();
    Promise.all([db.collection('daily_weeks').doc(SUBJ).get(), db.collection('daily_files').where('subj', '==', SUBJ).get()]).then(function (r) {
      if (!r[0].exists) { root.querySelector('.sub').textContent = 'जल्द आ रहा है / Coming soon'; return; }
      week = JSON.parse(r[0].data().json);
      r[1].forEach(function (d) { files[d.id] = d.data(); });
      render();
      setInterval(function () {
        var now = Date.now(), change = false;
        root.querySelectorAll('button.b.lock[data-t]').forEach(function (b) { if (now >= +b.dataset.t) change = true; });
        if (change) render();
      }, 30000);
    }).catch(function () { root.querySelector('.sub').textContent = 'लोड नहीं हो पाया — पेज रीफ़्रेश करें / Could not load — please refresh'; });
  }
  (function wait(n) { if (window.firebase && firebase.firestore) return start(); if (n > 100) return; setTimeout(function () { wait(n + 1); }, 100); })(0);
})();
