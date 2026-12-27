/* 小幫手的連線設定。siteKey 是 Cloudflare Turnstile 的「網站金鑰」（公開值，可以放這裡）；
   密鑰只能放在 hoyuan-chat Worker，不可以寫進這個 repo。
   siteKey 留空時不會呼叫 AI，常見問題按鈕、寄宿費試算和 LINE 照常能用。 */
window.ASK_CONFIG = {
  endpoint: 'https://hoyuan-chat.hoyuanbirds.workers.dev/',
  siteKey: '0x4AAAAAAHEHEL0UzaKd4MFF'
};
