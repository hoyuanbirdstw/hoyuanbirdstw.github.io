/* 小幫手聊天視窗。ask.html 是整頁版（手機全螢幕），其他頁由 ask-open.js 在電腦上打開成右下角小視窗。
   固定答案和寄宿費都在瀏覽器算完，不會送出；其他問題才送到 hoyuan-chat Worker 給 AI 回答，
   並帶最近 3 則客人的問題當上下文。對話只放在記憶體，關掉視窗或離開頁面就清除。 */
(function () {
  'use strict';
  var R = window.ASK_RULES, C = window.ASK_CONFIG || {}, LINE = window.LINE_URL || 'https://lin.ee/Vwu8NPG';
  var BASE = document.currentScript.src.replace(/ask\.js.*$/, ''), HOST = document.getElementById('ask-root');
  var Q = window.CARE_QUIZ, K = window.ASK_KNOW;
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
  [['pick', '幫我選鳥'], ['hours', '營業時間'], ['address', '地址'], ['parking', '停車'], ['boarding', '寄宿試算'], ['care', '養鳥問題']].forEach(function (x) { var b = btn('', x[1]); b.dataset.k = x[0]; quick.appendChild(b); });
  var bar = el('div', 'ak-bar'); bar.appendChild(quick);
  var log = el('div', 'ak-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.setAttribute('aria-label', '對話內容'); log.tabIndex = 0;
  var form = el('form', 'ak-form'), input = el('textarea'), send = el('button', 'ak-send', '送出'), ts = el('div', 'ak-ts'), left = el('span', 'ak-left'), fine = el('p', 'ak-fine', '請勿輸入個人資料。對話不儲存，關掉就清除。');
  input.rows = 1; input.maxLength = R.MAX; input.placeholder = '輸入問題，例如：玄鳳可以活多久？'; input.setAttribute('aria-label', '輸入問題'); input.autocomplete = 'off'; input.enterKeyHint = 'send'; send.type = 'submit';
  // 固定顯示，捲動對話也看得到
  var vet = el('a', 'ak-help', '鳥受傷或不舒服，請直接聯絡鳥科獸醫'); vet.href = BASE + 'emergency.html'; vet.target = '_blank'; vet.rel = 'noopener'; vet.appendChild(el('span', 'ak-sr', '（看緊急狀況頁，開新分頁）'));
  form.append(ts, input, send, left, fine); box.append(head, vet, bar, log, form);
  // 手機的快速按鈕是一排：右邊還有的時候顯示箭頭，滑到底就收起來
  function edge() { bar.classList.toggle('more', quick.scrollLeft + quick.clientWidth < quick.scrollWidth - 4); }
  quick.addEventListener('scroll', edge, { passive: true }); if (window.ResizeObserver) new ResizeObserver(edge).observe(quick);

  /* ---------- 對話 ---------- */
  var gen = 0, busy = false, asked = [], flow = null, last = null, choose = null, picked = null, sinceLine = 99, typing = null;
  // 捲到底；最後一則比畫面長時（推薦結果），停在那一則的開頭，才不會漏看前面
  function bottom() { var m = log.lastElementChild; log.scrollTop = m && m.offsetHeight > log.clientHeight - 20 ? log.scrollTop + m.getBoundingClientRect().top - log.getBoundingClientRect().top - 8 : log.scrollHeight; }
  function bubble(who, tag) {
    var m = el('div', 'ak-msg ak-' + who); m.appendChild(el('span', 'ak-sr', who === 'me' ? '您說：' : '小幫手說：'));
    if (tag) m.appendChild(el('span', 'ak-tag', tag)); return m;
  }
  // 來源只放審過的網址（ask-qa.js 的 S）
  var OKSRC = {}; Object.keys(window.ASK_QA.S).forEach(function (k) { OKSRC[window.ASK_QA.S[k][1]] = 1; });
  function put(m) { log.appendChild(m); bottom(); }
  function me(text) { var m = bubble('me'); m.appendChild(el('p', '', text)); put(m); }
  // 內容一律用 textContent，不用 innerHTML；只放站內、電話和店家地圖的連結
  var OKLINK = /^(?:care\.html|care\/|index\.html|tel:\+886423399125$|https:\/\/maps\.app\.goo\.gl\/)/;
  function anchor(cls, text, href) {
    var x = el('a', cls, text); x.href = href;
    if (!/^tel:/.test(href)) { x.target = '_blank'; x.rel = 'noopener'; x.appendChild(el('span', 'ak-sr', '（開新分頁）')); }   // 開新分頁，對話才不會不見
    return x;
  }
  var VET = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('鳥 特寵 動物醫院');   // 開地圖搜尋，不自己列醫院
  // 一則回答的內容：標示、文字、比較表、來源、連結、上網查
  function fill(m, a) {
    var tags = (a.ai ? ['AI 回覆，可能有誤'] : []).concat(a.tags || []);
    tags.forEach(function (x) { m.appendChild(el('span', 'ak-tag', x)); });
    String(a.text || '').split('\n').forEach(function (x) { if (x) m.appendChild(el('p', '', x)); });
    if (a.kind === 'urgent') { m.appendChild(anchor('ak-vet', '找附近的鳥科獸醫', VET)); m.appendChild(el('p', 'ak-vetnote', '出發前先打電話確認有看鳥。')); }
    if (a.table) m.appendChild(grid(a.table));
    if (a.list) m.appendChild(shopBirds(a.list));
    if (a.birds) m.appendChild(cards(a.birds));
    if (a.after) m.appendChild(el('p', '', a.after));
    var src = (Array.isArray(a.sources) ? a.sources : K.sources(a.src)).filter(function (s) { return OKSRC[s[1]]; });
    if (src.length) { var s = el('p', 'ak-src', '來源：'); src.forEach(function (x) { s.appendChild(anchor('', x[0], x[1])); }); m.appendChild(s); }
    (a.links || []).filter(function (l) { return OKLINK.test(l[1]); }).forEach(function (l) { m.appendChild(anchor('ak-link', l[0], /^(?:tel|https):/.test(l[1]) ? l[1] : BASE + l[1])); });
    if (a.search) { m.appendChild(anchor('ak-link', '上網查這題', 'https://www.google.com/search?q=' + encodeURIComponent(a.search))); m.appendChild(el('p', 'ak-src', '搜尋結果不是本店提供的內容。')); }
  }
  // LINE 按鈕：需要時才出現，剛出現過就不重複（要問老闆的事一律出現）
  function lineBtn(m, line) {
    if (line && (sinceLine > 3 || line !== true && line !== 1)) { m.appendChild(anchor('ak-linebtn', typeof line === 'string' ? line : '加 LINE 詢問', LINE)); sinceLine = 0; }
  }
  function bot(a) {
    var m = bubble('bot'); fill(m, a); sinceLine++; lineBtn(m, a.line);
    if (a.choices && a.choices.length) m.appendChild(choices(a.choices));
    put(m); return m;
  }
  // 比較表
  function grid(g) {
    var w = el('div', 'ak-table'), tb = el('table'), h = el('tr'); h.appendChild(el('td')); g.h.forEach(function (x) { var c = el('th', '', x); c.scope = 'col'; h.appendChild(c); }); tb.appendChild(h);
    g.r.forEach(function (r) { var row = el('tr'); r.forEach(function (x, i) { var c = el(i ? 'td' : 'th', '', x); if (!i) c.scope = 'row'; row.appendChild(c); }); tb.appendChild(row); });
    w.appendChild(tb); w.appendChild(el('p', 'ak-src', '這是簡短整理，不同來源的說法請看完整的照顧說明。'));
    g.h.forEach(function (n, i) { w.appendChild(anchor('ak-link', '看' + n + '的照顧說明', BASE + 'care.html#species' + (g.l[i] ? '/' + g.l[i] : ''))); });
    return w;
  }
  // 在店鳥類：名稱、狀態、連結
  function shopBirds(list) {
    var u = el('ul', 'ak-birds');
    list.forEach(function (b) {
      var li = el('li'); li.append(el('b', '', b.name), el('span', 'ak-st' + (b.status === '已預訂' ? ' ak-held' : ''), b.status));
      if (b.photo) li.appendChild(anchor('ak-link', '看照片', b.photo)); if (b.care) li.appendChild(anchor('ak-link', '看照顧說明', BASE + 'care.html#species/' + b.care)); u.appendChild(li);
    });
    return u;
  }
  // 推薦的鳥：名稱、原因、要注意的地方、小檔案連結
  function cards(list) {
    var u = el('ul', 'ak-birds');
    list.forEach(function (r) {
      if (r.title) { var h = el('li', 'ak-bt', r.title); if (r.note) h.appendChild(el('span', '', r.note)); u.appendChild(h); return; }
      var li = el('li'), x = el('a', 'ak-link', '看' + r.bird.name + '的小檔案'); x.href = BASE + 'care.html#species/' + r.bird.id; x.target = '_blank'; x.rel = 'noopener'; x.appendChild(el('span', 'ak-sr', '（開新分頁）'));
      li.append(el('b', '', r.bird.name), el('p', '', '原因：' + r.text.why.join('；') + '。'), el('p', '', '要注意：' + r.text.warn.join('；') + '。'), x); u.appendChild(li);
    });
    return u;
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
    var a = K.shop(kind);   // 營業時間會加上目前的營業狀態
    bot({ text: a.text, links: a.links, tags: a.tags, line: NEED[kind] || a.line, choices: kind === 'boarding' || kind === 'booking' ? [CALC] : follows(a) });
  }
  var CALC = ['試算寄宿費', function (t) { say(t); startFlow({}); focusLast(true); }];
  // 相關問題的按鈕
  function follows(a) { return K.nextOf(a, asked).map(function (q) { return [q, function () { ask(q); }]; }); }
  function say(text) { retire(); me(text); }
  function hello() {
    bot({ text: '您好，我是禾園鳥坊的 AI 小幫手，不是真人，回答可能有誤。可以按上面的按鈕，或直接輸入養鳥的問題。鳥不舒服請直接看鳥科獸醫。' });
    log.firstChild.insertBefore(el('span', 'ak-tag', 'AI 小幫手'), log.firstChild.children[1]);
  }

  /* ---------- 寄宿試算：依序問體型、天數、隻數，金額由 ask-rules.js 的程式算 ---------- */
  var SIZE = { big: '大型鳥', small: '中小型鳥' };
  function startFlow(v) { choose = picked = null; flow = { size: v.size, days: v.days, count: v.count }; next(v.mixed ? '兩種體型請分開算。先算哪一種？' : ''); }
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

  /* ---------- 幫我選鳥：住處、陪伴時間、體型，講過的不再問。推薦規則在 care-quiz.js，和網站的測驗同一份，不經過 AI ---------- */
  var ASKS = {
    home: ['住的地方怕不怕吵？', [['apt', '怕吵，公寓或鄰居很近'], ['house', '不怕吵，透天']]],
    time: ['每天大概能陪鳥多久？', [['low', '1 小時以內'], ['mid', '1～3 小時'], ['high', '3 小時以上']]],
    size: ['喜歡哪種體型？', [['s', '小型'], ['m', '中型'], ['l', '大型'], ['any', '都可以']]]
  };
  var SAY = { apt: '怕吵', house: '不怕吵', low: '每天陪伴 1 小時以內', mid: '每天陪伴 1～3 小時', high: '每天陪伴 3 小時以上', s: '小型', m: '中型', l: '大型', any: '體型都可以' };
  function startPick(v) { flow = last = picked = null; choose = { home: v.home, time: v.time, size: v.size, exp: v.exp || 'first', unsure: v.unsure }; nextPick(true); }
  function nextPick(first) {
    var c = choose, k = ['home', 'time', 'size'].filter(function (x) { return !c[x]; })[0];
    if (k) {
      c.step = k;
      return bot({ text: (first ? '好的，我問幾個問題，幫您挑適合的鳥。' : '') + ASKS[k][0] + '可以按按鈕，或直接輸入。', choices: ASKS[k][1].map(function (o) { return [o[1], function (t) { say(t); if (!choose) choose = c; choose[k] = o[0]; nextPick(); focusLast(true); }]; }) });
    }
    choose = null; picked = { home: c.home, time: c.time, size: c.size, exp: c.exp };
    var ext = Q.pick(picked), shop = Q.shop(picked), birds = c.exp === 'first' ? [{ title: Q.extTitle }].concat(ext, [{ title: Q.shopTitle, note: Q.shopNote }], shop) : ext;
    var said = [SAY[c.home], SAY[c.time], SAY[c.size], c.exp === 'exp' ? '有養鳥經驗' : '第一次養鳥'].join('、');
    bot({ text: '您的條件：' + said + '。' + (c.unsure ? Q.unsureNote : '') + (Q.isBig(picked) ? Q.bigNote : (c.time === 'low' ? Q.lowNote : '') + '可以先看看這幾種：'), birds: birds, after: '推薦不代表店裡有現貨，想知道現況可以加 LINE 問我們。',
      line: '加 LINE 問現況', choices: [['重新選', function (t) { say(t); startPick({}); focusLast(true); }]] });
  }
  // 有接到選鳥的內容就回傳 true
  function pickText(q) {
    if (!Q) return false;
    var kind = R.route(q), p, any;
    if (kind === 'pick') { startPick(Q.parse(q)); return true; }
    if (kind || R.hasBird(q)) { choose = null; return false; }
    p = Q.parse(q, choose ? choose.step : ''); any = p.home || p.time || p.size || p.exp;
    if (choose) {
      if (/^(?:算了|取消|不用了?|不選了)[。.]?$/.test(q)) { choose = null; bot({ text: '好的，有其他問題可以直接問。' }); return true; }
      if (any && !/[嗎?]$/.test(q)) { ['home', 'time', 'size', 'exp', 'unsure'].forEach(function (k) { if (p[k]) choose[k] = p[k]; }); nextPick(); return true; }
      choose = null; return false;   // 改問別的事，就先不選了
    }
    if (picked && any && q.length < 16 && /^(?:那|換|改|如果|我)/.test(q)) { choose = { home: p.home || picked.home, time: p.time || picked.time, size: p.size || picked.size, exp: p.exp || picked.exp }; nextPick(); return true; }
    return false;
  }

  /* ---------- 養鳥問題 ---------- */
  var CARE = ['玄鳳可以活多久？', '鸚鵡只吃種子可以嗎？', '灰鸚鵡適合新手養嗎？', '冬天要怎麼幫鳥保暖？', '虎皮鸚鵡怎麼分公母？'];
  quick.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || busy) return;
    var k = b.dataset.k; say(b.textContent); flow = choose = null;
    if (k === 'boarding') startFlow({});
    else if (k === 'pick' && Q) startPick({});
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
          widget = window.turnstile.render(ts, { sitekey: C.siteKey, action: 'ask', execution: 'execute', appearance: 'interaction-only', language: 'zh-tw', theme: 'light', size: 'flexible', retry: 'never',
            callback: function (t) { done(null, t); }, 'error-callback': function () { done(true); return true; }, 'timeout-callback': function () { done(true); },
            'before-interactive-callback': function () { if (typing) typing.querySelector('p').textContent = '請先完成下面的驗證'; bottom(); }, 'after-interactive-callback': function () { if (typing) typing.querySelector('p').textContent = '正在輸入'; } });
        } else window.turnstile.reset(widget);
        window.turnstile.execute(widget);
      });
    });
  }
  if (on) input.addEventListener('focus', function () { load().catch(function () {}); }, { once: true });

  /* ---------- 在店鳥類：直接讀網站公開的資料，只要名稱、狀態、照片和鳥種，不讀價格 ---------- */
  function readBirds() {
    var S = window.SUPABASE_CONFIG; if (!S) return Promise.reject(new Error('config'));
    return fetch(S.url + '/rest/v1/' + S.birdsTable + '?select=name,status,photo_url,species_id&order=sort_order.asc,created_at.desc', { headers: { apikey: S.publishableKey }, credentials: 'omit', signal: AbortSignal.timeout(6000) })
      .then(function (r) { if (!r.ok) throw new Error('read'); return r.json(); }).then(function (rows) {
        var ok = S.url + '/storage/v1/object/public/', ids = {}; window.ASK_BIRDS.LIST.forEach(function (x) { ids[x[1]] = 1; });
        return rows.map(function (b) { return { name: String(b.name || '').replace(/(?:NT)?[$＄]\s*[\d,]+|[\d,]+\s*元/gi, '').trim(), status: /^(?:已預訂|已售出)$/.test(b.status) ? b.status : '在店', photo: String(b.photo_url || '').indexOf(ok) === 0 ? b.photo_url : '', care: ids[b.species_id] ? b.species_id : '' }; })
          .filter(function (b) { return b.name && b.status !== '已售出'; }).sort(function (x, y) { return (x.status === '已預訂') - (y.status === '已預訂'); });   // 已售出的不列；在店的在前，已預訂的在後
      });
  }
  function birdsAnswer(want) {
    var LIST = [['看在店鳥類', 'index.html#birds']], a = { kind: 'birds', tags: ['網站內容'], links: LIST, line: '加 LINE 問現況', next: K.NEXTQ.birds };
    return readBirds().then(function (all) {
      var show = all;
      if (want) {
        show = all.filter(function (b) { return want.some(function (w) { return b.name.indexOf(w.n.replace('鸚鵡', '')) >= 0 || b.name.indexOf(w.m) >= 0; }); });
        if (!show.length) show = all.filter(function (b) { return want.some(function (w) { return b.care === w.id; }); });
        var n = want.map(function (w) { return w.n; }).join('、');
        if (!show.length) { a.text = '網站的在店鳥類清單裡，目前沒有看到' + n + '。店裡的鳥常有變動，以店內為準，請加 LINE 問老闆。'; a.next = ['現在有什麼鳥？'].concat(a.next); return a; }
        a.text = '網站的在店鳥類清單裡，和' + n + '有關的有 ' + show.length + ' 隻。以店內為準。';
      } else if (!all.length) { a.text = '目前網站上沒有在店的鳥，請加 LINE 詢問。'; a.links = []; return a; }
      else if (all[0].status === '已預訂') a.text = '目前網站上沒有在店的鳥，下面這些都已預訂。以店內為準。';
      else a.text = '網站的在店鳥類清單目前有這些。以店內為準。';
      a.list = show.slice(0, 12); if (show.length > 12) a.after = '還有 ' + (show.length - 12) + ' 隻，請看在店鳥類。';
      return a;
    }).catch(function () { a.text = '現在讀不到在店鳥類的清單，請看首頁的在店鳥類，或加 LINE 問老闆。'; return a; });
  }
  function compareAnswer(d) {
    var g = K.table(d.c);
    return { kind: 'compare', tags: /本店(?:：|和)/.test(JSON.stringify(g.r)) ? ['網站內容', '本店經驗'] : ['網站內容'], text: d.c.names.join('和') + '的比較：', table: g, next: d.next };
  }
  // 反問鳥名的按鈕：按了就把那個詞換成正確的鳥名再問一次
  function whichBtns(d, q) {
    var s = window.ASK_BIRDS.clean(q);
    return d.list.map(function (n) { return [n, function () { ask(s.replace(/\s+/g, '').replace(d.term, n)); }]; }).concat([['都不是', function (t) { say(t); bot({ text: '那網站沒有這種鳥的資料。可以上網查查看，或加 LINE 問我們。', search: q, line: true }); }]]);
  }
  function ready(d, q) {
    if (d.kind === 'birds') return birdsAnswer(d.want);
    if (d.kind === 'compare') return Promise.resolve(compareAnswer(d));
    return Promise.resolve(d);
  }

  /* ---------- 提問 ---------- */
  // 送到 Worker，回傳每一題的回答
  function remote(qs, h, my) {
    return token().then(function (t) {
      if (my !== gen) throw new Error('closed');
      var body = qs.length === 1 ? { q: qs[0], h: h, token: t } : { qs: qs, h: h, token: t };
      return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit', signal: AbortSignal.timeout(45000) });
    }).then(function (r) { return r.json(); }).then(function (j) { return Array.isArray(j.parts) && j.parts.length === qs.length ? j.parts : qs.map(function () { return j; }); });
  }
  // Worker 的回答轉成畫面用的格式，欄位不對就當成暫時無法使用
  function clean(j) {
    if (j.kind === 'hours') return K.shop('hours');   // 目前的營業狀態只有網頁算得出來
    if (typeof j.text !== 'string') return { text: String(j.message || '暫時無法使用，請加 LINE 問我們。'), line: true };
    var arr = function (x) { return Array.isArray(x) ? x : []; };
    return { kind: j.kind, calm: j.calm === true, ai: j.ai === true, text: j.text, table: j.table, tags: arr(j.tags).filter(function (x) { return typeof x === 'string'; }).slice(0, 3), links: arr(j.links), sources: arr(j.sources), search: typeof j.search === 'string' ? j.search : '', line: typeof j.line === 'string' || j.line === true ? j.line : false, next: arr(j.next), term: j.term, list: j.list };
  }
  function failed(err) { return { text: err && err.message === 'robot' ? '沒有通過防機器人檢查，請再送出一次，或加 LINE 問我們。' : '暫時連不上，請再試一次，或加 LINE 問我們。', line: true }; }
  // AI 沒有答案或連不上，但看起來是鳥不舒服：請客人看獸醫
  function safe(a, q) { return (!a.kind || a.kind === 'unknown' && !a.calm) && K.worry(q) ? K.shop('sick') : a; }
  // 程式已經有答案，只是再確認是不是緊急：只接受「緊急」，其他結果、出錯或超過 10 秒都用原本的答案
  function up(a, d) { if (!a || a.kind !== 'urgent') return d; a = clean(a); if (d.swap) a.text += '\n' + K.SWAPNOTE; return a; }
  function triage(p, d) { return Promise.race([p.then(function (r) { return up(r[0], d); }), new Promise(function (ok) { setTimeout(function () { ok(d); }, 10000); })]).catch(function () { return d; }); }
  var OFF = { text: '小幫手的 AI 回答目前暫停，請加 LINE 問我們。', line: true };
  function show(a, q) {
    if (a.kind === 'which') { bot({ text: a.text, choices: whichBtns(a, q) }); return; }
    a.choices = follows(a); bot(a);
  }
  function ask(raw) {
    var q = R.norm(raw).replace(/\s+/g, ' '); if (!q || busy) return;
    if (R.hasContact(q)) { retire(); flow = choose = null; bot({ text: R.ANSWERS.contact.text }); return; }   // 不把電話、email 顯示在對話裡
    say(String(raw).trim());
    q = K.follow(q, asked);
    var parts = K.split(q);
    if (parts.length > 1) { flow = choose = last = null; many(parts, q); return; }
    var d = K.decide(q);
    if (d && /^(?:urgent|med|which|owner|scope)$/.test(d.kind)) { flow = choose = last = null; if (d.kind !== 'scope') asked.push(q); show(d, q); return; }
    if (!flow && pickText(q)) { asked.push(q); return; }
    if (boardingText(q)) return;
    if (R.route(q) === 'pick' && pickText(q)) { asked.push(q); return; }   // 試算到一半改問選鳥
    // 剛算完寄宿費，接著問「可以預約嗎」
    if (!d || d.kind !== 'boarding' && d.kind !== 'booking') last = null;
    if (d && !d.triage && R.ANSWERS[d.kind] && d.kind !== 'unknown') { asked.push(q); fixed(d.kind); return; }
    var h = R.history(asked, q), my = gen; asked.push(q);
    if (d && d.triage && on) { wait(true); triage(remote([q], h, my), d).then(function (a) { if (my !== gen) return; wait(false); show(a, q); }); return; }
    if (d) {
      if (d.kind !== 'birds' && d.kind !== 'compare') { show(d, q); return; }
      wait(true); ready(d, q).then(function (a) { if (my !== gen) return; wait(false); show(a, q); }); return;
    }
    if (!on) { show(safe(OFF, q), q); return; }
    wait(true);
    remote([q], h, my).then(function (r) { if (my !== gen) return; wait(false); if (r[0].kind === 'pick' && Q) startPick(Q.parse(q)); else show(safe(clean(r[0]), q), q); })
      .catch(function (err) { if (my !== gen) return; wait(false); show(safe(failed(err), q), q); });
  }
  // 一次問很多題：分點回答，每一題都要有回答
  function many(parts, q) {
    var h = R.history(asked, q), my = gen, ds = parts.map(function (x) { return K.decide(x); }), idx = []; ds.forEach(function (d, i) { if (!d || d.triage && on) idx.push(i); });
    var more = idx.slice(6).map(function (i) { return parts[i]; }); idx = idx.slice(0, 6);   // Worker 一次最多 6 題，其餘給按鈕接著問
    parts.forEach(function (x) { asked.push(x); });
    wait(true);
    var far = !idx.length ? Promise.resolve([]) : !on ? Promise.resolve(idx.map(function () { return OFF; })) : remote(idx.map(function (i) { return Array.from(parts[i]).slice(0, R.MAX).join(''); }), h, my).then(function (r) { return r.map(clean); }).catch(function (e) { return idx.map(function () { return failed(e); }); });
    Promise.all([far, Promise.all(ds.map(function (d, i) { return d && !(d.triage && on) ? ready(d, parts[i]) : null; }))]).then(function (z) {
      if (my !== gen) return;
      wait(false);
      var all = z[1]; idx.forEach(function (i, n) { all[i] = ds[i] ? up(z[0][n], ds[i]) : safe(z[0][n], parts[i]); });
      ds.forEach(function (d, i) { if (!all[i] && d) all[i] = d; });
      // 緊急的排最前面
      var order = all.map(function (a, i) { return i; }).filter(function (i) { return all[i]; }).sort(function (x, y) { return (all[y].kind === 'urgent') - (all[x].kind === 'urgent') || x - y; });
      var m = bubble('bot'), line = false, hurry = false, btns = [], nx = [];
      m.className += ' ak-many';
      order.forEach(function (i, n) {
        var a = all[i], s = el('div', 'ak-part'); s.appendChild(el('b', 'ak-q', (n + 1) + '. ' + parts[i])); fill(s, a); m.appendChild(s);
        if (a.line) line = typeof a.line === 'string' || a.kind === 'nofood' ? '加 LINE 詢問' : line || true;
        if (a.kind === 'which') btns = btns.concat(whichBtns(a, parts[i]).slice(0, -1));
        else if (a.kind === 'pick' && Q) btns.push(['幫我選鳥', function (t) { say(t); startPick({}); focusLast(true); }]);
        else if (a.kind === 'boarding') btns.push(CALC);
        else nx = nx.concat(follows(a));
        if (a.kind === 'urgent') hurry = true;
      });
      sinceLine++; lineBtn(m, line);
      if (hurry) nx = [];
      btns = more.map(function (x) { return [x, function () { ask(x); }]; }).concat(btns);
      nx.forEach(function (b) { if (btns.length < 3 && !btns.some(function (c) { return c[0] === b[0]; })) btns.push(b); });
      if (btns.length) m.appendChild(choices(btns));
      put(m);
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
  function reset() { gen++; if (pend) { clearTimeout(pend.t); pend = null; } wait(false); asked = []; flow = last = choose = picked = null; sinceLine = 99; log.textContent = ''; input.value = ''; grow(); hello(); }
  // 網頁帶進來的問題；上一題還在回答時先放進輸入框，不會漏掉
  function put1(q) { q = Array.from(String(q)).slice(0, R.MAX).join(''); if (busy) { input.value = q; grow(); } else ask(q); }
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
    // 從首頁「想問什麼？」過來的：帶入問題並直接問，讀到就刪掉，重新整理不會再問一次
    try { var from = sessionStorage.getItem('hoyuan-ask'); sessionStorage.removeItem('hoyuan-ask'); if (from) put1(from); } catch (e) { /* 讀不到就當作沒有 */ }
  }
  window.ASK_CHAT = { open: open, close: close, ask: put1 };
})();
