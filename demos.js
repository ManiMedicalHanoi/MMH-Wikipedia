/* MMH Wikipedia v2.1 — hoạt ảnh giải thích lợi ích sản phẩm MANI (chạy tách riêng ngay sau bước thao tác).
   window.DEMOS[k] = { init(opts) ⇒ chuỗi SVG (khung 1000 × 640), frame(g, p, opts) ⇒ cập nhật theo tiến độ p (0..1) }.
   Nội dung lấy từ catalogue tiếng Việt chính thức (S0017 móc mở vùng bè, S0038 kìm vi phẫu) và hồ sơ sản phẩm trong MMH Library;
   hình mang tính sơ đồ cơ chế, ảnh sản phẩm MANI là ảnh thật (img/p). Không đưa số liệu ngoài tài liệu. */
(function () {
  'use strict';
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function sm(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return sm((p - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function f(v) { return (Math.round(v * 10) / 10).toString(); }
  function $(g, id) { return g.querySelector('[data-d="' + id + '"]'); }
  function IM(k) { return (window.IMGMETA || {})[k] || { w: 1000, h: 300 }; }
  var FONT = 'font-family="BVP,system-ui,sans-serif"';
  function txt(x, y, s, o) { o = o || {}; return '<text ' + FONT + ' x="' + x + '" y="' + y + '" font-size="' + (o.fs || 22) + '" font-weight="' + (o.fw || 600) + '" fill="' + (o.c || '#0e1724') + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.id ? ' data-d="' + o.id + '"' : '') + (o.op != null ? ' opacity="' + o.op + '"' : '') + '>' + s + '</text>'; }
  function img(id, k, w, extra) { var m = IM(k), h = w * m.h / m.w; return '<image data-d="' + id + '" href="img/p/' + k + '.webp" width="' + f(w) + '" height="' + f(h) + '" preserveAspectRatio="none"' + (extra || '') + '/>'; }
  function op(g, id, v) { var e = $(g, id); if (e) e.setAttribute('opacity', f(v * 100) / 100); }
  function tf(g, id, s) { var e = $(g, id); if (e) e.setAttribute('transform', s); }
  function attr(g, id, a, v) { var e = $(g, id); if (e) e.setAttribute(a, v); }
  var D = {};

  /* ===== Móc mở vùng bè · Đầu móc bo cong (mặt cắt phóng to qua ống Schlemm) ===== */
  // Sơ đồ mặt cắt: củng mạc (trên) · ống Schlemm · vùng bè · tiền phòng (dưới). Đầu móc đi từ tiền phòng, xuyên vùng bè vào lòng ống,
  // phần bo cong nâng khỏi thành ngoài ống. Kết thúc bằng hình minh họa của catalogue S0017.
  var HK = { s: .62, tip: [.089, .945], R: 145, end: [500, 226] };
  function hkPose(k) { // k = 0 ⇒ ở tiền phòng, 1 ⇒ đầu móc trong lòng ống
    var m = IM('hk-side'), w = m.w * HK.s, h = m.h * HK.s, r = HK.R * Math.PI / 180, sd = [-Math.cos(r) * -1, -Math.sin(r) * -1];
    var back = (1 - k) * 230, x = HK.end[0] + Math.cos(r) * back, y = HK.end[1] + Math.sin(r) * back;
    return 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + HK.R + ') translate(' + f(-HK.tip[0] * w) + ' ' + f(-HK.tip[1] * h) + ')';
  }
  D.hookLift = {
    init: function () {
      var m = IM('hk-side'), w = m.w * HK.s, h = m.h * HK.s, g = '';
      g += '<defs><linearGradient id="dl-sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f3ec"/><stop offset="1" stop-color="#ebe1d2"/></linearGradient>' +
        '<linearGradient id="dl-tm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3946f"/><stop offset="1" stop-color="#94654a"/></linearGradient>' +
        '<linearGradient id="dl-ac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3eff7"/><stop offset="1" stop-color="#f4f8fb"/></linearGradient></defs>';
      g += '<g data-d="sc"><rect x="0" y="300" width="1000" height="340" fill="url(#dl-ac)"/><rect x="0" y="0" width="1000" height="300" fill="url(#dl-sc)"/>';
      g += '<g stroke="#d8cbb6" stroke-width="1.4" fill="none" opacity=".7">'; for (var i = 0; i < 9; i++) g += '<path d="M0 ' + (18 + i * 17) + ' C300 ' + (10 + i * 17) + ' 700 ' + (26 + i * 17) + ' 1000 ' + (16 + i * 17) + '"/>'; g += '</g>';
      // kênh góp (collector channel) đi ra từ thành ngoài ống Schlemm
      g += '<path d="M690 186 C700 140 735 110 760 40" stroke="#e8c8bd" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M690 186 C700 140 735 110 760 40" stroke="#f5dcd3" stroke-width="9" fill="none" stroke-linecap="round"/>';
      g += '<ellipse cx="520" cy="215" rx="330" ry="44" fill="#f7dfd6" stroke="#d6a596" stroke-width="3"/>';
      // vùng bè (lưới) giữa ống Schlemm và tiền phòng
      g += '<path d="M150 236 C300 262 740 262 890 236 L930 300 L110 300 Z" fill="url(#dl-tm)"/>';
      g += '<g stroke="#6e4630" stroke-width="1.3" opacity=".45" fill="none">'; for (i = 0; i < 46; i++) g += '<path d="M' + (130 + i * 17) + ' 300 L' + (150 + i * 17) + ' 250"/><path d="M' + (150 + i * 17) + ' 300 L' + (130 + i * 17) + ' 250"/>'; g += '</g>';
      // phần vùng bè được mở (đè màu tiền phòng, mép rách)
      g += '<path data-d="open" opacity="0" d="M360 248 L372 262 L366 276 L378 300 L640 300 L652 280 L644 262 L656 248 C600 258 420 258 360 248 Z" fill="#eef5fa"/>';
      g += '<g data-d="flaps" opacity="0" fill="#a87553"><path d="M360 248 C342 262 338 286 352 300 L370 300 C360 286 362 266 372 254 Z"/><path d="M656 248 C674 262 678 286 664 300 L646 300 C656 286 654 266 644 254 Z"/></g>';
      g += '</g>';
      g += '<g data-d="hook"><image href="img/p/hk-side.webp" width="' + f(w) + '" height="' + f(h) + '" preserveAspectRatio="none"/></g>';
      // dòng thủy dịch từ tiền phòng vào ống Schlemm rồi ra kênh góp (sau khi vùng bè được mở)
      g += '<g data-d="flow" opacity="0" fill="none" stroke="#3a7bd5" stroke-width="3.2" stroke-linecap="round"><path d="M430 380 L450 276"/><path d="M586 380 L566 276"/><path d="M620 214 C660 200 690 170 712 124"/>' +
        '<path d="M442 290 L450 272 L462 288" /><path d="M556 288 L566 272 L576 290"/><path d="M700 132 L713 120 L716 138"/></g>';
      g += '<g data-d="gap" opacity="0" stroke="#2C7A4B" stroke-width="3.5" fill="#2C7A4B"><path d="M' + HK.end[0] + ' 214 L' + HK.end[0] + ' 178"/><path d="M' + (HK.end[0] - 7) + ' 186 L' + HK.end[0] + ' 174 L' + (HK.end[0] + 7) + ' 186 Z"/><path d="M' + (HK.end[0] - 7) + ' 206 L' + HK.end[0] + ' 218 L' + (HK.end[0] + 7) + ' 206 Z"/></g>';
      g += '<g data-d="lab" opacity="0" ' + FONT + ' font-size="21" font-weight="600">' + txt(36, 60, 'Củng mạc', { fs: 21, c: '#8a7a62' }) + txt(36, 222, 'Ống Schlemm', { fs: 21, c: '#a0584a' }) + txt(36, 284, 'Vùng bè', { fs: 21, c: '#7a4c33' }) + txt(36, 420, 'Tiền phòng', { fs: 21, c: '#4f7da3' }) + txt(780, 60, 'kênh góp', { fs: 19, c: '#a0584a' }) + '</g>';
      g += '<g data-d="l1" opacity="0">' + txt(500, 560, 'Đầu móc bo cong nâng khỏi thành ngoài ống Schlemm', { fs: 25, a: 'middle', c: '#2C7A4B', fw: 700 }) + '</g>';
      g += '<g data-d="l2" opacity="0">' + txt(500, 600, 'Vùng bè được mở, ống Schlemm thông với tiền phòng', { fs: 22, a: 'middle', c: '#0e1724' }) + '</g>';
      g += '<g data-d="ph" opacity="0"><rect x="0" y="0" width="1000" height="640" fill="#fff"/>' + img('phc', 'hook-curve', 860, ' x="70" y="40"') + txt(500, 600, 'Đầu móc bo cong trong ống Schlemm · hình minh họa catalogue S0017', { fs: 18, a: 'middle', c: '#5f6b77' }) + '</g>';
      return g;
    },
    frame: function (g, p) {
      tf(g, 'hook', hkPose(seg(p, .08, .34)));
      op(g, 'hook', seg(p, 0, .06));
      op(g, 'lab', seg(p, .02, .12));
      op(g, 'gap', seg(p, .36, .44) * (1 - seg(p, .62, .68))); op(g, 'l1', seg(p, .38, .48));
      var o = seg(p, .5, .62); op(g, 'open', o); op(g, 'flaps', o); op(g, 'flow', seg(p, .6, .7)); op(g, 'l2', seg(p, .6, .7));
      op(g, 'ph', seg(p, .8, .9));
    }
  };

  /* ===== Móc mở vùng bè · Tạo dải rạch đủ rộng (vùng bè nhìn qua kính soi góc, dụng cụ đi từ tiền phòng) ===== */
  D.hookWidth = {
    init: function () {
      function lane(y, k) {
        var s = '<g transform="translate(0 ' + y + ')">';
        s += '<rect x="40" y="0" width="920" height="46" fill="#f2ede4"/><rect x="40" y="46" width="920" height="16" fill="#f3ddd4"/>';
        s += '<rect x="40" y="62" width="920" height="54" fill="url(#dm-tm)"/>';
        s += '<g stroke="#5a3b2c" stroke-width="1.1" opacity=".32">'; for (var i = 0; i < 70; i++) s += '<line x1="' + (46 + i * 13) + '" y1="64" x2="' + (52 + i * 13) + '" y2="114"/>'; s += '</g>';
        s += '<rect x="40" y="116" width="920" height="90" fill="#eef5fa"/>';
        if (k === 'n') s += '<path data-d="cutN" d="M150 89 L150 89" stroke="#3a2418" stroke-width="2.5" fill="none"/>';
        else s += '<rect data-d="cutH" x="150" y="64" width="0" height="50" fill="#f6e3dc"/><path data-d="cutT" d="M150 64" stroke="#a87553" stroke-width="5" fill="none" stroke-linejoin="round"/><path data-d="cutB" d="M150 114" stroke="#a87553" stroke-width="5" fill="none" stroke-linejoin="round"/>';
        return s + '</g>';
      }
      var g = '<defs><linearGradient id="dm-tm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49a78"/><stop offset="1" stop-color="#93684a"/></linearGradient></defs><g data-d="lanes">';
      g += txt(40, 42, 'Dụng cụ đầu nhọn', { fs: 23, c: '#5f6b77' }) + lane(62, 'n');
      g += txt(40, 352, 'Móc mở vùng bè MANI', { fs: 23, fw: 700 }) + lane(372, 'h');
      // dụng cụ đi lên từ tiền phòng (dưới): kim đầu nhọn · móc có bề rộng
      g += '<g data-d="nd"><path d="M-2 0 L60 150 L70 146 L4 -2 Z" fill="url(#i-metal)" stroke="#7d8995"/></g>';
      g += '<g data-d="hk"><path d="M-26 -2 L26 -2 L26 10 L-26 10 Z" fill="#cfd6dd" stroke="#8c99a6"/><path d="M-12 8 L60 158 L84 150 L12 8 Z" fill="url(#i-ti)" stroke="#8c99a6"/></g>';
      g += '<g data-d="w1" opacity="0">' + txt(960, 42, 'chỉ một đường mảnh', { fs: 20, c: '#5f6b77', a: 'end' }) + '</g>';
      g += '<g data-d="w2" opacity="0">' + txt(960, 352, 'tạo dải rạch đủ rộng', { fs: 22, c: '#2C7A4B', a: 'end', fw: 700 }) + '</g></g>';
      g += '<g data-d="ph" opacity="0"><rect x="0" y="0" width="1000" height="640" fill="#fff"/>' + img('phw', 'hook-width', 860, ' x="70" y="40"') + txt(500, 600, 'Dải rạch vùng bè tạo bởi móc mở vùng bè · hình minh họa catalogue S0017', { fs: 18, a: 'middle', c: '#5f6b77' }) + '</g>';
      return g;
    },
    frame: function (g, p) {
      var e = seg(p, .1, .7), x = lerp(150, 860, e);
      attr(g, 'cutN', 'd', 'M150 89 L' + f(x) + ' 89');
      attr(g, 'cutH', 'width', f(Math.max(0, x - 150)));
      var t = 'M150 64', b = 'M150 114', k = 0; for (var xx = 162; xx < x; xx += 16, k++) { t += 'L' + xx + ' ' + (k % 2 ? 66 : 72); b += 'L' + xx + ' ' + (k % 2 ? 112 : 106); }
      attr(g, 'cutT', 'd', t); attr(g, 'cutB', 'd', b);
      var v = seg(p, 0, .07) * (1 - seg(p, .74, .8));
      tf(g, 'nd', 'translate(' + f(x) + ' 151)'); tf(g, 'hk', 'translate(' + f(x) + ' 455)'); op(g, 'nd', v); op(g, 'hk', v);
      op(g, 'w1', seg(p, .5, .62)); op(g, 'w2', seg(p, .56, .68));
      op(g, 'ph', seg(p, .8, .9));
    }
  };

  /* ===== Kìm vi phẫu · Độ cứng nhờ ống gia cố ===== */
  D.fpRigid = {
    init: function () {
      var g = '';
      // A · thử độ võng (theo cách đo của catalogue: tải trọng đặt gần đầu kìm)
      function row(y, k, label) {
        var s = txt(40, y - 56, label, { fs: 22, c: k === 's' ? '#0e1724' : '#5f6b77', fw: k === 's' ? 700 : 600 });
        s += '<rect x="40" y="' + (y - 34) + '" width="70" height="68" rx="8" fill="#cfd6de" stroke="#9aa6b2"/>';
        if (k === 's') s += '<rect x="110" y="' + (y - 9) + '" width="250" height="18" rx="5" fill="url(#i-ti)" stroke="#8c99a6"/>';
        s += '<path data-d="sh' + k + '" d="M110 ' + y + ' L560 ' + y + '" stroke="#8a96a3" stroke-width="7" fill="none" stroke-linecap="round"/>';
        s += '<g data-d="ld' + k + '"><path d="M0 -70 L0 -16" stroke="#c0392b" stroke-width="5"/><path d="M-10 -26 L0 -8 L10 -26 Z" fill="#c0392b"/></g>';
        return s;
      }
      g += '<g data-d="partA">' + row(150, 's', '27G có ống gia cố') + row(330, 'n', '27G không có ống gia cố') + txt(600, 160, 'tải trọng', { fs: 18, c: '#c0392b', id: 'lt' }) + '</g>';
      g += '<g data-d="phA" opacity="0">' + img('ps', 'f-defl-s', 190, ' x="770" y="92"') + img('pn', 'f-defl-n', 190, ' x="770" y="272"') + txt(865, 210, 'Ảnh đo: có ống gia cố', { fs: 14, c: '#5f6b77', a: 'middle' }) + txt(865, 390, 'không có ống gia cố', { fs: 14, c: '#5f6b77', a: 'middle' }) + '</g>';
      // B · trong mắt: đầu kìm tới đúng điểm cần kẹp khi xoay quanh cổng trocar
      g += '<g data-d="partB" opacity="0">';
      [[250, 'Thân kìm cứng vững', 's'], [730, 'Thân kìm dễ võng (minh họa)', 'n']].forEach(function (c) {
        var cx = c[0], cy = 420;
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="118" fill="#f1f6fa" stroke="#c5d3e0" stroke-width="10"/><path d="M' + (cx + 70) + ' ' + (cy - 94) + ' A118 118 0 0 1 ' + (cx + 70) + ' ' + (cy + 94) + '" stroke="#e48f6a" stroke-width="8" fill="none"/>';
        g += '<circle cx="' + (cx + 112) + '" cy="' + cy + '" r="5" fill="#7d2a1c"/><circle data-d="tg' + c[2] + '" cx="' + (cx + 104) + '" cy="' + cy + '" r="16" fill="none" stroke="#2C7A4B" stroke-width="3" opacity="0"/>';
        g += '<rect x="' + (cx - 92) + '" y="' + (cy - 86) + '" width="18" height="10" rx="2" fill="#3a7bd5" transform="rotate(42 ' + (cx - 83) + ' ' + (cy - 81) + ')"/>';
        g += '<path data-d="bs' + c[2] + '" d="M0 0" stroke="#8a96a3" stroke-width="6" fill="none" stroke-linecap="round"/><circle data-d="bt' + c[2] + '" r="6" fill="#39424c"/>';
        g += txt(cx, cy + 148, c[1], { fs: 20, a: 'middle', c: c[2] === 's' ? '#0e1724' : '#5f6b77', fw: c[2] === 's' ? 700 : 600 });
      });
      g += '</g>';
      return g;
    },
    frame: function (g, p) {
      var a = seg(p, .06, .34), ga = 1 - seg(p, .52, .6), gb = seg(p, .56, .64);
      op(g, 'partA', ga); op(g, 'phA', seg(p, .3, .42) * ga); op(g, 'lt', seg(p, .04, .1));
      [['s', 150, 14], ['n', 330, 64]].forEach(function (r) {
        var y = r[1], D = r[2] * a, d = 'M110 ' + y;
        for (var i = 1; i <= 20; i++) { var t = i / 20, x = 110 + 450 * t, yy = y + D * t * t * (3 - t) / 2; d += 'L' + f(x) + ' ' + f(yy); }
        attr(g, 'sh' + r[0], 'd', d); tf(g, 'ld' + r[0], 'translate(500 ' + f(y + D * .8) + ')');
      });
      // B: tay cầm quét để hướng đầu kìm tới điểm cần kẹp; thân võng ⇒ đầu kìm lệch khỏi điểm
      var b = seg(p, .64, .9);
      [[250, 's', 0], [730, 'n', 34]].forEach(function (c) {
        var cx = c[0], cy = 420, port = [cx - 83, cy - 81], tgt = [cx + 104, cy], dir = [tgt[0] - port[0], tgt[1] - port[1]], L = Math.hypot(dir[0], dir[1]), u = [dir[0] / L, dir[1] / L];
        var start = [port[0] - u[0] * 150, port[1] - u[1] * 150], ang = lerp(-26, 0, b) * Math.PI / 180;
        var ru = [u[0] * Math.cos(ang) - u[1] * Math.sin(ang), u[0] * Math.sin(ang) + u[1] * Math.cos(ang)];
        var hnd = [port[0] - ru[0] * 150, port[1] - ru[1] * 150], tip = [port[0] + ru[0] * (L - 6), port[1] + ru[1] * (L - 6)];
        var bow = c[2] * b; tip = [tip[0] - u[1] * bow * .9, tip[1] + u[0] * bow * .9];
        var mid = [(port[0] + tip[0]) / 2 - u[1] * bow * .6, (port[1] + tip[1]) / 2 + u[0] * bow * .6];
        attr(g, 'bs' + c[1], 'd', 'M' + f(hnd[0]) + ' ' + f(hnd[1]) + 'L' + f(port[0]) + ' ' + f(port[1]) + 'Q' + f(mid[0]) + ' ' + f(mid[1]) + ' ' + f(tip[0]) + ' ' + f(tip[1]));
        var bt = $(g, 'bt' + c[1]); if (bt) { bt.setAttribute('cx', f(tip[0])); bt.setAttribute('cy', f(tip[1])); }
        op(g, 'tg' + c[1], c[1] === 's' ? seg(p, .86, .95) : 0);
      });
      op(g, 'partB', gb);
    }
  };

  /* ===== Kìm vi phẫu · Nút trượt chỉnh chiều dài phần thân kìm lộ ra (tỉ lệ 1 mm ≈ 7,9 px; mắt 24 mm và 30 mm) ===== */
  var SL = [{ k: 'w', cy: 175, ax: 24, lo: 17, hi: 28, t: 'Trục nhãn cầu bình thường · tay cầm bản rộng, thân kìm 28 mm', lb: 'Phần thân kìm lộ ra chỉnh được từ 17 ± 1 đến 28 ± 1 mm' },
            { k: 's', cy: 470, ax: 30, lo: 22, hi: 33, t: 'Trục nhãn cầu dài · tay cầm mảnh, thân kìm 33 mm', lb: 'Phần thân kìm lộ ra chỉnh được từ 22 ± 1 đến 33 ± 1 mm' }];
  var MM = 7.9;
  function slGeo(r) {
    var rx = r.ax / 2 * MM, ry = 12 * MM, cx = 730, a = 200 * Math.PI / 180;
    var port = [cx + rx * Math.cos(a), r.cy + ry * Math.sin(a)], tgt = [cx + rx - 7, r.cy], dx = tgt[0] - port[0], dy = tgt[1] - port[1];
    return { rx: rx, ry: ry, cx: cx, port: port, tgt: tgt, L: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) * 180 / Math.PI };
  }
  D.fpSlider = {
    init: function () {
      var g = '';
      SL.forEach(function (r) {
        var G = slGeo(r), cx = G.cx, cy = r.cy;
        g += txt(40, cy - 118, r.t, { fs: 21, fw: 700 });
        g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + f(G.rx) + '" ry="' + f(G.ry) + '" fill="#f1f6fa" stroke="#c5d3e0" stroke-width="9"/>';
        g += '<path d="M' + f(cx + G.rx * .5) + ' ' + f(cy - G.ry * .86) + ' A' + f(G.rx) + ' ' + f(G.ry) + ' 0 0 1 ' + f(cx + G.rx * .5) + ' ' + f(cy + G.ry * .86) + '" stroke="#e48f6a" stroke-width="7" fill="none"/>';
        g += '<circle cx="' + f(G.tgt[0] + 2) + '" cy="' + cy + '" r="5" fill="#7d2a1c"/>';
        g += txt(cx, cy + G.ry + 30, r.ax + ' mm', { fs: 17, a: 'middle', c: '#5f6b77' });
        // kìm: gốc toạ độ tại cổng trocar, trục x hướng vào điểm cần kẹp
        g += '<g transform="translate(' + f(G.port[0]) + ' ' + f(G.port[1]) + ') rotate(' + f(G.ang) + ')">' +
          '<rect x="-10" y="-6" width="12" height="12" rx="2" fill="#3a7bd5"/>' +
          '<path data-d="ex' + r.k + '" d="M0 0 L10 0" stroke="#8a96a3" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="-52" y="-6" width="44" height="12" rx="3" fill="url(#i-ti)" stroke="#8c99a6"/>' +
          '<rect x="' + (r.k === 'w' ? -232 : -252) + '" y="' + (r.k === 'w' ? -15 : -10) + '" width="' + (r.k === 'w' ? 180 : 200) + '" height="' + (r.k === 'w' ? 30 : 20) + '" rx="10" fill="#3a63c9" stroke="#2c4fa3"/>' +
          '<rect data-d="sl' + r.k + '" x="-160" y="' + (r.k === 'w' ? -20 : -15) + '" width="30" height="' + (r.k === 'w' ? 40 : 30) + '" rx="7" fill="#9db7f0" stroke="#2c4fa3"/></g>';
        g += '<g data-d="lb' + r.k + '" opacity="0">' + txt(40, cy + 132, r.lb, { fs: 19, c: '#2C7A4B', fw: 700 }) + '</g>';
        g += '<g data-d="mm' + r.k + '" opacity="0">' + txt(40, cy - 82, '', { fs: 18, c: '#3a63c9', id: 'mt' + r.k }) + '</g>';
      });
      return g;
    },
    frame: function (g, p) {
      SL.forEach(function (r, i) {
        var G = slGeo(r), e = seg(p, .08 + i * .4, .36 + i * .4), lo = r.lo * MM, need = Math.min(G.L, r.hi * MM), exp = lerp(lo, need, e);
        attr(g, 'ex' + r.k, 'd', 'M0 0 L' + f(exp) + ' 0');
        attr(g, 'sl' + r.k, 'x', f(-160 + 70 * e));
        var t = $(g, 'mt' + r.k); if (t) t.textContent = 'Đẩy nút trượt ⇒ lộ ra ≈ ' + Math.round(exp / MM) + ' mm';
        op(g, 'mm' + r.k, seg(p, .06 + i * .4, .12 + i * .4)); op(g, 'lb' + r.k, seg(p, .3 + i * .4, .4 + i * .4));
      });
    }
  };

  /* ===== Kìm vi phẫu · Định vị chính xác: đầu kìm khép nhờ thân kìm tịnh tiến, không co rút ===== */
  D.fpPosition = {
    init: function () {
      var g = '<rect x="40" y="380" width="920" height="22" rx="6" fill="#f2b48f"/><rect x="40" y="370" width="920" height="10" fill="#7fb7d8" opacity=".75"/>' +
        txt(40, 432, 'màng cần kẹp', { fs: 18, c: '#5f6b77' });
      g += '<path d="M300 340 L300 400 M270 370 L330 370" stroke="#2C7A4B" stroke-width="2.5" stroke-dasharray="5 4"/>';
      // đầu kìm (2 hàm) + thân kìm tịnh tiến
      g += '<g transform="translate(300 360) rotate(-24)"><g data-d="jU"><path d="M0 -4 L110 -10 L230 -24 L230 -14 L110 2 L0 2 Z" fill="url(#i-metal)" stroke="#6f7b87"/></g>' +
        '<g data-d="jL"><path d="M0 4 L110 10 L230 24 L230 14 L110 -2 L0 -2 Z" fill="url(#i-metal)" stroke="#6f7b87"/></g>' +
        '<g data-d="tube"><rect x="230" y="-28" width="520" height="56" rx="10" fill="url(#i-ti)" stroke="#8c99a6"/></g></g>';
      g += '<g data-d="lk" opacity="0">' + txt(330, 330, 'đầu kìm giữ nguyên tại điểm cần kẹp', { fs: 22, c: '#2C7A4B', fw: 700 }) + '</g>';
      g += '<g data-d="ar" opacity="0"><path d="M700 150 L610 192" stroke="#3a63c9" stroke-width="5"/><path d="M606 178 L598 198 L620 200 Z" fill="#3a63c9"/>' + txt(720, 150, 'thân kìm tịnh tiến', { fs: 20, c: '#3a63c9' }) + '</g>';
      g += '<g data-d="seq" opacity="0">' + ['f-jaw0', 'f-jaw1', 'f-jaw2', 'f-jaw3'].map(function (k, i) { return img('j' + i, k, 200, ' x="' + (60 + i * 225) + '" y="500"'); }).join('') + txt(500, 620, 'Ảnh đầu kìm khi bóp tay cầm (catalogue S0038)', { fs: 16, c: '#5f6b77', a: 'middle' }) + '</g>';
      return g;
    },
    frame: function (g, p) {
      var c = seg(p, .14, .56), a = lerp(1, 0, c);
      tf(g, 'jU', 'rotate(' + f(-6 * a) + ')'); tf(g, 'jL', 'rotate(' + f(6 * a) + ')');
      tf(g, 'tube', 'translate(' + f(-110 * c) + ' 0)');
      op(g, 'ar', seg(p, .1, .2) * (1 - seg(p, .6, .7))); op(g, 'lk', seg(p, .5, .62)); op(g, 'seq', seg(p, .66, .78));
    }
  };

  /* ===== Kìm vi phẫu · Các dạng đầu kìm ===== */
  D.fpTips = {
    init: function () {
      var L = [['fp-tip-rd', 'Dạng tròn', 'MRD25 · MRD27 · MRD25A28 · MRD27A28'], ['fp-tip-sq', 'Dạng vuông', 'MSQ25 · MSQ27 · MSQ25A28 · MSQ27A28'], ['fp-tip-il', 'Dạng ILM (màng giới hạn trong)', 'MIL25A28 · MIL27A28']];
      return L.map(function (r, i) { var x = 30 + i * 330; return '<g data-d="t' + i + '" opacity="0">' + img('ti' + i, r[0], 300, ' x="' + x + '" y="120"') + txt(x + 150, 330, r[1], { fs: 26, a: 'middle', fw: 700 }) + txt(x + 150, 366, r[2], { fs: 15, a: 'middle', c: '#5f6b77' }) + '</g>'; }).join('') +
        '<g data-d="gr" opacity="0">' + img('gw', 'fp-grip-w', 420, ' x="60" y="470"') + img('gs', 'fp-grip-s', 420, ' x="530" y="474"') + txt(270, 560, 'Tay cầm bản rộng · thân kìm 28 mm', { fs: 17, a: 'middle', c: '#5f6b77' }) + txt(740, 560, 'Tay cầm mảnh · thân kìm 33 mm', { fs: 17, a: 'middle', c: '#5f6b77' }) + '</g>';
    },
    frame: function (g, p) {
      for (var i = 0; i < 3; i++) { var e = seg(p, .06 + i * .14, .2 + i * .14); op(g, 't' + i, e); tf(g, 't' + i, 'translate(0 ' + f(30 * (1 - e)) + ')'); }
      op(g, 'gr', seg(p, .55, .7));
    }
  };

  window.DEMOS = D;
})();
