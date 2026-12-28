/* 新手準備清單：勾選只存在這支手機或這台電腦的瀏覽器（localStorage），不會送出 */
(function () {
  'use strict';
  var KEY = 'hoyuan-checklist', list = document.getElementById('k-list'); if (!list) return;
  var boxes = Array.prototype.slice.call(list.querySelectorAll('input[type=checkbox]')), note = document.getElementById('k-note'), undo = null;
  var prog = document.getElementById('k-prog'), clear = document.getElementById('k-clear');
  function save() {
    var on = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.id; });
    try { if (on.length) localStorage.setItem(KEY, JSON.stringify(on)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; }
  }
  function show() { prog.textContent = '已準備 ' + boxes.filter(function (b) { return b.checked; }).length + '／' + boxes.length + ' 項'; }
  function put(ids) { boxes.forEach(function (b) { b.checked = ids.indexOf(b.id) >= 0; }); show(); }
  function load() { var on = []; try { on = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 讀不到就從空白開始 */ } put(Array.isArray(on) ? on : []); }
  function saved() { if (!save()) note.textContent = '這個瀏覽器不能儲存，關掉頁面後勾選會消失，可以先列印。'; }
  list.addEventListener('change', function () { undo = null; clear.textContent = '清除勾選'; note.textContent = ''; saved(); show(); });
  clear.addEventListener('click', function () {
    if (undo) { put(undo); undo = null; clear.textContent = '清除勾選'; note.textContent = '已復原。'; saved(); return; }
    var on = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.id; });
    if (!on.length) { note.textContent = '還沒有勾選。'; return; }
    undo = on; put([]); clear.textContent = '復原'; note.textContent = '已清除，按「復原」可以拿回來。'; saved();
  });
  document.getElementById('k-print').addEventListener('click', function () { window.print(); });
  addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) load(); });   // 同時開兩個分頁時保持一致
  document.getElementById('k-tools').hidden = false;
  load();
})();
