/* 文章頁共用的程式：側邊選單、LINE 連結、公告列連結（做法和 index.html、care.html 相同，改那邊時要一起改） */
(function () {
  'use strict';
  // 公告列的連結是相對首頁寫的，文章頁在 care/、鳥種頁在 species/ 裡，要往上一層（ask.html 在根目錄，不用改）
  var annc = document.getElementById('annc'), to = annc && annc.getAttribute('href');
  if (to && /\/(?:care|species)\//.test(location.pathname) && /^[a-z-]+\.html/.test(to)) annc.setAttribute('href', '../' + to);

  var line = window.LINE_URL; // 來源在 line-config.js；沒載入時照 HTML 裡寫的網址
  if (line) document.querySelectorAll('[data-line]').forEach(function (a) { a.href = line; a.target = '_blank'; a.rel = 'noopener'; });

  var root = document.documentElement, menuBtn = document.getElementById('menu-btn'), drawer = document.getElementById('drawer');
  function setMenu(open, backFocus) {
    if (open === root.classList.contains('menu-open')) return;
    var gap = window.innerWidth - root.clientWidth;
    document.body.style.paddingRight = open && gap > 0 ? gap + 'px' : '';
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) document.getElementById('drawer-close').focus();
    else if (backFocus) menuBtn.focus({ preventScroll: true });
  }
  menuBtn.addEventListener('click', function () { setMenu(true); });
  document.getElementById('drawer-close').addEventListener('click', function () { setMenu(false, true); });
  document.getElementById('drawer-mask').addEventListener('click', function () { setMenu(false, true); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('a, button'), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
