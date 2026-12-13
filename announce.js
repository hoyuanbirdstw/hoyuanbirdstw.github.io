/* 最上面的公告列（index.html、care.html 共用）
   換公告只要改下面這兩行：
     text：公告文字，單行，不用驚嘆號；改成空字串 '' 就不顯示公告列
     link：點公告要去的地方。寫 index.html#某個區塊 的話，在首頁會直接捲過去，不會重新載入
   手機上字太長會自動縮小字級（最小 11px），還是放不下才在最後顯示「…」，不會換行或跑馬燈 */
window.ANNOUNCE = {
  text: '週日公休｜過年寄宿名額有限，請提早預約',
  link: 'index.html#boarding'
};

(function () {
  var bar = document.getElementById('annc');
  var A = window.ANNOUNCE || {};
  if (!bar) return;
  if (!A.text) { bar.hidden = true; return; }

  var href = A.link || '#';
  var m = /^index\.html(#.+)$/.exec(href);
  if (m && document.getElementById(m[1].slice(1))) href = m[1]; // 已經在首頁：只換 #，不重新載入
  bar.href = href;
  bar.textContent = A.text;

  // 用一段看不見的同樣文字量寬度（文字被「…」截掉時，瀏覽器量不到原本的寬度）
  var MAX = 15, MIN = 11;
  function fit() {
    var probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0';
    probe.textContent = A.text;
    bar.appendChild(probe);
    var cs = getComputedStyle(bar);
    var room = bar.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var size = MAX;
    bar.style.fontSize = size + 'px';
    while (probe.getBoundingClientRect().width > room && size > MIN) {
      size -= 0.5;
      bar.style.fontSize = size + 'px';
    }
    bar.removeChild(probe);
  }
  fit();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 100); });
})();
