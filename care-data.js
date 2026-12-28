/* =========================================================
   care-data.js：「養鳥知識 → 依鳥種查詢」的鳥種資料（只放資料，不放版面）
   內容來源：鸚鵡鳥種資料.md（每格都有來源編號，對應各鳥種最後的 sources 清單）

   怎麼補資料：
   - 每一列是 r('欄位代號', 內容, '來源編號')，來源編號對應 sources 的順序（1 開始）
   - 內容寫 null 的列（「待店家補充」）網頁上不會顯示。之後補好資料，把 null 換成文字就會出現
   - 本店經驗：第 4 個參數放文字，網頁會在該格加上〔本店經驗〕標記，接在原本有來源的內容後面（沒有來源的格子就只顯示本店經驗）。
     本店經驗不能改寫或刪掉原本的獸醫／文獻內容，兩者並列。常用的句子放在下面的 MINE
   - 新增一組鳥種：複製一整組 { ... } 加進 window.CARE_SPECIES。group 是分類（small／large／finch）
   - sold: true 才會標「本店曾販售」；沒有寫的標「照顧資料」。店家確認賣過才加
   - 搜尋會比對 name、members、names、alias（alias 只用來搜尋，不顯示）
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
    extra: '要特別補充', avoid: '要少給或避免', grit: '保健砂',
    issue: '常見飲食問題', tip: '換新食物的訣竅',
    watch: '要特別注意', vet: '獸醫經驗分享',
    other: '其他', habit: '飲食習慣'
  };
  function r(k, v, src, mine) { return { k: L[k], v: v, src: src || '', mine: mine || null }; }

  // 本店經驗（店家提供，非獸醫資料）
  var MINE = {
    OK: '適合新手',
    GREY_OK: '適合新手。灰鸚鵡需要很多陪伴和時間，建議先評估自己的時間和空間',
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
    petmdConure: { org: 'PetMD', title: 'Small Conure Care Sheet', by: 'Maria Zayas, DVM', url: 'https://www.petmd.com/bird/small-conure-care-sheet' },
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
    hawk: { org: 'Lafeber', orgZh: 'Lafeber 飼主版', title: 'Hawk-Headed Parrot', url: 'https://lafeber.com/pet-birds/species/hawk-headed-parrot/' },
    /* 壽命和適合新手嗎的對照資料（2026-12-27 查證） */
    pick: { org: 'MSD 獸醫手冊（飼主版）', title: 'Choosing a Pet Bird', url: 'https://www.msdvetmanual.com/bird-owners/choosing-and-taking-care-of-a-pet-bird/choosing-a-pet-bird' },
    talk: { org: 'PetMD', title: 'Top 10 Talking Birds', url: 'https://www.petmd.com/bird/top-talking-birds' },
    vg_grey: { org: 'VCA Animal Hospitals', title: 'African Grey Parrots – General', url: 'https://vcahospitals.com/know-your-pet/african-grey-parrots---general' },
    vg_con: { org: 'VCA Animal Hospitals', title: 'Conures – General', url: 'https://vcahospitals.com/know-your-pet/conures---general' },
    vg_sen: { org: 'VCA Animal Hospitals', title: 'Senegal Parrots – General', url: 'https://vcahospitals.com/know-your-pet/senegal-parrots---general' },
    vg_lory: { org: 'VCA Animal Hospitals', title: 'Lories and Lorikeets – General', url: 'https://vcahospitals.com/know-your-pet/lories-and-lorikeets---general' },
    /* 2026-12-27 新增的 15 種 */
    v_tiel: { org: 'VCA Animal Hospitals', title: 'Cockatiels – General Information', url: 'https://vcahospitals.com/know-your-pet/cockatiels-general' },
    p_tiel: { org: 'PetMD', title: 'Cockatiel Care Sheet', url: 'https://www.petmd.com/bird/cockatiel-care-sheet' },
    vf_tiel: { org: 'VCA Animal Hospitals', title: 'Cockatiels – Feeding', url: 'https://vcahospitals.com/know-your-pet/cockatiels-feeding' },
    v_bud: { org: 'VCA Animal Hospitals', title: 'Budgies – General', url: 'https://vcahospitals.com/know-your-pet/budgies-general' },
    p_bud: { org: 'PetMD', title: 'Parakeet Care Sheet', url: 'https://www.petmd.com/bird/parakeet-care-sheet' },
    v_love: { org: 'VCA Animal Hospitals', title: 'Lovebirds – General', url: 'https://vcahospitals.com/know-your-pet/lovebirds-general' },
    vf_love: { org: 'VCA Animal Hospitals', title: 'Lovebirds – Feeding', url: 'https://vcahospitals.com/know-your-pet/lovebirds-feeding' },
    w_let: { org: 'WebMD', title: 'What to Know About Pacific Parrotlets', url: 'https://www.webmd.com/pets/what-to-know-about-pacific-parrotlet' },
    p_let: { org: 'PetMD', title: 'Parrotlets – Large Personality Packed in a Mini Body', url: 'https://www.petmd.com/bird/care/meet-parrotlets-large-parrot-packed-mini-body' },
    t_lin: { org: 'World Parrot Trust', title: 'Barred Parakeet', url: 'https://parrots.org/encyclopedia/barred-parakeet/' },
    a_bou: { org: '密西根大學 Animal Diversity Web', title: 'Neopsephotus bourkii', url: 'https://animaldiversity.org/accounts/Neopsephotus_bourkii/' },
    t_bou: { org: 'World Parrot Trust', title: 'Bourke’s Parrot', url: 'https://parrots.org/encyclopedia/bourkes-parrot/' },
    c_ring: { org: 'Currumbin Valley Vet Services', title: 'Keeping Indian Ringnecks as Pets', url: 'https://currumbinvetservices.com.au/exotic-animal-spotlight-indian-ringnecks-as-pets/' },
    s_ring: { org: 'SPCA New Zealand', title: 'Caring for Ring-necked Parakeets', url: 'https://www.spca.nz/advice-and-welfare/article/caring-for-ring-necked-parakeets' },
    t_blue: { org: 'World Parrot Trust', title: 'Blue-eyed Cockatoo', url: 'https://parrots.org/encyclopedia/blue-eyed-cockatoo/' },
    v_too: { org: 'VCA Animal Hospitals', title: 'Cockatoos – General Information', url: 'https://vcahospitals.com/know-your-pet/cockatoos-general' },
    vf_too: { org: 'VCA Animal Hospitals', title: 'Cockatoos – Feeding', url: 'https://vcahospitals.com/know-your-pet/cockatoos-feeding' },
    t_mol: { org: 'World Parrot Trust', title: 'Salmon-crested Cockatoo', url: 'https://parrots.org/encyclopedia/salmon-crested-cockatoo/' },
    t_sul: { org: 'World Parrot Trust', title: 'Yellow-crested Cockatoo', url: 'https://parrots.org/encyclopedia/yellow-crested-cockatoo/' },
    t_gof: { org: 'World Parrot Trust', title: 'Tanimbar Corella', url: 'https://parrots.org/encyclopedia/tanimbar-corella/' },
    c_java: { org: '康乃爾大學鳥類學研究室 All About Birds', title: 'Java Sparrow Identification', url: 'https://www.allaboutbirds.org/guide/Java_Sparrow/id' },
    b_java: { org: 'BIOPARC Fuengirola 動物園', title: 'Java Sparrow', url: 'https://www.bioparcfuengirola.es/en/welfare/java-sparrow/' },
    k_java: { org: '維基百科（英文）', title: 'Java sparrow', by: '維基百科，非獸醫或學術單位撰寫', url: 'https://en.wikipedia.org/wiki/Java_sparrow' },
    h_java: { org: '北海道大學', title: 'Vocalization can mediate male-male sexual interactions in Java sparrows', url: 'https://hdl.handle.net/2115/76434' },
    e_java: { org: '恩荷芬動物園', title: 'Java sparrow', url: 'https://www.eindhovenzoo.nl/en/animals/java-sparrow' },
    v_fin: { org: 'VCA Animal Hospitals', title: 'Finches – General', url: 'https://vcahospitals.com/know-your-pet/finches---general' },
    vf_fin: { org: 'VCA Animal Hospitals', title: 'Feeding Finches', url: 'https://vcahospitals.com/know-your-pet/finches---feeding' },
    p_fin: { org: 'PetMD', title: 'Finch Care Sheet', url: 'https://www.petmd.com/bird/finch-care-sheet' },
    msd: { org: 'MSD 獸醫手冊（專業版）', title: 'Nutrition in Passerines', url: 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-exotic-and-zoo-animals/nutrition-in-passerines' },
    v_can: { org: 'VCA Animal Hospitals', title: 'Canaries – General', url: 'https://vcahospitals.com/know-your-pet/canaries-general' },
    p_can: { org: 'PetMD', title: 'Canary Care Sheet', url: 'https://www.petmd.com/bird/canary-care-sheet' },
    vf_can: { org: 'VCA Animal Hospitals', title: 'Canaries – Feeding', url: 'https://vcahospitals.com/know-your-pet/canaries-feeding' },
    s_gou: { org: '聖地牙哥動物園', title: 'Gouldian Finch', url: 'https://animals.sandiegozoo.org/animals/gouldian-finch' },
    w_gou: { org: '澳洲野生動物保育協會 AWC', title: 'Gouldian Finch', url: 'https://www.australianwildlife.org/animals/gouldian-finch' },
    a_zeb: { org: '密西根大學 Animal Diversity Web', title: 'Taeniopygia guttata', url: 'https://animaldiversity.org/accounts/Taeniopygia_guttata/' }
  };

  // CITES 官方網站的附錄頁 2026-12-27 讀不到，改用 CITES 秘書處和 UNEP-WCMC 共同維護的 Species+ 逐種核對（包含原本的 11 種）
  window.CARE_CITES_SRC = { org: 'CITES', title: 'Species+（CITES 秘書處與 UNEP-WCMC 的物種名錄資料庫）', note: '2026/12/27 逐種查證', url: 'https://www.speciesplus.net/' };

  // 依鳥種查詢的分類按鈕。alias：搜尋這些字時，直接顯示整個分類
  window.CARE_GROUPS = [
    { id: 'small', name: '小型鸚鵡', alias: ['小鸚', '小鸚鵡', '小型鸚鵡'] },
    { id: 'large', name: '中大型鸚鵡', alias: ['中鸚', '大鸚', '中型鸚鵡', '大型鸚鵡', '中大型鸚鵡'] },
    { id: 'finch', name: '雀科小鳥', alias: ['雀科', '小鳥', '雀鳥', '雀科小鳥'] }
  ];

  window.CARE_SPECIES = [
    /* ---------------- 金剛鸚鵡 ---------------- */
    {
      id: 'macaw',
      group: 'large',
      sold: true,
      name: '金剛鸚鵡',
      members: '琉璃・紅肩・栗額',
      names: 'Blue-and-gold Macaw（<i>Ara ararauna</i>，琉璃金剛）、Red-shouldered／Hahn’s Macaw（<i>Diopsittaca nobilis</i>，紅肩金剛）、Chestnut-fronted／Severe Macaw（<i>Ara severus</i>，栗額金剛）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '琉璃、紅肩、栗額金剛都是 CITES 附錄二，買賣需依規定辦理相關文件。附錄一的金剛為 <i>Ara ambiguus、glaucogularis、macao、militaris、rubrogenys</i>，不包含這三種。' },
      profile: [
        r('size', '琉璃金剛是大型鸚鵡，體重約 900～1300 公克；紅肩金剛是迷你金剛，約 120～160 公克', '1'),
        r('life', '大型金剛平均 30～45 年，有機會活到 75 年以上；小型金剛平均 20～25 年。來源說法不同，另一份資料寫大型 50～60 年、小型 30～40 年', '1,5'),
        r('pers', '非常聰明，需要大量的互動和刺激；大型金剛多半性情溫和', '1'),
        r('voice', '大型金剛叫聲很大，也很會破壞東西，不適合需要安靜的住家', '1', MINE.LOUD),
        r('newbie', '大型金剛叫聲大、需要大籠子，建議有養鳥經驗再考慮；整體來說，金剛需要很多空間，每天都需要很多關注。小型金剛通常比較穩定，但叫聲也不小', '4,5', '小型金剛（紅肩、栗額）適合新手'),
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
      group: 'small',
      sold: true,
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
        r('life', '平均 20～25 年，也有活到 35～40 年的紀錄。來源說法不同，另一份資料寫平均 20～35 年', '1,4'),
        r('pers', '活潑、愛玩', '1'),
        r('voice', '小太陽這一類（<i>Pyrrhura</i>）相對安靜；金太陽這一類（<i>Aratinga</i>）有些叫聲又大又尖', '1', MINE.CONURE_VOICE),
        r('newbie', '小太陽這類小型錐尾適合第一次養，但要每天花時間陪牠玩、讓牠出籠活動。金太陽沒有查到直接說適不適合新手的資料。獸醫資料說錐尾親人、愛互動，每天需要一定的關注；想要的東西得不到時，可能會咬人或尖叫', '4,5', MINE.CONURE_OK),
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
      sources: [S.conure, S.vitA, S.aav, S.vg_con, S.petmdConure]
    },

    /* ---------------- 傘巴 ---------------- */
    {
      id: 'cockatoo',
      group: 'large',
      sold: true,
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
        r('life', '鳳頭鸚鵡平均 30～45 年。來源說法不同，另一份資料寫 25～45 年，大型種類可能到 70～80 年', '1,3'),
        r('pers', '非常黏人、社交需求高，也非常敏感；受威脅、興奮、生氣或想玩的時候會豎起冠羽', '1'),
        r('voice', '來源說法不同：獸醫資料說鳳頭鸚鵡尖叫時非常大聲', '4', MINE.QUIET),
        r('newbie', '來源說法不同：外部資料不建議沒有經驗的人養鳳頭鸚鵡，因為牠們很黏人，每天需要好幾小時的陪伴', '4,5', MINE.OK),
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
      sources: [S.cockatoo, S.aav, S.v_too, S.pick, S.talk]
    },

    /* ---------------- 灰鸚鵡 ---------------- */
    {
      id: 'grey',
      group: 'large',
      sold: true,
      name: '灰鸚鵡',
      members: '剛果灰・提姆尼灰',
      alias: '非洲灰鸚鵡',
      names: 'African Grey Parrot（<i>Psittacus erithacus</i>）',
      lowSource: false,
      cites: { badge: '附錄一', level: 'I',
        note: '最嚴格等級，買賣需要合法文件，購買時請向店家確認。' },
      profile: [
        r('size', '中型鸚鵡，臉部有一塊沒有羽毛的皮膚；體重約 300～400 公克', '1'),
        r('look', '剛果灰：黑色嘴、銀灰色身體、紅色尾巴；提姆尼灰：牛角色嘴、深灰色身體、暗紅色尾巴；眼睛出生前 4 個月是黑色，4 歲前會完全變成黃色', '1'),
        r('sex', '外觀一樣，看外表分不出來', '1'),
        r('life', '剛果灰平均 30～40 年。來源說法不同，也有資料寫灰鸚鵡 30～50 年、剛果灰 45～55 年', '1,3,4'),
        r('pers', '非常聰明，常能模仿各種聲音和說話；需要大量身體和腦力的刺激；如果沒有特別注意，很容易只親近一個人', '1'),
        r('voice', '不會尖叫，但會發出低吼聲；很會模仿說話', '3', MINE.QUIET),
        r('newbie', '來源說法不同：外部資料認為灰鸚鵡需要很多時間和關注，只適合養鳥經驗豐富、有耐心、時間充足的人', '3,5', MINE.GREY_OK),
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
      sources: [S.grey, S.aav, S.pick, S.vg_grey, S.talk]
    },

    /* ---------------- 小黃帽（亞馬遜） ---------------- */
    {
      id: 'amazon',
      group: 'large',
      sold: true,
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
        r('voice', '來源說法不同：獸醫資料說可能很吵', '1', MINE.QUIET),
        r('newbie', '來源說法不同：外部資料認為亞馬遜情緒變化快，可能突然咬人，要懂得看鸚鵡的肢體語言，比較適合有經驗的飼主', '3', MINE.OK),
        r('care', '常讓牠洗澡或淋浴；站架粗約 2.5 公分；欄杆間距多數約 1.9～2.5 公分，大型種類 1.9～3.8 公分；活動量很重要，可以預防肥胖', '1'),
        r('health', '常見問題包括肥胖、脂肪肝、動脈粥狀硬化、維生素 A 缺乏引起的鼻竇炎、蛋阻塞、麴菌症、鸚鵡熱；鉛中毒時尿液可能變紅褐色', '1')
      ],
      feed: [
        r('wild', '水果、花、種子，有時也吃昆蟲', '1'),
        r('staple', STAPLE, '2', MINE.STAPLE),
        r('avoid', '全種子飲食；保健砂（不需要）', '1'),
        r('issue', '亞馬遜胃口很好，活動量少就容易變胖；飲食要多樣化，降低肥胖的機會', '1')
      ],
      sources: [S.amazon, S.aav, S.talk]
    },

    /* ---------------- 折衷鸚鵡 ---------------- */
    {
      id: 'eclectus',
      group: 'large',
      sold: true,
      name: '折衷鸚鵡',
      members: '公鳥綠色・母鳥紅色',
      names: 'Eclectus Parrot（<i>Eclectus roratus</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: 'CITES 附錄二；國際自然保護聯盟（IUCN）列為「無危」。' },
      profile: [
        r('size', '中型鸚鵡，全長約 31～37 公分；體重約 375～550 公克', '1'),
        r('sex', '鳥類世界中公母差異最明顯的例子：公鳥主要是綠色，母鳥是鮮豔的紅色，過去生物學家還以為是兩種不同的鳥', '1'),
        r('life', '平均 30～40 年，最長紀錄 50～60 年。來源說法不同，另一份資料寫 20～50 年', '1,2'),
        r('pers', '非常聰明、相對安靜；母鳥個性可能從強勢到具攻擊性，只建議有經驗的飼主飼養母鳥；公鳥有時比較膽小', '1'),
        r('voice', '相對安靜', '1'),
        r('newbie', '不是理想的新手鳥，比較適合已經有一點經驗的人；母鳥只建議有經驗的飼主', '3,1'),
        r('care', '很多書建議籠子最小 61×91×122 公分，但牠需要很多空間玩和爬，越大越好；欄杆間距約 1.9～3.8 公分；站架粗約 2.5 公分；曬不到自然光的話，考慮提供全光譜燈，降低維生素 D 缺乏的風險', '1'),
        r('health', '常見問題包括維生素 A 缺乏、拔毛、趾頭束帶症、多瘤病毒、鸚鵡喙羽症', '1')
      ],
      feed: [
        r('wild', '主要是水果、無花果、堅果、花芽和葉芽，也吃少量種子', '1'),
        r('staple', '給多樣化的飲食，包括滋養丸、全穀類、水果和蔬菜（來源未給具體百分比）', '1', MINE.STAPLE),
        r('avoid', '全種子飲食；保健砂（不需要）', '1'),
        r('issue', '維生素 A 缺乏', '1')
      ],
      sources: [S.eclectus, S.pick, S.talk]
    },

    /* ---------------- 紅色系吸蜜 ---------------- */
    {
      id: 'lory',
      group: 'small',
      sold: true,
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
        r('life', 'lorikeet 平均 15～20 年；lory 平均 20～30 年。來源說法不同，另一份資料寫 10～15 年', '1,3'),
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
      sources: [S.lory, S.aav, S.vg_lory]
    },

    /* ---------------- 凱克（飼料公司資料） ---------------- */
    {
      id: 'caique',
      group: 'large',
      sold: true,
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
        r('voice', '來源說法不同：外部資料說音量中等，比不上鳳頭鸚鵡那麼吵，但也不安靜；不以說話出名，比較擅長吹口哨和咯咯聲', '1', MINE.QUIET),
        r('newbie', '沒有查到直接說適不適合新手的資料。外部資料說牠們精力旺盛、非常愛玩，但也可能固執、愛咬', '1', MINE.OK),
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
      group: 'small',
      sold: true,
      name: '非洲鸚鵡',
      members: '塞內加爾・麥耶氏・紅腹・賈丁氏・魯佩氏・好望角',
      names: '<i>Poicephalus</i> 屬。以下以最常見的<b>塞內加爾</b>（Senegal Parrot，<i>Poicephalus senegalus</i>）為代表；麥耶氏、紅腹、賈丁氏、魯佩氏、好望角同屬',
      lowSource: true,
      cites: { badge: '附錄二', level: 'II',
        note: '六種（塞內加爾、麥耶氏、紅腹、賈丁氏、魯佩氏、好望角）都是 CITES 附錄二。' },
      profile: [
        r('size', '塞內加爾屬小型，身長約 23 公分', '1'),
        r('look', '深綠色和灰褐色為主，喉部有綠色光澤、腿部橘色、胸口黃色，嘴和腳是黑色，眼睛淡黃橘色', '1'),
        r('life', '30 年以上。來源說法不同，另一份資料寫平均 25～30 年，照顧得好可到 50 年', '1,3'),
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
      sources: [S.senegal, S.aav, S.vg_sen]
    },

    /* ---------------- 各色和尚（飼料公司資料） ---------------- */
    {
      id: 'monk',
      group: 'small',
      sold: true,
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
        r('newbie', '外部資料也認為很適合新手，好照顧、學得快；但叫聲不小，太常獨處會沮喪、焦躁', '3,1', MINE.OK),
        r('care', '非常愛啃，會破壞家具，要給大量可以啃的玩具和安全的樹枝', '1'),
        r('health', '最常見的問題是拔毛，以及脂肪肝（和高油脂飲食，也就是以種子為主的飲食有關）', '1')
      ],
      feed: [
        r('staple', '以滋養丸為主，搭配新鮮蔬果和健康的人類食物（來源未給具體百分比）', '1,2', MINE.STAPLE),
        r('avoid', '以種子為主的高油脂飲食', '1'),
        r('issue', '脂肪肝', '1')
      ],
      sources: [S.quaker, S.aav, S.talk]
    },

    /* ---------------- 鷹頭鸚鵡（飼料公司資料） ---------------- */
    {
      id: 'hawk',
      group: 'large',
      sold: true,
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
    },

    /* ================= 2026-12-27 新增：還沒確認店裡賣過，標「照顧資料」。確認後在該鳥種加 sold: true ================= */
    {
      id: 'cockatiel',
      group: 'small',
      name: '玄鳳鸚鵡',
      members: '雞尾鸚鵡',
      names: 'Cockatiel（<i>Nymphicus hollandicus</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '玄鳳鸚鵡沒有列入 CITES 附錄（鸚鵡目的四種例外之一）。' },
      profile: [
        r('size', '全長約 32 公分，體重約 80～95 公克', '1'),
        r('look', '頭上有冠羽、尾巴長；原生色是灰身、黃臉、橘色腮紅，另有黃化、珍珠、派特、肉桂等顏色', '1'),
        r('sex', '原生色成鳥：公鳥臉部鮮黃、腮紅鮮橘，尾羽下面是素灰色；母鳥顏色較淡，尾羽下面有細橫紋。幼鳥都像母鳥，約 9～12 個月換羽後才分得出來', '1'),
        r('life', '約 10～14 年，最長紀錄 24 年。來源說法不同，另一份資料寫最長約 20 年', '1,4'),
        r('pers', '溫和、親人；喜歡站在人身上，多半不喜歡被整隻握住', '1,2'),
        r('voice', '大致安靜，很會吹口哨；說話能力有限，公鳥通常比母鳥會說', '1'),
        r('newbie', '很適合當家裡的第一隻鳥', '1'),
        r('care', '每隻至少 60×60×90 公分的籠子，欄杆間距約 1.3 公分以下；每天出籠，給可以啃的安全玩具', '1,2'),
        r('health', '母鳥容易一直下蛋，會消耗鈣質，也可能卡蛋，卡蛋要馬上看獸醫；呼吸道敏感，遠離不沾鍋、蠟燭、芳香劑和噴霧', '2')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，蔬菜水果不超過 20～25%，種子當零食', '3,1'),
        r('avoid', '酪梨、洋蔥、大蒜、巧克力、咖啡因、酒精；不需要保健砂', '2,3')
      ],
      sources: [S.v_tiel, S.p_tiel, S.vf_tiel, S.pick]
    },

    {
      id: 'budgie',
      group: 'small',
      name: '虎皮鸚鵡',
      members: '嬌鳳',
      names: 'Budgie／Budgerigar（<i>Melopsittacus undulatus</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '虎皮鸚鵡沒有列入 CITES 附錄（鸚鵡目的四種例外之一）。' },
      profile: [
        r('size', '全長約 18～19 公分，體重約 28～34 公克，大型品系 34～45 公克', '1'),
        r('look', '原生色是綠身黃臉、黑黃相間的條紋；人工培育有黃、藍、灰、白等很多顏色', '1'),
        r('sex', '看鼻孔周圍的蠟膜：成熟公鳥通常是藍色，母鳥是粉紅或棕色；有些顏色品系不準，幼鳥也很難分', '1'),
        r('life', '約 6～10 年。來源說法不同，也有資料寫 5～10 年，或照顧得好可以到 10～12 年', '1,3,2'),
        r('pers', '活潑好奇、溫和親人，很喜歡同伴', '1'),
        r('voice', '愛吹口哨、嘰嘰喳喳；可以學很多字，但咬字沒有大型鸚鵡清楚，公鳥通常比較會說', '1'),
        r('newbie', '很適合有小孩的家庭，也容易手養馴熟', '2'),
        r('care', '每隻至少約 31×61×61 公分的籠子，越大越好；欄杆間距約 1.3 公分以下', '1,2'),
        r('others', '可以單養、成對或成群；新鳥要先慢慢認識，不要直接放進同一籠', '2')
      ],
      feed: [
        r('staple', '滋養丸至少三分之二，其餘是蔬菜、水果和很少量的種子', '1'),
        r('avoid', '酪梨、水果籽、巧克力、咖啡因、酒精、太鹹或太油的零食；不需要保健砂', '2')
      ],
      sources: [S.v_bud, S.p_bud, S.pick]
    },

    {
      id: 'lovebird',
      group: 'small',
      name: '牡丹鸚鵡',
      members: '愛情鳥',
      names: 'Lovebird（<i>Agapornis</i> 屬，最常見的是桃面牡丹 <i>Agapornis roseicollis</i>）',
      lowSource: false,
      cites: { badge: '桃面未列入，其他附錄二', level: 'mix',
        note: '桃面牡丹沒有列入 CITES 附錄（鸚鵡目的四種例外之一）；其他種類的牡丹是附錄二。' },
      profile: [
        r('size', '全長約 13～16.5 公分，體重約 40～60 公克，依種類不同', '1'),
        r('look', '多半是綠色為主；桃面、費氏、黃領黑頭等種類的頭部顏色不同，也有很多人工培育的顏色', '1'),
        r('sex', '外表看不出公母，要驗血才能確定', '1'),
        r('life', '約 10～15 年，最長約 20 年', '1'),
        r('pers', '好奇、愛玩，喜歡躲在紙張下面或口袋裡；害怕或受威脅時會很有地盤性、會攻擊', '1'),
        r('voice', '常常嘰嘰喳喳，不太會說話', '1'),
        r('others', '兩隻一起養時，常常彼此感情比跟人更好；會追比牠大的鳥，甚至貓狗，要分開', '1'),
        r('care', '至少約 60×60×90 公分的籠子；給紙張、軟木和安全玩具啃', '1')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，其餘是蔬菜和少量水果', '2'),
        r('avoid', '酪梨、洋蔥；不需要保健砂', '2')
      ],
      sources: [S.v_love, S.vf_love]
    },

    {
      id: 'parrotlet',
      group: 'small',
      name: '太平洋鸚鵡',
      members: '口袋鸚鵡',
      names: 'Pacific Parrotlet（<i>Forpus coelestis</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '太平洋鸚鵡是 CITES 附錄二。' },
      profile: [
        r('size', '全長約 13 公分，體重約 30 公克，是最小的寵物鸚鵡', '1'),
        r('look', '原生色是綠色、尾巴短；另有藍、黃、白等顏色', '2'),
        r('sex', '公鳥眼睛後面、背和翅膀有深藍色；母鳥沒有藍色，或只有較淡的顏色', '2'),
        r('life', '來源說法不同：一份寫平均約 8～12 年，也有活到二十幾年的；另一份寫 15～20 年', '2,1'),
        r('pers', '體型小但個性像大型鸚鵡，好奇、膽大、有主見；常常互動會很親人，互動不夠可能會咬人、脾氣不好', '2'),
        r('voice', '不會太吵，住公寓也可以；能學幾個字', '2'),
        r('newbie', '可以當第一隻鳥，適合家裡小孩已上小學或更大的家庭', '2'),
        r('others', '有地盤性，不要和其他種類的鳥同籠；對貓狗也可能有攻擊性，要隔開', '2,1'),
        r('care', '欄杆間距約 0.6 公分；體型小，出籠時要全程看著，以免被踩到或卡住', '2')
      ],
      feed: [
        r('staple', '適合大小的滋養丸為主，加少量切碎的蔬菜水果；種子只能偶爾給', '2'),
        r('avoid', '含糖、油炸食物、垃圾食物、巧克力', '1')
      ],
      sources: [S.w_let, S.p_let]
    },

    {
      id: 'linnie',
      group: 'small',
      name: '橫斑鸚鵡',
      members: 'Lineolated Parakeet',
      names: 'Lineolated Parakeet／Barred Parakeet／Linnie（<i>Bolborhynchus lineola</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '橫斑鸚鵡是 CITES 附錄二。' },
      profile: [
        r('size', '全長約 16 公分，體重約 42～52 公克', '1'),
        r('look', '綠色為主，背上有黑色橫紋；人工培育有很多顏色', '1'),
        r('sex', '母鳥背上的黑色橫紋比公鳥細', '1'),
        r('life', '15 年以上', '1'),
        r('voice', '叫聲輕柔，但傳得遠', '1'),
        r('care', '喜歡攀爬，多放站架、鞦韆、繩子和梯子；給淺水盆洗澡；飼養空間長度至少約 1.2 公尺', '1')
      ],
      feed: [
        r('staple', '小型種子、綠葉菜、結穗的草、蛋類副食和完整滋養丸（來源未給具體百分比）', '1'),
        r('avoid', '葵花子要限量', '1')
      ],
      sources: [S.t_lin]
    },

    {
      id: 'bourke',
      group: 'small',
      name: '秋草鸚鵡',
      members: '伯克氏鸚鵡',
      names: 'Bourke’s Parakeet（<i>Neopsephotus bourkii</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '秋草鸚鵡是 CITES 附錄二。' },
      profile: [
        r('size', '全長約 18～23 公分，體重約 42～49 公克', '1'),
        r('look', '背部棕色，胸腹粉紅色，翅膀和尾巴有藍色', '1,2'),
        r('sex', '公鳥額頭有藍色；母鳥整體顏色較淡', '2'),
        r('life', '來源說法不同：一份寫約 12 年，另一份寫人工飼養約 5～8 年', '2,1'),
        r('pers', '安靜、溫馴', '1'),
        r('voice', '輕柔的啾啾聲，比虎皮更小聲', '1,2'),
        r('care', '喜歡飛，飼養空間要長，室內吊籠長度建議至少約 1.8 公尺；給樹枝和洗澡的地方', '2')
      ],
      feed: [
        r('wild', '草籽、野草和相思樹的種子、嫩芽；清晨和黃昏覓食', '1'),
        r('staple', '小型種子、綠葉菜、結穗的草、水果、蛋類副食和完整飼料（來源未給具體百分比）', '2'),
        r('avoid', '葵花子要限量', '2')
      ],
      sources: [S.a_bou, S.t_bou]
    },

    {
      id: 'ringneck',
      group: 'large',
      name: '環頸鸚鵡',
      members: '月輪',
      names: 'Indian Ringneck／Rose-ringed Parakeet（<i>Psittacula krameri</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '環頸鸚鵡沒有列入 CITES 附錄（鸚鵡目的四種例外之一）。' },
      profile: [
        r('size', '全長約 40 公分，包含很長的尾巴', '1'),
        r('sex', '多數公鳥脖子上有一圈黑線', '2'),
        r('life', '約 25～30 年。來源說法不同，另一份資料寫最長約 20 年', '1,2,3'),
        r('pers', '聰明、活潑、需要同伴；也比較獨立，不一定隨時想和人互動', '2,1'),
        r('voice', '很會說話，但可能相當吵，養之前要想一下家裡適不適合', '2'),
        r('newbie', '可能不是理想的第一隻鳥：有時比較固執，叫聲也不小', '4'),
        r('care', '尾巴長，籠子要比同體型的鳥更大，至少約 61×61×91 公分，欄杆間距約 1.9 公分以下；每天要有人看著出籠活動', '1,2'),
        r('mood', '可能會咬人，平常要每天溫和地互動；給覓食玩具，避免無聊', '2'),
        r('health', '什麼都愛啃，要避開含鉛、鋅的金屬，以免中毒', '2')
      ],
      feed: [
        r('staple', '滋養丸約 60～70%，每天給蔬菜水果，種子當零食', '1'),
        r('avoid', '酪梨、巧克力、洋蔥、大蒜、大黃', '2')
      ],
      sources: [S.c_ring, S.s_ring, S.pick, S.talk]
    },

    {
      id: 'cockatoo-blue-eyed',
      group: 'large',
      name: '藍眼巴丹',
      members: 'Blue-eyed Cockatoo',
      names: 'Blue-eyed Cockatoo（<i>Cacatua ophthalmica</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '藍眼巴丹是 CITES 附錄二。' },
      profile: [
        r('size', '全長約 50 公分，體重約 500～570 公克', '1'),
        r('look', '白色，冠羽往後彎、帶一些黃色；眼睛周圍一圈亮藍色', '1'),
        r('sex', '公鳥眼睛深棕色，母鳥紅棕色；幼鳥是灰色', '1'),
        r('life', '約 40～50 年。來源說法不同，另一份資料寫鳳頭鸚鵡 25～45 年，大型種類可能到 70～80 年', '1,2'),
        r('voice', '叫聲大、帶鼻音', '1'),
        r('newbie', '巴丹類需要大量照顧和陪伴，咬力強，不適合有幼兒的家庭；沒有經驗的人不建議養', '2,4'),
        r('care', '需要很多陪伴和籠外時間；愛啃，要一直有安全的木頭、紙板玩具，不然會咬家具', '2'),
        r('health', '羽粉很多，不建議呼吸道過敏的人養；每天噴水或淋浴可以減少粉塵', '2'),
        r('mood', '缺少關注時容易大叫、破壞東西，也可能啄自己的羽毛；摸頭就好，不要摸身體，以免刺激發情', '2')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，每天給適量蔬菜，水果和種子當零食', '3,2'),
        r('avoid', '酪梨、洋蔥不能給；不需要保健砂', '3')
      ],
      sources: [S.t_blue, S.v_too, S.vf_too, S.pick]
    },

    {
      id: 'cockatoo-moluccan',
      group: 'large',
      name: '朱冠巴丹',
      members: '摩鹿加巴丹・鮭色鳳頭鸚鵡',
      names: 'Moluccan／Salmon-crested Cockatoo（<i>Cacatua moluccensis</i>）',
      lowSource: false,
      cites: { badge: '附錄一', level: 'I',
        note: '朱冠巴丹（<i>Cacatua moluccensis</i>）是 CITES 附錄一，也就是管制最嚴格的等級。' },
      profile: [
        r('size', '全長約 40～50 公分，體重約 775～935 公克', '1'),
        r('look', '柔和的淺桃色，冠羽是深桃紅色', '1'),
        r('sex', '公鳥眼睛黑色，母鳥深棕色', '1'),
        r('life', '約 40～60 年。來源說法不同，另一份資料寫鳳頭鸚鵡 25～45 年，大型種類可能到 70～80 年', '1,2'),
        r('pers', '通常溫和黏人，會特別親近一兩位家人', '2'),
        r('voice', '可能非常大聲，傍晚最愛叫', '2,1'),
        r('newbie', '巴丹類需要大量照顧和陪伴，咬力強，不適合有幼兒的家庭；沒有經驗的人不建議養', '2,4'),
        r('care', '需要很多陪伴和籠外時間；愛啃，要一直有安全的木頭、紙板玩具，不然會咬家具', '2'),
        r('health', '羽粉很多，不建議呼吸道過敏的人養；每天噴水或淋浴可以減少粉塵', '2'),
        r('mood', '缺少關注時容易大叫、破壞東西，也可能啄自己的羽毛；摸頭就好，不要摸身體，以免刺激發情', '2')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，每天給適量蔬菜，水果和種子當零食', '3,2'),
        r('avoid', '酪梨、洋蔥不能給；不需要保健砂', '3')
      ],
      sources: [S.t_mol, S.v_too, S.vf_too, S.pick]
    },

    {
      id: 'cockatoo-lesser-sulphur',
      group: 'large',
      name: '小葵花巴丹',
      members: '小葵',
      names: 'Lesser Sulphur-crested／Yellow-crested Cockatoo（<i>Cacatua sulphurea</i>）',
      lowSource: false,
      cites: { badge: '附錄一', level: 'I',
        note: '小葵花巴丹（<i>Cacatua sulphurea</i>）是 CITES 附錄一，也就是管制最嚴格的等級。' },
      profile: [
        r('size', '全長約 33 公分，體重約 308～380 公克', '1'),
        r('look', '白色，冠羽和耳羽是黃色', '1'),
        r('sex', '公鳥眼睛深棕色，母鳥紅棕色；幼鳥是淺灰色', '1'),
        r('life', '約 40～60 年。來源說法不同，另一份資料寫鳳頭鸚鵡 25～45 年', '1,2'),
        r('pers', '比較容易緊張，非常好動', '2'),
        r('voice', '叫聲刺耳，但比大葵花小一些', '1'),
        r('newbie', '巴丹類需要大量照顧和陪伴，咬力強，不適合有幼兒的家庭；沒有經驗的人不建議養', '2,4'),
        r('care', '需要很多陪伴和籠外時間；愛啃，要一直有安全的木頭、紙板玩具，不然會咬家具', '2'),
        r('health', '羽粉很多，不建議呼吸道過敏的人養；每天噴水或淋浴可以減少粉塵', '2'),
        r('mood', '缺少關注時容易大叫、破壞東西，也可能啄自己的羽毛；摸頭就好，不要摸身體，以免刺激發情', '2')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，每天給適量蔬菜，水果和種子當零食', '3,2'),
        r('avoid', '酪梨、洋蔥不能給；不需要保健砂', '3')
      ],
      sources: [S.t_sul, S.v_too, S.vf_too, S.pick]
    },

    {
      id: 'cockatoo-goffin',
      group: 'large',
      name: '戈芬巴丹',
      members: '戈芬氏鳳頭鸚鵡',
      names: 'Goffin’s Cockatoo／Tanimbar Corella（<i>Cacatua goffiniana</i>）',
      lowSource: false,
      cites: { badge: '附錄一', level: 'I',
        note: '戈芬巴丹（<i>Cacatua goffiniana</i>）是 CITES 附錄一，也就是管制最嚴格的等級。' },
      profile: [
        r('size', '全長約 32 公分，體重約 300 公克', '1'),
        r('look', '小型白色巴丹，嘴巴和眼睛之間帶粉紅色', '1'),
        r('sex', '公鳥眼睛棕黑色，母鳥偏紅色', '1'),
        r('life', '40 年以上。來源說法不同，另一份資料寫鳳頭鸚鵡 25～45 年', '1,2'),
        r('pers', '比較容易緊張，非常好動', '2'),
        r('voice', '叫聲大而尖', '1'),
        r('newbie', '巴丹類需要大量照顧和陪伴，咬力強，不適合有幼兒的家庭；沒有經驗的人不建議養', '2,4'),
        r('care', '需要很多陪伴和籠外時間；愛啃，要一直有安全的木頭、紙板玩具，不然會咬家具', '2'),
        r('health', '羽粉很多，不建議呼吸道過敏的人養；每天噴水或淋浴可以減少粉塵', '2'),
        r('mood', '缺少關注時容易大叫、破壞東西，也可能啄自己的羽毛；摸頭就好，不要摸身體，以免刺激發情', '2')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，每天給適量蔬菜，水果和種子當零食', '3,2'),
        r('avoid', '酪梨、洋蔥不能給；不需要保健砂', '3')
      ],
      sources: [S.t_gof, S.v_too, S.vf_too, S.pick]
    },

    {
      id: 'java',
      group: 'finch',
      name: '文鳥',
      members: '爪哇禾雀',
      names: 'Java Sparrow／Java Finch（<i>Padda oryzivora</i>，也寫作 <i>Lonchura oryzivora</i>）',
      lowSource: false,
      cites: { badge: '附錄二', level: 'II',
        note: '文鳥是 CITES 附錄二。' },
      profile: [
        r('size', '全長約 14～17 公分，體重約 22～28 公克', '1'),
        r('look', '灰身、黑頭、白頰、粉紅腹部，嘴巴偏紅；人工培育有白、銀、淺褐等顏色', '2,3'),
        r('sex', '公母外表很像，體型、眼圈和嘴巴只有些微差異，不容易分辨；只有公鳥會唱歌', '4'),
        r('life', '來源說法不同：一份寫約 8～10 年，也有動物園寫 15 年', '2,5'),
        r('pers', '喜歡群居；從小由人手養的文鳥可以很親人', '2,4,3'),
        r('voice', '雀鳥平常安靜，叫聲悅耳', '6'),
        r('care', '兩隻以上一起養比較好；籠子要長不要高，一對至少約 61×36×46 公分，欄杆間距約 1 公分以下；放在安靜的地方；不要剪羽', '7')
      ],
      feed: [
        r('wild', '主要吃米和其他種子，偶爾吃昆蟲', '2'),
        r('staple', '滋養丸至少 70%，蔬菜水果約 20%，種子只佔一小部分；每隻每天的種子以 1 平茶匙為上限', '8'),
        r('extra', '繁殖和下蛋期間需要較多蛋白質，可以少量給蛋粉或熟蛋；下蛋時要補鈣', '7,8'),
        r('avoid', '酪梨、洋蔥、巧克力、咖啡因、酒精、太鹹的食物', '8'),
        r('grit', '獸醫資料的看法不同。一種認為牠們會剝殼吃種子，不需要保健砂，吃太多可能阻塞腸胃；另一種建議提供磨碎的牡蠣殼砂補充鈣質，下蛋期間尤其需要。給之前請先問鳥醫', '8,7,9,10')
      ],
      sources: [S.c_java, S.b_java, S.k_java, S.h_java, S.e_java, S.v_fin, S.p_fin, S.vf_fin, S.aav, S.msd]
    },

    {
      id: 'canary',
      group: 'finch',
      name: '金絲雀',
      members: 'Canary',
      names: 'Canary（<i>Serinus canaria</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '金絲雀沒有列入 CITES 附錄。' },
      profile: [
        r('size', '全長約 13～14 公分，體重約 20～23 公克', '1'),
        r('look', '有黃、橘、紅、白、棕等五十多種顏色組合', '1'),
        r('sex', '外表很像，公鳥通常比較會唱；要確定可以請獸醫驗血', '1'),
        r('life', '約 6～10 年，最長紀錄 20 年', '1'),
        r('voice', '以歌聲出名，不會太大聲；換羽、有壓力、生病或剛換環境時可能不唱', '1,2'),
        r('pers', '個性溫和，喜歡自己的空間，不喜歡被握在手裡', '1,2'),
        r('newbie', '適合剛開始養鳥的人', '2'),
        r('others', '建議一隻一籠；公鳥不要放一起，會打架', '2'),
        r('care', '單隻至少約 31×31×61 公分的籠子，長一點比較好飛；要定期剪趾甲，不要剪羽', '1,2'),
        r('health', '很會隱藏不舒服，叫聲、糞便或活動力改變就要儘快看獸醫', '1')
      ],
      feed: [
        r('staple', '滋養丸約 75～80%，切碎的蔬菜水果約 20～25%，種子很少量', '3,1'),
        r('avoid', '酪梨、水果籽、巧克力、咖啡因、酒精', '2'),
        r('grit', '獸醫資料的看法不同。一種認為牠們會剝殼吃種子，不需要保健砂，吃太多可能阻塞腸胃；另一種建議提供磨碎的牡蠣殼砂補充鈣質，下蛋期間尤其需要。給之前請先問鳥醫', '3,2,4,5')
      ],
      sources: [S.v_can, S.p_can, S.vf_can, S.aav, S.msd]
    },

    {
      id: 'gouldian',
      group: 'finch',
      name: '胡錦鳥',
      members: '七彩文鳥',
      names: 'Gouldian Finch（<i>Chloebia gouldiae</i>，也寫作 <i>Erythrura gouldiae</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '胡錦鳥沒有列入 CITES 附錄。' },
      profile: [
        r('size', '全長約 14～15 公分，體重約 14 公克', '1,2'),
        r('look', '背部綠色、胸部紫色、腹部黃色；頭部有黑、紅、黃三種，黑頭最常見、黃頭最少', '2,1'),
        r('sex', '公鳥胸部是鮮豔的紫色，母鳥較淡；幼鳥是灰綠色，換上成鳥羽毛後就看得出來', '1'),
        r('life', '約 5 年；雀鳥一般約 5～10 年，依種類不同', '1,3'),
        r('pers', '很喜歡群居；雀鳥多半膽小，不喜歡被抓', '1,4,3'),
        r('voice', '只有公鳥會唱歌；雀鳥平常安靜，叫聲悅耳', '1,4'),
        r('care', '兩隻以上一起養比較好；籠子要長不要高，一對至少約 61×36×46 公分，欄杆間距約 1 公分以下；放在安靜的地方；不要剪羽', '3')
      ],
      feed: [
        r('wild', '以草籽為主，雨季時高粱屬的種子很重要', '1'),
        r('staple', '滋養丸至少 70%，蔬菜水果約 20%，種子只佔一小部分；每隻每天的種子以 1 平茶匙為上限', '5'),
        r('extra', '繁殖和下蛋期間需要較多蛋白質，可以少量給蛋粉或熟蛋；下蛋時要補鈣', '3,5'),
        r('avoid', '酪梨、洋蔥、巧克力、咖啡因、酒精、太鹹的食物', '5'),
        r('grit', '獸醫資料的看法不同。一種認為牠們會剝殼吃種子，不需要保健砂，吃太多可能阻塞腸胃；另一種建議提供磨碎的牡蠣殼砂補充鈣質，下蛋期間尤其需要。給之前請先問鳥醫', '5,3,6,7')
      ],
      sources: [S.s_gou, S.w_gou, S.p_fin, S.v_fin, S.vf_fin, S.aav, S.msd]
    },

    {
      id: 'zebra-finch',
      group: 'finch',
      name: '斑胸草雀',
      members: '珍珠鳥・錦花鳥',
      names: 'Zebra Finch（<i>Taeniopygia guttata</i>）',
      lowSource: false,
      cites: { badge: '未列入', level: '',
        note: '斑胸草雀沒有列入 CITES 附錄。' },
      profile: [
        r('size', '全長約 10～11 公分，體重約 12 公克', '1'),
        r('sex', '公鳥臉頰有橘色斑、嘴巴紅色；母鳥大致是灰色、嘴巴橘色；幼鳥嘴巴是黑色', '1'),
        r('life', '圈養約 5～7 年', '1'),
        r('pers', '很喜歡群居；手養的可以學會站在手指上，但不喜歡被握住', '1,2'),
        r('voice', '只有公鳥會唱歌，每隻的歌聲都不同；母鳥也會叫', '1'),
        r('care', '兩隻以上一起養比較好；籠子要長不要高，一對至少約 61×36×46 公分，欄杆間距約 1 公分以下；放在安靜的地方；不要剪羽', '2')
      ],
      feed: [
        r('wild', '以種子為主，也吃水果、蔬菜和昆蟲', '1'),
        r('staple', '滋養丸至少 70%，蔬菜水果約 20%，種子只佔一小部分；每隻每天的種子以 1 平茶匙為上限', '3'),
        r('extra', '繁殖和下蛋期間需要較多蛋白質，可以少量給蛋粉或熟蛋；下蛋時要補鈣', '2,3'),
        r('avoid', '酪梨、洋蔥、巧克力、咖啡因、酒精、太鹹的食物', '3'),
        r('grit', '獸醫資料的看法不同。一種認為牠們會剝殼吃種子，不需要保健砂，吃太多可能阻塞腸胃；另一種建議提供磨碎的牡蠣殼砂補充鈣質，下蛋期間尤其需要。給之前請先問鳥醫', '3,2,4,5')
      ],
      sources: [S.a_zeb, S.p_fin, S.vf_fin, S.aav, S.msd]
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
  hawk: { file: 'hawk.jpg', pos: 'center', w: 600, h: 450, alt: "豎起扇形羽毛的鷹頭鸚鵡", author: "frank wouters", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Deroptyus_accipitrinus_-head-3.jpg' },
  'cockatiel': { file: 'cockatiel.jpg', pos: 'center', w: 600, h: 450, alt: "站在枝頭的公玄鳳鸚鵡", author: "Ganatron – paulweberphoto.com", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Cockatiel_3.jpg' },
  'budgie': { file: 'budgie.jpg', pos: 'center', w: 600, h: 413, alt: "兩隻綠身黃臉的虎皮鸚鵡", author: "H. Zell", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Melopsittacus_undulatus_-_Vogelpark_Steinen_02.jpg' },
  'lovebird': { file: 'lovebird.jpg', pos: 'center', w: 600, h: 450, alt: "桃面牡丹鸚鵡", author: "Charles J. Sharp", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Rosy-faced_lovebird_(Agapornis_roseicollis_roseicollis).jpg' },
  'parrotlet': { file: 'parrotlet.jpg', pos: 'center', w: 600, h: 450, alt: "公的太平洋鸚鵡，翅膀有深藍色", author: "Jhwodchuck at English Wikipedia", license: '公有領域', licenseUrl: 'https://commons.wikimedia.org/wiki/File:Forpus_coelestis_-_male_pet.jpg', page: 'https://commons.wikimedia.org/wiki/File:Forpus_coelestis_-_male_pet.jpg' },
  'linnie': { file: 'linnie.jpg', pos: 'center', w: 600, h: 388, alt: "橫斑鸚鵡", author: "Timo Helgert", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Bolborhynchus_lineola_-captive-8a.jpg' },
  'bourke': { file: 'bourke.jpg', pos: 'center', w: 600, h: 452, alt: "站在樹枝上的秋草鸚鵡", author: "Dan Armbrust", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Neopsephotus_bourkii_6383.jpg' },
  'ringneck': { file: 'ringneck.jpg', pos: 'center', w: 600, h: 450, alt: "脖子有一圈線的公環頸鸚鵡", author: "Charles J. Sharp", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Rose-ringed_parakeet_(Psittacula_krameri_borealis)_male_Jaipur_2.jpg' },
  'cockatoo-blue-eyed': { file: 'cockatoo-blue-eyed.jpg', pos: 'center', w: 600, h: 402, alt: "藍眼巴丹，眼睛周圍一圈藍色", author: "Tobias", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Cacatua_ophthalmica_-Vogelpark_Walsrode_-upper_body-8a.jpg' },
  'cockatoo-moluccan': { file: 'cockatoo-moluccan.jpg', pos: 'center', w: 600, h: 434, alt: "豎起桃紅色冠羽、張開翅膀的朱冠巴丹", author: "Len Charnoff from Sherwood, Oregon, US", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Cacatua_moluccensis_excited.jpg' },
  'cockatoo-lesser-sulphur': { file: 'cockatoo-lesser-sulphur.jpg', pos: 'center', w: 600, h: 455, alt: "站在枝頭的小葵花巴丹", author: "Christoph Moning", license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', page: 'https://commons.wikimedia.org/wiki/File:Cacatua_sulphurea_107996448.jpg' },
  'cockatoo-goffin': { file: 'cockatoo-goffin.jpg', pos: 'center', w: 600, h: 452, alt: "戈芬巴丹正面半身照", author: "Lee from Washington State, USA", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', page: 'https://commons.wikimedia.org/wiki/File:Cacatua_goffiniana_-pet_-upper_body-8a.jpg' },
  'java': { file: 'java.jpg', pos: 'center', w: 600, h: 450, alt: "站在樹枝上的文鳥", author: "lwolfartist", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Java_sparrow_condo_in_kihei_7.10.24_DSC_7839-topaz-denoiseraw.jpg' },
  'canary': { file: 'canary.jpg', pos: 'center', w: 600, h: 450, alt: "橘黃色的金絲雀", author: "Yavor Momchilov Uzunov", license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', page: 'https://commons.wikimedia.org/wiki/File:2_canaries_(serinus_canaria).jpg' },
  'gouldian': { file: 'gouldian.jpg', pos: 'center', w: 600, h: 450, alt: "紅頭的胡錦鳥", author: "Nick Hobgood", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', page: 'https://commons.wikimedia.org/wiki/File:Erythrura_gouldiae.jpg' },
  'zebra-finch': { file: 'zebra-finch.jpg', pos: 'center', w: 600, h: 455, alt: "公的斑胸草雀，臉頰有橘色斑", author: "Peripitus", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', page: 'https://commons.wikimedia.org/wiki/File:Taeniopygia_guttata_-_profile_-_dundee_wildlife_park.jpg' }
};
