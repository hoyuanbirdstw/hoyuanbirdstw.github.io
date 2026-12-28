/* 鳥種頁、寄宿、常見問題、緊急狀況、新手準備清單、隱私說明的內容。由 tools/build-articles.js 呼叫，不要單獨執行。
   鳥種資料來自 care-data.js（重點短句來自 ask-know.js 的 SHORT），問答來自 ask-qa.js，店裡的資料來自 ask-rules.js 的 SHOP。
   店裡沒提供的資料不要自己補，缺的寫「預約時一起問我們」。 */
'use strict';
module.exports = function (C) {
  const esc = C.esc, w = C.w, SITE = C.SITE, g = C.g, SHOP = g.ASK_RULES.SHOP, SHORT = g.ASK_KNOW.SHORT, QA = g.ASK_QA;
  const VET = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent('鳥 特寵 動物醫院');   // 和 ask.js 的 VET 一樣
  const UPDATED = '2026-12-28', DATE = '2026 年 12 月 28 日';
  const art = {}; w.CARE_ARTICLES.forEach(function (a) { art[a.slug] = a; });
  const ext = function (url, t) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + t + '</a>'; };
  // 同一個單位有好幾篇時加上說明或編號，才分得出來
  const ABOUT = { vet: '看獸醫', hazard: '居家危險', pStress: '壓力', pCage: '籠子' };
  const srcs = function (keys, about) {
    const n = {};
    return keys.map(function (k) {
      const s = QA.S[k]; if (!s) throw new Error('沒有這個來源：' + k);
      n[s[0]] = (n[s[0]] || 0) + 1;
      return ext(s[1], esc(s[0]) + (about && ABOUT[k] ? '（' + ABOUT[k] + '）' : n[s[0]] > 1 ? '（' + n[s[0]] + '）' : ''));
    }).join('、');
  };

  /* 共用外框。trail：麵包屑 [[文字, 網址], …]，最後一個是這一頁 */
  function shell(o) {
    const sub = o.file.includes('/'), url = SITE + o.file, full = o.title + '｜禾園鳥坊', b = sub ? '../' : '', fix = sub ? C.up : function (x) { return x; };
    if ([...o.desc].length > 110) throw new Error(o.file + ' 描述太長');
    // 選單標出目前這一頁（鳥種頁標「鳥種介紹」）
    const cur = o.menu || o.file;
    let head = C.rootTop.replace(/ class="current" aria-current="page"/, '');
    if (head.includes('<li><a href="' + cur + '">')) head = head.replace('<li><a href="' + cur + '">', '<li><a href="' + cur + '" class="current"' + (o.menu ? '' : ' aria-current="page"') + '>');
    else if (!o.noMenu) throw new Error('選單沒有這一頁：' + cur);
    return `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<!-- 由 tools/build-articles.js（內容在 tools/pages.js）產生，不要手動改 -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${C.csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(full)}</title>
<link rel="icon" href="${b}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${b}apple-touch-icon.png">
<link rel="canonical" href="${url}">
<meta name="description" content="${esc(o.desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="禾園鳥坊">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="禾園鳥坊　台中霧峰在地鳥店">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${SITE}og-image.jpg">
${C.crumbLd(o.trail, url)}
${fix(C.fontLink)}<link rel="stylesheet" href="${b}care/page.css">
<link rel="stylesheet" href="${b}pages.css">
</head>
<body id="top">

${fix(head)}<main class="wrap c-main a-main${o.cls ? ' ' + o.cls : ''}">
${fix(C.crumbs(o.trail))}
${fix(o.main)}
</main>

${fix(C.rootBottom)}<script src="${b}line-config.js"></script>
<script src="${b}ask-open.js"></script>
<script src="${b}announce.js"></script>
<script src="${b}care/page.js"></script>
${(o.scripts || []).map(function (s) { return '<script src="' + b + s + '"></script>\n'; }).join('')}${C.beacon}</body>
</html>
`;
  }
  const HOME = ['首頁', 'index.html'];
  const close = '<div class="g-close">\n<p>還有問題嗎？</p>\n<a class="btn btn-main g-big" href="ask.html">問小幫手</a>\n</div>';
  const out = {};

  /* ---------- 1. 鳥種頁 ---------- */
  const MINE = '〔本店經驗〕';
  function rows(list) {
    return list.map(function (r) {
      const src = r.src ? ' <span class="c-st">' + r.src.split(',').map(function (n) { return '[' + n + ']'; }).join('') + '</span>' : '';
      return '<tr><th scope="row">' + r.k + '</th><td>' + (r.v ? r.v + src : '') + (r.mine ? '<span class="c-mine"><b>' + MINE + '</b>' + r.mine + '</span>' : '') + '</td></tr>';
    }).join('\n');
  }
  // 每一欄放在哪一段；有新的欄位名稱沒列到就停下來，不會漏掉
  const PART = { 體型: 'body', 外觀: 'body', 公母: 'body', 特色: 'body', 壽命: 'life', 叫聲: 'voice', 個性: 'voice', 特殊行為: 'voice', 飲食重點: 'feed', 照顧小提醒: 'cage', 溫度: 'cage', 適合新手嗎: 'who', 和其他鳥: 'who', 特別注意: 'warn', 健康注意: 'warn', 情緒健康: 'warn' };
  const RULE = '<p>籠子的共通原則：長、寬、高都至少要是鳥張開翅膀寬度的 1.5 倍，不要放在廚房、窗邊和冷氣出風口。做法和來源看「<a href="care/cage.html">' + art.cage.title + '</a>」。</p>';
  function related(s) {
    const a = s.group === 'finch' ? ['cage', 'vegetables', 'unsafe-food', 'warm-sun-bath', 'sick-signs', 'weight'] : ['cage', 'daily-menu', 'pellets', 'unsafe-food', 'play', 'sick-signs'];
    if (s.id === 'lory') a.splice(a.indexOf('daily-menu'), 2);          // 吸蜜吃花蜜飼料，種子和滋養丸的文章不適用
    if (s.group === 'large') a.push('big-parrots');
    return a.concat('cost');
  }
  function species(s) {
    const p = w.CARE_PHOTOS[s.id], f = '../photos/species/' + p.file.replace(/\.jpg$/, ''), c = s.cites, sz = ' sizes="(max-width: 640px) 100vw, 720px"';
    const parts = { body: [], life: [], voice: [], feed: [], cage: [], who: [], warn: [] };
    s.profile.forEach(function (r) { if (!r.v && !r.mine) return; if (!PART[r.k]) throw new Error('tools/pages.js 沒有列到這個欄位：' + r.k); parts[PART[r.k]].push(r); });
    parts.feed = parts.feed.concat(s.feed.filter(function (r) { return r.v || r.mine; }));
    const sec = function (t, id, extra) { return parts[id].length || extra ? '<h2>' + t + '</h2>\n' + (parts[id].length ? '<div class="c-tablewrap"><table class="c-table"><tbody>\n' + rows(parts[id]) + '\n</tbody></table></div>\n' : '') + (extra || '') : ''; };
    const facts = ['叫聲', '壽命', '體型', '適合誰'].map(function (k, i) { return [k, SHORT[s.id][i]]; }).filter(function (x) { return x[1] && x[1] !== C.NO; });
    const has = JSON.stringify(s.profile.concat(s.feed)).includes('"mine":"');
    const same = w.CARE_SPECIES.filter(function (x) { return x.group === s.group && x !== s; });
    const grp = w.CARE_GROUPS.filter(function (x) { return x.id === s.group; })[0].name;
    const life = SHORT[s.id][1], cs = w.CARE_CITES_SRC;
    const cites = '<tr class="' + (c.level === 'I' ? 'cites-i' : '') + '"><th scope="row">保育等級（CITES）</th><td><span class="c-pill' + (c.level === 'I' ? ' i' : '') + '">' + c.badge + '</span> ' + c.note + ' <span class="c-st">[CITES]</span></td></tr>';
    const main = `<article>
<h1 class="c-dname">${s.name}</h1>
<p class="p-sub">${esc(s.members)}</p>
<p class="c-sold"><span class="c-tag">${s.sold ? '本店曾販售' : '照顧資料'}</span><span>${s.sold ? '不一定隨時有貨' : '一般照顧說明'}</span></p>
${c.level === 'I' ? '<p><span class="c-pill i">CITES ' + c.badge + '</span></p>\n' : ''}<figure class="c-fig"><picture><source type="image/webp" srcset="${f}-240.webp 240w, ${f}.webp ${p.w}w"${sz}><img src="${f}.jpg" srcset="${f}-240.jpg 240w, ${f}.jpg ${p.w}w"${sz} width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" decoding="async" style="object-position:${p.pos}"></picture>
<figcaption>照片：${esc(p.author)}，${ext(p.licenseUrl, esc(p.license))}，來源：${ext(p.page, 'Wikimedia Commons')}（已縮小裁切）</figcaption></figure>
<p class="c-names">英文名：${s.names}</p>
<div class="a-body">
<h2>先看重點</h2>
<dl class="p-facts">
${facts.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('\n')}
</dl>
<p class="p-sub">完整說明和來源編號看下面。</p>
${sec('體型和外觀', 'body')}${sec('壽命', 'life')}${sec('叫聲和個性', 'voice')}${sec('飲食', 'feed')}${sec('籠子和日常照顧', 'cage', RULE)}${sec('適合誰', 'who')}<h2>注意事項</h2>
<div class="c-tablewrap"><table class="c-table"><tbody>
${rows(parts.warn)}${cites}
</tbody></table></div>
</div>
<div class="a-refs">
<h2>資料來源</h2>
${s.lowSource ? '<p class="c-warn">資料來源：飼料公司，非獸醫撰寫</p>\n' : ''}<ul class="c-srclist">
${has ? '<li><span class="c-n">' + MINE + '</span>禾園鳥坊的店內經驗，不是獸醫或文獻資料；和獸醫建議不同時兩者並列，請依鳥的狀況判斷</li>\n' : ''}${s.sources.map(function (x, i) { return '<li><span class="c-n">[' + (i + 1) + ']</span>' + esc(x.orgZh || x.org) + '〈' + (x.url ? ext(x.url, esc(x.title)) : esc(x.title)) + '〉' + (x.by ? '，' + esc(x.by) : '') + '</li>'; }).join('\n')}
<li><span class="c-n">[CITES]</span>CITES 官方〈${ext(cs.url, esc(cs.title))}〉（${cs.note}）</li>
</ul>
</div>
<p class="c-disc">本文為一般照顧資訊，不能取代獸醫診斷。</p>
</article>
${close}
<nav class="a-more" aria-label="相關文章">
<h2>相關文章</h2>
<ul>
${related(s).map(function (k) { return '<li><a href="care/' + k + '.html">' + art[k].title + '</a></li>'; }).join('\n')}
</ul>
</nav>
<nav class="a-more" aria-label="其他${grp}">
<h2>其他${grp}</h2>
<ul class="p-links">
${same.map(function (x) { return '<li><a href="species/' + x.id + '.html">' + x.name + '</a></li>'; }).join('\n')}
</ul>
</nav>`;
    return shell({ file: 'species/' + s.id + '.html', menu: 'care.html#species', title: s.name + '怎麼養？壽命、叫聲、飲食和籠子',
      desc: s.name + '的照顧資料：壽命' + life.replace(/（.*/, '') + '，還有體型、叫聲、飲食、籠子、適合誰和注意事項，每一項都標來源。', trail: [HOME, ['鳥種介紹', 'care.html#species'], [s.name]], main: main });
  }
  w.CARE_SPECIES.forEach(function (s) { out['species/' + s.id + '.html'] = species(s); });

  /* ---------- 2. 寄宿 ---------- */
  out['boarding.html'] = shell({ file: 'boarding.html', title: '鳥類寄宿：費用、試算和預約', trail: [HOME, ['鳥類寄宿']],
    desc: '禾園鳥坊的鳥類寄宿：大型鳥每天 $' + SHOP.big + '，中小型鳥每天 $' + SHOP.small + '，只收健康的成鳥。可以先試算費用，看預約流程和寄宿前要準備什麼。',
    scripts: ['ask-rules.js', 'boarding.js'], main: `<h1>鳥類寄宿</h1>
<p class="p-lead">過年過節、出遠門、出去玩，鳥寶交給我們照顧，玩得放心！</p>
<p class="p-must">只收健康的成鳥</p>
<div class="a-body">
<h2>寄宿費用</h2>
<ul class="p-price">
<li><span>大型鳥</span><b>$${SHOP.big}／天</b></li>
<li><span>中小型鳥</span><b>$${SHOP.small}／天</b></li>
</ul>
<p>每隻每天的價格。天數算法和費用以店家確認為準。</p>
<h2>費用試算</h2>
<noscript><p>試算需要開啟 JavaScript。也可以自己算：每天的價格 × 隻數 × 天數。</p></noscript>
<form class="b-form" id="b-form" hidden>
<fieldset><legend>鳥的大小</legend>
<div class="b-size"><label><input type="radio" name="size" value="small" checked>中小型鳥</label><label><input type="radio" name="size" value="big">大型鳥</label></div></fieldset>
<div class="b-nums">
<div><label class="b-lab" for="b-days">寄宿幾天</label><div class="b-num"><button type="button" data-for="days" data-step="-1" aria-label="減少一天">−</button><input class="sp-in" id="b-days" name="days" type="number" inputmode="numeric" min="1" max="90" value="3"><button type="button" data-for="days" data-step="1" aria-label="增加一天">＋</button></div></div>
<div><label class="b-lab" for="b-count">幾隻鳥</label><div class="b-num"><button type="button" data-for="count" data-step="-1" aria-label="減少一隻">−</button><input class="sp-in" id="b-count" name="count" type="number" inputmode="numeric" min="1" max="30" value="1"><button type="button" data-for="count" data-step="1" aria-label="增加一隻">＋</button></div></div>
</div>
<output class="b-out" id="b-out" for="b-days b-count"></output>
</form>
<p class="p-sub">在您的手機或電腦上算，不會送出。不確定算大型還是中小型，可以問我們。</p>
<h2>預約流程</h2>
<ol class="b-steps">
<li><b>先確認鳥的狀況</b>：只收健康的成鳥。</li>
<li><b>提早用電話或 LINE 預約</b>：過年期間名額有限。</li>
<li><b>告訴我們</b>：送來和接回的日期、鳥種、體型、幾隻，還有要特別注意的地方。</li>
<li><b>等店家回覆</b>：店家確認有名額、日期和費用後，才算預約成功。</li>
</ol>
<div class="p-acts"><a class="btn btn-line" href="https://lin.ee/Vwu8NPG" data-line>用 LINE 預約</a><a class="btn btn-sub" href="tel:+886423399125">打電話 ${SHOP.phone}</a></div>
<p class="p-sub" style="margin-top:12px">營業時間：${SHOP.hours}</p>
<h2>寄宿前準備</h2>
<ul>
<li><b>預約時一起問</b>：籠子、飼料要不要自己帶，幾點可以送來和接回。</li>
<li><b>寫下平常的作息和吃的東西</b>：平常吃哪一種飼料、一天幾次、有沒有不能吃的。突然換飼料、換位置，都會讓鳥有壓力。</li>
<li><b>提早幾天習慣提籠</b>：選通風、穩固的，裡面有固定的低站架，或鋪布讓牠抓得住。</li>
<li><b>路上避免太熱或太冷</b>：不要放在冷氣出風口旁，也不要直接曝曬。</li>
<li><b>出發前看精神、食慾和便便</b>：和平常不一樣就先不要送來，帶去看鳥科獸醫。可以對照「<a href="care/sick-signs.html">${art['sick-signs'].title}</a>」。</li>
<li><b>量一次體重記下來</b>：接回家後可以比較，做法看「<a href="care/weight.html">${art.weight.title}</a>」。</li>
</ul>
</div>
<div class="a-refs"><h2>資料來源</h2><p>費用、收什麼鳥和預約方式是本店的規定。提籠和路上的建議：${srcs(['rTrain', 'pCanary', 'manage'])}；換環境的壓力：${srcs(['pStress'])}。</p></div>` });

  /* ---------- 3. 常見問題 ---------- */
  const show = QA.L.filter(function (x) { return x.t !== 'shop' && x.t !== 'none'; });       // 問老闆的、查不到資料的不列
  const cats = Array.from(new Set(show.map(function (x) { return x.c; })));
  function answer(x) {
    let h = '';
    const mine = /本店/.test(JSON.stringify(x.a));
    if (typeof x.a === 'object') {
      h += '<table class="f-cmp"><thead><tr><td></td>' + x.a.h.map(function (n) { return '<th scope="col">' + esc(n) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        x.a.r.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      h += '<p class="f-src">來源：' + x.a.h.map(function (n, i) { return x.a.l[i] ? '<a href="species/' + x.a.l[i] + '.html">' + esc(n) + '的完整資料和來源</a>' : '<a href="care.html#species">各種' + esc(n) + '的資料和來源</a>'; }).join('、') + (mine ? '。標「本店」的是店內經驗，不是獸醫資料' : '') + '</p>';
      return h;
    }
    h += '<p>' + esc(x.a).replace('〔本店經驗〕', '<b>〔本店經驗〕</b>') + '</p>';
    if (x.t === 'web') h += '<p><span class="f-tag">多個養鳥網站的共同建議，非獸醫資料</span></p>';
    if (x.s && x.s.length) h += '<p class="f-src">來源：' + (mine ? '本店經驗、' : '') + srcs(x.s) + '</p>';
    else if (x.art) h += '<p class="f-src">來源：寫在下面的文章裡</p>';
    else if (!/沒有查到/.test(x.a)) throw new Error('第 ' + x.i + ' 題沒有來源');
    if (x.art) h += '<p class="f-more"><a href="' + x.art[1] + '">看文章：' + x.art[0] + ' →</a></p>';
    if (x.c === '緊急') h += '<p class="f-more"><a href="emergency.html#e' + x.i + '">看緊急狀況頁 →</a></p>';
    return h;
  }
  out['faq.html'] = shell({ file: 'faq.html', title: '養鳥常見問題', trail: [HOME, ['常見問題']], scripts: ['faq.js'],
    desc: '養鳥常見問題 ' + show.length + ' 題：能不能吃、叫聲、換羽、訓練、外出、繁殖和看醫生，可以搜尋和分類，附資料來源。',
    main: `<h1>常見問題</h1>
<p class="p-lead">共 ${show.length} 題，附資料來源。鳥受傷或不舒服，請先看<a href="emergency.html">緊急狀況</a>。</p>
<div id="f-tools" hidden>
<label class="b-lab" for="f-q">搜尋問題</label>
<input class="sp-in" id="f-q" type="search" maxlength="40" autocomplete="off" placeholder="例如：蘋果、換羽、咬人">
<div class="sp-cats" id="f-cats" role="group" aria-label="問題分類"><button type="button" class="sp-cat" data-cat="" aria-pressed="true">全部</button>${cats.map(function (c) { return '<button type="button" class="sp-cat" data-cat="' + c + '" aria-pressed="false">' + c + '</button>'; }).join('')}</div>
<p class="sp-count" id="f-count" role="status"></p>
</div>
<div id="f-none" class="g-close" hidden><p>找不到答案？</p><a class="btn btn-main g-big" href="ask.html">問小幫手</a></div>
${cats.map(function (c) { return '<section class="f-sec" data-cat="' + c + '">\n<h2>' + c + '</h2>\n' + show.filter(function (x) { return x.c === c; }).map(function (x) { return '<details class="c-q" id="q' + x.i + '"><summary><span>' + esc(x.q) + '</span></summary><div class="c-a">' + answer(x) + '</div></details>'; }).join('\n') + '\n</section>'; }).join('\n')}
<p class="c-disc">以上為一般照顧資訊，不能取代獸醫診斷。</p>` });

  /* ---------- 4. 緊急狀況 ---------- */
  const urgent = QA.L.filter(function (x) { return x.c === '緊急'; });
  out['emergency.html'] = shell({ file: 'emergency.html', title: '鳥的緊急狀況：先聯絡鳥科獸醫', cls: 'e-main', trail: [HOME, ['緊急狀況']],
    desc: '鳥流血、喘不過氣、撞到窗戶、吃到酪梨或巧克力、吸到不沾鍋油煙、卡蛋、抽搐時怎麼辦。先聯絡鳥科獸醫，再看等待和路上可以做什麼。',
    main: `<h1>鳥的緊急狀況</h1>
<div class="e-top">
<p>請立刻聯絡鳥科獸醫，不要在家觀察。</p>
<a class="e-vet" href="${VET}" target="_blank" rel="noopener">找附近的鳥科獸醫</a>
<p>會開啟 Google 地圖。出發前先打電話確認有看鳥。</p>
</div>
<h2>發生什麼事？</h2>
<ul class="e-list">
${urgent.map(function (x) { return '<li><a href="#e' + x.i + '">' + esc(x.q.replace(/怎麼辦？$/, '')) + '</a></li>'; }).join('\n')}
</ul>
${urgent.map(function (x) { return '<section class="e-item" id="e' + x.i + '">\n<h2>' + esc(x.q) + '</h2>\n<p>' + esc(x.a) + '</p>\n<p class="f-src">來源：' + srcs(x.s) + '</p>\n</section>'; }).join('\n')}
<section class="e-item">
<h2>不要自己做的事</h2>
<p>不要自己餵藥、催吐或灌食，交給鳥科獸醫判斷。</p>
<p>不確定算不算緊急，可以看「<a href="care/sick-signs.html">${art['sick-signs'].title}</a>」和「<a href="care/before-the-vet.html">${art['before-the-vet'].title}</a>」。</p>
</section>
<p class="c-disc">這一頁不能取代獸醫診斷。本店不是動物醫院，沒辦法幫您判斷病情。</p>` });

  /* ---------- 5. 新手準備清單 ---------- */
  // [id（不要改，客人的勾選靠它記）, 標題, 說明, 文章 slug]
  const LIST = [
    ['決定養之前', [
      ['think-life', '全家都同意，也想過以後誰照顧', '很多鳥可以活幾十年', 'before-you-start'],
      ['think-voice', '住的地方可以接受鳥的叫聲', '每種鳥差很多，先看鳥種介紹裡的叫聲'],
      ['think-cost', '算過每個月的花費和看醫生的準備金', '飼料、蔬果、玩具、清潔用品，還有醫療費', 'cost'],
      ['vet', '找好會看鳥的獸醫', '趁鳥健康時先找好，打電話問清楚有沒有看鳥']]],
    ['要買的東西', [
      ['cage', '大小合適的籠子', '長、寬、高都至少是鳥張開翅膀寬度的 1.5 倍', 'cage'],
      ['perch', '粗細不同的站架幾根', '天然木頭最好，不要用砂紙站架'],
      ['bowls', '食盆和水盆', '每天都要洗，多準備一組比較方便替換'],
      ['food', '適合這種鳥的飼料', '先問原本吃什麼，要換飼料再慢慢換', 'pellets'],
      ['toys', '安全的玩具', '紙板、紙、軟木頭，或咬不下來的硬塑膠，不要有會掉的小零件', 'play'],
      ['paper', '墊籠底的紙', '報紙、紙巾或牛皮紙，每天更換'],
      ['bath', '洗澡用的水盆', '', 'warm-sun-bath'],
      ['scale', '以公克為單位的電子秤', '每週固定時間量一次體重', 'weight'],
      ['carrier', '外出提籠', '通風、穩固，裡面有固定的低站架，或鋪布讓牠抓得住']]],
    ['家裡先整理好', [
      ['place', '籠子的位置選好了', '避開廚房、窗邊和冷氣出風口', 'cage'],
      ['pan', '不用不沾鍋', '過熱會放出有毒氣體，鳥吸到可能突然死亡'],
      ['window', '出籠的地方門窗關得好', '也要關掉電風扇和爐火'],
      ['wires', '電線、清潔劑和藥品收好', ''],
      ['water', '馬桶蓋上，水槽和鍋子不留水', ''],
      ['danger-food', '全家都知道鳥不能吃什麼', '例如酪梨和巧克力', 'unsafe-food']]],
    ['帶回家之後', [
      ['check', '帶去給鳥科獸醫檢查', '檢查過再和家裡其他鳥接觸', 'first-days'],
      ['routine', '作息、飼料和籠子的位置先固定', '搬家、換飼料、換位置都會讓鳥有壓力'],
      ['normal', '記下牠平常的樣子', '每天看食慾、便便和精神，才看得出哪裡不一樣', 'daily-care'],
      ['signs', '看過生病的徵兆', '', 'sick-signs']]]
  ];
  const ids = [].concat.apply([], LIST.map(function (x) { return x[1].map(function (y) { return y[0]; }); }));
  if (new Set(ids).size !== ids.length) throw new Error('準備清單的 id 重複');
  out['checklist.html'] = shell({ file: 'checklist.html', title: '新手養鳥準備清單', trail: [HOME, ['新手準備清單']], scripts: ['checklist.js'],
    desc: '第一次養鳥要準備什麼：決定養之前、要買的東西、家裡先整理好、帶回家之後，共 ' + ids.length + ' 項，可以打勾也可以列印。',
    main: `<h1>新手準備清單</h1>
<p class="p-lead">一項一項勾，帶著到店裡挑也可以。</p>
<div class="k-tools" id="k-tools" hidden><b id="k-prog" role="status"></b><button type="button" class="btn btn-sub" id="k-print">列印</button><button type="button" class="btn btn-sub" id="k-clear">清除勾選</button></div>
<p class="p-sub k-note" id="k-note" role="status"></p>
<p class="p-sub no-print">勾選只存在這支手機或這台電腦，不會送出。清除瀏覽器資料後會不見。</p>
<div class="a-body k-list" id="k-list">
${LIST.map(function (x) { return '<h2>' + x[0] + '</h2>\n<ul>\n' + x[1].map(function (y) {
      return '<li><label><input type="checkbox" id="' + y[0] + '" autocomplete="off"><span>' + y[1] + (y[2] ? '<small>' + y[2] + '</small>' : '') + '</span></label>' + (y[3] ? '<a href="care/' + y[3] + '.html">' + art[y[3]].title + ' →</a>' : y[0] === 'think-voice' ? '<a href="care.html#species">看鳥種介紹 →</a>' : '') + '</li>';
    }).join('\n') + '\n</ul>'; }).join('\n')}
</div>
<div class="a-refs"><h2>資料來源</h2><p>${srcs(['vet', 'hazard', 'ufl', 'pTiel', 'pFinch', 'pStress', 'pCage', 'rTrain'], true)}，以及各項連結的文章。</p></div>
<div class="g-close">
<p>不知道怎麼挑，可以先問問看</p>
<a class="btn btn-main g-big" href="ask.html">問小幫手</a>
</div>` });

  /* ---------- 7. 隱私說明：照程式實際的做法寫，改了小幫手、統計或外部服務時要一起改 ---------- */
  out['privacy.html'] = shell({ file: 'privacy.html', noMenu: true, title: '隱私說明', trail: [HOME, ['隱私說明']],
    desc: '禾園鳥坊網站的隱私說明：不用註冊、不收姓名電話。說明小幫手、流量統計、鳥的資料庫和地圖各會處理哪些資料。',
    main: `<h1>隱私說明</h1>
<p class="p-lead">最後更新：<time datetime="${UPDATED}">${DATE}</time></p>
<div class="a-body">
<h2>先說重點</h2>
<ul>
<li>看網站不用註冊，網站上沒有要您填姓名、電話或地址的地方。</li>
<li>小幫手的對話，我們不儲存。</li>
<li>網站有用到其他公司的服務，它們會收到您的 IP 位址等連線資料，下面一項一項說明。</li>
</ul>
<h2>問小幫手</h2>
<ul>
<li>營業時間、地址、寄宿費試算直接在您的瀏覽器裡回答，問題不會送出去。整理好的常見問題大多也是。</li>
<li>兩種情況會送出問題：瀏覽器答不出來，或您說的像是鳥不舒服、出了狀況，需要確認是不是緊急。問題會送到我們放在 Cloudflare 的程式，由 Cloudflare 的 AI 服務（Workers AI）找答案或判斷是不是緊急。送出的有：這次的問題、最近最多 3 則您問過的問題，以及防機器人的驗證碼。</li>
<li>問題裡有電話或 email，會先擋下來，不送給 AI。其他個人資料不一定擋得到，請不要輸入。</li>
<li>我們的程式不儲存問題和回答，也不寫進紀錄。紀錄裡只有結果代碼、問題類別、花的時間、用量和今天第幾次。</li>
<li>為了避免被大量使用，會用 IP 位址限制每分鐘的次數。每天的總次數只存日期和數字。</li>
<li>Cloudflare 的文件說明，一般的 AI 請求處理完就不保留內容，也不拿來訓練 AI；依法律或安全需要時有例外。${ext('https://developers.cloudflare.com/workers-ai/platform/data-usage/', '看 Workers AI 的資料說明')}</li>
<li>點到小幫手的輸入框時，會載入 Cloudflare Turnstile 檢查是不是機器人，它會處理 IP 位址、瀏覽器資訊等訊號。${ext('https://www.cloudflare.com/turnstile-privacy-policy/', '看 Turnstile 的隱私說明')}</li>
<li>按「上網查這題」時，會把問題帶到 Google 搜尋。</li>
</ul>
<h2>流量統計</h2>
<p>網站用 Cloudflare Web Analytics 看有多少人來、看了哪些頁、開啟速度。Cloudflare 說明這項服務不收集也不使用訪客的個人資料。${ext('https://developers.cloudflare.com/web-analytics/about/', '看 Web Analytics 的說明')}</p>
<h2>在店鳥類的資料</h2>
<p>鳥的名稱、介紹和照片放在 Supabase。打開首頁，或在小幫手問「現在有什麼鳥」時，您的瀏覽器會直接向 Supabase 讀取，只讀不寫，不會送出您填的東西。讀資料用的程式從 jsDelivr 載入。這兩個服務會收到您的 IP 位址等連線資料。</p>
<h2>網站主機和地圖</h2>
<ul>
<li>網站放在 GitHub Pages。GitHub 說明，為了安全，會記錄並保存訪客的 IP 位址。${ext('https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection', '看 GitHub Pages 的說明')}</li>
<li>首頁「到店資訊」有嵌入 Google 地圖，捲到附近時會載入，由 Google 處理連線資料，也可能使用 Cookie。${ext('https://policies.google.com/privacy', '看 Google 的隱私權政策')}</li>
</ul>
<h2>存在您手機或電腦裡的東西</h2>
<ul>
<li>新手準備清單的勾選，存在您的瀏覽器裡，不會送出。按「清除勾選」或清除瀏覽器資料就會刪除。</li>
<li>「哪種鳥適合我？」的選擇只留在目前的分頁，不會送出。</li>
<li>寄宿費試算、常見問題的搜尋和鳥種搜尋，輸入的內容不儲存也不送出。</li>
<li>我們自己的程式沒有使用 Cookie。</li>
</ul>
<h2>LINE、電話和社群</h2>
<p>您用 LINE、電話、Facebook 或 Instagram 聯絡我們時，內容由您和我們，以及那些服務處理，不經過這個網站。在鳥種介紹按「用 LINE 問我們」，會把您輸入的鳥名帶進 LINE，按傳送才會送出。</p>
<h2>有問題可以問我們</h2>
<p>對這份說明有疑問，歡迎打電話 <a href="tel:+886423399125">${SHOP.phone}</a>，或用頁首的 LINE 圖示聯絡我們。</p>
</div>` });

  return { files: out, updated: UPDATED };
};
