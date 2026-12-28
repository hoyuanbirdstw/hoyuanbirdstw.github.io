/* 營業狀態：營業中／已打烊／今天公休／國定假日請先確認。一律用台灣時間算，和客人手機的時區無關。
   國定假日和過年的日期在 holidays.js（要先載入）；沒載到就不顯示狀態，不會誤寫成營業中。
   改營業時間時，這裡、index.html（到店資訊、JSON-LD）、ask-rules.js 的 SHOP.hours 要一起改；對不上時 tools/build-articles.js 會停下來。 */
(function (root) {
  'use strict';
  var OPEN = 9 * 60, CLOSE = 17 * 60 + 30, DAYS = [1, 2, 3, 4, 5, 6], DAY = 86400000, WEEK = '日一二三四五六';   // 分鐘；0 是週日
  var ASK = '是國定假日，出發前請先打電話或看 LINE 公告';
  function hm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  function tw(ms) { return new Date(ms + 8 * 3600000); }   // 台灣沒有日光節約時間，固定 +8
  // 某一天的狀況。state：open 營業、closed 公休、ask 國定假日還沒確認
  function day(ms) {
    var d = tw(ms), key = d.toISOString().slice(0, 10), w = d.getUTCDay(), h = (root.HOLIDAYS || []).filter(function (x) { return x[0] === key; })[0];
    var normal = DAYS.indexOf(w) >= 0;
    return { key: key, name: h ? h[1] : '', md: (d.getUTCMonth() + 1) + '/' + d.getUTCDate(), week: '週' + WEEK[w],
      state: h && h[2] === true ? 'open' : h && h[2] === false ? 'closed' : !normal ? 'closed' : h ? 'ask' : 'open' };
  }
  function next(ms) {
    for (var i = 1; i < 30; i++) {
      var n = day(ms + i * DAY), who = i === 1 ? '明天' : i < 7 ? n.week : n.md;
      if (n.state === 'ask') return who + ASK;
      if (n.state === 'open') return who + ' ' + hm(OPEN) + ' 開始營業';
    }
    return '';
  }
  function at(ms) {
    if (!root.HOLIDAYS) return null;
    var d = tw(ms), now = d.getUTCHours() * 60 + d.getUTCMinutes(), t = day(ms);
    if (t.state === 'ask') return { state: 'ask', text: '今天' + ASK, note: '' };
    if (t.state === 'closed') return { state: 'off', text: '今天公休', note: next(ms) };
    if (now < OPEN) return { state: 'closed', text: '已打烊', note: '今天 ' + hm(OPEN) + ' 開始營業' };
    if (now < CLOSE) return { state: 'open', text: '營業中', note: '今天營業到 ' + hm(CLOSE) };
    return { state: 'closed', text: '已打烊', note: next(ms) };
  }
  root.OPEN_STATUS = { at: at, day: day, ASK: ASK, time: hm(OPEN) + '–' + hm(CLOSE), hours: '週一至週六 ' + hm(OPEN) + '–' + hm(CLOSE) + '（週日公休）' };
  if (typeof document === 'undefined') return;
  function show() {
    var s = at(Date.now()); if (!s) return;
    document.querySelectorAll('[data-open]').forEach(function (e) {
      var t = s.text + (s.note ? '｜' + s.note : '');
      if (e.textContent !== t) e.textContent = t;
      e.className = 'open-tag ' + (s.state === 'ask' ? 'hol-check' : s.state);   // index.html 已經有別的 .ask 樣式
      e.hidden = false;
    });
  }
  show();
  setInterval(show, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) show(); });
})(typeof window !== 'undefined' ? window : globalThis);
