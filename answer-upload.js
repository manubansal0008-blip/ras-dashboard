/* RRR Shala — handwritten answer upload (photo) with queued evaluation.
   Students photograph their written answer; it is stored in Firestore `answer_uploads` with status "pending".
   Evaluation is done in batches (2–3 times a day) and written back to the same document. */
(function () {
  'use strict';
  function LG() { try { return (typeof LANG !== 'undefined' ? LANG : window.LANG) || 'en'; } catch (e) { return 'en'; } }
  function L(en, hi) { return LG() === 'hi' ? hi : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fdb() { try { return window.firebase && firebase.firestore && firebase.firestore(); } catch (e) { return null; } }
  function user() { try { return firebase.auth().currentUser; } catch (e) { return null; } }
  function today() { var d = new Date(Date.now() + 5.5 * 3600e3); return d.toISOString().slice(0, 10); }
  var COL = 'answer_uploads', FREE_PER_DAY = 1, MAX_PAGES = 4;

  var css = '.au-box{margin-top:10px;border:1px dashed #c4b5fd;background:#faf5ff;border-radius:10px;padding:10px}' +
    '.au-prev{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.au-prev img{height:90px;border-radius:6px;border:1px solid #ddd}' +
    '.au-st{display:inline-block;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:600}.au-st.p{background:#fff7e6;color:#b45309}.au-st.d{background:#ecfdf5;color:#047857}.au-st.r{background:#fef2f2;color:#b91c1c}' +
    '.au-res{background:#fff;border:1px solid #e6e1d6;border-radius:10px;padding:10px;margin-top:8px;font-size:13.5px;line-height:1.6;white-space:pre-line}' +
    '.au-my{background:#fff;border:1px solid #e6e1d6;border-radius:12px;padding:12px;margin:10px 0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // compress an image file to a JPEG data URL no wider than maxW
  function compress(file, maxW, q) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var w = img.width, h = img.height, sc = Math.min(1, maxW / w);
          var c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', q));
        };
        img.onerror = rej; img.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }
  async function compressAll(files) {
    var tries = [[1300, 0.6], [1100, 0.5], [950, 0.45], [800, 0.4]];
    for (var t = 0; t < tries.length; t++) {
      var out = [];
      for (var i = 0; i < files.length; i++) out.push(await compress(files[i], tries[t][0], tries[t][1]));
      var size = out.reduce(function (a, b) { return a + b.length; }, 0);
      if (size < 880000) return out;
    }
    throw new Error(L('Images are too large even after compression — send fewer pages.', 'चित्र बहुत बड़े हैं — कम पृष्ठ भेजें।'));
  }
  async function isPro(u) {
    if (!u || !u.email) return false;
    try { var s = await fdb().collection('paid_users').doc(u.email).get(); return s.exists; } catch (e) { return false; }
  }
  async function usedToday(u) {
    try { var s = await fdb().collection(COL).where('uid', '==', u.uid).where('day', '==', today()).get(); return s.size; } catch (e) { return 0; }
  }
  function askLogin() {
    try { if (typeof window.__loginModal === 'function') { window.__loginModal(); return; } } catch (e) {}
    alert(L('Please sign in (top right) to send a handwritten answer.', 'हस्तलिखित उत्तर भेजने हेतु कृपया लॉगिन करें (ऊपर दाईं ओर)।'));
  }

  function addUploadBox(box) {
    if (box.dataset.au) return;
    var ta = box.querySelector('textarea.edta'); if (!ta) return;
    box.dataset.au = '1';
    var eid = ta.id.replace(/^eta-/, '');
    var d = (typeof EDQA !== 'undefined' && EDQA[eid]) || {};
    var wrap = document.createElement('div'); wrap.className = 'au-box';
    wrap.innerHTML = '<b>📷 ' + L('Wrote it on paper? Send a photo for evaluation', 'काग़ज़ पर लिखा? फ़ोटो भेजकर मूल्यांकन पाएँ') + '</b>' +
      '<div class="small muted">' + L('Up to ' + MAX_PAGES + ' pages · 1 free answer a day (unlimited for Pro) · results within a few hours, under "My handwritten answers".', 'अधिकतम ' + MAX_PAGES + ' पृष्ठ · रोज़ 1 उत्तर मुफ़्त (Pro के लिए असीमित) · परिणाम कुछ घंटों में, "मेरे हस्तलिखित उत्तर" में।') + '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px"><label class="btn ghost" style="cursor:pointer">🖼️ ' + L('Choose photos', 'फ़ोटो चुनें') + '<input type="file" accept="image/*" multiple style="display:none" class="au-file"></label><button class="btn amber au-send" disabled>📤 ' + L('Send for evaluation', 'मूल्यांकन हेतु भेजें') + '</button><span class="small au-msg"></span></div><div class="au-prev"></div>';
    box.appendChild(wrap);
    var fileIn = wrap.querySelector('.au-file'), send = wrap.querySelector('.au-send'), msg = wrap.querySelector('.au-msg'), prev = wrap.querySelector('.au-prev');
    var files = [];
    fileIn.onchange = function () {
      files = [].slice.call(fileIn.files || []).slice(0, MAX_PAGES);
      prev.innerHTML = files.map(function (f) { return '<img src="' + URL.createObjectURL(f) + '">'; }).join('');
      send.disabled = !files.length; msg.textContent = files.length ? files.length + ' ' + L('page(s) selected', 'पृष्ठ चुने') : '';
    };
    send.onclick = async function () {
      var u = user(); if (!u) { askLogin(); return; }
      if (!fdb()) { msg.textContent = L('Could not connect. Try again.', 'कनेक्ट नहीं हुआ, फिर प्रयास करें।'); return; }
      send.disabled = true; msg.style.color = ''; msg.textContent = L('Checking…', 'जाँच हो रही है…');
      try {
        var pro = await isPro(u);
        if (!pro && (await usedToday(u)) >= FREE_PER_DAY) { msg.style.color = '#b91c1c'; msg.textContent = L('Today\'s free answer is used. Come back tomorrow or get Pro (₹29) for unlimited.', 'आज का मुफ़्त उत्तर भेजा जा चुका है। कल फिर भेजें या असीमित हेतु Pro (₹29) लें।'); send.disabled = false; return; }
        msg.textContent = L('Compressing photos…', 'फ़ोटो छोटे किए जा रहे हैं…');
        var pages = await compressAll(files);
        msg.textContent = L('Uploading…', 'भेजा जा रहा है…');
        await fdb().collection(COL).add({
          uid: u.uid, email: u.email || '', name: u.displayName || '', phone: u.phoneNumber || '',
          qid: eid, question_en: d.q_en || '', question_hi: d.q_hi || '', marks: d.marks || 10,
          model_en: d.model_en || '', model_hi: d.model_hi || '', kp_en: d.kp_en || [], kp_hi: d.kp_hi || [],
          pages: pages, lang: LG(), pro: pro, day: today(), status: 'pending',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        msg.style.color = '#047857'; msg.textContent = '✓ ' + L('Sent! Your evaluation will appear under "My handwritten answers" within a few hours.', 'भेज दिया! मूल्यांकन कुछ घंटों में "मेरे हस्तलिखित उत्तर" में दिखेगा।');
        prev.innerHTML = ''; files = []; fileIn.value = ''; refreshMine(true);
      } catch (e) {
        msg.style.color = '#b91c1c';
        msg.textContent = /permission/i.test(e && e.message) ? L('Upload is not open yet — please try again later.', 'अपलोड अभी चालू नहीं है — कृपया थोड़ी देर बाद प्रयास करें।') : (e && e.message) || 'Error';
        send.disabled = false;
      }
    };
  }

  /* ---------- "My handwritten answers" panel on the Editorials view ---------- */
  var mineCache = null, mineAt = 0;
  async function loadMine(force) {
    var u = user(); if (!u || !fdb()) return null;
    if (mineCache && !force && Date.now() - mineAt < 60000) return mineCache;
    try {
      var s = await fdb().collection(COL).where('uid', '==', u.uid).get();
      mineCache = s.docs.map(function (x) { var o = x.data(); o.id = x.id; return o; }).sort(function (a, b) { return ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0); });
      mineAt = Date.now(); return mineCache;
    } catch (e) { return null; }
  }
  function resHtml(o) {
    var fb = LG() === 'hi' ? (o.feedback_hi || o.feedback_en || '') : (o.feedback_en || o.feedback_hi || '');
    return '<div class="au-res"><b>' + L('Marks', 'अंक') + ': ' + esc(o.score) + ' / ' + esc(o.max || o.marks) + '</b>\n' + esc(fb) + '</div>';
  }
  async function refreshMine(force) {
    var view = document.getElementById('view-edit'); if (!view || view.classList.contains('hidden')) return;
    var host = view.querySelector('.au-my');
    var u = user();
    if (!host) { host = document.createElement('div'); host.className = 'au-my'; var first = view.querySelector('.card'); if (first) first.insertAdjacentElement('afterend', host); else view.prepend(host); }
    if (!u) { host.innerHTML = '<b>📒 ' + L('My handwritten answers', 'मेरे हस्तलिखित उत्तर') + '</b><div class="small muted">' + L('Sign in to send photos of your written answers and see their evaluation here.', 'लिखे उत्तरों की फ़ोटो भेजने और यहाँ मूल्यांकन देखने हेतु लॉगिन करें।') + '</div>'; return; }
    var list = await loadMine(force);
    if (!list) { host.innerHTML = '<b>📒 ' + L('My handwritten answers', 'मेरे हस्तलिखित उत्तर') + '</b><div class="small muted">' + L('Nothing yet. Use "Send a photo" under any Mains question below.', 'अभी कुछ नहीं। नीचे किसी भी मुख्य प्रश्न के नीचे "फ़ोटो भेजें" का उपयोग करें।') + '</div>'; return; }
    host.innerHTML = '<b>📒 ' + L('My handwritten answers', 'मेरे हस्तलिखित उत्तर') + ' (' + list.length + ')</b>' +
      (list.length ? list.slice(0, 20).map(function (o) {
        var stc = o.status === 'done' ? 'd' : (o.status === 'rejected' ? 'r' : 'p');
        var stl = o.status === 'done' ? L('Evaluated', 'मूल्यांकित') : (o.status === 'rejected' ? L('Could not evaluate', 'मूल्यांकन नहीं हो सका') : L('In queue', 'कतार में'));
        var q = LG() === 'hi' ? (o.question_hi || o.question_en) : (o.question_en || o.question_hi);
        return '<div style="border-top:1px solid #eef0f4;padding:8px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span style="flex:1;font-size:13.5px">' + esc((q || '').slice(0, 160)) + '</span><span class="au-st ' + stc + '">' + stl + '</span></div><div class="small muted">' + esc(o.day || '') + ' · ' + ((o.pages || []).length || o.npages || 0) + ' ' + L('page(s)', 'पृष्ठ') + '</div>' + (o.status === 'done' ? resHtml(o) : '') + (o.status === 'rejected' && o.reason ? '<div class="small" style="color:#b91c1c">' + esc(o.reason) + '</div>' : '') + '</div>';
      }).join('') : '<div class="small muted">' + L('Nothing yet.', 'अभी कुछ नहीं।') + '</div>');
  }

  var tm = null, lastView = '';
  function run() {
    tm = null;
    document.querySelectorAll('.edqbox').forEach(addUploadBox);
    var v = document.getElementById('view-edit');
    var vis = v && !v.classList.contains('hidden');
    if (vis && (!v.querySelector('.au-my') || lastView !== 'edit')) refreshMine(false);
    lastView = vis ? 'edit' : '';
  }
  try { new MutationObserver(function () { if (tm) return; tm = setTimeout(run, 500); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  (function hook(n) { try { firebase.auth().onAuthStateChanged(function () { mineCache = null; setTimeout(function () { refreshMine(true); }, 300); }); } catch (e) { if (n < 20) setTimeout(function () { hook(n + 1); }, 1000); } })(0);
  run();
})();
