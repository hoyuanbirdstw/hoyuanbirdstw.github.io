/* 文章頁共用的程式：LINE 連結、公告列連結。側邊選單在 menu.js */
(function () {
  'use strict';
  // 公告列的連結是相對首頁寫的，文章頁在 care/、鳥種頁在 species/ 裡，要往上一層（ask.html 在根目錄，不用改）
  var annc = document.getElementById('annc'), to = annc && annc.getAttribute('href');
  if (to && /\/(?:care|species)\//.test(location.pathname) && /^[a-z-]+\.html/.test(to)) annc.setAttribute('href', '../' + to);

  var line = window.LINE_URL; // 來源在 line-config.js；沒載入時照 HTML 裡寫的網址
  if (line) document.querySelectorAll('[data-line]').forEach(function (a) { a.href = line; a.target = '_blank'; a.rel = 'noopener'; });
})();
