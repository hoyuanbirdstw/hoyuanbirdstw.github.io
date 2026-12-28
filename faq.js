/* 常見問題頁的搜尋和分類。內容都寫在 faq.html 裡（由 tools/pages.js 產生），沒有 JavaScript 也看得到；搜尋的文字不送出、不儲存 */
(function () {
  'use strict';
  var box = document.getElementById('f-q'), cats = document.getElementById('f-cats'), count = document.getElementById('f-count'), none = document.getElementById('f-none');
  if (!box) return;
  var cat = '', secs = Array.prototype.slice.call(document.querySelectorAll('.f-sec'));
  function norm(s) { return String(s).normalize('NFKC').toLowerCase().replace(/臺/g, '台').replace(/[\s？?，。、！!「」（）()：:；;]/g, ''); }
  var items = Array.prototype.map.call(document.querySelectorAll('.f-sec .c-q'), function (d) {
    return { el: d, cat: d.closest('.f-sec').dataset.cat, q: norm(d.querySelector('summary').textContent), all: norm(d.textContent) };
  });
  // 去掉每題都有的字，才不會什麼都找到
  function core(s) { return norm(s).replace(/請問|可以|可不可以|能不能|怎麼辦|怎麼|為什麼|什麼|鳥寶|我|你|牠|一直|會|嗎|呢|的/g, ''); }
  function pairs(s) { var r = [], i; for (i = 0; i < s.length - 1; i++) r.push(s.slice(i, i + 2)); return r.length ? r : s ? [s] : []; }
  function find(text) {
    var words = text.trim().split(/\s+/).map(norm).filter(Boolean);
    if (!words.length) return { list: items, near: false };
    var hit = items.filter(function (x) { return words.every(function (k) { return x.all.indexOf(k) >= 0; }); });
    if (hit.length) return { list: hit, near: false };
    var c = core(text), inQ = c ? items.filter(function (x) { return x.q.indexOf(c) >= 0; }) : [];
    if (inQ.length) return { list: inQ, near: false };
    var ps = pairs(c), need = Math.max(1, Math.ceil(ps.length / 2));
    return { near: true, list: ps.length ? items.filter(function (x) { return ps.filter(function (p) { return x.all.indexOf(p) >= 0; }).length >= need; }) : [] };
  }
  function render() {
    var q = box.value, r = find(q), on = r.list.filter(function (x) { return !cat || x.cat === cat; }), busy = !!q.trim();
    items.forEach(function (x) { x.el.hidden = on.indexOf(x) < 0; });
    secs.forEach(function (s) { s.hidden = !s.querySelector('.c-q:not([hidden])'); });
    count.textContent = !on.length ? '沒有找到，可以換個說法，或問小幫手。' : busy && r.near ? '沒有完全一樣的，這 ' + on.length + ' 題比較接近' : '共 ' + on.length + ' 題';
    none.hidden = on.length > 0;
    Array.prototype.forEach.call(cats.children, function (b) { b.setAttribute('aria-pressed', b.dataset.cat === cat ? 'true' : 'false'); });
  }
  cats.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cat = b.dataset.cat; render(); } });
  box.addEventListener('input', function () { if (cat) cat = ''; render(); });
  // faq.html#q17 直接打開那一題
  function openHash() {
    var m = /^#q\d+$/.exec(location.hash), d = m && document.getElementById(m[0].slice(1));
    if (!d) return;
    cat = ''; box.value = ''; render(); d.open = true; d.scrollIntoView();
  }
  document.getElementById('f-tools').hidden = false;
  render(); openHash(); addEventListener('hashchange', openHash);
})();
