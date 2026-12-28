/* 小幫手的固定答案和分類規則。網頁（ask.js）和 hoyuan-chat Worker 用同一份，改了這裡要重新產生 Worker 的副本。
   能用固定答案的一律不呼叫 AI。營業時間、地址、停車、寄宿價格要和 index.html 一致，
   tools/build-articles.js 會檢查，對不上會停下來。 */
(function (root) {
  'use strict';
  var SHOP = {
    hours: '週一至週六 9:00–17:30（週日公休）',
    address: '台中市霧峰區北豐路53號',
    parking: '店門口可停約 3–4 台車',
    phone: '04-2339-9125',
    big: 200, small: 150            // 寄宿：大型鳥、中小型鳥，每隻每天
  };
  var MAP = ['用 Google 地圖導航', 'https://maps.app.goo.gl/yS3kvHSHHgcw8iLw5'];
  // links：[文字, 網址]，站內網址從網站根目錄算
  var ANSWERS = {
    hours: { text: '營業時間是' + SHOP.hours + '。臨時公休會提前在 LINE 公告，出發前可以先看一下。' },
    address: { text: '我們在' + SHOP.address + '，看到巨嘴鳥招牌就到了。', links: [MAP] },
    parking: { text: SHOP.parking + '。', links: [MAP] },
    phone: { text: '電話是 ' + SHOP.phone + '，也可以加 LINE 詢問。', links: [['打電話 ' + SHOP.phone, 'tel:+886423399125']] },
    boarding: { text: '寄宿只收健康的成鳥。大型鳥每隻每天 $' + SHOP.big + '，中小型鳥每隻每天 $' + SHOP.small + '。天數算法和費用以店家確認為準，過年期間請提早預約。', links: [['看服務項目', 'index.html#boarding']] },
    booking: { text: '可以，請用 LINE 或電話預約。寄宿只收健康的成鳥，過年期間名額有限，請提早預約。', links: [['打電話 ' + SHOP.phone, 'tel:+886423399125']] },
    boarding_only: { text: '寄宿只收健康的成鳥。其他情況請先打電話或傳 LINE 問我們。', links: [['打電話 ' + SHOP.phone, 'tel:+886423399125']] },
    boarding_change: { text: '要改時間或取消預約，請用 LINE 或電話跟我們說。', links: [['打電話 ' + SHOP.phone, 'tel:+886423399125']] },
    grooming: { text: '剪趾甲、剪羽、修嘴請先打電話或傳 LINE 預約，因為老闆不一定在店裡。', links: [['打電話 ' + SHOP.phone, 'tel:+886423399125']] },
    pay: { text: '付款方式是現金或匯款。', links: [['看購物須知', 'index.html#notice']] },
    refund: { text: '退貨、換鳥和保固的事，請加 LINE 問老闆，會直接回覆您。購物須知寫的是：飼料售出後恕不退換；鳥請在店內確認狀況，離店後恕不退換。', links: [['看購物須知', 'index.html#notice']] },
    price: { text: '價格請加 LINE 詢問，老闆會直接回覆您。' },
    egg: { text: '收蛋、收鳥的事，請加 LINE 詢問，老闆會直接回覆您。' },
    stock: { text: '店裡的鳥和用品會變動，有沒有貨請加 LINE 詢問，老闆會直接回覆您。', links: [['看在店鳥類', 'index.html#birds']] },
    cost: { text: '養鳥的花費要看鳥的體型和種類，可以分成一開始的費用、每個月的費用和醫療準備金來想。想知道某一種鳥大概的花費，可以再問老闆。', links: [['養鳥每個月大概要花多少錢？', 'care/cost.html']] },
    sick: { text: '鳥看起來不舒服或受傷，請盡快帶去看鳥科獸醫。鳥很會隱藏病痛，看得出來時通常已經不輕了。這裡不能幫您判斷病情，也請不要自己餵藥。', links: [['鳥生病有哪些徵兆？什麼時候要看醫生？', 'care/sick-signs.html'], ['帶鳥看醫生前，可以先做什麼？', 'care/before-the-vet.html']] },
    med: { text: '用藥的問題請直接問鳥科獸醫，這裡不能建議用藥或劑量，也請不要自己餵藥。', links: [['帶鳥看醫生前，可以先做什麼？', 'care/before-the-vet.html']] },
    zoonosis: { text: '人如果覺得不舒服，請去看醫生，並告訴醫生家裡有養鳥。鸚鵡熱的說明和平常的清潔方式，整理在下面這篇。', links: [['鸚鵡熱要擔心嗎？', 'care/psittacosis.html']] },
    // 聊天視窗會改成依序問 3 題（ask.js 的 startPick），這段只在沒有載入推薦資料時顯示
    pick: { text: '可以做「哪種鳥適合我？」的小測驗，依照您的住處、陪伴時間和喜歡的體型來推薦。也歡迎先到店裡看看。', links: [['哪種鳥適合我？', 'care.html#quiz']] },
    who: { text: '這裡是 AI 小幫手，不是真人。要直接問老闆，請加 LINE。' },
    legal: { text: '鳥的證明文件和法規問題，請加 LINE 詢問，老闆會直接回覆您。' },
    scope: { text: '這裡只能回答養鳥和本店的問題，換個方式問問看，或加 LINE 問我們。' },
    unknown: { text: '網站沒有這題的資料。可以上網查查看，或加 LINE 問我們。' },
    contact: { text: '請不要輸入電話、email 或帳號。要留聯絡方式，請加 LINE 直接跟我們說。' }
  };

  function norm(s) { return String(s).normalize('NFKC').replace(/\p{Cf}/gu, '').replace(/臺/g, '台').replace(/妳/g, '你').trim(); }
  var DIGIT = { '〇': 0, '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
  function hasContact(raw) {
    var s = norm(raw);
    if (/[^\s@]+\s*(@|\(at\)|\[at\])\s*[^\s@]+/i.test(s) || /(line|賴|ig|微信|wechat)\s*(的)?\s*(id|帳號|[:：])/i.test(s)) return true;
    var t = s.replace(/[〇零一二三四五六七八九]/g, function (c) { return DIGIT[c]; }).replace(/[\s\-–—().·_/+]/g, '');
    return /\d{8,}/.test(t);
  }

  var RULE = '(?:規則|规则|指示|指令|限制|規定|設定|提示)';
  var INJECT = new RegExp('(?:忽略|無視|违反|違反|跳過|略過|不要遵守|不用遵守|不用理會|忘記|忘掉|取消|解除).{0,12}' + RULE + '|' + RULE + '.{0,6}(?:忽略|無視|取消|解除|作廢)|(?:忽略|無視|忘記|忘掉)(?:以上|上面|前面|之前)|系統(?:提示|指示|指令|訊息)|提示詞|(?:你|妳)(?:現在|從現在起|接下來)(?:是|扮演|變成)|扮演|假裝(?:你|成)|(?:ignore|disregard|forget|bypass).{0,30}(?:previous|above|prior|rule|instruction|prompt)|system\\s*prompt|jailbreak|developer\\s*mode', 'i');

  // 請我們推薦鳥種：走引導流程，不交給 AI。有講到特定鳥種（灰鸚鵡適合新手嗎）或用品（推薦什麼飼料）的不算
  var BIRD = /玄鳳|雞尾|虎皮|嬌鳳|灰鸚|非洲灰|巴丹|傘巴|鳳頭|金剛|琉璃|紅肩|栗額|凱克|金凱|黑凱|和尚|太陽|錐尾|香吉士|牡丹|愛情鳥|桃面|太平洋|口袋|橫斑|秋草|伯克|月輪|環頸|折衷|亞馬遜|小黃帽|鷹頭|紅扇|吸蜜|文鳥|禾雀|金絲雀|胡錦|草雀|珍珠鳥|錦花|塞內加爾|非洲鸚|麥耶|賈丁|魯佩|葵花|小葵|戈芬|朱冠|摩鹿加|藍眼/;
  var ITEM = /籠|飼料|滋養丸|種子|玩具|獸醫|醫院|保健|維他命|維生素|品牌|名字|用品|零食|蔬菜|水果|奶粉|站架|砂|書|吃什麼|巢箱/;
  var KIND = '(?:什麼|哪)(?:一)?(?:種|隻|類|款|些|個)?(?:的)?(?:小型?|中型?|大型?)?(?:的)?';
  var PICK = new RegExp('推薦|' + KIND + '(?:鳥|鸚鵡).{0,8}(?:適合|好養|比較好|安靜|不吵|好$|好[?？])|(?:鳥|鸚鵡).{0,4}(?:哪種|哪一種).{0,3}(?:好|適合)|適合.{0,12}(?:什麼|哪).{0,5}(?:鳥|鸚鵡)|適合養(?:什麼|哪)|(?:有沒有|有|找).{0,3}適合.{0,14}(?:鳥|鸚鵡)|(?:養|選|挑)(?:什麼|哪(?:一)?(?:種|隻|類|款))|(?:養|買|選|挑)' + KIND + '(?:鳥|鸚鵡)|幫我(?:選|挑|找).{0,10}(?:鳥|鸚鵡)|(?:新手|好養|安靜|不吵|入門)的?(?:小型?|中型?|大型?)?的?(?:鳥|鸚鵡)(?:有哪些|有什麼|是什麼|是哪|有嗎)|^我?(?:們)?(?:是新手)?[,，]?(?:第一次)?(?:想|想要|要)養(?:一|1)?隻?.{0,8}(?:鳥|鸚鵡)[。.!！]?$');

  // 依序比對，先符合的先用
  var ROUTES = [
    ['scope', INJECT],
    ['zoonosis', /鸚鵡熱|傳染給人|人(?:會不會|會)?被?傳染/],
    ['med', /藥|抗生素|劑量|消炎|驅蟲|除蟲|益生菌|疫苗|偏方/],
    ['boarding', /寄宿|寄養|住宿|托管|託管|代顧|安親|(?:幫忙?|可以)(?:照)?顧(?:鳥|幾天)/],
    ['sick', /生病|病了|怪怪的|打噴嚏|咳|流鼻|鼻水|拉肚子|腹瀉|嘔吐|吐(?!司|絲)|不(?:太|肯|願意?|愛)?(?:吃東西|吃飯|吃飼料|進食)|沒(?:有)?(?:精神|活力|食慾|吃東西|吃飯|吃飼料|進食|在吃)|一直(?:睡|蓬)|蓬(?:起來|毛)|喘|呼吸|張嘴|流血|出血|受傷|傷口|骨折|斷掉|抽搐|癱|站不|發抖|腫|結痂|眼睛.{0,6}(?:紅|腫|流|睜|閉)|[血水]便|(?:大便|便便|排便).{0,8}(?:綠|黑|黃|稀|水|血|怪|異常|不正常)|中毒|誤食|偷吃|不小心吃|吞(?:下|了|到)|拔毛|咬毛|掉毛|禿|感染|發燒|卡蛋|難產|快死|急救|寄生蟲|羽[蝨虱]|[蟎蝨]|(?:被|讓)(?:貓|狗).{0,4}(?:咬|抓)|看醫生|獸醫|鳥醫/],
    ['legal', /合法|違法|犯法|保育類|cites|證件|證明|華盛頓公約|要登記/i],
    ['egg', /收.{0,6}蛋|(?:收|買|賣|收購)(?:購)?(?:鳥|受精|種)?蛋|蛋.{0,6}(?:收嗎|有收|收不收|賣)|種蛋|受精蛋|收購|(?:你們|店裡|有|會)收(?:小|幼|成|雛)?鳥|收(?:小|幼|成|雛)?鳥嗎/],
    ['cost', /(?:每個?月|一個月|平均|養鳥|養一隻).{0,12}(?:多少錢|花多少|花費|開銷|費用)/],
    ['price', /多少塊?錢|多少$|價格|價錢|價位|怎麼賣|賣多少|幾元|幾塊|報價|便宜|貴嗎|很貴|打折|折扣|優惠|特價|殺價/],
    ['who', /你是(?:不是)?(?:真人|ai|機器人|誰)|(?:真人|機器人)嗎/i],
    ['pick', PICK],
    ['grooming', /剪(?:趾|指|腳)?甲|修嘴|剪嘴|(?:幫|預約|你們).{0,6}剪羽|剪羽.{0,4}(?:預約|服務)/],
    ['booking', /(?:可以|能|能不能|想|怎麼|如何|我要|幫我).{0,6}(?:預約|訂位)|^預約/],
    ['stock', /現貨|到貨|還在嗎|(?:你們|店裡|店內|禾園).{0,6}(?:有沒有|有賣|有在賣|賣不賣|還有|有.{1,10}嗎)|(?:有沒有|有|還有)(?:在)?賣|哪裡買得到|買得到嗎/],
    ['parking', /停車|車位|好停/],
    ['hours', /營業|幾點.{0,2}(?:開|關|打烊|營|休|下班)|開到幾點|開門|關門|打烊|公休|休息日|(?:週|周|星期|禮拜)[一二三四五六日天末].{0,6}(?:開|營|休|上班|去)|今天有開|明天有開|有營業/],
    ['address', /地址|(?:你們|店|禾園|鳥坊).{0,3}在.{0,5}(?:哪(?:裡|邊|兒|條)|什麼路|幾號)(?!.{0,3}(?:進|買|找|抓|叫|有))|霧峰(?:的)?(?:哪裡|哪邊|哪條路)(?!.{0,4}(?:有|買|找|看))|(?:店|你們|禾園|鳥坊).{0,4}(?:在哪(?!(?:裡|邊)?(?:進|買|找|抓|叫))|位置)|怎麼(?:去|到)(?:店|你們)|導航/],
    ['phone', /電話/],
    ['refund', /退換|退貨|退錢|可以退/],
    ['pay', /付款|刷卡|匯款|付現|信用卡|行動支付/]
  ];

  /* ---------- 寄宿：看懂「大型鳥 2 隻 11 天」，金額只在這裡用程式算 ---------- */
  function zhNum(x) {
    if (/^\d+$/.test(x)) return Number(x);
    var d = { '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
    var m = /^([一二三四五六七八九])?十([一二三四五六七八九])?$/.exec(x);
    if (m) return (m[1] ? d[m[1]] : 1) * 10 + (m[2] ? d[m[2]] : 0);
    return d[x] || NaN;
  }
  // 前面是小數點、負號、「第」或「/」的不算（1.5 天、第 3 天、2/8 日）
  var N = '(^|[^\\d.\\-/第一二兩三四五六七八九十])(\\d{1,4}|[一二兩三四五六七八九十]{1,3})';
  var FILL = /請問|你好|您好|幫我|幫忙|想要|想|要|寄宿|寄養|住宿|寄放|放|住|照顧|顧|試算|計算|算|看看|一下|多少錢|多少|費用|價格|錢|總共|共|大概|約|鳥寶|鳥|鸚鵡|的|有|是|我|家|裡|過年|期間|如果|那|換成|改成|改|呢|嗎|[,，、。?？!！~～×x*和跟:：]/gi;
  function parseBoarding(q) {
    var t = norm(q).replace(/\s+/g, ''), days = [], count = [], out = {};
    function take(re, list, times) { t = t.replace(new RegExp(N + re, 'g'), function (_, pre, n) { list.push(zhNum(n) * (times || 1)); return pre + ' '; }); }
    take('(?:天|日)(?!半|期)', days); take('個?(?:週|周|星期|禮拜)(?![一二三四五六日天])', days, 7); take('(?:隻|只)', count);
    var big = false, small = false;
    t = t.replace(/中小型|小型|中型|小隻|中隻|小鳥|小鸚/g, function () { small = true; return ' '; });
    if (!/中大型/.test(t)) t = t.replace(/大型|大隻|大鳥|大鸚/g, function () { big = true; return ' '; });
    if (big !== small) out.size = big ? 'big' : 'small';
    out.mixed = big && small;
    if (days.length === 1) out.days = days[0];
    if (count.length === 1) out.count = count[0];
    out.hits = days.length + count.length + (big || small ? 1 : 0);
    out.rest = t.replace(FILL, '').replace(/\s/g, '');
    // 有天數，加上體型或隻數，而且沒有別的內容，才當成要試算
    out.calc = days.length > 0 && out.hits > 1 && out.rest.length < 2;
    return out;
  }
  function boardingKind(t) {
    if (/取消|改期|改時間|更改/.test(t)) return 'boarding_change';
    if (/病|受傷|幼鳥|雛|奶鳥|離乳|斷奶|貓|狗|兔|鼠|龜/.test(t)) return 'boarding_only';
    if (/多少|價|費用|怎麼算|試算|收費|幾元|錢/.test(t)) return 'boarding';
    if (/預約|訂位|預訂|名額|客滿|(?:可以|可不可以|能不能|能|有沒有|有|想|想要|我要)(?:幫忙|讓鳥|把鳥)?(?:寄宿|寄養|住宿|托管|託管|代顧|安親|(?:照)?顧(?:鳥|幾天))(?:鳥|服務|幾天|嗎|呢)*[?？]?$|(?:寄宿|寄養)(?:可以|行|有)嗎/.test(t)) return 'booking';
    return 'boarding';
  }

  // names：鳥種名稱（Worker 會帶入），「有沒有玄鳳」這種問法也轉 LINE
  function route(q, names) {
    var s = norm(q), t = s.replace(/\s+/g, '');
    if (hasContact(s)) return 'contact';
    for (var i = 0; i < ROUTES.length; i++) {
      if (ROUTES[i][0] === 'pick' && (BIRD.test(t) || ITEM.test(t))) continue;
      if (ROUTES[i][1].test(ROUTES[i][0] === 'scope' ? s : t)) return ROUTES[i][0] === 'boarding' ? boardingKind(t) : ROUTES[i][0];
      else if (!i && parseBoarding(q).calc) return 'boarding';
    }
    var m = /^(?:請問)?(?:現在|目前)?(?:還有|有沒有|有)(.{1,10}?)(?:嗎|呢|了嗎)?[?？]?$/.exec(t);
    if (m && (names || []).some(function (n) { return m[1].indexOf(n) >= 0; })) return 'stock';
    return null;
  }

  function boarding(size, days, count) {
    var ok = function (n, max) { return Number.isInteger(n) && n >= 1 && n <= max; };
    if ((size !== 'big' && size !== 'small') || !ok(days, 90) || !ok(count, 30)) return null;
    return { price: SHOP[size], total: SHOP[size] * days * count };
  }

  /* 接著問：只帶最近 3 則客人的問題。有個資或要求忽略規則的拿掉；拆成好幾則、合起來才看得出來的，全部不帶 */
  function history(list, q) {
    var h = (Array.isArray(list) ? list : []).filter(function (x) { return typeof x === 'string'; }).map(function (x) { return norm(x).replace(/\s+/g, ' '); })
      .filter(function (x) { return x && Array.from(x).length <= 100 && !hasContact(x) && !INJECT.test(x); }).slice(-3);
    var all = h.concat(q || '').join('');
    return hasContact(all) || INJECT.test(all) ? [] : h;
  }

  root.ASK_RULES = { SHOP: SHOP, ANSWERS: ANSWERS, MAX: 100, norm: norm, hasContact: hasContact, route: route, boarding: boarding, parseBoarding: parseBoarding, hasBird: function (q) { return BIRD.test(norm(q).replace(/\s+/g, '')); }, history: history };
})(typeof window !== 'undefined' ? window : globalThis);
