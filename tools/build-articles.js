/* 產生養鳥知識的文章頁 care/*.html、鳥種頁 species/*.html、寄宿、常見問題、緊急狀況、準備清單、隱私說明、
   小幫手頁 ask.html、共用樣式 care/page.css 和 sitemap.xml。不要手動改產生的檔案。

       node tools/build-articles.js          重新產生
       node tools/build-articles.js --check  只檢查產生的檔案是不是最新，不是就回傳錯誤碼 1

   內文來自 care-topics.js，標題、分類、圖片、日期來自 care-articles.js，
   鳥種頁到隱私說明的內容在 tools/pages.js（問答來自 ask-qa.js，店裡的資料來自 ask-rules.js）。
   頁首、選單、頁尾、養鳥知識的樣式取自 care.html（全站共用的樣式在 site.css、選單程式在 menu.js），所以改了 care.html 的共用部分也要重新執行。
   標題有新字時，接著執行 node tools/title-font.js。care/page.js 是手寫的，不會被覆蓋。 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://hoyuanbirdstw.github.io/';
const read = function (f) { return fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n'); };
const esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
const plain = function (s) { return s.replace(/<span class="rk">.*?<\/span>/g, '').replace(/<[^>]+>/g, ''); };

const w = {};
['care-data.js', 'care-topics.js', 'care-articles.js'].forEach(function (f) { new Function('window', read(f))(w); });
const topics = {};
w.CARE_TOPICS.forEach(function (t) { topics[t.id] = t; });

const care = read('care.html');
function between(a, b) {
  const i = care.indexOf(a), j = care.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error('care.html 找不到：' + a);
  return care.slice(i, j);
}
// 文章頁在 care/ 裡，站內的相對路徑要往上一層
function up(html) {
  return html.replace(/\b(href|src)="(?!https?:|tel:|mailto:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
}
const css = between('<style>\n', '</style>').slice(8).replace(/url\("(?!data:|\.\.\/)/g, 'url("../');
const fontLink = (/<link rel="preload" as="font"[^>]*>\n<link rel="stylesheet" href="site\.css">\n/.exec(care) || [''])[0];
if (!fontLink) throw new Error('care.html 的 <head> 找不到字型和 site.css');
const top = up(between('<!-- 公告列', '<main '));
const bottom = up(between('<footer>', '<script src="line-config.js">'));
const beacon = between('<!-- Cloudflare Web Analytics -->', '</body>');

// 麵包屑：[[文字, 網址], …]，最後一個是這一頁，不放連結
function crumbs(t) {
  return '<nav class="crumbs" aria-label="麵包屑"><ol>' + t.map(function (x, i) { return i < t.length - 1 ? '<li><a href="' + x[1] + '">' + esc(x[0]) + '</a></li>' : '<li aria-current="page"><span>' + esc(x[0]) + '</span></li>'; }).join('') + '</ol></nav>';
}
function crumbLd(t, url) {
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: t.map(function (x, i) {
    return { '@type': 'ListItem', position: i + 1, name: x[0], item: i === t.length - 1 ? url : SITE + (x[1] === 'index.html' ? '' : x[1]) };
  }) }).replace(/</g, '\\u003c') + '</script>';
}

function pick(id) { // '主題/第幾個' → 內容
  const p = id.split('/');
  return { topic: topics[p[0]], i: +p[1], item: topics[p[0]].items[+p[1]] };
}
function block(b) {
  const li = function (a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join('\n'); };
  if (b.p) return '<p>' + b.p + '</p>';
  if (b.ul) return '<ul>\n' + li(b.ul) + '\n</ul>';
  if (b.ol) return '<ol>\n' + li(b.ol) + '\n</ol>';
  if (b.shop) return '<div class="c-shop"><b class="c-shop-label">本店做法</b><p class="c-shop-body">' + b.shop + '</p></div>';
  throw new Error('不認得的內容區塊：' + Object.keys(b));
}
function refLine(r, letter, mine) {
  if (r.note || r.plain) return '<li>' + (r.note || r.plain) + '</li>';
  const t = r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.t) + '</a>' : esc(r.t);
  return '<li>' + (r.m ? '〔' + letter(r.m) + '〕' : '') + (r.u ? (mine ? r.u : r.u.replace('（本店經驗除外）', '')) + '：' : '') + esc(r.o) + '〈' + t + '〉' + (r.x || '') + '</li>';
}
function refsOf(a, body) {
  const out = a.refs.map(function (id) {
    const p = id.split('/'), r = topics[p[0]].refs[+p[1]];
    if (!r) throw new Error(a.slug + ' 沒有這個來源：' + id);
    return r;
  });
  // faq 的來源依內文標記帶入，標了卻找不到就停下來
  const marks = new Set((body.match(/〔([A-Z]|本店)〕/g) || []));
  topics.faq.refs.forEach(function (r) {
    const m = r.m ? '〔' + r.m + '〕' : r.plain && r.plain.slice(0, 4);
    if (marks.delete(m)) out.push(r);
  });
  if (marks.size) throw new Error(a.slug + ' 內文有標記但沒有來源：' + Array.from(marks));
  if (!out.length) throw new Error(a.slug + ' 沒有來源');
  return out;
}
function figure(a) {
  if (a.photo) {
    const f = '../' + a.photo.file, sz = 'sizes="(max-width: 640px) 100vw, 600px"';
    return '<figure class="c-fig"><picture><source type="image/webp" srcset="' + f + '-640.webp 640w, ' + f + '.webp ' + a.photo.w + 'w" ' + sz + '>' +
      '<img src="' + f + '.jpg" srcset="' + f + '-640.jpg 640w, ' + f + '.jpg ' + a.photo.w + 'w" ' + sz + ' width="' + a.photo.w + '" height="' + a.photo.h + '" alt="' + esc(a.photo.alt) + '" decoding="async"></picture><figcaption>照片：禾園鳥坊店內</figcaption></figure>\n';
  }
  if (a.species) {
    const p = w.CARE_PHOTOS[a.species], f = '../photos/species/' + p.file.replace(/\.jpg$/, '');
    return '<figure class="c-fig"><picture><source type="image/webp" srcset="' + f + '.webp"><img src="' + f + '.jpg" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.alt) + '" decoding="async"></picture>' +
      '<figcaption>照片：' + esc(p.author) + '，<a href="' + esc(p.licenseUrl) + '" target="_blank" rel="noopener">' + esc(p.license) + '</a>，來源：<a href="' + esc(p.page) + '" target="_blank" rel="noopener">Wikimedia Commons</a>（已縮小裁切）</figcaption></figure>\n';
  }
  if (!w.CARE_ART_ICONS[a.icon]) throw new Error(a.slug + ' 沒有照片也沒有圖示');
  return '';
}

function page(a) {
  const cat = topics[a.cat], many = a.from.length > 1;
  const body = a.from.map(function (id, n) {
    const x = pick(id);
    // group 是說明「後面幾題只是參考」，跟著那幾題一起放
    const g = x.topic.items.slice(0, x.i).filter(function (y) { return y.group; }).pop();
    return (many ? '<h2 id="q' + (n + 1) + '">' + x.item.q + '</h2>\n' : '') + (g ? '<p class="c-intro">' + g.text + '</p>\n' : '') + x.item.body.map(block).join('\n');
  }).join('\n').replace(/〈健康警訊〉/g, '〈<a href="../care.html#health">健康警訊</a>〉');
  const refs = refsOf(a, body);
  // 來源編號每篇都從 A 開始，依內文出現的順序；來源清單也照這個順序
  const order = Array.from(new Set((body.match(/〔[A-Z]〕/g) || []).map(function (m) { return m[1]; })));
  const letter = function (m) { return String.fromCharCode(65 + order.indexOf(m)); };
  const text = body.replace(/〔([A-Z])〕/g, function (_, m) { return '〔' + letter(m) + '〕'; });
  refs.sort(function (x, y) { return order.indexOf(x.m) - order.indexOf(y.m); });
  const all = [];
  a.from.forEach(function (id) { pick(id).item.body.forEach(function (b) { if (b.p || b.ul) all.push(plain(b.p || b.ul.join('；'))); }); });
  let desc = all.join('');
  if (desc.length > 90) desc = desc.slice(0, 89) + '…';
  const url = SITE + 'care/' + a.slug + '.html', d = a.updated.split('-').map(Number);
  const img = a.photo ? SITE + a.photo.file + '.jpg' : SITE + 'og-image.jpg';
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, dateModified: a.updated, inLanguage: 'zh-Hant-TW', mainEntityOfPage: url, image: img,
    author: { '@type': 'Organization', name: '禾園鳥坊', url: SITE }, publisher: { '@type': 'Organization', name: '禾園鳥坊', url: SITE } }).replace(/</g, '\\u003c');
  const more = w.CARE_ARTICLES.filter(function (x) { return x.cat === a.cat && x !== a; });
  const trail = [['首頁', 'index.html'], ['養鳥知識', 'care.html'], [cat.title, 'care.html#' + a.cat], [a.title]];
  return `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<!-- 由 tools/build-articles.js 產生，不要手動改 -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#FFFFFF">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://kxaqytzfufaltpgmtrks.supabase.co https://hoyuan-chat.hoyuanbirds.workers.dev https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(a.title)}｜禾園鳥坊</title>
<link rel="icon" href="../favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="canonical" href="${url}">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="禾園鳥坊">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${esc(a.title)}｜禾園鳥坊">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="禾園鳥坊　台中霧峰在地鳥店">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(a.title)}｜禾園鳥坊">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}og-image.jpg">
<script type="application/ld+json">${ld}</script>
${crumbLd(trail, url)}
${up(fontLink)}<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="../pages.css">
</head>
<body id="top">

${top}<main class="wrap c-main a-main">
${up(crumbs(trail))}
<article>
<h1>${a.title}</h1>
<p class="a-meta"><a class="c-pill" href="../care.html#${a.cat}">${cat.title}</a><span>最後整理：<time datetime="${a.updated}">${d[0]} 年 ${d[1]} 月 ${d[2]} 日</time></span></p>
${figure(a)}<div class="a-body">
${text}
</div>
<div class="a-refs">
<h2>參考來源</h2>
<ul>
${refs.map(function (r) { return refLine(r, letter, body.includes('〔本店經驗〕')); }).join('\n')}
</ul>
</div>
<p class="c-disc">本文為一般照顧資訊，不能取代獸醫診斷。${cat.extraDisclaimer ? ' ' + cat.extraDisclaimer : ''}</p>
</article>
<div class="g-close">
<p>還有問題嗎？</p>
<a class="btn btn-main g-big" href="../ask.html">問小幫手</a>
</div>
<nav class="a-more" aria-label="同類文章">
<h2>${cat.title}的其他文章</h2>
<ul>
${more.map(function (x) { return '<li><a href="' + x.slug + '.html">' + x.title + '</a></li>'; }).join('\n')}
</ul>
</nav>
</main>

${bottom}<script src="../line-config.js"></script>
<script src="../menu.js"></script>
<script src="../ask-open.js"></script>
<script src="../announce.js"></script>
<script src="page.js"></script>
${beacon}</body>
</html>
`;
}

// 小幫手頁：頁首、選單、頁尾和 care.html 一樣；程式在 ask.js，固定答案在 ask-rules.js
function askPage() {
  const g = {};
  new Function('window', read('ask-rules.js'))(g);
  const S = g.ASK_RULES.SHOP, home = read('index.html');
  // 固定答案要和首頁寫的一致
  [S.hours, S.address, S.parking, S.phone, '<span>大型鳥</span><b>$' + S.big + '／天</b>', '<span>中小型鳥</span><b>$' + S.small + '／天</b>'].forEach(function (x) {
    if (!home.includes(x)) throw new Error('ask-rules.js 和 index.html 對不上：' + x);
  });
  // 選單在首頁和 care.html 各寫一份，只差「index.html」這幾個字
  const menuOf = function (h) { return h.slice(h.indexOf('<nav class="drawer"'), h.indexOf('</nav>', h.indexOf('<nav class="drawer"'))).replace(/index\.html#/g, '#'); };
  if (menuOf(home) !== menuOf(care)) throw new Error('index.html 和 care.html 的選單不一樣');
  new Function('window', read('ask-birds.js'))(g);
  w.CARE_SPECIES.forEach(function (s) { if (!g.ASK_BIRDS.LIST.some(function (x) { return x[1] === s.id; })) throw new Error('ask-birds.js 少了鳥種：' + s.name); });
  const url = SITE + 'ask.html', title = '常見問題小幫手｜禾園鳥坊', desc = '營業時間、地址、停車、寄宿費試算，還有養鳥的問題，先問問看小幫手。答不出來的，加 LINE 直接問老闆。';
  const head = between('<!-- 公告列', '<main ');
  return `<!DOCTYPE html>
<html lang="zh-Hant-TW" class="ak-full">
<head>
<!-- 由 tools/build-articles.js 產生，不要手動改 -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#FFFFFF">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://kxaqytzfufaltpgmtrks.supabase.co https://hoyuan-chat.hoyuanbirds.workers.dev https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${title}</title>
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="canonical" href="${url}">
<meta name="description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="禾園鳥坊">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="禾園鳥坊　台中霧峰在地鳥店">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${SITE}og-image.jpg">
${fontLink}<link rel="stylesheet" href="care/page.css">
<link rel="stylesheet" href="ask.css">
</head>
<body id="top">

${head}<main class="wrap c-main ak-main">
<div class="ak-intro">
<a class="c-home" href="index.html">← 回首頁</a>
<h1>常見問題小幫手</h1>
</div>
<div id="ask-root"></div>
<noscript><p class="lead">小幫手需要開啟 JavaScript。您也可以<a href="https://lin.ee/Vwu8NPG">加 LINE</a> 或打電話 <a href="tel:+886423399125">04-2339-9125</a> 問我們。</p></noscript>
</main>

${between('<footer>', '<!-- 右下角「問小幫手」')}<script src="line-config.js"></script>
<script src="menu.js"></script>
<script src="announce.js"></script>
<script src="care/page.js"></script>
<script src="ask-config.js"></script>
<script src="ask-rules.js"></script>
<script src="ask-birds.js"></script>
<script src="ask-qa.js"></script>
<script src="ask-know.js"></script>
<script src="holidays.js"></script>
<script src="open-status.js"></script>
<script src="supabase-config.js"></script>
<script src="care-quiz.js"></script>
<script src="ask.js"></script>
${beacon}</body>
</html>
`;
}

// 每一題剛好用一次，不能漏也不能重複
const used = [].concat.apply([], w.CARE_ARTICLES.map(function (a) { return a.from; })).sort();
const want = [].concat.apply([], w.CARE_TOPICS.map(function (t) {
  return t.items.map(function (x, i) { return x.group ? null : t.id + '/' + i; }).filter(Boolean);
})).sort();
if (used.join() !== want.join()) throw new Error('有題目漏掉或重複：' + want.filter(function (x) { return !used.includes(x); }).concat(used.filter(function (x, i) { return used.indexOf(x) !== i; })));

// 鳥種頁、寄宿、常見問題、緊急狀況、準備清單、隱私說明
const g = {};
['ask-rules.js', 'ask-birds.js', 'ask-qa.js', 'ask-know.js', 'holidays.js', 'open-status.js'].forEach(function (f) { new Function('window', 'document', read(f))(g, undefined); });
if (g.OPEN_STATUS.hours !== g.ASK_RULES.SHOP.hours) throw new Error('open-status.js 和 ask-rules.js 的營業時間對不上：' + g.OPEN_STATUS.hours);
g.HOLIDAYS.forEach(function (x, i) {
  if (!/^\d{4}-\d\d-\d\d$/.test(x[0]) || isNaN(Date.parse(x[0])) || !x[1] || [null, true, false].indexOf(x[2]) < 0 || i && x[0] <= g.HOLIDAYS[i - 1][0]) throw new Error('holidays.js 這一行寫錯了（日期、名稱、null／true／false，照日期排）：' + x);
});
if (g.HOLIDAYS[g.HOLIDAYS.length - 1][0] < new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10)) console.log('注意：holidays.js 快用完了，請加上下一年的國定假日');
const extraPages = require('./pages.js')({ esc: esc, w: w, g: g, SITE: SITE, NO: '網站沒有資料', up: up, crumbs: crumbs, crumbLd: crumbLd, fontLink: fontLink, beacon: beacon,
  rootTop: between('<!-- 公告列', '<main '), rootBottom: between('<footer>', '<script src="line-config.js">'),
  csp: /<meta http-equiv="Content-Security-Policy"[^>]*>/.exec(page(w.CARE_ARTICLES[0]))[0] });

const files = { 'care/page.css': '/* 由 tools/build-articles.js 從 care.html 的 <style> 產生，不要手動改 */\n' + css };
w.CARE_ARTICLES.forEach(function (a) { files['care/' + a.slug + '.html'] = page(a); });
Object.assign(files, extraPages.files);
files['ask.html'] = askPage();
files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['', 'care.html', 'ask.html'].map(function (u) { return '<url><loc>' + SITE + u + '</loc></url>\n'; }).join('') +
  w.CARE_ARTICLES.map(function (a) { return '<url><loc>' + SITE + 'care/' + a.slug + '.html</loc><lastmod>' + a.updated + '</lastmod></url>\n'; }).join('') +
  Object.keys(extraPages.files).map(function (f) { return '<url><loc>' + SITE + f + '</loc><lastmod>' + extraPages.updated + '</lastmod></url>\n'; }).join('') + '</urlset>\n';

const old = Object.keys(files).filter(function (f) { return !fs.existsSync(path.join(ROOT, f)) || read(f) !== files[f]; });
fs.mkdirSync(path.join(ROOT, 'species'), { recursive: true });
['care', 'species'].forEach(function (d) {
  const extra = fs.readdirSync(path.join(ROOT, d)).filter(function (f) { return /\.html$/.test(f) && !files[d + '/' + f]; });
  if (extra.length) console.log('注意：' + d + '/ 裡有清單以外的頁面：' + extra.join('、'));
});
if (process.argv.includes('--check')) {
  console.log(old.length ? '不是最新：' + old.join('、') + '，請執行 node tools/build-articles.js' : '文章頁 OK（' + w.CARE_ARTICLES.length + ' 篇，另外 ' + Object.keys(extraPages.files).length + ' 頁）');
  process.exit(old.length ? 1 : 0);
}
old.forEach(function (f) { fs.writeFileSync(path.join(ROOT, f), files[f]); });
console.log('文章 ' + w.CARE_ARTICLES.length + ' 篇，其他 ' + Object.keys(extraPages.files).length + ' 頁，更新 ' + old.length + ' 個檔案');
