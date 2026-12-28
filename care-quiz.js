/* =========================================================
   care-quiz.js：推薦鳥種的資料表和規則。care.html 的「哪種鳥適合我？」測驗和小幫手的「幫我選鳥」（ask.js）共用這一份

   每一句都是從 care-data.js 整理過來的，不要自己編新的事實或數字。
   改 care-data.js 的體型、叫聲、適合新手、個性、情緒健康時，這裡也要一起檢查。

   欄位：
   - id       連到 care.html#species/<id>（同一組鳥種可以拆成兩列，例如金太陽、小太陽）
   - size     's' 小巧／'m' 中型／'l' 大型
   - voice    0 比較安靜／1 中等或沒有寫音量／2 比較吵。外部資料說很吵的一律算 2，就算〔本店經驗〕說不大聲
   - time     'mid' 每天要互動／'high' 特別需要陪伴、容易因為無聊或缺少關注出問題
   - ext      外部資料也認為適合新手（不是只有本店經驗）
   - first    第一次養、選小型或都可以時，同分的先後
   - big      第一次養、選中型大型時才有，數字越小體型越大。太平洋、金絲雀不放
   - shop     「本店經驗：也有新手養」那一區，只有小太陽、金太陽、凱克（2026-12-27 使用者指定）
   - good     **只寫優點**：size 體型、voice 安靜、newbie 適合新手、time 適合陪伴時間多的人、any 個性
   - bad      **只寫缺點**：newbie 新手要注意、voice 吵、time 需要陪伴、any 其他

   沒有列入的只有吸蜜鸚鵡（lory）：叫聲、適合新手都沒有資料，要吃專門的花蜜飼料，比較適合養在鳥舍。
   ========================================================= */
(function () {
  var Q = window.CARE_QUIZ = {
    birds: [
      { id: 'cockatiel', name: '玄鳳鸚鵡', size: 's', voice: 0, time: 'mid', ext: 1, first: 1, big: 2,
        good: { size: '約 80～95 公克', voice: '大致安靜', newbie: '外部資料認為很適合當家裡的第一隻鳥', any: '溫和、親人，喜歡站在人身上' },
        bad: { any: '多半不喜歡被整隻握住，每天要出籠活動' } },
      { id: 'budgie', name: '虎皮鸚鵡', size: 's', voice: 1, time: 'mid', ext: 1, first: 2, big: 3,
        good: { size: '約 28～45 公克', newbie: '外部資料認為很適合有小孩的家庭，也容易手養馴熟', any: '活潑好奇、溫和親人' },
        bad: { voice: '愛吹口哨、嘰嘰喳喳', any: '說話時咬字沒有大型鸚鵡清楚' } },
      { id: 'canary', name: '金絲雀', size: 's', voice: 0, time: 'mid', ext: 1, first: 3,
        good: { size: '約 20～23 公克', voice: '以歌聲出名，不會太大聲', newbie: '外部資料認為適合剛開始養鳥的人', any: '個性溫和，歌聲好聽' },
        bad: { any: '喜歡自己的空間，不喜歡被握在手裡' } },
      { id: 'parrotlet', name: '太平洋鸚鵡', size: 's', voice: 0, time: 'high', ext: 1, first: 4,
        good: { size: '約 30 公克，是最小的寵物鸚鵡', voice: '叫聲不會太吵', newbie: '外部資料認為可以當第一隻鳥', time: '常常互動會很親人', any: '好奇、膽大' },
        bad: { time: '互動不夠可能會咬人、脾氣不好', any: '體型小，出籠時要全程看著，以免被踩到或卡住' } },
      { id: 'monk', name: '各色和尚', size: 's', voice: 2, time: 'high', ext: 1, first: 5, big: 1,
        good: { size: '身長約 30 公分', newbie: '外部資料認為很適合新手，好照顧、學得快；〔本店經驗〕也適合新手', time: '喜歡家人陪伴，手養的可以非常親人', any: '很會說話，能學很多字句' },
        bad: { voice: '很吵，可能吵到鄰居', time: '太常獨處會沮喪、焦躁', any: '非常愛啃，會破壞家具' } },
      { id: 'conure', name: '小太陽（錐尾鸚鵡）', size: 's', voice: 0, time: 'mid', shop: 1,
        good: { size: '約 60～80 公克', voice: '這一類相對安靜，〔本店經驗〕叫聲不大', any: '活潑、愛玩，親人、愛互動' },
        bad: { newbie: '外部資料（PetMD）說小型錐尾適合第一次養，但要每天花時間陪', any: '每天需要一定的關注；想要的東西得不到時，可能會咬人或尖叫' } },
      { id: 'conure', name: '金太陽（錐尾鸚鵡）', size: 's', voice: 2, time: 'mid', shop: 2,
        good: { size: '約 120 公克', any: '活潑、愛玩，親人、愛互動' },
        bad: { newbie: '外部資料沒有直接說適不適合新手', voice: '這一類有些叫聲又大又尖，〔本店經驗〕叫聲也比較大', any: '每天需要一定的關注；想要的東西得不到時，可能會咬人或尖叫' } },
      { id: 'caique', name: '凱克', size: 'm', voice: 1, time: 'high', shop: 3,
        good: { size: '身長約 23～25 公分', time: '非常愛玩、外向', any: '被稱為「鳥界的小丑」，非常愛玩、外向' },
        bad: { newbie: '外部資料沒有直接說適不適合新手', voice: '外部資料說音量中等，不算安靜', time: '精力旺盛，需要很大的空間和源源不絕的玩具', any: '可能固執、愛咬、很有主見' } },
      { id: 'macaw', name: '小型金剛（紅肩、栗額）', size: 's', voice: 2, time: 'high',
        good: { size: '紅肩金剛約 120～160 公克', time: '非常聰明，喜歡大量互動', any: '非常聰明，通常比較穩定' },
        bad: { newbie: '每天都需要很多關注和空間', voice: '叫聲不小', time: '需要大量的互動和刺激，比較容易出現拔毛行為' } },
      { id: 'macaw', name: '大型金剛（琉璃）', size: 'l', voice: 2, time: 'high',
        good: { size: '約 900～1300 公克', time: '非常聰明，喜歡大量互動', any: '非常聰明，多半性情溫和' },
        bad: { newbie: '需要大籠子，建議有養鳥經驗再考慮', voice: '叫聲很大，也很會破壞東西，不適合需要安靜的住家', time: '需要大量的互動和刺激，也需要很大的活動空間' } },
      { id: 'african', name: '非洲鸚鵡（塞內加爾等）', size: 's', voice: 0, time: 'mid',
        good: { size: '身長約 23 公分', voice: '不太會尖叫，不太會吵到鄰居', any: '以安靜、性情穩定出名' },
        bad: { newbie: '來源認為適合「有一點經驗」的飼主', any: '沒有每天回應牠會變得沮喪；不順牠的意時可能會咬人' } },
      { id: 'grey', name: '灰鸚鵡', size: 'm', voice: 0, time: 'high',
        good: { size: '約 300～400 公克', voice: '不會尖叫，〔本店經驗〕叫聲不大', time: '非常聰明，陪伴時間多的人可以和牠有很多互動', any: '非常聰明，常能模仿各種聲音和說話' },
        bad: { newbie: '外部資料認為需要豐富的養鳥經驗、耐心和充足的時間', time: '需要大量身體和腦力的刺激，沒有得到足夠關注時容易拔毛', any: '會產生大量粉絨，每天要洗澡或淋浴' } },
      { id: 'amazon', name: '小黃帽（亞馬遜）', size: 'm', voice: 2, time: 'mid',
        good: { size: '約 300～550 公克', any: '外向，通常不會只認定一位家人' },
        bad: { newbie: '情緒變化快，可能突然咬人，外部資料認為比較適合有經驗的飼主', voice: '獸醫資料說可能很吵，〔本店經驗〕則是叫聲不大', any: '情緒變化快，可能突然咬人' } },
      { id: 'eclectus', name: '折衷鸚鵡', size: 'm', voice: 0, time: 'mid',
        good: { size: '約 375～550 公克', voice: '相對安靜', any: '非常聰明' },
        bad: { newbie: '不是理想的新手鳥，母鳥只建議有經驗的飼主', any: '母鳥可能從強勢到具攻擊性；需要很多空間玩和爬' } },
      { id: 'hawk', name: '鷹頭鸚鵡', size: 'm', voice: 2, time: 'high',
        good: { size: '中型鸚鵡', time: '好奇心強、愛探索、愛解謎，適合有時間陪牠玩的人', any: '好奇心強、愛探索、愛解謎' },
        bad: { newbie: '行為複雜，有人認為通常不適合第一次養鳥的人', voice: '興奮或受威脅時會發出大聲尖銳的叫聲', time: '喜歡撕咬破壞，要提供玩具和益智覓食玩具' } },
      { id: 'cockatoo', name: '傘巴', size: 'l', voice: 2, time: 'high',
        good: { size: '約 400～700 公克', time: '非常黏人，適合陪伴時間很多的人', any: '非常黏人' },
        bad: { newbie: '外部資料不建議沒有經驗的人養', voice: '獸醫資料說尖叫時非常大聲，〔本店經驗〕則是叫聲不大', time: '每天需要好幾小時的陪伴，比較容易出現拔毛和自殘行為', any: '會產生大量粉絨' } },
      { id: 'ringneck', name: '環頸鸚鵡', size: 'm', voice: 2, time: 'mid',
        good: { size: '全長約 40 公分，包含很長的尾巴', any: '聰明、活潑，很會說話' },
        bad: { newbie: '可能不是理想的第一隻鳥，有時比較固執', voice: '可能相當吵', any: '比較獨立，不一定隨時想和人互動；尾巴長，要比較大的籠子' } },
      { id: 'cockatoo-blue-eyed', name: '藍眼巴丹', size: 'l', voice: 2, time: 'high',
        good: { size: '約 500～570 公克', time: '喜歡大量陪伴和籠外時間', any: '喜歡大量陪伴和籠外時間' },
        bad: { newbie: '巴丹類咬力強，需要大量照顧和陪伴，沒有經驗的人不建議養', voice: '叫聲大、帶鼻音', time: '每天需要很多陪伴和籠外時間，缺少關注時容易大叫、破壞東西', any: '愛啃，要一直有安全的木頭、紙板玩具' } },
      { id: 'cockatoo-moluccan', name: '朱冠巴丹', size: 'l', voice: 2, time: 'high',
        good: { size: '約 775～935 公克', time: '通常溫和黏人，適合陪伴時間很多的人', any: '通常溫和黏人' },
        bad: { newbie: '巴丹類咬力強，需要大量照顧和陪伴，沒有經驗的人不建議養', voice: '可能非常大聲，傍晚最愛叫', time: '每天需要很多陪伴和籠外時間，缺少關注時容易大叫、破壞東西', any: '愛啃，要一直有安全的木頭、紙板玩具' } },
      { id: 'cockatoo-lesser-sulphur', name: '小葵花巴丹', size: 'm', voice: 2, time: 'high',
        good: { size: '約 308～380 公克', time: '非常好動，適合陪伴時間很多的人', any: '非常好動' },
        bad: { newbie: '巴丹類咬力強，需要大量照顧和陪伴，沒有經驗的人不建議養', voice: '叫聲刺耳', time: '每天需要很多陪伴和籠外時間，缺少關注時容易大叫、破壞東西', any: '愛啃，要一直有安全的木頭、紙板玩具' } },
      { id: 'cockatoo-goffin', name: '戈芬巴丹', size: 'm', voice: 2, time: 'high',
        good: { size: '約 300 公克', time: '非常好動，適合陪伴時間很多的人', any: '非常好動' },
        bad: { newbie: '巴丹類咬力強，需要大量照顧和陪伴，沒有經驗的人不建議養', voice: '叫聲大而尖', time: '每天需要很多陪伴和籠外時間，缺少關注時容易大叫、破壞東西', any: '愛啃，要一直有安全的木頭、紙板玩具' } },
      { id: 'lovebird', name: '牡丹鸚鵡', size: 's', voice: 1, time: 'mid',
        good: { size: '約 40～60 公克', any: '好奇、愛玩' },
        bad: { voice: '常常嘰嘰喳喳', any: '害怕或受威脅時會很有地盤性、會攻擊；不太會說話' } },
      { id: 'linnie', name: '橫斑鸚鵡', size: 's', voice: 0, time: 'mid',
        good: { size: '約 42～52 公克', voice: '叫聲輕柔', any: '喜歡攀爬，叫聲輕柔' },
        bad: { any: '叫聲傳得遠；飼養空間長度至少約 1.2 公尺' } },
      { id: 'bourke', name: '秋草鸚鵡', size: 's', voice: 0, time: 'mid',
        good: { size: '約 42～49 公克', voice: '輕柔的啾啾聲，比虎皮更小聲', any: '安靜、溫馴' },
        bad: { any: '喜歡飛，室內吊籠長度建議至少約 1.8 公尺' } },
      { id: 'java', name: '文鳥', size: 's', voice: 0, time: 'mid',
        good: { size: '約 22～28 公克', voice: '平常安靜，叫聲悅耳', any: '從小由人手養的可以很親人' },
        bad: { any: '喜歡群居，兩隻以上一起養比較好；籠子要放在安靜的地方' } },
      { id: 'gouldian', name: '胡錦鳥', size: 's', voice: 0, time: 'mid',
        good: { size: '約 14 公克', voice: '平常安靜，叫聲悅耳', any: '平常安靜，叫聲悅耳' },
        bad: { any: '多半膽小，不喜歡被抓；兩隻以上一起養比較好' } },
      { id: 'zebra-finch', name: '斑胸草雀', size: 's', voice: 1, time: 'mid',
        good: { size: '約 12 公克', any: '手養的可以學會站在手指上' },
        bad: { voice: '公鳥會唱歌，母鳥也會叫', any: '不喜歡被握住；兩隻以上一起養比較好' } }
    ],

    // 第一次養鳥卻選中型、大型：說明為什麼不直接推薦大型鳥（整理自 care-topics.js「新手適合養大型鸚鵡嗎？」和 care-data.js）
    bigNote: '沒有直接推薦中大型鳥，是因為牠們需要飼主花更多時間和心力陪伴，籠子和活動空間也要比較大，外部資料多半建議有養鳥經驗再考慮。也有人建議先從小一點的鸚鵡開始，所以先列適合新手、體型相對大一點的鳥。歡迎先到店裡看看，再決定要不要養中大型的。',
    lowNote: '鸚鵡需要每天互動，陪伴時間不多的話，請先想想自己的作息。',
    unsureNote: '還不確定的部分，先用比較保守的條件幫您挑。',
    extTitle: '外部資料也認為適合新手',
    shopTitle: '本店經驗：也有新手養',
    shopNote: '這是本店的經驗，外部資料的說法寫在每種鳥的提醒裡，請一起參考。'
  };

  /* 規則（a = { home: 'apt'|'house', time: 'low'|'mid'|'high', size: 's'|'m'|'l'|'any', exp: 'first'|'exp' }）
     - 怕吵：比較吵的不推薦，比較安靜的 +2
     - 陪伴 1 小時以內：特別需要陪伴的不推薦；1～3 小時 −1；3 小時以上 +1
     - 體型：一樣或都可以 +3，差一級 0，小型和大型之間不推薦
     - 第一次養：只推薦 ext 的。選中型、大型時不看體型分數，改照 big 的順序，並顯示 bigNote
     - 取分數最高的 3 種（分數 ≤ 0 的不列，但至少 2 種） */
  var SIZES = ['s', 'm', 'l'], SIZE_NAME = { s: '小型', m: '中型', l: '大型' };
  Q.isBig = function (a) { return a.exp === 'first' && (a.size === 'm' || a.size === 'l'); };
  function fits(b, a) { return !(a.home === 'apt' && b.voice === 2) && !(a.time === 'low' && b.time === 'high'); }
  Q.score = function (b, a) {
    if (!fits(b, a) || (a.exp === 'first' && !b.ext) || (Q.isBig(a) && !b.big)) return null;
    var s = 0, d = a.size === 'any' || Q.isBig(a) ? 0 : Math.abs(SIZES.indexOf(b.size) - SIZES.indexOf(a.size));
    if (d === 2) return null;
    if (d === 0) s += 3;
    if (a.home === 'apt' && b.voice === 0) s += 2;
    if (b.time === 'high') s += a.time === 'high' ? 1 : -1;
    return s;
  };

  /* 原因：只寫優點，並對應客人選的條件（最多兩句）。要注意：只寫缺點（最多兩句） */
  Q.explain = function (b, a) {
    var why = [], warn = [], g = b.good, w = b.bad;
    if (a.home === 'apt' && b.voice === 0) why.push(g.voice + '，比較適合公寓');
    if (a.exp === 'first' && b.ext) why.push(g.newbie);
    if (b.size === a.size) why.push(g.size + '，符合您選的' + SIZE_NAME[a.size]);
    if (a.time === 'high' && b.time === 'high' && g.time) why.push(g.time);
    if (why.length < 2) why.push(g.any);
    if (b.voice > 0 && w.voice) warn.push(w.voice);
    if (b.time === 'high' && w.time) warn.push(w.time);
    if (a.exp === 'first' && w.newbie && !b.shop) warn.unshift(w.newbie);
    if (warn.length < 2 && w.any) warn.push(w.any);
    return { why: why.slice(0, 2), warn: warn.slice(0, 2) };
  };
  function out(b, a, s) { return { bird: b, score: s, text: Q.explain(b, a) }; }

  /* 推薦 2～3 種 */
  Q.pick = function (a) {
    var big = Q.isBig(a), rank = function (x) { return big ? x.b.big : a.exp === 'first' ? x.b.first : x.i; };
    var list = Q.birds.map(function (b, i) { return { b: b, i: i, s: Q.score(b, a) }; }).filter(function (x) { return x.s !== null; })
      .sort(function (x, y) { return big ? rank(x) - rank(y) : y.s - x.s || rank(x) - rank(y); });
    var top = list.filter(function (x) { return big || x.s > 0; }).slice(0, 3);
    if (top.length < 2) top = list.slice(0, 2);
    var res = top.map(function (x) { return out(x.b, a, x.s); });
    // 選大型但條件剩不到 2 種：用中型的補
    if (res.length < 2 && a.size === 'l') Q.pick({ home: a.home, time: a.time, size: 'm', exp: a.exp }).forEach(function (r) { if (res.length < 2 && res[0].bird !== r.bird) res.push(out(r.bird, a, r.score)); });
    return res;
  };

  /* 「本店經驗：也有新手養」1～2 種；只有第一次養才有。怕吵的只列比較安靜的；選中型、大型的先列體型大的 */
  Q.shop = function (a) {
    if (a.exp !== 'first') return [];
    var want = Q.isBig(a) ? 'm' : 's';
    return Q.birds.filter(function (b) { return b.shop && fits(b, a) && !(a.home === 'apt' && b.voice > 0); })
      .sort(function (x, y) { return (y.size === want) - (x.size === want) || x.shop - y.shop; }).slice(0, 2)
      .map(function (b) { var r = out(b, a); r.shop = true; r.text.warn = [b.bad.newbie + '，提醒' + b.bad.any].concat(b.voice ? [b.bad.voice] : []); return r; });
  };

  /* ---------- 小幫手用：從客人打的字看出住處、陪伴時間、體型、有沒有經驗。看不出來的就不填，由小幫手接著問 ----------
     step：正在問的題目（home／time／size），這時單獨打數字、「都可以」也看得懂 */
  var ZH = { '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '半': 0.5 };
  function num(x) { return /^[\d.]+$/.test(x) ? Number(x) : ZH[x.charAt(0)]; }
  Q.parse = function (raw, step) {
    var t = String(raw).normalize('NFKC').replace(/\s+/g, ''), out = {}, n = '([\\d.]+|[一二兩三四五六七八九十半]+)', m;
    if (/不(?:太|會|是很)?(?:怕|介意|在意|在乎)(?:很|太)?(?:吵|大聲|叫|噪音)?|吵(?:一點|鬧)?(?:也)?(?:沒關係|沒差|無所謂|可以|也行)|透天|獨棟|別墅|鄉下/.test(t)) out.home = 'house';
    else if (/怕(?:會)?(?:太|很)?吵|怕(?:吵到)?鄰居|安靜|不(?:要|想要|能|可以|想)?(?:太|會|很|會太|要太|能太)?(?:吵|大聲)|小聲|公寓|大樓|套房|雅房|租屋|租房|宿舍|社區|鄰居/.test(t)) out.home = 'apt';
    if ((m = new RegExp(n + '(?:[到至~\\-–、]' + n + ')?個?(半|多)?(?:小時|鐘頭)(以上|起跳|以內|之內|內|以下)?').exec(t)) || (step === 'time' && (m = new RegExp('^' + n + '(?:[到至~\\-–、]' + n + ')?()(以上|以內|以下)?$').exec(t)))) {
      var lo = num(m[1]), before = t.slice(0, m.index), less = /以內|之內|內|以下/.test(m[4] || '') || /(?:不到|少於|不超過|最多|頂多)$/.test(before);
      var more = !!m[2] || !!m[3] || /^[一二兩三四五六七八九]{2}$/.test(m[1]) || /以上|起跳/.test(m[4] || '') || /(?:超過|至少)$/.test(before);
      if (lo < 25) out.time = lo < 1 || (lo === 1 && !more) ? 'low' : lo < 3 || less ? 'mid' : 'high';
    } else if ((m = /(\d+)分鐘?/.exec(t))) out.time = Number(m[1]) <= 60 ? 'low' : 'mid';
    else if (/沒(?:有)?(?:什麼|太多|很多|多少)?(?:時間|空)|時間(?:很|比較|不)(?:少|多)|很忙|很少(?:陪|在家)/.test(t) && !/時間(?:很|比較)多/.test(t)) out.time = 'low';
    else if (/整天(?:都)?(?:在家|陪|可以)|(?:一直|都)在家|時間(?:很|比較)多|很多時間/.test(t)) out.time = 'high';
    if (/不(?:要|想要|想|用)?(?:養)?太大|小型|小隻|小鳥|小鸚|迷你|小巧|嬌小|小(?:一)?點|小的/.test(t) && !/小的時候/.test(t)) out.size = 's';
    else if (/中大型|中型|中等|中隻/.test(t)) out.size = 'm';
    else if (/大型|大隻|大鳥|大鸚|大(?:一)?點|大的/.test(t)) out.size = 'l';
    else if (/(?:大小|體型)(?:都|不限|沒差|隨便|不拘)/.test(t) || (step === 'size' && /都可以|都行|都好|不限|不拘|沒差|沒有特別/.test(t))) out.size = 'any';
    else if (step === 'size' && /^[小中大]$/.test(t)) out.size = { '小': 's', '中': 'm', '大': 'l' }[t];
    if (step === 'home' && !out.home) { if (/^(?:會|怕|有點怕|是)$/.test(t)) out.home = 'apt'; else if (/^(?:不會|不怕|不|還好|沒關係)$/.test(t)) out.home = 'house'; }
    // 還不確定就用比較保守的條件算，並告訴客人
    if (step && !out[step] && /不知道|不確定|不一定|不曉得|不清楚|隨便|都可以|沒差|看情況|沒想過|還沒想/.test(t)) { out[step] = { home: 'apt', time: 'low', size: 's' }[step]; out.unsure = true; }
    if (/有(?:養鳥)?經驗|養過|第二隻/.test(t) && !/沒(?:有)?(?:養|經驗|什麼經驗)|第一次|新手/.test(t)) out.exp = 'exp';
    return out;
  };
})();
