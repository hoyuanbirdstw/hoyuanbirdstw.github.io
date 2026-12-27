/* =========================================================
   care-quiz.js：「第一次養鳥 → 哪種鳥適合我？」小測驗的推薦資料表（只放資料，不放版面）

   每一列的文字都是從 care-data.js 抄過來的（欄位名稱寫在註解），不要自己編新的事實或數字。
   改 care-data.js 的體型、叫聲、適合新手、個性、情緒健康時，這裡也要一起檢查。
   每個分數的依據也記在 CLAUDE.md「第一次養鳥」那一段。

   欄位：
   - id       連到 care.html#species/<id>（同一組鳥種可以拆成兩列，例如金太陽、小太陽）
   - name     顯示的名稱
   - size     's' 小巧／'m' 中型／'l' 大型（依 care-data 的「體型」）
   - voice    0 比較安靜／1 說法不一或中等／2 比較吵（依「叫聲」，含〔本店經驗〕）
   - newbie   2 適合新手／1 要有一點經驗或有條件／0 建議有經驗再養（依「適合新手嗎」，含〔本店經驗〕）
   - time     'mid' 每天要互動／'high' 特別需要陪伴、容易因為無聊或缺少關注出問題（依「個性」「情緒健康」「照顧小提醒」）
   - t        推薦原因用的句子（size／voice／newbie／time 各一句）；開頭加 MINE 的是〔本店經驗〕

   吸蜜鸚鵡（lory）沒有列入：care-data 的叫聲、適合新手都沒有資料，而且要吃專門的花蜜飼料，
   「比較適合養在鳥舍」，不適合用這個測驗推薦。
   ========================================================= */
(function () {
  var MINE = '〔本店經驗〕';

  window.CARE_QUIZ = {
    birds: [
      { id: 'conure', name: '小太陽（錐尾鸚鵡）', size: 's', voice: 0, newbie: 2, time: 'mid',
        t: { size: '小太陽約 60～80 公克，體型小巧',
             voice: '小太陽這一類相對安靜；' + MINE + '叫聲不大',
             newbie: MINE + '適合新手；獸醫資料提醒每天需要一定的關注',
             time: '活潑、愛玩，玩具非常重要' } },
      { id: 'conure', name: '金太陽（錐尾鸚鵡）', size: 's', voice: 2, newbie: 2, time: 'mid',
        t: { size: '金太陽約 120 公克，體型小巧',
             voice: '金太陽這一類有些叫聲又大又尖；' + MINE + '叫聲比較大',
             newbie: MINE + '適合新手；獸醫資料提醒每天需要一定的關注',
             time: '活潑、愛玩，玩具非常重要' } },
      { id: 'macaw', name: '小型金剛（紅肩、栗額）', size: 's', voice: 2, newbie: 2, time: 'high',
        t: { size: '紅肩金剛是迷你金剛，約 120～160 公克',
             voice: MINE + '叫聲比較大',
             newbie: MINE + '小型金剛（紅肩、栗額）適合新手；獸醫資料提醒金剛每天需要很多關注',
             time: '非常聰明，需要大量的互動和刺激；迷你金剛比較容易出現拔毛行為，要多給玩具和覓食遊戲' } },
      { id: 'macaw', name: '大型金剛（琉璃）', size: 'l', voice: 2, newbie: 0, time: 'high',
        t: { size: '琉璃金剛是大型鸚鵡，約 900～1300 公克',
             voice: '大型金剛叫聲很大，不適合需要安靜的住家',
             newbie: '大型金剛叫聲大、需要大籠子，建議有養鳥經驗再考慮',
             time: '非常聰明，需要大量的互動和刺激' } },
      { id: 'monk', name: '各色和尚', size: 's', voice: 2, newbie: 2, time: 'mid',
        t: { size: '小型，身長約 30 公分',
             voice: '很吵，可能吵到鄰居；' + MINE + '叫聲比較大',
             newbie: MINE + '適合新手；外部資料也認為適合新手',
             time: '非常社會化，太常獨處會沮喪、焦躁' } },
      { id: 'african', name: '非洲鸚鵡（塞內加爾等）', size: 's', voice: 0, newbie: 1, time: 'mid',
        t: { size: '塞內加爾屬小型，身長約 23 公分',
             voice: '不太會尖叫，不太會吵到鄰居',
             newbie: '來源認為適合「有一點經驗」的飼主',
             time: '如果沒有每天回應牠的感情，牠會變得沮喪' } },
      { id: 'grey', name: '灰鸚鵡', size: 'm', voice: 0, newbie: 2, time: 'high',
        t: { size: '中型鸚鵡，約 300～400 公克',
             voice: MINE + '叫聲不大',
             newbie: MINE + '適合新手；外部資料認為需要豐富經驗和很多時間，請先評估',
             time: '需要大量身體和腦力的刺激；沒有得到足夠關注時容易拔毛' } },
      { id: 'amazon', name: '小黃帽（亞馬遜）', size: 'm', voice: 1, newbie: 2, time: 'mid',
        t: { size: '身材矮壯，約 300～550 公克',
             voice: '來源說可能很吵；' + MINE + '叫聲不大',
             newbie: MINE + '適合新手；外部資料認為比較適合有經驗的飼主',
             time: '外向，社交互動對牠很重要' } },
      { id: 'caique', name: '凱克', size: 'm', voice: 1, newbie: 2, time: 'high',
        t: { size: '中型，身長約 23～25 公分',
             voice: '來源說音量中等、不算安靜；' + MINE + '叫聲不大',
             newbie: MINE + '適合新手；外部資料提醒可能固執、愛咬',
             time: '精力旺盛、非常愛玩，需要源源不絕的玩具和很大的空間' } },
      { id: 'eclectus', name: '折衷鸚鵡', size: 'm', voice: 0, newbie: 1, time: 'mid',
        t: { size: '中型鸚鵡，約 375～550 公克',
             voice: '相對安靜',
             newbie: '母鳥只建議有經驗的飼主',
             time: '非常聰明' } },
      { id: 'hawk', name: '鷹頭鸚鵡', size: 'm', voice: 2, newbie: 0, time: 'high',
        t: { size: '中型',
             voice: '興奮或受威脅時會發出大聲尖銳的叫聲',
             newbie: '有人認為通常不適合第一次養鳥的人，需要有經驗的人照顧',
             time: '好奇心強、愛探索、愛解謎，行為複雜' } },
      { id: 'cockatoo', name: '傘巴', size: 'l', voice: 0, newbie: 2, time: 'high',
        t: { size: '中大型鸚鵡，約 400～700 公克',
             voice: '獸醫資料說尖叫時非常大聲；' + MINE + '叫聲不大',
             newbie: MINE + '適合新手；外部資料不建議沒有經驗的人養',
             time: '非常黏人、社交需求高；比較容易出現拔毛和自殘行為，要多給互動' } }
    ],

    /* 計分規則（care.html 的 scoreBird 照這個算）：
       - 體型：和選的一樣 +3；差一級 0；差兩級（小巧↔大型）不推薦
       - 住公寓、鄰居很近：比較安靜 +2；中等 0；比較吵 不推薦。透天或不怕吵：不加減
       - 陪伴時間：1 小時以內 → time 'high' 不推薦；1～3 小時 → 'high' −1；3 小時以上 → 'high' +1
       - 第一次養：適合新手 +2；有一點經驗 −1；建議有經驗 不推薦。有經驗：不加減
       - 依分數高低取前 3 名（分數 ≤ 0 的不列，但至少列 2 種）；同分照上面 birds 的順序 */
    rules: {
      size: { same: 3, near: 0 },
      quiet: { 0: 2, 1: 0 },
      time: { low: null, mid: -1, high: 1 },   // null = 不推薦
      first: { 2: 2, 1: -1 }
    }
  };

  var Q = window.CARE_QUIZ;
  var SIZES = ['s', 'm', 'l'];

  /* 一隻鳥的分數；不推薦回傳 null。a = { home: 'apt'|'house', time: 'low'|'mid'|'high', size: 's'|'m'|'l', exp: 'first'|'exp' } */
  Q.score = function (b, a) {
    var R = Q.rules, s = 0;
    var d = Math.abs(SIZES.indexOf(b.size) - SIZES.indexOf(a.size));
    if (d === 2) return null;
    s += d === 0 ? R.size.same : R.size.near;
    if (a.home === 'apt') { if (b.voice === 2) return null; s += R.quiet[b.voice]; }
    if (b.time === 'high') { if (R.time[a.time] === null) return null; s += R.time[a.time]; }
    if (a.exp === 'first') { if (b.newbie === 0) return null; s += R.first[b.newbie]; }
    return s;
  };

  /* 推薦原因（最多兩句）和要留意的地方 */
  Q.explain = function (b, a) {
    var why = [], warn = [];
    if (a.exp === 'first' && b.newbie === 2) why.push(b.t.newbie);
    if (a.home === 'apt' && b.voice === 0) why.push(b.t.voice);
    if (b.size === a.size) why.push(b.t.size);
    if (a.time === 'high' && b.time === 'high') why.push(b.t.time);
    if (!why.length) why.push(b.t.size);
    if (b.time === 'high' && a.time !== 'high') warn.push(b.t.time);
    if (a.exp === 'first' && b.newbie === 1) warn.push(b.t.newbie);
    if (a.home === 'apt' && b.voice === 1) warn.push(b.t.voice);
    if (a.home === 'house' && b.voice === 2) warn.push(b.t.voice);
    if (b.size !== a.size) warn.push('體型：' + b.t.size);
    return { why: why.slice(0, 2), warn: warn.slice(0, 2) };
  };

  /* 推薦 2～3 種 */
  Q.pick = function (a) {
    var list = Q.birds.map(function (b, i) { return { b: b, i: i, s: Q.score(b, a) }; })
      .filter(function (x) { return x.s !== null; })
      .sort(function (x, y) { return y.s - x.s || x.i - y.i; });
    var top = list.filter(function (x) { return x.s > 0; }).slice(0, 3);
    if (top.length < 2) top = list.slice(0, 2);
    return top.map(function (x) { return { bird: x.b, score: x.s, text: Q.explain(x.b, a) }; });
  };
})();
