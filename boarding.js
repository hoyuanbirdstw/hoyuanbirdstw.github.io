/* 寄宿頁的費用試算：在瀏覽器裡算，不送出也不儲存。價格和算法用 ask-rules.js 的（和小幫手同一份） */
(function () {
  'use strict';
  var f = document.getElementById('b-form'), out = document.getElementById('b-out'), R = window.ASK_RULES;
  if (!f || !R) return;
  function calc() {
    var size = f.elements.size.value, days = Number(f.elements.days.value), count = Number(f.elements.count.value);
    var r = f.elements.days.value.trim() && f.elements.count.value.trim() ? R.boarding(size, days, count) : null;
    out.classList.toggle('bad', !r);
    if (!r) { out.textContent = '天數請填 1～90 的整數，隻數請填 1～30 的整數。'; return; }
    out.innerHTML = '';
    var b = document.createElement('b'), p = document.createElement('span');
    b.textContent = '大約 $' + r.total.toLocaleString('en-US');
    p.textContent = (size === 'big' ? '大型鳥' : '中小型鳥') + ' ' + count + ' 隻，' + days + ' 天，每隻每天 $' + r.price;
    out.appendChild(b); out.appendChild(p);
  }
  f.addEventListener('input', calc); f.addEventListener('change', calc);
  f.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  f.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (!b) return;
    var i = f.elements[b.dataset.for], n = Math.round(Number(i.value)) || 0;
    i.value = Math.min(Number(i.max), Math.max(Number(i.min), n + Number(b.dataset.step))); calc();
  });
  f.hidden = false; calc();
})();
