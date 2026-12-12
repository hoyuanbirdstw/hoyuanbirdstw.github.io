/* 更新 index.html、care.html、admin.html 的 CSP 裡 inline <script> 的雜湊。

   CSP（Content-Security-Policy）只允許雜湊對得上的 inline script 執行。
   改了任何一頁的 inline script 內容後，一定要執行一次，否則那段程式會被瀏覽器擋掉：

       node tools/csp-hash.js          重新計算並寫回
       node tools/csp-hash.js --check  只檢查，對不上時回傳錯誤碼 1

   只處理會執行的 inline script（沒有 src、type 不是 application/ld+json 這類資料）；HTML 註解裡的文字不算。
   雜湊用 LF 換行計算：瀏覽器解析 HTML 時會把 CRLF 換成 LF，所以本機 CRLF 和線上 LF 結果一樣。 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PAGES = ['index.html', 'care.html', 'admin.html'];
const DATA_TYPES = ['application/ld+json', 'application/json', 'text/template'];
const CSP_RE = /(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(">)/;

function inlineHashes(html) {
  const out = [];
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(clean))) {
    const attrs = m[1], body = m[2];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const t = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
    if (t && DATA_TYPES.includes(t[1].toLowerCase())) continue;
    const digest = crypto.createHash('sha256').update(body.replace(/\r\n/g, '\n'), 'utf8').digest('base64');
    out.push("'sha256-" + digest + "'");
  }
  return out;
}

function newPolicy(policy, hashes) {
  const parts = policy.split(';').map(function (p) { return p.trim(); }).filter(Boolean);
  const i = parts.findIndex(function (p) { return p.startsWith('script-src '); });
  if (i < 0) throw new Error('CSP 裡沒有 script-src');
  const tokens = parts[i].split(/\s+/).slice(1).filter(function (t) { return !t.startsWith("'sha256-"); });
  const self = tokens.filter(function (t) { return t === "'self'"; });
  const others = tokens.filter(function (t) { return t !== "'self'"; });
  parts[i] = ['script-src'].concat(self, hashes, others).join(' ');
  return parts.join('; ');
}

const check = process.argv.includes('--check');
let bad = false;
for (const name of PAGES) {
  const file = path.join(ROOT, name);
  const raw = fs.readFileSync(file, 'utf8');
  const m = CSP_RE.exec(raw);
  if (!m) { console.log(name + ': 找不到 CSP meta 標籤'); bad = true; continue; }
  const updated = newPolicy(m[2], inlineHashes(raw));
  if (updated === m[2]) { console.log(name + ': OK'); continue; }
  if (check) { console.log(name + ': inline script 的雜湊和 CSP 不一致，請執行 node tools/csp-hash.js'); bad = true; continue; }
  const start = m.index + m[1].length;
  fs.writeFileSync(file, raw.slice(0, start) + updated + raw.slice(start + m[2].length), 'utf8');
  console.log(name + ': 已更新 CSP 雜湊');
}
process.exit(bad ? 1 : 0);
