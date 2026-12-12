/* =========================================================
   care-data.js：「養鳥知識 → 依鳥種查詢」的鳥種資料（只放資料，不放版面）
   內容來源：鸚鵡鳥種資料.md（每格都有來源編號，對應各鳥種最後的 sources 清單）

   怎麼補資料：
   - 每一列是 r('欄位代號', 內容, '來源編號')，來源編號對應 sources 的順序（1 開始）
   - 內容寫 null 的列（「待店家補充」）網頁上不會顯示。之後補好資料，把 null 換成文字就會出現
   - 本店經驗：第 4 個參數放文字，網頁會在該格加上〔本店經驗〕標記，接在原本有來源的內容後面（沒有來源的格子就只顯示本店經驗）。
     本店經驗不能改寫或刪掉原本的獸醫／文獻內容，兩者並列。常用的句子放在下面的 MINE
   - 新增一組鳥種：複製一整組 { ... } 加進 window.CARE_SPECIES
   - 內文可以用 <b>粗體</b>、<i>學名</i>
   ========================================================= */
(function () {
  // 欄位名稱
  var L = {
    size: '體型', look: '外觀', sex: '公母',
    life: '壽命', pers: '個性', voice: '叫聲',
    newbie: '適合新手嗎', diet: '飲食重點',
    note: '特別注意', care: '照顧小提醒', mood: '情緒健康',
    temp: '溫度', health: '健康注意', trait: '特色',
    quirk: '特殊行為', others: '和其他鳥',
    wild: '野外吃什麼', staple: '主食比例',
    extra: '要特別補充', avoid: '要少給或避免',
    issue: '常見飲食問題', tip: '換新食物的訣竅',
    watch: '要特別注意', vet: '獸醫經驗分享',
    other: '其他', habit: '飲食習慣'
  };
  function r(k, v, src, mine) { return { k: L[k], v: v, src: src || '', mine: mine || null }; }

  // 本店經驗（店家提供，非獸醫資料）
  var MINE = {
    OK: '適合新手',
    LOUD: '叫聲比較大',
    QUIET: '叫聲不大',
    CONURE_OK: '金太陽：適合新手<br>小太陽：適合新手',
    CONURE_VOICE: '金太陽：叫聲比較大<br>小太陽：叫聲不大',
    STAPLE: '一天兩餐、定時定量，滋養丸和種子飼料各半，蔬果每天給'
  };

  // 重複使用的主食比例文字
  var STAPLE = '以滋養丸為主，搭配蔬菜、水果、全穀類，種子和堅果只給少量（來源未給具體百分比）';
  var NOGRIT = '保健砂（鸚鵡剝殼吃種子不需要，生病時可能吃太多造成阻塞）';

  // 來源清單
  var S = {
    aav: { org: 'AAV', title: 'Feeding Birds', url: 'https://static1.squarespace.com/static/5c8fbfe87d0c914f25ad6fa4/t/5cdc54081905f4bfdd4e91e7/1557943306229/Feeding+Birds.pdf' },
    petmdMacaw: { org: 'PetMD', title: 'Macaw Birds: Types, Temperament, and Care Tips', url: 'https://www.petmd.com/bird/breeds/macaw-birds-types-temperament-and-care-tips' },
    vcaMacaw: { org: 'VCA Animal Hospitals', title: 'Macaws: General Information', url: 'https://vcahospitals.com/know-your-pet/macaws' },
    vitA: { org: 'LafeberVet', title: 'Vitamin A Client Handout', url: 'https://lafeber.com/vet/vitamin-a-client-handout/' },
    macaw: { org: 'LafeberVet', title: 'Basic Information Sheet: Macaw', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-macaw/' },
    conure: { org: 'LafeberVet', title: 'Basic Information Sheet: Conure', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-conure/' },
    cockatoo: { org: 'LafeberVet', title: 'Basic Information Sheet: Cockatoo', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-cockatoo/' },
    grey: { org: 'LafeberVet', title: 'Basic Information Sheet: African Grey Parrot', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-african-grey-parrot/' },
    amazon: { org: 'LafeberVet', title: 'Basic Information Sheet: Amazon Parrot', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-amazon-parrot/' },
    eclectus: { org: 'LafeberVet', title: 'Basic Information Sheet: Eclectus Parrot', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-eclectus-parrot/' },
    lory: { org: 'LafeberVet', title: 'Basic Information Sheet: Lory and Lorikeet', by: 'Christal Pollock, DVM, DABVP (Avian Practice)', url: 'https://lafeber.com/vet/basic-information-sheet-for-the-lory-and-lorikeet/' },
    caique: { org: 'Lafeber', orgZh: 'Lafeber 飼主版', title: 'Caique', url: 'https://lafeber.com/pet-birds/species/caique/' },
    senegal: { org: 'Lafeber', orgZh: 'Lafeber 飼主版', title: 'Senegal Parrot', url: 'https://lafeber.com/pet-birds/species/senegal-parrot/' },
    quaker: { org: 'Lafeber', orgZh: 'Lafeber 飼主版', title: 'Quaker Parakeet', url: 'https://lafeber.com/pet-birds/species/quaker-parakeet/' },
    hawk: { org: 'Lafeber', orgZh: 'Lafeber 飼主版', title: 'Hawk-Headed Parrot', url: 'https://lafeber.com/pet-birds/species/hawk-headed-parrot/' }
  };

  window.CARE_CITES_SRC = { org: 'CITES', title: 'Appendices I, II and III', note: '2026 年 3 月 5 日起生效版本，2026/11/12 查證', url: 'https://cites.org/eng/app/appendices.php' };

  window.CARE_SPECIES = [
    /* ---------------- 金剛鸚鵡 ---------------- */
    {
      id: 'macaw',
      name: '金剛鸚鵡',
      members: '琉璃・紅肩・栗額',
      names: 'Blue-and-gold Macaw（<i>Ara ararauna</i>，琉璃金剛）、Red-shouldered／Hahn’s Macaw（<i>Diopsittaca nobilis</i>，紅肩金剛）、Chestnut-fronted／Severe Macaw（<i>Ara severus</i>，栗額金剛）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '琉璃、紅肩、栗額金剛都是 CITES 附錄二，買賣需依規定辦理相關文件。附錄一的金剛為 <i>Ara ambiguus、glaucogularis、macao、militaris、rubrogenys</i>，不包含這三種。' },
      profile: [
        r('size', '琉璃金剛是大型鸚鵡，體重約 900～1300 公克；紅肩金剛是迷你金剛，約 120～160 公克', '1'),
        r('life', '大型金剛平均 30～45 年，有機會活到 75 年以上；小型金剛平均 20～25 年', '1'),
        r('pers', '非常聰明，需要大量的互動和刺激；大型金剛多半性情溫和', '1'),
        r('voice', '大型金剛叫聲很大，也很會破壞東西，不適合需要安靜的住家', '1', MINE.LOUD),
        r('newbie', '大型金剛叫聲大、需要大籠子，建議有養鳥經驗再考慮', '4,5', '小型金剛（紅肩、栗額）適合新手'),
        r('diet', '單吃種子會缺乏蛋白質、鈣和維生素 A；鸚鵡會剝殼吃種子，不需要保健砂，生病時亂吃砂反而危險', '1'),
        r('note', '南美洲的鸚鵡（包括金剛）特別容易缺乏維生素 A，獸醫建議每天至少給一種富含維生素 A 的食物，例如紅蘿蔔、地瓜、深綠色蔬菜', '2'),
        r('care', '需要很大的活動空間；籠子欄杆間距約 1.9～3.8 公分；站架粗細要配合體型；喜歡洗澡，要常讓牠淋浴；臉頰沒有羽毛的地方變紅，代表情緒有變化', '1'),
        r('mood', '迷你金剛比較容易出現拔毛行為，要多給玩具和覓食遊戲', '1')
      ],
      feed: [
        r('wild', '種子、水果、無花果、棕櫚果、葉子、花蜜和花朵', '1'),
        r('staple', STAPLE, '3', MINE.STAPLE),
        r('extra', '維生素 A：每天至少給一種富含維生素 A 的食物，例如紅蘿蔔、地瓜、深綠色蔬菜', '2,3'),
        r('avoid', '全種子飲食（缺蛋白質、鈣、維生素 A）；' + NOGRIT + '；所有鳥共通的禁忌食物：酪梨、巧克力、太油太鹹太甜、酒精', '1,3'),
        r('issue', '維生素 A 缺乏是寵物鳥最常見的問題之一，南美洲鸚鵡（包括金剛）特別容易發生', '2'),
        r('tip', '鳥會看顏色、口感，換個形狀或擺法，比較容易接受新食物；要有耐心', '2')
      ],
      sources: [S.macaw, S.vitA, S.aav, S.petmdMacaw, S.vcaMacaw]
    },

    /* ---------------- 錐尾鸚鵡 ---------------- */
    {
      id: 'conure',
      name: '錐尾鸚鵡',
      members: '金太陽・小太陽（香吉士、月亮）',
      names: 'Sun Conure（<i>Aratinga solstitialis</i>，金太陽）、Green-cheeked Conure（<i>Pyrrhura molinae</i>，小太陽；香吉士、月亮為顏色變異）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '金太陽、小太陽皆為 CITES 附錄二。同屬的 <i>Pyrrhura cruentata</i> 才是附錄一，不是小太陽。' },
      profile: [
        r('size', '中小型，嘴喙強壯、尾巴長；金太陽約 120 公克，小太陽約 60～80 公克', '1'),
        r('look', '金太陽大部分是黃色，翅膀和尾巴綠色，頭和腹部有橘色；小太陽大部分是綠色，尾巴紅褐色，頸部羽毛有鱗片狀花紋', '1'),
        r('sex', '公鳥和母鳥外觀一樣，看外表分不出來', '1'),
        r('life', '平均 20～25 年，也有活到 35～40 年的紀錄', '1'),
        r('pers', '活潑、愛玩', '1'),
        r('voice', '小太陽這一類（<i>Pyrrhura</i>）相對安靜；金太陽這一類（<i>Aratinga</i>）有些叫聲又大又尖', '1', MINE.CONURE_VOICE),
        r('newbie', null, '', MINE.CONURE_OK),
        r('care', '要常讓牠洗澡或淋浴，保持皮膚和羽毛健康；籠子最小約 51×51×91 公分；欄杆間距小型錐尾 1.3～1.9 公分、大型錐尾 1.9～2.5 公分；站架粗約 1.3～1.6 公分，不建議用砂紙套站架，會磨傷腳；玩具非常重要，也要鼓勵牠覓食、玩耍', '1'),
        r('temp', '室溫 21～27°C 一般都可以接受', '1'),
        r('health', '新買的鳥建議先隔離觀察；錐尾常見的疾病包括鸚鵡熱（披衣菌）、鸚鵡喙羽症', '1')
      ],
      feed: [
        r('wild', '各種種子、水果和堅果', '1'),
        r('staple', STAPLE, '3', MINE.STAPLE),
        r('extra', '飲食要多樣化，並含有足夠的維生素 K；南美洲鸚鵡容易缺乏維生素 A，每天至少給一種富含維生素 A 的食物', '1,2'),
        r('avoid', '全種子飲食（缺乏蛋白質、維生素和礦物質，包括鈣和維生素 A）；' + NOGRIT, '1'),
        r('issue', '維生素 A 缺乏', '2')
      ],
      sources: [S.conure, S.vitA, S.aav]
    },

    /* ---------------- 傘巴 ---------------- */
    {
      id: 'cockatoo',
      name: '傘巴',
      members: '雨傘巴丹',
      names: 'Umbrella Cockatoo（<i>Cacatua alba</i>，雨傘巴丹）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '傘巴（<i>Cacatua alba</i>）是 CITES 附錄二。附錄一的鳳頭鸚鵡為 <i>Cacatua goffiniana、haematuropygia、moluccensis</i>（鮭色巴丹）、<i>sulphurea</i>（小葵花）、<i>Probosciger aterrimus</i>（棕櫚鳳頭）。' },
      profile: [
        r('size', '鳳頭鸚鵡是中大型鸚鵡，嘴喙厚重，全長約 30～70 公分；傘巴體重約 400～700 公克', '1'),
        r('look', '白色冠羽豎起來像撐開的雨傘，是和其他白色鳳頭鸚鵡最好分辨的特徵', '1'),
        r('sex', '看眼睛：公鳥虹膜是黑色或深褐色，母鳥是淺褐或紅褐色；幼鳥是淺灰色', '1'),
        r('life', '鳳頭鸚鵡平均 30～45 年', '1'),
        r('pers', '非常黏人、社交需求高，也非常敏感；受威脅、興奮、生氣或想玩的時候會豎起冠羽', '1'),
        r('voice', null, '', MINE.QUIET),
        r('newbie', null, '', MINE.OK),
        r('care', '需要高大、寬敞、焊接牢固的籠子，籠門和食盆要能上鎖；欄杆間距約 1.3～1.9 公分；站架粗約 1.9～5 公分（依體型）；傘巴會產生大量粉絨，要常洗澡或淋浴', '1'),
        r('mood', '比較容易出現拔毛和自殘行為，要多給互動、玩具和覓食遊戲', '1'),
        r('health', '新鳥建議先隔離觀察；常見疾病包括鸚鵡喙羽症、腺胃擴張症（博納病毒）、疱疹病毒；平常抱起來手上會沾到白色粉末，如果沒有粉，可能是羽毛異常的早期徵兆', '1')
      ],
      feed: [
        r('wild', '水果、種子、昆蟲和幼蟲、花朵；和多數鸚鵡不同，有些鳳頭鸚鵡會吃水果的果肉', '1'),
        r('staple', STAPLE, '2', MINE.STAPLE),
        r('avoid', '全種子飲食（缺乏蛋白質、維生素和礦物質，包括鈣和維生素 A）；保健砂（不需要，生病時可能吃太多造成阻塞）', '1'),
        r('issue', null, '')
      ],
      sources: [S.cockatoo, S.aav]
    },

    /* ---------------- 灰鸚鵡 ---------------- */
    {
      id: 'grey',
      name: '灰鸚鵡',
      members: '剛果灰・提姆尼灰',
      names: 'African Grey Parrot（<i>Psittacus erithacus</i>）',
      lowSource: false,
      cites: { badge: '附錄一', level: 'I',
        note: '最嚴格等級，買賣需要合法文件，購買時請向店家確認。' },
      profile: [
        r('size', '中型鸚鵡，臉部有一塊沒有羽毛的皮膚；體重約 300～400 公克', '1'),
        r('look', '剛果灰：黑色嘴、銀灰色身體、紅色尾巴；提姆尼灰：牛角色嘴、深灰色身體、暗紅色尾巴；眼睛出生前 4 個月是黑色，4 歲前會完全變成黃色', '1'),
        r('sex', '外觀一樣，看外表分不出來', '1'),
        r('life', '剛果灰平均 30～40 年', '1'),
        r('pers', '非常聰明，常能模仿各種聲音和說話；需要大量身體和腦力的刺激；如果沒有特別注意，很容易只親近一個人', '1'),
        r('voice', null, '', MINE.QUIET),
        r('newbie', null, '', MINE.OK),
        r('care', '會產生大量粉絨，每天要洗澡或淋浴；曬不到自然光的話，要提供全光譜燈；欄杆間距約 1.9～2.5 公分；站架粗約 2.5 公分；新東西要慢慢介紹，減少壓力', '1'),
        r('mood', '拔毛是常見問題，特別是沒有得到足夠關注，或作息突然改變的時候', '1'),
        r('health', '常見疾病包括低血鈣症候群、維生素 A 缺乏、麴菌症、口腔膿瘍、鼻石、鸚鵡喙羽症、腺胃擴張症', '1')
      ],
      feed: [
        r('wild', '種子、無花果和水果', '1'),
        r('staple', STAPLE, '2', MINE.STAPLE),
        r('avoid', '全種子飲食；保健砂（不需要）', '1'),
        r('issue', '灰鸚鵡出了名的挑食，偏愛吃種子，容易造成營養缺乏，<b>特別是缺鈣</b>', '1')
      ],
      sources: [S.grey, S.aav]
    },

    /* ---------------- 小黃帽（亞馬遜） ---------------- */
    {
      id: 'amazon',
      name: '小黃帽（亞馬遜）',
      members: '亞馬遜鸚鵡（整體介紹）',
      names: 'Amazon Parrot（<i>Amazona</i> spp.，以亞馬遜鸚鵡整體介紹）',
      lowSource: false,
      cites: { badge: '依種類為附錄一或附錄二', level: 'mix',
        note: '以亞馬遜鸚鵡整體介紹，依種類而定：有 16 種列在附錄一，例如 <i>Amazona oratrix</i>（黃頭亞馬遜），其餘為附錄二。' },
      profile: [
        r('size', '身材矮壯、尾巴短而圓，全長約 30～38 公分；體重依種類約 300～550 公克', '1'),
        r('sex', '除了極少數種類，外觀一樣，看外表分不出來', '1'),
        r('life', '平均 40～60 年', '1'),
        r('pers', '外向，通常不會只認定一位家人，一般是很好的家庭寵物；社交互動對牠很重要；繁殖季可能出現看起來像攻擊的行為', '1'),
        r('voice', '可能很吵', '1', MINE.QUIET),
        r('newbie', null, '', MINE.OK),
        r('care', '常讓牠洗澡或淋浴；站架粗約 2.5 公分；欄杆間距多數約 1.9～2.5 公分，大型種類 1.9～3.8 公分；活動量很重要，可以預防肥胖', '1'),
        r('health', '常見問題包括肥胖、脂肪肝、動脈粥狀硬化、維生素 A 缺乏引起的鼻竇炎、蛋阻塞、麴菌症、鸚鵡熱；鉛中毒時尿液可能變紅褐色', '1')
      ],
      feed: [
        r('wild', '水果、花、種子，有時也吃昆蟲', '1'),
        r('staple', STAPLE, '2', MINE.STAPLE),
        r('avoid', '全種子飲食；保健砂（不需要）', '1'),
        r('issue', '亞馬遜胃口很好，活動量少就容易變胖；飲食要多樣化，降低肥胖的機會', '1')
      ],
      sources: [S.amazon, S.aav]
    },

    /* ---------------- 折衷鸚鵡 ---------------- */
    {
      id: 'eclectus',
      name: '折衷鸚鵡',
      members: '公鳥綠色・母鳥紅色',
      names: 'Eclectus Parrot（<i>Eclectus roratus</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: 'CITES 附錄二；國際自然保護聯盟（IUCN）列為「無危」。' },
      profile: [
        r('size', '中型鸚鵡，全長約 31～37 公分；體重約 375～550 公克', '1'),
        r('sex', '鳥類世界中公母差異最明顯的例子：公鳥主要是綠色，母鳥是鮮豔的紅色，過去生物學家還以為是兩種不同的鳥', '1'),
        r('life', '平均 30～40 年，最長紀錄 50～60 年', '1'),
        r('pers', '非常聰明、相對安靜；母鳥個性可能從強勢到具攻擊性，只建議有經驗的飼主飼養母鳥；公鳥有時比較膽小', '1'),
        r('voice', '相對安靜', '1'),
        r('newbie', '母鳥只建議有經驗的飼主', '1'),
        r('care', '很多書建議籠子最小 61×91×122 公分，但牠需要很多空間玩和爬，越大越好；欄杆間距約 1.9～3.8 公分；站架粗約 2.5 公分；曬不到自然光的話，考慮提供全光譜燈，降低維生素 D 缺乏的風險', '1'),
        r('health', '常見問題包括維生素 A 缺乏、拔毛、趾頭束帶症、多瘤病毒、鸚鵡喙羽症', '1')
      ],
      feed: [
        r('wild', '主要是水果、無花果、堅果、花芽和葉芽，也吃少量種子', '1'),
        r('staple', '給多樣化的飲食，包括滋養丸、全穀類、水果和蔬菜（來源未給具體百分比）', '1', MINE.STAPLE),
        r('avoid', '全種子飲食；保健砂（不需要）', '1'),
        r('issue', '維生素 A 缺乏', '1')
      ],
      sources: [S.eclectus]
    },

    /* ---------------- 紅色系吸蜜 ---------------- */
    {
      id: 'lory',
      name: '紅色系吸蜜',
      members: '紅色吸蜜等吸蜜鸚鵡',
      names: 'Lory／Lorikeet（以吸蜜鸚鵡整體介紹；最常見的寵物種是紅色吸蜜 <i>Eos bornea</i>）',
      lowSource: false,
      cites: { badge: '多數附錄二，少數附錄一', level: 'mix',
        note: '以吸蜜鸚鵡整體介紹：多數為 CITES 附錄二，少數種類如紅藍吸蜜（<i>Eos histrio</i>）、<i>Vini ultramarina</i> 是附錄一。' },
      profile: [
        r('size', '依種類 20～280 公克；紅色吸蜜約 170 公克', '1'),
        r('look', '小型的 lorikeet 尾巴比較細長，大型的 lory 尾巴短而鈍', '1'),
        r('sex', '多數寵物種外觀一樣', '1'),
        r('life', 'lorikeet 平均 15～20 年；lory 平均 20～30 年', '1'),
        r('pers', '聰明、非常愛玩，很容易學會說話和把戲；有領域性，和其他鳥種處不來', '1'),
        r('voice', null, ''),
        r('newbie', null, ''),
        r('care', '每天洗澡或淋浴；站架粗約 0.95～1.9 公分，不建議砂紙套；很會開籠門逃走，門一定要鎖好；因為吃花蜜，便便很水，比較適合養在鳥舍', '1'),
        r('health', '常見問題包括血鐵沉積症、肝病、維生素 A 缺乏、肥胖和脂肪肝、大腸桿菌和沙門氏菌感染、鸚鵡喙羽症', '1')
      ],
      feed: [
        r('wild', '花粉、花蜜、花朵、軟的水果和昆蟲，屬於「花蜜食性」', '1'),
        r('staple', '需要專門的花蜜飼料，和一般鸚鵡不同', '2'),
        r('watch', '一定要提供足夠的水；食物要常常更換，避免腐壞', '1'),
        r('avoid', '保健砂（不需要，但吸蜜會吃，生病時可能吃太多造成阻塞）', '1'),
        r('issue', '血鐵沉積症、肥胖和脂肪肝', '1'),
        r('vet', '有獸醫分享，她用「滋養丸加水，再拌入無糖的有機嬰兒食品」餵養吸蜜，不加玉米糖漿或甜味劑，她的鳥活到 20 歲（屬於個別獸醫經驗，不是通用標準）', '1')
      ],
      sources: [S.lory, S.aav]
    },

    /* ---------------- 凱克（飼料公司資料） ---------------- */
    {
      id: 'caique',
      name: '凱克',
      members: '綠腿・金凱・黑凱',
      names: 'Black-headed Caique（<i>Pionites melanocephalus</i>，黑凱）、White-bellied Caique（<i>Pionites leucogaster</i>，金凱；綠腿為白腹凱克的亞種類型）',
      lowSource: true,
      cites: { badge: '附錄二', level: 'II',
        note: '凱克（<i>Pionites</i> spp.）是 CITES 附錄二。' },
      profile: [
        r('size', '中型，身長約 23～25 公分；身材結實，比外表看起來重', '1'),
        r('look', '黑凱：黑色頭和黑色嘴；金凱：白肚子、牛角色嘴、橘黃色的頭；兩種都是綠、橘、黃、白的色塊組合', '1'),
        r('life', '可達 30 年', '1'),
        r('pers', '被稱為「鳥界的小丑」，精力旺盛、非常愛玩、外向；但也可能固執、愛咬、很有主見', '1'),
        r('voice', '中等，比不上鳳頭鸚鵡那麼吵，但也不安靜；不以說話出名，比較擅長吹口哨和咯咯聲', '1', MINE.QUIET),
        r('newbie', null, '', MINE.OK),
        r('care', '雖然是中型鳥，但需要很大的空間，小籠子會讓牠很痛苦；籠子要堅固（例如不鏽鋼），牠很快就會找到籠子的弱點；需要源源不絕的玩具，特別是可以破壞的玩具', '1'),
        r('others', '容易攻擊其他鳥，家裡有其他鳥要特別注意', '1'),
        r('health', '好奇又愛玩，出籠時要特別看好；可能比較容易感染多瘤病毒', '1')
      ],
      feed: [
        r('staple', '以滋養丸為主，搭配新鮮蔬果（來源未給具體百分比）', '1,2', MINE.STAPLE),
        r('other', null, '')
      ],
      sources: [S.caique, S.aav]
    },

    /* ---------------- 非洲鸚鵡（飼料公司資料） ---------------- */
    {
      id: 'african',
      name: '非洲鸚鵡',
      members: '塞內加爾・麥耶氏・紅腹・賈丁氏・魯佩氏・好望角',
      names: '<i>Poicephalus</i> 屬。以下以最常見的<b>塞內加爾</b>（Senegal Parrot，<i>Poicephalus senegalus</i>）為代表；麥耶氏、紅腹、賈丁氏、魯佩氏、好望角同屬',
      lowSource: true,
      cites: { badge: '附錄二', level: 'II',
        note: '六種（塞內加爾、麥耶氏、紅腹、賈丁氏、魯佩氏、好望角）都是 CITES 附錄二。' },
      profile: [
        r('size', '塞內加爾屬小型，身長約 23 公分', '1'),
        r('look', '深綠色和灰褐色為主，喉部有綠色光澤、腿部橘色、胸口黃色，嘴和腳是黑色，眼睛淡黃橘色', '1'),
        r('life', '30 年以上', '1'),
        r('pers', '這一屬以適合當寵物、安靜、性情穩定出名；塞內加爾很黏「自己的人」，不一定需要同伴；如果沒有每天回應牠的感情，牠會變得沮喪；不順牠的意時可能會咬人，不一定適合小孩', '1'),
        r('voice', '不太會尖叫，多半是吹口哨和咯咯聲，不太會吵到鄰居；有些個體能學會幾十個詞', '1'),
        r('newbie', '來源認為適合「有一點經驗」的飼主', '1'),
        r('care', '玩具是必需品，很愛啃軟木塊，可以給大型鸚鵡尺寸的玩具；繩子玩具要定期修剪，避免長線纏住腳或脖子', '1'),
        r('health', '這一屬常見的健康問題是麴菌症（黴菌感染），保持環境乾淨、均衡飲食、減少壓力可以降低風險；也要注意腺胃擴張症（博納病毒），症狀是有吃東西卻變瘦、食物沒消化、反芻', '1')
      ],
      feed: [
        r('staple', '以滋養丸為主，搭配新鮮蔬果（來源未給具體百分比）', '1,2', MINE.STAPLE),
        r('habit', '一般不挑食，願意吃各種營養食物；新食物要從小開始給，比較容易接受', '1'),
        r('issue', '有變胖的傾向，給足夠的運動和均衡飲食可以避免', '1')
      ],
      sources: [S.senegal, S.aav]
    },

    /* ---------------- 各色和尚（飼料公司資料） ---------------- */
    {
      id: 'monk',
      name: '各色和尚',
      members: '藍綠・黃・白銀・黃臉派洛・肉桂',
      names: 'Monk／Quaker Parakeet（<i>Myiopsitta monachus</i>，各色為顏色變異）',
      lowSource: true,
      cites: { badge: '附錄二', level: 'II',
        note: '各色和尚（<i>Myiopsitta monachus</i>）是 CITES 附錄二。' },
      profile: [
        r('size', '小型，身長約 30 公分', '1'),
        r('life', '照顧得好可達 30 年', '1'),
        r('trait', '唯一自己用樹枝築巢的鸚鵡（其他鸚鵡多在樹洞築巢），巢可以非常大', '1'),
        r('pers', '非常社會化，喜歡家人或同伴陪伴，太常獨處會沮喪、焦躁；手養的和尚可以非常親人，沒馴化的也能慢慢馴服；很聰明，可以訓練學把戲', '1'),
        r('quirk', '會上下擺動、顫抖，看起來像不舒服，其實是牠特有的正常行為', '1'),
        r('voice', '<b>很吵</b>，可能吵醒熟睡的人或吵到鄰居，對聲音敏感的人要考慮；但很會說話，能學很多字句，年紀小就會開始說', '1', MINE.LOUD),
        r('newbie', null, '', MINE.OK),
        r('care', '非常愛啃，會破壞家具，要給大量可以啃的玩具和安全的樹枝', '1'),
        r('health', '最常見的問題是拔毛，以及脂肪肝（和高油脂飲食，也就是以種子為主的飲食有關）', '1')
      ],
      feed: [
        r('staple', '以滋養丸為主，搭配新鮮蔬果和健康的人類食物（來源未給具體百分比）', '1,2', MINE.STAPLE),
        r('avoid', '以種子為主的高油脂飲食', '1'),
        r('issue', '脂肪肝', '1')
      ],
      sources: [S.quaker, S.aav]
    },

    /* ---------------- 鷹頭鸚鵡（飼料公司資料） ---------------- */
    {
      id: 'hawk',
      name: '鷹頭鸚鵡',
      members: '紅扇鸚鵡',
      names: 'Hawk-headed Parrot（<i>Deroptyus accipitrinus</i>），又稱紅扇鸚鵡',
      lowSource: true,
      cites: { badge: '附錄二', level: 'II',
        note: '鷹頭鸚鵡（<i>Deroptyus accipitrinus</i>）是 CITES 附錄二。' },
      profile: [
        r('size', '中型', '1'),
        r('look', '興奮或受威脅時，頭頸會豎起一圈紅藍相間的扇形羽毛，像老鷹一樣，因此得名；冠羽豎起也可能代表有攻擊性', '1'),
        r('life', '30 年以上', '1'),
        r('pers', '個性強烈、獨立、有主見；野外成對或小群生活，容易只和家中一個人建立深厚感情；對陌生人可能害羞；好奇心強、愛探索、愛解謎', '1'),
        r('voice', '會吹口哨、嘎嘎叫、喋喋不休，音量有人比喻和凱克差不多；興奮或受威脅時會發出大聲尖銳的叫聲；能學少量詞句，但不如灰鸚鵡或亞馬遜', '1'),
        r('newbie', '有人認為通常不適合第一次養鳥的人，因為行為複雜、需要有經驗的人照顧（只是建議，個體有差異）', '1'),
        r('care', '籠子最小約寬 76×深 61×高 91 公分，欄杆間距約 1.9～2.5 公分；放不同粗細和材質的站架；需要爬梯、繩子、鞦韆；喜歡撕咬破壞，要提供安全木頭、棕櫚葉、紙板玩具和益智覓食玩具', '1'),
        r('health', '鸚鵡熱、麴菌症、營養缺乏（特別是維生素 A）、拔毛、鸚鵡喙羽症', '1')
      ],
      feed: [
        r('staple', '優質滋養丸搭配新鮮蔬果（來源未給具體百分比）', '1,2', MINE.STAPLE),
        r('issue', '飲食不均衡時容易缺乏維生素，特別是維生素 A，可能影響呼吸道或免疫系統', '1')
      ],
      sources: [S.hawk, S.aav]
    }
  ];
})();

/* 鳥種照片（Wikimedia Commons）：檔案放在 photos/species/，作者與授權也列在 photos/species/CREDITS.md
   pos = 圖片裁切時對齊的位置（直式照片用 center 25%，露出頭部） */
window.CARE_PHOTOS = {
  macaw: { file: 'macaw.jpg', pos: 'center', w: 600, h: 400, alt: "琉璃金剛特寫", author: "H. Zell", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Ara_ararauna_01.jpg' },
  conure: { file: 'conure.jpg', pos: 'center', w: 600, h: 450, alt: "站在橫桿上的金太陽錐尾鸚鵡", author: "Sarah G from Tulsa, USA", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Aratinga_solstitialis_on_perch.jpg' },
  cockatoo: { file: 'cockatoo.jpg', pos: 'center', w: 600, h: 450, alt: "豎起冠羽的傘巴", author: "www.viajar24h.com", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Cacatua_alba_-Bali_Bird_Park_-crest-8.jpg' },
  grey: { file: 'grey.jpg', pos: 'center', w: 600, h: 450, alt: "灰鸚鵡半身照", author: "L.Miguel Bugallo Sánchez", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', page: 'https://commons.wikimedia.org/wiki/File:Psittacus_erithacus_-upper_body-8c.jpg' },
  amazon: { file: 'amazon.jpg', pos: 'center 25%', w: 600, h: 912, alt: "小黃帽（黃頂亞馬遜鸚鵡）", author: "Noop1958 at German Wikipedia", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Gelbscheitelamazone.jpg' },
  eclectus: { file: 'eclectus.jpg', pos: 'center', w: 600, h: 444, alt: "母折衷鸚鵡紅色的頭部", author: "H. Zell", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Eclectus_roratus_-_Maroparque_03.jpg' },
  lory: { file: 'lory.jpg', pos: 'center 25%', w: 600, h: 900, alt: "紅色吸蜜鸚鵡", author: "Zhao !", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Eos_bornea_-captive-8a.jpg' },
  caique: { file: 'caique.jpg', pos: 'center', w: 600, h: 450, alt: "兩隻金凱（白腹凱克）", author: "TJ Lin", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Pionites_leucogaster_-two_perching-8a.jpg' },
  african: { file: 'african.jpg', pos: 'center', w: 600, h: 548, alt: "塞內加爾鸚鵡", author: "Arne Müseler", license: 'CC BY-SA 3.0 DE', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.en', page: 'https://commons.wikimedia.org/wiki/File:Mohrenkopfpapagei1.jpg' },
  monk: { file: 'monk.jpg', pos: 'center', w: 600, h: 600, alt: "站在枝頭的和尚鸚鵡", author: "Charles J. Sharp", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Monk_parakeet_(Myiopsitta_monachus)_Santiago.jpg' },
  hawk: { file: 'hawk.jpg', pos: 'center', w: 600, h: 450, alt: "豎起扇形羽毛的鷹頭鸚鵡", author: "frank wouters", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Deroptyus_accipitrinus_-head-3.jpg' }
};
