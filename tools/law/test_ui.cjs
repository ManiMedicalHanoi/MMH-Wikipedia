/* Kiểm thử giao diện Văn bản pháp quy (law.js).
   Chạy: python3 -m http.server 8795 (ở gốc kho) rồi NODE_PATH=$(npm root -g) node tools/law/test_ui.cjs [thư mục ảnh] */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8795/index.html';
const shots = process.argv[2] || '';
(async () => {
  const b = await chromium.launch();
  let fail = 0;
  const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
  for (const [vw, w, h] of [['may-tinh', 1440, 900], ['dien-thoai', 390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(() => localStorage.setItem('mmh_tk', JSON.stringify({ tk: 'x', user: {}, exp: Date.now() + 1e9 })));
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const shot = async n => { if (shots) await p.screenshot({ path: `${shots}/${vw}-${n}.png` }); };
    const ox = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

    await p.goto(BASE + '#/mat/vb'); await p.waitForSelector('.lw-card', { timeout: 15000 });
    const n = await p.$$eval('.lw-card', a => a.length);
    ok(n >= 15, `${vw}: danh sách có ${n} văn bản`);
    ok(!(await ox()), `${vw}: danh sách không tràn ngang`); await shot('danh-sach');

    await p.click('.lw-tops [data-top="bhyt"]'); await p.waitForTimeout(300);
    const nb = await p.$$eval('.lw-card', a => a.length);
    ok(nb > 0 && nb < n, `${vw}: lọc chủ đề BHYT còn ${nb} văn bản`);

    await p.click('.lw-tops [data-top=""]'); await p.waitForTimeout(200);
    await p.fill('#lwQ', 'chỉ định thầu'); await p.waitForSelector('.lw-arts a', { timeout: 10000 });
    const na = await p.$$eval('.lw-arts a', a => a.length);
    ok(na > 0, `${vw}: tìm theo điều luật "chỉ định thầu" ra ${na} điều`); await shot('tim-dieu');

    await p.goto(BASE + '#/vb/22-2023-qh15/d23'); await p.waitForSelector('#d-23[open]', { timeout: 15000 });
    ok(true, `${vw}: mở Luật Đấu thầu, tới thẳng Điều 23`);
    ok(await p.$eval('.lw-st', e => /Đang áp dụng/.test(e.textContent)), `${vw}: Luật Đấu thầu đang áp dụng`);
    ok(!(await ox()), `${vw}: trang văn bản không tràn ngang`); await shot('luat-dau-thau');

    await p.goto(BASE + '#/vb/214-2025-nd-cp'); await p.waitForSelector('.lw-d', { timeout: 15000 });
    const nd = await p.$$eval('details.lw-d', a => a.length);
    ok(nd >= 140, `${vw}: NĐ 214/2025 có ${nd} điều`);
    ok(await p.$('.lw-am') !== null || await p.$('.t-am') !== null, `${vw}: có đánh dấu điều đã được sửa đổi`);
    await p.click('.lw-tf [data-tf="tbyt"]'); await p.waitForTimeout(300);
    const vis = await p.$$eval('details.lw-d', a => a.filter(x => x.style.display !== 'none').length);
    ok(vis > 0 && vis < nd, `${vw}: lọc điều về thiết bị y tế còn ${vis}/${nd}`);
    await p.click('.lw-tf [data-tf="am"]'); await p.waitForTimeout(300);
    const am = await p.$$eval('details.lw-d', a => a.filter(x => x.style.display !== 'none').length);
    ok(am > 0 && am < nd, `${vw}: lọc điều đã sửa đổi còn ${am}/${nd}`);
    await p.click('.lw-tf [data-tf=""]');
    await p.click('.lw-ir, .lw-xr').catch(() => {});

    await p.goto(BASE + '#/vb/24-2024-nd-cp'); await p.waitForSelector('.lw-st', { timeout: 15000 });
    ok(await p.$eval('.lw-st', e => /Hết hiệu lực/.test(e.textContent)), `${vw}: NĐ 24/2024 hết hiệu lực (do NĐ 214/2025)`);

    await p.goto(BASE + '#/'); await p.fill('#qsIn', '214/2025'); await p.waitForTimeout(900);
    ok(await p.$$eval('#qsRes a[href^="#/vb/"]', a => a.length) > 0, `${vw}: tìm nhanh đầu trang ra văn bản`);

    ok(!errs.length, `${vw}: không lỗi console ${errs.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  await b.close();
  console.log(fail ? `${fail} kiểm thử KHÔNG đạt` : 'Tất cả kiểm thử giao diện đều đạt');
  process.exit(fail ? 1 : 0);
})();
