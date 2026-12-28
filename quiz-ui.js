/* 「哪種鳥適合我？」測驗的畫面。首頁和 care.html 共用這一份，樣式在 quiz.css。
   推薦規則和每種鳥的句子在 care-quiz.js，這裡只負責出題、顯示結果和分享，不改推薦。
   照片資料在 care-data.js，客人開始作答才載入，不影響首頁開啟速度。
   用法：QUIZ_UI.mount(元素, { state: 之前的進度, save: function (進度) {} })
   分享連結是 index.html#quiz-2131，四個數字依序是四題選了第幾個，不含其他資料。 */
(function () {
  'use strict';
  var Q = window.CARE_QUIZ, BASE = document.currentScript.src.replace(/quiz-ui\.js.*$/, '');
  var QS = [
    { k: 'home', q: '你住的地方？', a: [['apt', '公寓，鄰居很近'], ['house', '透天，或不怕吵']] },
    { k: 'time', q: '每天能陪鳥多久？', a: [['low', '1 小時以內'], ['mid', '1～3 小時'], ['high', '3 小時以上']] },
    { k: 'size', q: '喜歡多大的鳥？', a: [['s', '小型'], ['m', '中型'], ['l', '大型']] },
    { k: 'exp', q: '養過鳥嗎？', a: [['first', '第一次養'], ['exp', '養過']] }
  ];
  // 同一張照片給兩種鳥用時，說明照片裡是哪一種
  var CAPTION = { '小太陽（錐尾鸚鵡）': '照片是同類的金太陽', '小型金剛（紅肩、栗額）': '照片是同類的琉璃金剛' };
  var BIRD = '<svg class="q-bird" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="29" cy="37" rx="16" ry="12"/><circle cx="43" cy="25" r="9"/><polygon points="51,22 59,25.5 51,29"/><polygon points="15,38 3,47 18,45"/></svg>';
  var TICK = '<svg class="q-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mark(t) { return esc(t).replace(/〔本店經驗〕/g, '<b class="q-mk">〔本店經驗〕</b>'); }
  function code(ans) { return QS.map(function (q) { return q.a.findIndex(function (a) { return a[0] === ans[q.k]; }) + 1; }).join(''); }
  // #quiz-2131 → 答案；數字不對就回傳 null
  function decode(hash) {
    var m = /^#quiz-([1-9]{4})$/.exec(hash || ''), ans = {};
    return m && QS.every(function (q, i) { var a = q.a[m[1].charAt(i) - 1]; if (a) ans[q.k] = a[0]; return !!a; }) ? ans : null;
  }
  function valid(s) { return !!s && !!s.ans && s.step >= 0 && s.step <= QS.length && QS.slice(0, s.step).every(function (q) { return q.a.some(function (a) { return a[0] === s.ans[q.k]; }); }); }

  // 照片資料載不到或太慢時，結果照樣顯示，只是沒有照片
  var wait = null;
  function photos() {
    if (window.CARE_PHOTOS) return Promise.resolve();
    if (!wait) wait = new Promise(function (done) {
      var s = document.createElement('script'); s.src = BASE + 'care-data.js'; s.onload = done; s.onerror = function () { wait = null; done(); };
      document.head.appendChild(s); setTimeout(done, 4000);
    });
    return wait;
  }
  function photo(b) {
    var p = (window.CARE_PHOTOS || {})[b.id]; if (!p) return '<span class="q-photo q-none">' + BIRD + '</span>';
    var f = 'photos/species/' + p.file.replace(/\.jpg$/, ''), z = ' sizes="(max-width: 760px) 104px, 340px"';
    return '<span class="q-photo"><picture><source type="image/webp" srcset="' + f + '-240.webp 240w, ' + f + '.webp 960w"' + z + '><img src="' + f + '-240.jpg" srcset="' + f + '-240.jpg 240w, ' + f + '.jpg 960w"' + z +
      ' alt="' + esc(p.alt) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async" style="object-position:' + p.pos + '"></picture></span>';
  }

  function mount(el, opt) {
    var s = { step: 0, ans: {} }, busy = false, turn = 0;
    function save() { if (opt.save) opt.save({ step: s.step, ans: s.ans }); }
    function question() {
      var q = QS[s.step], n = s.step + 1;
      return '<p class="q-prog" id="q-prog"><span class="q-sr">第 </span><span>' + n + '／' + QS.length + '</span><span class="q-sr"> 題</span><span class="q-bar" aria-hidden="true"><span style="width:' + n / QS.length * 100 + '%"></span></span></p>' +
        '<h3 class="q-t" id="q-t" tabindex="-1" aria-describedby="q-prog">' + q.q + '</h3><div class="q-opts n' + q.a.length + '" role="group" aria-labelledby="q-t">' +
        q.a.map(function (a) { return '<button type="button" class="q-opt" data-v="' + a[0] + '" aria-pressed="' + (s.ans[q.k] === a[0]) + '"><span>' + a[1] + '</span>' + TICK + '</button>'; }).join('') + '</div>' +
        (s.step ? '<button type="button" class="q-prev" data-prev>← 上一題</button>' : '');
    }
    function result() {
      var a = s.ans, recs = Q.pick(a), shop = Q.shop(a), H = shop.length ? 'h5' : 'h4', n = 0;
      function card(r) {
        var b = r.bird;
        return '<li class="q-rec" style="--i:' + n++ + '">' + photo(b) + '<' + H + '>' + esc(b.name) + (CAPTION[b.name] && window.CARE_PHOTOS ? '<small>' + CAPTION[b.name] + '</small>' : '') + '</' + H + '>' +
          '<div class="q-txt"><p><b>為什麼適合</b>' + mark(r.text.why.join('；')) + '</p><p><b>要注意</b>' + mark(r.text.warn.join('；')) + '</p></div>' +
          '<a class="btn btn-sub q-go" href="species/' + b.id + '.html">看照顧重點<span class="q-sr">：' + esc(b.name) + '</span></a></li>';
      }
      var said = QS.map(function (q) { return q.a.filter(function (x) { return x[0] === a[q.k]; })[0][1]; }).join('、');
      var notes = Q.isBig(a) ? [Q.bigNote] : recs.some(function (r) { return r.bird.size === a.size; }) ? [] : ['依照你其他的條件，也列出體型相近的鳥。'];
      if (a.time === 'low') notes.push(Q.lowNote);
      return '<div class="q-done">' + BIRD + '<h3 class="q-t" id="q-t" tabindex="-1">可以先看看這幾種</h3></div><p class="q-said">你選了：' + said + '</p>' +
        notes.map(function (x) { return '<p class="q-note">' + x + '</p>'; }).join('') +
        (shop.length ? '<h4 class="q-zone">' + Q.extTitle + '</h4>' : '') + '<ul class="q-recs">' + recs.map(card).join('') + '</ul>' +
        (shop.length ? '<h4 class="q-zone">' + Q.shopTitle + '</h4><p class="q-said">' + Q.shopNote + '</p><ul class="q-recs">' + shop.map(card).join('') + '</ul>' : '') +
        '<p class="q-fine">結果只是參考，每隻鳥個性不同，實際狀況請到店看。推薦不代表店裡有現貨。</p>' +
        '<div class="actions q-end"><button type="button" class="btn btn-main" data-share>分享結果</button><button type="button" class="btn btn-sub" data-retry>再測一次</button></div>' +
        '<p class="q-msg" role="status"></p>' +
        '<p class="q-fine">依網站上的鳥種資料推薦（體型、叫聲、適不適合新手、個性），含〔本店經驗〕。照片的作者和授權寫在各鳥種的照顧頁。</p>';
    }
    // move：客人按了按鈕，焦點移到新的題目，報讀軟體會接著唸
    function draw(move) {
      var my = ++turn, end = s.step === QS.length;
      return (end ? photos() : Promise.resolve()).then(function () {
        if (my !== turn) return;
        busy = false; el.classList.toggle('q-play', !!move); el.innerHTML = end ? result() : question();
        if (!move) return;
        var h = el.querySelector('.q-t'), top = el.getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * .6) el.scrollIntoView();
        h.focus({ preventScroll: true });
      });
    }
    function share(btn) {
      var url = BASE + 'index.html#quiz-' + code(s.ans), msg = el.querySelector('.q-msg');
      var text = '我測了「哪種鳥適合我？」，推薦的有' + Q.pick(s.ans).map(function (r) { return r.bird.name; }).join('、');
      function copy() {
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { msg.textContent = '連結複製好了，貼給朋友就可以。'; }, function () {
          msg.textContent = '沒有複製成功，請自己複製這個連結：'; var i = document.createElement('input'); i.readOnly = true; i.value = url; i.className = 'q-url'; i.setAttribute('aria-label', '結果連結'); msg.appendChild(i); i.focus(); i.select();
        });
      }
      msg.textContent = '';
      if (!navigator.share || !matchMedia('(pointer: coarse)').matches) { copy(); return; }
      navigator.share({ title: '哪種鳥適合我？', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });   // 客人自己取消就不動作
    }
    el.addEventListener('click', function (e) {
      var o = e.target.closest('.q-opt'); if (busy) return;
      if (o) {
        busy = true; photos(); s.ans[QS[s.step].k] = o.dataset.v;
        // 先讓客人看到選了哪一個，再換下一題
        el.querySelectorAll('.q-opt').forEach(function (b) { b.setAttribute('aria-pressed', b === o); b.disabled = true; });
        setTimeout(function () { s.step++; save(); draw(true); }, 280);
      } else if (e.target.closest('[data-prev]')) { s.step--; save(); draw(true); }
      else if (e.target.closest('[data-retry]')) {
        s = { step: 0, ans: {} };
        if (/^#quiz-/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search);   // 不留著別人分享的答案
        save(); draw(true);
      } else if (e.target.closest('[data-share]')) share();
    });
    function show(ans) { s = { step: QS.length, ans: ans }; save(); return draw(false); }
    if (valid(opt.state)) s = { step: opt.state.step, ans: opt.state.ans };
    draw(false);
    return { show: show };
  }
  window.QUIZ_UI = { mount: mount, decode: decode, code: code };
})();
