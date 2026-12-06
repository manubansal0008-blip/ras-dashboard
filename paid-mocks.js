/* RRR Shala — Full Length Tests, now FREE for everyone (₹29 plan removed, Dec 2026).
Loaded by cms-loader.js. Data: public Firestore docs cms/freemock_<code> (type "freemock"),
copied from the old paid "mocks" collection. */
(function () {
  if (window.__rrrPaid) return; window.__rrrPaid = true;

  function hi() { try { return LANG === 'hi'; } catch (e) { return (document.documentElement.lang || '').indexOf('hi') === 0; } }
  function T(en, h) { return hi() ? h : en; }
  function db() { return firebase.firestore(); }

  var css = document.createElement('style');
  css.textContent =
    '#rrrPaidCard{border:2px solid #1f8a4c;background:linear-gradient(135deg,#f1fbf4,#fff);}' +
    '#rrrPaidCard h3{margin:0 0 6px;font-size:18px}#rrrPaidCard .free{display:inline-block;background:#1f8a4c;color:#fff;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:800;margin-left:6px;vertical-align:middle}' +
    '#rrrPaidCard ul{margin:8px 0 6px 18px;padding:0}';
  document.head.appendChild(css);

  // ---------- card shown inside Mock Test view ----------
  function cardHTML() {
    var n = Object.keys(window.RRRMOCKS || {}).length;
    return '<div class="card" id="rrrPaidCard"><h3>🏆 ' + T('RRR Full Length Tests', 'RRR फुल लेंथ टेस्ट') + '<span class="free">' + T('FREE', 'निःशुल्क') + '</span></h3>' +
      '<p class="small">' + (n ? T('All full tests are now free for everyone. Find them at the top of the Paper list above. Best of luck!', 'सभी फुल टेस्ट अब सबके लिए निःशुल्क हैं। ये ऊपर Paper सूची में सबसे पहले हैं। शुभकामनाएँ!')
        : T('All full tests are now free for everyone. Loading the tests…', 'सभी फुल टेस्ट अब सबके लिए निःशुल्क हैं। टेस्ट लोड हो रहे हैं…')) + '</p>' +
      '<ul><li>' + T('Fresh 150-question papers on the RPSC pattern', 'RPSC पैटर्न पर नए 150 प्रश्नों के प्रश्न-पत्र') + '</li>' +
      '<li>' + T('3 hours · 4/3 mark each · 1/3 negative marking', '3 घंटे · प्रत्येक प्रश्न 4/3 अंक · 1/3 नकारात्मक अंकन') + '</li>' +
      '<li>' + T('Score, review and explanations in English & Hindi', 'स्कोर, रिव्यू और हिंदी-अंग्रेज़ी व्याख्या') + '</li></ul>' +
      '<p class="small muted" style="margin-top:6px">' + T('No sign-in or payment needed.', 'कोई साइन-इन या भुगतान ज़रूरी नहीं।') + '</p></div>';
  }
  function injectCard() {
    var v = document.getElementById('view-mock'); if (!v || window.__mockActive) return;
    var old = document.getElementById('rrrPaidCard'); if (old) old.remove();
    var first = v.querySelector('.card');
    var w = document.createElement('div'); w.innerHTML = cardHTML();
    if (first && first.nextSibling) v.insertBefore(w.firstChild, first.nextSibling); else v.appendChild(w.firstChild);
  }
  function hookRender() {
    if (typeof window.renderMock !== 'function' || window.__rrrPaidHook) return;
    var o = window.renderMock; window.__rrrPaidHook = true;
    window.renderMock = function () { var r = o.apply(this, arguments); try { injectCard(); } catch (e) {} return r; };
  }
  function rerender() {
    try {
      var v = document.getElementById('view-mock');
      var visible = v && v.offsetParent !== null;
      if (visible && !window.__mockActive && typeof window.renderMock === 'function') window.renderMock();
      else injectCard();
    } catch (e) {}
  }

  // ---------- nav entry ----------
  function navEntry() {
    var nav = document.querySelector('nav.nav'); if (!nav || document.getElementById('rrrPaidNav')) return;
    var b = document.createElement('button'); b.id = 'rrrPaidNav'; b.type = 'button';
    b.innerHTML = '<span class="lf"><span class="ic">🏆</span><span class="tx">' + T('Full Length Tests', 'फुल लेंथ टेस्ट') + '</span></span><span class="badge" style="background:#1f8a4c;color:#fff">FREE</span>';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      try { show('mock'); } catch (x) {}
      setTimeout(function () { var c = document.getElementById('rrrPaidCard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300);
    });
    var mockBtn = nav.querySelector('[data-v="mock"]');
    if (mockBtn && mockBtn.parentNode === nav) nav.insertBefore(b, mockBtn.nextSibling); else nav.appendChild(b);
  }

  // ---------- data ----------
  function loadMocks() {
    db().collection('cms').where('type', '==', 'freemock').get().then(function (snap) {
      window.RRRMOCKS = window.RRRMOCKS || {};
      snap.forEach(function (s) {
        try {
          var d = JSON.parse(s.data().json); if (!d || !d.code) return;
          (d.questions || []).forEach(function (q) { try { BYID[q.id] = q; } catch (e) {} });
          window.RRRMOCKS[d.code] = d;
        } catch (e) { console.warn('mock skipped', s.id, e); }
      });
      rerender();
    }).catch(function (e) { console.warn('mocks load failed', e); });
  }

  function start() {
    if (!(window.firebase && firebase.apps && firebase.apps.length)) return setTimeout(start, 150);
    hookRender(); navEntry(); injectCard(); loadMocks();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
