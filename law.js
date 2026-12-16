/* MMH Wikipedia · Văn bản pháp quy (v2.6, giai đoạn 1 — tầng 1 quy tắc, không AI).
   Dữ liệu: data/law.js (danh sách, trạng thái, quan hệ), data/law/<id>.js (cây điều khoản, tải khi mở), data/law-arts.js (chỉ mục điều để tìm).
   Sinh tự động: tools/law/discover.py ⇒ fetch.py ⇒ parse.py ⇒ build.py (workflow "Văn bản pháp quy — tự cập nhật", chạy hằng ngày).
   Trang: #/<khu>/vb (danh sách) · #/vb/<id> (văn bản) · #/vb/<id>/d<số điều> (tới điều). */
(function () {
  'use strict';
  var A = null, esc, nrm, $ = function (s, r) { return (r || document).querySelector(s); };
  function boot() { if (!A) { A = window.MW_APP; esc = A.esc; nrm = A.nrm; } }
  var LW = null, ARTS = null, BYID = {}, BYCODE = {}, CURID = '';
  var RELN = { cancu: 'Căn cứ ban hành', huongdan: 'Hướng dẫn, quy định chi tiết', sua: 'Sửa đổi, bổ sung', thay: 'Thay thế', het: 'Làm hết hiệu lực', baibo: 'Bãi bỏ' };
  var INVN = { huongdan: 'Được hướng dẫn bởi', sua: 'Được sửa đổi, bổ sung bởi', thay: 'Bị thay thế bởi', het: 'Hết hiệu lực do', baibo: 'Bị bãi bỏ bởi', hopnhat: 'Được hợp nhất trong', cancu: 'Là căn cứ ban hành của' };
  var TAGN = { thau: 'Đấu thầu', tbyt: 'Thiết bị y tế', bhyt: 'BHYT, thanh toán', chuyenkhoa: 'Chuyên khoa MMH' };
  var FACTN = { han: 'Thời hạn', tien: 'Số tiền', tyle: 'Tỷ lệ' };
  var TOPORDER = ['dauthau', 'tbyt', 'bhyt', 'kythuat', 'gia', 'kcb'];

  function ver() { return A.VER + '-' + (window.MW_LAW_V || ''); }
  function ensure() {
    boot();
    if (LW) return Promise.resolve(LW);
    return A.load('data/law.js').then(function () {
      LW = window.MW_LAW;
      LW.docs.forEach(function (d) { BYID[d.id] = d; BYCODE[nrm(d.code).replace(/\s/g, '')] = d; d._n = nrm(d.code + ' ' + d.title + ' ' + (d.org || '')); });
      return LW;
    });
  }
  function ensureArts() { if (ARTS) return Promise.resolve(ARTS); return A.load('data/law-arts.js').then(function () { ARTS = window.MW_LAWARTS || []; ARTS.forEach(function (a) { a._n = nrm(a[2]); }); return ARTS; }); }
  function ensureDoc(id) { var D = window.MW_LAWDOC || {}; if (D[id]) return Promise.resolve(D[id]); return A.load('data/law/' + id + '.js').then(function () { return (window.MW_LAWDOC || {})[id]; }); }
  function dmy(s) { if (!s) return ''; var p = s.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; }
  function stChip(st) { if (!st) return ''; var c = { ok: 'ok', warn: 'warn', bad: 'bad', ref: '', na: '' }[st[0]] || ''; var t = st[1].replace(/(\d{4})-(\d\d)-(\d\d)/, '$3/$2/$1'); return '<span class="chip ' + c + ' lw-st">' + esc(t) + '</span>'; }
  function docLink(x, plain) {
    var part = /#p$/.test(x), id = x.replace(/#p$/, ''), d = BYID[id];
    if (!d) { var c = BYCODE[nrm(id).replace(/\s/g, '')]; if (c) d = c; }
    if (!d) return '<span class="lw-ext" title="Văn bản chưa có trong kho">' + esc(id) + '</span>';
    return '<a class="lw-ref" href="#/vb/' + d.id + '" title="' + esc(d.title) + '"><b>' + esc(d.code) + '</b>' + (plain ? '' : ' <span>' + esc(short(d.title, 90)) + '</span>') + (part ? ' <em>(một phần)</em>' : '') + '</a>';
  }
  function short(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function inCk(d, ck) { return !d.ck || !ck || d.ck === ck; }

  /* ---------- Danh sách ---------- */
  var ST = { q: '', top: '', st: '', far: false };
  function list(ck, qs) {
    boot();
    A.space(ck); A.setNav('vb'); A.title('Văn bản · ' + A.CK[ck].name);
    if (qs && qs.q) ST.q = qs.q;
    if (qs && qs.top) ST.top = qs.top;
    A.app.innerHTML = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '">' + A.CK[ck].name + '</a> › Văn bản</div>' + A.ckBadge(ck) +
      '<h1 class="h1" style="margin-top:8px">Văn bản pháp quy</h1><div class="sub" id="lwSub">Đang tải…</div><div id="lwBody"><div class="loading">Đang tải văn bản…</div></div>';
    ensure().then(function () { drawList(ck); }, function () { $('#lwBody').innerHTML = '<div class="empty">Chưa tải được dữ liệu văn bản.</div>'; });
  }
  function drawList(ck) {
    var s = LW.stat;
    $('#lwSub').innerHTML = 'Bot tự dò Cổng văn bản Chính phủ và Cục Quản lý Khám, chữa bệnh mỗi ngày · dữ liệu ngày ' + dmy(LW.built) + ' · ' + s.docs + ' văn bản, ' + s.parsed + ' văn bản đã tách điều khoản' + (s.ocr ? ' (' + s.ocr + ' văn bản đọc từ bản scan)' : '');
    var tops = TOPORDER.filter(function (t) { return LW.topics[t]; });
    var h = '<div class="lw-bar"><div class="lw-q"><input id="lwQ" type="search" placeholder="Tìm số hiệu, tên văn bản, tên điều luật (ví dụ: 214/2025, chỉ định thầu, mức hưởng)…" value="' + esc(ST.q) + '" autocomplete="off"></div>' +
      '<div class="chips lw-tops"><button data-top="" class="chip' + (!ST.top ? ' on' : '') + '">Tất cả</button>' + tops.map(function (t) { return '<button data-top="' + t + '" class="chip' + (ST.top === t ? ' on' : '') + '">' + esc(LW.topics[t]) + '</button>'; }).join('') + '</div>' +
      '<div class="chips lw-sts">' + [['', 'Mọi trạng thái'], ['ok', 'Đang áp dụng'], ['warn', 'Chưa có hiệu lực'], ['bad', 'Hết hiệu lực']].map(function (o) { return '<button data-st="' + o[0] + '" class="chip' + (ST.st === o[0] ? ' on' : '') + '">' + o[1] + '</button>'; }).join('') +
      '<label class="lw-far"><input type="checkbox" id="lwFar"' + (ST.far ? ' checked' : '') + '> Hiện văn bản liên quan xa</label></div></div>' +
      '<div id="lwRes"></div>';
    $('#lwBody').innerHTML = h;
    $('#lwQ').oninput = A.debounce(function () { ST.q = $('#lwQ').value; rows(ck); }, 160);
    $('#lwFar').onchange = function () { ST.far = this.checked; rows(ck); };
    $('#lwBody').onclick = function (e) {
      var b = e.target.closest('[data-top]'); if (b) { ST.top = b.getAttribute('data-top'); drawList(ck); return; }
      b = e.target.closest('[data-st]'); if (b) { ST.st = b.getAttribute('data-st'); drawList(ck); }
    };
    rows(ck);
  }
  function pass(d, ck) {
    if (!inCk(d, ck)) return false;
    if (!ST.far && d.level === 'far' && !(ST.q && ST.q.trim())) return false;
    if (ST.top && (d.topics || []).indexOf(ST.top) < 0) return false;
    if (ST.st) { var k = d.st ? d.st[0] : ''; if (ST.st === 'ok' ? (k !== 'ok' && k !== 'ref') : k !== ST.st) return false; }
    return true;
  }
  function rows(ck) {
    var box = $('#lwRes'), q = ST.q.trim(), t = nrm(q).split(' ').filter(Boolean);
    var L = LW.docs.filter(function (d) { return pass(d, ck); });
    if (t.length) {
      var hit = L.filter(function (d) { return t.every(function (w) { return d._n.indexOf(w) >= 0; }); });
      box.innerHTML = '<h2 class="h2">Văn bản khớp (' + hit.length + ')</h2>' + (hit.length ? '<div class="lw-list">' + hit.slice(0, 60).map(card).join('') + '</div>' : '<div class="empty">Không có văn bản khớp tên, số hiệu.</div>') +
        '<h2 class="h2">Điều luật khớp</h2><div id="lwArt"><div class="loading">Đang tìm trong điều luật…</div></div>';
      ensureArts().then(function (AR) {
        var ok = {}; L.forEach(function (d) { ok[d.id] = 1; });
        var r = AR.filter(function (a) { return ok[a[0]] && t.every(function (w) { return a._n.indexOf(w) >= 0; }); }).slice(0, 80);
        var el = $('#lwArt'); if (!el) return;
        el.innerHTML = r.length ? '<div class="lw-arts">' + r.map(function (a) { var d = BYID[a[0]]; return '<a href="#/vb/' + a[0] + '/d' + a[1] + '"><b>Điều ' + esc(a[1]) + '.</b> ' + A.hl(a[2], [q]) + '<small>' + esc(d.code) + ' · ' + esc(short(d.title, 80)) + tagChips(a[3]) + '</small></a>'; }).join('') + '</div>' : '<div class="empty">Không có tên điều luật khớp.</div>';
      });
      return;
    }
    var h = recentBlock(ck);
    var live = L.filter(function (d) { return !d.st || d.st[0] !== 'bad'; }), dead = L.filter(function (d) { return d.st && d.st[0] === 'bad'; });
    var groups = ST.top ? [ST.top] : TOPORDER;
    var shown = {};
    groups.forEach(function (tp) {
      var G = live.filter(function (d) { return (d.topics || [])[0] === tp || (ST.top && (d.topics || []).indexOf(tp) >= 0); }).filter(function (d) { return !shown[d.id]; });
      if (!G.length) return;
      G.forEach(function (d) { shown[d.id] = 1; });
      G.sort(rank);
      h += '<h2 class="h2">' + esc(LW.topics[tp]) + ' <small class="lw-n">' + G.length + '</small></h2><div class="lw-list">' + G.map(card).join('') + '</div>';
      if (tp === 'dauthau' && A.tt57Table && (ST.top === 'dauthau' || !ST.top)) h += '<details class="lw-tt57"><summary>Phân nhóm thiết bị y tế theo TT 57/2025/TT-BYT · hỏi đáp chứng nhận hợp chuẩn, CE</summary>' + A.tt57Table() + '</details>';
    });
    var rest = live.filter(function (d) { return !shown[d.id]; });
    if (rest.length) h += '<h2 class="h2">Khác</h2><div class="lw-list">' + rest.sort(rank).map(card).join('') + '</div>';
    if (dead.length) h += '<details class="lw-dead"><summary>Văn bản đã hết hiệu lực (' + dead.length + ')</summary><div class="lw-list">' + dead.sort(rank).map(card).join('') + '</div></details>';
    if (!L.length) h += '<div class="empty">Không có văn bản theo bộ lọc.</div>';
    if (LW.kcb && LW.kcb.length && !ST.top) h += '<h2 class="h2">Tin từ Cục Quản lý Khám, chữa bệnh</h2><ul class="ul lw-kcb">' + LW.kcb.slice(0, 10).map(function (k) { return '<li><a href="' + esc(k.u) + '" target="_blank" rel="noopener">' + esc(k.t) + ' ↗</a>' + (k.first ? ' <span class="small mute">· thấy ngày ' + dmy(k.first) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
    h += '<p class="small mute" style="margin-top:20px">Tách điều khoản, hiệu lực, quan hệ giữa các văn bản bằng quy tắc từ bản gốc trên Cổng văn bản Chính phủ. Văn bản đọc từ bản scan có thể sai chính tả. Khi dùng chính thức, đối chiếu văn bản gốc.</p>';
    box.innerHTML = h;
  }
  function rank(a, b) {
    var w = { 'Luật': 0, 'Văn bản hợp nhất': 1, 'Nghị định': 2, 'Nghị quyết': 3, 'Thông tư': 4, 'Thông tư liên tịch': 4, 'Quyết định': 5 };
    var x = (w[a.type] != null ? w[a.type] : 6) - (w[b.type] != null ? w[b.type] : 6);
    return (b.reg || 0) - (a.reg || 0) || x || String(b.date).localeCompare(String(a.date));
  }
  function tagChips(tg) { return (tg || []).map(function (t) { return '<span class="lw-tag t-' + t + '">' + esc(TAGN[t] || t) + '</span>'; }).join(''); }
  function card(d) {
    var inv = d.inv || {}, rel = d.rel || {};
    var meta = [];
    if (inv.sua) meta.push('Đã sửa đổi bởi ' + inv.sua.length + ' văn bản');
    if (inv.huongdan) meta.push(inv.huongdan.length + ' văn bản hướng dẫn');
    if (rel.sua) meta.push('Sửa đổi ' + rel.sua.length + ' văn bản');
    if (d.killed_by && BYID[d.killed_by]) meta.push('Thay bằng ' + BYID[d.killed_by].code);
    return '<a class="lw-card st-' + (d.st ? d.st[0] : '') + '" href="#/vb/' + d.id + '">' +
      '<div class="lw-c1"><span class="lw-code">' + esc(d.code) + '</span><span class="lw-type">' + esc(d.type || '') + (d.org ? ' · ' + esc(d.org) : '') + '</span>' + stChip(d.st) + '</div>' +
      '<div class="lw-t">' + esc(d.title) + '</div>' +
      '<div class="lw-c3">' + (d.date ? '<span>Ban hành ' + (d.date_note || dmy(d.date)) + '</span>' : '') + (d.eff ? '<span>Hiệu lực ' + dmy(d.eff) + '</span>' : '') +
      (d.n ? '<span>' + d.n[0] + ' điều</span>' : '<span class="mute">chưa tách điều</span>') + (d.ocr ? '<span title="Chữ đọc từ ảnh scan">bản scan</span>' : '') + meta.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div>' +
      (d.note ? '<div class="lw-note">' + esc(short(d.note, 220)) + '</div>' : '') + '</a>';
  }
  function recentBlock(ck) {
    var r = (LW.recent || []).map(function (i) { return BYID[i]; }).filter(function (d) { return d && inCk(d, ck) && d.level === 'core'; });
    if (!r.length) return '';
    return '<div class="lw-new"><div class="lbl">Mới phát hiện trong 30 ngày</div>' + r.slice(0, 8).map(function (d) { return '<a href="#/vb/' + d.id + '"><b>' + esc(d.code) + '</b> ' + esc(short(d.title, 110)) + ' <span class="small mute">· thấy ngày ' + dmy(d.first) + '</span></a>'; }).join('') + '</div>';
  }

  /* ---------- Một văn bản ---------- */
  var DS = { tag: '', q: '' };
  function doc(id, at) {
    boot();
    A.setNav('vb'); A.space(A.cur() || 'mat');
    A.app.innerHTML = '<div class="loading">Đang tải văn bản…</div>';
    ensure().then(function () {
      var d = BYID[id];
      if (!d) { A.app.innerHTML = '<div class="empty">Không tìm thấy văn bản. <a href="#/' + (A.cur() || 'mat') + '/vb">Về danh sách văn bản</a></div>'; return; }
      A.title(d.code);
      var head = docHead(d);
      if (!d.has) { A.app.innerHTML = head + '<div class="note" style="margin-top:16px">Văn bản này chưa tách được điều khoản (chưa có bản chữ). Mở văn bản gốc để xem nội dung.</div>' + extras(d); return; }
      A.app.innerHTML = head + '<div class="loading">Đang tải điều khoản…</div>';
      ensureDoc(id).then(function (X) { draw(d, X, at); }, function () { A.app.innerHTML = head + '<div class="empty">Chưa tải được nội dung.</div>'; });
    });
  }
  function docHead(d) {
    var ck = A.cur() || 'mat';
    var src = [];
    if (d.url) src.push('<a href="' + esc(d.url) + '" target="_blank" rel="noopener">Cổng văn bản Chính phủ ↗</a>');
    if (d.file) src.push('<a href="' + esc(d.file) + '" target="_blank" rel="noopener">File gốc ↗</a>');
    if (d.raw) src.push('<a href="' + esc(d.raw) + '" target="_blank" rel="noopener">Bản lưu ↗</a>');
    return '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '/vb">Văn bản</a> › ' + esc(d.code) + '</div>' +
      '<div class="lw-h"><div><div class="lbl">' + esc(d.type || 'Văn bản') + (d.org ? ' · ' + esc(d.org) : '') + '</div><h1 class="h1" style="margin-top:6px">' + esc(d.code) + '</h1><div class="lw-ht">' + esc(d.title) + '</div></div>' + stChip(d.st) + '</div>' +
      '<div class="lw-kv">' +
      kv('Ban hành', d.date_note || dmy(d.date)) + kv('Hiệu lực', d.eff ? dmy(d.eff) : '<span class="mute">chưa đọc được</span>') + kv('Người ký', d.signer ? esc(d.signer) : '<span class="mute">—</span>') +
      kv('Quy mô', d.n ? d.n[0] + ' điều · ' + d.n[1] + ' khoản' : '<span class="mute">—</span>') + kv('Nguồn', src.join(' · ') || '<span class="mute">—</span>') + '</div>' +
      (d.ocr ? '<div class="flag"><div><b>Bản scan.</b> Chữ đọc bằng nhận dạng ảnh (OCR) ' + d.ocr + ' trang — có thể sai chính tả, số. Đối chiếu file gốc khi trích dẫn.</div></div>' : '') +
      (d.note ? '<div class="note" style="margin-top:12px"><b>Ghi chú MMH</b> · ' + esc(d.note) + '</div>' : '') +
      relBlock(d);
  }
  function kv(k, v) { return '<div><span>' + k + '</span><b>' + v + '</b></div>'; }
  function relBlock(d) {
    var rel = d.rel || {}, inv = d.inv || {}, h = '';
    var cols = [];
    ['sua', 'thay', 'het', 'baibo', 'huongdan', 'cancu'].forEach(function (t) { if (rel[t] && rel[t].length) cols.push('<div class="lw-rg"><div class="lbl">' + RELN[t] + '</div>' + rel[t].map(function (x) { return docLink(x); }).join('') + '</div>'); });
    var inc = [];
    ['thay', 'het', 'baibo', 'sua', 'hopnhat', 'huongdan', 'cancu'].forEach(function (t) { if (inv[t] && inv[t].length) inc.push('<div class="lw-rg"><div class="lbl">' + INVN[t] + '</div>' + inv[t].map(function (x) { return docLink(x); }).join('') + '</div>'); });
    if (!cols.length && !inc.length) return '';
    h += '<h2 class="h2">Quan hệ với văn bản khác</h2><div class="lw-rel">' +
      (cols.length ? '<div class="lw-rside"><div class="lw-rhd">Văn bản này</div>' + cols.join('') + '</div>' : '') +
      (inc.length ? '<div class="lw-rside"><div class="lw-rhd">Văn bản khác đối với văn bản này</div>' + inc.join('') + '</div>' : '') + '</div>';
    h += timeline(d);
    return h;
  }
  function timeline(d) {
    var ev = [];
    if (d.date) ev.push([d.date, 'Ban hành', d.code, 'a']);
    if (d.eff && d.eff !== d.date) ev.push([d.eff, 'Có hiệu lực', '', 'b']);
    ((d.inv || {}).sua || []).forEach(function (x) { var o = BYID[x.replace(/#p$/, '')]; if (o) ev.push([o.eff || o.date, 'Sửa đổi', o.code, 'c', o.id]); });
    ((d.inv || {}).huongdan || []).forEach(function (x) { var o = BYID[x.replace(/#p$/, '')]; if (o) ev.push([o.eff || o.date, 'Hướng dẫn', o.code, 'g', o.id]); });
    ['thay', 'het', 'baibo'].forEach(function (t) { ((d.inv || {})[t] || []).forEach(function (x) { var p = /#p$/.test(x), o = BYID[x.replace(/#p$/, '')]; if (o) ev.push([o.eff || o.date, p ? 'Hết hiệu lực một phần' : 'Hết hiệu lực', o.code, 'd', o.id]); }); });
    if (ev.length < 2) return '';
    ev.sort(function (a, b) { return String(a[0]).localeCompare(String(b[0])); });
    var today = LW.built;
    return '<div class="lw-tl" aria-label="Dòng thời gian hiệu lực">' + ev.map(function (e) {
      var fut = e[0] > today;
      return '<div class="lw-ev k-' + e[3] + (fut ? ' fut' : '') + '"><i></i><b>' + dmy(e[0]) + '</b><span>' + esc(e[1]) + '</span>' + (e[4] ? '<a href="#/vb/' + e[4] + '">' + esc(e[2]) + '</a>' : '<em>' + esc(e[2]) + '</em>') + '</div>';
    }).join('') + '</div>';
  }
  function extras(d) {
    var h = '';
    if (d.note_html === 'tt57' && A.tt57Table) h += A.tt57Table();
    return h;
  }

  function walk(n, f, path) { (n || []).forEach(function (c) { f(c, path || []); if (c.c) walk(c.c, f, (path || []).concat([c])); }); }
  function draw(d, X, at) {
    CURID = d.id;
    var head = docHead(d);
    var nd = 0; walk(X.tree, function (c) { if (c.k === 'dieu') nd++; });
    var big = nd > 25;
    var toc = '<nav class="lw-toc" id="lwToc"><div class="lbl">Mục lục</div>' + tocHtml(X.tree) + (X.appx && X.appx.length ? '<a href="#lwAppx" class="lw-ta">Phụ lục (' + X.appx.length + ')</a>' : '') + '</nav>';
    var tc = {}; for (var k in X.tags) X.tags[k].forEach(function (t) { tc[t] = (tc[t] || 0) + 1; });
    if (DS.tag && !tc[DS.tag]) DS.tag = '';
    var tools = '<div class="lw-dt"><input id="lwDq" type="search" placeholder="Tìm trong văn bản này…" value="' + esc(DS.q) + '">' +
      (big ? '<button class="chip" id="lwOpen">Mở tất cả</button>' : '') +
      '<div class="chips lw-tf"><span class="small mute">Lọc điều:</span><button class="chip' + (!DS.tag ? ' on' : '') + '" data-tf="">Tất cả (' + nd + ')</button>' +
      ['tbyt', 'chuyenkhoa', 'bhyt', 'thau'].filter(function (t) { return tc[t]; }).map(function (t) { return '<button class="chip' + (DS.tag === t ? ' on' : '') + '" data-tf="' + t + '">' + TAGN[t] + ' (' + tc[t] + ')</button>'; }).join('') +
      ((X.amby && Object.keys(X.amby).length) ? '<button class="chip' + (DS.tag === 'am' ? ' on' : '') + '" data-tf="am">Đã sửa đổi (' + Object.keys(X.amby).filter(function (k) { return k !== '*'; }).length + ')</button>' : '') + '</div></div>';
    var side = sidePanels(X);
    var body = '<div class="lw-doc">' + toc + '<div class="lw-main">' + tools + '<div id="lwTree">' + treeHtml(d, X, X.tree, !big) + '</div>' + appxHtml(X) + extras(d) + '</div>' + (side ? '<aside class="lw-side">' + side + '</aside>' : '') + '</div>';
    A.app.innerHTML = head + (X.bases && X.bases.length ? '<details class="lw-bases"><summary>Căn cứ ban hành (' + X.bases.length + ')</summary><ul class="ul">' + X.bases.map(function (b) { return '<li>' + link(d, b) + '</li>'; }).join('') + '</ul></details>' : '') + body;
    var apply = function () { filterTree(X); };
    $('#lwDq').oninput = A.debounce(function () { DS.q = $('#lwDq').value; apply(); }, 160);
    $('.lw-tf').onclick = function (e) { var b = e.target.closest('[data-tf]'); if (!b) return; DS.tag = b.getAttribute('data-tf'); this.querySelectorAll('[data-tf]').forEach(function (x) { x.classList.toggle('on', x === b); }); apply(); };
    var ob = $('#lwOpen'); if (ob) ob.onclick = function () { var o = ob.textContent === 'Mở tất cả'; A.app.querySelectorAll('details.lw-d').forEach(function (x) { x.open = o; }); ob.textContent = o ? 'Thu gọn' : 'Mở tất cả'; };
    A.app.onclick = function (e) {
      var a = e.target.closest('a[href^="#/vb/' + d.id + '/d"]');
      if (a) { e.preventDefault(); var n = a.getAttribute('href').split('/d').pop(); go(n); history.replaceState(null, '', a.getAttribute('href')); }
    };
    if (DS.q || DS.tag) apply();
    if (at) setTimeout(function () { go(at); }, 30);
  }
  function go(n) {
    var el = document.getElementById('d-' + n); if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    var p = el.parentElement; while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
    el.scrollIntoView({ block: 'start' }); var top = document.querySelector('.top'); window.scrollBy(0, -((top ? top.offsetHeight : 60) + 10));
    el.classList.remove('lw-flash'); void el.offsetWidth; el.classList.add('lw-flash');
  }
  function tocHtml(T) {
    var h = '';
    (T || []).forEach(function (c) {
      if (c.k === 'dieu') h += '<a href="#/vb/' + CURID + '/d' + esc(c.n) + '" data-d="' + esc(c.n) + '" class="lw-td"><b>' + esc(c.n) + '.</b> ' + esc(short(c.t, 60)) + '</a>';
      else h += '<details class="lw-tg"' + (T.length < 12 ? ' open' : '') + '><summary>' + (c.k === 'chuong' ? 'Chương ' : c.k === 'muc' ? 'Mục ' : 'Phần ') + esc(c.n) + (c.t ? ' · ' + esc(short(c.t, 50)) : '') + '</summary>' + tocHtml(c.c) + '</details>';
    });
    return h;
  }
  function treeHtml(d, X, T, open) {
    return (T || []).map(function (c) {
      if (c.k === 'dieu') return dieuHtml(d, X, c, open);
      var cls = c.k === 'chuong' ? 'lw-ch' : c.k === 'muc' ? 'lw-mu' : 'lw-ph';
      return '<section class="' + cls + '"><h3>' + (c.k === 'chuong' ? 'Chương ' : c.k === 'muc' ? 'Mục ' : 'Phần ') + esc(c.n) + (c.t ? ' · ' + esc(c.t) : '') + '</h3>' + treeHtml(d, X, c.c, open) + '</section>';
    }).join('');
  }
  function dieuHtml(d, X, c, open) {
    var tg = (X.tags || {})[c.n] || [], fc = (X.facts || {})[c.n] || [], am = (X.amby || {})[c.n] || [], dn = (X.dan || {})[c.n] || [];
    var amG = {}, amO = [];
    am.forEach(function (a) { var r = String(a[1]).split('.')[0]; if (!amG[a[0]]) { amG[a[0]] = []; amO.push(a[0]); } if (amG[a[0]].indexOf(r) < 0) amG[a[0]].push(r); });
    var amH = am.length ? '<div class="lw-am">Điều này đã được sửa đổi, bổ sung bởi ' + amO.map(function (id) { var o = BYID[id]; return '<b>' + esc(o ? o.code : id) + '</b> (' + amG[id].map(function (r) { return '<a href="#/vb/' + id + '/d' + r + '">Điều ' + esc(r) + '</a>'; }).join(', ') + ')'; }).join('; ') + ' — nội dung mới nằm ở văn bản sửa đổi.</div>' : '';
    var body = paras(d, c.p) + (c.c || []).map(function (k) {
      if (k.k === 'khoan') return '<div class="lw-k"><span class="lw-kn">' + esc(k.n) + '.</span><div>' + paras(d, k.p) + (k.c || []).map(function (m) { return '<div class="lw-m"><span>' + esc(m.n) + ')</span><div>' + paras(d, m.p) + '</div></div>'; }).join('') + '</div></div>';
      return '<div class="lw-m"><span>' + esc(k.n) + ')</span><div>' + paras(d, k.p) + '</div></div>';
    }).join('');
    var foot = '';
    if (fc.length) foot += '<div class="lw-facts">' + fc.map(function (f) { return '<span class="lw-f f-' + f[0] + '" title="' + FACTN[f[0]] + '">' + esc(f[1]) + '</span>'; }).join('') + '</div>';
    if (dn.length) foot += '<div class="lw-dan"><span class="lbl">Dẫn chiếu</span>' + dn.map(function (x) { return docLink(x, true); }).join('') + '</div>';
    var hd = '<span class="lw-dn">Điều ' + esc(c.n) + '.</span> ' + esc(c.t) + tagChips(tg) + (am.length ? '<span class="lw-tag t-am">Đã sửa đổi</span>' : '');
    return '<details class="lw-d" id="d-' + esc(c.n) + '" data-tags="' + tg.join(' ') + '"' + (open ? ' open' : '') + '><summary>' + hd + '</summary><div class="lw-db">' + amH + body + foot + '</div></details>';
  }
  function paras(d, P) { return (P || []).map(function (p) { return '<p>' + link(d, p) + '</p>'; }).join(''); }
  /* Liên kết trong câu chữ: "Điều 12" ⇒ điều của văn bản này; số hiệu văn bản ⇒ văn bản trong kho */
  var CODE_RE = /(\d{1,5}\/(?:(?:19|20)\d\d\/)?(?:QH\d{1,2}|UBTVQH\d{1,2}|[A-ZĐ]{1,6}(?:-[A-ZĐa-z]{1,8}){0,3}))/g;
  function link(d, s) {
    var h = esc(s);
    h = h.replace(CODE_RE, function (m) { var o = BYCODE[nrm(m).replace(/\s/g, '')]; if (!o) { var id = codeId(m); o = BYID[id]; } return o && o.id !== d.id ? '<a class="lw-xr" href="#/vb/' + o.id + '" title="' + esc(o.title) + '">' + m + '</a>' : m; });
    h = h.replace(/(Điều\s+)(\d+[a-zđ]?)(?!\s*(?:của|tại)\s+(?:Luật|Nghị định|Thông tư|Quyết định|Nghị quyết|Bộ luật|Hiến pháp|Pháp lệnh|văn bản))(?![\d\/])/g, function (m, a, n) { return '<a class="lw-ir" href="#/vb/' + d.id + '/d' + n + '">' + a + n + '</a>'; });
    return h;
  }
  function codeId(c) {
    var s = nrm(c).replace(/\s/g, ''), p = s.split('/'), num = String(parseInt(p[0], 10)), y = '', rest = p.slice(1);
    if (rest.length && /^(19|20)\d\d$/.test(rest[0])) { y = rest[0]; rest = rest.slice(1); }
    return (num + '-' + y + '-' + rest.join('-')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function filterTree(X) {
    var q = nrm(DS.q), only = DS.tag, n = 0;
    A.app.querySelectorAll('details.lw-d').forEach(function (el) {
      var tg = ' ' + (el.getAttribute('data-tags') || '') + ' ';
      var okT = !only || (only === 'am' ? el.querySelector('.lw-am') : tg.indexOf(' ' + only + ' ') >= 0);
      var okQ = !q || nrm(el.textContent).indexOf(q) >= 0;
      var show = okT && okQ; el.style.display = show ? '' : 'none'; if (show) { n++; if (q) el.open = true; }
    });
    A.app.querySelectorAll('section.lw-ch,section.lw-mu,section.lw-ph').forEach(function (s) { s.style.display = s.querySelector('details.lw-d:not([style*="none"])') ? '' : 'none'; });
    var info = $('#lwDinfo'); if (!info) { info = document.createElement('div'); info.id = 'lwDinfo'; info.className = 'small mute'; $('.lw-dt').appendChild(info); }
    info.textContent = (q || only) ? n + ' điều phù hợp' : '';
  }
  function sidePanels(X) {
    var h = '';
    var dl = []; for (var k in X.facts) X.facts[k].forEach(function (f) { if (f[0] === 'han') dl.push([k, f[1]]); });
    if (X.eff && X.eff.length) h += '<div class="lw-p"><div class="lbl">Hiệu lực</div>' + X.eff.slice(0, 6).map(function (e) { return '<div class="small"><a href="#/vb/' + CURID + '/d' + esc(e.at) + '" data-goto="' + esc(e.at) + '">Điều ' + esc(e.at) + '</a> · ' + esc(short(e.x, 160)) + '</div>'; }).join('') + '</div>';
    if (dl.length) h += '<div class="lw-p"><div class="lbl">Thời hạn trong văn bản (' + dl.length + ')</div><div class="lw-pl">' + dl.slice(0, 40).map(function (x) { return '<div class="small"><a data-goto="' + esc(x[0]) + '" href="#">Điều ' + esc(x[0]) + '</a> · ' + esc(x[1]) + '</div>'; }).join('') + '</div></div>';
    if (X.defs && X.defs.length) h += '<div class="lw-p"><div class="lbl">Thuật ngữ (' + X.defs.length + ')</div><div class="lw-pl">' + X.defs.map(function (f) { return '<details class="lw-def"><summary>' + esc(f.term) + '</summary><div class="small">' + esc(f.def) + ' <a data-goto="' + esc(String(f.at).split('.')[0]) + '" href="#">Điều ' + esc(String(f.at).split('.')[0]) + '</a></div></details>'; }).join('') + '</div></div>';
    if (X.amend && X.amend.length) h += '<div class="lw-p"><div class="lbl">Nội dung sửa đổi (' + X.amend.length + ')</div><div class="lw-pl">' + X.amend.slice(0, 60).map(function (a) { var o = a.doc && BYID[a.doc]; return '<div class="small"><a data-goto="' + esc(String(a.at).split('.')[0]) + '" href="#">Điều ' + esc(a.at) + '</a> · ' + esc(({ 'sua doi': 'Sửa đổi', 'bo sung': 'Bổ sung', 'bai bo': 'Bãi bỏ' })[a.op] || a.op) + ' · ' + esc(a.what) + (o ? ' — <a href="#/vb/' + o.id + (a.dieu && a.dieu[0] ? '/d' + a.dieu[0] : '') + '">' + esc(o.code) + '</a>' : a.name ? ' — ' + esc(a.name) : '') + '</div>'; }).join('') + '</div></div>';
    return h;
  }
  function appxHtml(X) {
    if (!X.appx || !X.appx.length) return '';
    return '<h2 class="h2" id="lwAppx">Phụ lục</h2><ul class="ul">' + X.appx.map(function (a, i) { return '<li>Phụ lục ' + (X.appx.length > 1 ? i + 1 : '') + (a.t ? ': ' + esc(a.t) : '') + ' <span class="small mute">· khoảng ' + Math.round(a.chars / 1000) + ' nghìn ký tự, xem trong file gốc</span></li>'; }).join('') + '</ul>';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-goto]'); if (!a || !document.querySelector('.lw-doc')) return;
    e.preventDefault(); go(a.getAttribute('data-goto'));
  });
  /* Mục lục: link điều trong văn bản đang mở */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.lw-td'); if (!a) return;
    e.preventDefault(); go(a.getAttribute('data-d'));
  });

  /* ---------- Tìm nhanh đầu trang ---------- */
  function quick(q, limit) {
    boot();
    return ensure().then(function () {
      var t = nrm(q).split(' ').filter(Boolean); if (!t.length) return [];
      return LW.docs.filter(function (d) { return d.level === 'core' && t.every(function (w) { return d._n.indexOf(w) >= 0; }); }).sort(rank).slice(0, limit || 4);
    });
  }

  window.MW_LAWUI = { list: list, doc: doc, quick: quick, ensure: ensure, stChip: stChip };
})();
