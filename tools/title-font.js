/* 產生標題字型 fonts/huninn-title.woff2（粉圓體 Huninn，SIL OFL 1.1，授權檔在 fonts/OFL.txt）。

   只收標題用到的字：頁首店名、index.html、care.html、care/ 文章頁的 h1／h2、care-topics.js 的分類標題、
   care.html 的測驗標題（quizTitle）。鳥種介紹的標題是鳥名，維持系統字體，不收。
   改了標題文字後執行一次（第一次會下載原始字型和裁字工具到系統暫存資料夾，需要網路）：

       node tools/title-font.js          重新產生字型
       node tools/title-font.js --check  只檢查有沒有缺字，缺字時回傳錯誤碼 1（不用網路）

   沒有重新產生也不會壞：缺的字瀏覽器會自動用系統字體顯示。 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'fonts', 'huninn-title.woff2');
const LIST = path.join(ROOT, 'fonts', 'huninn-title.txt'); // 字型裡有哪些字，給 --check 比對
const CACHE = path.join(os.tmpdir(), 'hoyuan-title-font');
// 固定版本，並用 SHA-256 確認下載的檔案沒有變
const FONT_URL = 'https://raw.githubusercontent.com/google/fonts/0e26f5a8fa4f3181f7a38b52bd0107a214744507/ofl/huninn/Huninn-Regular.ttf';
const FONT_SHA256 = '1bd770a5ffc0c06723b567686f8b5db5abf9ab54227f3bbc4e6fd648f4698805';
const SUBSET = 'subset-font@2.10.0';
const LIMIT = 100 * 1024;

const read = function (f) { return fs.readFileSync(path.join(ROOT, f), 'utf8'); };
const sha = function (b) { return crypto.createHash('sha256').update(b).digest('hex'); };

function titles() {
  const out = [];
  const pages = [].concat.apply([], ['care', 'species'].map(function (d) { return fs.readdirSync(path.join(ROOT, d)).filter(function (f) { return /\.html$/.test(f); }).map(function (f) { return d + '/' + f; }); }));
  ['index.html', 'care.html', 'ask.html', 'boarding.html', 'faq.html', 'emergency.html', 'checklist.html', 'privacy.html'].concat(pages).forEach(function (file) {
    const html = read(file).replace(/<!--[\s\S]*?-->/g, '');
    const brand = /class="brand"[^>]*>[\s\S]*?<span>([^<]*)<\/span>/.exec(html);
    if (!brand) throw new Error(file + ' 找不到頁首店名');
    out.push(brand[1]);
    const re = /<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/g;
    let m;
    while ((m = re.exec(html))) {
      if (/^<h1 class="c-dname"/.test(m[0])) continue; // 鳥名用系統字體
      const code = /^' \+ (.+) \+ '$/.exec(m[2]); // JS 組出來的標題
      if (!code) out.push(m[2].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&'));
      else if (code[1] === 't.title') {
        const w = {};
        new Function('window', read('care-topics.js'))(w);
        w.CARE_TOPICS.forEach(function (t) { out.push(t.title); });
      } else if (code[1] === 'T.quizTitle') {
        out.push(/quizTitle: '([^']*)'/.exec(html)[1]);
      } else if (code[1] !== 's.name') { // s.name 是鳥名，用系統字體
        throw new Error(file + ' 有工具不認得的標題：' + code[1] + '，請在 tools/title-font.js 補上');
      }
    }
  });
  return out;
}

function chars() {
  return Array.from(new Set(Array.from(titles().join('')))).filter(function (c) { return c.trim(); }).sort().join('');
}

async function main() {
  const want = chars();
  if (process.argv.includes('--check')) {
    const p = fs.existsSync(LIST) ? fs.readFileSync(LIST, 'utf8').trim().split(/\r?\n/) : ['', ''];
    const missing = Array.from(want).filter(function (c) { return !p[0].includes(c); });
    const same = fs.existsSync(OUT) && sha(fs.readFileSync(OUT)) === p[1];
    if (missing.length) console.log('標題字型缺字：' + missing.join('') + '，請執行 node tools/title-font.js');
    if (!same) console.log('字型檔和字表對不上，請執行 node tools/title-font.js');
    if (missing.length || !same) process.exit(1);
    console.log('標題字型 OK（標題用到 ' + Array.from(want).length + ' 個字）');
    return;
  }

  fs.mkdirSync(CACHE, { recursive: true });
  const src = path.join(CACHE, 'Huninn-Regular.ttf');
  if (!fs.existsSync(src) || sha(fs.readFileSync(src)) !== FONT_SHA256) {
    console.log('下載粉圓體…');
    const r = await fetch(FONT_URL);
    if (!r.ok) throw new Error('下載失敗：' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (sha(b) !== FONT_SHA256) throw new Error('下載的字型和預期不同，停止');
    fs.writeFileSync(src, b);
  }
  const mod = path.join(CACHE, 'node_modules', 'subset-font');
  if (!fs.existsSync(mod)) {
    console.log('安裝裁字工具…');
    execSync('npm install --no-save --ignore-scripts --no-audit --no-fund --prefix "' + CACHE + '" ' + SUBSET, { stdio: 'inherit' });
  }
  const subset = require(mod);
  const font = await subset(fs.readFileSync(src), want, {
    targetFormat: 'woff2', preserveNameIds: [0, 1, 2, 4, 5, 6, 13, 14] // 保留版權和授權文字
  });
  fs.writeFileSync(OUT, font);
  fs.writeFileSync(LIST, want + '\n' + sha(font) + '\n');
  console.log('fonts/huninn-title.woff2：' + Array.from(want).length + ' 個字，' + (font.length / 1024).toFixed(1) + ' KB');
  if (font.length > LIMIT) console.log('注意：超過 100 KB');
}

main().catch(function (e) { console.error(e.message); process.exit(1); });
