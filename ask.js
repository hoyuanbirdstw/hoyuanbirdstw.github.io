/* 小幫手聊天視窗。ask.html 是整頁版（手機全螢幕），其他頁由 ask-open.js 在電腦上打開成右下角小視窗。
   固定答案和寄宿費都在瀏覽器算完，不會送出；其他問題才送到 hoyuan-chat Worker 給 AI 回答，
   並帶最近 3 則客人的問題當上下文。對話只放在記憶體，關掉視窗或離開頁面就清除。 */
(function () {
  'use strict';
  var R = window.ASK_RULES, C = window.ASK_CONFIG || {}, LINE = window.LINE_URL || 'https://lin.ee/Vwu8NPG';
  var BASE = document.currentScript.src.replace(/ask\.js.*$/, ''), HOST = document.getElementById('ask-root');
  var on = !!(C.endpoint && C.siteKey);
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  var SVG = 'http://www.w3.org/2000/svg';
  function icon(d) { var s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.appendChild(p); return s; }

  /* ---------- 版面 ---------- */
  var box = el('div', 'ak ' + (HOST ? 'ak-page' : 'ak-pop')), head = el('div', 'ak-head'), name = el('div', 'ak-name');
  box.setAttribute('role', HOST ? 'region' : 'dialog'); box.setAttribute('aria-label', '禾園鳥坊 AI 小幫手');
  name.appendChild(el('b', '', '問小幫手')); name.appendChild(el('span', '', 'AI 自動回覆，可能有誤'));
  var lineIcon = el('a', 'ak-line', 'LINE'); lineIcon.href = LINE; lineIcon.target = '_blank'; lineIcon.rel = 'noopener'; lineIcon.setAttribute('aria-label', '加 LINE 問老闆（開新分頁）');
  var X = icon('M6 6l12 12M18 6L6 18'), B = icon('M15 5l-7 7 7 7'), closer;
  if (HOST) { closer = el('a', 'ak-x ak-back'); closer.href = 'index.html'; closer.setAttribute('aria-label', '離開小幫手，回首頁'); closer.appendChild(B); head.append(closer, name, lineIcon); }
  else { closer = btn('ak-x', null, function () { close(); }); closer.setAttribute('aria-label', '關閉小幫手'); closer.appendChild(X); head.append(name, lineIcon, closer); }

  var quick = el('div', 'ak-quick'); quick.setAttribute('role', 'group'); quick.setAttribute('aria-label', '常見問題');
  [['hours', '營業時間'], ['address', '地址'], ['parking', '停車'], ['boarding', '寄宿試算'], ['care', '養鳥問題']].forEach(function (x) { var b = btn('', x[1]); b.dataset.k = x[0]; quick.appendChild(b); });
  var log = el('div', 'ak-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.setAttribute('aria-label', '對話內容'); log.tabIndex = 0;
  var form = el('form', 'ak-form'), input = el('textarea'), send = el('button', 'ak-send', '送出'), ts = el('div', 'ak-ts'), left = el('span', 'ak-left'), fine = el('p', 'ak-fine', '請勿輸入個人資料。對話不儲存，關掉就清除。');
  input.rows = 1; input.maxLength = R.MAX; input.placeholder = '輸入問題，例如：玄鳳可以活多久？'; input.setAttribute('aria-label', '輸入問題'); input.autocomplete = 'off'; input.enterKeyHint = 'send'; send.type = 'submit';
  form.append(ts, input, send, left, fine); box.append(head, quick, log, form);

  /* ---------- 對話 ---------- */
  var gen = 0, busy = false, asked = [], flow = null, last = null, sinceLine = 99, typing = null;
  function bottom() { log.scrollTop = log.scrollHeight; }
  function bubble(who, tag) {
    var m = el('div', 'ak-msg ak-' + who); m.appendChild(el('span', 'ak-sr', who === 'me' ? '您說：' : '小幫手說：'));
    if (tag) m.appendChild(el('span', 'ak-tag', tag)); return m;
  }
  function put(m) { log.appendChild(m); bottom(); }
  function me(text) { var m = bubble('me'); m.appendChild(el('p', '', text)); put(m); }
  // 內容一律用 textContent，不用 innerHTML；只放站內、電話和店家地圖的連結
  var OKLINK = /^(?:care\.html|care\/|index\.html|tel:\+886423399125$|https:\/\/maps\.app\.goo\.gl\/)/;
  function bot(a) {
    var m = bubble('bot', a.ai ? 'AI 回覆，可能有誤' : '');
    m.appendChild(el('p', '', a.text));
    (a.links || []).filter(function (l) { return OKLINK.test(l[1]); }).forEach(function (l) {
      var x = el('a', 'ak-link', l[0]), tel = /^tel:/.test(l[1]); x.href = /^(?:tel|https):/.test(l[1]) ? l[1] : BASE + l[1];
      if (!tel) { x.target = '_blank'; x.rel = 'noopener'; x.appendChild(el('span', 'ak-sr', '（開新分頁）')); }   // 開新分頁，對話才不會不見
      m.appendChild(x);
    });
    // LINE 按鈕：需要時才出現，剛出現過就不重複
    sinceLine++;
    if (a.line && sinceLine > 3) { var b = el('a', 'ak-linebtn', '加 LINE 詢問'); b.href = LINE; b.target = '_blank'; b.rel = 'noopener'; m.appendChild(b); sinceLine = 0; }
    if (a.choices) m.appendChild(choices(a.choices));
    put(m); return m;
  }
  // 選項按鈕：選過就停用，避免按到舊的
  function choices(list) {
    var g = el('div', 'ak-choices'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', '選項');
    list.forEach(function (c) { g.appendChild(btn('', c[0], function () { if (busy) return; c[1](c[0]); })); });
    return g;
  }
  function retire() { log.querySelectorAll('.ak-choices button').forEach(function (b) { b.disabled = true; }); }
  function focusLast(viaButton) { if (!viaButton) return; var b = log.querySelector('.ak-msg:last-child .ak-choices button'); if (b) b.focus({ preventScroll: true }); else input.focus({ preventScroll: true }); bottom(); }
  function wait(v) {
    busy = v; send.disabled = v; quick.querySelectorAll('button').forEach(function (b) { b.disabled = v; });
    if (typing) { typing.remove(); typing = null; }
    if (v) { typing = bubble('bot'); typing.className += ' ak-typing'; typing.appendChild(el('p', '', '正在輸入')); var d = el('span', 'ak-dots'); d.setAttribute('aria-hidden', 'true'); d.append(el('i'), el('i'), el('i')); typing.appendChild(d); put(typing); }
  }
  // 哪些固定答案要附 LINE 按鈕：價格、收蛋、庫存、預約、答不出來
  var NEED = { price: 1, egg: 1, stock: 1, legal: 1, booking: 1, boarding_only: 1, boarding_change: 1, grooming: 1, unknown: 1 };
  function fixed(kind) {
    var a = R.ANSWERS[kind];
    bot({ text: a.text, links: a.links, line: NEED[kind], choices: kind === 'boarding' || kind === 'booking' ? [['試算寄宿費', function (t) { say(t); startFlow({}); focusLast(true); }]] : null });
  }
  function say(text) { retire(); me(text); }
  function hello() {
    bot({ text: '您好，我是禾園鳥坊的 AI 小幫手，不是真人，回答可能有誤。可以按上面的按鈕，或直接輸入養鳥的問題。鳥不舒服請直接看鳥科獸醫。' });
    log.firstChild.insertBefore(el('span', 'ak-tag', 'AI 小幫手'), log.firstChild.children[1]);
  }

  /* ---------- 寄宿試算：依序問體型、天數、隻數，金額由 ask-rules.js 的程式算 ---------- */
  var SIZE = { big: '大型鳥', small: '中小型鳥' };
  function startFlow(v) { flow = { size: v.size, days: v.days, count: v.count }; next(v.mixed ? '兩種體型請分開算。先算哪一種？' : ''); }
  function pick(k, v) { return function (t) { say(t); flow = flow || {}; flow[k] = v; next(); focusLast(true); }; }
  function next(note) {
    var f = flow, ok = function (n, max) { return Number.isInteger(n) && n >= 1 && n <= max; };
    if (f.days !== undefined && !ok(f.days, 90)) { f.days = undefined; note = '天數請填 1～90 的整數。'; }
    if (f.count !== undefined && !ok(f.count, 30)) { f.count = undefined; note = '隻數請填 1～30 的整數。'; }
    if (!f.size) { f.step = 'size'; return bot({ text: note || '是哪一種體型？', choices: [['中小型鳥', pick('size', 'small')], ['大型鳥', pick('size', 'big')]] }); }
    if (!f.days) { f.step = 'days'; return bot({ text: (note || '要住幾天？') + '可以按按鈕，或直接輸入數字。', choices: [1, 2, 3, 5, 7, 10].map(function (n) { return [n + ' 天', pick('days', n)]; }) }); }
    if (!f.count) { f.step = 'count'; return bot({ text: (note || '有幾隻？') + '可以按按鈕，或直接輸入數字。', choices: [1, 2, 3, 4].map(function (n) { return [n + ' 隻', pick('count', n)]; }) }); }
    var r = R.boarding(f.size, f.days, f.count); last = { size: f.size, days: f.days, count: f.count }; flow = null;
    bot({ text: SIZE[last.size] + ' ' + last.count + ' 隻，' + last.days + ' 天，約 $' + r.total.toLocaleString('en-US') + '（每隻每天 $' + r.price + '）。天數算法和費用以店家確認為準。只收健康的成鳥，要預約請用 LINE 或電話。',
      line: true, choices: [['重新試算', function (t) { say(t); startFlow({}); focusLast(true); }]] });
  }
  // 有接到寄宿的內容就回傳 true
  function boardingText(q) {
    var p = R.parseBoarding(q), bare = R.parseBoarding(q + (flow && flow.step === 'count' ? '隻' : '天')), kind = R.route(q);
    if (kind && kind !== 'boarding' && kind !== 'price') return false;
    if (flow) {
      if (!p.hits && flow.step !== 'size' && /^(?:\d{1,4}|[一二兩三四五六七八九十]{1,3})$/.test(q)) { flow[flow.step] = bare[flow.step]; next(); return true; }
      if (/^-?\d+(?:\.\d+)?\s*(?:天|隻)?$/.test(q) && !p.hits) { next(flow.step === 'size' ? '請先選體型。' : '請填整數。'); return true; }
      if (p.hits && p.rest.length < 2) { ['size', 'days', 'count'].forEach(function (k) { if (p[k] !== undefined) flow[k] = p[k]; }); next(p.mixed ? '兩種體型請分開算。先算哪一種？' : ''); return true; }
      if (flow.step === 'size' && /^[大小中]$/.test(q)) { flow.size = q === '大' ? 'big' : 'small'; next(); return true; }
      flow = null;   // 改問別的事，就先不算了
    }
    if (p.calc || (kind === 'boarding' && p.hits && p.rest.length < 4)) { startFlow(p); return true; }
    if (last && p.hits && !p.rest && kind !== 'price') { startFlow({ size: p.size || last.size, days: p.days === undefined ? last.days : p.days, count: p.count === undefined ? last.count : p.count, mixed: p.mixed }); return true; }
    return false;
  }

  /* ---------- 養鳥問題 ---------- */
  var CARE = ['玄鳳可以活多久？', '鸚鵡只吃種子可以嗎？', '灰鸚鵡適合新手養嗎？', '冬天要怎麼幫鳥保暖？', '哪種鳥適合我？'];
  quick.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || busy) return;
    var k = b.dataset.k; say(b.textContent); flow = null;
    if (k === 'boarding') startFlow({});
    else if (k === 'care') bot({ text: '可以選一題，或直接輸入您的問題。', choices: CARE.map(function (q) { return [q, function () { ask(q); }]; }) });
    else { last = null; fixed(k); return; }
    focusLast(true);
  });

  /* ---------- Turnstile：點到輸入框才載入，每次提問拿一個新的驗證碼 ---------- */
  var api = null, widget = null, pend = null;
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
  function done(err, token) { var w = pend; pend = null; if (w) { clearTimeout(w.t); if (err) w.no(new Error('robot')); else w.yes(token); } }
  function token() {
    return load().then(function () {
      return new Promise(function (yes, no) {
        pend = { yes: yes, no: no, t: setTimeout(function () { done(true); }, 60000) };
        if (widget === null) {
          widget = window.turnstile.render(ts, { sitekey: C.siteKey, action: 'ask', execution: 'execute', appearance: 'interaction-only', language: 'zh-tw', size: 'flexible', retry: 'never',
            callback: function (t) { done(null, t); }, 'error-callback': function () { done(true); return true; }, 'timeout-callback': function () { done(true); },
            'before-interactive-callback': function () { if (typing) typing.querySelector('p').textContent = '請先完成下面的驗證'; bottom(); }, 'after-interactive-callback': function () { if (typing) typing.querySelector('p').textContent = '正在輸入'; } });
        } else window.turnstile.reset(widget);
        window.turnstile.execute(widget);
      });
    });
  }
  if (on) input.addEventListener('focus', function () { load().catch(function () {}); }, { once: true });

  /* ---------- 提問 ---------- */
  function ask(raw) {
    var q = R.norm(raw).replace(/\s+/g, ' '); if (!q || busy) return;
    if (R.hasContact(q)) { retire(); flow = null; bot({ text: R.ANSWERS.contact.text }); return; }   // 不把電話、email 顯示在對話裡
    say(String(raw).trim());
    if (boardingText(q)) return;
    var kind = R.route(q);
    // 剛算完寄宿費，接著問「可以預約嗎」
    if (kind !== 'boarding' && kind !== 'booking') last = null;
    if (kind) { fixed(kind); if (kind !== 'scope') asked.push(q); return; }
    var h = R.history(asked, q), my = gen; asked.push(q);
    if (!on) { bot({ text: '小幫手的 AI 回答目前暫停，請加 LINE 問我們。', line: true }); return; }
    wait(true);
    token().then(function (t) {
      if (my !== gen) throw new Error('closed');
      return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q, h: h, token: t }), credentials: 'omit', signal: AbortSignal.timeout(40000) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (my !== gen) return;
      wait(false);
      if (typeof j.text === 'string') bot({ text: j.text, links: Array.isArray(j.links) ? j.links : [], ai: j.ai === true, line: j.ai !== true });
      else bot({ text: String(j.message || '暫時無法使用，請加 LINE 問我們。'), line: true });
    }).catch(function (err) {
      if (my !== gen) return;
      wait(false);
      bot({ text: err && err.message === 'robot' ? '沒有通過防機器人檢查，請再送出一次，或加 LINE 問我們。' : '暫時連不上，請再試一次，或加 LINE 問我們。', line: true });
    });
  }
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 120) + 'px'; var n = Array.from(input.value).length; left.textContent = n > 79 ? n + '／' + R.MAX : ''; }
  input.addEventListener('input', grow);
  // Enter 送出、Shift+Enter 換行；注音選字中的 Enter 不送出
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var v = input.value; if (!v.trim()) { input.focus(); return; }
    input.value = ''; grow(); ask(v); input.focus({ preventScroll: true });
  });

  /* ---------- 開關與清除 ---------- */
  function reset() { gen++; if (pend) { clearTimeout(pend.t); pend = null; } wait(false); asked = []; flow = last = null; sinceLine = 99; log.textContent = ''; input.value = ''; grow(); hello(); }
  var opener = null, fabEl = null;
  function open(from, fab) { opener = from; fabEl = fab; if (!box.isConnected) document.body.appendChild(box); if (box.hidden || !log.firstChild) { box.hidden = false; reset(); } if (fab) fab.classList.add('off'); fit(); input.focus({ preventScroll: true }); }
  function close() { box.hidden = true; reset(); if (fabEl) { fabEl.style.transition = 'none'; fabEl.classList.remove('off'); void fabEl.offsetWidth; fabEl.style.transition = ''; } var o = opener; if (o && !(o.offsetParent || o === fabEl)) o = fabEl; if (o) o.focus({ preventScroll: true }); }
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !HOST && !e.isComposing) { e.stopPropagation(); close(); } });
  // 手機鍵盤跳出時，視窗跟著可見範圍縮小，輸入框才不會被蓋住
  var vv = window.visualViewport;
  function fit() {
    var h = vv ? vv.height : window.innerHeight;
    box.style.setProperty('--ak-h', h + 'px'); box.style.setProperty('--ak-top', (vv ? vv.offsetTop : 0) + 'px');
    box.classList.toggle('ak-short', h < 480); bottom();
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } else window.addEventListener('resize', fit);

  if (HOST) {
    HOST.appendChild(box); reset(); fit();
    // 按瀏覽器上一頁再回來時，不留下之前的對話
    window.addEventListener('pageshow', function (e) { if (e.persisted) reset(); });
    // 舊網址 ask.html#boarding：直接開始試算
    if (location.hash === '#boarding') startFlow({});
  }
  window.ASK_CHAT = { open: open, close: close };
})();
