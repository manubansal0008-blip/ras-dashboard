/* RRRSHALA admin — Daily Module (Sociology Daily, Accounting & Auditing Daily ...).
   Loaded by admin.html. Uploads PDFs with a release time; the site shows each PDF only after its time.
   Firestore: daily_weeks/{subj} (week setup, public), daily_files/{id} (file info, public),
              daily_blobs/{id} (PDF data; readable only after publishAt — enforced by Firestore rules). */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var db = function () { return firebase.firestore(); };
  var TS = function (d) { return firebase.firestore.Timestamp.fromDate(d); };
  var SUBJ = { 'Sociology': 'soc', 'Management': 'mgt', 'Accounting_Auditing': 'acc', 'Behaviour': 'beh', 'Law': 'law' };
  var MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  var MAXB64 = 1000000; // Firestore document limit is 1 MiB
  var pending = [];

  var tabs = $('tabs'), main = document.querySelector('main #app');
  var b = document.createElement('button'); b.dataset.t = 'y_daily'; b.textContent = '📅 Daily Module'; tabs.appendChild(b);
  var box = document.createElement('div'); box.id = 'dailyBox'; box.className = 'card hidden'; main.appendChild(box);

  var orig = tabs.onclick;
  tabs.onclick = function (e) {
    var t = e.target.dataset.t; if (!t) return;
    if (t === 'y_daily') {
      document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x.dataset.t === t); });
      ['editor', 'listCard', 'paidBox'].forEach(function (id) { var el = $(id); if (el) el.classList.add('hidden'); });
      box.classList.remove('hidden'); show();
    } else { box.classList.add('hidden'); orig.call(this, e); }
  };

  function show() {
    box.innerHTML =
      '<h3 style="margin-top:0">1. Week setup (topics shown on the page)</h3>' +
      '<div class="row"><div><label>Subject key</label><select id="dwSubj"><option value="soc">soc — Sociology Daily</option><option value="mgt">mgt — Management Daily</option><option value="acc">acc — Accounting &amp; Auditing Daily</option><option value="beh">beh — Behaviour Daily</option><option value="law">law — Law Daily</option></select></div>' +
      '<div style="align-self:end"><button class="btn alt" onclick="dwLoad()">Load</button></div></div>' +
      '<label>Week JSON <span class="muted">— Claude prepares this</span></label><textarea id="dwJson" class="json" spellcheck="false" style="min-height:140px"></textarea>' +
      '<div style="margin-top:8px"><button class="btn acc" onclick="dwSave()">Save week setup</button> <span id="dwMsg" class="msg"></span></div>' +
      '<h3>2. Upload PDFs</h3>' +
      '<p class="muted">Pick the PDFs. Release time is read from the file name (…_Day1_21Dec_Notes_Questions_… → 11:00 AM, …_Model_Answers_… → 9:00 PM, IST). Change any time before uploading.</p>' +
      '<div class="row"><div><label>Year</label><input id="dfYear" type="number" value="' + new Date().getFullYear() + '"></div>' +
      '<div><label>PDF files</label><input id="dfFiles" type="file" accept="application/pdf" multiple></div></div>' +
      '<div id="dfPrev"></div>' +
      '<h3>3. Uploaded files</h3><div style="margin-bottom:8px"><button class="btn alt" onclick="dfList()">Refresh</button></div><div id="dfList" class="muted">Loading…</div>';
    $('dfFiles').onchange = preview; $('dfYear').onchange = preview;
    dwLoad(); dfList();
  }

  function parseName(name, year) {
    var m = name.match(/^(.+?)_Day(\d+)_(\d{1,2})([A-Z][a-z]{2})_(Notes_Questions|Model_Answers)_(Hindi|English)/);
    if (!m || !MON[m[4]]) return null;
    var subj = SUBJ[m[1]] || m[1].toLowerCase(), day = +m[2], slot = m[5] === 'Notes_Questions' ? 'am' : 'pm', lang = m[6] === 'Hindi' ? 'hi' : 'en';
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var yr = (MON[m[4]] < 7 && new Date().getMonth() >= 9) ? year + 1 : year;
    var local = yr + '-' + p2(MON[m[4]]) + '-' + p2(+m[3]) + 'T' + (slot === 'am' ? '11:00' : '21:00');
    return { subj: subj, day: day, slot: slot, lang: lang, local: local, id: subj + '_d' + day + '_' + slot + '_' + lang };
  }
  function istDate(local) { return new Date(local + ':00+05:30'); }

  function preview() {
    var files = [].slice.call($('dfFiles').files || []), year = +$('dfYear').value;
    pending = files.map(function (f) { return { f: f, p: parseName(f.name, year) }; });
    if (!pending.length) { $('dfPrev').innerHTML = ''; return; }
    var rows = pending.map(function (x, i) {
      var p = x.p;
      return '<tr><td>' + esc(x.f.name) + '</td>' + (p ? '<td>' + p.subj + ' · Day ' + p.day + ' · ' + (p.slot === 'am' ? '11 AM' : '9 PM') + ' · ' + p.lang + '</td>' +
        '<td><input type="datetime-local" id="dfT' + i + '" value="' + p.local + '"> IST</td>' : '<td colspan="2" class="bad">Name not recognised — skipped</td>') +
        '<td>' + Math.round(x.f.size / 1024) + ' KB</td><td id="dfS' + i + '"></td></tr>';
    }).join('');
    $('dfPrev').innerHTML = '<table><thead><tr><th>File</th><th>Slot</th><th>Release time</th><th>Size</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="margin-top:8px"><button class="btn acc" id="dfGo">Upload ' + pending.filter(function (x) { return x.p; }).length + ' files</button> <span id="dfMsg" class="msg"></span></div>';
    $('dfGo').onclick = uploadAll;
  }

  function readB64(f) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(f);
    });
  }

  function uploadAll() {
    $('dfGo').disabled = true;
    var ok = 0, bad = 0, i = 0;
    (function next() {
      if (i >= pending.length) { $('dfMsg').textContent = 'Done ✓ ' + ok + ' uploaded' + (bad ? ', ' + bad + ' failed' : ''); $('dfMsg').className = 'msg ' + (bad ? 'bad' : 'ok'); dfList(); return; }
      var k = i++, x = pending[k], s = $('dfS' + k);
      if (!x.p) return next();
      var when = istDate($('dfT' + k).value);
      if (isNaN(when)) { s.textContent = 'bad time'; bad++; return next(); }
      s.textContent = '…';
      readB64(x.f).then(function (b64) {
        if (b64.length > MAXB64) throw Error('too large (max ~740 KB PDF)');
        var bt = db().batch(), p = x.p;
        bt.set(db().collection('daily_blobs').doc(p.id), { b64: b64, publishAt: TS(when) });
        bt.set(db().collection('daily_files').doc(p.id), {
          subj: p.subj, day: p.day, slot: p.slot, lang: p.lang, name: x.f.name, size: x.f.size, publishAt: TS(when),
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(), by: firebase.auth().currentUser.email
        });
        return bt.commit();
      }).then(function () { s.textContent = '✓'; s.className = 'ok'; ok++; next(); })
        .catch(function (e) { s.textContent = '✕ ' + e.message; s.className = 'bad'; bad++; next(); });
    })();
  }

  window.dwLoad = function () {
    var k = $('dwSubj').value;
    db().collection('daily_weeks').doc(k).get().then(function (s) {
      $('dwJson').value = s.exists ? JSON.stringify(JSON.parse(s.data().json), null, 2) : '';
      $('dwMsg').textContent = s.exists ? 'Loaded ' + k : 'No setup yet for ' + k; $('dwMsg').className = 'msg ok';
    }).catch(function (e) { $('dwMsg').textContent = e.message; $('dwMsg').className = 'msg bad'; });
  };
  window.dwSave = function () {
    var k = $('dwSubj').value, o;
    try { o = JSON.parse($('dwJson').value); } catch (e) { $('dwMsg').textContent = 'JSON error: ' + e.message; $('dwMsg').className = 'msg bad'; return; }
    db().collection('daily_weeks').doc(k).set({ json: JSON.stringify(o), updatedAt: firebase.firestore.FieldValue.serverTimestamp(), by: firebase.auth().currentUser.email })
      .then(function () { $('dwMsg').textContent = 'Saved ✓ (' + k + ')'; $('dwMsg').className = 'msg ok'; })
      .catch(function (e) { $('dwMsg').textContent = e.message; $('dwMsg').className = 'msg bad'; });
  };
  window.dfList = function () {
    db().collection('daily_files').get().then(function (snap) {
      var r = []; snap.forEach(function (d) { r.push(Object.assign({ id: d.id }, d.data())); });
      r.sort(function (a, b) { return a.subj < b.subj ? -1 : a.subj > b.subj ? 1 : a.publishAt.toMillis() - b.publishAt.toMillis(); });
      var now = Date.now();
      $('dfList').className = '';
      $('dfList').innerHTML = r.length ? '<table><thead><tr><th>File</th><th>Release (IST)</th><th>Status</th><th></th></tr></thead><tbody>' + r.map(function (x) {
        var t = x.publishAt.toDate(), live = t.getTime() <= now;
        return '<tr><td>' + esc(x.name) + '</td><td>' + t.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + '</td><td>' + (live ? '🟢 Live' : '⏳ Scheduled') +
          '</td><td><button class="btn red" onclick="dfDel(\'' + x.id + '\')">Delete</button></td></tr>';
      }).join('') + '</tbody></table>' : '<span class="muted">No files yet.</span>';
    }).catch(function (e) { $('dfList').textContent = e.message; });
  };
  window.dfDel = function (id) {
    if (!confirm('Delete ' + id + '? This cannot be undone.')) return;
    var bt = db().batch(); bt.delete(db().collection('daily_blobs').doc(id)); bt.delete(db().collection('daily_files').doc(id));
    bt.commit().then(dfList);
  };
})();
