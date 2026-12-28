/* 小幫手認鳥名用（網頁和 hoyuan-chat Worker 共用同一份）。
   完全符合名稱或別名才直接回答；錯字、注音文、相近或不確定的俗名放在 near，先反問客人再回答。
   id 對應 care-data.js。care-data.js 加了新的鳥，這裡也要加（tools/build-articles.js 會檢查） */
(function (root) {
  'use strict';
  // [顯示的名稱, id, 別名（確定是同一種的才放）]
  var LIST = [
    ['金剛鸚鵡', 'macaw', '金剛'], ['琉璃金剛', 'macaw', '琉璃金剛鸚鵡 琉璃 藍黃金剛'], ['紅肩金剛', 'macaw', '紅肩金剛鸚鵡 紅肩'], ['栗額金剛', 'macaw', '栗額金剛鸚鵡 栗額'],
    ['錐尾鸚鵡', 'conure', '錐尾'], ['金太陽', 'conure', '金太陽鸚鵡 金太陽錐尾'], ['小太陽', 'conure', '小太陽鸚鵡 綠頰錐尾 香吉士'],
    ['傘巴', 'cockatoo', '雨傘巴丹 傘巴丹 雨傘鳳頭鸚鵡'],
    ['灰鸚鵡', 'grey', '灰鸚 非洲灰鸚鵡 非洲灰鸚 非洲灰 剛果灰鸚鵡 剛果灰 提姆尼灰'],
    ['小黃帽', 'amazon', '小黃帽鸚鵡 亞馬遜鸚鵡 亞馬遜 黃帽亞馬遜'],
    ['折衷鸚鵡', 'eclectus', '折衷 紅綠折衷'],
    ['紅色吸蜜', 'lory', '紅色系吸蜜 吸蜜鸚鵡 紅吸蜜 吸蜜'],
    ['凱克', 'caique', '凱克鸚鵡 金頭凱克 黑頭凱克 綠腿凱克 金凱 黑凱 綠腿'],
    ['非洲鸚鵡', 'african', '塞內加爾鸚鵡 塞內加爾 麥耶氏 賈丁氏 魯佩氏'],
    ['和尚鸚鵡', 'monk', '各色和尚 和尚 黃臉派洛 派洛'],
    ['鷹頭鸚鵡', 'hawk', '鷹頭 紅扇鸚鵡 紅扇'],
    ['玄鳳鸚鵡', 'cockatiel', '玄鳳 雞尾鸚鵡 cockatiel'],
    ['虎皮鸚鵡', 'budgie', '虎皮 虎皮鸚哥 嬌鳳 budgie'],
    ['牡丹鸚鵡', 'lovebird', '牡丹 愛情鳥 桃面 lovebird'],
    ['太平洋鸚鵡', 'parrotlet', '太平洋 口袋鸚鵡 parrotlet'],
    ['橫斑鸚鵡', 'linnie', '橫斑'], ['秋草鸚鵡', 'bourke', '秋草 伯克氏鸚鵡 伯克氏'], ['環頸鸚鵡', 'ringneck', '環頸 月輪鸚鵡 月輪'],
    ['藍眼巴丹', 'cockatoo-blue-eyed', '藍眼鳳頭鸚鵡'], ['朱冠巴丹', 'cockatoo-moluccan', '朱冠 摩鹿加巴丹 摩鹿加 鮭色鳳頭鸚鵡'],
    ['小葵花巴丹', 'cockatoo-lesser-sulphur', '小葵花鳳頭鸚鵡 小葵花 小葵'], ['戈芬巴丹', 'cockatoo-goffin', '戈芬氏鳳頭鸚鵡 戈芬氏 戈芬'],
    ['文鳥', 'java', '爪哇禾雀 白文鳥 灰文鳥 櫻文鳥'], ['金絲雀', 'canary', '金絲鳥 canary'], ['胡錦鳥', 'gouldian', '胡錦 七彩文鳥 五彩文鳥'], ['斑胸草雀', 'zebra-finch', '珍珠鳥 錦花鳥 草雀']
  ];
  var NAMES = [];
  LIST.forEach(function (x) { [x[0]].concat(x[2].split(' ')).forEach(function (n) { NAMES.push([n, x[0], x[1]]); }); });
  NAMES.sort(function (a, b) { return b[0].length - a[0].length; });

  var MOD = /(?:[紅藍綠黃白黑灰紫粉橘]|緋紅|軍)$/;
  // 相近的說法 → 可能是哪幾種
  var NEAR = [
    [/太陽(?:鸚鵡|錐尾|鳥)|[紅黃綠]太陽|迷你太陽/, ['小太陽', '金太陽']],
    [/大巴丹|巴丹(?:鸚鵡)?|鳳頭鸚鵡|鳳頭/, ['傘巴', '小葵花巴丹', '戈芬巴丹', '朱冠巴丹', '藍眼巴丹']],
    [/[黃藍]帽(?:子)?(?:鸚鵡)?/, ['小黃帽']], [/阿蘇兒|鸚哥/, ['虎皮鸚鵡']], [/灰色鸚鵡|灰機/, ['灰鸚鵡']], [/芙蓉鳥/, ['金絲雀']]
  ];
  // 錯字和注音文：每個字可以寫成的樣子（刻意不收太常見的同音字，「這種」才不會被當成折衷）
  var TYPO = [
    ['玄鳳鸚鵡', '玄旋懸漩炫絢宣ㄒㄩㄢ', '鳳奉鳯風瘋楓封ㄈㄥ'], ['虎皮鸚鵡', '虎唬琥ㄏㄨ', '皮疲琵屁ㄆㄧ'], ['牡丹鸚鵡', '牡母姆ㄇㄨ', '丹單ㄉㄢ'], ['和尚鸚鵡', '和合荷ㄏㄜ', '尚ㄕㄤ'],
    ['凱克', '凱開鎧ㄎㄞ', '克客刻可ㄎㄜ'], ['折衷鸚鵡', '折摺哲ㄓㄜ', '衷中忠終ㄓㄨㄥ'], ['灰鸚鵡', '灰恢輝ㄏㄨㄟ', '鸚英嬰櫻ㄧㄥ'], ['金剛鸚鵡', '金ㄐㄧㄣ', '剛鋼岡綱ㄍㄤ'],
    ['小太陽', '小ㄒㄧㄠ', '太ㄊㄞ', '陽楊洋揚ㄧㄤ'], ['金太陽', '金ㄐㄧㄣ', '太ㄊㄞ', '陽楊洋揚ㄧㄤ'], ['傘巴', '傘散ㄙㄢ', '巴八芭吧ㄅㄚ'], ['環頸鸚鵡', '月ㄩㄝ', '輪倫侖ㄌㄨㄣ'], ['環頸鸚鵡', '環寰ㄏㄨㄢ', '頸景警ㄐㄧㄥ'],
    ['秋草鸚鵡', '秋丘ㄑㄧㄡ', '草ㄘㄠ'], ['橫斑鸚鵡', '橫衡ㄏㄥ', '斑班般ㄅㄢ'], ['文鳥', '文紋聞ㄨㄣ', '鳥ㄋㄧㄠ'], ['胡錦鳥', '胡糊湖ㄏㄨ', '錦緊景ㄐㄧㄣ'], ['紅色吸蜜', '吸西ㄒㄧ', '蜜密ㄇㄧ'], ['鷹頭鸚鵡', '鷹英ㄧㄥ', '頭ㄊㄡ'],
    ['戈芬巴丹', '戈哥歌ㄍㄜ', '芬分ㄈㄣ'], ['朱冠巴丹', '朱珠豬硃ㄓㄨ', '冠官ㄍㄨㄢ'], ['金絲雀', '金ㄐㄧㄣ', '絲思ㄙ', '雀鵲ㄑㄩㄝ'], ['太平洋鸚鵡', '太ㄊㄞ', '平ㄆㄧㄥ', '洋陽ㄧㄤ'], ['小黃帽', '小ㄒㄧㄠ', '黃皇ㄏㄨㄤ', '帽冒貌ㄇㄠ'], ['錐尾鸚鵡', '錐椎追ㄓㄨㄟ', '尾ㄨㄟ'], ['玄鳳鸚鵡', '雞機ㄐㄧ', '尾ㄨㄟ', '鸚']
  ].map(function (x) {
    return [new RegExp(x.slice(1).map(function (p) { var z = p.replace(/[^ㄅ-ㄩ]/g, ''), c = p.replace(/[ㄅ-ㄩ]/g, ''); return '(?:[' + c + ']' + (z ? '|' + z + '[ˊˇˋ˙]?' : '') + ')'; }).join('') + '(?:鸚鵡)?'), [x[0]]];
  });
  // 只差一個字的「○○鸚鵡」
  var PAIR = ['玄鳳', '虎皮', '牡丹', '橫斑', '秋草', '環頸', '月輪', '折衷', '鷹頭', '凱克', '雞尾', '錐尾', '紅扇'];
  // 網站沒有資料的鳥
  var OTHER = /九官鳥?|八哥|十姊妹|綠繡眼|白頭翁|鴕鳥|大葵花|畫眉|鴿子?|貓頭鷹|孔雀|鵪鶉|雞(?!尾|蛋|肉|胸)|鴨/;

  var ZH = [['ㄐㄧㄉㄧㄢ', '幾點'], ['ㄉㄨㄛㄕㄠㄑㄧㄢ', '多少錢'], ['ㄊㄧㄥㄔㄜ', '停車'], ['ㄉㄧㄓ', '地址'], ['ㄧㄥㄨ', '鸚鵡'], ['ㄋㄧㄠ', '鳥'], ['ㄗㄣㄇㄜ', '怎麼'], ['ㄕㄣㄇㄜ', '什麼'], ['ㄎㄜㄧ', '可以'], ['ㄅㄨ', '不'], ['ㄧㄡ', '有']]
    .map(function (x) { return [new RegExp(x[0].split('').map(function (c) { return c + '[ˊˇˋ˙]?'; }).join('') + '(?![ㄅ-ㄩ])', 'g'), x[1]]; });
  var ONE = { 'ㄉ': '的', 'ㄇ': '嗎', 'ㄋ': '呢', 'ㄅ': '吧', 'ㄌ': '了', 'ㄍ': '個', 'ㄚ': '啊', 'ㄛ': '喔', 'ㄏ': '', 'ㄟ': '' };
  // 注音文和「鸚鵡」的錯字先整理成一般寫法
  function clean(s) {
    s = String(s).replace(/鸚[武鵝舞午]|[英嬰櫻]鵡|[英嬰]武/g, '鸚鵡').replace(/ㄏ{2,}/g, '');
    TYPO.forEach(function (x) { s = s.replace(new RegExp(x[0].source, 'g'), function (m) { return /[ㄅ-ㄩ]/.test(m) ? '\u0001' + m.split('').join('\u0002') + '\u0001' : m; }); });   // 鳥名的注音先保護起來
    s = s.replace(/\u0001[^\u0001]*\u0001|[^\u0001]+/g, function (part) {
      if (part.charAt(0) === '\u0001') return part.replace(/[\u0001\u0002]/g, '');
      ZH.forEach(function (x) { part = part.replace(x[0], x[1]); });
      return part.replace(/[ㄅ-ㄩ]+[ˊˇˋ˙]?/g, function (z) { return z in ONE ? ONE[z] : z; });
    });
    return s;
  }

  // exact：[{ n 顯示名稱, id, m 客人打的字 }]；near：{ term 客人打的字, list 可能的名稱 }；other：網站沒有的鳥
  function find(raw) {
    var t = String(raw).normalize('NFKC').replace(/\s+/g, '').toLowerCase().replace(/客服|[中英日台]文鳥?名/g, '\u3000'), exact = [], near = null, rest = t;
    NAMES.forEach(function (x) {
      var i;
      while ((i = rest.indexOf(x[0])) >= 0) {
        var after = rest.slice(i + x[0].length), hide = new Array(x[0].length + 1).join('\u3000');
        if (/^(?:小葵花?)$/.test(x[0]) && /^花?[子籽]/.test(after)) { rest = rest.slice(0, i) + hide + after; continue; }   // 葵花子
        var mod = x[1] === '金剛鸚鵡' && MOD.exec(rest.slice(0, i));
        if (mod) near = near || { term: mod[0] + x[0], list: mod[0] === '藍' ? ['琉璃金剛', '紅肩金剛', '栗額金剛'] : ['紅肩金剛', '琉璃金剛', '栗額金剛'] };
        else if (!exact.some(function (e) { return e.n === x[1]; })) exact.push({ n: x[1], id: x[2], m: x[0], i: i });
        rest = rest.slice(0, i) + hide + after;
      }
    });
    exact.sort(function (a, b) { return a.i - b.i; });
    // 「金剛鸚鵡（紅肩金剛）」這類同一組同時出現時，只留比較明確的
    if (exact.length > 1) exact = exact.filter(function (e) { return !(e.n === '金剛鸚鵡' || e.n === '錐尾鸚鵡') || !exact.some(function (o) { return o !== e && o.id === e.id; }); });
    var other = (OTHER.exec(rest) || [])[0] || '';
    if (!near && !/大葵花/.test(rest)) NEAR.concat(TYPO).some(function (x) { var m = x[0].exec(rest); if (m) near = { term: m[0], list: x[1] }; return !!m; });
    if (!near) (rest.match(/[^\u3000]{2}(?=鸚鵡)/g) || []).some(function (w) {
      if (/[色型的隻種養和]|頑皮/.test(w)) return false;
      var hit = PAIR.filter(function (p) { return (p[0] === w[0]) !== (p[1] === w[1]); });
      if (hit.length) near = { term: w + '鸚鵡', list: hit.slice(0, 3).map(function (p) { return NAMES.filter(function (n) { return n[0] === p; })[0][1]; }) };
      return !!hit.length;
    });
    return { exact: exact, near: near, other: other };
  }
  root.ASK_BIRDS = { LIST: LIST, clean: clean, find: find, ids: function (q) { var o = []; find(q).exact.forEach(function (e) { if (o.indexOf(e.id) < 0) o.push(e.id); }); return o; } };
})(typeof window !== 'undefined' ? window : globalThis);
