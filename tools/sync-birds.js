// 把後台目前公開的鳥抄一份到 birds.js（資料庫連不上時首頁用的備份）。每次 push 前執行：node tools/sync-birds.js
// 只用公開的 publishable key 讀訪客看得到的欄位，不含價格。讀取失敗就不改 birds.js。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'birds.js');
global.window = {};
require(path.join(ROOT, 'supabase-config.js'));
const C = window.SUPABASE_CONFIG;
const BASE = 'name,description,photo_url,status', MORE = ',birth_month,sex,species_id,hand_raised,weaned,steps_up,leg_ring';

async function read(cols) {
  const r = await fetch(C.url + '/rest/v1/' + C.birdsTable + '?select=' + cols + '&order=sort_order.asc,created_at.desc',
    { headers: { apikey: C.publishableKey }, signal: AbortSignal.timeout(15000) });
  return { ok: r.ok, status: r.status, data: await r.json() };
}

(async () => {
  let r = await read(BASE + MORE);
  if (!r.ok) { console.log('資料庫還沒有新欄位，只抄原本的欄位'); r = await read(BASE); }
  if (!r.ok || !Array.isArray(r.data)) throw new Error('讀不到資料（HTTP ' + r.status + '）');
  const birds = r.data.map(({ description, photo_url, ...b }) => ({ name: b.name, desc: description || '', photo: photo_url || '', ...b }));
  const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
  const src = fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'), at = src.indexOf('window.BIRDS');
  if (at < 0) throw new Error('birds.js 格式不對');
  const body = 'window.BIRDS_DATE = ' + JSON.stringify(date) + ';\nwindow.BIRDS = ' + JSON.stringify(birds, null, 2).replace(/</g, '\\u003c') + ';\n';
  fs.writeFileSync(OUT, src.slice(0, src.lastIndexOf('window.BIRDS_DATE') >= 0 ? src.indexOf('window.BIRDS_DATE =') : at) + body);
  console.log('birds.js 已更新：' + birds.length + ' 隻，日期 ' + date + '\n' + birds.map(b => '  ' + b.name + '（' + b.status + '）').join('\n'));
})().catch(e => { console.error('沒有更新 birds.js：' + e.message); process.exitCode = 1; });
