/* =========================================================
   care-articles.js：「養鳥知識」的文章清單（標題、分類、用到哪幾題、圖片、日期）
   內文不在這裡，在 care-topics.js。改了任何一邊之後執行 node tools/build-articles.js 重新產生 care/ 裡的頁面

   - slug：網址，care/<slug>.html。上線後不要改，舊連結才不會失效
   - cat：分類，對應 care-topics.js 的主題 id
   - from：用到的題目，'主題/第幾題'（從 0 開始，group 也算一格）。兩題以上時，原本的題目會變成文章裡的小標題
   - refs：參考來源，'主題/第幾個來源'。faq 不用填，會依內文的〔A〕自動帶入，每篇都重新從 A 開始編號
   - photo：店內照片；species：借用鳥種照片（care-data.js 的 CARE_PHOTOS，會自動標示作者和授權）；都沒有就用 icon
   - updated：最後整理日期，內文有改才更新
   ========================================================= */
window.CARE_ARTICLES = [
  { slug: 'before-you-start', cat: 'beginner', title: '養鳥前要先想清楚什麼？鳥可以活多久？', from: ['beginner/0', 'faq/0'], refs: ['beginner/0', 'beginner/4'], icon: 'clock', updated: '2026-12-27' },
  { slug: 'cage', cat: 'beginner', title: '鳥籠要怎麼挑？可以放廚房或窗邊嗎？', from: ['beginner/1', 'beginner/2'], refs: ['beginner/1'], photo: { file: 'photos/shop/supplies/cages', w: 900, h: 1200, alt: '層架上擺著不鏽鋼外出籠、各種尺寸的鳥籠和巢箱' }, updated: '2026-12-13' },
  { slug: 'first-days', cat: 'beginner', title: '新鳥帶回家前後要做什麼？', from: ['beginner/3'], refs: ['beginner/2', 'beginner/3'], icon: 'home', updated: '2026-12-13' },

  { slug: 'daily-menu', cat: 'feed', title: '鸚鵡每天要吃什麼？只吃種子可以嗎？', from: ['feed/0', 'feed/1'], refs: ['feed/0', 'feed/1'], photo: { file: 'photos/shop/supplies/feed-homeijan', w: 900, h: 1200, alt: '店內貨架上整排的合美健鸚鵡飼料' }, updated: '2026-12-13' },
  { slug: 'pellets', cat: 'feed', title: '滋養丸是什麼？怎麼幫鳥換飼料？', from: ['feed/2'], refs: ['feed/1'], icon: 'bowl', updated: '2026-12-13' },
  { slug: 'vegetables', cat: 'feed', title: '鳥可以吃哪些蔬菜水果？', from: ['feed/3'], refs: ['feed/1'], icon: 'leaf', updated: '2026-12-13' },
  { slug: 'unsafe-food', cat: 'feed', title: '鳥不能吃什麼？', from: ['feed/4'], refs: ['feed/1'], icon: 'ban', updated: '2026-12-27' },
  { slug: 'supplements', cat: 'feed', title: '保健砂、墨魚骨、鹽磚、維生素要給嗎？', from: ['feed/5'], refs: ['feed/1', 'feed/2', 'feed/3', 'feed/4'], icon: 'jar', updated: '2026-12-27' },

  { slug: 'daily-care', cat: 'daily', title: '每天要幫鳥做哪些事？', from: ['daily/0'], refs: ['daily/0'], icon: 'check', updated: '2026-12-13' },
  { slug: 'play', cat: 'daily', title: '鳥在家很無聊怎麼辦？要怎麼運動？', from: ['daily/2', 'daily/1'], refs: ['daily/2', 'daily/1', 'daily/3'], photo: { file: 'photos/shop/supplies/toys', w: 798, h: 722, alt: '洞洞板牆上掛滿鳥玩具、啃咬玩具和鞦韆' }, updated: '2026-12-13' },
  { slug: 'warm-sun-bath', cat: 'daily', title: '天冷怎麼保暖？鳥要曬太陽、洗澡嗎？', from: ['daily/3', 'faq/8', 'faq/9'], refs: ['daily/1'], icon: 'sun', updated: '2026-12-13' },

  { slug: 'sick-signs', cat: 'health', title: '鳥生病有哪些徵兆？什麼時候要看醫生？', from: ['health/0', 'health/1'], refs: ['health/0', 'health/1'], icon: 'heart', updated: '2026-12-13' },
  { slug: 'weight', cat: 'health', title: '鳥變瘦看得出來嗎？為什麼要量體重？', from: ['health/2'], refs: ['health/1'], icon: 'scale', updated: '2026-12-13' },
  { slug: 'before-the-vet', cat: 'health', title: '帶鳥看醫生前，可以先做什麼？', from: ['health/3'], refs: ['health/2', 'health/3'], icon: 'cross', updated: '2026-12-13' },

  { slug: 'first-bird', cat: 'faq', title: '第一隻鳥要怎麼挑？去哪裡買？', from: ['faq/4', 'faq/2', 'faq/3'], refs: [], photo: { file: 'photos/shop/about/bird-room', w: 900, h: 1200, alt: '鳥舍走道兩側整齊排列的鳥籠' }, updated: '2026-12-27' },
  { slug: 'big-parrots', cat: 'faq', title: '新手適合養大型鸚鵡嗎？鳥都會學說話嗎？', from: ['faq/1', 'faq/5'], refs: [], species: 'macaw', updated: '2026-12-27' },
  { slug: 'two-birds-and-pets', cat: 'faq', title: '可以養兩隻嗎？家裡有貓狗怎麼辦？', from: ['faq/6', 'faq/11'], refs: [], photo: { file: 'photos/shop/about/shop-cat', w: 1041, h: 1200, alt: '趴在貓抓板上休息的虎斑白襪貓' }, updated: '2026-12-13' },
  { slug: 'wing-clipping', cat: 'faq', title: '一定要剪羽嗎？', from: ['faq/7'], refs: [], icon: 'feather', updated: '2026-12-13' },
  { slug: 'cost', cat: 'faq', title: '養鳥每個月大概要花多少錢？', from: ['faq/12'], refs: [], icon: 'coin', updated: '2026-12-13' },
  { slug: 'psittacosis', cat: 'faq', title: '鸚鵡熱要擔心嗎？', from: ['faq/13'], refs: [], icon: 'shield', updated: '2026-12-13' }
];

/* 沒有合適照片時用的圖示（自己畫的，24×24 線條） */
window.CARE_ART_ICONS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  bowl: '<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M8 8.5v.01M12 6.5v.01M16 8.5v.01M12 9.5v.01"/>',
  leaf: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15z"/><path d="M5 19l9-9"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  jar: '<path d="M7 4h10v3H7z"/><path d="M6 7h12v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 13h6"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l3 3 5-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/><path d="M7 11h3l1.5-2.5L13.500 13l1-2H17"/>',
  scale: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M6 6h12M12 6v4"/><path d="M9 15h6"/>',
  cross: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M12 10.500v6M9 13.500h6"/>',
  feather: '<path d="M19 5c-5-2-12 2-12 11l-3 4"/><path d="M19 5c2 5-3 11-12 11"/><path d="M7 16l8-8"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.500 9c-.5-1-1.500-1.500-2.500-1.500-1.500 0-2.500.8-2.500 2 0 3 5 1.500 5 4.500 0 1.300-1 2-2.500 2-1.200 0-2.200-.5-2.700-1.500M12 6v1.500M12 16v2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>'
};
