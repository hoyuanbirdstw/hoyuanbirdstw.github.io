/* 小幫手頁 ask.html。固定答案和寄宿費試算都在瀏覽器算完，不會送出；
   只有其他問題才會送到 hoyuan-chat Worker 給 AI 回答。問題和回答都不儲存。 */
(function () {
  'use strict';
  var R = window.ASK_RULES, C = window.ASK_CONFIG || {}, $ = function (id) { return document.getElementById(id); };
  var LINE = $('helper').getAttribute('href');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // 內容一律用 textContent 放，不用 innerHTML
  function show(box, a) {
    box.textContent = '';
    if (a.q) box.appendChild(el('p', 'k-q', '您問：' + a.q));
    if (a.ai) box.appendChild(el('span', 'k-tag', 'AI 回覆，可能有誤'));
    box.appendChild(el('p', 'k-text', a.text));
    var links = (a.links || []).filter(function (l) { return /^(?:care\.html|care\/|index\.html|tel:\+886423399125$|https:\/\/maps\.app\.goo\.gl\/)/.test(l[1]); });
    if (links.length) {
      var ul = el('ul');
      links.forEach(function (l) { var li = el('li'), x = el('a', '', l[0] + ' →'); x.href = l[1]; if (/^https/.test(l[1])) { x.target = '_blank'; x.rel = 'noopener'; } li.appendChild(x); ul.appendChild(li); });
      box.appendChild(ul);
    }
    var b = el('a', 'btn btn-line', '加 LINE 詢問'); b.href = LINE; b.target = '_blank'; b.rel = 'noopener';
    box.appendChild(b); box.hidden = false;
  }

  /* ---------- 常見問題按鈕 ---------- */
  $('k-quick').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k === 'boarding') { $('boarding').scrollIntoView(); $('k-size').focus({ preventScroll: true }); return; }
    this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    show($('k-fixed'), R.ANSWERS[b.dataset.k]);
  });

  /* ---------- 寄宿費試算 ---------- */
  function calc() {
    var size = $('k-size').value, days = Number($('k-days').value), count = Number($('k-count').value), r = R.boarding(size, days, count);
    $('k-sum').textContent = r ? (size === 'big' ? '大型鳥 ' : '中小型鳥 ') + count + ' 隻 × ' + days + ' 天，約 $' + r.total.toLocaleString('en-US') : '請填整數：天數 1～90，隻數 1～30。';
    $('k-each').textContent = r ? '每隻每天 $' + r.price : '';
  }
  ['k-size', 'k-days', 'k-count'].forEach(function (id) { $(id).addEventListener('input', calc); });
  calc();

  /* ---------- 自由提問 ---------- */
  var on = !!(C.endpoint && C.siteKey), busy = false, api = null, widget = null, wait = null;
  // Turnstile：點到輸入框才載入，每次提問拿一個新的驗證碼
  function load() {
    if (api) return api;
    api = new Promise(function (yes, no) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
      s.onload = function () { if (window.turnstile) yes(); else { api = null; no(new Error('robot')); } };
      s.onerror = function () { api = null; s.remove(); no(new Error('robot')); };
      document.head.appendChild(s);
    });
    return api;
  }
  function done(err, token) { var w = wait; wait = null; if (w) { clearTimeout(w.t); if (err) w.no(new Error('robot')); else w.yes(token); } }
  function token() {
    return load().then(function () {
      return new Promise(function (yes, no) {
        wait = { yes: yes, no: no, t: setTimeout(function () { done(true); }, 60000) };
        if (widget === null) {
          widget = window.turnstile.render('#k-ts', { sitekey: C.siteKey, action: 'ask', execution: 'execute', appearance: 'interaction-only', language: 'zh-tw', size: 'flexible', retry: 'never',
            callback: function (t) { done(null, t); }, 'error-callback': function () { done(true); return true; }, 'timeout-callback': function () { done(true); } });
        } else window.turnstile.reset(widget);
        window.turnstile.execute(widget);
      });
    });
  }
  if (on) $('k-q').addEventListener('focus', function () { load().catch(function () {}); }, { once: true });

  $('k-q').addEventListener('input', function () { $('k-n').textContent = Array.from(this.value).length + '／' + R.MAX; });
  function setBusy(v) { busy = v; $('k-send').disabled = v; $('k-send').textContent = v ? '回答中…' : '送出'; }
  function result(a) { show($('k-ans'), a); $('k-ans').scrollIntoView({ block: 'nearest' }); }

  $('k-form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var q = R.norm($('k-q').value).replace(/\s+/g, ' ');
    if (!q) { $('k-q').focus(); return; }
    if (Array.from(q).length > R.MAX) { result({ text: '問題最多 ' + R.MAX + ' 個字，請縮短一點。' }); return; }
    var shown = $('k-q').value.trim(), kind = R.route(q);
    if (kind) { result({ q: kind === 'contact' ? '' : shown, text: R.ANSWERS[kind].text, links: R.ANSWERS[kind].links }); return; }
    if (!on) { result({ q: shown, text: '小幫手的 AI 回答目前暫停，請加 LINE 問我們。' }); return; }
    setBusy(true); $('k-ans').hidden = true;
    token().then(function (t) {
      return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q, token: t }), credentials: 'omit', signal: AbortSignal.timeout(40000) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (typeof j.text === 'string') result({ q: shown, text: j.text, links: Array.isArray(j.links) ? j.links : [], ai: j.ai === true });
      else result({ q: shown, text: String(j.message || '暫時無法使用，請加 LINE 問我們。') });
    }).catch(function (err) {
      result({ q: shown, text: err && err.message === 'robot' ? '沒有通過防機器人檢查，請再按一次「送出」，或加 LINE 問我們。' : '暫時連不上，請再試一次，或加 LINE 問我們。' });
    }).finally(function () { setBusy(false); });
  });
})();
