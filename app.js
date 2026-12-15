/* MMH Wikipedia · Thủ thuật nhãn khoa & răng hàm mặt — app tĩnh (không cần máy chủ).
   Dữ liệu: data/*.js do tools/build.py sinh từ văn bản Bộ Y tế (nguon/raw) + sản phẩm MMH (nguon/mmh). */
(function () {
  'use strict';
  var VER = '2.6';
  var M = window.MW_META;
  var CK = { mat: { name: 'Nhãn khoa', full: 'Nhãn khoa (Mắt)', ch1: '14. MẮT', ch2: '9. Mắt' },
             rhm: { name: 'Nha khoa', full: 'Nha khoa · Răng hàm mặt', ch1: '16. RĂNG HÀM MẶT', ch2: '11. Mũi họng miệng' } };
  var OTHER = { mat: 'rhm', rhm: 'mat' };
  var KIND = { PT: 'Phẫu thuật', TT: 'Thủ thuật', LS: 'Laser · lạnh đông', CD: 'Khám · chẩn đoán' };
  var LOAI = { bhyt: 'BHYT thanh toán', ngoai: 'Ngoài danh mục BHYT', gayte: 'Gây tê, chưa gồm thuốc & oxy' };
  var FLAG = {
    lac: ['warn', 'Điều trị lác', 'BHYT không thanh toán điều trị lác cho người từ đủ 18 tuổi (Luật BHYT, Điều 23 khoản 7). Người dưới 18 tuổi vẫn được hưởng.'],
    khucxa: ['warn', 'Điều trị tật khúc xạ', 'BHYT không thanh toán điều trị tật khúc xạ cho người từ đủ 18 tuổi (Điều 23 khoản 7).'],
    thammy: ['warn', 'Mục đích thẩm mỹ', 'Nếu thực hiện vì mục đích thẩm mỹ thì không thuộc phạm vi hưởng BHYT (Điều 23 khoản 6).'],
    ranggia: ['warn', 'Răng giả · phục hình', 'Răng giả là thiết bị y tế thay thế, không được BHYT thanh toán (Điều 23 khoản 8). Phần dịch vụ khác kiểm tra theo bảng giá BHYT của cơ sở.'],
    kinh: ['warn', 'Kính mắt · mắt giả', 'Kính mắt, mắt giả là thiết bị y tế thay thế, không được BHYT thanh toán (Điều 23 khoản 8).'],
    ngoaids: ['bad', 'Ngoài danh mục BHYT', 'Trong bảng giá tham chiếu, dịch vụ này nằm ở danh mục không do quỹ BHYT thanh toán.']
  };
  var NOTES = window.MW_NOTES || {};
  var DATA = {}, QT = {}, LOADING = {};
  var G = {}; M.groups.forEach(function (g) { G[g.id] = g; });
  var VT = {}; M.vtyt.forEach(function (v) { VT[v[1]] = v; });
  var SEC = {}; ['mat', 'rhm'].forEach(function (ck) { SEC[ck] = {}; M.sec[ck].forEach(function (s) { SEC[ck][s[0]] = s[1]; }); });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app');

  /* ---------- tiện ích ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nrm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim(); }
  function vnd(n) { return n == null ? '' : n.toLocaleString('vi-VN') + ' đ'; }
  function load(src) {
    if (LOADING[src]) return LOADING[src];
    return (LOADING[src] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src + '?v=' + VER; s.onload = ok; s.onerror = function () { delete LOADING[src]; no(new Error(src)); };
      document.head.appendChild(s);
    }));
  }
  function ensure(ck) {
    if (DATA[ck]) return Promise.resolve(DATA[ck]);
    return load('data/' + ck + '.js').then(function () {
      var a = window['MW_' + ck.toUpperCase()];
      a.forEach(function (it) { it._n = nrm(it.t + ' ' + it.l.map(function (l) { return l[1] + ' ' + l[2]; }).join(' ')); });
      return (DATA[ck] = a);
    });
  }
  function ensureAll() { return Promise.all([ensure('mat'), ensure('rhm')]); }
  function ensureQT(ck) {
    if (QT[ck]) return Promise.resolve(QT[ck]);
    return load('data/qtkt-' + ck + '.js').then(function () { return (QT[ck] = window['MW_QT_' + ck.toUpperCase()]); });
  }
  function byId(id) { var ck = id.charAt(0) === 'm' ? 'mat' : 'rhm'; return ensure(ck).then(function (a) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }); }
  function wiki(g) { return M.wiki + (G[g] ? G[g].page : ''); }
  function priceMain(it) {
    var b = it.pr.filter(function (p) { return p[5] === 'bhyt'; });
    var p = (b.length ? b : it.pr).slice().sort(function (x, y) { return x[3] - y[3]; });
    if (!p.length) return '';
    var lo = p[0][3], hi = p[p.length - 1][3];
    return lo === hi ? vnd(lo) : vnd(lo) + ' – ' + vnd(hi);
  }
  function search(q, list, limit) {
    var t = nrm(q).split(' ').filter(Boolean); if (!t.length) return [];
    var ph = nrm(q), out = [];
    list.forEach(function (it) {
      for (var i = 0; i < t.length; i++) if (it._n.indexOf(t[i]) < 0) return;
      var n = nrm(it.t), sc = n.indexOf(ph) === 0 ? 0 : n.indexOf(ph) > 0 ? 1 : 2;
      if (it.pt.length) sc -= 0.3;
      out.push([sc, n.length, it]);
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return out.slice(0, limit || 1e9).map(function (x) { return x[2]; });
  }
  function hl(text, kws) {
    var s = esc(text), ks = (kws || []).filter(function (k) { return k && k.length >= 3; }).sort(function (a, b) { return b.length - a.length; });
    if (!ks.length) return s;
    var re = new RegExp('(' + ks.map(function (k) { return esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return s.replace(re, '<mark>$1</mark>');
  }
  function kwsOf(ck) { var a = []; M.groups.forEach(function (g) { if (g.ck === ck) a = a.concat(g.kw.filter(function (k) { return k.length >= 4 && !/^(trâm|file|bond|mũi khoan)$/.test(k); })); }); return a; }
  function lvChip(lv) {
    if (lv.indexOf('q') >= 0) return '<span class="chip q" title="Quy trình kỹ thuật Bộ Y tế ghi rõ dụng cụ / vật tư này">Theo QTKT</span>';
    if (lv.indexOf('m') >= 0) return '<span class="chip m" title="Gợi ý theo tài liệu sản phẩm, đào tạo của MMH">Gợi ý MMH</span>';
    return '<span class="chip k" title="Quy trình chỉ ghi chung (dao / chỉ / mũi khoan các loại)">QTKT ghi chung</span>';
  }
  function chipsPT(it, max) {
    var h = it.pt.slice(0, max || 6).map(function (p) { var c = p.lv.indexOf('q') >= 0 ? 'q' : p.lv.indexOf('m') >= 0 ? 'm' : 'k'; return '<span class="chip ' + c + '" title="' + (c === 'q' ? 'Theo QTKT Bộ Y tế' : c === 'm' ? 'Gợi ý MMH' : 'QTKT ghi chung') + '">' + esc(G[p.g].short) + '</span>'; }).join('');
    if (it.pt.length > (max || 6)) h += '<span class="chip">+' + (it.pt.length - (max || 6)) + '</span>';
    return h;
  }
  /* Hai khu riêng: Nhãn khoa (#/mat…) và Nha khoa (#/rhm…). Khu đang mở quyết định danh sách, tìm kiếm, sản phẩm, BHYT, văn bản. */
  var CUR = null;
  try { CUR = localStorage.getItem('mmhw_ck'); } catch (e) {}
  if (!CK[CUR]) CUR = null;
  function space(ck) {
    if (ck) { CUR = ck; try { localStorage.setItem('mmhw_ck', ck); } catch (e) {} }
    document.body.setAttribute('data-ck', ck || '');
    document.querySelectorAll('#sw a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-ck') === ck); });
    var b = '#/' + (ck || CUR || 'mat'), L = { tt: b, sp: b + '/sp', bhyt: b + '/bhyt', vb: b + '/vb' };
    document.querySelectorAll('#nav a').forEach(function (a) { a.setAttribute('href', L[a.getAttribute('data-k')]); });
    $('#qsIn').placeholder = ck ? 'Tìm thủ thuật ' + CK[ck].name.toLowerCase() + ', mã kỹ thuật…' : 'Tìm thủ thuật, mã kỹ thuật…';
  }
  function setNav(k) {
    var nav = $('#nav'), on = null;
    document.querySelectorAll('#nav a').forEach(function (a) { var x = a.getAttribute('data-k') === k; a.classList.toggle('on', x); if (x) on = a; });
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on ? Math.max(0, on.offsetLeft - nav.offsetLeft - 16) : 0;
  }
  function ckBadge(ck) { return '<span class="ckb">' + esc(CK[ck].full) + '</span>'; }
  function title(t) { document.title = (t ? t + ' · ' : '') + 'MMH Wikipedia'; }

  /* ---------- Trang chủ: chọn khu ---------- */
  function home() {
    space(null); setNav(''); title('');
    app.innerHTML =
      '<div class="lbl">MMH Wikipedia · Thủ thuật</div>' +
      '<h1 class="h1" style="margin-top:6px">Chọn chuyên khoa</h1>' +
      '<div class="sub">Hai khu tách riêng — danh sách, tìm kiếm, sản phẩm MMH, BHYT và văn bản của khu nào chỉ hiện nội dung khu đó</div>' +
      '<div class="grid g2" style="margin-top:18px">' + spaceCard('mat') + spaceCard('rhm') + '</div>' + cineCards() +
      '<h2 class="h2">Tìm trong cả hai khu</h2>' +
      '<form class="big-search" id="hs" style="margin-top:0"><input id="hsIn" type="search" placeholder="Ví dụ: phaco, cắt bè, cắt dịch kính, điều trị tủy, nhổ răng khôn…" autocomplete="off"><button class="chip q" style="padding:0 18px;font-size:15px">Tìm</button></form>' +
      '<div id="hsRes"></div>' +
      '<div class="note" style="margin-top:22px"><b>Cập nhật pháp lý</b> · Danh mục kỹ thuật theo <b>TT 23/2024/TT-BYT</b>: Phụ lục 01 áp dụng đến hết 31/12/2027, Phụ lục 02 (xếp theo hệ cơ quan) từ 01/01/2028 (sửa đổi bởi TT 25/2026/TT-BYT). Quy trình kỹ thuật mới: Mắt <b>QĐ 3517/QĐ-BYT</b>, Răng Hàm Mặt <b>QĐ 3634/QĐ-BYT</b> (11/2025). Vật tư BHYT: <b>TT 04/2017 + TT 24/2025</b>. Mua sắm thiết bị y tế: phân nhóm 1–6 theo <b>TT 57/2025/TT-BYT</b> từ 01/01/2027 (<a href="#/mat/vb">xem</a>).</div>' +
      '<h2 class="h2">Cách đọc một thủ thuật</h2>' +
      '<div class="grid g3">' +
      '<div class="card"><div class="lbl">1 · Danh mục &amp; quy trình</div><div style="margin-top:6px">Tên kỹ thuật theo Phụ lục 02 TT 23/2024, mã đang dùng (Phụ lục 01) và quy trình kỹ thuật 2025: chỉ định, thiết bị y tế, các bước.</div></div>' +
      '<div class="card"><div class="lbl">2 · Giá &amp; BHYT</div><div style="margin-top:6px">Giá dịch vụ 2025 tại bệnh viện tham chiếu, vật tư được thanh toán riêng ("chưa bao gồm…"), trường hợp BHYT không chi trả.</div></div>' +
      '<div class="card"><div class="lbl">3 · MMH đáp ứng</div><div style="margin-top:6px"><span class="chip q">Theo QTKT</span> quy trình Bộ Y tế ghi rõ dụng cụ · <span class="chip k">QTKT ghi chung</span> chỉ ghi "các loại" · <span class="chip m">Gợi ý MMH</span> theo tài liệu MMH. Kèm mã gợi ý, trạng thái thanh toán.</div></div>' +
      '</div>';
    $('#hs').onsubmit = function (e) { e.preventDefault(); doHomeSearch(); };
    $('#hsIn').oninput = debounce(doHomeSearch, 180);
    ensureAll().then(function () { ['mat', 'rhm'].forEach(fillSpaceCard); });
  }
  function cineCards() {
    var S = window.STORIES || {}, ks = Object.keys(S); if (!ks.length) return '';
    return '<h2 class="h2">Minh họa thủ thuật</h2><div class="cinec">' + ks.map(function (k) {
      var s = S[k], m = s.kit.filter(function (x) { return x.mani; });
      return '<a class="cinec-i" href="#/k/' + s.main + '"><span class="cinec-pic">' + m.slice(0, 3).map(function (x) { return '<img src="img/p/' + x.mani.thumb + '.webp" alt="">'; }).join('') + '</span><span class="cinec-t"><small>' + (s.ck === 'mat' ? 'Nhãn khoa' : 'Nha khoa') + ' · ' + s.steps.length + ' bước · ' + s.kit.length + ' dụng cụ, thiết bị</small><b>' + esc(s.short) + '</b><em>' + esc(s.qd) + '</em><i>Xem minh họa →</i></span></a>';
    }).join('') + '</div>';
  }
  function spaceCard(ck) {
    var gs = M.groups.filter(function (g) { return g.ck === ck; });
    return '<a class="spec sc-' + ck + '" href="#/' + ck + '"><div class="lbl">' + (ck === 'mat' ? 'Chương 14 Mắt · Phụ lục 02 chương 9 · QĐ 3517' : 'Chương 16 Răng Hàm Mặt · Phụ lục 02 chương 11 · QĐ 3634') + '</div>' +
      '<div class="t" style="font-size:20px">' + CK[ck].full + '</div><div class="kpis" id="k-' + ck + '"><div><b>' + M.count[ck] + '</b>kỹ thuật</div></div>' +
      '<div class="chips" style="margin-top:12px">' + gs.map(function (g) { return '<span class="chip">' + esc(g.short) + '</span>'; }).join('') + '</div>' +
      '<div class="go">Vào khu ' + CK[ck].name + ' ›</div></a>';
  }
  function fillSpaceCard(ck) {
    var a = DATA[ck], k = $('#k-' + ck); if (!k) return;
    var q = a.filter(function (i) { return i.q; }).length, p = a.filter(function (i) { return i.pt.length; }).length, pr = a.filter(function (i) { return i.pr.length; }).length;
    k.innerHTML = '<div><b>' + a.length + '</b>kỹ thuật</div><div><b>' + q + '</b>có quy trình 2025</div><div><b>' + pr + '</b>có giá tham chiếu</div><div><b>' + p + '</b>có sản phẩm MMH</div>';
  }
  function doHomeSearch() {
    var q = $('#hsIn').value, box = $('#hsRes');
    if (!q.trim()) { box.innerHTML = ''; return; }
    ensureAll().then(function () {
      box.innerHTML = ['mat', 'rhm'].map(function (ck) {
        var r = search(q, DATA[ck]);
        return '<div class="lbl" style="margin:16px 0 6px">' + CK[ck].full + ' · ' + r.length + ' kết quả' + (r.length > 8 ? ' · <a href="#/' + ck + '?q=' + encodeURIComponent(q) + '">xem tất cả</a>' : '') + '</div>' +
          (r.length ? '<div class="rows">' + r.slice(0, 8).map(rowHtml).join('') + '</div>' : '<div class="small mute">Không có.</div>');
      }).join('');
    });
  }
  function productCounts() {
    var cnt = {};
    ['mat', 'rhm'].forEach(function (ck) { (DATA[ck] || []).forEach(function (it) { it.pt.forEach(function (p) { var c = cnt[p.g] = cnt[p.g] || { n: 0, q: 0 }; c.n++; if (p.lv.indexOf('q') >= 0) c.q++; }); }); });
    return cnt;
  }
  function debounce(f, ms) { var t; return function () { clearTimeout(t); t = setTimeout(f, ms); }; }

  /* ---------- Danh sách ---------- */
  var LS = {};
  function listPage(ck, qs) {
    space(ck); setNav('tt'); title(CK[ck].name);
    var st = LS[ck] = LS[ck] || { sec: '', kind: '', prod: '', only: '', q: '', sort: 'pl', n: 60 };
    if (qs && qs.p) st.prod = qs.p;
    if (qs && qs.s) st.sec = qs.s;
    if (qs && qs.q != null) st.q = qs.q;
    app.innerHTML = '<div class="crumb"><a href="#/">Trang chủ</a> › ' + CK[ck].name + '</div>' + ckBadge(ck) +
      '<h1 class="h1" style="margin-top:8px">Thủ thuật ' + CK[ck].name.toLowerCase() + '</h1><div class="sub">Danh mục kỹ thuật TT 23/2024/TT-BYT · quy trình ' + M.qtdoc[ck].qd + ' · giá 2025 · sản phẩm MMH</div>' + soStrip(ck) +
      '<div class="listing" style="margin-top:18px"><aside class="side" id="side"></aside><section><div class="tools">' +
      '<input id="lq" type="search" placeholder="Lọc theo tên, mã kỹ thuật…" value="' + esc(st.q) + '">' +
      '<select id="ls"><option value="pl">' + (ck === 'rhm' ? 'Theo nhóm' : 'Thứ tự danh mục') + '</option><option value="ten">Tên A–Z</option><option value="gia">Giá cao → thấp</option><option value="mmh">Nhiều sản phẩm MMH</option></select>' +
      '<button class="chip fbtn" id="fb" style="height:40px">Bộ lọc</button></div><div class="count" id="lc"></div><div id="lr"><div class="loading">Đang tải danh mục…</div></div></section></div>';
    $('#ls').value = st.sort;
    ensure(ck).then(function (a) {
      var draw = function () { side(ck, a, st); rows(ck, a, st); };
      $('#lq').oninput = debounce(function () { st.q = $('#lq').value; st.n = 60; rows(ck, a, st); }, 150);
      $('#ls').onchange = function () { st.sort = this.value; rows(ck, a, st); };
      $('#fb').onclick = function () { $('#side').classList.toggle('on'); };
      app.onclick = function (e) {
        var b = e.target.closest('[data-f]'); if (!b) return;
        var f = b.getAttribute('data-f'), v = b.getAttribute('data-v');
        if (f === 'more') { st.n += 80; rows(ck, a, st); return; }
        st[f] = st[f] === v ? '' : v; st.n = 60; draw();
      };
      draw();
    });
  }
  function filt(a, st, skip) {
    var r = a.filter(function (it) {
      if (skip !== 'sec' && st.sec && it.sec !== st.sec) return false;
      if (skip !== 'kind' && st.kind && it.k !== st.kind) return false;
      if (skip !== 'prod' && st.prod && !it.pt.some(function (p) { return p.g === st.prod; })) return false;
      if (skip !== 'only' && st.only) {
        if (st.only === 'mmh' && !it.pt.length) return false;
        if (st.only === 'q' && !it.pt.some(function (p) { return p.lv.indexOf('q') >= 0; })) return false;
        if (st.only === 'qt' && !it.q) return false;
        if (st.only === 'gia' && !it.pr.length) return false;
        if (st.only === 'bh' && !it.bh.length) return false;
        if (st.only === 'ex' && !it.ex.length) return false;
        if (st.only === 'new' && !it.only1) return false;
        if (st.only === 'so' && !NOTES[it.id]) return false;
      }
      return true;
    });
    return st.q ? search(st.q, r) : r;
  }
  function side(ck, a, st) {
    var cnt = function (f, v) { var s = {}; for (var k in st) s[k] = st[k]; s[f] = v; return filt(a, s, null).length; };
    var h = '<h4>Nhóm</h4><div class="fl">' + M.sec[ck].map(function (s) { var n = cnt('sec', s[0]); return n ? '<button data-f="sec" data-v="' + s[0] + '" class="' + (st.sec === s[0] ? 'on' : '') + '">' + esc(s[1]) + '<small>' + n + '</small></button>' : ''; }).join('') + '</div>';
    h += '<h4>Loại</h4><div class="fl">' + Object.keys(KIND).map(function (k) { var n = cnt('kind', k); return n ? '<button data-f="kind" data-v="' + k + '" class="' + (st.kind === k ? 'on' : '') + '">' + KIND[k] + '<small>' + n + '</small></button>' : ''; }).join('') + '</div>';
    h += '<h4>Sản phẩm MMH</h4><div class="fl">' + M.groups.filter(function (g) { return g.ck === ck; }).map(function (g) { var n = cnt('prod', g.id); return '<button data-f="prod" data-v="' + g.id + '" class="' + (st.prod === g.id ? 'on' : '') + '">' + esc(g.short) + '<small>' + n + '</small></button>'; }).join('') + '</div>';
    var O = [['so', 'Có sổ tay minh họa'], ['mmh', 'Có sản phẩm MMH'], ['q', 'Sản phẩm có trong QTKT'], ['qt', 'Có quy trình kỹ thuật 2025'], ['gia', 'Có giá tham chiếu'], ['ex', 'Có vật tư thanh toán riêng'], ['bh', 'Lưu ý BHYT'], ['new', 'Chỉ ở Phụ lục 01']];
    h += '<h4>Điều kiện</h4><div class="fl">' + O.map(function (o) { return '<button data-f="only" data-v="' + o[0] + '" class="' + (st.only === o[0] ? 'on' : '') + '">' + o[1] + '<small>' + cnt('only', o[0]) + '</small></button>'; }).join('') + '</div>';
    if (st.sec || st.kind || st.prod || st.only) h += '<p><a href="javascript:void 0" id="clr">Bỏ lọc</a></p>';
    $('#side').innerHTML = h;
    var c = $('#clr'); if (c) c.onclick = function () { st.sec = st.kind = st.prod = st.only = ''; side(ck, a, st); rows(ck, a, st); };
  }
  function rows(ck, a, st) {
    var r = filt(a, st);
    if (!st.q) {
      if (st.sort === 'ten') r = r.slice().sort(function (x, y) { return x.t.localeCompare(y.t, 'vi'); });
      else if (st.sort === 'gia') r = r.slice().sort(function (x, y) { return mx(y) - mx(x); });
      else if (st.sort === 'mmh') r = r.slice().sort(function (x, y) { return sc(y) - sc(x); });
      else if (ck === 'rhm') { var od = {}; M.sec.rhm.forEach(function (s, i) { od[s[0]] = i; }); r = r.map(function (x, i) { return [x, i]; }).sort(function (x, y) { return od[x[0].sec] - od[y[0].sec] || x[1] - y[1]; }).map(function (x) { return x[0]; }); }
    }
    $('#lc').textContent = r.length + ' kỹ thuật' + (st.prod ? ' dùng ' + G[st.prod].short : '');
    $('#lr').innerHTML = r.length ? '<div class="rows">' + r.slice(0, st.n).map(rowHtml).join('') + '</div>' + (r.length > st.n ? '<button class="more" data-f="more">Xem thêm (' + (r.length - st.n) + ')</button>' : '') : '<div class="empty">Không có kỹ thuật phù hợp bộ lọc.</div>';
    function mx(i) { return i.pr.reduce(function (m, p) { return Math.max(m, p[3]); }, 0); }
    function sc(i) { return i.pt.reduce(function (m, p) { return m + (p.lv.indexOf('q') >= 0 ? 2 : 1); }, 0); }
  }
  function rowHtml(it) {
    var codes = it.l.slice(0, 3).map(function (l) { return '<span class="code">' + esc(l[1]) + '</span>'; }).join('');
    if (it.l.length > 3) codes += '<span class="code">+' + (it.l.length - 3) + '</span>';
    var pm = priceMain(it);
    return '<a class="row" href="#/k/' + it.id + '"><div><div class="t">' + esc(it.t) + '</div><div class="meta">' +
      '<span class="chip k">' + esc(SEC[it.ck][it.sec] || '') + '</span>' + codes + (it.q ? '<span class="chip ok">QTKT ' + it.q.n + '</span>' : '') +
      (NOTES[it.id] ? '<span class="chip so">Sổ tay minh họa</span>' : '') + (window.GC && window.GC.hasProc(it.id) ? '<span class="chip gcx">Ghi chép minh họa</span>' : '') + (it.bh.length ? '<span class="chip warn">Lưu ý BHYT</span>' : '') + chipsPT(it, 5) + '</div></div>' +
      '<div class="pr">' + (pm ? pm + '<small>giá tham chiếu 2025</small>' : '<small>chưa có giá tham chiếu</small>') + '</div></a>';
  }

  /* ---------- Chi tiết ---------- */
  function detail(id, tab) {
    app.innerHTML = '<div class="loading">Đang tải…</div>';
    byId(id).then(function (it) {
      if (!it) { app.innerHTML = '<div class="empty">Không tìm thấy kỹ thuật.</div>'; return; }
      var ck = it.ck; space(ck); setNav('tt'); title(it.t);
      var NT = NOTES[id], GCX = !!(window.GC && window.GC.hasProc(id)), def = NT ? 'so' : (GCX ? 'gc' : 'mmh'); tab = tab || def;
      var hd = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '">' + CK[ck].name + '</a> › ' + esc(SEC[ck][it.sec] || '') + '</div>' +
        '<div class="dhead">' + ckBadge(ck) + '<div class="lbl" style="margin-top:8px">' + KIND[it.k] + ' · ' + esc(SEC[ck][it.sec] || '') + '</div><h1 class="h1" style="text-transform:none;letter-spacing:0;margin-top:4px">' + esc(it.t) + '</h1>' +
        '<div class="chips">' + (it.s2 != null && !it.only1 ? '<span class="chip">Phụ lục 02 · ' + esc(it.c2 || CK[ck].ch2) + ' · STT ' + it.s2 + '</span>' : '') +
        it.l.map(function (l) { return '<span class="chip" title="' + esc(l[2] + ' — ' + l[3]) + '">Mã <b>' + esc(l[1]) + '</b></span>'; }).join('') +
        (it.q ? '<span class="chip ok">Quy trình ' + M.qtdoc[ck].qd + ' · số ' + it.q.n + '</span>' : '<span class="chip">Chưa có quy trình 2025 tập 1</span>') +
        (it.only1 ? '<span class="chip warn">Chỉ ở Phụ lục 01 (đến 31/12/2027)</span>' : '') + '</div></div>' +
        '<div class="tabs" id="tabs">' + (GCX ? [['gc', 'Ghi chép minh họa']] : []).concat(NT ? [['so', 'Sổ tay minh họa']] : []).concat([['mmh', 'MMH đáp ứng (' + it.pt.length + ')'], ['gia', 'Giá & BHYT'], ['qt', 'Quy trình kỹ thuật'], ['dm', 'Danh mục & mã']]).map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="tb"></div>';
      var SK = window.STORY_OF && window.STORY_OF[id];
      app.innerHTML = (SK ? '<div class="cine-host" id="cineHost"></div>' : '') + hd;
      if (SK && window.CINE) { try { window.__cine = window.CINE.mount($('#cineHost'), window.STORIES[SK]); } catch (e) { console.error(e); } }
      var show = function (t) {
        document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
        history.replaceState(null, '', '#/k/' + id + (t === def ? '' : '/' + t));
        var box = $('#tb');
        if (t === 'gc') { box.innerHTML = window.GC.proc(id); window.GC.paint(box); var gp = $('#gcPrint'); if (gp) gp.onclick = function () { window.print(); }; }
        else if (t === 'so') { box.innerHTML = tabSo(it, NT); eyeFit(); var pb = $('#soPrint'); if (pb) pb.onclick = function () { window.print(); }; }
        else if (t === 'mmh') box.innerHTML = tabMMH(it);
        else if (t === 'gia') box.innerHTML = tabGia(it);
        else if (t === 'dm') box.innerHTML = tabDM(it);
        else { box.innerHTML = '<div class="loading">Đang tải quy trình…</div>'; tabQT(it).then(function (h) { box.innerHTML = h; }); }
      };
      $('#tabs').onclick = function (e) { var b = e.target.closest('button[data-t]'); if (b) show(b.getAttribute('data-t')); };
      app.onclick = function (e) { var b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); show(b.getAttribute('data-go')); window.scrollTo(0, 0); } };
      show(tab);
    });
  }

  /* ---------- Sổ tay minh họa (v1.2) — hình vẽ dùng chung eye.js ---------- */
  var PT_COL = { trocar: 'Trocar', kvp: 'Kìm vi phẫu', dao: 'Dao', chi: 'Chỉ khâu', moc: 'Móc', dia: 'DIA-BURS', tram: 'Trâm', jizai: 'JIZAI', comp: 'Composite', bond: 'Bond' };
  function fig(o, cls) {
    if (!window.EYE || !o) return '';
    var key = (o.labels || []).map(function (l) { return '<li class="' + (l.mani ? 'mani' : '') + '">' + esc(String(l.t).replace(/\n/g, ' ')) + '</li>'; }).join('');
    return '<figure class="sofig ' + (cls || '') + '">' + window.EYE.draw(o) + (key ? '<ol class="figkey">' + key + '</ol>' : '') + '</figure>';
  }
  var NARROW = window.matchMedia ? window.matchMedia('(max-width:720px)') : null;
  function eyeFit() { if (window.EYE && window.EYE.fit) window.EYE.fit(app, NARROW && NARROW.matches); }
  window.addEventListener('beforeprint', function () { if (window.EYE && window.EYE.fit) window.EYE.fit(app, true); });
  window.addEventListener('afterprint', eyeFit);
  if (NARROW) { var nf = function () { eyeFit(); }; if (NARROW.addEventListener) NARROW.addEventListener('change', nf); else NARROW.addListener(nf); }
  function soMMH(m) { return '<div class="somm"><div class="lbl">Sản phẩm MANI</div>' + m.map(function (x) { return '<div class="mi"><a href="#/' + (G[x.g] ? G[x.g].ck : 'mat') + '/sp/' + x.g + '"><b>' + esc(x.t) + '</b></a><span>' + esc(x.d) + '</span></div>'; }).join('') + '</div>'; }
  function soStrip(ck) {
    var l = Object.keys(NOTES).filter(function (k) { return NOTES[k].ck === ck; });
    return l.length ? '<div class="sostrip"><span class="lbl">Sổ tay minh họa</span>' + l.map(function (k) { return '<a href="#/k/' + k + '">' + esc(NOTES[k].title) + '</a>'; }).join('') + '<span class="small mute">hình vẽ theo từng bước, sản phẩm MANI ở mỗi bước</span></div>' : '';
  }
  function tabSo(it, N) {
    var h = '<div class="so">';
    h += '<div class="sohd"><div><div class="lbl">Sổ tay minh họa · ' + esc(CK[it.ck].name) + '</div><h2>' + esc(N.title) + '</h2><div class="en">' + esc(N.en) + '</div><p>' + esc(N.lead) + '</p></div>' +
      '<button class="btn2" id="soPrint" type="button">In / lưu PDF</button></div>';
    // 1 · giải phẫu
    h += '<section class="sosec"><h3><span class="no">1</span>Giải phẫu cần nhớ</h3><div class="soana">' + fig(N.anatomy.fig, 'big') +
      '<ol class="sonotes">' + N.anatomy.notes.map(function (n) { return '<li><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></li>'; }).join('') + '</ol></div></section>';
    // 2 · chỉ định
    h += '<section class="sosec"><h3><span class="no">2</span>Chỉ định</h3><div class="soind">' + N.indications.map(function (c) { return '<div><div class="lbl">' + esc(c[0]) + '</div><div>' + esc(c[1]) + '</div></div>'; }).join('') + '</div><p class="small mute">' + esc(N.contra) + '</p></section>';
    // 3 · các bước
    h += '<section class="sosec"><h3><span class="no">3</span>' + N.steps.length + ' bước tiến hành</h3><div class="sosteps">' + N.steps.map(function (st, i) {
      return '<article class="sostep"><div class="sth"><span class="n">' + (i + 1) + '</span><div><b>' + esc(st.t) + '</b><small>QTKT mục ' + esc(st.q) + '</small></div></div>' +
        '<div class="stf">' + fig(st.fig) + (st.fig2 ? fig(st.fig2) : '') + '</div>' +
        '<div class="stt"><ul class="ul">' + st.pts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + (st.mmh ? soMMH(st.mmh) : '') + '</div></article>';
    }).join('') + '</div>' + (window.EYE ? window.EYE.legend() : '') + '</section>';
    // 4 · so sánh
    if (N.compare) {
      var cols = N.compare.cols;
      h += '<section class="sosec"><h3><span class="no">4</span>' + esc(N.compare.title) + '</h3><div class="tbl"><table class="socmp"><thead><tr><th>Kỹ thuật</th><th>Dùng khi (theo QTKT)</th>' +
        cols.map(function (c) { return '<th class="c">' + esc(PT_COL[c] || c) + '</th>'; }).join('') + '<th class="num">Giá tham chiếu</th></tr></thead><tbody>' +
        N.compare.rows.map(function (r) {
          var x = r[2], cur = r[0] === it.id;
          return '<tr class="' + (cur ? 'cur' : '') + '"><td>' + (cur ? '<b>' + esc(x.t) + '</b>' : '<a href="#/k/' + r[0] + '">' + esc(x.t) + '</a>') + (x.q ? '<div class="small mute">QTKT ' + x.q + '</div>' : '') + '</td><td class="small">' + esc(r[1]) + '</td>' +
            cols.map(function (c) { var lv = x.pt[c] || ''; return '<td class="c">' + (lv.indexOf('q') >= 0 ? '<span class="dot q" title="QTKT ghi rõ">●</span>' : lv ? '<span class="dot m" title="' + (lv.indexOf('m') >= 0 ? 'Gợi ý MMH' : 'QTKT ghi chung') + '">○</span>' : '<span class="mute">–</span>'); }).join('') +
            '<td class="num">' + (x.pr ? vnd(x.pr) : '<span class="mute small">chưa có</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="small mute">● quy trình kỹ thuật ghi rõ dụng cụ · ○ quy trình ghi chung hoặc gợi ý từ tài liệu MMH · giá: thấp nhất trong 2 bảng giá 2025 tham chiếu.</p></section>';
    }
    // 5 · chọn sản phẩm
    if (N.choose) h += '<section class="sosec"><h3><span class="no">5</span>Chọn sản phẩm MANI theo tình huống</h3><div class="sochoose">' + N.choose.map(function (c) { return '<div><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b></div>'; }).join('') + '</div></section>';
    // 6 · ôn nhanh + câu nhớ
    h += '<section class="sosec sorev"><div><h3><span class="no">6</span>Ôn nhanh</h3><ul class="ul">' + N.recap.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="lbl" style="margin-top:14px">Tai biến cần biết</div>' + N.risks.map(function (r) { return '<div class="small"><b>' + esc(r[0]) + ':</b> ' + esc(r[1]) + '</div>'; }).join('') + '</div>' +
      '<div class="somn"><div class="lbl">Câu nhớ</div><b>' + esc(N.mnemonic.t) + '</b><ol>' + N.mnemonic.items.map(function (m) { return '<li><b>' + esc(m[0]) + '</b> ' + esc(m[1]) + '</li>'; }).join('') + '</ol></div></section>';
    if (N.bhyt) h += '<section class="sosec"><div class="lbl">BHYT và vật tư</div><ul class="ul small">' + N.bhyt.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="small"><a href="#/k/' + it.id + '/gia" data-go="gia">Xem giá &amp; BHYT của kỹ thuật này</a></p></section>';
    h += '<div class="sosrc small mute"><b>Nguồn:</b> ' + N.src.map(esc).join(' · ') + '</div></div>';
    return h;
  }
  function payHtml(p, it) {
    var g = G[p.g], v = (g.vtyt || []).map(function (c) { return VT[c] ? '<span class="code" title="' + esc(VT[c][2]) + '">' + c + '</span>' : ''; }).join(' ');
    var s;
    if (p.pay[0] === 'rieng') s = '<span class="chip warn">BHYT thanh toán riêng</span> Ghi chú giá: chưa bao gồm ' + esc(p.pay[1].join(', ')) + '.';
    else if (p.pay[0] === 'gia') s = '<span class="chip ok">Nằm trong giá dịch vụ</span> Ghi chú giá không loại trừ ⇒ chi phí đã tính trong giá dịch vụ kỹ thuật, BHYT không thanh toán riêng; bệnh viện mua qua đấu thầu.';
    else s = '<span class="chip">Chưa có giá tham chiếu</span> Kiểm tra ghi chú "chưa bao gồm…" trong bảng giá của cơ sở.';
    return '<div class="pay">' + s + (v ? '<div class="small mute" style="margin-top:6px">Nhóm thiết bị y tế BHYT (TT 04/2017 + TT 24/2025): ' + v + '</div>' : '') + '</div>';
  }
  function tabMMH(it) {
    if (!it.pt.length) return '<div class="card"><b>Chưa thấy sản phẩm MMH dùng trong kỹ thuật này.</b><div class="mute small" style="margin-top:6px">Quy trình kỹ thuật không ghi dụng cụ / vật tư MMH đang phân phối và chưa có trong tài liệu sản phẩm MMH. <a href="#/' + it.ck + '/sp">Xem danh mục sản phẩm MMH</a></div></div>';
    var kw = kwsOf(it.ck);
    return '<p class="mute small" style="margin-top:0">Căn cứ: <span class="chip q">Theo QTKT</span> quy trình ' + M.qtdoc[it.ck].qd + ' ghi rõ (trích nguyên văn) · <span class="chip k">QTKT ghi chung</span> quy trình chỉ ghi "dao / chỉ / mũi khoan các loại" · <span class="chip m">Gợi ý MMH</span> theo tài liệu sản phẩm, đào tạo của MMH.</p>' +
      it.pt.map(function (p) {
        var g = G[p.g], q = p.lv.indexOf('q') >= 0, m = p.lv.indexOf('m') >= 0;
        var h = '<div class="pc"><div class="hd"><div><div class="nm">' + esc(g.name) + '</div><div class="ds">' + esc(g.desc) + '</div></div><div class="chips">' +
          (q ? '<span class="chip q">Theo QTKT</span>' : '') + (m ? '<span class="chip m">Gợi ý MMH</span>' : '') + (p.lv.indexOf('g') >= 0 ? '<span class="chip k">QTKT ghi chung</span>' : '') + '<a class="chip" href="' + wiki(p.g) + '" target="_blank" rel="noopener">MMH Wiki ↗</a></div></div>';
        if (p.ev.length) h += '<ul class="ev">' + p.ev.map(function (e) { return '<li><span class="s">' + esc(e[0]) + '</span>' + hl(e[1], kw) + '</li>'; }).join('') + '</ul>';
        if (p.sug.length) h += '<div class="sug">' + p.sug.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div>';
        if (p.steps.length) {
          h += '<div class="tbl" style="margin-top:12px"><table><thead><tr><th>Bước / ứng dụng</th>' + (p.g === 'chi' ? '' : '<th>Nhóm</th>') + '<th>Mã gợi ý</th><th>Vì sao</th></tr></thead><tbody>' +
            p.steps.map(function (s) { return '<tr><td><b>' + esc(s[0]) + '</b></td>' + (p.g === 'chi' ? '' : '<td>' + esc(s[1]) + '</td>') + '<td>' + esc(s[2]) + '</td><td class="small">' + esc(s[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
        }
        if (p.codes.length) h += '<div class="tbl" style="margin-top:10px"><table><thead><tr><th>Mã chỉ MANI</th><th>Dùng để</th></tr></thead><tbody>' + p.codes.map(function (c) { return '<tr><td><span class="code">' + esc(c[0]) + '</span></td><td>' + esc(c[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
        return h + payHtml(p, it) + '</div>';
      }).join('');
  }
  function tabGia(it) {
    var h = '';
    it.bh.forEach(function (f) { var x = FLAG[f]; if (x) h += '<div class="flag ' + (x[0] === 'bad' ? 'bad' : '') + '"><div><b>' + x[1] + '.</b> ' + x[2] + '</div></div>'; });
    if (it.pr.length) {
      h += '<div class="lbl">Giá dịch vụ 2025 tại bệnh viện tham chiếu</div><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Bệnh viện · quyết định</th><th>Mã tương đương</th><th>Tên dịch vụ phê duyệt giá</th><th class="num">Mức giá</th><th>Ghi chú</th></tr></thead><tbody>' +
        it.pr.map(function (p) { var s = M.gia[p[0]]; return '<tr><td><b>' + esc(s.ten) + '</b><div class="small mute">' + esc(s.vb) + '</div><span class="chip ' + (p[5] === 'ngoai' ? 'bad' : p[5] === 'gayte' ? 'warn' : 'ok') + '">' + LOAI[p[5]] + '</span></td><td>' + p[1].split(' · ').map(function (c) { return '<div><span class="code">' + esc(c) + '</span></div>'; }).join('') + '</td><td>' + esc(p[2]) + '</td><td class="num">' + vnd(p[3]) + '</td><td class="small">' + esc(p[4]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="small mute">Từ 2025, giá dịch vụ do cấp có thẩm quyền phê duyệt cho từng cơ sở (TT 21/2024/TT-BYT). Hai bảng trên là quyết định giá của Bộ Y tế cho 2 bệnh viện trường đại học (Huế; ĐHQG Hà Nội); giá ở cơ sở khác có thể khác. Mã tương đương = chương · số thứ tự kỹ thuật · mã giá.</p>';
    } else h += '<div class="card"><b>Chưa có giá tham chiếu</b><div class="small mute" style="margin-top:4px">Kỹ thuật không có trong 2 bảng giá 2025 tham chiếu (QĐ 311/QĐ-BYT, QĐ 441/QĐ-BYT). Tra bảng giá của cơ sở cụ thể.</div></div>';
    if (it.ex.length) {
      h += '<div class="lbl" style="margin-top:20px">Vật tư chưa bao gồm trong giá ⇒ thanh toán riêng</div><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Vật tư</th><th>Nhóm thiết bị y tế BHYT</th><th>Điều kiện, mức thanh toán</th></tr></thead><tbody>' +
        it.ex.map(function (e) { var v = e[1] && VT[e[1]]; return '<tr><td>' + esc(e[0]) + '</td><td>' + (v ? '<span class="code">' + v[1] + '</span> ' + esc(v[2]) : '<span class="mute">—</span>') + '</td><td class="small">' + (v && v[4] ? esc(v[4]) : v ? 'Theo giá trúng thầu, tỷ lệ và mức hưởng BHYT' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    h += '<div class="lbl" style="margin-top:20px">Cách BHYT thanh toán</div><ul class="ul small">' +
      '<li>Quỹ BHYT trả = giá dịch vụ được duyệt × mức hưởng (100% / 95% / 80% tùy đối tượng — Luật BHYT, Điều 22); dịch vụ có tỷ lệ riêng theo TT 35/2016 (hợp nhất 17/VBHN-BYT).</li>' +
      '<li>Thiết bị y tế đã tính vào giá dịch vụ thì không thanh toán riêng; chưa tính thì thanh toán theo giá mua vào qua đấu thầu, không quá mức tại cột 5 Phụ lục 01 TT 04/2017 (hợp nhất 14/VBHN-BYT).</li>' +
      '<li>Tổng chi phí thiết bị y tế cho 1 lần dùng dịch vụ kỹ thuật không quá 45 tháng lương cơ sở (trừ thiết bị có tỷ lệ riêng).</li>' +
      (it.ck === 'mat' ? '<li>Chuyên khoa Mắt: giá phẫu thuật chưa gồm gây mê; nếu gây mê thì thanh toán riêng theo giá "gây mê trong phẫu thuật mắt".</li>' : '') +
      '<li>Nhiều can thiệp trong 1 lần mổ: trả giá phẫu thuật cao nhất + 50% (cùng kíp) hoặc 80% (khác kíp) giá phẫu thuật phát sinh; thủ thuật phát sinh 80%.</li></ul>' +
      '<p class="small"><a href="#/' + it.ck + '/bhyt">Xem đầy đủ quy định BHYT &amp; danh mục thiết bị y tế</a></p>';
    return h;
  }
  function tabQT(it) {
    var ck = it.ck, d = M.qtdoc[ck];
    if (!it.q) return Promise.resolve('<div class="card"><b>Chưa có quy trình trong ' + esc(d.ten) + '.</b><div class="small mute" style="margin-top:4px">' + (it.only1 ? 'Kỹ thuật chỉ có ở Phụ lục 01; quy trình 2025 xây dựng theo Phụ lục 02.' : 'Quy trình có thể nằm ở tập 2 hoặc chưa ban hành.') + ' Cơ sở khám chữa bệnh áp dụng quy trình do người đứng đầu cơ sở ban hành khi Bộ Y tế chưa có (TT 35/2016, Điều 3).</div></div>');
    return ensureQT(ck).then(function (Q) {
      var x = Q[it.q.n]; if (!x) return '<div class="empty">Không đọc được quy trình.</div>';
      var kw = kwsOf(ck), sec = function (lab, t) { return t ? '<div class="sec"><div class="lbl">' + lab + '</div><div>' + esc(t) + '</div></div>' : ''; };
      var tb = x.tb.length ? '<div class="sec"><div class="lbl">Thiết bị y tế (mục 5.3)</div><ul class="ul">' + x.tb.map(function (t) { var hit = kw.some(function (k) { return nrm(t).indexOf(nrm(k)) >= 0; }); return '<li class="' + (hit ? 'hit' : '') + '">' + hl(t, kw) + '</li>'; }).join('') + '</ul></div>' : '';
      var th = x.th.length ? '<div class="sec"><div class="lbl">Thuốc (mục 5.2)</div><div class="small">' + esc(x.th.join(' · ')) + '</div></div>' : '';
      var b = x.b.length ? '<div class="sec"><div class="lbl">Các bước tiến hành</div><ol class="steps">' + x.b.map(function (s) { return '<li>' + (s[0] ? '<b>' + esc(s[0].replace(/^6\.\d+\.\s*/, '')) + '</b> ' : '') + hl(s[1], kw) + '</li>'; }).join('') + '</ol></div>' : '';
      return '<div class="note" style="margin-bottom:16px"><b>' + esc(d.qd) + '</b> ngày ' + d.ngay + ' · ' + esc(d.ten) + ' · quy trình số ' + it.q.n + ' · <a href="' + d.pdf + '#page=' + x.p + '" target="_blank" rel="noopener">Mở bản PDF (trang ' + x.p + ')</a></div>' +
        '<h2 class="h1" style="font-size:19px;text-transform:none;letter-spacing:0;margin-bottom:14px">' + esc(x.t) + '</h2>' +
        sec('Đại cương', x.dc) + sec('Chỉ định', x.cd) + sec('Chống chỉ định', x.ccd) + sec('Thận trọng', x.tt) + th + tb + b + sec('Theo dõi và xử trí tai biến', x.td) +
        '<p class="small mute">Chữ trích tự động từ bản PDF; khi dùng chính thức, đối chiếu bản gốc. Chữ tô vàng = dụng cụ / vật tư MMH có thể đáp ứng.</p>';
    });
  }
  function tabDM(it) {
    var h = '<div class="kv">';
    if (!it.only1) h += '<div>Phụ lục 02 (từ 01/01/2028)</div><div><b>' + esc(it.t) + '</b><div class="small mute">' + esc(it.c2 || '') + ' · STT trong chương ' + it.s2 + ' · STT chung ' + (it.n2 || '') + '</div></div>';
    h += '<div>Phụ lục 01 (đến 31/12/2027)</div><div>' + (it.l.length ? it.l.map(function (l) { return '<div><span class="code">' + esc(l[1]) + '</span> ' + esc(l[2]) + ' <span class="small mute">· ' + esc(l[3]) + '</span></div>'; }).join('') : '<span class="mute">Không có mã liên kết (kỹ thuật mới của Phụ lục 02)</span>') + '</div>';
    if (it.to2) h += '<div>Ở Phụ lục 02</div><div>Chuyển sang chương: ' + esc(it.to2.join(', ')) + '</div>';
    h += '<div>Phân loại PT / TT</div><div class="small">Theo TT 50/2014/TT-BYT, áp dụng qua mã kỹ thuật ở cột 2 Phụ lục 01 (TT 25/2026/TT-BYT).</div>';
    h += '<div>Quy trình kỹ thuật</div><div>' + (it.q ? esc(M.qtdoc[it.ck].qd) + ' · số ' + it.q.n : '—') + '</div></div>';
    h += '<p class="small mute" style="margin-top:16px">Mã kỹ thuật ở Phụ lục 01 = số thứ tự kỹ thuật trong chương của TT 43/2013 và TT 21/2017 (mã "BS_" là kỹ thuật bổ sung). Mã liên kết ở Phụ lục 02 trỏ về các mã này.</p>';
    return h;
  }

  /* ---------- Sản phẩm (v2.5, giao diện điện ảnh: trang bìa tối, ảnh thật lớn, dòng sản phẩm, công nghệ, thủ thuật dùng) ----------
     Nội dung + ảnh từng nhóm: prodx.js (window.MW_PROD), lấy từ dữ liệu sản phẩm MMH (catalogue, IFU); không giá, không so hãng khác. */
  var PX = window.MW_PROD || {};
  function pimg(f, cls, alt) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="img/p/' + f + '.webp" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">'; }
  function storiesOf(gid) {
    var S = window.STORIES || {};
    return Object.keys(S).map(function (k) { return S[k]; }).filter(function (s) { return s.kit.some(function (x) { return x.mani && x.mani.g === gid; }); });
  }
  function reveal(root) {
    var els = (root || document).querySelectorAll('.rv');
    if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  function prodPage(ck) {
    space(ck); setNav('sp'); title('Sản phẩm MMH · ' + CK[ck].name);
    var gs = M.groups.filter(function (g) { return g.ck === ck; });
    var lead = gs.map(function (g) { return PX[g.id] && PX[g.id].hero; }).filter(Boolean).slice(0, 3);
    app.innerHTML = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '">' + CK[ck].name + '</a> › Sản phẩm MMH</div>' +
      '<section class="pcover pc-' + ck + '"><div class="pc-txt"><div class="pc-eye">MANI · ' + (ck === 'mat' ? 'Nhãn khoa · Ngoại khoa' : 'Nha khoa · MANI và MMG') + '</div>' +
      '<h1>Sản phẩm MMH<br>cho ' + CK[ck].name.toLowerCase() + '</h1><p>' + gs.length + ' nhóm sản phẩm. Mỗi nhóm có ảnh sản phẩm thật, dòng sản phẩm, công nghệ, và danh sách thủ thuật dùng theo quy trình Bộ Y tế.</p>' +
      '<div class="pc-kpi" id="pck"></div></div><div class="pc-pics">' + lead.map(function (f, i) { return pimg(f, 'pc-p' + i); }).join('') + '</div></section>' +
      '<div class="pgrid" id="pg">' + gs.map(function (g, i) {
        var x = PX[g.id] || {};
        return '<a class="pcard rv' + (i === 0 ? ' wide' : '') + '" href="#/' + ck + '/sp/' + g.id + '" style="--d:' + (i % 3) * 70 + 'ms"><span class="pcard-pic">' + (x.hero ? pimg(x.hero, '', g.name) : '') + '</span>' +
          '<span class="pcard-t"><small>' + esc(x.maker || 'MANI') + '</small><b>' + esc(g.short) + '</b><em>' + esc(x.tag || g.desc) + '</em>' + (i === 0 && x.facts ? '<span class="pcard-f">' + x.facts.slice(0, 4).map(function (f) { return '<div><b>' + esc(f[0]) + '</b>' + esc(f[1]) + '</div>'; }).join('') + '</span>' : '') + '<span class="pcard-c" data-g="' + g.id + '"></span><i>Xem sản phẩm ›</i></span></a>';
      }).join('') + '</div><div id="pmx"></div>';
    reveal(app);
    ensure(ck).then(function () {
      var cnt = productCounts(), tot = 0, tq = 0;
      gs.forEach(function (g) { var c = cnt[g.id] || { n: 0, q: 0 }; tot += c.n; tq += c.q; var e = app.querySelector('.pcard-c[data-g="' + g.id + '"]'); if (e) e.innerHTML = '<span>' + c.n + ' thủ thuật</span><span>' + c.q + ' theo QTKT</span>'; });
      var used = DATA[ck].filter(function (i) { return i.pt.length; }).length;
      var k = $('#pck'); if (k) k.innerHTML = '<div><b>' + gs.length + '</b>nhóm sản phẩm</div><div><b>' + used + '</b>thủ thuật dùng sản phẩm MMH</div>' + (storiesOf2(ck) ? '<div><b>' + storiesOf2(ck) + '</b>minh họa có sản phẩm MANI</div>' : '');
      $('#pmx').innerHTML = matrix(ck);
    });
  }
  function storiesOf2(ck) { var S = window.STORIES || {}; return Object.keys(S).filter(function (k) { return S[k].ck === ck; }).length; }
  function prodOne(gid) {
    var g = G[gid]; if (!g) { prodPage(CUR || 'mat'); return; }
    space(g.ck); setNav('sp'); title(g.name);
    var x = PX[gid] || {}, pics = [x.hero].concat(x.pics || []).filter(Boolean), sib = M.groups.filter(function (o) { return o.ck === g.ck; });
    var si = sib.indexOf(g), prev = sib[(si - 1 + sib.length) % sib.length], next = sib[(si + 1) % sib.length];
    var h = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + g.ck + '">' + CK[g.ck].name + '</a> › <a href="#/' + g.ck + '/sp">Sản phẩm MMH</a> › ' + esc(g.short) + '</div>' +
      '<section class="phero pc-' + g.ck + '"><div class="ph-txt"><div class="pc-eye">' + esc(x.maker || 'MANI') + ' · ' + CK[g.ck].name + '</div><h1>' + esc(g.name) + '</h1><p class="ph-tag">' + esc(x.tag || g.desc) + '</p>' +
      (x.facts && x.facts.length ? '<div class="ph-facts">' + x.facts.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="ph-act"><a href="#pp-line">Dòng sản phẩm</a>' + (x.tech && x.tech.length ? '<a href="#pp-tech">Công nghệ</a>' : '') + (window.GC && window.GC.hasProd(gid) ? '<a href="#pp-gc">Ghi chép</a>' : '') + '<a href="#pp-use">Thủ thuật dùng</a><a href="' + wiki(gid) + '" target="_blank" rel="noopener">MMH Wiki ↗</a></div></div>' +
      '<div class="ph-stage">' + (pics.length ? '<div class="ph-main" id="phm">' + pimg(pics[0], '', g.name) + '</div>' : '') +
      (pics.length > 1 ? '<div class="ph-thumbs">' + pics.map(function (p, i) { return '<button type="button" data-p="' + p + '" class="' + (i ? '' : 'on') + '" aria-label="Ảnh ' + (i + 1) + '">' + pimg(p) + '</button>'; }).join('') + '</div>' : '') + '</div></section>';
    if (x.strip && x.strip.length) h += '<div class="pstrip rv" aria-label="Các dòng theo màu cán">' + x.strip.map(function (s) { return '<figure>' + pimg(s[0], '', s[1]) + '<figcaption>' + esc(s[1]) + '</figcaption></figure>'; }).join('') + '</div>';
    h += '<section class="psec" id="pp-line"><div class="lbl">Dòng sản phẩm</div><h2 class="h2">' + esc(g.short) + ': các mã chính</h2><div class="pline">' +
      (x.line && x.line.length ? x.line : [[g.short, g.desc]]).map(function (l, i) { return '<div class="pl rv" style="--d:' + (i % 4) * 60 + 'ms">' + (l[2] ? '<span class="pl-pic">' + pimg(l[2], '', l[0]) + '</span>' : '') + '<b>' + esc(l[0]) + '</b><span>' + esc(l[1]) + '</span></div>'; }).join('') + '</div>' +
      (x.use && x.use.length ? '<div class="puse rv"><div class="lbl">Dùng khi</div><ul>' + x.use.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul></div>' : '') + '</section>';
    if (x.tech && x.tech.length) h += '<section class="psec ptech-s" id="pp-tech"><div class="lbl">Công nghệ</div><h2 class="h2">Điều làm nên ' + esc(g.short) + '</h2><div class="ptech">' +
      x.tech.map(function (t, i) { return '<article class="pt rv' + (t[2] ? ' has' : '') + '" style="--d:' + (i % 2) * 80 + 'ms">' + (t[2] ? '<div class="pt-pic">' + pimg(t[2], '', t[0]) + '</div>' : '<div class="pt-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</div>') + '<div><b>' + esc(t[0]) + '</b><p>' + esc(t[1]) + '</p></div></article>'; }).join('') + '</div></section>';
    if (window.GC && window.GC.hasProd(gid)) h += '<section class="psec" id="pp-gc"><div class="lbl">Ghi chép minh họa</div><h2 class="h2">Đặc tính, công nghệ và lợi ích lâm sàng</h2>' + window.GC.prod(gid) + '</section>';
    var st = storiesOf(gid);
    if (st.length) h += '<section class="psec"><div class="lbl">Xem trong minh họa thủ thuật</div><div class="cinec" style="margin-top:10px">' + st.map(function (s) {
      var m = s.kit.filter(function (k) { return k.mani && k.mani.g === gid; })[0];
      return '<a class="cinec-i" href="#/k/' + s.main + '"><span class="cinec-pic">' + pimg(m.mani.thumb) + '</span><span class="cinec-t"><small>' + s.steps.length + ' bước · ' + esc(m.mani.n) + '</small><b>' + esc(s.short) + '</b><em>' + esc(s.qd) + '</em><i>Xem minh họa →</i></span></a>';
    }).join('') + '</div></section>';
    h += '<section class="psec" id="pp-use"><div class="lbl">Thủ thuật dùng ' + esc(g.short) + '</div><div id="po"><div class="loading">Đang tải…</div></div></section>' +
      (x.src ? '<p class="small mute psrc">Nguồn thông tin sản phẩm: ' + esc(x.src) + '. Thông tin để tra cứu, không thay hướng dẫn sử dụng (IFU) đi kèm sản phẩm.</p>' : '') +
      '<nav class="pnext"><a href="#/' + g.ck + '/sp/' + prev.id + '"><small>‹ Nhóm trước</small><b>' + esc(prev.short) + '</b></a><a href="#/' + g.ck + '/sp"><small>Tất cả</small><b>Sản phẩm MMH</b></a><a href="#/' + g.ck + '/sp/' + next.id + '"><small>Nhóm sau ›</small><b>' + esc(next.short) + '</b></a></nav>';
    app.innerHTML = h;
    if (window.GC) window.GC.paint(app);
    var tb = app.querySelector('.ph-thumbs');
    if (tb) tb.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tb.querySelectorAll('button').forEach(function (o) { o.classList.toggle('on', o === b); }); var m = $('#phm'); m.classList.remove('sw'); void m.offsetWidth; m.innerHTML = pimg(b.getAttribute('data-p'), '', g.name); m.classList.add('sw'); };
    app.querySelectorAll('.ph-act a[href^="#pp-"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = $(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    reveal(app);
    ensure(g.ck).then(function (a) {
      var r = a.filter(function (i) { return i.pt.some(function (p) { return p.g === gid; }); });
      var q = r.filter(function (i) { return i.pt.some(function (p) { return p.g === gid && p.lv.indexOf('q') >= 0; }); });
      var vt = (g.vtyt || []).filter(function (c) { return VT[c]; });
      var h = '<div class="pkpi"><div><b>' + r.length + '</b><span>thủ thuật dùng</span></div><div><b>' + q.length + '</b><span>quy trình Bộ Y tế ghi rõ</span></div><div><b>' + r.filter(function (i) { return i.pr.length; }).length + '</b><span>có giá dịch vụ tham chiếu</span></div><div><b>' + vt.length + '</b><span>nhóm thiết bị y tế BHYT</span></div></div>';
      if (vt.length) h += '<h2 class="h2">Nhóm thiết bị y tế BHYT liên quan</h2><div class="tbl"><table><thead><tr><th>Mã nhóm</th><th>Tên nhóm (TT 04/2017 + TT 24/2025)</th><th>ĐVT</th><th>Điều kiện, mức thanh toán</th></tr></thead><tbody>' + vt.map(function (c) { var v = VT[c]; return '<tr><td><span class="code">' + c + '</span></td><td>' + esc(v[2]) + '</td><td>' + esc(v[3]) + '</td><td class="small">' + esc(v[4] || 'Theo giá mua vào qua đấu thầu, phạm vi và mức hưởng BHYT; không thanh toán riêng nếu đã tính trong giá dịch vụ.') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var bySec = {}; r.forEach(function (i) { (bySec[i.sec] = bySec[i.sec] || []).push(i); });
      h += '<h2 class="h2">Thủ thuật theo nhóm</h2>'; var op = 0;
      M.sec[g.ck].forEach(function (s) {
        var L = bySec[s[0]]; if (!L) return;
        var rk = function (i) { var p = i.pt.filter(function (p) { return p.g === gid; })[0]; return p.lv.indexOf('q') >= 0 ? 0 : p.lv.indexOf('m') >= 0 ? 1 : 2; };
        L.sort(function (x, y) { return rk(x) - rk(y) || x.t.localeCompare(y.t, 'vi'); });
        var nq = L.filter(function (i) { return rk(i) === 0; }).length;
        h += '<details class="psecl"' + (++op === 1 ? ' open' : '') + '><summary><span>' + esc(s[1]) + '<small>' + L.length + ' thủ thuật' + (nq ? ' · ' + nq + ' theo QTKT' : '') + '</small></span></summary><div class="rows">' + L.map(function (i) {
          var p = i.pt.filter(function (p) { return p.g === gid; })[0], ev = p.ev[0];
          return '<a class="row" href="#/k/' + i.id + '"><div><div class="t">' + esc(i.t) + '</div><div class="meta">' + lvChip(p.lv) + (ev ? '<span class="small mute">' + esc(ev[0]) + ': ' + esc(ev[1].slice(0, 120)) + '</span>' : p.sug[0] ? '<span class="small mute">' + esc(p.sug[0]) + '</span>' : '') + '</div></div><div class="pr">' + (priceMain(i) || '<small>chưa có giá</small>') + '</div></a>';
        }).join('') + '</div></details>';
      });
      if (!r.length) h += '<p class="small mute">Chưa đối chiếu được thủ thuật nào trong danh mục Bộ Y tế dùng nhóm sản phẩm này.</p>';
      var po = $('#po'); if (po) po.innerHTML = h;
    });
  }

  function matrix(ck) {
    var gs = M.groups.filter(function (g) { return g.ck === ck; }), secs = M.sec[ck], a = DATA[ck];
    var cell = function (s, g) { return a.filter(function (i) { return i.sec === s && i.pt.some(function (p) { return p.g === g; }); }).length; };
    var mx = 0, rows = secs.map(function (s) { var r = gs.map(function (g) { var n = cell(s[0], g.id); mx = Math.max(mx, n); return n; }); return [s, r]; });
    var lev = function (n) { return n === 0 ? 0 : n <= mx * 0.15 ? 1 : n <= mx * 0.4 ? 2 : n <= mx * 0.7 ? 3 : 4; };
    return '<div class="lbl" style="margin-top:18px">Ma trận nhóm thủ thuật × sản phẩm (số kỹ thuật)</div><div class="tbl matrix" style="margin-top:8px"><table><thead><tr><th>Nhóm</th>' + gs.map(function (g) { return '<th>' + esc(g.short) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(r[0][1]) + '</td>' + r[1].map(function (n, j) { return '<td>' + (n ? '<a class="mx l' + lev(n) + '" href="#/' + ck + '?p=' + gs[j].id + '&s=' + r[0][0] + '">' + n + '</a>' : '<span class="mx l0">·</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ---------- BHYT (theo khu) ---------- */
  function bhytPage(ck) {
    space(ck); setNav('bhyt'); title('BHYT & vật tư · ' + CK[ck].name);
    var mat = ck === 'mat';
    var used = {}; M.groups.forEach(function (g) { if (g.ck === ck) (g.vtyt || []).forEach(function (c) { (used[c] = used[c] || []).push(g.short); }); });
    var vt = M.vtyt.filter(function (v) { return v[6] === ck || v[6] === 'both'; }).map(function (v) { return '<tr><td><span class="code">' + v[1] + '</span></td><td>' + esc(v[2]) + '</td><td>' + esc(v[3]) + '</td><td class="small">' + esc(v[4]) + '</td><td>' + (used[v[1]] ? used[v[1]].map(function (s) { return '<span class="chip q">' + esc(s) + '</span>'; }).join(' ') : '') + '</td></tr>'; }).join('');
    app.innerHTML = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '">' + CK[ck].name + '</a> › BHYT &amp; vật tư</div>' + ckBadge(ck) + '<h1 class="h1" style="margin-top:8px">Bảo hiểm y tế, giá &amp; vật tư</h1><div class="sub">' + (mat ? 'Thủ thuật nhãn khoa' : 'Thủ thuật nha khoa, răng hàm mặt') + ' được thanh toán thế nào, vật tư nào được trả riêng, sản phẩm MMH nằm ở đâu</div>' +
      '<h2 class="h2">Nguyên tắc</h2><div class="grid g2">' +
      '<div class="card"><div class="lbl">Phạm vi &amp; mức hưởng</div><ul class="ul"><li>Dịch vụ kỹ thuật trong danh mục kỹ thuật được Bộ Y tế cho phép thuộc phạm vi BHYT, trừ trường hợp ở Điều 23 Luật BHYT (TT 35/2016, Điều 1).</li><li>Quỹ trả: giá được duyệt × mức hưởng 100% / 95% / 80% theo đối tượng (Luật BHYT, Điều 22, sửa đổi bởi Luật 51/2024/QH15, hiệu lực 01/7/2025).</li><li>Điều kiện: cơ sở được phê duyệt thực hiện, làm theo quy trình chuyên môn, có giá được phê duyệt (TT 35/2016, Điều 3).</li></ul></div>' +
      '<div class="card"><div class="lbl">Không được BHYT thanh toán (Điều 23)</div><ul class="ul">' +
      (mat ? '<li>Điều trị lác và tật khúc xạ của mắt cho người từ đủ 18 tuổi (khoản 7).</li><li>Thiết bị y tế thay thế: mắt giả, kính mắt (khoản 8).</li><li>Dịch vụ thẩm mỹ, ví dụ tạo hình mi vì mục đích thẩm mỹ (khoản 6).</li>'
           : '<li>Thiết bị y tế thay thế: răng giả — phục hình, hàm giả (khoản 8).</li><li>Dịch vụ thẩm mỹ, ví dụ tẩy trắng, veneer vì mục đích thẩm mỹ (khoản 6).</li>') +
      '<li>Khám sức khỏe (trừ định kỳ, sàng lọc), giám định, thử nghiệm lâm sàng…</li></ul></div>' +
      '<div class="card"><div class="lbl">Giá dịch vụ từ 2025</div><ul class="ul"><li>TT 21/2024/TT-BYT quy định phương pháp định giá; giá thống nhất theo hạng bệnh viện (TT 22/2023) không còn áp dụng.</li><li>Bộ Y tế quyết định giá cho bệnh viện thuộc thẩm quyền (ví dụ QĐ 311/QĐ-BYT cho BV Trường ĐH Y Dược Huế, QĐ 441/QĐ-BYT cho BV ĐH Y Dược – ĐHQG Hà Nội); cơ sở của địa phương theo quyết định của tỉnh.</li><li>Ghi chú "Chưa bao gồm …" trong bảng giá = vật tư được thanh toán riêng.</li></ul></div>' +
      '<div class="card"><div class="lbl">Thiết bị y tế (vật tư)</div><ul class="ul"><li>Đã tính vào giá dịch vụ ⇒ không thanh toán riêng (TT 04/2017, Điều 3).</li><li>Chưa tính ⇒ trả theo giá mua vào qua đấu thầu, không vượt mức cột 5; tổng 1 lần dịch vụ ≤ 45 tháng lương cơ sở.</li>' +
      (mat ? '<li>Thủy tinh thể nhân tạo: mức thanh toán 3.000.000 đ / 1 thủy tinh thể (theo TT 24/2025).</li>' : '<li>Xương nhân tạo, màng tái tạo mô, nẹp vít: bảng giá phẫu thuật thường ghi "chưa bao gồm" ⇒ thanh toán riêng.</li>') +
      '<li>TT 24/2025/TT-BYT (hiệu lực 01/9/2025) đổi "vật tư y tế" thành "thiết bị y tế".</li></ul></div></div>' +
      '<h2 class="h2">Ý nghĩa với sản phẩm MMH</h2><div class="note">' + (mat ? 'Dao phẫu thuật nhãn khoa, chỉ khâu, trocar, kìm vi phẫu, móc mở vùng bè' : 'Mũi khoan DIA-BURS / Carbide, trâm, JIZAI, chỉ khâu nha khoa, composite, keo dán, tẩy trắng') + ' thường <b>đã tính trong giá dịch vụ kỹ thuật</b> (bảng giá không ghi "chưa bao gồm"). Bệnh viện tự chi từ nguồn thu dịch vụ, mua qua đấu thầu theo nhóm thiết bị y tế ở bảng dưới — nên giá dịch vụ, số ca và yêu cầu kỹ thuật trong hồ sơ mời thầu là căn cứ chính.</div>' +
      '<h2 class="h2">Thiết bị y tế BHYT liên quan (VBHN 14/VBHN-BYT, 19/8/2025)</h2><div class="tbl"><table><thead><tr><th>Mã nhóm</th><th>Tên nhóm</th><th>ĐVT</th><th>Điều kiện, mức thanh toán</th><th>Sản phẩm MMH</th></tr></thead><tbody>' + vt + '</tbody></table></div>' +
      '<h2 class="h2">Một số quy tắc thanh toán dịch vụ kỹ thuật</h2><ul class="ul"><li>Nhiều can thiệp trong 1 lần phẫu thuật: giá phẫu thuật phức tạp nhất + 50% giá phẫu thuật phát sinh (cùng kíp) hoặc 80% (khác kíp); thủ thuật phát sinh 80%.</li>' +
      (mat ? '<li>Giá phẫu thuật đã gồm gây mê/gây tê, trừ chuyên khoa Mắt: phẫu thuật, thủ thuật mắt có gây mê thì thanh toán riêng theo giá gây mê trong phẫu thuật/thủ thuật mắt.</li><li>Ngày giường sau phẫu thuật phaco: áp dụng giá ngày giường ngoại khoa loại 3.</li>' : '<li>Giá phẫu thuật đã gồm chi phí gây mê hoặc gây tê; giá thủ thuật đã gồm thuốc tê, chưa gồm gây mê.</li>') +
      '<li>Kỹ thuật thực hiện ở nhiều chuyên khoa áp dụng giá theo chuyên khoa thực hiện.</li></ul><p class="small mute">Nguồn: Luật BHYT (VBHN 2026), TT 35/2016/TT-BYT (VBHN 17/VBHN-BYT 31/12/2024), TT 04/2017/TT-BYT (VBHN 14/VBHN-BYT 19/8/2025). <a href="#/' + ck + '/vb">Danh sách văn bản</a></p>';
  }

  /* ---------- Văn bản ---------- */
  var DOCS = [
    ['Danh mục kỹ thuật', [
      ['TT 23/2024/TT-BYT', '18/10/2024', 'Ban hành Danh mục kỹ thuật trong khám bệnh, chữa bệnh', 'Phụ lục 01: 19.438 kỹ thuật theo 28 chuyên khoa (Mắt 309, Răng Hàm Mặt 415), thực hiện đến hết 31/12/2027. Phụ lục 02: 9.128 kỹ thuật xếp theo hệ cơ quan, có mã liên kết về Phụ lục 01, thực hiện từ 01/01/2028. Thay TT 43/2013 và TT 21/2017.', 'nguon/raw/tt23-2024-pdf.pdf', 'Đang áp dụng'],
      ['TT 25/2026/TT-BYT', '30/6/2026', 'Sửa đổi TT 32/2023, TT 23/2024 và một số thông tư', 'Lùi lộ trình: Phụ lục 01 đến 31/12/2027, Phụ lục 02 từ 01/01/2028. Mã kỹ thuật cột 2 Phụ lục 01 = số thứ tự kỹ thuật của TT 43/2013, TT 21/2017 (trừ mã BS_); phân loại phẫu thuật, thủ thuật TT 50/2014 tiếp tục áp dụng qua mã này. Điều 2, 3 hiệu lực 01/7/2026.', 'nguon/raw/tt25-2026.pdf', 'Đang áp dụng'],
      ['TT 50/2014/TT-BYT', '26/12/2014', 'Phân loại phẫu thuật, thủ thuật và định mức nhân lực', 'Phân loại phẫu thuật đặc biệt, loại I–III; thủ thuật đặc biệt, loại I–III. Áp dụng qua mã kỹ thuật Phụ lục 01.', '', 'Đang áp dụng']]],
    ['Quy trình kỹ thuật', [
      ['QĐ 3517/QĐ-BYT', '12/11/2025', 'Hướng dẫn quy trình kỹ thuật về Mắt – Tập 1', '342 quy trình, xếp theo Phụ lục 02 TT 23/2024 (có bảng mã liên kết). Mỗi quy trình: đại cương, chỉ định, chống chỉ định, chuẩn bị (thuốc, thiết bị y tế), các bước, tai biến.', 'nguon/raw/qtkt-mat-tap1.pdf', 'Đang áp dụng', 'mat'],
      ['QĐ 3518/QĐ-BYT', '12/11/2025', 'Hướng dẫn quy trình kỹ thuật về Mắt – Tập 2', 'Áp dụng từ 01/01/2028 (sửa bởi QĐ 1986/QĐ-BYT ngày 01/7/2026). Chưa đưa vào app.', 'nguon/raw/kcb-98755.pdf', 'Áp dụng từ 2028', 'mat'],
      ['QĐ 3634/QĐ-BYT', '24/11/2025', 'Hướng dẫn quy trình kỹ thuật về Răng Hàm Mặt – Tập 1', '320 quy trình (hàm mặt, implant, nha chu, nội nha, chữa răng, phục hình, chỉnh nha, răng trẻ em…), có bảng mã liên kết với Phụ lục 01, 02.', 'nguon/raw/qtkt-rhm-tap1.pdf', 'Đang áp dụng', 'rhm'],
      ['QĐ 3635/QĐ-BYT', '24/11/2025', 'Hướng dẫn quy trình kỹ thuật về Răng Hàm Mặt – Tập 2', '40 quy trình. Chưa đưa vào app.', '', '', 'rhm'],
      ['QĐ 3207/QĐ-BYT', '29/8/2013', 'Hướng dẫn quy trình kỹ thuật chuyên ngành Răng Hàm Mặt (cũ)', '347 quy trình; MMH đã đối chiếu sản phẩm từng quy trình (dùng làm gợi ý MMH cho Răng Hàm Mặt).', 'nguon/raw/qd3207-rhm-2013.pdf', 'Tham khảo', 'rhm'],
      ['QĐ 3906/QĐ-BYT', '12/10/2012', 'Quy trình kỹ thuật chuyên ngành Nhãn khoa (cũ)', 'Được thay thế dần bởi bộ quy trình về Mắt 2025.', '', 'Tham khảo', 'mat']]],
    ['Bảo hiểm y tế', [
      ['Luật BHYT (VBHN 2026)', '2008 · sửa 2024', 'Luật Bảo hiểm y tế 25/2008/QH12, sửa đổi bởi Luật 51/2024/QH15 (hiệu lực 01/7/2025)', 'Điều 21 phạm vi hưởng, Điều 22 mức hưởng, Điều 23 các trường hợp không được hưởng (thẩm mỹ; lác, tật khúc xạ từ đủ 18 tuổi; răng giả, kính mắt, mắt giả…).', 'nguon/raw/luat-bhyt-vbhn-2026.docx', 'Đang áp dụng'],
      ['TT 35/2016/TT-BYT · 17/VBHN-BYT', '31/12/2024', 'Danh mục và tỷ lệ, điều kiện thanh toán dịch vụ kỹ thuật y tế BHYT (hợp nhất)', 'Hợp nhất TT 35/2016, TT 50/2017, TT 13/2020, TT 39/2024 (hiệu lực 01/01/2025): nguyên tắc thanh toán, nhiều can thiệp trong 1 lần mổ, gây mê chuyên khoa Mắt, danh mục 1–3.', 'nguon/raw/vbhn17-2024-dvkt.pdf', 'Đang áp dụng'],
      ['TT 04/2017/TT-BYT · 14/VBHN-BYT', '19/8/2025', 'Danh mục và tỷ lệ, điều kiện thanh toán thiết bị y tế BHYT (hợp nhất)', 'Hợp nhất TT 04/2017 và TT 24/2025/TT-BYT (30/6/2025, hiệu lực 01/9/2025). Phụ lục 01: nhóm N05 kim, chỉ khâu, dao; N06.03 thủy tinh thể nhân tạo (3.000.000 đ); N07.03 Mắt, TMH, RHM; N08 mũi khoan, stapler…', 'nguon/raw/vbhn14-2025-vtyt.pdf', 'Đang áp dụng'],
      ['TT 39/2024/TT-BYT', '17/11/2024', 'Sửa đổi TT 35/2016 về thanh toán dịch vụ kỹ thuật BHYT', 'Hiệu lực 01/01/2025. Nội dung đã có trong 17/VBHN-BYT.', 'nguon/raw/tt39-2024-b.pdf', 'Đang áp dụng']]],
    ['Mua sắm, đấu thầu thiết bị y tế', [
      ['TT 57/2025/TT-BYT', '31/12/2025', 'Hướng dẫn về phân nhóm thiết bị y tế theo tiêu chuẩn kỹ thuật, chất lượng', 'Hướng dẫn điểm d khoản 2 Điều 146 NĐ 214/2025/NĐ-CP (lựa chọn nhà thầu). Hiệu lực 15/02/2026; việc phân nhóm thực hiện từ 01/01/2027 (Điều 6). Chia 6 nhóm theo cách chứng minh tiêu chuẩn kỹ thuật (Điều 2.2: chứng nhận hợp chuẩn · kết quả đánh giá sự phù hợp · tài liệu của chủ sở hữu) và nơi cho phép lưu hành (Phụ lục 9 nước, tổ chức tham chiếu). Người đứng đầu đơn vị quyết định phân nhóm; chủ sở hữu số lưu hành chịu trách nhiệm về tài liệu chứng minh (Điều 8).', 'nguon/raw/tt57-2025-phannhom.pdf', 'Áp dụng từ 2027'],
      ['Luật 70/2025/QH15', '14/6/2025', 'Sửa đổi, bổ sung một số điều của Luật Tiêu chuẩn và quy chuẩn kỹ thuật (68/2006/QH11, sửa bởi 35/2018/QH14)', 'Hiệu lực 01/01/2026. Căn cứ cho "chứng nhận hợp chuẩn" ở TT 57: định nghĩa (Điều 3), chứng nhận hợp chuẩn tự nguyện qua tổ chức chứng nhận (Điều 41, 44), công bố hợp chuẩn trên Cơ sở dữ liệu quốc gia (Điều 45), tổ chức đánh giá sự phù hợp và điều kiện hoạt động (Điều 50, 51), thừa nhận kết quả đánh giá của nước ngoài (Điều 57).', 'nguon/raw/luat70-2025-tcqckt.pdf', 'Đang áp dụng']]],
    ['Giá dịch vụ', [
      ['TT 21/2024/TT-BYT', '17/10/2024', 'Phương pháp định giá dịch vụ khám bệnh, chữa bệnh', 'Giá do cấp có thẩm quyền quyết định cho từng cơ sở; thay cơ chế giá thống nhất của TT 22/2023.', '', 'Đang áp dụng'],
      ['QĐ 311/QĐ-BYT', '24/01/2025', 'Giá dịch vụ khám bệnh, chữa bệnh tại BV Trường ĐH Y Dược Huế', 'Phụ lục III: giá dịch vụ kỹ thuật theo tên TT 23/2024, có mã tương đương và ghi chú "chưa bao gồm…". Dùng làm giá tham chiếu trong app.', 'nguon/raw/gia-hue-311-2025.pdf', 'Tham chiếu'],
      ['QĐ 441/QĐ-BYT', '07/02/2025', 'Giá dịch vụ khám bệnh, chữa bệnh tại BV Đại học Y Dược – ĐHQG Hà Nội', 'Bản đăng trên Thư viện Pháp luật. Dùng làm giá tham chiếu thứ hai.', 'nguon/raw/gia-tvpl-642258.pdf', 'Tham chiếu'],
      ['TT 22/2023/TT-BYT', '17/11/2023', 'Giá dịch vụ BHYT thống nhất giữa bệnh viện cùng hạng (cũ)', 'Không còn áp dụng với cơ sở đã có quyết định giá mới.', 'nguon/raw/tt22-2023-pl.pdf', 'Hết áp dụng']]]
  ];
  /* TT 57/2025/TT-BYT: 6 nhóm (Điều 2, 4, Phụ lục) — chữ theo văn bản gốc */
  function tt57Table() {
    var R = [
      ['Nhóm 1', 'Chứng nhận hợp chuẩn', 'Trong Phụ lục'],
      ['Nhóm 2', 'Chứng nhận hợp chuẩn', 'Ngoài Phụ lục'],
      ['Nhóm 3', 'Chứng nhận hợp chuẩn hoặc kết quả đánh giá sự phù hợp', 'Trong Phụ lục'],
      ['Nhóm 4', 'Chứng nhận hợp chuẩn hoặc kết quả đánh giá sự phù hợp', 'Ngoài Phụ lục'],
      ['Nhóm 5', 'Chứng nhận hợp chuẩn, kết quả đánh giá sự phù hợp hoặc tài liệu của chủ sở hữu', 'Trong Phụ lục'],
      ['Nhóm 6', 'Chứng nhận hợp chuẩn, kết quả đánh giá sự phù hợp hoặc tài liệu của chủ sở hữu', 'Ngoài Phụ lục']];
    return '<h2 class="h2">6 nhóm thiết bị y tế theo TT 57/2025/TT-BYT</h2>' +
      '<div class="tbl"><table><thead><tr><th>Nhóm</th><th>Tiêu chuẩn kỹ thuật — hình thức chứng minh (Điều 2.2)</th><th>Chất lượng — ít nhất 01 tổ chức, nước, vùng lãnh thổ cho phép lưu hành</th></tr></thead><tbody>' +
      R.map(function (r) { return '<tr><td style="white-space:nowrap"><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="grid g2" style="margin-top:12px">' +
      '<div class="card"><div class="lbl">3 hình thức chứng minh tiêu chuẩn kỹ thuật (Điều 2.2)</div><ul class="ul"><li>a) Chứng nhận hợp chuẩn theo pháp luật Việt Nam về tiêu chuẩn và quy chuẩn kỹ thuật.</li><li>b) Kết quả đánh giá sự phù hợp của tổ chức đánh giá sự phù hợp quốc tế, hoặc tổ chức trong nước / nước ngoài thành lập, hoạt động hợp pháp tại Việt Nam.</li><li>c) Tài liệu của chủ sở hữu thiết bị y tế chứng minh đáp ứng tiêu chuẩn kỹ thuật theo yêu cầu của đơn vị sử dụng.</li></ul><div class="small mute">Tiêu chuẩn kỹ thuật (Điều 2.1): tiêu chuẩn quốc gia, quốc tế, khu vực, nước ngoài, tiêu chuẩn cơ sở.</div></div>' +
      '<div class="card"><div class="lbl">Phụ lục — nước, tổ chức tham chiếu</div><ul class="ul"><li>FDA (Mỹ) · TGA (Úc) · Health Canada</li><li>MHLW hoặc PMDA (Nhật Bản)</li><li>Các nước thành viên EU · Anh · Thụy Sỹ</li><li>NMPA (Trung Quốc) · MFDS hoặc NIDS (Hàn Quốc)</li></ul><div class="small mute">Thiết bị sản xuất tại Việt Nam được vào mọi nhóm nếu đáp ứng tiêu chuẩn kỹ thuật bệnh viện chọn và lưu hành hợp pháp tại Việt Nam (Điều 3.2).</div></div></div>' +
      '<div class="note" style="margin-top:12px"><b>Ý nghĩa với sản phẩm MMH</b> · Nhóm 1–2 chỉ nhận <b>chứng nhận hợp chuẩn</b>; chứng nhận CE do tổ chức chứng nhận (Notified Body) cấp là kết quả đánh giá sự phù hợp (hình thức b), không phải chứng nhận hợp chuẩn ⇒ chỉ đủ từ Nhóm 3. Hồ sơ mời thầu chọn Nhóm 1 ⇒ cần giấy chứng nhận hợp chuẩn cho đúng sản phẩm dự thầu. Năm 2026 bệnh viện vẫn mua sắm theo quy định cũ.</div>' +
      '<h2 class="h2">Hỏi đáp: hồ sơ phân nhóm, chứng nhận hợp chuẩn, CE</h2>' +
      '<div class="card"><div class="lbl">1 · Cần cung cấp giấy tờ gì để xác định nhóm?</div><div class="small" style="margin-top:6px">TT 57 không ghi danh mục hồ sơ; bệnh viện nêu yêu cầu trong hồ sơ mời thầu, chủ sở hữu số lưu hành chịu trách nhiệm về tài liệu chứng minh (Điều 8.3).</div>' +
      '<div class="tbl" style="margin-top:8px"><table><thead><tr><th>Phần</th><th>Cần chứng minh</th><th>Giấy tờ thường dùng</th></tr></thead><tbody>' +
      '<tr><td><b>Điều kiện chung</b> (Điều 3)</td><td>Lưu hành hợp pháp tại Việt Nam</td><td>Số lưu hành / số công bố tiêu chuẩn áp dụng của thiết bị y tế</td></tr>' +
      '<tr><td><b>Tiêu chuẩn kỹ thuật</b> (Điều 2.2)</td><td>Đáp ứng tiêu chuẩn đơn vị sử dụng chọn</td><td>Nhóm 1–2: giấy chứng nhận hợp chuẩn · Nhóm 3–4: thêm kết quả đánh giá sự phù hợp (chứng nhận CE của Notified Body, phiếu thử nghiệm của phòng thử nghiệm được công nhận) · Nhóm 5–6: thêm tài liệu của chủ sở hữu (bản tự công bố sự phù hợp, hồ sơ kỹ thuật, catalogue, phiếu thử nghiệm của hãng)</td></tr>' +
      '<tr><td><b>Chất lượng</b> (Điều 2.3)</td><td>Được phép lưu hành ở ít nhất 01 nước, tổ chức</td><td>Nhóm lẻ: giấy phép lưu hành của nước, tổ chức trong Phụ lục (FDA, CE / EU, MHLW / PMDA Nhật Bản…) · Nhóm chẵn: nước ngoài Phụ lục</td></tr>' +
      '</tbody></table></div></div>' +
      '<div class="grid g2" style="margin-top:12px">' +
      '<div class="card"><div class="lbl">2 · Ai cấp chứng nhận hợp chuẩn? (Luật 70/2025/QH15)</div><ul class="ul">' +
      '<li>Chứng nhận hợp chuẩn: "việc đánh giá và xác nhận đối tượng … phù hợp với tiêu chuẩn tương ứng" (Điều 3.11); thực hiện <b>tự nguyện</b> theo thỏa thuận với <b>tổ chức chứng nhận</b> (Điều 41.2, 44.1).</li>' +
      '<li>Tiêu chuẩn dùng để chứng nhận: tiêu chuẩn quốc gia, quốc tế, khu vực, nước ngoài, tiêu chuẩn cơ sở của hội, hiệp hội ngành, nghề hoạt động toàn quốc (Điều 44.2).</li>' +
      '<li>Tổ chức đánh giá sự phù hợp: đơn vị sự nghiệp, tổ chức khoa học và công nghệ, tổ chức kinh tế, tổ chức xã hội – nghề nghiệp, tổ chức nước ngoài <b>được thành lập, hoạt động tại Việt Nam</b> (Điều 50); phải đăng ký hoạt động qua Cơ sở dữ liệu quốc gia về tiêu chuẩn, đo lường, chất lượng (Điều 51.1.c).</li>' +
      '<li>Có chứng nhận ⇒ công bố hợp chuẩn trên Cơ sở dữ liệu quốc gia (Điều 45). Bộ Khoa học và Công nghệ là cơ quan đầu mối quản lý nhà nước (Điều 7a).</li>' +
      '<li>Hợp quy chỉ áp dụng khi có quy chuẩn kỹ thuật (bắt buộc, do Bộ quản lý ngành ban hành — Điều 27, 48); TT 57 không yêu cầu hợp quy.</li></ul></div>' +
      '<div class="card"><div class="lbl">3 · Chứng nhận CE có đủ cho Nhóm 1?</div><ul class="ul">' +
      '<li><b>Không.</b> Nhóm 1 chỉ nhận "chứng nhận hợp chuẩn theo quy định của pháp luật Việt Nam" (TT 57, Điều 2.2.a và 4.1).</li>' +
      '<li>Chứng nhận CE do Notified Body châu Âu cấp theo luật EU ⇒ là kết quả đánh giá sự phù hợp của tổ chức quốc tế (Điều 2.2.b) ⇒ đủ cho <b>Nhóm 3</b> (EU thuộc Phụ lục nên đạt cả tiêu chí chất lượng).</li>' +
      '<li>CE hãng tự công bố, không qua Notified Body ⇒ chỉ là tài liệu của chủ sở hữu (Điều 2.2.c) ⇒ Nhóm 5.</li>' +
      '<li>Luật cho Bộ, ngành tự quyết định thừa nhận đơn phương kết quả của tổ chức nước ngoài được công nhận theo ILAC, IAF, APAC (Điều 57.2) — chưa thấy Bộ Y tế ban hành quyết định thừa nhận CE.</li>' +
      '<li>Muốn dự gói Nhóm 1–2: cần giấy chứng nhận hợp chuẩn do tổ chức chứng nhận đã đăng ký tại Việt Nam cấp cho đúng sản phẩm dự thầu, rồi công bố hợp chuẩn.</li></ul></div></div>';
  }
  function docsPage(ck) {
    space(ck); setNav('vb'); title('Văn bản · ' + CK[ck].name);
    app.innerHTML = '<div class="crumb"><a href="#/">Trang chủ</a> › <a href="#/' + ck + '">' + CK[ck].name + '</a> › Văn bản</div>' + ckBadge(ck) + '<h1 class="h1" style="margin-top:8px">Văn bản pháp quy</h1><div class="sub">Văn bản mới nhất dùng cho ' + CK[ck].name.toLowerCase() + ' · bản gốc lưu trong kho để đối chiếu</div>' +
      DOCS.map(function (g) {
        var L = g[1].filter(function (d) { return !d[6] || d[6] === ck; });
        return '<h2 class="h2">' + g[0] + '</h2><div class="grid g2">' + L.map(function (d) {
          var st = d[5] === 'Đang áp dụng' ? 'ok' : d[5] === 'Hết áp dụng' ? 'bad' : d[5] ? 'warn' : '';
          return '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><div class="lbl">' + esc(d[0]) + ' · ' + esc(d[1]) + '</div><div style="font-weight:700;color:var(--navy);margin-top:4px">' + esc(d[2]) + '</div></div>' + (d[5] ? '<span class="chip ' + st + '">' + esc(d[5]) + '</span>' : '') + '</div><div class="small" style="margin-top:8px">' + esc(d[3]) + '</div>' + (d[4] ? '<div style="margin-top:8px"><a class="small" href="' + d[4] + '" target="_blank" rel="noopener">Mở bản lưu ↗</a></div>' : '') + '</div>';
        }).join('') + '</div>' + (g[0].indexOf('Mua sắm') === 0 ? tt57Table() : '');
      }).join('') +
      '<p class="small mute" style="margin-top:20px">Bản lưu lấy từ cổng thông tin cơ quan nhà nước, trang của bệnh viện công bố lại; tên file và đường dẫn gốc ghi ở nguon/fetch/log.json. Dữ liệu trong app trích tự động, dùng để tra cứu nhanh — khi dùng chính thức, đối chiếu văn bản gốc.</p>';
  }

  /* ---------- Tìm nhanh (đầu trang) ---------- */
  (function () {
    var inp = $('#qsIn'), box = $('#qsRes'), sel = -1;
    var run = debounce(function () {
      var q = inp.value; if (!q.trim()) { box.classList.remove('on'); return; }
      ensureAll().then(function () {
        var ln = function (it) { return '<a href="#/k/' + it.id + '">' + esc(it.t) + '<br><small>' + esc(SEC[it.ck][it.sec] || '') + (it.pt.length ? ' · ' + it.pt.map(function (p) { return G[p.g].short; }).slice(0, 3).join(', ') : '') + '</small></a>'; };
        var ck = document.body.getAttribute('data-ck'), h = '';
        if (CK[ck]) {
          var r = search(q, DATA[ck], 10), o = search(q, DATA[OTHER[ck]]).length;
          h = '<div class="qh">' + CK[ck].full + '</div>' + (r.length ? r.map(ln).join('') : '<a href="javascript:void 0"><small>Không thấy trong khu ' + CK[ck].name + '</small></a>') +
            (o ? '<a class="qo" href="#/' + OTHER[ck] + '?q=' + encodeURIComponent(q) + '"><small>Có ' + o + ' kết quả ở khu ' + CK[OTHER[ck]].name + ' ›</small></a>' : '');
        } else {
          h = ['mat', 'rhm'].map(function (c) { var r = search(q, DATA[c], 5); return r.length ? '<div class="qh">' + CK[c].full + '</div>' + r.map(ln).join('') : ''; }).join('') || '<a href="javascript:void 0"><small>Không thấy kỹ thuật phù hợp</small></a>';
        }
        sel = -1; box.innerHTML = h; box.classList.add('on');
      });
    }, 150);
    inp.addEventListener('input', run);
    inp.addEventListener('focus', function () { ensureAll(); if (inp.value) run(); });
    inp.addEventListener('keydown', function (e) {
      var a = box.querySelectorAll('a'); if (!a.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(a.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); a.forEach(function (x, i) { x.classList.toggle('sel', i === sel); }); }
      if (e.key === 'Enter') { e.preventDefault(); (a[sel >= 0 ? sel : 0]).click(); }
      if (e.key === 'Escape') box.classList.remove('on');
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('#qs')) box.classList.remove('on'); else if (e.target.closest('#qsRes a')) { box.classList.remove('on'); inp.blur(); } });
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inp.focus(); } });
  })();

  /* ---------- Định tuyến ---------- */
  function route() {
    app.onclick = null;
    if (window.__cine) { window.__cine.stop(); window.__cine = null; }
    var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), qs = {};
    if (qi >= 0) { h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); qs[p[0]] = decodeURIComponent(p[1] || ''); }); h = h.slice(0, qi); }
    var p = h.split('/');
    window.scrollTo(0, 0);
    if (p[0] === 'k' && p[1]) detail(p[1], p[2]);
    else if (CK[p[0]]) {
      var ck = p[0];
      if (p[1] === 'sp') { if (p[2] && G[p[2]]) prodOne(p[2]); else prodPage(ck); }
      else if (p[1] === 'bhyt') bhytPage(ck);
      else if (p[1] === 'vb') docsPage(ck);
      else listPage(ck, qs);
    }
    /* đường dẫn cũ (v1.0) */
    else if (p[0] === 'tt' && CK[p[1]]) listPage(p[1], qs);
    else if (p[0] === 'sp') { if (p[1] && G[p[1]]) prodOne(p[1]); else prodPage(CUR || 'mat'); }
    else if (p[0] === 'bhyt') bhytPage(CUR || 'mat');
    else if (p[0] === 'vb') docsPage(CUR || 'mat');
    else home();
  }
  $('#foot').innerHTML = 'MMH Wikipedia · Thủ thuật v' + VER + ' · dữ liệu dựng ngày ' + M.built.split('-').reverse().join('/') + ' từ văn bản Bộ Y tế và tài liệu sản phẩm MMH. Thông tin để tra cứu nội bộ; khi dùng chính thức đối chiếu văn bản gốc. <a href="#/vb">Nguồn</a>';
  window.addEventListener('hashchange', route);
  route();
})();
