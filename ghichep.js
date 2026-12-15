/* MMH Wikipedia — Ghi chép minh họa (v2.6, 15/12/2026)
   Kiểu "vở ghi chép": chữ viết tay + hình vẽ tay. Nội dung ở ghichep-data.js (window.MW_GC).
   Hình vẽ CHỈ lấy từ bộ hình dùng chung GC.ART bên dưới (cùng nét, cùng màu, cùng tỉ lệ cho mọi thủ thuật nha khoa);
   thủ thuật mới chỉ khai báo tham số (lớp lợi, xương, vật liệu ghép, màng, mũi khâu, nhãn), không vẽ SVG riêng trong dữ liệu.
   Nét vẽ tay: vendor/rough.js (MIT), hạt giống cố định ⇒ lần nào vẽ cũng giống nhau. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = { ink: '#1f3a8a', ink2: '#22262e', red: '#c62828', grn: '#2e7d4f', pen: '#5b6170', gum: '#e88a9a', gumf: '#f7c3cb', gumd: '#b2455a',
    bone: '#b98a4e', bonef: '#f2dfbd', graft: '#9a6a2e', graftf: '#e6c48d', mem: '#2e7d4f', mani: '#d99a00', manif: '#ffe27a', steel: '#55606e', thread: '#14204a', blood: '#c62828' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- công cụ vẽ ---------- */
  function Pen(svg, seed) {
    var rc = window.rough.svg(svg), s = seed || 7, D = {};
    function o(x) { return Object.assign({ seed: s++, roughness: 1.1, bowing: 1, strokeWidth: 1.6, stroke: C.ink }, x || {}); }
    function put(n, g) { (g || svg).appendChild(n); return n; }
    D.P = function (d, x, g) { return put(rc.path(d, o(x)), g); };
    D.L = function (a, b, c, e, x, g) { return put(rc.line(a, b, c, e, o(x)), g); };
    D.C = function (x, y, d, op, g) { return put(rc.circle(x, y, d, o(op)), g); };
    D.E = function (x, y, w, h, op, g) { return put(rc.ellipse(x, y, w, h, o(op)), g); };
    D.R = function (x, y, w, h, op, g) { return put(rc.rectangle(x, y, w, h, o(op)), g); };
    D.G = function (tr) { var g = document.createElementNS(NS, 'g'); if (tr) g.setAttribute('transform', tr); svg.appendChild(g); return g; };
    D.T = function (x, y, t, a) {
      a = a || {}; var e = document.createElementNS(NS, 'text');
      e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('fill', a.c || C.ink); e.setAttribute('class', a.b ? 'gc-st b' : 'gc-st');
      e.setAttribute('font-size', a.sz || 15); if (a.anchor) e.setAttribute('text-anchor', a.anchor);
      String(t).split('\n').forEach(function (ln, i) { var sp = document.createElementNS(NS, 'tspan'); sp.setAttribute('x', x); sp.setAttribute('dy', i ? (a.lh || (a.sz || 15) * 1.15) : 0); sp.textContent = ln; e.appendChild(sp); });
      return put(e, a.g);
    };
    D.A = function (x1, y1, x2, y2, x, g, cx, cy) {
      x = x || {}; var c = x.stroke || C.ink;
      if (cx == null) { cx = (x1 + x2) / 2 + (y2 - y1) * 0.18; cy = (y1 + y2) / 2 - (x2 - x1) * 0.18; }
      D.P('M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2, Object.assign({ strokeWidth: 1.4 }, x), g);
      var an = Math.atan2(y2 - cy, x2 - cx), l = 9;
      D.L(x2, y2, x2 - l * Math.cos(an - 0.45), y2 - l * Math.sin(an - 0.45), { stroke: c, strokeWidth: 1.5 }, g);
      D.L(x2, y2, x2 - l * Math.cos(an + 0.45), y2 - l * Math.sin(an + 0.45), { stroke: c, strokeWidth: 1.5 }, g);
    };
    D.labels = function (ls, g) { (ls || []).forEach(function (l) {
      D.T(l.x, l.y, l.t, { c: C[l.c] || l.c || C.ink, sz: l.sz || 20, anchor: l.anchor, b: l.b, g: g });
      if (l.to) D.A(l.from ? l.from[0] : l.x + (l.anchor === 'end' ? -4 : 4), l.from ? l.from[1] : l.y + 4, l.to[0], l.to[1], { stroke: C[l.c] || l.c || C.ink }, g, l.via && l.via[0], l.via && l.via[1]);
    }); };
    return D;
  }
  function arc(cx, cy, r, a0, a1) { var d = ''; for (var i = 0; i <= 24; i++) { var a = a0 + (a1 - a0) * i / 24; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) + ' '; } return d; }

  /* ================= BỘ HÌNH DÙNG CHUNG (nha khoa) =================
     Mỗi hình: viewBox cố định + tham số. Tên điểm neo ở GC.ANCHOR để nhãn trong dữ liệu dùng tên thay vì toạ độ. */
  var ART = {}, VB = {};

  /* --- Mặt cắt sống hàm (ngoài ← → trong): 480 × 310 --- */
  VB.ridge = '0 22 480 288';
  var RG = {
    gum: 'M58 300 C48 230 58 138 128 100 L252 96 C302 100 328 138 338 200 L342 300 Z',
    bone: { w: 'M90 300 C90 250 110 210 140 192 C150 160 162 132 190 123 L240 121 C280 123 300 150 308 190 C315 232 320 270 322 300 Z',
      h: 'M90 300 C90 262 100 224 128 200 L272 196 C296 204 312 240 322 300 Z',
      hw: 'M110 300 C112 262 130 226 154 210 L262 204 C292 212 310 246 322 300 Z',
      ok: 'M90 300 C82 236 90 152 140 126 L240 121 C280 123 300 150 308 190 C315 232 320 270 322 300 Z' },
    ideal: 'M88 300 C80 236 88 150 140 124 L240 120 C280 122 300 150 308 190',
    graft: { w: 'M108 246 C90 210 100 150 140 126 L190 121 C162 132 150 160 140 192 C124 206 112 224 108 246 Z',
      h: 'M96 270 C88 222 100 152 140 126 L240 121 C280 123 300 150 304 188 C296 200 284 200 272 196 L128 200 C104 220 96 244 96 270 Z',
      hw: 'M96 270 C88 222 100 152 140 126 L240 121 C280 123 300 150 304 188 L262 204 L154 210 C126 226 108 244 96 270 Z' },
    mem: 'M100 262 C76 210 88 136 138 114 L240 110 C272 112 288 124 296 140',
    pins: [[96, 236], [92, 196]],
    gumOpenL: 'M58 300 C44 250 26 190 10 150 L22 140 C42 178 66 236 84 300 Z',
    gumOpenR: 'M342 300 C346 250 370 196 400 168 L410 178 C384 204 364 254 360 300 Z',
    crest: [190, 96]
  };
  ART.ridge = function (D, o) {
    o = o || {}; var g = D.G('translate(40 0)'), def = o.def || 'w', st = o.st || 'bone';
    var open = o.gum === 'open', closed = o.gum === 'closed';
    if (closed) D.P(RG.gum, { fill: C.gumf, fillStyle: 'hachure', hachureGap: 5, stroke: C.gum, fillWeight: 1 }, g);
    if (open) { D.P(RG.gumOpenL, { fill: C.gumf, fillStyle: 'hachure', hachureGap: 5, stroke: C.gum }, g); D.P(RG.gumOpenR, { fill: C.gumf, fillStyle: 'hachure', hachureGap: 5, stroke: C.gum }, g); }
    var bp = RG.bone[def] || RG.bone.w;
    D.P(bp, { fill: C.bonef, fillStyle: 'solid', stroke: C.bone }, g);
    D.P(bp, { fill: C.bone, fillStyle: 'cross-hatch', hachureGap: 9, fillWeight: 0.6, stroke: 'none' }, g);
    if (o.ideal) D.P(RG.ideal, { stroke: C.red, strokeWidth: 1.6, strokeLineDash: [6, 6] }, g);
    if (o.holes) [[150, 150], [168, 134], [196, 126], [226, 124], [134, 174], [256, 128]].forEach(function (p, i) {
      D.C(p[0], p[1], 7, { stroke: C.ink2, strokeWidth: 1.2, fill: C.blood, fillStyle: 'solid' }, g);
      if (i % 2 === 0) D.P('M' + (p[0] + 4) + ' ' + (p[1] - 6) + ' q 5 -9 0 -14 q -5 5 0 14', { stroke: C.blood, fill: C.blood, fillStyle: 'solid', strokeWidth: 1 }, g);
    });
    if (o.bur) { D.P('M300 30 L232 104', { stroke: C.steel, strokeWidth: 5, roughness: 0.5 }, g); D.E(228, 110, 16, 16, { stroke: C.steel, fill: '#c9ced6', fillStyle: 'solid' }, g); }
    if (o.graft) {
      var gp = RG.graft[def] || RG.graft.w;
      D.P(gp, { fill: C.graftf, fillStyle: 'solid', stroke: C.graft, strokeWidth: 1.2 }, g);
      [[118, 210], [126, 182], [135, 156], [148, 138], [166, 128], [116, 232], [130, 200], [140, 170], [154, 148], [180, 125]].forEach(function (p) {
        D.C(p[0], p[1], 7 + (p[0] % 3), { stroke: C.graft, strokeWidth: 1, fill: '#d4a55e', fillStyle: 'solid' }, g);
      });
      if (def !== 'w') [[210, 140], [240, 140], [270, 150], [200, 170], [250, 170], [286, 172]].forEach(function (p) { D.C(p[0], p[1], 8, { stroke: C.graft, strokeWidth: 1, fill: '#d4a55e', fillStyle: 'solid' }, g); });
    }
    if (o.mem) {
      var mg = o.mem === 'lift' ? D.G('translate(-30 -40) rotate(-8 190 110)') : g;
      if (o.mem === 'lift') g.appendChild(mg);
      D.P(RG.mem, { stroke: C.mem, strokeWidth: 2.6, strokeLineDash: [9, 5] }, mg);
      if (o.pins && o.mem !== 'lift') RG.pins.forEach(function (p) { D.L(p[0] - 10, p[1] - 2, p[0] + 10, p[1] + 2, { stroke: C.steel, strokeWidth: 3 }, g); D.C(p[0] - 12, p[1] - 2, 7, { stroke: C.steel, fill: '#c9ced6', fillStyle: 'solid' }, g); });
    }
    if (o.suture) {
      var tc = { stroke: C.thread, strokeWidth: 2.2 };
      D.E(196, 104, 30, 22, tc, g); D.L(184, 95, 176, 86, tc, g); D.L(208, 95, 216, 86, tc, g);
      if (o.suture === '2') { D.P('M150 112 C152 152 240 152 244 110', { stroke: C.thread, strokeWidth: 2, strokeLineDash: [5, 4] }, g); }
    }
    D.labels(o.labels, g);
  };

  /* --- Nhìn từ phía ngoài: răng + vùng mất răng + đường rạch: 600 × 230 --- */
  VB.buccal = '0 0 600 230';
  ART.buccal = function (D, o) {
    o = o || {};
    D.P('M10 108 L590 108 L590 226 L10 226 Z', { fill: '#fbe3e7', fillStyle: 'solid', stroke: 'none' });
    D.P('M10 186 C150 192 300 180 450 188 C520 190 560 184 590 186', { stroke: C.gum, strokeLineDash: [7, 6], strokeWidth: 1.3 });
    [[22, 104], [106, 184], [372, 450], [456, 540]].forEach(function (t) { var a = t[0], b = t[1], m = (a + b) / 2;
      D.P('M' + (a + 4) + ' 108 C' + a + ' 64 ' + (a + 8) + ' 16 ' + m + ' 12 C' + (b - 8) + ' 16 ' + b + ' 64 ' + (b - 4) + ' 108', { stroke: C.ink2, strokeWidth: 1.8, fill: '#ffffff', fillStyle: 'solid' }); });
    D.P('M10 94 C16 88 22 88 26 98 C40 120 86 120 100 98 C103 86 108 86 112 98 C126 120 168 120 180 98 C186 90 192 90 196 94', { stroke: C.gum, strokeWidth: 1.6 });
    D.P('M360 94 C364 90 370 90 376 98 C390 120 432 120 446 98 C450 86 456 86 460 98 C474 120 524 120 536 98 C540 88 548 88 552 94', { stroke: C.gum, strokeWidth: 1.6 });
    D.P('M196 94 C240 88 320 88 360 94', { stroke: C.gum, strokeWidth: 1.6 });
    D.P('M214 140 C240 124 320 124 346 140 C340 164 230 164 214 140 Z', { stroke: C.graft, fill: C.graftf, fillStyle: 'hachure', hachureGap: 6, strokeWidth: 1.2 });
    var cut = { stroke: C.red, strokeWidth: 2.6 };
    D.P('M196 96 C240 90 320 90 360 96', cut);
    D.P('M196 96 C190 92 184 94 180 100 C170 116 140 118 126 114', cut);
    D.P('M360 96 C366 92 372 94 376 100 C386 116 416 118 430 114', cut);
    if (o.cut === 'envelope') { D.P('M126 114 C116 116 108 110 104 100', { stroke: C.red, strokeWidth: 2.4, strokeLineDash: [5, 4] }); D.P('M430 114 C442 116 452 110 456 100', { stroke: C.red, strokeWidth: 2.4, strokeLineDash: [5, 4] }); }
    if (o.cut === 'trapezoid') { D.P('M126 114 C122 150 112 190 98 222', cut); D.P('M430 114 C436 150 448 190 462 222', cut); }
    D.labels(o.labels);
  };

  /* --- Phim X-quang + lịch hẹn: 300 × 170 --- */
  VB.xray = '0 0 300 170';
  ART.xray = function (D, o) {
    D.R(14, 18, 150, 120, { stroke: C.ink2, fill: '#3a4250', fillStyle: 'solid', roughness: 1.3 });
    D.P('M40 120 C40 80 60 60 90 58 C120 60 140 80 140 120', { stroke: '#e9eef5', strokeWidth: 2 });
    D.P('M78 120 L78 66 L102 66 L102 120', { stroke: '#ffffff', strokeWidth: 2.4, fill: '#cfd6e0', fillStyle: 'hachure', hachureGap: 4 });
    D.R(190, 30, 96, 96, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid', roughness: 1.3 });
    D.R(190, 30, 96, 22, { stroke: C.ink, fill: C.red, fillStyle: 'hachure', hachureGap: 4 });
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) D.C(206 + c * 22, 70 + r * 20, 5, { stroke: C.pen, strokeWidth: 1 });
    D.E(250, 110, 22, 18, { stroke: C.red, strokeWidth: 2 });
    D.labels((o && o.labels) || []);
  };

  /* --- Biểu tượng dụng cụ / vật tư / thiết bị: 100 × 80 --- */
  VB.icon = '0 0 100 80';
  var IC = {
    ppe: function (D) { D.P('M30 72 L30 36 C30 30 38 30 38 36 L38 20 C38 14 46 14 46 20 L46 16 C46 10 54 10 54 16 L54 20 C54 14 62 14 62 20 L62 40 L68 32 C72 26 80 30 76 38 L64 64 L64 72 Z', { stroke: C.ink, fill: '#d9ecff', fillStyle: 'hachure', hachureGap: 5 }); },
    syringe: function (D) { D.R(18, 32, 52, 16, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid' }); D.L(70, 40, 92, 40, { stroke: C.steel, strokeWidth: 1.4 }); D.L(6, 40, 18, 40, { stroke: C.ink, strokeWidth: 3 }); D.L(6, 30, 6, 50, { stroke: C.ink, strokeWidth: 2 }); [30, 40, 50, 60].forEach(function (x) { D.L(x, 32, x, 38, { stroke: C.pen, strokeWidth: 1 }); }); },
    gauze: function (D) { D.R(24, 16, 52, 48, { stroke: C.ink, fill: '#ffffff', fillStyle: 'cross-hatch', hachureGap: 7, fillWeight: 0.6 }); },
    suture: function (D) { D.P(arc(48, 46, 22, Math.PI, Math.PI * 1.75), { stroke: C.steel, strokeWidth: 3, roughness: 0.5 }); D.P('M26 46 C18 60 40 70 60 62 C76 56 86 66 94 60', { stroke: C.thread, strokeWidth: 1.6 }); },
    graft: function (D) { D.P('M30 26 L70 26 L66 72 L34 72 Z', { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid' }); D.R(26, 16, 48, 10, { stroke: C.ink, fill: C.ink, fillStyle: 'hachure', hachureGap: 3 }); [[42, 56], [52, 60], [58, 50], [46, 44], [56, 40], [40, 64]].forEach(function (p) { D.C(p[0], p[1], 6, { stroke: C.graft, fill: '#d4a55e', fillStyle: 'solid', strokeWidth: 1 }); }); },
    membrane: function (D) { D.P('M14 50 C30 30 50 60 70 40 C78 32 86 36 90 30 L90 46 C82 54 74 50 66 58 C48 74 30 46 14 66 Z', { stroke: C.mem, fill: '#dcf5d6', fillStyle: 'hachure', hachureGap: 5 }); },
    exam: function (D) { D.L(14, 70, 56, 24, { stroke: C.steel, strokeWidth: 3 }); D.C(62, 18, 18, { stroke: C.steel, fill: '#e6ebf2', fillStyle: 'solid' }); D.L(40, 72, 82, 26, { stroke: C.steel, strokeWidth: 2.4 }); D.P('M82 26 Q90 18 86 12', { stroke: C.steel, strokeWidth: 2 }); },
    bur: function (D) { D.L(14, 40, 66, 40, { stroke: C.steel, strokeWidth: 5, roughness: 0.4 }); D.E(76, 40, 22, 18, { stroke: C.steel, fill: '#c9ced6', fillStyle: 'cross-hatch', hachureGap: 3 }); },
    handpiece: function (D) { D.P('M10 62 L54 44 L70 26 L80 30 L66 50 L16 72 Z', { stroke: C.ink, fill: '#e6ebf2', fillStyle: 'solid' }); D.L(74, 28, 74, 14, { stroke: C.steel, strokeWidth: 2.4 }); },
    water: function (D) { D.P('M10 60 C20 20 40 20 46 40 C52 60 70 60 76 40 C80 28 88 24 94 26', { stroke: '#3a7bd5', strokeWidth: 2.4 }); D.P('M40 70 q 4 -8 0 -12 q -4 4 0 12', { stroke: '#3a7bd5', fill: '#9cc3f5', fillStyle: 'solid' }); },
    boneset: function (D) { D.L(14, 66, 66, 22, { stroke: C.steel, strokeWidth: 4 }); D.P('M66 22 L80 12 L84 20 L72 28 Z', { stroke: C.steel, fill: '#c9ced6', fillStyle: 'solid' }); D.L(30, 72, 70, 50, { stroke: C.steel, strokeWidth: 3 }); D.P('M70 50 Q86 40 84 54', { stroke: C.steel, strokeWidth: 2.4 }); },
    softset: function (D) { D.C(26, 60, 16, { stroke: C.steel, strokeWidth: 2 }); D.C(42, 66, 16, { stroke: C.steel, strokeWidth: 2 }); D.L(32, 54, 86, 16, { stroke: C.steel, strokeWidth: 2.2 }); D.L(46, 58, 86, 24, { stroke: C.steel, strokeWidth: 2.2 }); },
    iv: function (D) { D.P('M34 10 L66 10 L70 46 C70 54 30 54 30 46 Z', { stroke: C.ink, fill: '#d9ecff', fillStyle: 'hachure', hachureGap: 5 }); D.P('M50 52 C50 64 60 70 74 72', { stroke: C.ink, strokeWidth: 1.4 }); },
    clean: function (D) { D.R(36, 30, 30, 44, { stroke: C.ink, fill: '#dcf5d6', fillStyle: 'hachure', hachureGap: 5 }); D.P('M40 30 L40 18 L64 18 L70 24 L62 24 L62 30', { stroke: C.ink }); [[78, 18], [84, 24], [80, 30]].forEach(function (p) { D.C(p[0], p[1], 3, { stroke: C.grn, fill: C.grn, fillStyle: 'solid' }); }); },
    chair: function (D) { D.P('M14 48 L58 48 L76 18 L86 22 L70 54 L20 58 Z', { stroke: C.ink, fill: '#d9ecff', fillStyle: 'hachure', hachureGap: 5 }); D.L(40, 58, 40, 72, { stroke: C.ink, strokeWidth: 3 }); D.L(24, 74, 58, 74, { stroke: C.ink, strokeWidth: 2.4 }); },
    motor: function (D) { D.R(16, 22, 50, 40, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid' }); D.R(24, 30, 34, 14, { stroke: C.ink, fill: '#9cc3f5', fillStyle: 'solid' }); D.P('M66 46 C80 46 86 60 94 66', { stroke: C.ink, strokeWidth: 1.6 }); },
    suction: function (D) { D.R(56, 30, 30, 42, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid' }); D.P('M56 40 C40 40 30 50 14 22', { stroke: C.ink, strokeWidth: 2.4 }); D.L(60, 58, 82, 58, { stroke: C.red, strokeWidth: 1.4 }); },
    monitor: function (D) { D.R(14, 14, 72, 48, { stroke: C.ink, fill: '#22262e', fillStyle: 'solid' }); D.P('M20 40 L36 40 L42 26 L50 52 L56 40 L80 40', { stroke: '#7ee0a0', strokeWidth: 1.8 }); D.L(50, 62, 50, 72, { stroke: C.ink, strokeWidth: 2 }); },
    anesth: function (D) { D.R(26, 30, 46, 18, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid' }); D.R(26, 30, 12, 18, { stroke: C.ink, fill: C.ink, fillStyle: 'hachure', hachureGap: 3 }); D.L(72, 39, 86, 39, { stroke: C.steel, strokeWidth: 2 }); },
    antiseptic: function (D) { D.P('M36 26 L64 26 L68 74 L32 74 Z', { stroke: C.ink, fill: '#f6d2a8', fillStyle: 'hachure', hachureGap: 5 }); D.R(42, 14, 16, 12, { stroke: C.ink }); D.P('M74 30 q 4 -8 0 -12 q -4 4 0 12', { stroke: '#b5651d', fill: '#b5651d', fillStyle: 'solid' }); }
  };
  ART.icon = function (D, o) { (IC[o.k] || IC.gauze)(D); };

  /* --- Hình giải thích sản phẩm (chỉ khâu): 320 × 180 --- */
  VB.sut = '0 0 320 180';
  var SU = {
    swage: function (D) {
      D.P('M10 40 L310 40 L310 70 L10 70 Z', { fill: C.gumf, fillStyle: 'hachure', hachureGap: 6, stroke: 'none' });
      D.P('M10 120 L310 120 L310 150 L10 150 Z', { fill: C.gumf, fillStyle: 'hachure', hachureGap: 6, stroke: 'none' });
      D.L(150, 55, 300, 55, { stroke: C.steel, strokeWidth: 3 }); D.E(156, 55, 14, 8, { stroke: C.steel }); D.P('M150 52 C110 40 70 40 20 48 M150 58 C110 70 70 70 20 62', { stroke: C.thread, strokeWidth: 1.6 });
      D.E(150, 55, 26, 26, { stroke: C.red, strokeWidth: 1.4, strokeLineDash: [4, 4] });
      D.L(150, 135, 300, 135, { stroke: C.steel, strokeWidth: 3 }); D.P('M150 135 C110 130 70 140 20 134', { stroke: C.thread, strokeWidth: 1.6 });
      D.E(150, 135, 14, 14, { stroke: C.grn, strokeWidth: 1.4, strokeLineDash: [4, 4] });
      D.T(14, 30, 'kim xỏ lỗ: 2 sợi chỉ + mắt kim qua mô', { sz: 14, c: C.red }); D.T(14, 112, 'kim gắn liền chỉ: 1 sợi, điểm nối trơn', { sz: 14, c: C.grn });
    },
    point: function (D) {
      D.P('M20 120 C90 104 180 92 290 70', { stroke: C.steel, strokeWidth: 6, roughness: 0.4 });
      D.P('M220 84 L292 70 L226 96', { stroke: C.ink2, strokeWidth: 1.4, fill: '#e6ebf2', fillStyle: 'solid' });
      [[236, 82, 250, 90], [252, 78, 264, 86], [266, 75, 276, 80]].forEach(function (l) { D.L(l[0], l[1], l[2], l[3], { stroke: C.ink, strokeWidth: 1 }); });
      D.E(262, 82, 80, 46, { stroke: C.red, strokeWidth: 1.4, strokeLineDash: [4, 4] });
      D.T(150, 150, 'mặt vát mài chéo ⇒ cạnh cắt sắc, đầu mũi nhọn', { sz: 14, c: C.ink2, anchor: 'middle' });
      D.A(120, 40, 200, 80, { stroke: C.grn }); D.T(30, 36, 'đẩy nhẹ là xuyên', { sz: 14, c: C.grn });
    },
    steel: function (D) {
      D.P('M30 140 C90 140 160 120 220 60', { stroke: C.steel, strokeWidth: 1.4, strokeLineDash: [5, 5] });
      D.P('M30 140 C100 136 180 110 240 76', { stroke: C.steel, strokeWidth: 5, roughness: 0.5 });
      D.A(250, 50, 236, 74, { stroke: C.grn }, null, 262, 62);
      D.R(26, 20, 110, 34, { stroke: C.ink, fill: '#e6ebf2', fillStyle: 'solid' }); D.T(81, 43, 'thép 18-8', { sz: 16, c: C.ink2, anchor: 'middle', b: 1 });
      D.T(170, 160, 'cong theo lực rồi trở lại, không gãy', { sz: 14, c: C.ink2, anchor: 'middle' });
    },
    holder: function (D) {
      D.P('M20 40 L140 76 L140 96 L20 132 Z', { stroke: C.ink2, fill: '#e6ebf2', fillStyle: 'hachure', hachureGap: 4 });
      D.P('M140 76 C170 64 210 64 238 80 L238 92 C210 106 170 106 140 96 Z', { stroke: C.steel, fill: '#c9ced6', fillStyle: 'solid' });
      D.P('M188 70 C200 60 214 60 226 70', { stroke: C.grn, strokeWidth: 2.4 });
      D.T(176, 40, 'sống kim bo tròn', { sz: 14, c: C.grn }); D.A(210, 46, 206, 62, { stroke: C.grn });
      D.T(20, 160, 'hàm kìm kẹp kim: khó làm mẻ, xước thân kim', { sz: 14, c: C.ink2 });
    },
    glide: function (D) {
      [40, 70, 100, 130].forEach(function (y, i) { D.P('M10 ' + y + ' L310 ' + y, { stroke: i % 2 ? C.gum : '#e9b6bf', strokeWidth: 1.2 }); });
      D.P('M20 112 C90 100 170 84 280 60', { stroke: C.steel, strokeWidth: 6, roughness: 0.4 });
      [[60, 88], [100, 80], [140, 72]].forEach(function (p) { D.L(p[0] - 28, p[1] + 8, p[0] - 6, p[1] + 3, { stroke: C.pen, strokeWidth: 1 }); });
      D.T(160, 160, 'bề mặt kim được xử lý trơn: thân kim lướt theo mũi', { sz: 14, c: C.ink2, anchor: 'middle' });
    },
    tips: function (D) {
      var xs = [36, 96, 156, 216, 276], lb = ['R', 'Y', 'T', 'A', 'P'];
      D.P('M18 66 L54 66 L36 98 Z', { stroke: C.ink2, strokeWidth: 2, fill: '#fff', fillStyle: 'solid' });
      D.C(96, 82, 34, { stroke: C.ink2, strokeWidth: 2 }); D.P('M86 74 L106 74 L96 90 Z', { stroke: C.ink2, strokeWidth: 1.4, fill: '#c9ced6', fillStyle: 'solid' });
      D.C(156, 82, 22, { stroke: C.ink2, strokeWidth: 2 });
      D.C(216, 82, 38, { stroke: C.ink2, strokeWidth: 2 });
      D.P('M260 70 L292 70 L284 94 L268 94 Z', { stroke: C.ink2, strokeWidth: 2, fill: '#fff', fillStyle: 'solid' });
      xs.forEach(function (x, i) { D.T(x, 40, lb[i], { sz: 20, c: C.red, anchor: 'middle', b: 1 }); });
      D.T(36, 130, 'cắt\nngược', { sz: 13, c: C.ink2, anchor: 'middle' }); D.T(96, 130, 'cắt\nchóp', { sz: 13, c: C.ink2, anchor: 'middle' }); D.T(156, 130, 'tròn\nnhỏ', { sz: 13, c: C.ink2, anchor: 'middle' }); D.T(216, 130, 'tròn\nlớn', { sz: 13, c: C.ink2, anchor: 'middle' }); D.T(276, 130, 'lancet', { sz: 13, c: C.ink2, anchor: 'middle' });
    },
    curves: function (D) {
      D.L(16, 80, 66, 80, { stroke: C.ink2, strokeWidth: 3, roughness: 0.5 });
      D.P(arc(126, 94, 34, Math.PI, Math.PI * 1.75), { stroke: C.ink2, strokeWidth: 3, roughness: 0.5 });
      D.P(arc(204, 94, 28, Math.PI, Math.PI * 2), { stroke: C.ink2, strokeWidth: 3, roughness: 0.5 });
      D.P(arc(276, 88, 22, Math.PI * 0.6, Math.PI * 2.2), { stroke: C.ink2, strokeWidth: 3, roughness: 0.5 });
      [[40, 'S · thẳng'], [120, 'E · 3/8'], [204, 'H · 1/2'], [276, 'J · 4/5']].forEach(function (v) { D.T(v[0], 140, v[1], { sz: 14, c: C.ink2, anchor: 'middle', b: 1 }); });
    },
    mats: function (D) {
      var row = function (y, col, mono, t) {
        if (mono) D.P('M20 ' + y + ' C80 ' + (y - 10) + ' 140 ' + (y + 10) + ' 200 ' + y, { stroke: col, strokeWidth: 3.4, roughness: 0.4 });
        else for (var k = 0; k < 3; k++) D.P('M20 ' + (y - 3 + k * 3) + ' C60 ' + (y - 12 + k * 4) + ' 100 ' + (y + 10 - k * 3) + ' 140 ' + (y - 2 + k * 2) + ' C170 ' + (y - 10 + k * 4) + ' 190 ' + (y + 6 - k * 2) + ' 200 ' + (y - 2 + k * 2), { stroke: col, strokeWidth: 1.5, roughness: 0.7 });
        D.T(212, y + 5, t, { sz: 14, c: C.ink2 });
      };
      row(28, '#222', 0, 'lụa bện'); row(68, '#2e7d4f', 0, 'polyester bện'); row(108, '#222', 0, 'nylon bện'); row(148, '#222', 1, 'nylon sợi đơn');
    },
    color: function (D) {
      D.P('M10 50 L310 50 L310 150 L10 150 Z', { fill: C.gumf, fillStyle: 'solid', stroke: 'none' });
      D.P('M10 100 C100 96 200 104 310 98', { stroke: C.red, strokeWidth: 2 });
      [60, 120, 180].forEach(function (x) { D.L(x, 82, x + 2, 118, { stroke: '#111', strokeWidth: 2.4 }); D.E(x, 82, 10, 7, { stroke: '#111', strokeWidth: 2 }); D.L(x, 82, x - 7, 70, { stroke: '#111', strokeWidth: 2 }); D.L(x, 82, x + 7, 70, { stroke: '#111', strokeWidth: 2 }); });
      [240, 284].forEach(function (x) { D.L(x, 82, x + 2, 118, { stroke: '#2e7d4f', strokeWidth: 2.4 }); D.E(x, 82, 10, 7, { stroke: '#2e7d4f', strokeWidth: 2 }); D.L(x, 82, x - 7, 70, { stroke: '#2e7d4f', strokeWidth: 2 }); D.L(x, 82, x + 7, 70, { stroke: '#2e7d4f', strokeWidth: 2 }); });
      D.T(160, 30, 'nút chỉ đen / xanh lá nổi rõ trên nền lợi', { sz: 14, c: C.ink2, anchor: 'middle' });
      D.C(240, 82, 40, { stroke: C.red, strokeWidth: 1.4, strokeLineDash: [4, 4] }); D.T(250, 172, 'kéo cắt chỉ', { sz: 13, c: C.red, anchor: 'middle' });
    },
    sizes: function (D) {
      [['2-0', 0.30], ['3-0', 0.20], ['4-0', 0.15], ['5-0', 0.10], ['6-0', 0.07], ['7-0', 0.05]].forEach(function (v, i) {
        var y = 22 + i * 26; D.T(16, y + 5, v[0], { sz: 15, c: C.ink2, b: 1 });
        D.L(60, y, 240, y, { stroke: '#111', strokeWidth: Math.max(0.6, v[1] * 26), roughness: 0.3 });
        D.T(250, y + 5, 'Ø ' + String(v[1]).replace('.', ',') + ' mm', { sz: 13, c: C.pen });
      });
    },
    pack: function (D) {
      D.R(20, 40, 130, 90, { stroke: C.ink, fill: '#ffffff', fillStyle: 'solid', roughness: 1.4 });
      D.T(85, 92, '12 gói', { sz: 20, c: C.ink, anchor: 'middle', b: 1 });
      D.R(176, 30, 120, 110, { stroke: C.ink, fill: '#d9ecff', fillStyle: 'hachure', hachureGap: 6 });
      D.P(arc(222, 80, 18, Math.PI, Math.PI * 1.75), { stroke: C.steel, strokeWidth: 3, roughness: 0.5 });
      D.P('M204 80 C196 110 240 120 280 100', { stroke: C.thread, strokeWidth: 1.6 });
      D.T(236, 160, '1 kim gắn chỉ 45 cm, tiệt trùng', { sz: 13, c: C.ink2, anchor: 'middle' });
    }
  };
  ART.sut = function (D, o) { (SU[o.k] || SU.pack)(D); };

  /* ---------- vẽ 1 SVG ---------- */
  function paintOne(svg) {
    if (svg.getAttribute('data-done')) return;
    var a; try { a = JSON.parse(svg.getAttribute('data-gc')); } catch (e) { return; }
    var fn = ART[a.art]; if (!fn || !window.rough) return;
    fn(Pen(svg, a.seed || 11), a); svg.setAttribute('data-done', '1');
  }
  function figSvg(a, cls) { return '<svg class="gc-fig ' + (cls || '') + '" viewBox="' + VB[a.art] + '" role="img" aria-label="' + esc(a.alt || '') + '" data-gc=\'' + esc(JSON.stringify(a)).replace(/'/g, '&#39;') + '\'></svg>'; }

  /* ---------- dựng trang ghi chép thủ thuật ---------- */
  function mani(m, G) { return '<div class="gc-mani"><span class="gc-tag">MANI</span> <a href="#/rhm/sp/' + esc(m.g) + '"><b>' + esc(m.t) + '</b></a><div>' + esc(m.d) + '</div>' + (m.codes ? '<table class="gc-tb">' + m.codes.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' : '') + (m.src ? '<div class="gc-src">' + esc(m.src) + '</div>' : '') + '</div>'; }
  function kitItem(k) { return '<div class="gc-kit-i' + (k.mani ? ' is-mani' : '') + '">' + figSvg({ art: 'icon', k: k.ic, seed: k.seed || 21, alt: k.t }) + '<span>' + esc(k.t) + '</span>' + (k.mani ? '<a href="#/rhm/sp/' + esc(k.mani) + '" class="gc-tag">MANI</a>' : '') + '</div>'; }
  function procHtml(N) {
    var h = '<div class="gc"><div class="gc-page">';
    h += '<div class="gc-hd"><span>Ghi chép minh họa · ' + esc(N.qd) + ' · quy trình ' + N.qn + '</span><button type="button" class="gc-print" id="gcPrint">In / lưu PDF</button></div>';
    h += '<h2 class="gc-h1">' + esc(N.title) + '</h2><p class="gc-lead"><span class="gc-q">QTKT mục 1</span> ' + esc(N.lead) + '</p>';
    (N.blocks || []).forEach(function (b, i) {
      if (b.t === 'h') { h += '<h3 class="gc-h2">' + esc(b.text) + '</h3>'; return; }
      if (b.t === 'figs') { h += '<div class="gc-figs">' + b.figs.map(function (f) { return '<figure>' + figSvg(f) + '<figcaption>' + esc(f.cap || '') + '</figcaption></figure>'; }).join('') + '</div>'; if (b.q) h += '<p class="gc-qt"><span class="gc-q">' + esc(b.qn) + '</span> ' + esc(b.q) + '</p>'; return; }
      if (b.t === 'kit') {
        h += '<div class="gc-kit">' + b.groups.map(function (g) { return '<div class="gc-kit-g"><div class="gc-kit-h">' + esc(g.name) + '</div><div class="gc-kit-l">' + g.items.map(kitItem).join('') + '</div></div>'; }).join('') + '</div>';
        if (b.src) h += '<div class="gc-src">' + esc(b.src) + '</div>'; return;
      }
      if (b.t === 'step') {
        h += '<article class="gc-step' + (i % 2 ? ' r' : '') + '"><div class="gc-no">' + esc(b.no) + '</div><div class="gc-step-b">' +
          '<h4>' + esc(b.title) + '</h4>' + (b.figs ? '<div class="gc-figs">' + b.figs.map(function (f) { return '<figure>' + figSvg(f) + (f.cap ? '<figcaption>' + esc(f.cap) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '') +
          '<p class="gc-qt"><span class="gc-q">QTKT ' + esc(b.no) + '</span> ' + esc(b.q) + '</p>' +
          (b.tools && b.tools.length ? '<div class="gc-uses"><b>Dùng ở bước này:</b> ' + b.tools.map(function (t) { return '<span class="gc-chip' + (t.mani ? ' m' : '') + '">' + esc(t.t) + '</span>'; }).join('') + '</div>' : '') +
          (b.note ? '<div class="gc-note"><b>' + esc(b.note.h) + '</b> ' + esc(b.note.t) + (b.note.src ? '<div class="gc-src">' + esc(b.note.src) + '</div>' : '') + '</div>' : '') +
          (b.mani ? b.mani.map(mani).join('') : '') + '</div></article>';
        return;
      }
      if (b.t === 'warn') { h += '<div class="gc-warn"><b>' + esc(b.h) + '</b><ul>' + b.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><div class="gc-src">' + esc(b.src) + '</div></div>'; return; }
    });
    h += '<p class="gc-foot">' + esc(N.foot || '') + '</p></div></div>';
    return h;
  }

  /* ---------- dựng ghi chép sản phẩm: đặc tính ⇒ giải thích trực quan ⇒ lợi ích lâm sàng ---------- */
  function prodHtml(P) {
    var h = '<div class="gc gc-prod"><div class="gc-page">';
    h += '<div class="gc-hd"><span>Ghi chép sản phẩm · ' + esc(P.name) + '</span></div><h2 class="gc-h1">' + esc(P.title) + '</h2><p class="gc-lead">' + esc(P.lead) + '</p>';
    h += '<div class="gc-legend"><span class="f">Đặc tính</span><i>⇒</i><span class="w">Vì sao (nhìn hình)</span><i>⇒</i><span class="g">Lợi ích trên ghế</span></div>';
    (P.groups || []).forEach(function (g) {
      h += '<h3 class="gc-h2">' + esc(g.h) + '</h3><div class="gc-feats">';
      g.items.forEach(function (it, i) {
        h += '<article class="gc-feat' + (i % 2 ? ' r' : '') + '">' + figSvg({ art: 'sut', k: it.art, seed: 31 + i, alt: it.feat }) +
          '<div class="gc-feat-b"><div class="f"><b>' + esc(it.feat) + '</b></div><div class="w">' + esc(it.why) + '</div><div class="g"><span>⇒</span> ' + esc(it.gain) + '</div><div class="gc-src">' + esc(it.src) + '</div></div></article>';
      });
      h += '</div>';
    });
    if (P.use) h += '<div class="gc-note gc-use"><b>' + esc(P.use.h) + '</b> ' + esc(P.use.t) + ' <a href="' + esc(P.use.href) + '">' + esc(P.use.link) + '</a></div>';
    h += '<p class="gc-foot">' + esc(P.foot || '') + '</p></div></div>';
    return h;
  }

  function paint(root) { (root || document).querySelectorAll('svg.gc-fig[data-gc]').forEach(paintOne); }
  var DATA = function () { return window.MW_GC || { k: {}, sp: {} }; };
  window.GC = {
    ART: ART, VB: VB,
    hasProc: function (id) { return !!DATA().k[id]; },
    hasProd: function (g) { return !!DATA().sp[g]; },
    proc: function (id) { return procHtml(DATA().k[id]); },
    prod: function (g) { return prodHtml(DATA().sp[g]); },
    paint: function (root) {
      var go = function () { paint(root); };
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('15px GCHand'), document.fonts.load('20px GCHead')]).then(go, go); else go();
    }
  };
})();
