/* =========================================================
   禾園鳥坊｜在店鳥類（備用）
   ---------------------------------------------------------
   首頁的「在店鳥類」平常讀後台（admin.html → Supabase 的 birds 資料表）。
   只有讀取失敗或超過 3 秒沒有回應時，才會改顯示這裡的資料，並註明是哪一天的。

   下面的資料由 node tools/sync-birds.js 自動產生，不用手改；平常上架請用後台。
   不含價格，網站一律顯示「價格請加 LINE 詢問」。
   陣列是空的時候，首頁會顯示「店裡的鳥常常換，加 LINE 問現在有哪些」。

   欄位：name 名稱、desc 介紹、photo 照片、status 在店／已預訂／已售出、
   birth_month 出生年月（例如 "2026-10"）、sex 公／母、species_id 照顧說明的鳥種、
   hand_raised 手養、weaned 已離乳、steps_up 會上手、leg_ring 有腳環
   ========================================================= */

window.BIRDS_DATE = "2026-12-27";
window.BIRDS = [
  {
    "name": "灰鸚鵡",
    "desc": "4個禮拜 未學吃 親人",
    "photo": "https://kxaqytzfufaltpgmtrks.supabase.co/storage/v1/object/public/bird-photos/bird-1797254358058-4b87c8.jpg",
    "status": "在店",
    "birth_month": null,
    "sex": null,
    "species_id": null,
    "hand_raised": false,
    "weaned": false,
    "steps_up": false,
    "leg_ring": false
  },
  {
    "name": "金太陽",
    "desc": "8週 小朋友 學吃中 親人",
    "photo": "https://kxaqytzfufaltpgmtrks.supabase.co/storage/v1/object/public/bird-photos/bird-1797253893194-nbwe80.jpg",
    "status": "已售出",
    "birth_month": null,
    "sex": null,
    "species_id": null,
    "hand_raised": false,
    "weaned": false,
    "steps_up": false,
    "leg_ring": false
  },
  {
    "name": "小黃帽",
    "desc": "5週 小朋友 親人 還沒有學吃",
    "photo": "https://kxaqytzfufaltpgmtrks.supabase.co/storage/v1/object/public/bird-photos/bird-1797253829767-njyh3z.jpg",
    "status": "已預訂",
    "birth_month": null,
    "sex": null,
    "species_id": null,
    "hand_raised": false,
    "weaned": false,
    "steps_up": false,
    "leg_ring": false
  },
  {
    "name": "金頭凱克",
    "desc": "8週 小朋友 親人",
    "photo": "https://kxaqytzfufaltpgmtrks.supabase.co/storage/v1/object/public/bird-photos/bird-1797253769614-qe95nq.jpg",
    "status": "在店",
    "birth_month": null,
    "sex": null,
    "species_id": null,
    "hand_raised": false,
    "weaned": false,
    "steps_up": false,
    "leg_ring": false
  }
];
