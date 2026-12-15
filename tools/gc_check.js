/* Kiểm nội dung Ghi chép minh họa (ghichep-data.js):
   1. Chữ trong khung QTKT phải trích NGUYÊN VĂN quy trình (so với data/qtkt-*.js).
   2. Câu mô tả sản phẩm (why / gain) không lặp nhau: cụm 5 từ liên tiếp (bỏ dấu) không được xuất hiện ở 2 chỗ khác nhau,
      kể cả giữa các sản phẩm khác nhau.
   3. Mỗi đặc tính sản phẩm phải có nguồn (src).
   Chạy: node tools/gc_check.js   (thoát mã 1 nếu có lỗi) */
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const ctx = { window: {} }; vm.createContext(ctx);
['ghichep-data.js', 'data/qtkt-mat.js', 'data/qtkt-rhm.js', 'data/rhm.js', 'data/mat.js'].forEach(f => vm.runInContext(fs.readFileSync(R(f), 'utf8'), ctx));
const W = ctx.window, GC = W.MW_GC, bad = [];
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();

/* 1. QTKT nguyên văn */
const items = {}; (W.MW_RHM || []).concat(W.MW_MAT || []).forEach(it => { items[it.id] = it; });
Object.keys(GC.k).forEach(id => {
  const N = GC.k[id], it = items[id];
  if (!it || !it.q) { bad.push(id + ': không có quy trình trong dữ liệu'); return; }
  const Q = (it.ck === 'rhm' ? W.MW_QT_RHM : W.MW_QT_MAT)[String(it.q.n)];
  if (!Q) { bad.push(id + ': không đọc được quy trình ' + it.q.n); return; }
  const all = norm([Q.dc, Q.cd, Q.ccd, Q.tt, Q.td].concat((Q.b || []).map(b => b.join(' '))).join(' '));
  const chk = (t, where) => { if (t && all.indexOf(norm(t)) < 0) bad.push(id + ' · ' + where + ': không khớp nguyên văn quy trình — "' + t.slice(0, 60) + '…"'); };
  chk(N.lead, 'mục 1');
  N.blocks.forEach(b => {
    if (b.t === 'step') chk(b.q, 'bước ' + b.no);
    if (b.t === 'figs' && b.q) chk(b.q, b.qn);
    if (b.t === 'warn') b.items.forEach(x => chk(x, 'tai biến'));
  });
});

/* 2 + 3. Câu sản phẩm không lặp, có nguồn */
const seen = new Map(); let n = 0;
Object.keys(GC.sp).forEach(g => (GC.sp[g].groups || []).forEach(gr => gr.items.forEach(it => {
  if (!it.src) bad.push(g + ' · ' + it.feat + ': thiếu nguồn');
  ['why', 'gain'].forEach(f => {
    const w = norm(it[f]).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(Boolean), here = g + ' · ' + it.feat + ' · ' + f, own = new Set();
    for (let i = 0; i + 5 <= w.length; i++) {
      const sh = w.slice(i, i + 5).join(' '); if (own.has(sh)) continue; own.add(sh); n++;
      const prev = seen.get(sh);
      if (prev && prev !== here) bad.push('Lặp ý: "' + sh + '" ở [' + prev + '] và [' + here + ']');
      else seen.set(sh, here);
    }
  });
})));
console.log('Đã kiểm ' + Object.keys(GC.k).length + ' thủ thuật, ' + Object.keys(GC.sp).length + ' nhóm sản phẩm, ' + n + ' cụm 5 từ.');
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('Không có lỗi: chữ QTKT khớp nguyên văn, câu sản phẩm không lặp, đủ nguồn.');
