# 禾園鳥坊（Hoyuan Birds）網站

台中在地傳統鳥店的靜態網站，沒有建置流程，直接用 GitHub Pages 發佈。

- 網址：https://hoyuanbirdstw.github.io/
- Repo：`hoyuanbirdstw/hoyuanbirdstw.github.io`（public，main 分支、根目錄）
- 推到 `main` 後 Pages 會自動重新發佈，通常一兩分鐘內生效

## 網站內容規則（重要）

- **網站主要目標是引導客人加 LINE**（`https://lin.ee/Vwu8NPG`）。新增或改版內容時，優先讓客人看得到、按得到加 LINE 的入口
- 本網站只介紹禾園鳥坊的門市零售：在店鳥類、飼料用品、服務項目、養鳥知識
- 不寫門市零售以外的業務
- 不放網路購物相關的內容（清單見 CLAUDE.local.md），網站不能看起來像網路商店
- 價格、庫存一律寫「加 LINE 詢問」並連到 LINE，不寫「來店詢問」「歡迎詢問」（在店鳥類**一律不顯示價格**，每張卡片都是連到 LINE 的「價格請加 LINE 詢問」，已售出的顯示「已售出」；服務項目的寄宿價目是店家提供的，照寫）。電話資訊保留
- 「販售品牌」區塊只列店裡賣的商品品牌，用文字標籤
- 語氣客氣，不用驚嘆號，不寫說教的字眼
- 網站上沒有自動客服，不要用「小幫手」「AI」「機器人」這類字眼；右下角 `#helper` 的文字是「LINE 問我們」，其他地方寫「傳 LINE 問我們」
- 停車資訊「店門口可停約 3–4 台車」只寫在到店資訊的「停車」欄，交通方式不重複
- 上線前的關鍵字檢查清單在 `CLAUDE.local.md`（只在本機，列在 .gitignore，不上傳）

## 語言

之後一律用繁體中文（台灣用語）回答使用者。程式碼、檔名、commit message 可維持英文。

## Git 與帳號

- 這個 repo 只能用 GitHub 帳號 `hoyuanbirdstw`，使用者平常的帳號不是這個
- commit 身分只設在本機 repo（`--local`）：名字 `Hoyuan Birds`，信箱是 `hoyuanbirdstw` 的 GitHub noreply 信箱。不要改全域設定
- `gh` 同時登入了多個帳號。推送或操作 GitHub 前先用 `gh auth status` 確認，必要時 `gh auth switch --user hoyuanbirdstw`。不要登出其他帳號
- `birds/` 資料夾目前是空的，靠 `.gitkeep` 保留。放進第一張鳥的照片後可以刪掉 `.gitkeep`

## 網站結構

```
index.html   整個網站（HTML + CSS + JS 都在這一個檔案）
announce.js  最上面公告列的文字和連結（index.html、care.html 共用，換公告只改這裡）
birds.js     在店鳥類的備用清單（目前是空陣列）：Supabase 讀不到時才用，平常上架用後台 admin.html
robots.txt   允許全部，只有 Disallow: /admin.html
tools/csp-hash.js  更新三個頁面 CSP 裡 inline script 的雜湊（見下方「安全設定」）
birds/       鳥的照片（檔名用英文或數字，例如 bunchou-01.jpg）
photos/      其他照片：hero-640／1024／1600.webp（首頁主視覺，由 1920 寬原圖產生）、hero.jpg（主視覺的 jpg 備用，給不支援 webp 的瀏覽器）、logo.webp（頁首店徽，96×96，index 和 care 共用）
photos/shop/ 店家實拍照片（網站用到的都在 index.html 裡，都有 alt）
  hero/        lorikeets.mp4、lorikeets-poster.jpg（之前試過的背景影片，目前沒用，先保留）；monk-aviary.jpg（店面照片第 1 格）
  supplies/    鳥用品：分類卡片（feed-homeijan、feed-handfeeding〔補充飼料，也是店面照片第 2 格〕、nuts〔乾果類〕、toys、cages、leg-rings）；店面照片第 2～5 格（feed-handfeeding、feed-eggfood、feed-lanyashi、nest-boxes）
  about/       關於本店：storefront（也用在交通方式）、bird-room、breeding-cages、shop-cat（店裡的貓咪）、incubators（孵蛋機）和 eggs-closeup（孵蛋機翻蛋滾輪上的蛋，900×675）；兩張都以 4:3 顯示（孵蛋機原圖是直式，用 `.about-hatch img` 裁切），兩張並排在「自家孵化」那段下面（`.hatch-pics`）
photos/species/  養鳥知識頁的鳥種照片（見下方「養鳥知識頁」）；每張另有 .webp 和 -240.jpg／-240.webp 小圖（卡片縮圖、測驗結果用）
supabase-config.js   Supabase 連線設定（Project URL + Publishable key），網站和後台頁面都讀它
supabase/setup.sql   Supabase 資料庫設定（資料表、權限、照片空間），在 Supabase SQL Editor 執行
care.html            養鳥知識頁（分頁：第一次養鳥／依鳥種查詢／共通照顧須知；網址 # 對應：#quiz #before #choose、#species、#species/<id>、#beginner #feed #daily #health #faq、#faq/cost〔直接展開某一題，題目要在 care-topics.js 加 key〕）。從首頁的 9 張卡片進來時（#quiz #before #choose、#beginner #feed #daily #health #faq、#species）都直接捲到標題，停在頁首下方 12px（文章標題 `#topic-title`、第一次養鳥各段的 `.c-head`、鳥種清單 `#sp-list`，靠 scroll-margin-top 留出頁首），上方的分頁按鈕捲出畫面外沒關係；重新整理時不捲。`.c-main` 有 `min-height: 100vh`：內容是程式產生的，沒有它的話頁尾會先畫在畫面裡再被推下去（Lighthouse CLS 0.443），不要拿掉。頁面最上面的「← 回首頁」（`#c-home`，href `index.html`）：從首頁點進來的會用 `history.go()` 退回首頁原本那一區（在這頁點分頁產生的 # 瀏覽紀錄，用 `history.state.d` 記第幾筆，一次退完）；直接開網址、從別的網站來、另開分頁時照 href 連到 index.html。頁首、頁尾、CSS 是從 index.html 複製的，改 index 的共用部分時要同步改這裡；頁面右下角 #helper 的 LINE 連結也要和 index.html 一致
care-data.js         養鳥知識：鳥種資料（11 組，補資料只改這個檔；內容寫 null 的列不顯示）
care-topics.js       養鳥知識：共通照顧須知文章資料（5 個主題）
care-quiz.js         「哪種鳥適合我？」測驗的推薦資料表和計分程式（見下方「第一次養鳥」）
admin.html           後台頁面（家人用手機上架「在店鳥類」），網站上沒有連結，見下方「後台 admin.html」
admin.webmanifest    後台的 PWA 設定（名稱「禾園鳥坊後台」，加到主畫面後全螢幕）
keepalive-worker/    Cloudflare Worker：每 6 小時排程讀 Supabase，避免免費專案被暫停，見下方「保活排程」
admin-icons/         後台圖示：icon-192.png、icon-512.png、apple-touch-icon.png（由店徽產生）
photos/line-qr.png   LINE 加好友 QR Code（內容 https://lin.ee/Vwu8NPG，232×232）。**不會跟著 #helper 自動換**，LINE 網址改了要重新產生，並用程式解碼確認
favicon.ico          網站圖示（32×32，PNG 包在 ICO 裡），由 admin-icons/icon-512.png 縮小；index.html、care.html 的 <head> 有 <link rel="icon">
apple-touch-icon.png iPhone 加到主畫面的圖示（180×180，白底），同樣由 icon-512.png 縮小；admin.html 用的是 admin-icons/ 裡自己的那組
og-image.jpg         分享預覽圖（1200×630，由 photos/hero.jpg 加店名「禾園鳥坊」和「台中霧峰在地鳥店」，深色半透明底，品質 80、200KB 以下）
```

`index.html` 由上到下的區塊（錨點 id）：

`#top`（在 `<body>` 上，所以「首頁」會捲到最上面、連公告列一起看到）→ `#news` 最新消息 → `#birds` 在店鳥類 → `#guide` 第一次養鳥？ → `#supplies` 鳥用品 → `#brands` 販售品牌 → `#services` 服務項目 → `#knowledge` 養鳥知識 → `#about` 關於本店 → `#gallery` 店面照片 → `#notice` 購物須知 → `#visit` 到店資訊

頁首版型（index.html 和 care.html 兩邊一致，電腦和手機同一種版型，沒有橫排導覽列）：

- 最上面是公告列 `#annc`：網站主色底（`var(--btn-bg)`）、白字、置中、單行，電腦高 40px、手機（≤760px）高 44px。**文字和連結只改 `announce.js`**（兩頁共用，text 改成空字串就不顯示）。字太長時 announce.js 會自動把字級從 15px 往下縮（最小 11px），還放不下才顯示「…」，不換行、不用跑馬燈。量寬度要用看不見的複本文字，因為文字被「…」截掉時瀏覽器的 `scrollWidth` 量不到原本的寬度。連結寫 `index.html#xxx` 時，在首頁會自動改成只換 `#xxx`，不重新載入。公告列不固定，會跟著捲走
- 公告列下面是頁首 `<header>`：`var(--bg)` 底（淺色模式是白色）、下方淡陰影，`position: sticky` 捲動時固定在最上面。版面是三欄 grid（`1fr auto 1fr`），店名一定在正中間：
  - 左：三條線的選單按鈕 `#menu-btn`（`aria-label="開啟選單"`、`aria-expanded`）
  - 中：店徽＋「禾園鳥坊」，主色（`var(--link)`），電腦 24px、手機 21px、≤400px 19px
  - 右：LINE 圖示（LINE 綠 #04843A，帶 `data-line`，`aria-label="加 LINE 好友"`，圖示取自 Font Awesome）和電話圖示（`tel:0423399125`，`aria-label="打電話 04-2339-9125"`，Feather Icons）。不放會員或網路購物相關的圖示
  - 頁首高度用 CSS 變數 `--head-h`（電腦 64px、手機 56px）。所有有 id 的元素都有 `scroll-margin-top: calc(var(--head-h) + 12px)`，點錨點時不會被頁首擋住；頁首和選單裡的元素設回 0，否則鍵盤 Tab 到頁首按鈕時畫面會跳。改頁首高度只要改 `--head-h`
- 側邊選單 `#drawer`：從左邊滑出（寬 `min(320px, 86vw)`），後面有深色遮罩 `#drawer-mask`。點選單裡的連結、點遮罩、按「×」或 Esc 都會關；打開時 `<html>` 加 `.menu-open` 鎖住背景捲動（電腦版會補回捲軸寬度避免版面跳動），焦點移到「×」，Tab 只在選單裡移動，關閉後焦點回到選單按鈕。z-index：選單 60、遮罩 55，蓋過頁首 40、手機底部按鈕 35、右下角 LINE 按鈕 30（只有電腦版有）
- 選單項目：首頁、最新消息、在店鳥類、第一次養鳥（連 `index.html#guide`）、鳥用品、服務項目、養鳥知識、關於本店、到店資訊（2026-12-14 依使用者要求拿掉「店面照片」，首頁的 `#gallery` 區塊還在）。care.html 的連結前面加 `index.html`，「養鳥知識」標 `aria-current="page"

- 圖示全部是內嵌 SVG，沒有載入 Font Awesome。頁尾的 Facebook、Instagram、LINE 圖示取自 Font Awesome Free 6.5.2（CC BY 4.0），程式碼裡留有出處註解，改動時請保留。要新增圖示就直接貼 SVG，不要再引入外部圖示字型
- 響應式斷點：頁首和選單不分電腦、手機（見上方「頁首版型」）；≤900px 時主視覺改成上圖下字（文字放在深色底，避免壓在鳥臉上），右下角 LINE 按鈕（電腦版）在主視覺還大部分在畫面內時會先收起。調整版面後請在 320、375、414、768、1024、1280、1440 寬度檢查，不能有橫向捲軸，手機上可點的地方至少 44px 高
- 佔位文字：`.fill` 樣式（`<span class="fill">【...】</span>`）是待補資料用的。2026-12 起網頁上已經沒有任何佔位字，沒有資料的內容一律**整段不放**，不要再放【...】上線。上線前確認網頁上看不到「【】」「待店家補充」「待補」
- 關於本店：網站上寫「本店創立於民國 103 年（2014 年）」，有寫年數的地方都以 2014 年計算；網站上不用「公司」指稱禾園；部分鳥為自家孵化、人工育雛（下面接孵蛋機和孵蛋機裡的蛋兩張照片 `incubators.jpg`、`eggs-closeup.jpg`）；照片有店面、鳥舍、繁殖籠、店裡的貓咪（`photos/shop/about/shop-cat.jpg`）
- LINE 連結：頁面右下角 `#helper` 的 `href` 是全站 LINE 按鈕的單一來源，所有帶 `data-line` 的連結會自動沿用。要設定 LINE，只改 `#helper` 的 `href`
- 社群與聯絡（index.html、care.html 頁尾一致）：
  - Facebook：`https://www.facebook.com/HOYUANBIRDS/`
  - Instagram：`https://www.instagram.com/hoyuan.53/`
  - LINE：`https://lin.ee/Vwu8NPG`（以 `#helper` 為準；`data-line` 連結的 `href` 也直接寫這個網址，不要留 `#`）
  - 頁尾圖示下有「看看客人怎麼說 → 臉書評價」連到 `https://www.facebook.com/HOYUANBIRDS/reviews/`，不寫評分數字
  - 不要放沒有名字、連結是 `#` 的圖示
- 販售品牌 `#brands`：經銷標章「合美健 經銷商」「Amigo 經銷商」；品牌文字標籤：凡賽爾、偉特、路比爾、帕特、QUIKO、藍亞仕、Kaytee；最後「沒看到想找的品牌？加 LINE 詢問」連 LINE。**只用文字標籤，不放品牌 logo 圖片**
- 鳥用品分類：飼料、補充飼料（奶粉、蛋粉、維他命）、乾果類、玩具、籠具・巢箱（含 201 白鐵鳥籠，另一行「也有販售孵蛋機」）、腳環配件。桌機 3 欄、手機 2 欄
- 服務項目 `#services`：第三張卡片「新手入門協助」（`.svc-wide` 橫跨兩欄）：「第一次養鳥？我們幫你一次配好鳥籠、飼料、玩具，告訴你回家怎麼照顧。」＋「加 LINE 詢問」按鈕，不寫價格、套餐。鳥類寄宿（卡片 `id="boarding"`，公告列連到這裡）開頭是「過年過節、出遠門、出去玩，鳥寶交給我們照顧，玩得放心！」（店家指定的文案，保留驚嘆號）；「只收健康的成鳥」用 `.must` 主色框線標籤獨立一行放在價格上面（最新消息的寄宿卡片也一樣）；大型鳥 $200／天、中小型鳥 $150／天；價格下面小字「過年期間名額有限，請提早用電話或 LINE 預約」；剪趾甲、剪羽、修嘴要先電話（04-2339-9125）或 LINE 預約，因為老闆不一定在店裡
- 購物須知 `#notice`：付款方式現金、匯款；買鳥可到店看或看影片挑選；飼料售出後恕不退換；鳥請在店內確認狀況，離店後恕不退換，有問題歡迎電話或 LINE 詢問
- 最新消息 `#news`：三張卡片（樣式同服務項目的卡片，電腦 3 欄、手機 1 欄）：新鳥到貨（「看看店裡現在有哪些鳥」）→ `#birds`、鳥類寄宿 → `#services`、臨時公休 → LINE。寄宿卡片**不放價格**（價格只寫在服務項目），價格的位置改成「過年期間名額有限，提早預約」。「店裡的鳥常常換」只用在 `#bird-empty`，其他地方不要再寫。沒有 Supabase 資料表或後台分頁。側邊選單有「最新消息」
- 養鳥知識 `#knowledge`：6 張一樣大的卡片 `.k-card`（新手入門、飼料怎麼選、日常照顧、健康警訊、新手問答、依鳥種查詢），連到 care.html 的 `#beginner #feed #daily #health #faq #species`。樣式同服務項目卡片再加淡陰影，滑鼠移上去稍微浮起；左上角是主色淺色圓底的小圖示（依鳥種查詢的放大鏡是新畫的），右下角「→」。電腦 3 欄、手機（≤760px）2 欄。卡片說明要和 care-topics.js 的內容對得上（日常照顧沒有寫洗澡、曬太陽，所以說明寫「換水、清食盆、運動和保暖」）
- 臉書動態外掛（Page Plugin）和臉書 SDK 已在 2026-12 拿掉，頁尾「關注我們」只有 FB、IG、LINE 圖示和臉書評價連結。不要再嵌入臉書外掛
- LINE 綠：按鈕底色用 `#04843A`（LINE 官方色 #06C755 調深，白字對比 4.81，符合 WCAG AA 4.5）。2026-12-13 為了 Lighthouse 無障礙的文字對比改的，不要改回 #06C755，白字在上面對比只有 2.25
- 主視覺按鈕：主要按鈕「加 LINE 問鳥況」（`.btn-line`，LINE 綠 #04843A），次要按鈕「看在店鳥類」「到店資訊」（`.btn-sub`）。手機版（≤760px）隱藏「到店資訊」（`.hero-visit`），「加 LINE 問鳥況」「看在店鳥類」兩個並排不換行（320 寬也放得下）；電腦版三個都顯示；按鈕下面小字 `.hero-note`「新鳥到貨影片、臨時公休通知，第一時間傳給你」
- 在店鳥類卡片：每張都有綠色小按鈕「LINE 問這隻」（`.bird-ask`，JS 產生，網址取自 `#helper`）；價格欄一律是連到 LINE 的「價格請加 LINE 詢問」（不讀也不顯示後台的價格）。沒有任何鳥時顯示「店裡的鳥常常換，加 LINE 問現在有哪些」＋「加 LINE 詢問」按鈕（`#bird-empty`）；讀取中顯示「讀取中…」（`#bird-loading`）
- LINE QR Code `.line-qr`（`photos/line-qr.png` + 「用手機掃描，加入 LINE 好友」）：放在頁尾「關注我們」（index.html、care.html）和「到店資訊」（index.html）。只在寬度 ≥761px 顯示，手機版不顯示、只有按鈕
- 手機底部聯絡按鈕 `.callbar`（index.html、care.html 都有，樣式和 HTML 兩邊一致）：只在寬度 ≤760px 顯示，固定在畫面最下面，左「電話」佔 1/3（`tel:0423399125`，網站主色）、右「加 LINE 問問看」佔 2/3（`https://lin.ee/Vwu8NPG`，帶 `data-line`，LINE 綠 #04843A）。按鈕高 48px、文字 16px／600，前面是 18px 的線條 SVG 圖示（電話、對話框，取自 Feather Icons，MIT，顏色跟著文字 `currentColor`），不用表情符號；整條上下留白 6px、兩側 12px、按鈕間距 8px，底部另加 `safe-area-inset-bottom`。整條高 61px，同一個斷點裡 `body` 下方留白 61px，改高度時這兩個數字要一起調。電腦版不顯示。同一個斷點（≤760px）右下角 LINE 按鈕 `#helper` 設 `display: none`，因為底部已經有「加 LINE 問問看」；元素要保留，它的 href 是全站 LINE 連結的來源
- 分享預覽（Open Graph／Twitter 卡片）：index.html、care.html 的 `<head>` 有 og:title、og:description（和 description 相同）、og:image（`https://hoyuanbirdstw.github.io/og-image.jpg`）、og:url、og:type、og:locale=zh_TW、og:site_name、twitter:card=summary_large_image。改 title 或 description 時，og／twitter 的對應標籤要一起改。換預覽圖要維持 1200×630，臉書會快取，換完可用臉書的「分享偵錯工具」重新抓取
- 結構化資料：index.html 的 `<head>` 有 JSON-LD（`PetStore`：店名、地址、電話、營業時間週一至週六 09:00–17:30、網址、圖片、sameAs 放 FB 和 IG）。改地址、電話、營業時間時，「到店資訊」和 JSON-LD 要一起改
- 流量統計：Cloudflare Web Analytics（beacon 放在 index.html、care.html 的 `</body>` 前，token 是公開的，可以放在 repo）。報表在 hoyuanbirdstw@gmail.com 的 Cloudflare 帳號（和保活 Worker 同一個），儀表板 → Web Analytics。**admin.html 不加**。在 localhost 測試時 beacon 會出現 CORS 的 console 錯誤，這是正常的，只在正式網域回報

- 店面照片 `#gallery` 的 5 格直接在 `index.html` 寫照片路徑（`data-src` 和 `<img src>` 都要改）；載入失敗會自動顯示灰底佔位
- 首頁主視覺要換圖：由新照片產生 `photos/hero-640.webp`、`hero-1024.webp`、`hero-1600.webp` 和 `hero.jpg`（jpg 備用）。主視覺 `<img>` 有 `fetchpriority="high"`，`<head>` 有一行 `<link rel="preload" as="image" ... imagesrcset>` 預先載入，比例不同時兩處的 `width`/`height` 也要改。分享預覽圖 og-image.jpg 是另外做的，不會跟著換
- 照片一律加 `loading="lazy"`（第一屏的主視覺和頁首店徽除外）、`width`/`height`（填照片實際尺寸），以及中文 alt
- `photos/` 底下的 jpg 都壓過：長邊 1200px 以內、品質 75，超過 150KB 的再降品質（最低 60）。新增照片時照同樣規格壓縮
- **新增照片一律用 webp＋srcset，不要再把圖片用 `data:` 寫進 HTML**（2026-12 已把內嵌的主視覺和店徽拿出來，首頁從約 210KB 降到約 58KB）。每張照片準備：原尺寸 `.jpg`、同尺寸 `.webp`，寬度超過 640 的再加 `-640.jpg`、`-640.webp`（品質 75）。HTML 寫法：
  `<picture><source type="image/webp" srcset="x-640.webp 640w, x.webp 900w" sizes="..."><img src="x.jpg" srcset="x-640.jpg 640w, x.jpg 900w" sizes="..." width height alt loading="lazy" decoding="async"></picture>`
  `sizes` 填照片在畫面上的實際寬度（例如鳥用品卡片 `(max-width: 760px) 50vw, 330px`）。CSS 有 `picture { display: contents; }` 和 `picture > source { display: none; }`，所以樣式照樣寫在 `img` 上；拿掉第二條的話 `<source>` 會在 grid 裡佔一格，版面會跑掉
- 店面照片 `#gallery` 包了 `<picture>`，`onerror` 要用 `this.closest('.shot')` 找外層按鈕；放大檢視讀 `data-src`，維持指向 jpg 原圖
- 字型：不載入 Google Fonts 或任何網路字型，用系統內建中文字型 `font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;`（index.html、care.html、admin.html 一致）
- script 都放在 `</body>` 前面，不會擋住畫面顯示；沒有加 `defer`，因為 index 的內嵌程式要等 supabase-config.js、supabase-js、birds.js 先跑完（care.html 的三個資料檔也一樣），加了會讓執行順序錯掉
- 主視覺不使用影片，手機和電腦都只載入圖片；`lorikeets.mp4` 沒有被任何頁面載入

## 在店鳥類的資料來源

- 首頁「在店鳥類」讀 Supabase 的 `birds` 資料表（家人用後台 admin.html 上架），排序是 `sort_order` 小的在前、再來 `created_at` 新的在前。只讀 `name, description, photo_url, status`，在前端對成 `desc`、`photo`
- index.html 載入 `supabase-config.js` 和 supabase-js（和 admin.html 同版本、同 integrity），用 `persistSession: false` 建立連線（首頁不需要登入）
- Supabase 讀取失敗、supabase-js 沒載入、或超過 3 秒沒回應，就改顯示 `birds.js` 的 `window.BIRDS`。`birds.js` 目前是空陣列，所以會顯示空清單提示，畫面不會壞
- `birds.js` 欄位：`name`（必填）、`desc`、`photo`、`status`（`"在店"`、`"已預訂"`、`"已售出"`，填錯當成在店）。不用填價格
- 後台的價格欄只給店內參考，欄位下方寫「僅供店內參考，不會顯示在網站上」。setup.sql 用欄位權限讓訪客（anon）讀不到 price（見下方「setup.sql 的內容」）。**首頁查 Supabase 一定要明確列出欄位，不能用 `select('*')`**，訪客沒有 price 的權限，用 `*` 會整個查詢被拒絕

## Supabase（在店鳥類後台）

目標：讓家人用手機登入後台頁面上架「在店鳥類」，取代手動改 `birds.js`。

**目前進度：資料庫設定、後台頁面 `admin.html`、首頁改讀 Supabase 都完成了**（2026-12）。

### 架構

- Supabase 專案：`https://kxaqytzfufaltpgmtrks.supabase.co`
- 連線設定放在 `supabase-config.js`（`window.SUPABASE_CONFIG`：`url`、`publishableKey`、`birdsTable`、`photoBucket`）。網站和後台頁面都讀這個檔案，要換專案只改這裡。因為是純靜態網站，沒有 `.env`，也不用 `NEXT_PUBLIC_` 前綴
- `supabase/setup.sql` 是資料庫的單一來源，可重複執行（不會重複建立、不會刪資料）。改資料表、權限或照片空間時，改這份檔案，再到 Supabase 後台 SQL Editor 執行。Claude 沒有 Supabase 後台權限，不會替使用者執行它

### setup.sql 的內容

- 資料表 `birds`：`id`（uuid）、`name`（中文名稱，必填）、`name_en`、`description`、`description_en`、`price`、`status`、`photo_url`、`sort_order`、`created_at`、`updated_at`（修改時由觸發器自動更新）。`name_en`、`description_en` 是英文版留下的欄位，網站和後台都不再使用
- `status` 只能是 `在店`、`已預訂`、`已售出`，預設 `在店`（和 `birds.js` 的 status 一致）
- 與 `birds.js` 欄位對照：`name`→`name`、`desc`→`description`、`price`→`price`、`photo`→`photo_url`、`status`→`status`。首頁在前端把 `description` 對回 `desc`、`photo_url` 對回 `photo`，不讀 `price`
- 權限：
  - 欄位權限：沒登入的訪客（anon）先 `revoke all`，再只開放讀取 `id, name, description, status, photo_url, sort_order, created_at, updated_at`。讀不到 `price`、`name_en`、`description_en`，用 `select=*` 也會被拒絕。之後新增欄位，訪客預設讀不到，網站要用到才加進 grant 那一行
  - 登入的使用者（authenticated）整張表可讀寫，後台用 `select('*')` 讀得到價格
  - RLS：所有人可讀每一列；只有登入的使用者可新增、修改、刪除
  - 檔案最後有 `notify pgrst, 'reload schema'`，讓 API 立刻套用新權限
  - 2026-12 加了欄位權限；setup.sql 改好、在本機用 PGlite 驗證過（重複執行兩次、資料不變），**2026-12-13 已在正式資料庫生效並驗證**。之後改權限、重新執行 setup.sql 後，照同樣方式驗證：用 publishable key 查 `/rest/v1/birds?select=price` 要回 401、`permission denied for table birds`；查 `select=name,status` 要成功
- 照片空間 `bird-photos`：公開讀取（用照片網址就能顯示）；只有登入的使用者可上傳、修改、刪除；單張上限 5MB；只收 jpg、png、webp、gif（不收 SVG 和 HEIC，所以後台上傳前要把 iPhone 的 HEIC 轉成 jpg）

### 登入與帳號

- 「登入的使用者」就是有權限改資料的人，所以 Supabase 後台必須**關閉公開註冊**（Authentication → Sign In / Providers → 關閉 Allow new users to sign up），並由使用者手動建立家人的帳號。不關的話，任何人都能自己註冊並改資料
- 不要開啟 Anonymous sign-ins（匿名登入也算 `authenticated`）

### 金鑰規則（重要）

這是 **public repo**，放進去的東西全世界都看得到。

- `supabase-config.js` 只能放 Project URL 和 **Publishable key**（`sb_publishable_` 開頭）。Publishable key 設計上就是給瀏覽器用的，能做什麼完全由 RLS 決定
- **Secret key（`sb_secret_` 開頭）、`service_role` key、資料庫密碼絕對不能放進專案**：不能寫在任何檔案、commit、CLAUDE.md、註解或截圖裡，也不要貼給任何人。它們能繞過所有 RLS 權限。使用者若貼出這類金鑰，先提醒他到 Supabase 後台重新產生（作廢舊的），不要寫進檔案
- 寫前端程式只能用 `window.SUPABASE_CONFIG.publishableKey`；需要管理員權限的事，請使用者到 Supabase 後台操作，不要用 secret key 在網頁裡做

## 後台 admin.html

- 網址：https://hoyuanbirdstw.github.io/admin.html（網站上不放連結，有 `noindex, nofollow, noarchive`。2026-12 依使用者要求加了 `robots.txt`，裡面寫 `Disallow: /admin.html`；robots.txt 是公開的，等於把後台網址寫出來，但後台要登入才能用）
- 登入：Email + 密碼，帳號由 Supabase 後台 Authentication → Users 手動建立。登入狀態由 supabase-js 存在瀏覽器，右上角顯示帳號和「登出」
- 清單：依 `sort_order`、再依 `created_at`（新的在前）排序。點狀態腳環切換「在店 → 已預訂 → 已售出」，立刻存檔。「上移／下移」會先把全部重新編號成 0、1、2…再交換（因為舊資料的 `sort_order` 都是 0）。新增的鳥放最上面（`sort_order` = 目前最小值 − 1）
- 新增／編輯：整頁（網址 hash：`#/new`、`#/edit/<id>`）。名稱必填。按「儲存」後按鈕停用並顯示「上傳中…」；有未儲存的變更時按返回、瀏覽器返回、登出、關閉頁面都會先問「還沒儲存，確定要離開嗎？」
- 刪除：跳出確認，先刪資料列，再刪 Storage 照片檔
- 照片：上傳前在瀏覽器壓縮成最長邊 1600px 的 JPEG，盡量小於 500KB。HEIC／HEIF 先用 heic2any 轉 JPEG（選到 HEIC 才載入）。每次上傳用新檔名 `bird-<時間>-<隨機>.jpg`，不覆蓋（所以 Storage 只需要 insert／delete 權限）。換照片時順序是：傳新圖 → 更新資料列 → 刪舊圖；更新失敗會把剛傳的新圖刪掉
- 外部函式庫（jsDelivr，固定版本＋SRI 雜湊）：`@supabase/supabase-js@2.118.0`、`heic2any@0.0.4`。升級時要同時換 URL 和 `integrity`（用 `curl` 下載後 `openssl dgst -sha384 -binary | openssl base64 -A` 算），並選發布超過兩週的版本（`npm view <套件> time`）
- 只使用 `window.SUPABASE_CONFIG` 的 Project URL 和 Publishable key，不放任何 secret key。Supabase 的 `update`／`delete` 被 RLS 擋住時不會報錯、只是回傳 0 筆，所以程式有用 `.select('id')` 檢查回傳筆數
- 加到手機主畫面：iPhone 用 Safari「分享 → 加入主畫面」；Android 用 Chrome 選單「加到主畫面」。圖示是店徽，開啟時全螢幕
- 修改後台後，用 Playwright 開 `admin.html` 檢查 320、375、414、768、1024 寬度沒有橫向捲軸、按鈕至少 48px。要測登入後的畫面時，攔截 supabase-js 的 URL 換成假的 `window.supabase`（同時要拿掉 `<script>` 的 `integrity`，否則會被擋）。真正的登入、上傳、刪除要用真帳號手動測

## 保活排程 keepalive-worker（Cloudflare Worker）

- 用途：Supabase 免費專案在**一週內活動量太少**就會被暫停（不是 7 天完全沒動靜才暫停：2026-11 用每週兩次的排程，保活有成功，專案還是被暫停了），官方建議每天有幾次請求。這個 Worker 定期用 Supabase REST API 讀 `birds` 資料表一筆資料（`/rest/v1/birds?select=id&limit=1`，只帶 `apikey` 標頭），讓專案保持有活動。網站本身不依賴它
- 時間：每 6 小時一次（UTC 00:00、06:00、12:00、18:00，台灣時間 08:00、14:00、20:00、02:00），cron 是 `0 */6 * * *`，寫在 `keepalive-worker/wrangler.toml`。不要再改回每週一兩次，次數太少一樣會被暫停
- Cloudflare 帳號：hoyuanbirdstw@gmail.com（Worker 名稱 `hoyuan-keepalive`，workers.dev 子網域 `hoyuanbirds`；Worker 設定 `workers_dev = false`，沒有公開網址，只有排程會執行）
- 金鑰：`SUPABASE_URL`、`SUPABASE_KEY`（Publishable key）是 Worker 的 secret，**不在任何檔案裡**，也不能寫進 `wrangler.toml`、程式碼或 commit。要更新時：`cd keepalive-worker` 後執行 `npx wrangler secret put SUPABASE_URL`、`npx wrangler secret put SUPABASE_KEY`。換 Supabase 專案時兩個都要重設
- log：程式每次執行都會用 `console.log`（成功，`{"ok":true,...}`）或 `console.error`（失敗，`{"ok":false,"error":...}`）記錄，失敗時也會丟出錯誤讓 Cloudflare 標成失敗。已開啟 Workers Logs（observability），在 Cloudflare 儀表板的 Worker → Logs 看；即時看用 `npx wrangler tail`
- 部署與管理：先 `npx wrangler login`（用 hoyuanbirdstw 的帳號，並用 `npx wrangler whoami` 確認），再在 `keepalive-worker/` 執行 `npx wrangler deploy`。改 cron 後重新部署才會生效。要暫停就到儀表板的 Worker → Settings → Triggers 刪掉 Cron Trigger，或刪除 Worker
- 手動測試：`wrangler dev --remote --test-scheduled` 在這個環境失敗（回 500）。實測可行的做法是暫時把 cron 改成幾分鐘後的時間（例如 `"M * * * *"`）、部署、開 `npx wrangler tail` 看 log，測完**一定要改回 `0 */6 * * *` 並重新部署**
- 狀態：2026-11-12 第一次部署（排程 `0 2 * * MON,THU`，每週兩次）。之後專案仍因活動量不足被暫停，2026-12-13 改成每 6 小時一次 `0 */6 * * *` 並部署完成（部署輸出確認 `schedule: 0 */6 * * *`）。改完後請到儀表板 Logs 確認每 6 小時都有 `"ok":true`
- `keepalive-worker/node_modules/`、`.wrangler/`、`.dev.vars`、`.env` 已列在 .gitignore

## 養鳥知識頁 care.html

- 內容來自「養鳥知識文章.md」「鸚鵡鳥種資料.md」（已查證，只在本機、列在 .gitignore，不上傳）。內容不要自行改寫，每格都有來源編號
- 內容是「待店家補充」的欄位在資料裡是 null，網頁不顯示；店家補資料後把 null 換成文字即可

### 〔本店經驗〕怎麼寫

- 店家（爸爸）提供的經驗一律標〔本店經驗〕，和獸醫／文獻資料分開，不能混成同一句，也不能當成有來源的資料
- **原本有來源的資料要保留**，本店經驗和它並列；就算兩者說法不同也一樣（例如金剛的「適合新手嗎」：「大型金剛叫聲大、需要大籠子，建議有養鳥經驗再考慮」標來源 [4] PetMD、[5] VCA；「小型金剛（紅肩、栗額）適合新手」是〔本店經驗〕。兩篇來源都沒有說小型金剛適合新手，不要把這句標成有來源）
- 依鳥種查詢（care-data.js）：寫在 `r()` 的第 4 個參數，常用句子放在檔案開頭的 `MINE`。網頁會在該格下方用淡橘底顯示〔本店經驗〕，來源清單也會自動多一行說明。原本是 null 的格子會只顯示本店經驗
- 同一組有兩種鳥時要分開寫（例如錐尾：金太陽、小太陽各一行）
- 共通照顧須知（care-topics.js）：用 `{ shop: '文字' }` 框，開頭加 `<span class="rk">〔本店經驗〕</span>`，該主題的 refs 也要加一行〔本店經驗〕說明
- 目前已填：叫聲、適合新手（金剛〔只有小型金剛那句〕、錐尾、傘巴、灰鸚鵡、小黃帽、凱克、和尚）；主食比例「一天兩餐、定時定量，滋養丸和種子飼料各半，蔬果每天給」（吸蜜鸚鵡以外的 10 組）；「飼料怎麼選」第一題的本店經驗框
- **吸蜜鸚鵡吃花蜜飼料，不要加滋養丸／種子的本店經驗**；飼料相關的本店經驗要註明「吸蜜鸚鵡等特殊飲食的鳥不適用」
- 鳥種照片在 photos/species/（11 張，Wikimedia Commons，CC BY／CC BY-SA），作者與授權寫在 care-data.js 底部的 CARE_PHOTOS 和 photos/species/CREDITS.md；換照片時兩邊都要更新，小檔案會自動標註作者、授權和來源。只能用 CC0、Public Domain、CC BY、CC BY-SA
- 灰鸚鵡 CITES 附錄一會醒目標示；凱克、非洲鸚鵡、各色和尚、鷹頭 4 組 `lowSource: true`，會標「資料來源：飼料公司，非獸醫撰寫」
- 頁面上的固定文字在 care.html 底部的 `T`

## 第一次養鳥（新手引導）

- 首頁 `#guide`「第一次養鳥？」放在在店鳥類下面（淡色底 `.tinted`），三張 `.k-card`（另加 `.g-cards`：電腦 3 欄、手機 ≤760px 1 欄）：哪種鳥適合我？→ `care.html#quiz`、養之前先想清楚 → `care.html#before`、怎麼挑健康的鳥 → `care.html#choose`。卡片圖示和 care.html 的三個按鈕（`GUIDE_ICONS`）一樣
- care.html 第一個分頁「第一次養鳥」，裡面三個按鈕切換。`#before`、`#choose` 的文字直接寫在 care.html 的 HTML；測驗由 JS 產生，固定文字在底部 `T`（`T.questions` 是四個題目和選項）
- **內容只能用 care-data.js、care-topics.js 已有的資料和〔本店經驗〕**，不要自己加新的事實或數字。`#before` 的壽命、叫聲、陪伴時間、花費都是從那兩個檔案整理的，改那兩個檔案時要一起檢查
- `#choose` 的六項檢查清單標「來源：通用挑鳥常識」，下面接本店做法「歡迎到店親自看，我們會讓你仔細看過再決定。」和「健康警訊」連結
- 測驗結果不存起來（不用 localStorage），只放在記憶體；點「看照顧重點 →」再按返回，結果還在。結果下面有「加 LINE 問現在店裡有沒有」大按鈕、「重新測驗」小按鈕、「結果只是參考…」小字

### 測驗的推薦邏輯（care-quiz.js）

`window.CARE_QUIZ.birds` 每一列有 size（s／m／l）、voice（0 安靜／1 說法不一／2 比較吵）、newbie（2 適合新手／1 有條件／0 建議有經驗）、time（mid／high），以及推薦原因用的句子 `t`（從 care-data.js 抄來）。計分：

- 體型一樣 +3、差一級 0、小巧↔大型 不推薦
- 公寓：安靜 +2、說法不一 0、比較吵 不推薦；透天不加減
- 陪伴 1 小時以內：time high 不推薦；1～3 小時：high −1；3 小時以上：high +1
- 第一次：適合新手 +2、有條件 −1、建議有經驗 不推薦；有經驗不加減
- 取分數最高的 3 種（≤0 分不列，但至少 2 種）；同分照列表順序。推薦都不是選的體型時，結果會加一句「依照你其他的條件，下面也列出體型相近的鳥」

每一列的分數依據（欄位名稱是 care-data.js 的欄位）：

| 測驗的鳥 | 連到 | size 依據「體型」 | voice 依據「叫聲」 | newbie 依據「適合新手嗎」 | time 依據「個性」「情緒健康」「照顧小提醒」 |
| --- | --- | --- | --- | --- | --- |
| 小太陽 | conure | s：約 60～80 公克 | 0：Pyrrhura 相對安靜＋〔本店經驗〕叫聲不大 | 2：〔本店經驗〕 | mid：個性活潑愛玩；照顧：玩具非常重要 |
| 金太陽 | conure | s：約 120 公克 | 2：有些叫聲又大又尖＋〔本店經驗〕叫聲比較大 | 2：〔本店經驗〕 | mid：同上 |
| 小型金剛（紅肩、栗額） | macaw | s：紅肩是迷你金剛 120～160 公克（栗額沒有體重資料，跟著歸小型） | 2：〔本店經驗〕叫聲比較大 | 2：〔本店經驗〕小型金剛適合新手 | high：個性需要大量互動和刺激；情緒健康：迷你金剛容易拔毛 |
| 大型金剛（琉璃） | macaw | l：900～1300 公克 | 2：大型金剛叫聲很大 | 0：建議有養鳥經驗再考慮 [4,5] | high：需要大量互動和刺激 |
| 各色和尚 | monk | s：小型，約 30 公分 | 2：很吵＋〔本店經驗〕叫聲比較大 | 2：〔本店經驗〕 | mid：太常獨處會沮喪、焦躁 |
| 非洲鸚鵡 | african | s：塞內加爾屬小型 | 0：不太會尖叫、不太會吵到鄰居 | 1：適合「有一點經驗」的飼主 | mid：沒有每天回應會沮喪 |
| 灰鸚鵡 | grey | m：中型，300～400 公克 | 0：〔本店經驗〕叫聲不大 | 2：〔本店經驗〕 | high：需要大量身體和腦力刺激；情緒健康：缺少關注時拔毛 |
| 小黃帽（亞馬遜） | amazon | m：300～550 公克 | 1：來源「可能很吵」、〔本店經驗〕叫聲不大，兩者不同 | 2：〔本店經驗〕 | mid：社交互動很重要 |
| 凱克 | caique | m：中型 | 1：來源「中等、不安靜」、〔本店經驗〕叫聲不大 | 2：〔本店經驗〕 | high：精力旺盛；照顧：需要源源不絕的玩具和大空間 |
| 折衷鸚鵡 | eclectus | m：中型，375～550 公克 | 0：相對安靜 | 1：母鳥只建議有經驗的飼主 | mid：非常聰明 |
| 鷹頭鸚鵡 | hawk | m：中型 | 2：興奮或受威脅時大聲尖銳 | 0：通常不適合第一次養鳥的人 | high：行為複雜、愛解謎 |
| 傘巴 | cockatoo | l：中大型，400～700 公克 | 0：〔本店經驗〕叫聲不大 | 2：〔本店經驗〕 | high：非常黏人；情緒健康：容易拔毛和自殘 |

- 吸蜜鸚鵡（lory）不列入測驗：叫聲、適合新手都沒有資料，而且吃專門的花蜜飼料、比較適合養在鳥舍
- 改分數或規則後，用 node 跑過 36 種答案組合確認每種都至少推薦 2 種，而且「公寓＋第一次＋小巧」不會出現大型金剛、傘巴（`global.window={};require('./care-quiz.js')` 後呼叫 `window.CARE_QUIZ.pick({home,time,size,exp})`）

## 安全設定（CSP、referrer）

- index.html、care.html、admin.html 的 `<head>` 都有 `<meta http-equiv="Content-Security-Policy">` 和 `<meta name="referrer" content="strict-origin-when-cross-origin">`。CSP 只允許：
  - 三頁共通：網站本身（`'self'`）、`style-src 'unsafe-inline'`（HTML 裡有很多 style 屬性）、`object-src 'none'`、`base-uri 'self'`、`form-action 'self'`
  - index.html：supabase-js（jsdelivr 的固定網址路徑）、Supabase 專案（讀資料 connect-src、照片 img-src）、Cloudflare Web Analytics（`static.cloudflareinsights.com` 的 script、`cloudflareinsights.com` 的回報）、Google 地圖 iframe（`frame-src https://www.google.com`）
  - care.html：Cloudflare Web Analytics
  - admin.html：supabase-js、heic2any（jsdelivr 的固定網址路徑）、Supabase 專案、`img-src blob: data:`（上傳前的照片預覽）、`worker-src blob:` 和 `script-src 'unsafe-eval'`（heic2any 用 blob worker 把 iPhone 的 HEIC 轉成 JPEG，內部用到 eval；只加 `'wasm-unsafe-eval'` 不夠，拿掉任一個都會讓 HEIC 照片轉檔卡住。只有 admin.html 這樣放寬，首頁和 care.html 不可以加）
- **之後加新的外部服務（圖片、script、API、iframe、字型），要同步把網址加進對應頁面的 CSP**，不然會被瀏覽器擋掉。升級 supabase-js 或 heic2any 版本時，CSP 裡的網址也要改
- inline `<script>` 用雜湊（`'sha256-...'`）放行：**改了任何 inline script 的內容，一定要執行 `node tools/csp-hash.js`**，`--check` 可以只檢查。沒更新的話，那段程式會整段被擋掉（選單、在店鳥類、養鳥知識都會壞）
- 不能用 inline 事件屬性（`onclick=`、`onerror=` 這類），要在 JS 裡用 `addEventListener`。首頁主視覺和店面照片載入失敗的處理就是在 JS 裡綁的
- meta 標籤版的 CSP 不支援 `frame-ancestors`（防止被別人用 iframe 嵌入），GitHub Pages 也不能自訂 HTTP 標頭，所以這項沒有設定
- 改完要用 Playwright 開三個頁面，監聽 `securitypolicyviolation` 事件和 console，確認沒有 CSP 違規

## 網站語言

網站只有中文版（2026-12 拿掉了英文版和語言切換按鈕）。不要再加 `data-i18n`、`EN` 翻譯物件或 `?lang=en`，頁面文字直接寫在 HTML 或資料檔裡。`<html lang="zh-Hant-TW">`。

## 編輯注意

- `index.html` 約 60 KB，內嵌圖片都已拿掉，但還是建議用 Grep 或指定行號範圍讀取
- 檔案是 UTF-8。在 Windows PowerShell 用 `Get-Content` 看會出現亂碼，這是終端機編碼問題，檔案本身沒壞；請用 Read 工具檢視
- 改完先用瀏覽器開 `index.html` 檢查
