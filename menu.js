/* 側邊選單（每一頁共用）：左上按鈕打開；點連結、點外面（深色遮罩）、按關閉或 Esc 都會關起來。
   有 ▾ 的主項目點一下展開，一次只開一組。打開選單時，目前所在的那一組自動展開並標示橘色。
   選單的文字和連結寫在 index.html 和 care.html（其他頁由 tools/build-articles.js 從 care.html 複製），兩邊要一起改 */
(function () {
  'use strict';
  var root = document.documentElement, btn = document.getElementById('menu-btn'), drawer = document.getElementById('drawer'), shut = document.getElementById('drawer-close');
  if (!btn || !drawer) return;
  var tops = Array.prototype.slice.call(drawer.querySelectorAll('.m-top'));

  function openGroup(b) {
    tops.forEach(function (t) {
      t.setAttribute('aria-expanded', t === b ? 'true' : 'false');
      document.getElementById(t.getAttribute('aria-controls')).hidden = t !== b;
    });
  }
  tops.forEach(function (t) { t.addEventListener('click', function () { openGroup(t.getAttribute('aria-expanded') === 'true' ? null : t); }); });

  // 目前在哪裡：回傳選單項目的 data-m；第二個值是「這一頁就是它」
  function where() {
    var p = location.pathname, f = p.split('/').pop() || 'index.html', h = location.hash.slice(1).split('/')[0];
    if (/\/species\/[^/]+$/.test(p)) return ['species'];
    if (/\/care\/[^/]+$/.test(p)) return ['articles'];
    if (f === 'care.html') return /^(guide|quiz|before|choose)$/.test(h) ? ['guide'] : [/^(common|beginner|feed|daily|health|faq)$/.test(h) ? 'articles' : 'species', true];
    if (f === 'checklist.html') return ['guide'];
    var one = { 'faq.html': 'faq', 'emergency.html': 'sos', 'boarding.html': 'boarding' }[f];
    if (one) return [one, true];
    if (f !== 'index.html') return [];
    // 首頁：看目前捲到哪一區
    var y = innerHeight * .4, on = Array.prototype.filter.call(document.querySelectorAll('main > section[id]'), function (s) { var r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; })[0];
    return on ? [{ knowledge: 'care' }[on.id] || on.id] : [];
  }
  function mark() {
    var w = where(), group = null;
    drawer.querySelectorAll('[data-m]').forEach(function (e) {
      var on = e.getAttribute('data-m') === w[0];
      e.classList.toggle('current', on);
      if (e.tagName === 'A') { if (on) e.setAttribute('aria-current', w[1] ? 'page' : 'true'); else e.removeAttribute('aria-current'); }
      if (on) group = e.classList.contains('m-top') ? e : e.closest('.m-sub') ? e.closest('.m-group').querySelector('.m-top') : null;
    });
    if (group) group.classList.add('current');
    openGroup(group);
  }

  function setMenu(open, backFocus) {
    if (open === root.classList.contains('menu-open')) return;
    if (open) { mark(); drawer.scrollTop = 0; }
    var gap = window.innerWidth - root.clientWidth; // 電腦版捲軸消失時補回寬度，版面才不會跳
    document.body.style.paddingRight = open && gap > 0 ? gap + 'px' : '';
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) shut.focus(); else if (backFocus) btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', function () { setMenu(true); });
  shut.addEventListener('click', function () { setMenu(false, true); });
  document.getElementById('drawer-mask').addEventListener('click', function () { setMenu(false, true); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(drawer.querySelectorAll('a, button'), function (x) { return x.getClientRects().length; }), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mark();
})();
