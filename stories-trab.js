/* MMH Wikipedia v2.4 — kịch bản minh họa: MỞ BÈ TỪ PHÍA TRONG bằng Móc mở vùng bè MANI (QĐ 3517/QĐ-BYT ngày 12/11/2025 · quy trình số 164 · mã m9-168).
   NGUỒN (ghi ở S.src, hiện trên trang; chi tiết từng điểm vẽ: docs/tham-chieu/mo-be-tu-phia-trong.md):
   - Định nghĩa, chuẩn bị, các bước, thiết bị, thuốc: NGUYÊN VĂN quy trình 164 (data/qtkt-mat.js).
   - Sản phẩm MANI: catalogue Móc mở vùng bè MANI S0017 (VN) — ảnh đầu móc (img/p/hk-g, tools/assets_hk.py), ảnh móc (p-hook), câu chữ đặc điểm;
     MANI Ophthalmic Academy Tập 5 (mở vùng bè bằng móc qua kính soi góc, rạch khoảng 90–120°); catalogue dao MMH 11/2025 (MSL, MST15).
   - Cách móc đi trong góc tiền phòng (đầu móc đi trước, dải vùng bè đã mở ở phía sau, vạt vùng bè lật ra phía tiền phòng): hoạt ảnh của chính MANI trong catalogue S0017 (ảnh 2054 × 1034, trang 2).
   - Giải phẫu góc (vùng bè dài ≈ 0,75 mm, ống Schlemm ngay ngoài phần sau vùng bè, kênh góp): EyeWiki (AAO) "Trabecular Meshwork", "Schlemm Canal";
     kỹ thuật microhook ab interno trabeculotomy: Tanito M., Clin Ophthalmol 2018 (móc đưa qua đường mổ giác mạc nhỏ, rạch vùng bè phía đối diện).
   Toạ độ: eyeFront (1 mm ≈ 30, tâm 800,470, rìa r 172) · gonio (tâm 800,1650, vùng bè r 1040–1118) · angle (mặt cắt góc, 1 mm ≈ 600). */
(function () {
  'use strict';
  var A = window.ANAT, pol = A.pol, f = A.f, PARTS = window.STORY_PARTS || {};
  var C = [800, 470], LIMB = 172, R = Math.PI / 180;
  function at(clock, r) { return pol(C[0], C[1], r == null ? LIMB : r, clock * 30 - 90); }
  function inward(p, deg, d) { return [p[0] + d * Math.cos(deg * R), p[1] + d * Math.sin(deg * R)]; }
  function angTo(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) / R; }
  function arcD(r, a0, a1) { return A.arc(C[0], C[1], r, a0, a1); }
  var TXT = 'font-family="BVP,system-ui" font-weight="600"';
  function label(x, y, t, o) { o = o || {}; var s = o.s || 30, an = o.a || 'start', c = o.c || '#0e1724', h = o.h || '#ffffff';
    return '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + an + '" font-size="' + s + '" ' + TXT + ' fill="' + c + '" stroke="' + h + '" stroke-width="' + (o.hw || 7) + '" stroke-linejoin="round" paint-order="stroke">' + t + '</text>'; }
  function lead(p, q, c) { return '<path d="M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]) + '" stroke="' + (c || '#0e1724') + '" stroke-width="2.4" fill="none"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="5" fill="' + (c || '#0e1724') + '"/>'; }

  /* ---------- dòng thời gian liền nhiều cảnh: nội suy bậc ba đơn điệu (như stories-erm.js), tua chính xác ---------- */
  function timeline(segs) { // segs: [[ [t, v0, v1, …], … ], thời lượng ms]
    var X = [], Y = [], OFF = [], t0 = 0;
    segs.forEach(function (sg, i) { OFF.push(t0); sg[0].forEach(function (r, k) { if (i > 0 && k === 0) return; X.push(t0 + r[0] * sg[1]); Y.push(r.slice(1)); }); t0 += sg[1]; });
    var n = X.length, nc = Y[0].length, M = [];
    for (var j = 0; j < nc; j++) {
      var d = [], m = [], k;
      for (k = 0; k < n - 1; k++) d.push((Y[k + 1][j] - Y[k][j]) / ((X[k + 1] - X[k]) || 1));
      for (k = 0; k < n; k++) m.push(k === 0 || k === n - 1 ? 0 : (d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2));
      for (k = 0; k < n - 1; k++) { if (d[k] === 0) { m[k] = 0; m[k + 1] = 0; continue; } var a = m[k] / d[k], b = m[k + 1] / d[k], h = a * a + b * b; if (h > 9) { var s = 3 / Math.sqrt(h); m[k] = s * a * d[k]; m[k + 1] = s * b * d[k]; } }
      M.push(m);
    }
    function G(t) {
      if (t <= X[0]) t = X[0]; if (t >= X[n - 1]) t = X[n - 1];
      var k = 0; while (k < n - 2 && t > X[k + 1]) k++;
      var h = (X[k + 1] - X[k]) || 1, u = (t - X[k]) / h, u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      var out = []; for (var j = 0; j < nc; j++) out.push(h00 * Y[k][j] + h10 * h * M[j][k] + h01 * Y[k + 1][j] + h11 * h * M[j][k + 1]);
      return out;
    }
    return { at: function (i, q) { return G(OFF[i] + q * segs[i][1]); }, dur: function (i) { return segs[i][1]; } };
  }

  /* ================= 1 · Mắt phải nhìn chính diện: đường mổ chính 10 giờ (thái dương), đường mổ phụ 7 giờ ================= */
  var PUP0 = 88, PUP = 34;                // co đồng tử pilocarpin: Ø ≈ 5,9 ⇒ ≈ 2,3 mm
  var M = at(10), MD = 30;                // đường mổ chính (keratome MSL) phía thái dương, dao hướng vào tâm
  var SP = at(7), SD = 300;               // đường mổ phụ (dao 15 độ) vuông góc đường mổ chính
  var M_out = inward(M, MD + 180, 420), M_in = inward(M, MD, 64), SP_out = inward(SP, SD + 180, 380), SP_in = inward(SP, SD, 30);
  var TGT = 4, RANG = 165;                // giữa vùng rạch: 4 giờ, đối diện đường mổ chính (QTKT 6.3) · góc tiền phòng nằm ngay trong rìa
  var lids = PARTS.lids || '', LU0 = PARTS.LID_U0 || [0, 0, 0, 1, 1], LL0 = PARTS.LID_L0 || [0, 0, 0, 1, 1], L1 = PARTS.LID_1 || [0, 0, 0, 1, 1];
  var fUnder =
    '<defs><radialGradient id="t-ovd" cx=".45" cy=".42" r=".55"><stop offset="0" stop-color="#eef8ff" stop-opacity=".2"/><stop offset=".72" stop-color="#bfe1f8" stop-opacity=".42"/><stop offset="1" stop-color="#86c3ec" stop-opacity=".62"/></radialGradient>' +
    '<radialGradient id="t-lens" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".6" stop-color="#e3f1fb" stop-opacity=".25"/><stop offset="1" stop-color="#9cc8ea" stop-opacity=".45"/></radialGradient></defs>' +
    '<g id="tovd" opacity="0"><circle id="tovdc" cx="770" cy="452" r="6" fill="url(#t-ovd)" stroke="#7cb9e5" stroke-width="3" stroke-opacity=".9"/></g>';
  var arcRng = [TGT - 2, TGT + 2]; // 2 giờ ⇒ 6 giờ = 120°
  var fTop =
    // đường mổ chính (rộng ≈ 2,2 mm ⇒ ≈ 22° trên rìa) + đường mổ phụ (≈ 1 mm)
    '<path id="tmx" d="' + arcD(LIMB, 199, 221) + '" stroke="#5d7690" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="tsx" d="' + arcD(LIMB, 115, 125) + '" stroke="#5d7690" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="thyd" d="' + arcD(LIMB - 4, 197, 223) + '" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="thyd2" d="' + arcD(LIMB - 3, 112, 128) + '" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="tinl" opacity="0">' + lead(at(10, 182), [430, 250]) + label(424, 238, 'Đường mổ chính · thái dương', { a: 'end', s: 28 }) +
      lead(at(7, 182), [520, 760]) + label(510, 790, 'Đường mổ phụ', { a: 'end', s: 28 }) + '</g>' +
    // vùng vùng bè được rạch: nằm sau vùng rìa, chỉ thấy qua kính soi góc ⇒ nét đứt
    '<path id="tarc" d="' + arcD(RANG, arcRng[0] * 30 - 90, arcRng[1] * 30 - 90) + '" stroke="#d9663e" stroke-width="7" stroke-dasharray="12 8" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="tarcL" opacity="0">' + label(at(4, 214)[0] - 6, at(4, 214)[1] + 18, '≈ 120°', { s: 34, c: '#c0532f' }) + label(at(2, 214)[0], at(2, 214)[1], '2 giờ', { s: 24, c: '#5a6b7b' }) + label(at(6, 212)[0] + 16, at(6, 212)[1] + 6, '6 giờ', { s: 24, c: '#5a6b7b', a: 'middle' }) + '</g>' +
    '<circle id="tfilm" cx="800" cy="470" r="178" fill="#e8f4fc" opacity="0" stroke="#ffffff" stroke-width="3"/>' +
    // kính soi góc phẫu thuật (hình vẽ minh họa: kính tiếp xúc trực tiếp có cán cầm), đặt lên lớp nhầy trên giác mạc
    '<g id="tlens" opacity="0"><circle cx="800" cy="470" r="150" fill="url(#t-lens)" stroke="#7fa6c6" stroke-width="5"/><circle cx="800" cy="470" r="132" fill="none" stroke="#ffffff" stroke-opacity=".8" stroke-width="3"/>' +
      '<path d="M760 352 q-40 -16 -64 4" stroke="#ffffff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/>' +
      '<path d="M' + f(pol(800, 470, 150, 135)[0]) + ' ' + f(pol(800, 470, 150, 135)[1]) + 'L' + f(pol(800, 470, 470, 135)[0]) + ' ' + f(pol(800, 470, 470, 135)[1]) + '" stroke="#8a96a3" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="M' + f(pol(800, 470, 150, 135)[0]) + ' ' + f(pol(800, 470, 150, 135)[1]) + 'L' + f(pol(800, 470, 470, 135)[0]) + ' ' + f(pol(800, 470, 470, 135)[1]) + '" stroke="url(#i-metal)" stroke-width="16" stroke-linecap="round"/></g>' +
    lids + '<g id="ttiltO"><g id="ttilt" opacity="0">' + label(800, 76, 'Mặt phẳng mống mắt nghiêng 30–45 độ so với phẫu thuật viên', { a: 'middle', s: 30, c: '#2c4a5e' }) + '</g></g>';

  /* ================= 2 · Góc tiền phòng qua kính soi góc ================= */
  // Khung hình là dải góc phía mũi đối diện (giữa = 4 giờ); 120° trên nhãn cầu vẽ gọn trong khung (hệ số K), trái = phía 2 giờ, phải = phía 6 giờ.
  var GC = A.P.gonio.c, K = .33, RSC = 1058, RIN = 1000;
  function gpt(a, r) { return pol(GC[0], GC[1], r, a); }
  function gArc(r, a0, a1) { if (Math.abs(a1 - a0) < .05) a1 = a0 + (a1 >= a0 ? .05 : -.05); return A.arc(GC[0], GC[1], r, a0, a1); }
  var G0 = 270, GL = 270 - 60 * K, GR = 270 + 60 * K;
  var gTop =
    '<g id="gcut"></g>' +
    '<g id="gflap"></g>' +
    '<g id="glab" opacity="0">' + lead(gpt(279, 1121), [1060, 330]) + label(1070, 338, 'Đường Schwalbe', { s: 32 }) +
      lead(gpt(282, 1080), [1120, 398]) + label(1130, 406, 'Vùng bè', { s: 32 }) +
      lead(gpt(285, 1036), [1180, 466]) + label(1190, 474, 'Cựa củng mạc', { s: 32 }) +
      lead(gpt(288, 996), [1240, 534]) + label(1250, 542, 'Dải thể mi', { s: 32 }) +
      lead(gpt(292, 880), [1300, 740]) + label(1310, 748, 'Chân mống mắt', { s: 32 }) + '</g>' +
    '<g id="gend" opacity="0">' + label(gpt(GL + 7, 1150)[0], gpt(GL + 7, 1150)[1], 'phía 2 giờ', { a: 'middle', s: 22, c: '#5a6b7b' }) + label(gpt(GR - 7, 1150)[0], gpt(GR - 7, 1150)[1], 'phía 6 giờ', { a: 'middle', s: 22, c: '#5a6b7b' }) + '</g>';
  // vết rạch: dải vùng bè đã mở để lộ thành ngoài ống Schlemm (màu sáng), 2 mép vùng bè rách ở hai bên
  function cutSvg(aL, aR) {
    if (aR - aL < .2) return '';
    var g = '<path d="' + gArc(RSC + 8, aL, aR) + '" stroke="#2c130b" stroke-opacity=".45" stroke-width="54" fill="none" stroke-linecap="butt"/>';
    g += '<path d="' + gArc(RSC + 8, aL, aR) + '" stroke="#7b4a3a" stroke-width="42" fill="none" stroke-linecap="butt"/>';
    g += '<path d="' + gArc(RSC + 14, aL, aR) + '" stroke="#b98572" stroke-width="10" fill="none" opacity=".55"/>';
    g += '<path d="' + gArc(RSC - 13, aL, aR) + '" stroke="#e2c6a6" stroke-width="4" fill="none" stroke-linecap="round"/>';
    g += '<path d="' + gArc(RSC + 30, aL, aR) + '" stroke="#e2c6a6" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return g;
  }
  // vạt vùng bè bị đầu móc nâng lên, lật về phía tiền phòng (như hoạt ảnh MANI): dải mỏng uốn lượn từ đầu móc xuống phía trong
  function flapSvg(a, dirSign, amt) {
    if (amt < .02) return '';
    var p0 = gpt(a, RSC - 6), tg = [-Math.sin(a * R) * dirSign, Math.cos(a * R) * dirSign], nin = [-Math.cos(a * R), -Math.sin(a * R)];
    var L = 110 * amt, w = 22, pts = [];
    for (var i = 0; i <= 6; i++) { var s = i / 6, off = Math.sin(s * 5.2) * 14 * amt; pts.push([p0[0] + nin[0] * L * s + tg[0] * (8 + off), p0[1] + nin[1] * L * s + tg[1] * (8 + off)]); }
    var e1 = pts.map(function (p, i) { var k = w * (1 - i / 9); return [p[0] + tg[0] * k / 2, p[1] + tg[1] * k / 2]; });
    var e2 = pts.map(function (p, i) { var k = w * (1 - i / 9); return [p[0] - tg[0] * k / 2, p[1] - tg[1] * k / 2]; }).reverse();
    var d = A.crs(e1.concat([e1[e1.length - 1]])) + 'L' + e2.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'Z';
    return '<path d="' + d + '" fill="#e3c39f" fill-opacity=".6" stroke="#b58a62" stroke-opacity=".7" stroke-width="1.4"/><path d="' + A.crs(pts.concat([pts[pts.length - 1]])) + '" stroke="#fff4e4" stroke-width="2" fill="none" opacity=".55"/>';
  }
  // Dòng thời gian móc trong góc: [r đầu móc, góc, lật (0 = hk-g đầu hướng trái, 1 = hk-g2), hiện, mép trái vết rạch, mép phải, vạt]
  var gIn = 640, gNear = RIN, gTL = timeline([
    [[[0, gIn, G0, 0, 0, G0, G0, 0], [.35, gNear, G0, 0, 1, G0, G0, 0], [.55, gNear, G0, 0, 1, G0, G0, 0], [.82, RSC, G0, 0, 1, G0, G0, 0], [1, RSC, G0, 0, 1, G0, G0, 0]], 7600],
    [[[0, RSC, G0, 0, 1, G0, G0, 0], [.1, RSC, G0 - 1, 0, 1, G0 - 1, G0, .25], [.92, RSC, GL, 0, 1, GL, G0, 1], [1, RSC, GL, 0, 1, GL, G0, 1]], 9000],
    [[[0, RSC, GL, 0, 1, GL, G0, 1], [.16, RSC - 40, GL + 2, 0, 1, GL, G0, .4], [.32, gNear, G0 - 6, 0, 1, GL, G0, 0], [.5, gNear - 50, G0, 0, 1, GL, G0, 0], [.56, gNear - 50, G0, 0, 1, GL, G0, 0], [.62, gNear - 50, G0, 1, 1, GL, G0, 0], [.7, gNear, G0, 1, 1, GL, G0, 0], [.86, RSC, G0, 1, 1, GL, G0, 0], [1, RSC, G0, 1, 1, GL, G0, 0]], 8400],
    [[[0, RSC, G0, 1, 1, GL, G0, 0], [.1, RSC, G0 + 1, 1, 1, GL, G0 + 1, .25], [.92, RSC, GR, 1, 1, GL, GR, 1], [1, RSC, GR, 1, 1, GL, GR, 1]], 9000],
    [[[0, RSC, GR, 1, 1, GL, GR, 1], [.25, RSC - 50, GR - 2, 1, 1, GL, GR, .3], [.6, gNear - 60, G0 + 10, 1, 1, GL, GR, 0], [1, gIn - 80, G0 + 6, 1, 0, GL, GR, 0]], 5600]
  ]);
  function gState(i, q) { var v = gTL.at(i, q); return { r: v[0], a: v[1], flip: Math.max(0, Math.min(1, v[2])), vis: Math.max(0, Math.min(1, v[3])), cL: v[4], cR: v[5], fl: Math.max(0, Math.min(1, v[6])) }; }
  function gFx(i) {
    return [{ id: 'gcut', k: 'fn', lin: true, fn: function (el, q) { var s = gState(i, q); el.innerHTML = cutSvg(s.cL, s.cR); } },
      { id: 'gflap', k: 'fn', lin: true, fn: function (el, q) { var s = gState(i, q); el.innerHTML = s.r > RSC - 30 && s.fl > .02 ? flapSvg(s.a, s.flip > .5 ? 1 : -1, s.fl) : ''; } }];
  }
  function gTools(i) { // ảnh thật đầu Móc mở vùng bè MANI (catalogue S0017): thân móc hướng về tâm tiền phòng, đầu móc nằm trong ống Schlemm
    function atF(which) { return function (q) { var s = gState(i, q), p = gpt(s.a, s.r); return [q, p[0], p[1], s.a, s.vis * (which ? s.flip : 1 - s.flip)]; }; }
    return [{ img: 'hk-g', w: 820, shadow: false, at: atF(0) }, { img: 'hk-g2', w: 820, shadow: false, at: atF(1) }];
  }

  /* ================= 3 · Mặt cắt góc tiền phòng: đầu móc trong ống Schlemm, vùng bè được mở ================= */
  var AG = A.P.angle, at2 = AG.at;
  function apt(p) { return f(p[0]) + ' ' + f(p[1]); }
  var ah = (function () { // đầu móc cắt ngang (đầu móc nằm dọc theo ống Schlemm nên mặt cắt thấy tiết diện đầu móc) + thân móc đi tới từ tiền phòng
    var c = AG.sc, u = AG.u, n = AG.n, tip = [c[0] - n[0] * 2, c[1] - n[1] * 2];
    var sh0 = [tip[0] - n[0] * 30, tip[1] - n[1] * 30], sh1 = [1700, 820];
    var tipD = 'M' + apt([tip[0] + u[0] * 44 + n[0] * 14, tip[1] + u[1] * 44 + n[1] * 14]) + 'Q' + apt([tip[0] + u[0] * 52, tip[1] + u[1] * 52]) + ' ' + apt([tip[0] + u[0] * 44 - n[0] * 14, tip[1] + u[1] * 44 - n[1] * 14]) +
      'L' + apt([tip[0] - u[0] * 44 - n[0] * 14, tip[1] - u[1] * 44 - n[1] * 14]) + 'Q' + apt([tip[0] - u[0] * 52, tip[1] - u[1] * 52]) + ' ' + apt([tip[0] - u[0] * 44 + n[0] * 14, tip[1] - u[1] * 44 + n[1] * 14]) + 'Z';
    var shD = 'M' + apt([sh0[0] + u[0] * 30, sh0[1] + u[1] * 30]) + 'L' + apt([sh1[0] + u[0] * 30, sh1[1] + u[1] * 30]) + 'L' + apt([sh1[0] - u[0] * 30, sh1[1] - u[1] * 30]) + 'L' + apt([sh0[0] - u[0] * 30, sh0[1] - u[1] * 30]) + 'Z';
    return '<defs><linearGradient id="t-met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe6ef"/><stop offset=".5" stop-color="#a9b6c6"/><stop offset="1" stop-color="#7c8a9b"/></linearGradient></defs>' +
      '<path d="' + shD + '" fill="url(#t-met)" opacity=".55" stroke="#7c8a9b" stroke-width="2" stroke-dasharray="8 6"/>' +
      '<path d="' + tipD + '" fill="url(#t-met)" stroke="#5f6d7e" stroke-width="2.5"/>';
  })();
  var aOpenD = (function () { // phần thành trong ống Schlemm + vùng bè cạnh ống đã bị mở: tiền phòng thông thẳng vào lòng ống
    var t0 = AG.scL[0], t1 = AG.scL[1], d = 'M' + apt(at2(t0, -6)), i;
    for (i = 1; i <= 12; i++) { var t = t0 + (t1 - t0) * i / 12; d += 'L' + apt(at2(t, -6)); }
    for (i = 12; i >= 0; i--) { var t2 = t0 + (t1 - t0) * i / 12; d += 'L' + apt(at2(t2, AG.scd + (i % 2 ? 4 : -2))); }
    return d + 'Z';
  })();
  function flapA(t, s) { var b = at2(t, AG.th(t) * .7), e = at2(t + s * .04, -26), c = at2(t + s * .01, -6); return '<path d="M' + apt(b) + 'Q' + apt(c) + ' ' + apt(e) + '" stroke="#c79a74" stroke-width="11" stroke-linecap="round" fill="none" opacity=".85"/>'; }
  function arrow(pts, id) { var d = A.crs(pts.concat([pts[pts.length - 1]])), q = pts[pts.length - 1], p = pts[pts.length - 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    var h1 = [q[0] - Math.cos(a - .5) * 22, q[1] - Math.sin(a - .5) * 22], h2 = [q[0] - Math.cos(a + .5) * 22, q[1] - Math.sin(a + .5) * 22];
    return '<g' + (id ? ' id="' + id + '"' : '') + '><path d="' + d + '" stroke="#2f7fd9" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M' + apt(h1) + 'L' + apt(q) + 'L' + apt(h2) + '" stroke="#2f7fd9" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'; }
  var cc1 = at2(.5, AG.scd + 14), cc2 = at2(.72, AG.scd + 14);
  var aTop =
    '<g id="aOpen" opacity="0"><path d="' + aOpenD + '" fill="#d3e6f4"/>' + flapA(AG.scL[0] - .02, -1) + flapA(AG.scL[1] + .02, 1) + '</g>' +
    '<g id="aHook" opacity="0">' + ah + '</g>' +
    '<g id="aFlow" opacity="0">' + arrow([[1150, 540], [930, 500], [at2(.6, 20)[0], at2(.6, 20)[1]], [at2(.6, AG.scd - 4)[0], at2(.6, AG.scd - 4)[1]]]) +
      arrow([cc1, at2(.46, AG.scd + 110), at2(.34, AG.scd + 150)]) + arrow([cc2, at2(.74, AG.scd + 120), at2(.68, AG.scd + 190)]) + '</g>' +
    '<g id="aLabI" opacity="0">' + lead(at2(.62, AG.scd + 12), [560, 190]) + label(560, 172, 'Ống Schlemm', { a: 'middle', s: 40, c: '#3d5f8c' }) +
      lead(at2(.3, AG.th(.3) * .5), [1010, 300]) + label(1020, 312, 'Vùng bè', { s: 40, c: '#7a4c33' }) + label(1040, 560, 'Tiền phòng', { a: 'middle', s: 40, c: '#2c5f8c' }) + '</g>' +
    '<g id="aLab" opacity="0">' + label(1150, 170, 'Giác mạc', { a: 'middle', s: 34 }) +
      lead(at2(0, -4), [1090, 330]) + label(1100, 338, 'Đường Schwalbe', { s: 32 }) +
      lead(at2(.35, AG.th(.35) * .5), [1040, 440]) + label(1050, 448, 'Vùng bè (đã mở)', { s: 32, c: '#7a4c33' }) +
      lead(at2(.62, AG.scd + 10), [560, 230]) + label(550, 238, 'Ống Schlemm', { a: 'end', s: 32, c: '#3d5f8c' }) +
      lead(at2(.36, AG.scd + 150), [600, 110]) + label(590, 118, 'Kênh góp', { a: 'end', s: 32, c: '#3d5f8c' }) +
      lead(at2(1.03, -8), [470, 470]) + label(460, 478, 'Cựa củng mạc', { a: 'end', s: 30 }) +
      label(1120, 590, 'Tiền phòng', { a: 'middle', s: 34, c: '#2c5f8c' }) + label(1200, 700, 'Mống mắt', { a: 'middle', s: 30, c: '#ffffff', h: '#2a5d97', hw: 3 }) + '</g>' +
    '<g id="aLab2" opacity="0">' + label(960, 800, 'Thủy dịch: tiền phòng ⇒ ống Schlemm ⇒ kênh góp', { a: 'middle', s: 30, c: '#1e6b3a' }) + '</g>';

  /* ================= kịch bản ================= */
  var HOOK = { g: 'moc', img: 'p-hook', n: 'Móc mở vùng bè MANI · MTH-S', code: 'Thân móc 20 mm · tổng chiều dài 121 mm · đưa qua được đường rạch cổng bên từ 1 mm' };
  function hookKf() { // móc qua đường mổ chính, sang góc tiền phòng phía đối diện (4 giờ), quét tới 2 giờ, quay lại, quét tới 6 giờ (nhìn thẳng: đầu móc khuất sau vùng rìa)
    function A2(c) { return at(c, RANG); } var k = [[0, M_out[0], M_out[1], MD, 0], [.1, inward(M, MD + 180, 60)[0], inward(M, MD + 180, 60)[1], MD, 1], [.24, A2(TGT)[0], A2(TGT)[1], angTo(M, A2(TGT)), 1]], i;
    for (i = 1; i <= 8; i++) { var c = TGT - 2 * i / 8, p = A2(c); k.push([.24 + .26 * i / 8, p[0], p[1], angTo(M, p), 1]); }
    var b = at(TGT, RANG - 30); k.push([.56, b[0], b[1], angTo(M, b), 1]);
    for (i = 0; i <= 8; i++) { var c2 = TGT + 2 * i / 8, p2 = A2(c2); k.push([.6 + .26 * i / 8, p2[0], p2[1], angTo(M, p2), 1]); }
    k.push([.94, inward(M, MD + 180, 40)[0], inward(M, MD + 180, 40)[1], MD, 1], [1, M_out[0], M_out[1], MD, 0]);
    return k;
  }
  var tr = {
    id: 'trab', ck: 'mat', title: 'Mở bè từ phía trong', short: 'Mở bè từ phía trong · Móc mở vùng bè',
    qd: 'Quy trình kỹ thuật Bộ Y tế · QĐ 3517/QĐ-BYT · số 164',
    ids: ['m9-168'], main: 'm9-168',
    src: 'Định nghĩa, chuẩn bị, bước, thiết bị, thuốc: QĐ 3517/QĐ-BYT ngày 12/11/2025 (Hướng dẫn quy trình kỹ thuật về Mắt, tập 1, quy trình 164 "Mở bè từ phía trong"). Sản phẩm MANI: catalogue Móc mở vùng bè MANI S0017 (VN), catalogue dao phẫu thuật nhãn khoa MMH 11/2025, MANI Ophthalmic Academy Tập 5. Giải phẫu góc tiền phòng: EyeWiki (AAO) "Trabecular Meshwork", "Schlemm Canal"; kỹ thuật: Tanito M., Clinical Ophthalmology 2018 (microhook ab interno trabeculotomy).',
    pace: 1.1,
    views: { eyeFront: { pup: PUP0, under: fUnder, top: fTop }, gonio: { top: gTop, noFrame: true }, angle: { top: aTop } },
    insetViews: ['angle'],
    kit: [
      { k: 'hook', n: 'Dụng cụ mở bè: dao mở bè (Kahook Dual Blade hoặc Tanito microhook)', mani: { g: 'moc', n: 'Móc mở vùng bè MANI · MTH-S', thumb: 't-hook' } },
      { k: 'msl', n: 'Keratome (đường mổ chính, bước 6.1)', mani: { g: 'dao', n: 'Dao rạch MSL', thumb: 'p-msl' } },
      { k: 'mst', n: 'Dao 15', mani: { g: 'dao', n: 'Dao thẳng MST15 (15°)', thumb: 'p-mst' } },
      { k: 'mvr', n: 'Dao chọc củng mạc', mani: { g: 'dao', n: 'Dao MVR', thumb: 'p-mvr' } },
      { k: 'chi', n: 'Chỉ phẫu thuật các loại (4/0, 10/0, …)', mani: { g: 'chi', n: 'Chỉ 10-0 Nylon 1406 · 2002', thumb: 's-nylon' } },
      { k: 'micro', grp: 'tb', icon: 'micro', n: 'Sinh hiển vi phẫu thuật' },
      { k: 'gl', grp: 'tb', icon: 'lens', n: 'Kính soi góc tiền phòng dùng trong phẫu thuật' },
      { k: 'fnn', grp: 'vp', icon: 'forceps', n: 'Forcep nội nhãn, bộ mổ vi phẫu' },
      { k: 'dmb', grp: 'vp', icon: 'knife', n: 'Dụng cụ mở bè khác (tùy kỹ thuật)', d: 'Hệ thống Trabectome · dao mở góc (Swan) · dây dẫn sáng microcatheter (GATT) hoặc chỉ polypropylene 5-0 · TRAB™360' },
      { k: 'spec', grp: 'vp', icon: 'speculum', n: 'Vành mi', d: 'mục 5.4' },
      { k: 'ovd', grp: 'vt', icon: 'ovd', n: 'Chất nhầy' },
      { k: 'syr', grp: 'vt', icon: 'syringe', n: 'Bơm tiêm các loại' },
      { k: 'glv', grp: 'vt', icon: 'gloves', n: 'Găng tay vô trùng · găng tay sạch (găng khám)' },
      { k: 'gauze', grp: 'vt', icon: 'gauze', n: 'Tăm bông, bông gạc vô trùng' },
      { k: 'tape', grp: 'vt', icon: 'tape', n: 'Băng dính' },
      { k: 'codt', grp: 'th', icon: 'drop', n: 'Co đồng tử' },
      { k: 'sat', grp: 'th', icon: 'drop', n: 'Dung dịch sát trùng (povidone-iodine, cồn)' },
      { k: 'te', grp: 'th', icon: 'drop', n: 'Thuốc tê tại chỗ' },
      { k: 'bss', grp: 'th', icon: 'drop', n: 'Dung dịch truyền đẳng trương' },
      { k: 'ks', grp: 'th', icon: 'drop', n: 'Kháng sinh, chống viêm' }
    ],
    steps: [
      { label: 'Chuẩn bị người bệnh', no: '5.4', q: 'Người bệnh được dùng thuốc hạ nhãn áp trước mổ (thuốc tra, thuốc uống) và tra thuốc co đồng tử pilocarpin 1-2% trước phẫu thuật 30 phút.',
        use: ['codt', 'te', 'sat', 'glv'],
        shots: [
          { view: 'eyeFront', cam: [160, 10, 1280, 720], dur: 5600, cap: 'Tra thuốc co đồng tử pilocarpin 1-2% trước phẫu thuật 30 phút: đồng tử co nhỏ, mống mắt căng ra, góc tiền phòng mở rộng hơn khi soi góc.',
            fx: [{ id: 'lidU', k: 'tf', from: LU0, to: LU0, c: C }, { id: 'lidL', k: 'tf', from: LL0, to: LL0, c: C }, { id: 'a-pupil', k: 'attr', attr: 'r', from: PUP0, to: PUP, t: [.15, .85] }] },
          { cam: [160, 10, 1280, 720], dur: 8200, cap: 'Tư thế người bệnh: nghiêng đầu người bệnh hoặc cố định mắt về phía mũi, có thể kết hợp nghiêng sinh hiển vi phẫu thuật về phía đối diện sao cho mặt phẳng mống mắt nghiêng so với phẫu thuật viên 30-45 độ. Sát khuẩn mắt được phẫu thuật, trải săng vô khuẩn, dán mi, đặt vành mi.',
            use: ['spec', 'micro'],
            fx: [{ id: 'ttilt', k: 'fade', t: [.02, .14] }, { id: 'drpU', k: 'fade', t: [.04, .22] }, { id: 'drpL', k: 'fade', t: [.04, .22] }, { id: 'lshU', k: 'fade', from: .85, to: .12, t: [.06, .22] }, { id: 'lshL', k: 'fade', from: .85, to: .12, t: [.06, .22] },
              { id: 'speU', k: 'fade', t: [.26, .4] }, { id: 'speL', k: 'fade', t: [.26, .4] }, { id: 'speS', k: 'fade', t: [.26, .4] },
              { id: 'lidU', k: 'tf', from: LU0, to: L1, c: C, t: [.44, .86] }, { id: 'lidL', k: 'tf', from: LL0, to: L1, c: C, t: [.44, .86] }, { id: 'ttiltO', k: 'fade', from: 1, to: 0, t: [.9, 1] }] }
        ] },
      { label: 'Đường mổ chính, đường mổ phụ, bơm nhầy', no: '6.1', q: 'Mở vào tiền phòng đường mổ chính (keratome) phía thái dương, đường mổ phụ vuông góc với đường mổ chính (dao 15 độ). Bơm nhầy tiền phòng, có thể kết hợp thuốc co đồng tử (nếu có).',
        use: ['msl', 'micro'],
        mani: { g: 'dao', img: 'p-msl', n: 'Dao rạch MSL · đường mổ chính', code: 'Bề rộng lưỡi ghi trong mã (MSL22 = 2,2 mm)' },
        shots: [
          { cam: [420, 190, 640, 360], dur: 5600, cap: 'Mở vào tiền phòng đường mổ chính (keratome) phía thái dương.',
            tools: [{ img: 'p-msl', w: 560, kf: [[0, M_out[0], M_out[1], MD, 0], [.18, M_out[0] + 220 * Math.cos(MD * R), M_out[1] + 220 * Math.sin(MD * R), MD, 1], [.42, M[0], M[1], MD, 1], [.72, M_in[0], M_in[1], MD, 1], [.86, M[0] - 30, M[1] - 18, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'tmx', k: 'fade', t: [.42, .66] }] },
          { cam: [380, 420, 640, 360], dur: 5600, cap: 'Đường mổ phụ vuông góc với đường mổ chính (dao 15 độ).',
            use: ['mst'], mani: { g: 'dao', img: 'p-mst', n: 'Dao thẳng MST15 · đường mổ phụ', code: 'MST15MK có vạch 1,0 và 1,2 mm trên lưỡi' },
            tools: [{ img: 'p-mst', w: 520, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.2, SP[0] - 140 * Math.cos(SD * R), SP[1] - 140 * Math.sin(SD * R), SD, 1], [.45, SP[0], SP[1], SD, 1], [.66, SP_in[0], SP_in[1], SD, 1], [.84, SP[0], SP[1], SD, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'tsx', k: 'fade', t: [.44, .64] }] },
          { cam: [300, 70, 1000, 562], dur: 6000, cap: 'Bơm nhầy tiền phòng: chất nhầy giữ tiền phòng sâu và ổn định trong suốt thao tác ở góc tiền phòng.',
            use: ['ovd', 'syr'],
            tools: [{ inst: 'ovd', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0] - 40, M[1] - 24, MD, 1], [.38, 770, 452, MD, 1], [.82, 774, 456, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'tovd', k: 'fade', t: [.34, .4] }, { id: 'tovdc', k: 'attr', attr: 'r', from: 6, to: 168, t: [.36, .86] }, { id: 'tovdc', k: 'attr', attr: 'cx', from: 770, to: 800, t: [.36, .86] }, { id: 'tovdc', k: 'attr', attr: 'cy', from: 452, to: 470, t: [.36, .86] },
              { id: 'tovdc', k: 'attr', attr: 'stroke-opacity', from: .9, to: .3, t: [.8, 1] }, { id: 'tinl', k: 'fade', t: [.86, 1] }] }
        ] },
      { label: 'Phủ nhầy giác mạc, đặt kính soi góc', no: '6.2', q: 'Phủ nhầy bề mặt giác mạc, đặt kính soi góc.',
        use: ['gl', 'ovd', 'micro'],
        shots: [
          { view: 'eyeFront', cam: [160, 10, 1280, 720], dur: 6400, cap: 'Phủ nhầy bề mặt giác mạc, đặt kính soi góc lên giác mạc. Qua kính soi góc nhìn thấy trực tiếp góc tiền phòng phía đối diện (phía mũi).',
            fx: [{ id: 'tinl', k: 'fade', from: 1, to: 0, t: [0, .12] }, { id: 'tfilm', k: 'fade', to: .35, t: [.06, .3] }, { id: 'tlens', k: 'fade', t: [.3, .42] }, { id: 'tlens', k: 'tf', from: [420, -380, 0, 1, 1], to: [0, 0, 0, 1, 1], t: [.3, .72] }] },
          { view: 'gonio', cam: [0, 0, 1600, 900], dur: 7400, cap: 'Góc tiền phòng qua kính soi góc: đường Schwalbe, vùng bè (ống Schlemm nằm ngay phía sau vùng bè), cựa củng mạc, dải thể mi và chân mống mắt.',
            fx: [{ id: 'glab', k: 'fade', t: [.1, .3] }] }
        ] },
      { label: 'Mở vùng bè bằng móc', no: '6.3', q: 'Mở bè cũng có thể dùng một trong các dụng cụ như: hệ thống Trabectome hoặc dao Kahook Dual Blade, dao Tanito microhook hoặc dao chọc củng mạc, kim 26G bẻ cong, …Đưa dụng cụ vào tiền phòng, cắt vào vị trí ống Schelemm khoảng 120 độ phía đối diện đường mổ chính.',
        use: ['hook', 'gl', 'micro'], mani: HOOK,
        shots: [
          { view: 'eyeFront', cam: [160, 10, 1280, 720], dur: 9000, cap: 'Đưa móc vào tiền phòng, đi ngang trên mống mắt tới góc tiền phòng phía đối diện đường mổ chính. Vùng được rạch khoảng 120 độ, từ 2 giờ tới 6 giờ (nằm sau vùng rìa, nét đứt).',
            fx: [{ id: 'glab', k: 'fade', from: 1, to: 0 }, { id: 'tlens', k: 'fade', from: 1, to: .35, t: [0, .1] }, { id: 'tarc', k: 'fade', t: [.18, .3] }, { id: 'tarcL', k: 'fade', t: [.22, .34] }],
            tools: [{ img: 'p-hook', w: 2850, shadow: false, port: M, kf: hookKf().slice(0, 3).concat([[1, at(TGT, RANG - 24)[0], at(TGT, RANG - 24)[1], angTo(M, at(TGT, RANG - 24)), 1]]) }] },
          { view: 'gonio', cam: [302, 400, 889, 500], dur: 7600, cap: 'Qua kính soi góc: đưa đầu móc tới vùng bè ở giữa vùng cần rạch, xuyên qua vùng bè để đầu móc nằm trong lòng ống Schlemm.',
            inset: { view: 'angle', cam: [240, 100, 1000, 562], label: 'Mặt cắt góc tiền phòng · đầu móc trong ống Schlemm' },
            tools: gTools(0), fx: gFx(0).concat([{ id: 'aLabI', k: 'fade', inset: true, t: [0, .2] }, { id: 'aHook', k: 'fade', inset: true, t: [.6, .85] }]) },
          { cam: [302, 400, 889, 500], dur: 9000, cap: 'Đẩy móc dọc theo vùng bè về một phía: đầu móc đi trước, vùng bè được rạch mở thành một dải, thấy thành ngoài ống Schlemm phía sau.',
            inset: { view: 'angle', cam: [240, 100, 1000, 562], label: 'Mặt cắt góc tiền phòng · vùng bè đã mở vào ống Schlemm' },
            tools: gTools(1), fx: gFx(1).concat([{ id: 'aHook', k: 'fade', inset: true, from: 1, to: 0, t: [.55, .8] }, { id: 'aOpen', k: 'fade', inset: true, t: [.5, .8] }]) },
          { cam: [302, 400, 889, 500], dur: 8400, cap: 'Rút đầu móc khỏi ống Schlemm, xoay móc để đổi hướng đầu móc (vạch đánh dấu trên cán cho biết hướng của đầu móc), đặt lại đầu móc vào ống Schlemm ở điểm giữa.',
            tools: gTools(2), fx: gFx(2) },
          { cam: [302, 400, 889, 500], dur: 9000, cap: 'Đẩy móc về phía còn lại. Tổng cộng mở khoảng 120 độ vùng bè phía đối diện đường mổ chính.',
            tools: gTools(3), fx: gFx(3) },
          { cam: [302, 400, 889, 500], dur: 5600, cap: 'Rút móc ra khỏi tiền phòng. Dải vùng bè đã mở để thủy dịch đi thẳng từ tiền phòng vào ống Schlemm.',
            tools: gTools(4), fx: gFx(4) },
          { view: 'eyeFront', cam: [0, 0, 1600, 900], dur: 13000, drift: false, hero: { img: 'p-hook', img2: 'hook-width', g: 'moc', n: 'Móc mở vùng bè MANI', sub: 'Dao mở bè (Tanito microhook) trong quy trình',
            pts: ['Đầu móc thiết kế riêng của MANI: đầu móc bo cong, giúp nâng đầu móc khỏi thành ngoài ống Schlemm khi di chuyển dọc vùng bè để rạch.', 'Tạo dải rạch đủ rộng: đầu móc có bề rộng nhất định, nên khi đẩy dọc vùng bè sẽ mở ra một dải rạch đủ rộng.', 'Cán cầm to, bề mặt có vân chống trơn; có vạch đánh dấu cho biết hướng của đầu móc; đưa qua được đường rạch cổng bên từ 1 mm.', 'Mặt trong đầu móc được đánh bóng; hai mặt bên được xử lý chống lóa.'],
            code: 'MTH-S · 3 cái/hộp · thân móc 20 mm · tổng chiều dài 121 mm' } }
        ] },
      { label: 'Rửa nhầy, tái tạo tiền phòng', no: '6.4', q: 'Rửa nhầy, bơm phù giác mạc tái tạo tiền phòng. Có thể khâu giác mạc 1 mũi không tiêu (10/0). Kết thúc phẫu thuật cần giữ cho áp lực nội nhãn đủ cao để hạn chế xuất huyết tiền phòng.',
        use: ['bss', 'syr', 'chi'],
        mani: { g: 'chi', img: 's-nylon', n: 'Chỉ 10-0 Nylon MANI', code: 'Khâu giác mạc 1 mũi khi cần' },
        shots: [
          { view: 'eyeFront', cam: [160, 10, 1280, 720], dur: 8000, cap: 'Rửa sạch chất nhầy, bơm phù mép đường mổ để đường mổ tự kín; giữ áp lực nội nhãn đủ cao khi kết thúc để hạn chế xuất huyết tiền phòng từ ống Schlemm.',
            tools: [{ inst: 'cannula', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.12, M[0] + 6, M[1] + 2, MD, 1], [.22, 780, 460, MD, 1], [.38, 800, 470, MD + 6, 1], [.46, M[0] + 6, M[1] + 2, MD + 18, 1], [.56, M[0] + 6, M[1] + 2, MD + 18, 1], [.64, M_out[0], M_out[1], MD, 0], [1, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'cannula', w: 760, port: SP, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.62, SP_out[0], SP_out[1], SD, 0], [.72, SP[0] + 4, SP[1] - 6, SD - 14, 1], [.86, SP[0] + 4, SP[1] - 6, SD - 14, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'tlens', k: 'fade', from: .35, to: 0, t: [0, .08] }, { id: 'tfilm', k: 'fade', from: .35, to: 0, t: [0, .1] }, { id: 'tovd', k: 'fade', from: 1, to: 0, t: [.12, .4] }, { id: 'tarcL', k: 'fade', from: 1, to: 0, t: [0, .1] },
              { id: 'thyd', k: 'fade', to: .55, t: [.46, .58] }, { id: 'thyd2', k: 'fade', to: .5, t: [.72, .84] }] }
        ] },
      { label: 'Tra mỡ kháng sinh, băng mắt', no: '6.5', q: 'Tra mỡ kháng sinh, băng mắt.',
        use: ['ks', 'gauze', 'tape'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 5600, fx: [{ id: 'speU', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speL', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speS', k: 'fade', from: 1, to: 0, t: [.1, .4] },
            { id: 'drpU', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'drpL', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'lshU', k: 'fade', from: .12, to: .85, t: [.3, .55] }, { id: 'lshL', k: 'fade', from: .12, to: .85, t: [.3, .55] },
            { id: 'tarc', k: 'fade', from: 1, to: 0, t: [.2, .4] },
            { id: 'lidU', k: 'tf', from: L1, to: LU0, c: C, t: [.4, .9] }, { id: 'lidL', k: 'tf', from: L1, to: LL0, c: C, t: [.4, .9] }] }
        ] },
      { label: 'Kết quả: thủy dịch thoát qua ống Schlemm', no: '1', q: 'Mở bè từ phía trong là kỹ thuật làm hạ nhãn áp bằng cách tăng thoát thủy dịch qua đường mở vùng bè từ phía tiền phòng. Kỹ thuật nhằm tạo kết nối trực tiếp từ tiền phòng đến thành ngoài của ống Schlemm và các kênh thu nhận thủy dịch.',
        use: [],
        shots: [
          { view: 'angle', cam: [-100, 60, 1500, 844], dur: 9000, cap: 'Sau mở vùng bè: tiền phòng thông thẳng vào lòng ống Schlemm, thủy dịch đi qua thành ngoài ống Schlemm ra các kênh góp. Theo dõi nhãn áp sau mổ; xuất huyết tiền phòng nhẹ thường tự tiêu.',
            fx: [{ id: 'aOpen', k: 'fade', from: 1, to: 1 }, { id: 'aLab', k: 'fade', t: [0, .15] }, { id: 'aFlow', k: 'fade', t: [.15, .35] }, { id: 'aLab2', k: 'fade', t: [.35, .55] }] }
        ] }
    ]
  };

  window.STORIES = window.STORIES || {}; window.STORY_OF = window.STORY_OF || {};
  window.STORIES.trab = tr; tr.ids.forEach(function (id) { window.STORY_OF[id] = 'trab'; });
})();
