/* 「問小幫手」的入口。電腦：在目前頁面打開小視窗；手機、沒有 JavaScript 或載入失敗：照連結到 ask.html。
   聊天視窗的程式和樣式在第一次按下時才載入，不影響網頁開啟速度。 */
(function () {
  'use strict';
  var base = document.currentScript.src.replace(/ask-open\.js.*$/, ''), fab = document.getElementById('ask-fab'), loading = null;
  function add(tag, attrs) {
    return new Promise(function (yes, no) {
      var e = document.createElement(tag); e.onload = yes; e.onerror = function () { e.remove(); no(new Error('load')); };
      Object.keys(attrs).forEach(function (k) { e[k] = attrs[k]; }); document.head.appendChild(e);
    });
  }
  function load() {
    if (!loading) {
      loading = Promise.all([add('link', { rel: 'stylesheet', href: base + 'ask.css' }), window.ASK_CONFIG || add('script', { src: base + 'ask-config.js' }), window.ASK_RULES || add('script', { src: base + 'ask-rules.js' }), window.ASK_BIRDS || add('script', { src: base + 'ask-birds.js' }), window.ASK_QA || add('script', { src: base + 'ask-qa.js' }), window.SUPABASE_CONFIG || add('script', { src: base + 'supabase-config.js' }), window.CARE_QUIZ || add('script', { src: base + 'care-quiz.js' }),
        // 營業狀態：載不到時聊天照常，只回一般營業時間
        (window.HOLIDAYS ? Promise.resolve() : add('script', { src: base + 'holidays.js' })).then(function () { return window.OPEN_STATUS || add('script', { src: base + 'open-status.js' }); }).catch(function () {})])
        .then(function () { return window.ASK_KNOW || add('script', { src: base + 'ask-know.js' }); }).then(function () { return add('script', { src: base + 'ask.js' }); });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href$="ask.html"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !matchMedia('(min-width: 761px)').matches) return;
    e.preventDefault();
    // 從選單打開時，選單會關起來，關閉視窗後焦點回到右下角按鈕
    var from = a.closest('.drawer') ? fab : a;
    load().then(function () { window.ASK_CHAT.open(from, fab); }).catch(function () { location.href = a.href; });
  });
  /* 首頁「想問什麼？」：按問題按鈕（data-ask）或按送出，打開小幫手並直接問。
     手機是換到 ask.html，問題先放在這個分頁的 sessionStorage，ask.js 一讀到就刪掉 */
  function askNow(q, from, go) {
    if (matchMedia('(min-width: 761px)').matches) return load().then(function () { window.ASK_CHAT.open(from, fab); window.ASK_CHAT.ask(q); return true; }, function () { location.href = go; });
    try { sessionStorage.setItem('hoyuan-ask', q); } catch (e) { /* 不能存就只打開小幫手 */ }
    location.href = base + 'ask.html';
    return Promise.resolve(false);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-ask]');
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); askNow(a.dataset.ask, a, a.href);
  });
  var box = document.getElementById('ask-box');
  if (box) {
    box.hidden = false;
    box.addEventListener('submit', function (e) {
      e.preventDefault(); var i = box.elements.q, q = i.value.trim();
      if (!q) { i.focus(); return; }
      askNow(q, i, base + 'ask.html').then(function (ok) { if (ok) i.value = ''; });
    });
  }
  // 畫面上已經有「問小幫手」按鈕時，右下角的先收起來，不重複（養鳥知識頁的按鈕是程式產生的，所以每次重新找）
  var tick = 0;
  function near() {
    tick = 0;
    var hit = Array.prototype.some.call(document.querySelectorAll('main .btn[href$="ask.html"], section .btn[href$="ask.html"]'), function (b) { var r = b.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; });
    fab.classList.toggle('near', hit);
  }
  function soon() { if (!tick) tick = requestAnimationFrame(near); }
  if (fab) {
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon);
    if (window.ResizeObserver) new ResizeObserver(soon).observe(document.body);
    soon();
  }
})();
