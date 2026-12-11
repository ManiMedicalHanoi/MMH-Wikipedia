/* MMH Wikipedia v2.0 — kịch bản minh họa thủ thuật (dùng với cine.js).
   NGUYÊN TẮC: các bước, tên dụng cụ, thiết bị lấy NGUYÊN VĂN quy trình kỹ thuật Bộ Y tế (data/qtkt-*.js);
   thông tin sản phẩm MANI lấy từ MMH Library (catalogue dao MMH 11/2025, catalogue chỉ khâu, series đào tạo MANI Ophthalmic Academy Tập 2).
   Toạ độ theo khung 1600 × 900 của anat.js (nhãn cầu chính diện: tâm 800,470 · vùng rìa r 172 · 1 mm ≈ 30). */
(function () {
  'use strict';
  var A = window.ANAT, pol = A.pol, f = A.f;
  var C = [800, 470], LIMB = 172;
  function at(clock, r) { return pol(C[0], C[1], r == null ? LIMB : r, clock * 30 - 90); }
  function arcD(r, a0, a1) { return A.arc(C[0], C[1], r, a0, a1); }
  function wedge(r, a0, a1) { var p = pol(C[0], C[1], r, a0), q = pol(C[0], C[1], r, a1); return 'M' + C[0] + ' ' + C[1] + 'L' + f(p[0]) + ' ' + f(p[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f(q[0]) + ' ' + f(q[1]) + 'Z'; }

  /* ================= PHACO (QĐ 3517/QĐ-BYT · quy trình số 185) ================= */
  var M = at(10), MD = 30;         // đường rạch chính 10 giờ, hướng dao vào tâm 30°
  var SP = at(1), SD = 120;        // đường phụ 1 giờ (vuông góc đường rạch chính), hướng 120°
  var PUP = 116, RHX = 87;         // đồng tử giãn ~7,7 mm · xé bao đường kính ~5,8 mm (QTKT 5,5–6 mm)
  function inward(p, deg, d) { return [p[0] + d * Math.cos(deg * Math.PI / 180), p[1] + d * Math.sin(deg * Math.PI / 180)]; }
  var M_out = inward(M, MD + 180, 420), M_in = inward(M, MD, 64);
  var SP_out = inward(SP, SD + 180, 380), SP_in = inward(SP, SD, 30);
  // điểm quanh vòng xé bao (cho kim xé bao đi theo)
  var rh = []; for (var i = 0; i <= 12; i++) { var q = pol(C[0], C[1], RHX, -100 + i * 30); rh.push(q); }

  /* ---------- mi mắt + vành mi + miếng dán mi ---------- */
  var LU = [[450, 470], [560, 120], [1040, 120], [1150, 470]], LL = [[450, 470], [560, 830], [1040, 830], [1150, 470]];
  function bz(P, t) { var u = 1 - t; return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]; }
  function bn(P, t, up) { var a = bz(P, Math.max(0, t - .004)), b = bz(P, Math.min(1, t + .004)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L]; if ((up && n[1] > 0) || (!up && n[1] < 0)) n = [-n[0], -n[1]]; return n; }
  function off(P, t, d, up) { var p = bz(P, t), n = bn(P, t, up); return [p[0] + n[0] * d, p[1] + n[1] * d]; }
  function polyOff(P, t0, t1, d, up, n) { var s = ''; for (var i = 0; i <= n; i++) { var p = off(P, t0 + (t1 - t0) * i / n, d, up); s += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); } return s; }
  function cub(P) { return 'C' + P[1][0] + ' ' + P[1][1] + ' ' + P[2][0] + ' ' + P[2][1] + ' ' + P[3][0] + ' ' + P[3][1]; }
  function lid(P, up) {
    var skin = up ? 'M-400 -2600 H2000 V470 H1150 C1040 120 560 120 450 470 H-400 Z' : 'M-400 3400 H2000 V470 H1150 C1040 830 560 830 450 470 H-400 Z';
    var mg = 'M450 470 ' + cub(P), g = '';
    g += '<path d="' + mg + '" stroke="#5b3a2e" stroke-width="34" stroke-opacity=".1" fill="none"/><path d="' + mg + '" stroke="#5b3a2e" stroke-width="14" stroke-opacity=".14" fill="none"/>';
    g += '<path d="' + skin + '" fill="url(#p-skin' + (up ? 'U' : 'L') + ')"/>';
    g += '<path d="' + mg + '" stroke="#d6968a" stroke-width="11" fill="none"/><path d="' + polyOff(P, .02, .98, 3.5, up, 40) + '" stroke="#b97a6e" stroke-width="1.6" fill="none" opacity=".7"/>';
    var la = ''; for (var i = 0; i < 34; i++) { var t = .07 + i * .86 / 33, p0 = off(P, t, 7, up), n = bn(P, t, up), L = up ? 30 + (i % 3) * 5 : 18 + (i % 3) * 4, side = (t - .5) * 34; la += '<path d="M' + f(p0[0]) + ' ' + f(p0[1]) + 'q' + f(n[0] * L * .5 + side * .3) + ' ' + f(n[1] * L * .5) + ' ' + f(n[0] * L + side) + ' ' + f(n[1] * L + (up ? 6 : -4)) + '"/>'; }
    g += '<g id="lsh' + (up ? 'U' : 'L') + '" stroke="#3b2a24" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85">' + la + '</g>';
    g += '<path id="drp' + (up ? 'U' : 'L') + '" d="' + skin.replace(/V470 H1150 C1040 (120|830) 560 (120|830) 450 470/, function () { return 'V470 H1150 C' + (up ? '1040 112 560 112' : '1040 838 560 838') + ' 450 470'; }) + '" fill="url(#p-drape)" opacity="0"/>';
    return g;
  }
  function blade(P, up) {
    var t0 = .26, t1 = .74, inner = polyOff(P, t0, t1, -9, up, 24), outer = polyOff(P, t1, t0, 22, up, 24).replace('M', 'L');
    var a0 = off(P, t0, 22, up), spring = [300, up ? 452 : 488];
    var arm = 'M' + f(a0[0]) + ' ' + f(a0[1]) + 'C' + f(a0[0] - 120) + ' ' + f(a0[1] + (up ? 30 : -30)) + ' ' + f(spring[0] + 90) + ' ' + spring[1] + ' ' + spring[0] + ' ' + spring[1];
    var d = inner + outer + 'Z ' + arm;
    return '<path d="' + d + '" stroke="#8a96a3" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="' + d + '" stroke="url(#i-metal)" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="' + inner + '" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".7"/>';
  }
  var lids =
    '<defs><linearGradient id="p-skinU" gradientUnits="userSpaceOnUse" x1="0" y1="-200" x2="0" y2="470"><stop offset="0" stop-color="#e9c2a9"/><stop offset=".72" stop-color="#efcfbb"/><stop offset="1" stop-color="#d9a18a"/></linearGradient>' +
    '<linearGradient id="p-skinL" gradientUnits="userSpaceOnUse" x1="0" y1="1100" x2="0" y2="470"><stop offset="0" stop-color="#e6bea5"/><stop offset=".72" stop-color="#eecdb8"/><stop offset="1" stop-color="#d79f89"/></linearGradient>' +
    '<linearGradient id="p-drape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f1f7" stop-opacity=".82"/><stop offset=".5" stop-color="#f7fbfe" stop-opacity=".7"/><stop offset="1" stop-color="#dbe6ef" stop-opacity=".85"/></linearGradient></defs>' +
    // cục lệ ở góc trong
    '<ellipse cx="1128" cy="470" rx="22" ry="28" fill="#e4a09c"/><path d="M1104 446 Q1092 470 1104 494" stroke="#d58e8a" stroke-width="5" fill="none"/>' +
    '<g id="lidU">' + lid(LU, true) + '<g id="speU" opacity="0">' + blade(LU, true) + '</g></g>' +
    '<g id="lidL">' + lid(LL, false) + '<g id="speL" opacity="0">' + blade(LL, false) + '</g></g>' +
    '<g id="speS" opacity="0"><circle cx="292" cy="470" r="26" fill="none" stroke="#8a96a3" stroke-width="9"/><circle cx="292" cy="470" r="26" fill="none" stroke="url(#i-metal)" stroke-width="7"/><circle cx="292" cy="470" r="14" fill="none" stroke="url(#i-metal)" stroke-width="5"/></g>';
  var LID_U0 = [0, 0, 0, 1, .6], LID_L0 = [0, 0, 0, 1, .78], LID_1 = [0, 0, 0, 1, 1];

  /* ---------- thủy tinh thể đục, bao, chất nhầy, TTT nhân tạo (lớp dưới giác mạc) ---------- */
  var nuc = '<circle id="nqb" cx="800" cy="470" r="80" fill="url(#p-nuc)"/>' + [0, 1, 2, 3].map(function (k) { return '<path id="nq' + k + '" d="' + wedge(80, -90 + k * 90, k * 90) + '" fill="url(#p-nuc)" stroke="#c8913c" stroke-width="1.5" stroke-opacity="0"/>'; }).join('');
  function hapt(a0) { // càng chữ C: từ mép quang học ôm theo túi bao (r ≤ 140)
    var pts = [[90, -34], [112, -14], [129, 14], [138, 48], [138, 82], [130, 108]].map(function (q) { return pol(C[0], C[1], q[0], q[1] + a0); });
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length; i++) { var p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)]; d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]); }
    return d;
  }
  var H1 = hapt(0), H2 = hapt(180);
  var flapA = pol(C[0], C[1], RHX, -100), flapB = pol(C[0], C[1], RHX, -130), flapC = pol(C[0], C[1], RHX - 46, -110), flapQ1 = pol(C[0], C[1], RHX - 22, -126), flapQ2 = pol(C[0], C[1], RHX - 16, -98);
  var under =
    '<defs><radialGradient id="p-nuc" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9a24a"/><stop offset=".6" stop-color="#e7c27a"/><stop offset="1" stop-color="#efd9a6"/></radialGradient>' +
    '<radialGradient id="p-cort" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#f3ecd8" stop-opacity=".2"/><stop offset=".8" stop-color="#efe6cc" stop-opacity=".85"/><stop offset="1" stop-color="#e5dcc0" stop-opacity=".95"/></radialGradient>' +
    '<radialGradient id="p-iol" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".7" stop-color="#dce9f6" stop-opacity=".12"/><stop offset="1" stop-color="#b9cfe6" stop-opacity=".35"/></radialGradient>' +
    '<radialGradient id="p-ovd" cx=".45" cy=".42" r=".55"><stop offset="0" stop-color="#eef8ff" stop-opacity=".2"/><stop offset=".72" stop-color="#bfe1f8" stop-opacity=".42"/><stop offset="1" stop-color="#86c3ec" stop-opacity=".62"/></radialGradient>' +
    '<clipPath id="p-pcl"><circle cx="800" cy="470" r="' + (PUP - 2) + '"/></clipPath></defs>' +
    '<circle id="cort" cx="800" cy="470" r="' + PUP + '" fill="url(#p-cort)"/>' +
    '<g id="nuc">' + nuc + '<path id="ng1" d="M800 392 L800 548" stroke="#b37a2a" stroke-width="7" stroke-linecap="round" fill="none" opacity="0"/><path id="ng2" d="M722 470 L878 470" stroke="#b37a2a" stroke-width="7" stroke-linecap="round" fill="none" opacity="0"/></g>' +
    // bao trước: đĩa bao bị xé + vạt bao lật theo mép xé
    '<g id="disc" opacity="0"><g id="disc2"><circle cx="800" cy="470" r="' + RHX + '" fill="#ffffff" fill-opacity=".2"/>' +
      '<g stroke="#ffffff" stroke-opacity=".45" stroke-width="1.4" fill="none"><path d="M752 430 Q790 446 832 432"/><path d="M748 492 Q792 508 846 494"/><path d="M770 460 Q806 470 840 462"/></g>' +
      '<g id="flp"><path d="M' + f(flapB[0]) + ' ' + f(flapB[1]) + 'Q' + f(flapQ1[0]) + ' ' + f(flapQ1[1]) + ' ' + f(flapC[0]) + ' ' + f(flapC[1]) + 'Q' + f(flapQ2[0]) + ' ' + f(flapQ2[1]) + ' ' + f(flapA[0]) + ' ' + f(flapA[1]) + 'Z" fill="#ffffff" fill-opacity=".7" stroke="#ffffff" stroke-width="2"/>' +
      '<path d="M' + f(flapB[0]) + ' ' + f(flapB[1]) + 'L' + f(flapA[0]) + ' ' + f(flapA[1]) + '" stroke="#c7b07e" stroke-width="1.8"/></g></g></g>' +
    '<path id="rhxs" d="' + arcD(RHX - 3, -100, 259) + '" stroke="#7a5a2a" stroke-width="1.8" stroke-opacity=".5" fill="none" opacity="0"/>' +
    '<path id="rhx" d="' + arcD(RHX, -100, 259) + '" stroke="#ffffff" stroke-width="3.5" fill="none" opacity="0" stroke-linecap="round"/>' +
    '<circle id="hydw" cx="800" cy="470" r="70" fill="none" stroke="#bfe0ff" stroke-width="6" opacity="0"/>' +
    // xích đạo túi bao (sau mống mắt) — chỉ hiện khi đặt TTT
    '<circle id="bag" cx="800" cy="470" r="142" fill="none" stroke="#c2d4e6" stroke-width="2.4" stroke-dasharray="5 7" opacity="0"/>' +
    // TTT nhân tạo: phần càng ngoài đồng tử nằm sau mống mắt (nét đứt mờ)
    '<g id="iol" opacity="0"><g opacity=".5" stroke="#8fb0d0" stroke-width="3.2" fill="none" stroke-dasharray="7 6" stroke-linecap="round"><path d="' + H1 + '"/><path d="' + H2 + '"/></g>' +
      '<g clip-path="url(#p-pcl)" stroke="#9fbad6" stroke-width="4.2" fill="none" stroke-linecap="round"><path d="' + H1 + '"/><path d="' + H2 + '"/></g>' +
      '<circle cx="800" cy="470" r="90" fill="url(#p-iol)" stroke="#a9c4de" stroke-width="2.5"/><path d="' + arcD(78, 200, 260) + '" stroke="#fff" stroke-width="6" fill="none" opacity=".9" stroke-linecap="round"/></g>' +
    // chất nhầy: khối gel loang ra từ đầu kim
    '<g id="ovd" opacity="0"><circle id="ovdc" cx="770" cy="452" r="6" fill="url(#p-ovd)" stroke="#7cb9e5" stroke-width="3" stroke-opacity=".9"/><path id="ovdh" d="' + arcD(152, 196, 246) + '" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0"/></g>';

  /* ---------- khâu mép mổ: kim cong 3/8 vòng (1406: dài 6,0 mm ⇒ r ≈ 76) xoay quanh tâm kim ---------- */
  var NR = 76, Po = at(10, 204), Pi = at(10, 142);
  var NL = Math.hypot(Pi[0] - Po[0], Pi[1] - Po[1]), Nm = [(Po[0] + Pi[0]) / 2, (Po[1] + Pi[1]) / 2], Nu = [(Pi[0] - Po[0]) / NL, (Pi[1] - Po[1]) / NL], Nn = [Nu[1], -Nu[0]];
  var Nh = Math.sqrt(NR * NR - NL * NL / 4), O = [Nm[0] + Nn[0] * Nh, Nm[1] + Nn[1] * Nh];
  function ang(p) { return Math.atan2(p[1] - O[1], p[0] - O[0]) * 180 / Math.PI; }
  var aPo = ang(Po), aPi = ang(Pi), dA = ((aPi - aPo) % 360 + 540) % 360 - 180, sg = dA > 0 ? 1 : -1, span = Math.abs(dA);
  function np(a) { return pol(O[0], O[1], NR, a); }
  function nArc(a0, a1) { var p = np(a0), q = np(a1); return 'M' + f(p[0]) + ' ' + f(p[1]) + 'A' + NR + ' ' + NR + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' ' + (a1 > a0 ? 1 : 0) + ' ' + f(q[0]) + ' ' + f(q[1]); }
  var aT = aPo - sg * 12, aS = aT - sg * 135, aTh = aS - sg * 95;
  function thread() { // sợi chỉ thả lỏng sau đuôi kim (không chạy theo vòng kim)
    var S0 = np(aS), r = aS * Math.PI / 180, out = [Math.cos(r), Math.sin(r)], tb = [sg * Math.sin(r), -sg * Math.cos(r)];
    function q(o, t) { return f(S0[0] + out[0] * o + tb[0] * t) + ' ' + f(S0[1] + out[1] * o + tb[1] * t); }
    return 'M' + f(S0[0]) + ' ' + f(S0[1]) + 'C' + q(30, 40) + ' ' + q(80, 60) + ' ' + q(95, 120) + 'S' + q(70, 230) + ' ' + q(120, 280);
  }
  function holder(a, id) { var g = np(a); return '<g id="' + id + '" transform="translate(' + f(g[0]) + ' ' + f(g[1]) + ') rotate(' + f(a) + ') scale(.4) translate(0 -40)">' + window.INST.tool('holder').svg + '</g>'; }
  var ROT1 = sg * (span + 12 + 46), ROT2 = sg * 120;
  var needle =
    '<g id="ndlA" opacity="0"><g id="ndlX"><g id="ndlR1"><g id="ndlR2">' +
      '<path d="' + thread() + '" stroke="#14181d" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="' + nArc(aS, aT) + '" stroke="#39414b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="' + nArc(aS + sg * 4, aT - sg * 2) + '" stroke="#d2dae2" stroke-width="1.4" fill="none" opacity=".9"/>' +
      holder(aT - sg * 108, 'hld1') + '<g id="hld2w" opacity="0">' + holder(aT - sg * 22, 'hld2') + '</g>' +
    '</g></g></g></g>' +
    '<g id="ncA" opacity="0"><g id="ncB"><path d="' + nArc(Math.min(aPo, aPo + dA), Math.max(aPo, aPo + dA)) + '" stroke="#e9eff5" stroke-width="8" stroke-opacity=".92" fill="none"/></g></g>';
  var top =
    '<path id="tun" d="M' + f(at(10, 172)[0]) + ' ' + f(at(10, 172)[1]) + 'L' + f(at(9.62, 172)[0]) + ' ' + f(at(9.62, 172)[1]) + 'L' + f(at(9.68, 108)[0]) + ' ' + f(at(9.68, 108)[1]) + 'L' + f(at(10.32, 108)[0]) + ' ' + f(at(10.32, 108)[1]) + 'L' + f(at(10.38, 172)[0]) + ' ' + f(at(10.38, 172)[1]) + 'Z" fill="#c9d6e2" opacity="0"/>' +
    '<path id="mainx" d="' + arcD(LIMB, 198, 222) + '" stroke="#5d7690" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="mainx2" d="' + arcD(LIMB - 64, 202, 218) + '" stroke="#7d93a9" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="sidex" d="' + arcD(LIMB, -64, -56) + '" stroke="#5d7690" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="hydr" d="' + arcD(LIMB - 4, 196, 224) + '" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="hydr2" d="' + arcD(LIMB - 3, -66, -54) + '" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>' +
    needle +
    '<path id="sut" d="M' + f(Po[0]) + ' ' + f(Po[1]) + 'L' + f(Pi[0]) + ' ' + f(Pi[1]) + '" stroke="#14181d" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="sutk" opacity="0">' + (function () { var k = at(10.02, 166); return '<circle cx="' + f(k[0]) + '" cy="' + f(k[1]) + '" r="4.5" fill="#14181d"/><path d="M' + f(k[0]) + ' ' + f(k[1]) + 'l-9 -6 M' + f(k[0]) + ' ' + f(k[1]) + 'l-3 -10" stroke="#14181d" stroke-width="1.8" stroke-linecap="round"/>'; })() + '</g>' +
    lids;

  // mặt cắt dọc: túi bao rỗng sau khi hút nhân + TTT nhân tạo nằm trong túi bao
  var bagPath = (function () { var s = '', first = true; function seg(t0, t1) { for (var i = 0; i <= 30; i++) { var t = (t0 + (t1 - t0) * i / 30) * Math.PI / 180, x = 656 + 52 * Math.cos(t), y = 450 + 108 * Math.sin(t); s += (i ? 'L' : 'M') + f(x) + ' ' + f(y); } } seg(-128, 128); return s; })();
  var secLens = '<g id="sbag" opacity="0"><ellipse cx="656" cy="450" rx="53" ry="109" fill="#f2f7fb"/><path d="' + bagPath + '" stroke="#c7b78b" stroke-width="2.4" fill="none"/></g>' +
    '<g id="siol" opacity="0"><path d="M652 394 C653 372 656 356 662 344 M652 506 C653 528 656 544 662 556" stroke="#8fb0d0" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="652" cy="450" rx="12" ry="58" fill="#e4f0fa" fill-opacity=".9" stroke="#8fb0d0" stroke-width="2.4"/><path d="M646 410 Q643 432 644 452" stroke="#fff" stroke-width="3" fill="none"/></g>';
  // mặt cắt giác mạc (khung phụ): đường hầm 2–2,5 mm trong nhu mô
  var LY = A.P.limbus.y, LT = A.P.limbus.th;
  function lp(x, dy) { return f(x) + ' ' + f(LY(x) + dy); }
  var secTop = '<path id="stun" d="M' + lp(560, 2) + ' L' + lp(640, 66) + ' L' + lp(1150, 70) + ' L' + lp(1214, LT(1214) - 2) + '" stroke="#3f5f80" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>' +
    '<g id="sarw" opacity="0" fill="#d9534f">' + [880, 980, 1080].map(function (x) { var y = LY(x) + LT(x) + 70; return '<path d="M' + (x - 9) + ' ' + f(y) + ' L' + x + ' ' + f(y - 34) + ' L' + (x + 9) + ' ' + f(y) + ' Z"/><rect x="' + (x - 3) + '" y="' + f(y) + '" width="6" height="34"/>'; }).join('') +
    '<text x="980" y="' + f(LY(980) + LT(980) + 150) + '" text-anchor="middle" font-family="BVP,system-ui" font-size="34" fill="#b23c38">nhãn áp ép hai mép</text></g>' +
    '<g id="sbr" opacity="0" stroke="#0e1724" stroke-width="3" fill="none"><path d="M' + lp(640, -40) + ' L' + lp(1150, -40) + ' M' + lp(640, -54) + ' L' + lp(640, -26) + ' M' + lp(1150, -54) + ' L' + lp(1150, -26) + '"/>' +
    '<text x="895" y="' + f(LY(895) - 66) + '" text-anchor="middle" font-family="BVP,system-ui" font-size="38" fill="#0e1724" stroke="none">2 – 2,5 mm</text></g>';

  var phaco = {
    id: 'phaco', ck: 'mat', title: 'Phẫu thuật Phaco điều trị đục thể thủy tinh có đặt thể thủy tinh nhân tạo',
    short: 'Phẫu thuật Phaco', qd: 'Quy trình kỹ thuật Bộ Y tế · QĐ 3517/QĐ-BYT · số 185',
    ids: ['m9-191', 'm9-192', 'm9-193', 'm9-195', 'm9-196', 'm9-189', 'm9-190', 'm9-188', 'm9-197', 'm9-198', 'm9-199', 'm9-137'],
    main: 'm9-191',
    src: 'Bước, thiết bị: QĐ 3517/QĐ-BYT (Quy trình kỹ thuật chuyên ngành Mắt, tập 1, quy trình 185). Sản phẩm MANI: catalogue dao phẫu thuật nhãn khoa MMH 11/2025, catalogue chỉ phẫu thuật nhãn khoa MMH 08/2025, series đào tạo MANI Ophthalmic Academy Tập 2.',
    pace: 1.25,
    views: { eyeFront: { pup: PUP, under: under, top: top }, limbus: { top: secTop }, eyeSection: { lens: secLens } },
    insetViews: ['limbus', 'eyeSection'],
    kit: [
      { k: 'msl', n: 'Dao phẫu thuật 2.8 mm hoặc 2.2 mm', mani: { g: 'dao', n: 'Dao rạch MSL (2,2 · 2,4 · 2,8 mm)', thumb: 'p-msl' } },
      { k: 'mst', n: 'Dao 15º', mani: { g: 'dao', n: 'Dao thẳng MST15 (15°)', thumb: 'p-mst' } },
      { k: 'chi', n: 'Chỉ phẫu thuật các loại', mani: { g: 'chi', n: 'Chỉ 10-0 Nylon 1406 · 2002', thumb: 's-nylon' } },
      { k: 'micro', grp: 'tb', icon: 'micro', n: 'Kính hiển vi phẫu thuật' },
      { k: 'phacoM', grp: 'tb', icon: 'phacoM', n: 'Máy phaco', d: 'tay cầm phaco, đầu hút' },
      { k: 'spec', grp: 'vp', icon: 'speculum', n: 'Vành mi' },
      { k: 'scis', grp: 'vp', icon: 'scissors', n: 'Kéo thẳng' },
      { k: 'chop', grp: 'vp', icon: 'chopper', n: 'Chopper' },
      { k: 'hook', grp: 'vp', icon: 'hook', n: 'Hook' },
      { k: 'spat', grp: 'vp', icon: 'spatula', n: 'Spatula' },
      { k: 'cfor', grp: 'vp', icon: 'forceps', n: 'Panh giác mạc' },
      { k: 'tyf', grp: 'vp', icon: 'tying', n: 'Panh kẹp chỉ' },
      { k: 'iolf', grp: 'vp', icon: 'iolf', n: 'Panh đặt TTT nhân tạo' },
      { k: 'hold', grp: 'vp', icon: 'holder', n: 'Kìm kẹp kim' },
      { k: 'van', grp: 'vp', icon: 'vannas', n: 'Kéo vanas' },
      { k: 'capc', grp: 'vp', icon: 'capsc', n: 'Kéo cắt bao' },
      { k: 'rhex', grp: 'vp', icon: 'rhexis', n: 'Panh xé bao' },
      { k: 'k2', grp: 'vp', icon: 'cannula2', n: 'Kim hai nòng', d: 'nếu cần' },
      { k: 'kim', grp: 'vt', icon: 'cannula', n: 'Kim tưới nước' },
      { k: 'ovd', grp: 'vt', icon: 'ovd', n: 'Chất nhầy phẫu thuật' },
      { k: 'iol', grp: 'vt', icon: 'iol', n: 'Thể thủy tinh nhân tạo' },
      { k: 'syr', grp: 'vt', icon: 'syringe', n: 'Bơm tiêm các loại' },
      { k: 'glv', grp: 'vt', icon: 'gloves', n: 'Găng tay vô trùng · găng tay sạch' },
      { k: 'gauze', grp: 'vt', icon: 'gauze', n: 'Tăm bông, bông gạc vô trùng' },
      { k: 'tape', grp: 'vt', icon: 'tape', n: 'Băng dính' },
      { k: 'drape', grp: 'vt', icon: 'drape', n: 'Miếng dán mi mắt' },
      { k: 'sat', grp: 'th', icon: 'drop', n: 'Dung dịch sát trùng' },
      { k: 'gdt', grp: 'th', icon: 'drop', n: 'Thuốc giãn đồng tử' },
      { k: 'te', grp: 'th', icon: 'drop', n: 'Thuốc tê tại chỗ' },
      { k: 'bss', grp: 'th', icon: 'drop', n: 'Dung dịch truyền đẳng trương' },
      { k: 'ks', grp: 'th', icon: 'drop', n: 'Kháng sinh' },
      { k: 'cv', grp: 'th', icon: 'drop', n: 'Chống viêm' }
    ],
    steps: [
      { label: 'Chuẩn bị', no: 'Thuốc', q: 'Sát trùng, tra thuốc giãn đồng tử và thuốc tê tại chỗ.',
        use: ['sat', 'gdt', 'te', 'glv', 'gauze'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 4400, fx: [{ id: 'lidU', k: 'tf', from: LID_U0, to: LID_U0, c: C }, { id: 'lidL', k: 'tf', from: LID_L0, to: LID_L0, c: C },
            { id: 'a-pupil', k: 'attr', attr: 'r', from: 64, to: PUP, t: [.15, .9] }, { id: 'cort', k: 'attr', attr: 'r', from: 64, to: PUP, t: [.15, .9] }] }
        ] },
      { label: 'Bộc lộ nhãn cầu', no: '6.1', q: 'Bộc lộ nhãn cầu, cố định cơ trực (nếu cần).',
        use: ['spec', 'drape', 'micro'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 6000, cap: 'Dán miếng dán mi che lông mi, đặt vành mi vào bờ mi trên và mi dưới rồi mở rộng khe mi để bộc lộ nhãn cầu.',
            fx: [{ id: 'drpU', k: 'fade', t: [.02, .24] }, { id: 'drpL', k: 'fade', t: [.02, .24] }, { id: 'lshU', k: 'fade', from: .85, to: .12, t: [.04, .24] }, { id: 'lshL', k: 'fade', from: .85, to: .12, t: [.04, .24] },
              { id: 'speU', k: 'fade', t: [.26, .42] }, { id: 'speL', k: 'fade', t: [.26, .42] }, { id: 'speS', k: 'fade', t: [.26, .42] },
              { id: 'lidU', k: 'tf', from: LID_U0, to: LID_1, c: C, t: [.46, .92] }, { id: 'lidL', k: 'tf', from: LID_L0, to: LID_1, c: C, t: [.46, .92] }] }
        ] },
      { label: 'Đường hầm vào tiền phòng', no: '6.2', q: 'Tạo đường hầm vào tiền phòng.',
        use: ['msl', 'micro'],
        mani: { g: 'dao', img: 'p-msl', n: 'Dao rạch MSL · 2,2 đến 3,0 mm', code: 'Phổ biến MSL22, MSL24 · bản an toàn MSL-SK' },
        shots: [
          { cam: [420, 190, 640, 360], dur: 6400, cap: 'Tạo đường hầm từ giác mạc: dùng dao phẫu thuật phaco đi trực tiếp tại vùng giác mạc trong ở rìa. Đường hầm trong giác mạc dài khoảng 2-2,5 mm.',
            tools: [{ img: 'p-msl', w: 560, kf: [[0, M_out[0], M_out[1], MD, 0], [.18, M_out[0] + 220 * Math.cos(MD * Math.PI / 180), M_out[1] + 220 * Math.sin(MD * Math.PI / 180), MD, 1], [.42, M[0], M[1], MD, 1], [.72, M_in[0], M_in[1], MD, 1], [.86, M[0] - 30, M[1] - 18, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'tun', k: 'fade', to: .55, t: [.42, .72] }, { id: 'mainx', k: 'draw', t: [.4, .62] }, { id: 'mainx2', k: 'draw', t: [.6, .74] }] },
          { cam: [420, 190, 640, 360], dur: 6000, cap: 'Kích thước đường rạch tùy theo loại đầu tip phaco để sử dụng các loại dao tương ứng.',
            inset: { view: 'limbus', cam: [300, 230, 1240, 698], label: 'Mặt cắt vùng rìa · đường hầm trong giác mạc' },
            fx: [{ id: 'stun', k: 'draw', inset: true, t: [.05, .5] }, { id: 'sbr', k: 'fade', inset: true, t: [.4, .6] }, { id: 'sarw', k: 'fade', inset: true, t: [.6, .8] }] },
          { cam: [420, 190, 640, 360], dur: 13000, drift: false, hero: { img: 'p-msl-full', img2: 'b-msl', g: 'dao', n: 'Dao rạch MSL', sub: 'Dao phẫu thuật 2.8 mm hoặc 2.2 mm trong quy trình',
            pts: ['Góc gập 45°, dùng cho đường rạch chính giác mạc trong.', 'Bề rộng lưỡi ghi trong mã: MSL22 là 2,2 mm, MSL24 là 2,4 mm; chọn theo cỡ đầu phaco và súng bơm thể thủy tinh nhân tạo.', 'Đường hầm trong nhu mô giúp vết rạch tự đóng.'],
            code: 'Dải bề rộng 1,0 đến 3,5 mm · bản đầu ngắn MSL-SH · bản an toàn MSL-SK · cán màu đỏ' } },
          { cam: [160, 10, 1280, 720], dur: 15000, cap: 'Công nghệ lưỡi dao MANI: mặt vát MANI, cạnh cắt mài ngang và xử lý chống chói giúp đường rạch sạch, ổn định và dễ quan sát dưới kính hiển vi.', reveal: [
            { img: 'tech-bevel', n: 'Mặt vát MANI', d: 'Mũi dao đi gần thẳng, cạnh bên chìm nhẹ, vết rạch dễ tự đóng' },
            { img: 'tech-edge', n: 'Cạnh cắt mài ngang', d: 'Hướng mài vuông góc với cạnh lưỡi: cạnh cắt sắc, vết cắt đồng đều' },
            { img: 'tech-ng-front', n: 'Xử lý chống chói', d: 'Ngăn phản xạ ánh sáng dưới kính hiển vi, tỷ lệ phản xạ ≤ 6,5 %' }] }
        ] },
      { label: 'Bơm chất nhầy', no: '6.3', q: 'Bơm dịch nhầy vào tiền phòng.',
        use: ['ovd', 'syr'],
        shots: [
          { cam: [500, 250, 600, 338], dur: 5600, cap: 'Bơm dịch nhầy vào tiền phòng: chất nhầy loang dần từ đầu kim, đẩy thủy dịch ra và giữ tiền phòng sâu.',
            tools: [{ inst: 'ovd', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0] - 40, M[1] - 24, MD, 1], [.38, 770, 452, MD, 1], [.82, 774, 456, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', t: [.34, .4] }, { id: 'ovdc', k: 'attr', attr: 'r', from: 6, to: 168, t: [.36, .86] }, { id: 'ovdc', k: 'attr', attr: 'cx', from: 770, to: 800, t: [.36, .86] }, { id: 'ovdc', k: 'attr', attr: 'cy', from: 452, to: 470, t: [.36, .86] },
              { id: 'ovdc', k: 'attr', attr: 'stroke-opacity', from: .9, to: .3, t: [.8, 1] }, { id: 'ovdh', k: 'fade', to: .75, t: [.78, 1] }] }
        ] },
      { label: 'Đường phẫu thuật phụ', no: '6.4', q: 'Mở đường phẫu thuật phụ bằng dao 15 độ (thường vuông góc với đường rạch chính).',
        use: ['mst'],
        mani: { g: 'dao', img: 'p-mst', n: 'Dao thẳng MST15 (15°)', code: 'MST15 · MST15MK có vạch 1,0 và 1,2 mm' },
        shots: [
          { cam: [700, 200, 440, 248], dur: 5400,
            tools: [{ img: 'p-mst', w: 520, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.2, SP[0] - 140 * Math.cos(SD * Math.PI / 180), SP[1] - 140 * Math.sin(SD * Math.PI / 180), SD, 1], [.45, SP[0], SP[1], SD, 1], [.68, SP_in[0], SP_in[1], SD, 1], [.84, SP[0], SP[1], SD, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'sidex', k: 'draw', t: [.44, .66] }] },
          { cam: [700, 200, 440, 248], dur: 13000, drift: false, hero: { img: 'p-mst', img2: 'k-mst', g: 'dao', n: 'Dao thẳng MST15', sub: 'Dao 15º trong quy trình',
            pts: ['Góc đầu lưỡi 15°; dòng dao thẳng MST có năm góc 0°, 15°, 22,5°, 30° và 45°.', 'Bản MST15MK có hai vạch 1,0 mm và 1,2 mm trên lưỡi, làm mốc bề rộng khi tạo cổng bên.', 'Bản an toàn MST15SK có nắp chắn che lưỡi.'],
            code: 'Độ dày lưỡi 0,15 mm · cán màu hồng' } }
        ] },
      { label: 'Xé bao thể thủy tinh', no: '6.5', q: 'Xé bao TTT: có thể xé bao bằng kim hoặc bằng kẹp phẫu tích xé bao. Đường kính xé bao từ 5,5-6 mm.',
        use: ['rhex', 'syr'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 8600, cap: 'Xé bao TTT: có thể xé bao bằng kim hoặc bằng kẹp phẫu tích xé bao. Đường kính xé bao từ 5,5-6 mm. Trong những trường hợp khó nhìn thấy bao trước thì trước khi xé bao có thể phải nhuộm bao để nhìn rõ hơn.',
            tools: [{ inst: 'cystotome', w: 640, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.12, M[0], M[1], MD, 1]].concat(rh.map(function (p, j) { return [.2 + j * .055, p[0], p[1], MD, 1]; })).concat([[.94, M[0], M[1], MD, 1], [1, M_out[0], M_out[1], MD, 0]]) }],
            fx: [{ id: 'disc', k: 'fade', t: [.18, .24] }, { id: 'flp', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, 359, 1, 1], c: C, t: [.2, .86], lin: true },
              { id: 'rhx', k: 'draw', t: [.2, .86], lin: true }, { id: 'rhxs', k: 'draw', t: [.2, .86], lin: true },
              { id: 'disc2', k: 'tf', from: [0, 0, 0, 1, 1], to: [M[0] - C[0], M[1] - C[1], -30, .25, .25], c: C, t: [.86, 1] }, { id: 'disc2', k: 'fade', from: 1, to: 0, t: [.9, 1] }] }
        ] },
      { label: 'Tách nhân bằng nước', no: '6.6', q: 'Tách nhân TTT bằng nước cho đến khi xoay khối nhân được dễ dàng.',
        use: ['kim', 'syr', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 5200,
            tools: [{ inst: 'cannula', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0], M[1], MD, 1], [.38, 748, 430, MD, 1], [.75, 748, 430, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'hydw', k: 'fade', from: 0, to: .9, t: [.38, .5] }, { id: 'hydw', k: 'attr', attr: 'r', from: 70, to: 112, t: [.38, .7] }, { id: 'hydw', k: 'fade', from: .9, to: 0, t: [.7, .82] }, { id: 'nuc', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, 38, 1, 1], c: [800, 470], t: [.62, 1] }] }
        ] },
      { label: 'Tán nhuyễn nhân', no: '6.7', q: 'Dùng đầu phaco để tán nhuyễn nhân TTT. Các kỹ thuật thông dụng: cắt nhân thành 4 mảnh (divide and conquer), bổ nhân (phaco chop), giữ và bổ nhân (stop and chop).',
        use: ['phacoM', 'chop', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 6000, cap: 'Dùng đầu phaco để tán nhuyễn nhân TTT. Kỹ thuật cắt nhân thành 4 mảnh (divide and conquer): tạo rãnh chữ thập rồi tách nhân.',
            tools: [{ inst: 'phaco', w: 1100, spin: true, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.15, M[0], M[1], MD, 1], [.25, 784, 420, MD, 1], [.45, 812, 516, MD, 1], [.55, 760, 470, MD, 1], [.75, 850, 470, MD, 1], [1, 800, 470, MD, 1]] },
                    { inst: 'chopper', w: 820, port: SP, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.2, SP[0], SP[1], SD, 1], [.5, 840, 430, SD, 1], [1, 830, 440, SD, 1]] }],
            fx: [{ id: 'ng1', k: 'draw', t: [.25, .5] }, { id: 'ng2', k: 'draw', t: [.55, .8] }, { id: 'nuc', k: 'tf', from: [0, 0, 38, 1, 1], to: [0, 0, 38, 1, 1], c: [800, 470] }] },
          { cam: [520, 270, 560, 315], dur: 6400, cap: 'Từng mảnh nhân được đưa ra trung tâm và hút ra bằng đầu phaco; chopper qua đường phụ hỗ trợ.',
            tools: [{ inst: 'phaco', w: 1100, spin: true, port: M, kf: [[0, 800, 470, MD, 1], [.25, 790, 455, MD, 1], [.5, 810, 470, MD, 1], [.75, 795, 480, MD, 1], [.9, 800, 470, MD, 1], [1, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'chopper', w: 820, port: SP, kf: [[0, 830, 440, SD, 1], [.3, 850, 470, SD, 1], [.6, 820, 500, SD, 1], [.9, 840, 450, SD, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'nqb', k: 'fade', from: 1, to: 0, t: [0, .04] }, { id: 'nq0', k: 'fade', from: 1, to: 0, t: [.05, .25] }, { id: 'nq1', k: 'fade', from: 1, to: 0, t: [.25, .45] }, { id: 'nq2', k: 'fade', from: 1, to: 0, t: [.45, .65] }, { id: 'nq3', k: 'fade', from: 1, to: 0, t: [.65, .85] }, { id: 'ng1', k: 'fade', from: 1, to: 0, t: [.8, .9] }, { id: 'ng2', k: 'fade', from: 1, to: 0, t: [.8, .9] }] }
        ] },
      { label: 'Hút sạch chất nhân', no: '6.8', q: 'Dùng đầu hút hút sạch chất nhân.',
        use: ['phacoM', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 5200,
            tools: [{ inst: 'ia', w: 1040, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.15, M[0], M[1], MD, 1], [.3, 742, 418, MD, 1], [.5, 870, 450, MD, 1], [.7, 790, 540, MD, 1], [.88, 760, 470, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'cort', k: 'fade', from: 1, to: 0, t: [.25, .9] }, { id: 'ovd', k: 'fade', from: 1, to: 0, t: [.1, .4] }] }
        ] },
      { label: 'Đặt thể thủy tinh nhân tạo', no: '6.9', q: 'Bơm dịch nhầy, sau đó đặt TTT nhân tạo vào trong túi bao.',
        use: ['ovd', 'iol', 'iolf', 'syr'],
        shots: [
          { cam: [500, 250, 600, 338], dur: 6400,
            tools: [{ inst: 'ovd', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.1, M[0] - 30, M[1] - 18, MD, 1], [.25, 770, 452, MD, 1], [.35, M[0] - 30, M[1] - 18, MD, 1], [.42, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'rhexis', w: 900, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.42, M_out[0], M_out[1], MD, 0], [.55, M[0], M[1], MD, 1], [.72, 760, 450, MD, 1], [.86, M[0], M[1], MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', to: 1, t: [.12, .3] }, { id: 'iol', k: 'fade', t: [.5, .62] }, { id: 'iol', k: 'tf', from: [M[0] - C[0], M[1] - C[1], -70, .35, .2], to: [0, 0, 0, 1, 1], c: C, t: [.5, .92] }, { id: 'bag', k: 'fade', to: .9, t: [.8, 1] }] },
          { cam: [500, 250, 600, 338], dur: 7000, cap: 'TTT nhân tạo nằm trong túi bao: quang học ở giữa vùng xé bao, hai càng ôm theo xích đạo túi bao phía sau mống mắt.',
            inset: { view: 'eyeSection', cam: [436, 318, 450, 253], label: 'Mặt cắt dọc · TTT nhân tạo trong túi bao' },
            fx: [{ id: 'sbag', k: 'fade', inset: true, t: [0, .15] }, { id: 'siol', k: 'fade', inset: true, t: [.25, .45] }, { id: 'siol', k: 'tf', inset: true, from: [-70, 0, 0, 1, 1], to: [0, 0, 0, 1, 1], c: [656, 450], t: [.25, .7] }] }
        ] },
      { label: 'Đóng vết mổ', no: '6.10', q: 'Rửa sạch chất nhầy, sau đó đóng vết mổ bằng cách bơm phù mép mổ. Kiểm tra độ kín mép mổ, có thể khâu mép mổ bằng chỉ 10/0 nếu cần; tái tạo tiền phòng.',
        use: ['phacoM', 'kim', 'syr', 'bss'],
        shots: [
          { cam: [470, 220, 520, 292], dur: 6200, cap: 'Rửa sạch chất nhầy, sau đó đóng vết mổ bằng cách bơm phù mép mổ. Kiểm tra độ kín mép mổ.',
            tools: [{ inst: 'cannula', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.18, M[0] + 6, M[1] + 2, MD + 18, 1], [.44, M[0] + 6, M[1] + 2, MD + 18, 1], [.54, M_out[0], M_out[1], MD, 0], [1, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'cannula', w: 760, port: SP, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.52, SP_out[0], SP_out[1], SD, 0], [.66, SP[0] - 8, SP[1] + 6, SD - 14, 1], [.86, SP[0] - 8, SP[1] + 6, SD - 14, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', from: 1, to: 0, t: [0, .2] }, { id: 'bag', k: 'fade', from: .9, to: 0, t: [0, .2] }, { id: 'hydr', k: 'fade', to: .55, t: [.22, .42] }, { id: 'hydr2', k: 'fade', to: .5, t: [.68, .84] }] },
          { cam: [440, 230, 500, 281], dur: 9600, cap: 'Có thể khâu mép mổ bằng chỉ 10/0 nếu cần: kim cong đi vào một mép, xuyên qua đường rạch, ra ở mép bên kia; rút hết kim, thắt nút và chôn nút.',
            use: ['chi', 'hold', 'tyf', 'van'],
            mani: { g: 'chi', img: 's-nylon', n: 'Chỉ 10-0 Nylon MANI · 1406 · 2002', code: 'Kim hình thang 3/8 vòng · 6,0 mm (1406) · 6,5 mm (2002)' },
            fx: [{ id: 'ndlA', k: 'fade', t: [0, .08] }, { id: 'ndlA', k: 'tf', from: [-150, -110, 0, 1, 1], to: [0, 0, 0, 1, 1], c: O, t: [0, .14] },
              { id: 'ncA', k: 'fade', t: [.12, .16] },
              { id: 'ndlR1', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, ROT1, 1, 1], c: O, t: [.16, .5] },
              { id: 'hld1', k: 'fade', from: 1, to: 0, t: [.5, .55] }, { id: 'hld2w', k: 'fade', t: [.53, .58] },
              { id: 'ndlR2', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, ROT2, 1, 1], c: O, t: [.58, .78] },
              { id: 'ndlX', k: 'tf', from: [0, 0, 0, 1, 1], to: [-120, -150, 0, 1, 1], c: O, t: [.78, .9] }, { id: 'ndlX', k: 'fade', from: 1, to: 0, t: [.8, .9] },
              { id: 'ncB', k: 'fade', from: 1, to: 0, t: [.8, .84] },
              { id: 'sut', k: 'draw', t: [.82, .92] }, { id: 'sutk', k: 'fade', t: [.9, .98] }] },
          { cam: [440, 230, 500, 281], dur: 13000, drift: false, hero: { img: 's-nylon', g: 'chi', n: 'Chỉ 10-0 Nylon MANI', sub: 'Chỉ phẫu thuật các loại trong quy trình',
            pts: ['Nylon đen sợi đơn, cỡ 10-0, dài 30 cm.', 'Kim hình thang 3/8 vòng: mã 1406 kim 6,0 mm, đường kính 0,14 mm; mã 2002 kim 6,5 mm, đường kính 0,20 mm.', 'Dùng khi đường rạch không kín, thủng sớm hoặc ca trẻ em (mô mềm, khó tự đóng).'],
            code: 'Ứng dụng chính: khâu củng mạc, giác mạc' } }
        ] },
      { label: 'Sau phẫu thuật', no: '6.10', q: 'Dùng thuốc kháng sinh, kháng viêm tại chỗ sau phẫu thuật. Băng mắt hoặc đeo kính bảo vệ sau phẫu thuật.',
        use: ['ks', 'cv', 'gauze', 'tape'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 5200, fx: [{ id: 'speU', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speL', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speS', k: 'fade', from: 1, to: 0, t: [.1, .4] },
            { id: 'drpU', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'drpL', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'lshU', k: 'fade', from: .12, to: .85, t: [.3, .55] }, { id: 'lshL', k: 'fade', from: .12, to: .85, t: [.3, .55] },
            { id: 'lidU', k: 'tf', from: LID_1, to: LID_U0, c: C, t: [.4, .9] }, { id: 'lidL', k: 'tf', from: LID_1, to: LID_L0, c: C, t: [.4, .9] }] }
        ] }
    ]
  };


  /* =====================================================================================
     MỞ BÈ TỪ PHÍA TRONG · QĐ 3517/QĐ-BYT số 164 (TT23 14.150, kỹ thuật m9-168) — Móc mở vùng bè MANI
     Mắt nhìn thẳng: đường mổ chính 10 giờ (keratome), đường mổ phụ 7 giờ vuông góc (dao 15 độ); móc qua đường mổ phụ,
     rạch vùng bè phía đối diện (1 giờ ⇒ 5 giờ, khoảng 120°). Kính soi góc ⇒ khung góc tiền phòng; mặt cắt qua ống Schlemm.
     ===================================================================================== */
  var T_PUP = 46, T_SP = at(7), T_SD = 300;
  var T_SPout = inward(T_SP, T_SD + 180, 460);
  function T_tm(clock) { return at(clock, 164); }
  var T_under =
    '<defs><radialGradient id="t-ovd" cx=".45" cy=".42" r=".55"><stop offset="0" stop-color="#eef8ff" stop-opacity=".2"/><stop offset=".72" stop-color="#bfe1f8" stop-opacity=".42"/><stop offset="1" stop-color="#86c3ec" stop-opacity=".62"/></radialGradient></defs>' +
    '<g id="tovd" opacity="0"><circle id="tovdc" cx="760" cy="440" r="6" fill="url(#t-ovd)" stroke="#7cb9e5" stroke-width="3" stroke-opacity=".9"/></g>';
  var T_top =
    '<path id="ttun" d="M' + f(at(10, 172)[0]) + ' ' + f(at(10, 172)[1]) + 'L' + f(at(9.62, 172)[0]) + ' ' + f(at(9.62, 172)[1]) + 'L' + f(at(9.68, 108)[0]) + ' ' + f(at(9.68, 108)[1]) + 'L' + f(at(10.32, 108)[0]) + ' ' + f(at(10.32, 108)[1]) + 'L' + f(at(10.38, 172)[0]) + ' ' + f(at(10.38, 172)[1]) + 'Z" fill="#c9d6e2" opacity="0"/>' +
    '<path id="tmx" d="' + arcD(LIMB, 198, 222) + '" stroke="#5d7690" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="tsx" d="' + arcD(LIMB, 116, 124) + '" stroke="#5d7690" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>' +
    // vùng bè được mở phía đối diện (nằm sau vùng rìa, chỉ thấy qua kính soi góc ⇒ vẽ nét đứt trên mắt nhìn thẳng)
    '<path id="ttmA" d="' + arcD(164, -60, 60) + '" stroke="#e07a52" stroke-width="5" stroke-dasharray="10 7" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="ttmL" opacity="0">' + (function () { var p = at(3, 210); return '<text x="' + f(p[0]) + '" y="' + f(p[1] + 8) + '" font-family="BVP,system-ui,sans-serif" font-size="22" font-weight="700" fill="#c0603e">≈ 120°</text>'; })() + '</g>' +
    '<circle id="tfilm" cx="800" cy="470" r="176" fill="#e8f4fc" opacity="0" stroke="#ffffff" stroke-width="3"/>' +
    // kính soi góc phẫu thuật đặt trên giác mạc (minh họa, mặt tiếp xúc ≈ 9 mm)
    '<g id="tlens" opacity="0"><g transform="translate(800 470) rotate(-40) scale(.766) translate(-210 -210)">' + window.INST.tool('gonioLens').svg + '</g></g>' +
    '<path id="thyd" d="' + arcD(LIMB - 4, 196, 224) + '" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="thyd2" d="' + arcD(LIMB - 3, 113, 127) + '" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>' +
    lids;
  // khung kính soi góc: vòng vùng bè tâm (800,1650) r 1040–1118; móc quét từ 236° tới 304°
  var GC = [800, 1650], G_A0 = 236, G_A1 = 304;
  function gp(a, r) { return pol(GC[0], GC[1], r, a); }
  function garc(r, a0, a1) { return A.arc(GC[0], GC[1], r, a0, a1); }
  function arcKf(a0, a1, t0, t1, r) { var k = [], n = 17; for (var i = 1; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, p = gp(a, r); k.push([t0 + (t1 - t0) * i / n, p[0], p[1], a, 1]); } return k; }
  var T_gon =
    '<path id="gst" d="' + garc(1079, G_A0, G_A1) + '" stroke="#f1d8cf" stroke-width="56" fill="none" opacity="0"/>' +
    '<path id="gsw" d="' + garc(1083, G_A0, G_A1) + '" stroke="#ffffff" stroke-width="5" fill="none" opacity="0"/>' +
    '<path id="gse1" d="' + garc(1050, G_A0, G_A1) + '" stroke="#8f5c40" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="gse2" d="' + garc(1108, G_A0, G_A1) + '" stroke="#8f5c40" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="glab" opacity="0" font-family="BVP,system-ui,sans-serif" font-weight="700" font-size="24">' +
      (function () { var a = gp(212, 1150), b = gp(212, 1079), c = gp(212, 1000), d = gp(214, 1060); return '<text x="' + f(a[0] - 30) + '" y="' + f(a[1]) + '" fill="#6d8fb5">Đường Schwalbe</text><text x="' + f(b[0] - 40) + '" y="' + f(b[1] + 8) + '" fill="#7a4c33">Vùng bè</text><text x="' + f(c[0] - 40) + '" y="' + f(c[1] + 8) + '" fill="#8a8172">Cựa củng mạc</text>'; })() + '</g>';
  // mặt cắt góc tiền phòng: đầu móc trong ống Schlemm, vùng bè được mở
  var AG = A.P.angle, HKm = window.IMGMETA && window.IMGMETA['hk-side'] || { w: 493, h: 181 }, HKs = .9, HKw = HKm.w * HKs, HKh = HKm.h * HKs;
  var HK_end = AG.sc, HK_tx = .089 * HKw, HK_ty = .055 * HKh, HK_rot = 6;
  var HK_dir = [Math.cos(HK_rot * Math.PI / 180), Math.sin(HK_rot * Math.PI / 180)];
  function agpt(p) { return f(p[0]) + ' ' + f(p[1]); }
  var T_open = (function () { var d = 'M' + agpt(AG.at(.42, -3)), i; for (i = 1; i <= 12; i++) d += 'L' + agpt(AG.at(.42 + .36 * i / 12, -3 + (i % 2 ? 4 : 0))); for (i = 12; i >= 0; i--) { var t = .42 + .36 * i / 12; d += 'L' + agpt(AG.at(t, AG.th(t) + 2 - (i % 2 ? 5 : 0))); } return d + 'Z'; })();
  var T_ang =
    '<path id="aop" d="' + T_open + '" fill="#e6f0f8" opacity="0"/>' +
    '<g id="ahk" opacity="0"><g transform="translate(' + agpt(HK_end) + ') rotate(' + HK_rot + ') translate(' + f(-HK_tx) + ' ' + f(-HK_ty) + ')"><image href="img/p/hk-side.webp" width="' + f(HKw) + '" height="' + f(HKh) + '" preserveAspectRatio="none" transform="translate(0 ' + f(HKh) + ') scale(1 -1)"/></g></g>' +
    '<g id="aflow" opacity="0" stroke="#3a7bd5" stroke-width="5" fill="none" stroke-linecap="round">' + (function () { var a = AG.at(.5, -90), b = AG.at(.5, AG.th(.5) + 14), c = AG.at(.7, -90), d = AG.at(.7, AG.th(.7) + 14); return '<path d="M' + agpt(a) + ' L' + agpt(b) + '"/><path d="M' + agpt(c) + ' L' + agpt(d) + '"/>'; })() + '</g>' +
    '<g id="alab" opacity="0" font-family="BVP,system-ui,sans-serif" font-weight="700" font-size="30">' + (function () { var a = AG.at(.32, 150), b = AG.at(.2, 24), c = AG.at(.3, -160); return '<text x="' + f(a[0] - 120) + '" y="' + f(a[1]) + '" fill="#3d5f8c">Ống Schlemm</text><text x="' + f(b[0] + 30) + '" y="' + f(b[1] - 10) + '" fill="#7a4c33">Vùng bè</text><text x="' + f(c[0]) + '" y="' + f(c[1]) + '" fill="#4f7da3">Tiền phòng</text>'; })() + '</g>';
  var trab = {
    id: 'trab', ck: 'mat', title: 'Mở bè từ phía trong', short: 'Mở bè từ phía trong',
    qd: 'Quy trình kỹ thuật Bộ Y tế · QĐ 3517/QĐ-BYT · số 164', ids: ['m9-168'], main: 'm9-168',
    src: 'Bước, thiết bị: QĐ 3517/QĐ-BYT (quy trình 164 Mở bè từ phía trong). Sản phẩm MANI: catalogue Móc mở vùng bè MANI S0017 (tiếng Việt), catalogue dao phẫu thuật nhãn khoa MMH 11/2025.',
    pace: 1.25,
    views: { eyeFront: { pup: T_PUP, under: T_under, top: T_top }, gonio: { top: T_gon }, angle: { top: T_ang } },
    insetViews: ['angle'],
    kit: [
      { k: 'hook', n: 'Dao mở bè (Kahook Dual Blade hoặc Tanito microhook)', mani: { g: 'moc', n: 'Móc mở vùng bè MANI · MTH-S', thumb: 'p-hook' } },
      { k: 'msl', n: 'Keratome (đường mổ chính)', mani: { g: 'dao', n: 'Dao rạch MSL', thumb: 'p-msl' } },
      { k: 'mst', n: 'Dao 15', mani: { g: 'dao', n: 'Dao thẳng MST15 (15°)', thumb: 'p-mst' } },
      { k: 'chi', n: 'Chỉ phẫu thuật các loại (4/0, 10/0, …)', mani: { g: 'chi', n: 'Chỉ 10-0 Nylon MANI', thumb: 's-nylon' } },
      { k: 'micro', grp: 'tb', icon: 'micro', n: 'Sinh hiển vi phẫu thuật' },
      { k: 'gl', grp: 'tb', icon: 'gonio', n: 'Kính soi góc tiền phòng dùng trong phẫu thuật' },
      { k: 'fnn', grp: 'vp', icon: 'forceps', n: 'Forcep nội nhãn, bộ mổ vi phẫu' },
      { k: 'dmb', grp: 'vp', icon: 'knife', n: 'Dụng cụ mở bè khác', d: 'Trabectome, dao mở góc, dây dẫn sáng (GATT), TRAB™360 — tùy kỹ thuật' },
      { k: 'spec', grp: 'vp', icon: 'speculum', n: 'Vành mi', d: 'mục 5.4' },
      { k: 'drape', grp: 'vt', icon: 'drape', n: 'Dán mi, săng vô khuẩn', d: 'mục 5.4' },
      { k: 'ovd', grp: 'vt', icon: 'ovd', n: 'Chất nhầy' },
      { k: 'syr', grp: 'vt', icon: 'syringe', n: 'Bơm tiêm các loại' },
      { k: 'glv', grp: 'vt', icon: 'gloves', n: 'Găng tay vô trùng · găng tay sạch' },
      { k: 'gauze', grp: 'vt', icon: 'gauze', n: 'Tăm bông, bông gạc vô trùng' },
      { k: 'tape', grp: 'vt', icon: 'tape', n: 'Băng dính' },
      { k: 'codt', grp: 'th', icon: 'drop', n: 'Co đồng tử' },
      { k: 'sat', grp: 'th', icon: 'drop', n: 'Dung dịch sát trùng (povidone-iodine, cồn)' },
      { k: 'te', grp: 'th', icon: 'drop', n: 'Thuốc tê tại chỗ' },
      { k: 'bss', grp: 'th', icon: 'drop', n: 'Dung dịch truyền đẳng trương' },
      { k: 'ks', grp: 'th', icon: 'drop', n: 'Kháng sinh, chống viêm' }
    ],
    steps: [
      { label: 'Chuẩn bị', no: '5.4', q: 'Người bệnh được dùng thuốc hạ nhãn áp trước mổ (thuốc tra, thuốc uống) và tra thuốc co đồng tử pilocarpin 1-2% trước phẫu thuật 30 phút.',
        use: ['codt', 'te', 'sat', 'glv'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 5600, fx: [{ id: 'lidU', k: 'tf', from: LID_U0, to: LID_U0, c: C }, { id: 'lidL', k: 'tf', from: LID_L0, to: LID_L0, c: C },
            { id: 'a-pupil', k: 'attr', attr: 'r', from: 88, to: T_PUP, t: [.15, .85] }] },
          { cam: [160, 10, 1280, 720], dur: 7400, cap: 'Tư thế người bệnh: nghiêng đầu người bệnh hoặc cố định mắt về phía mũi, sao cho mặt phẳng mống mắt nghiêng so với phẫu thuật viên 30-45 độ. Sát khuẩn mắt được phẫu thuật, trải săng vô khuẩn, dán mi, đặt vành mi.',
            use: ['spec', 'drape'],
            fx: [{ id: 'drpU', k: 'fade', t: [.02, .2] }, { id: 'drpL', k: 'fade', t: [.02, .2] }, { id: 'lshU', k: 'fade', from: .85, to: .12, t: [.04, .2] }, { id: 'lshL', k: 'fade', from: .85, to: .12, t: [.04, .2] },
              { id: 'speU', k: 'fade', t: [.24, .38] }, { id: 'speL', k: 'fade', t: [.24, .38] }, { id: 'speS', k: 'fade', t: [.24, .38] },
              { id: 'lidU', k: 'tf', from: LID_U0, to: LID_1, c: C, t: [.42, .86] }, { id: 'lidL', k: 'tf', from: LID_L0, to: LID_1, c: C, t: [.42, .86] }] }
        ] },
      { label: 'Đường mổ chính, đường mổ phụ', no: '6.1', q: 'Mở vào tiền phòng đường mổ chính (keratome) phía thái dương, đường mổ phụ vuông góc với đường mổ chính (dao 15 độ). Bơm nhầy tiền phòng, có thể kết hợp thuốc co đồng tử (nếu có).',
        use: ['msl', 'micro'],
        mani: { g: 'dao', img: 'p-msl', n: 'Dao rạch MSL · đường mổ chính', code: 'Góc gập 45° · bề rộng ghi trong mã (MSL22 = 2,2 mm)' },
        shots: [
          { cam: [420, 190, 640, 360], dur: 5600, cap: 'Mở vào tiền phòng đường mổ chính (keratome) phía thái dương.',
            tools: [{ img: 'p-msl', w: 560, kf: [[0, M_out[0], M_out[1], MD, 0], [.18, M_out[0] + 220 * Math.cos(MD * Math.PI / 180), M_out[1] + 220 * Math.sin(MD * Math.PI / 180), MD, 1], [.42, M[0], M[1], MD, 1], [.72, M_in[0], M_in[1], MD, 1], [.86, M[0] - 30, M[1] - 18, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'ttun', k: 'fade', to: .55, t: [.42, .72] }, { id: 'tmx', k: 'draw', t: [.4, .66] }] },
          { cam: [430, 380, 640, 360], dur: 5600, cap: 'Đường mổ phụ vuông góc với đường mổ chính (dao 15 độ). Móc mở vùng bè MANI đưa qua được đường rạch cổng bên từ 1 mm.',
            use: ['mst'], mani: { g: 'dao', img: 'p-mst', n: 'Dao thẳng MST15 · đường mổ phụ', code: 'MST15MK có vạch 1,0 và 1,2 mm trên lưỡi' },
            tools: [{ img: 'p-mst', w: 520, kf: [[0, T_SPout[0], T_SPout[1], T_SD, 0], [.2, T_SP[0] - 140 * Math.cos(T_SD * Math.PI / 180), T_SP[1] - 140 * Math.sin(T_SD * Math.PI / 180), T_SD, 1], [.45, T_SP[0], T_SP[1], T_SD, 1], [.66, T_SP[0] + 30 * Math.cos(T_SD * Math.PI / 180), T_SP[1] + 30 * Math.sin(T_SD * Math.PI / 180), T_SD, 1], [.84, T_SP[0], T_SP[1], T_SD, 1], [1, T_SPout[0], T_SPout[1], T_SD, 0]] }],
            fx: [{ id: 'tsx', k: 'draw', t: [.44, .64] }] },
          { cam: [480, 230, 640, 360], dur: 5200, cap: 'Bơm nhầy tiền phòng: chất nhầy giữ tiền phòng sâu và ổn định trong suốt thao tác.',
            use: ['ovd', 'syr'],
            tools: [{ inst: 'ovd', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0] - 40, M[1] - 24, MD, 1], [.38, 760, 440, MD, 1], [.82, 764, 444, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'tovd', k: 'fade', t: [.34, .4] }, { id: 'tovdc', k: 'attr', attr: 'r', from: 6, to: 168, t: [.36, .86] }, { id: 'tovdc', k: 'attr', attr: 'cx', from: 760, to: 800, t: [.36, .86] }, { id: 'tovdc', k: 'attr', attr: 'cy', from: 440, to: 470, t: [.36, .86] },
              { id: 'tovdc', k: 'attr', attr: 'stroke-opacity', from: .9, to: .3, t: [.8, 1] }] }
        ] },
      { label: 'Đặt kính soi góc', no: '6.2', q: 'Phủ nhầy bề mặt giác mạc, đặt kính soi góc.',
        use: ['gl', 'ovd', 'micro'],
        shots: [
          { cam: [300, 70, 1000, 562], dur: 6400, cap: 'Phủ nhầy bề mặt giác mạc, đặt kính soi góc lên giác mạc để nhìn thấy góc tiền phòng phía đối diện (hình kính: minh họa).',
            fx: [{ id: 'tfilm', k: 'fade', to: .35, t: [.06, .3] }, { id: 'tlens', k: 'fade', t: [.3, .42] }, { id: 'tlens', k: 'tf', from: [460, -360, 0, 1, 1], to: [0, 0, 0, 1, 1], t: [.3, .72] }] }
        ] },
      { label: 'Mở vùng bè', no: '6.3', q: 'Mở bè cũng có thể dùng một trong các dụng cụ như: hệ thống Trabectome hoặc dao Kahook Dual Blade, dao Tanito microhook hoặc dao chọc củng mạc, kim 26G bẻ cong, … Đưa dụng cụ vào tiền phòng, cắt vào vị trí ống Schelemm khoảng 120 độ phía đối diện đường mổ chính.',
        use: ['hook', 'gl', 'micro'],
        mani: { g: 'moc', img: 'p-hook', n: 'Móc mở vùng bè MANI · MTH-S', code: 'Thân móc 20 mm · qua đường rạch cổng bên từ 1 mm' },
        shots: [
          { cam: [380, 140, 840, 472], dur: 8200, cap: 'Đưa móc vào tiền phòng qua đường mổ phụ, đặt đầu móc lên vùng bè phía đối diện rồi đẩy dọc vùng bè, mở vào ống Schlemm khoảng 120 độ.',
            tools: [{ inst: 'hookF', w: 1400, port: T_SP, lin: true, kf: [[0, T_SPout[0], T_SPout[1], T_SD, 0], [.16, T_SP[0], T_SP[1], T_SD, 1, 'e'], [.34, T_tm(1)[0], T_tm(1)[1], -40, 1, 'e']].concat((function () { var k = []; for (var i = 1; i <= 16; i++) { var c = 1 + 4 * i / 16, p = T_tm(c); k.push([.34 + .48 * i / 16, p[0], p[1], -40 + 60 * i / 16, 1]); } return k; })()).concat([[.82, T_tm(5)[0], T_tm(5)[1], 20, 1], [.9, T_SP[0] + 60, T_SP[1] - 60, T_SD, 1, 'e'], [1, T_SPout[0], T_SPout[1], T_SD, 0, 'e']]) }],
            fx: [{ id: 'ttmA', k: 'draw', t: [.34, .82], lin: true }, { id: 'ttmL', k: 'fade', t: [.8, .9] }] },
          { view: 'gonio', cam: [100, 300, 1400, 788], dur: 9400, cap: 'Nhìn qua kính soi góc: đầu móc xuyên vùng bè vào ống Schlemm, đẩy dọc vùng bè mở ra một dải rạch, thấy thành ngoài ống Schlemm.',
            tools: [{ inst: 'hookG', w: 980, lin: true, kf: [[0, gp(244, 640)[0], gp(244, 640)[1], 244, 0], [.14, gp(238, 980)[0], gp(238, 980)[1], 238, 1, 'e'], [.24, gp(G_A0, 1079)[0], gp(G_A0, 1079)[1], G_A0, 1, 'e']].concat(arcKf(G_A0, G_A1, .24, .86, 1079)).concat([[1, gp(300, 700)[0], gp(300, 700)[1], 300, 0, 'e']]) }],
            fx: [{ id: 'glab', k: 'fade', t: [0, .12] }, { id: 'gst', k: 'draw', t: [.24, .86], lin: true }, { id: 'gsw', k: 'draw', t: [.26, .86], lin: true }, { id: 'gse1', k: 'draw', t: [.24, .86], lin: true }, { id: 'gse2', k: 'draw', t: [.24, .86], lin: true }] },
          { view: 'gonio', cam: [100, 300, 1400, 788], dur: 8400, drift: false, cap: 'Mặt cắt qua góc tiền phòng: đầu móc nằm trong lòng ống Schlemm, vùng bè phía trong được mở, ống Schlemm thông với tiền phòng.',
            inset: { view: 'angle', lg: true, cam: [300, 130, 800, 450], label: 'Mặt cắt góc tiền phòng · đầu móc trong ống Schlemm' },
            fx: [{ id: 'alab', k: 'fade', inset: true, t: [0, .12] }, { id: 'ahk', k: 'fade', inset: true, t: [.04, .14] }, { id: 'ahk', k: 'tf', inset: true, from: [HK_dir[0] * 300, HK_dir[1] * 300, 0, 1, 1], to: [0, 0, 0, 1, 1], t: [.04, .42] },
              { id: 'aop', k: 'fade', inset: true, t: [.5, .7] }, { id: 'aflow', k: 'fade', inset: true, t: [.66, .82] }] },
          { cam: [0, 0, 1600, 900], dur: 17000, drift: false, demo: { anim: 'hookLift', k: 'Móc mở vùng bè MANI · đầu móc', n: 'Đầu móc thiết kế riêng của MANI',
            pts: ['Đầu móc bo cong, giúp nâng đầu móc khỏi thành ngoài ống Schlemm khi di chuyển dọc vùng bè để rạch.', 'Vùng bè phía trong được mở, thủy dịch đi thẳng vào ống Schlemm.'], at: [.36, .62],
            src: 'Catalogue Móc mở vùng bè MANI S0017 (tiếng Việt)' } },
          { cam: [0, 0, 1600, 900], dur: 16000, drift: false, demo: { anim: 'hookWidth', k: 'Móc mở vùng bè MANI · bề rộng đầu móc', n: 'Tạo dải rạch đủ rộng',
            pts: ['Dụng cụ đầu nhọn chỉ cắt được một đường mảnh.', 'Đầu móc có bề rộng nhất định, nên khi đẩy dọc vùng bè sẽ mở ra một dải rạch đủ rộng.'], at: [.42, .6],
            src: 'Catalogue Móc mở vùng bè MANI S0017 (tiếng Việt)' } },
          { cam: [0, 0, 1600, 900], dur: 14000, drift: false, hero: { img: 'p-hook', img2: 'hk-3d', g: 'moc', n: 'Móc mở vùng bè MANI', sub: 'Dao mở bè (Tanito microhook) trong quy trình',
            pts: ['Cán cầm to, bề mặt có vân chống trơn; có vạch đánh dấu cho biết hướng của đầu móc.', 'Đưa qua được đường rạch cổng bên từ 1 mm.', 'Mặt trong đầu móc được đánh bóng, giúp phẫu thuật viên dễ quan sát; hai mặt bên được xử lý chống lóa, hạn chế phản xạ ánh sáng ảnh hưởng tầm nhìn.'],
            code: 'MTH-S · thân móc 20 mm · tổng chiều dài 121 mm · 3 cái/hộp' } }
        ] },
      { label: 'Rửa nhầy, tái tạo tiền phòng', no: '6.4', q: 'Rửa nhầy, bơm phù giác mạc tái tạo tiền phòng. Có thể khâu giác mạc 1 mũi không tiêu (10/0). Kết thúc phẫu thuật cần giữ cho áp lực nội nhãn đủ cao để hạn chế xuất huyết tiền phòng.',
        use: ['bss', 'syr', 'chi'],
        shots: [
          { view: 'eyeFront', cam: [300, 70, 1000, 562], dur: 7000,
            tools: [{ inst: 'cannula', w: 760, port: M, kf: [[0, M_out[0], M_out[1], MD, 0], [.16, M[0] + 6, M[1] + 2, MD + 18, 1], [.42, M[0] + 6, M[1] + 2, MD + 18, 1], [.52, M_out[0], M_out[1], MD, 0], [1, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'cannula', w: 760, port: T_SP, kf: [[0, T_SPout[0], T_SPout[1], T_SD, 0], [.52, T_SPout[0], T_SPout[1], T_SD, 0], [.64, T_SP[0] + 6, T_SP[1] - 4, T_SD + 14, 1], [.84, T_SP[0] + 6, T_SP[1] - 4, T_SD + 14, 1], [1, T_SPout[0], T_SPout[1], T_SD, 0]] }],
            fx: [{ id: 'tlens', k: 'fade', from: 1, to: 0, t: [0, .1] }, { id: 'tfilm', k: 'fade', from: .35, to: 0, t: [0, .1] }, { id: 'tovd', k: 'fade', from: 1, to: 0, t: [0, .22] }, { id: 'thyd', k: 'fade', to: .55, t: [.2, .4] }, { id: 'thyd2', k: 'fade', to: .5, t: [.66, .82] }, { id: 'ttmL', k: 'fade', from: 1, to: 0, t: [0, .1] }] }
        ] },
      { label: 'Tra mỡ, băng mắt', no: '6.5', q: 'Tra mỡ kháng sinh, băng mắt.',
        use: ['ks', 'gauze', 'tape'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 5600, fx: [{ id: 'speU', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speL', k: 'fade', from: 1, to: 0, t: [.1, .4] }, { id: 'speS', k: 'fade', from: 1, to: 0, t: [.1, .4] },
            { id: 'drpU', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'drpL', k: 'fade', from: 1, to: 0, t: [.3, .55] }, { id: 'lshU', k: 'fade', from: .12, to: .85, t: [.3, .55] }, { id: 'lshL', k: 'fade', from: .12, to: .85, t: [.3, .55] },
            { id: 'ttmA', k: 'fade', from: 1, to: 0, t: [.2, .4] },
            { id: 'lidU', k: 'tf', from: LID_1, to: LID_U0, c: C, t: [.4, .9] }, { id: 'lidL', k: 'tf', from: LID_1, to: LID_L0, c: C, t: [.4, .9] }] }
        ] }
    ]
  };


  /* =====================================================================================
     BÓC MÀNG GIỚI HẠN TRONG (QĐ 3517 số 202, m9-208) · BÓC MÀNG TRƯỚC VÕNG MẠC (số 201, m9-207)
     Mắt nhìn thẳng: 3 trocar qua pars plana cách rìa 3,5 mm (r ≈ 262) ⇒ xoay sang mặt cắt dọc (1 mm ≈ 27,5): cắt dịch kính,
     nhuộm màng, bóc màng bằng kìm vi phẫu (ảnh thật, thân kìm lộ ra ≈ 20 mm) + khung đáy mắt (1 mm ≈ 83) ⇒ khí nở ⇒ mắt nhìn thẳng, rút trocar.
     ===================================================================================== */
  var V_PORT = { 8: at(8, 262), 10: at(10, 262), 2: at(2, 262) };
  function vIn(clock) { var p = V_PORT[clock]; return Math.atan2(C[1] - p[1], C[0] - p[0]) * 180 / Math.PI; }
  function vHub(clock, id) { var p = V_PORT[clock]; return '<g id="' + id + '" opacity="0"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="25" fill="#3a7bd5" stroke="#2c5fa8" stroke-width="2"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="14" fill="#e9f1fb"/><path d="M' + f(p[0] - 9) + ' ' + f(p[1]) + 'L' + f(p[0] + 9) + ' ' + f(p[1]) + '" stroke="#7d93a9" stroke-width="2.4"/></g>'; }
  var V_inf = (function () { var p = V_PORT[8], a = (vIn(8) + 180) * Math.PI / 180, q = [p[0] + Math.cos(a) * 900, p[1] + Math.sin(a) * 900]; return 'M' + f(p[0]) + ' ' + f(p[1]) + ' Q' + f(p[0] + Math.cos(a) * 300) + ' ' + f(p[1] + Math.sin(a) * 300 + 120) + ' ' + f(q[0]) + ' ' + f(q[1] + 200); })();
  var V_top =
    '<circle id="vpp" cx="800" cy="470" r="262" fill="none" stroke="#2C7A4B" stroke-width="2.5" stroke-dasharray="8 8" opacity="0"/>' +
    '<g id="vppL" opacity="0"><path d="M800 298 L800 208" stroke="#2C7A4B" stroke-width="3"/><path d="M790 298 L810 298 M790 208 L810 208" stroke="#2C7A4B" stroke-width="3"/><text x="818" y="262" font-family="BVP,system-ui,sans-serif" font-size="24" font-weight="700" fill="#2C7A4B">3,5 mm</text></g>' +
    '<g id="vinf" opacity="0"><path d="' + V_inf + '" stroke="#cfdbe6" stroke-width="16" fill="none" stroke-linecap="round"/><path d="' + V_inf + '" stroke="#f4f8fb" stroke-width="8" fill="none" stroke-linecap="round"/></g>' +
    vHub(8, 'vh8') + vHub(10, 'vh10') + vHub(2, 'vh2') +
    '<g id="vinc" opacity="0">' + (function () { var p = V_PORT[8]; return '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="18" fill="#dfe8f0" stroke="#9aa6b2" stroke-width="3"/>'; })() + '</g>' +
    lids;
  // mặt cắt dọc: dịch kính (lớp dưới mống mắt), canuyn, nhuộm màng, vạt màng, khí nở
  var SE = A.P.eyeSection, SC = SE.c, SRI = 292;
  function sp(deg, r) { return pol(SC[0], SC[1], r, deg); }
  var V_up = SE.parsUp, V_lo = SE.parsLo, V_dU = Math.atan2(SC[1] - V_up[1], SC[0] - V_up[0]) * 180 / Math.PI, V_dL = Math.atan2(SC[1] - V_lo[1], SC[0] - V_lo[0]) * 180 / Math.PI;
  function vfib(seed, central) { // sợi dịch kính: dải mảnh, uốn mềm, chạy dọc buồng dịch kính
    var r = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(seed), d = '', i;
    for (i = 0; i < 9; i++) {
      var y0 = central ? 330 + r() * 240 : (r() < .5 ? 200 + r() * 110 : 600 + r() * 100), x0 = 740 + r() * 40, x1 = 1120 - r() * 60, y1 = y0 + (r() - .5) * 80;
      d += 'M' + f(x0) + ' ' + f(y0) + ' C' + f(x0 + 130) + ' ' + f(y0 + (r() - .5) * 90) + ' ' + f(x1 - 140) + ' ' + f(y1 + (r() - .5) * 90) + ' ' + f(x1) + ' ' + f(y1);
    }
    return d;
  }
  var V_lens = '<defs><clipPath id="v-cav"><circle cx="' + SC[0] + '" cy="' + SC[1] + '" r="' + (SRI - 2) + '"/></clipPath></defs><g clip-path="url(#v-cav)">' +
    '<rect id="vgel" x="712" y="150" width="480" height="600" fill="#e9f1f6" opacity=".45"/>' +
    '<path id="vfC" d="' + vfib(7, true) + '" stroke="#a9bccd" stroke-width="1.8" fill="none" opacity=".9"/>' +
    '<path id="vfP" d="' + vfib(19, false) + '" stroke="#a9bccd" stroke-width="1.8" fill="none" opacity=".9"/>' +
    '<path id="vgas" d="M712 150 H1200 V620 H712 Z" fill="#f6fbff" opacity="0"/><path id="vmen" d="M720 620 H1200" stroke="#9fbcd4" stroke-width="4" opacity="0"/></g>';
  function vCan(port, deg, id) { var a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], b = [port[0] + u[0] * 110, port[1] + u[1] * 110], h = [port[0] - u[0] * 24, port[1] - u[1] * 24];
    return '<g id="' + id + '" opacity="0"><path d="M' + f(port[0]) + ' ' + f(port[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke="#9aa6b2" stroke-width="18" stroke-linecap="round"/><path d="M' + f(port[0]) + ' ' + f(port[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke="#e4e9ef" stroke-width="10"/><path d="M' + f(h[0]) + ' ' + f(h[1]) + 'L' + f(port[0]) + ' ' + f(port[1]) + '" stroke="#3a7bd5" stroke-width="34"/></g>'; }
  var V_flap = (function () { var p = sp(16, SRI - 3), q = sp(14, SRI - 40), r = sp(9, SRI - 34); return 'M' + f(p[0]) + ' ' + f(p[1]) + ' Q' + f(q[0]) + ' ' + f(q[1]) + ' ' + f(r[0]) + ' ' + f(r[1]); })();
  var V_sec =
    '<path id="vhya" d="' + A.arc(SC[0], SC[1], SRI - 7, -58, 58) + '" stroke="#9fb4c8" stroke-width="3.5" fill="none" opacity="0"/>' +
    '<path id="vstn" d="' + A.arc(SC[0], SC[1], SRI - 3, -24, 24) + '" stroke="#2f63c4" stroke-width="7" fill="none" opacity="0"/>' +
    '<path id="vflp" d="' + V_flap + '" stroke="#4d7fd2" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>' +
    vCan(V_up, V_dU, 'vcU') + vCan(V_lo, V_dL, 'vcL') +
    '<g id="vlab" opacity="0" font-family="BVP,system-ui,sans-serif" font-weight="700" font-size="24">' + (function () { var a = sp(0, 160), b = sp(0, SRI + 40), c = sp(222, SE.R + 36); return '<text x="' + f(a[0] - 60) + '" y="' + f(a[1] - 160) + '" fill="#5f7d98">Dịch kính</text><text x="' + f(b[0] - 10) + '" y="' + f(b[1] + 64) + '" fill="#b05a3a">Hoàng điểm</text><text x="' + f(c[0] - 150) + '" y="' + f(c[1] - 6) + '" fill="#2c5fa8">Trocar · pars plana</text>'; })() + '</g>';
  // khung đáy mắt: vùng nhuộm quanh hoàng điểm, bóc vòng tròn (mặt nạ vẽ dần), vạt màng chạy theo mép bóc
  var FV = A.P.fundus.fovea, FR = 150;
  var V_fun = '<defs><mask id="v-pm" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect x="0" y="0" width="1600" height="900" fill="#fff"/><circle id="vpm" cx="' + FV[0] + '" cy="' + FV[1] + '" r="' + (FR / 2) + '" fill="none" stroke="#000" stroke-width="' + (FR + 6) + '" transform="rotate(-90 ' + FV[0] + ' ' + FV[1] + ')" opacity="0"/></mask></defs>' +
    '<circle id="vfs" cx="' + FV[0] + '" cy="' + FV[1] + '" r="' + FR + '" fill="#2f63c4" opacity="0" mask="url(#v-pm)"/>' +
    '<g id="vffl" opacity="0"><g id="vffr"><path d="M' + (FV[0] + FR - 12) + ' ' + (FV[1] - 26) + ' C' + (FV[0] + FR + 30) + ' ' + (FV[1] - 30) + ' ' + (FV[0] + FR + 44) + ' ' + (FV[1] + 6) + ' ' + (FV[0] + FR + 22) + ' ' + (FV[1] + 28) + ' C' + (FV[0] + FR + 4) + ' ' + (FV[1] + 40) + ' ' + (FV[0] + FR - 16) + ' ' + (FV[1] + 20) + ' ' + (FV[0] + FR - 12) + ' ' + (FV[1] - 26) + ' Z" fill="#6f98e0" fill-opacity=".85" stroke="#3f6fc4" stroke-width="2"/></g></g>';
  function vfp(a, r) { return pol(FV[0], FV[1], r, a); }
  var V_fpKf = (function () { var k = [], n = 18, i; var p0 = vfp(-90, FR + 18); k.push([0, p0[0] - 260, p0[1] - 260, 40, 0, 'e'], [.14, p0[0], p0[1], 40, 1, 'e']); for (i = 1; i <= n; i++) { var a = -90 + 330 * i / n, p = vfp(a, FR + 18); k.push([.18 + .62 * i / n, p[0], p[1], 40, 1]); } var pe = vfp(240, FR + 18); k.push([.9, pe[0] - 80, pe[1] - 120, 40, 1, 'e'], [1, pe[0] - 300, pe[1] - 360, 40, 0, 'e']); return k; })();
  // kìm vi phẫu ảnh thật trong mặt cắt: thân kìm 20,7 px/mm ⇒ ×1,33 = 27,5 px/mm
  var V_tgt = [SC[0] + SRI - 22, SC[1] - 8];
  function vAlong(t, back) { var a = V_dU * Math.PI / 180; return [V_up[0] + Math.cos(a) * t - (back || 0), V_up[1] + Math.sin(a) * t]; }
  function makeVR(kind) {
    var ilm = kind === 'ilm', mem = ilm ? 'màng giới hạn trong võng mạc' : 'màng trước võng mạc';
    var Fang = Math.atan2(V_tgt[1] - V_up[1], V_tgt[0] - V_up[0]) * 180 / Math.PI;
    var fpOut = vAlong(-520), fpIn = vAlong(70);
    var kit = [
      { k: 'troc', n: 'Dao chọc củng mạc', mani: { g: 'trocar', n: 'Trocar Kit MANI · 23G · 25G · 27G', thumb: 'trocar-3' } },
      { k: 'kvp', n: 'Dụng cụ tạo vạt, kẹp bóc màng nội nhãn', mani: { g: 'kvp', n: 'Kìm vi phẫu MANI', thumb: 'p-forceps' } },
      { k: 'micro', grp: 'tb', icon: 'micro', n: 'Kính hiển vi phẫu thuật' },
      { k: 'prism', grp: 'tb', icon: 'prism', n: 'Bộ lăng kính phẫu thuật' },
      { k: 'vitM', grp: 'tb', icon: 'vitM', n: 'Máy cắt dịch kính và các vật tư đi kèm' },
      { k: 'light', grp: 'tb', icon: 'light', n: 'Nguồn phát sáng và các vật tư đi kèm' },
      { k: 'cam', grp: 'tb', icon: 'camera', n: 'Máy camera nội nhãn và các vật tư đi kèm' },
      { k: 'cau', grp: 'tb', icon: 'cautery', n: 'Máy điện đông và các vật tư đi kèm' },
      { k: 'las', grp: 'tb', icon: 'laser', n: 'Máy laser và các vật tư đi kèm' },
      { k: 'cry', grp: 'tb', icon: 'cryo', n: 'Máy lạnh đông và các vật tư đi kèm' },
      { k: 'bdc', grp: 'vp', icon: 'forceps', n: 'Bộ dụng cụ mổ bán phần sau' },
      { k: 'spec', grp: 'vp', icon: 'speculum', n: 'Vành mi', d: 'mục 5.4' },
      { k: 'dye', grp: 'vt', icon: 'dye', n: 'Chất nhuộm dịch kính, nhuộm màng' },
      { k: 'gas', grp: 'vt', icon: 'gas', n: 'Khí nở nội nhãn' }
    ].concat(ilm ? [{ k: 'oil', grp: 'vt', icon: 'oil', n: 'Dầu silicone' }] : []).concat([
      { k: 'chi', grp: 'vt', icon: 'needle', n: 'Chỉ phẫu thuật các loại' },
      { k: 'ovd', grp: 'vt', icon: 'cannula', n: 'Chất nhầy, kim tưới nước' },
      { k: 'syr', grp: 'vt', icon: 'syringe', n: 'Bơm, kim tiêm, dây truyền dịch các loại' },
      { k: 'tape', grp: 'vt', icon: 'tape', n: 'Băng dính, dán mi' },
      { k: 'gauze', grp: 'vt', icon: 'gauze', n: 'Tăm bông, gạc miếng vô trùng' },
      { k: 'blood', grp: 'vt', icon: 'gauze', n: 'Vật tư thấm máu' },
      { k: 'glv', grp: 'vt', icon: 'gloves', n: 'Găng tay khám, găng tay vô trùng' },
      { k: 'ks', grp: 'th', icon: 'drop', n: 'Kháng sinh, chống viêm' },
      { k: 'cm', grp: 'th', icon: 'drop', n: ilm ? 'Thuốc cầm máu hoặc/và thuốc co mạch' : 'Thuốc cầm máu, thuốc co mạch' },
      { k: 'bss', grp: 'th', icon: 'drop', n: ilm ? 'Dung dịch đẳng trương (NaCl 0,9%,…)' : 'Dung dịch truyền đẳng trương' },
      { k: 'sat', grp: 'th', icon: 'drop', n: 'Dung dịch sát trùng' },
      { k: 'te', grp: 'th', icon: 'drop', n: 'Thuốc tê tại chỗ' }
    ]);
    function trocKf(clock, t0) { var p = V_PORT[clock], a = vIn(clock), r = a * Math.PI / 180, out = [p[0] - Math.cos(r) * 420, p[1] - Math.sin(r) * 420], inn = [p[0] + Math.cos(r) * 60, p[1] + Math.sin(r) * 60];
      return [[0, out[0], out[1], a, 0], [t0, out[0], out[1], a, 0], [t0 + .06, p[0] - Math.cos(r) * 160, p[1] - Math.sin(r) * 160, a, 1], [t0 + .14, p[0], p[1], a, 1], [t0 + .2, inn[0], inn[1], a, 1], [t0 + .26, out[0], out[1], a, 0], [1, out[0], out[1], a, 0]]; }
    var fpKf = [[0, fpOut[0], fpOut[1], Fang, 0], [.12, vAlong(-60)[0], vAlong(-60)[1], Fang, 1], [.3, fpIn[0], fpIn[1], Fang, 1], [.6, V_tgt[0], V_tgt[1], Fang, 1], [1, V_tgt[0], V_tgt[1], Fang, 1]];
    return {
      id: 'vr-' + kind, ck: 'mat', card: ilm, title: ilm ? 'Bóc màng giới hạn trong võng mạc' : 'Bóc màng trước võng mạc', short: ilm ? 'Bóc màng giới hạn trong' : 'Bóc màng trước võng mạc',
      qd: 'Quy trình kỹ thuật Bộ Y tế · QĐ 3517/QĐ-BYT · số ' + (ilm ? '202' : '201'), ids: [ilm ? 'm9-208' : 'm9-207'], main: ilm ? 'm9-208' : 'm9-207',
      src: 'Bước, thiết bị: QĐ 3517/QĐ-BYT (quy trình ' + (ilm ? '202' : '201') + '). Sản phẩm MANI: catalogue Kìm vi phẫu MANI S0038 (tiếng Việt), IFU Kìm vi phẫu Ver.1, catalogue Trocar Kit MANI S0011.',
      pace: 1.2,
      views: { eyeFront: { top: V_top }, eyeSection: { lens: V_lens, top: V_sec }, fundus: { top: V_fun } },
      insetViews: ['fundus'],
      kit: kit,
      steps: [
        { label: 'Chuẩn bị', no: '5.4', q: 'Tiến hành vô cảm. Sát khuẩn mắt cần thực hiện kỹ thuật, trải săng vô khuẩn, dán mi (nếu có), đặt vành mi.',
          use: ['te', 'sat', 'spec', 'glv', 'tape'],
          shots: [
            { cam: [160, 10, 1280, 720], dur: 6400, fx: [{ id: 'drpU', k: 'fade', t: [.02, .2] }, { id: 'drpL', k: 'fade', t: [.02, .2] }, { id: 'lshU', k: 'fade', from: .85, to: .12, t: [.04, .2] }, { id: 'lshL', k: 'fade', from: .85, to: .12, t: [.04, .2] },
              { id: 'speU', k: 'fade', t: [.24, .38] }, { id: 'speL', k: 'fade', t: [.24, .38] }, { id: 'speS', k: 'fade', t: [.24, .38] },
              { id: 'lidU', k: 'tf', from: LID_U0, to: LID_1, c: C, t: [.42, .86] }, { id: 'lidL', k: 'tf', from: LID_L0, to: LID_1, c: C, t: [.42, .86] }] }
          ] },
        { label: 'Đặt trocar qua pars plana', no: '6.1', q: 'Tạo đường vào nhãn cầu bằng dao chọc củng mạc hoặc trocar 23G/25G/27G theo 3 đường qua vùng pars plana (cách rìa 3,5 mm với mắt còn thể thủy tinh và 3 mm với mắt đã lấy thể thủy tinh hoặc đặt thể thủy tinh nhân tạo; có thể cách rìa <3 mm trong trường hợp cụ thể).',
          use: ['troc', 'micro'],
          mani: { g: 'trocar', img: 'trocar-3', n: 'Trocar Kit MANI', code: 'MTK23S · MTK25S · MTK27S · 3 trocar + 1 kim truyền dịch / ca' },
          shots: [
            { cam: [160, 10, 1280, 720], dur: 5200, cap: 'Đo, đánh dấu 3 vị trí qua vùng pars plana, cách rìa 3,5 mm với mắt còn thể thủy tinh (thước đo 3 mm, 4 mm có sẵn trên tay cầm trocar MANI).',
              fx: [{ id: 'vpp', k: 'fade', t: [.1, .4] }, { id: 'vppL', k: 'fade', t: [.3, .5] }] },
            { cam: [160, 10, 1280, 720], dur: 11000, cap: 'Đặt lần lượt 3 trocar: lưỡi trocar đi vào củng mạc, rút tay cầm, canuyn có van nằm lại trên nhãn cầu.',
              tools: [{ inst: 'trocarV', w: 1500, kf: trocKf(8, .02) }, { inst: 'trocarV', w: 1500, kf: trocKf(10, .34) }, { inst: 'trocarV', w: 1500, kf: trocKf(2, .66) }],
              fx: [{ id: 'vh8', k: 'fade', t: [.2, .26] }, { id: 'vh10', k: 'fade', t: [.52, .58] }, { id: 'vh2', k: 'fade', t: [.84, .9] }, { id: 'vpp', k: 'fade', from: 1, to: 0, t: [.88, 1] }, { id: 'vppL', k: 'fade', from: 1, to: 0, t: [.88, 1] }] },
            { cam: [160, 10, 1280, 720], dur: 14000, drift: false, hero: { img: 'trocar-3', img2: 'trocar-use', g: 'trocar', n: 'Trocar Kit MANI', sub: 'Trocar 23G/25G/27G trong quy trình',
              pts: ['Lưỡi trocar sắc, đi vào củng mạc nhẹ nhàng, ít sang chấn.', 'Van trên canuyn đóng kín, hạn chế rò dịch.', 'Kim truyền dịch nối thẳng vào cổng mà không cần tháo van.', 'Tay cầm công thái học, có thước đo 3 mm và 4 mm.'],
              code: 'Mã màu theo cỡ 23G · 25G · 27G · trocar và kim truyền dịch đóng gói riêng (MTR, MIC), dùng làm cổng thứ tư hoặc dự phòng' } }
          ] },
        { label: 'Kim truyền dịch', no: '6.2', q: 'Cố định kim truyền dịch vào nhãn cầu. Đặt đèn chandelier (nếu cần).',
          use: ['bss', 'syr'],
          shots: [
            { cam: [160, 10, 1280, 720], dur: 5200, fx: [{ id: 'vinf', k: 'fade', t: [.1, .5] }, { id: 'vinc', k: 'fade', t: [.4, .6] }] }
          ] },
        { label: 'Cắt dịch kính', no: '6.3', q: 'Tiến hành cắt dịch kính dưới sinh hiển vi phẫu thuật với hệ thống lăng kính gián tiếp và đèn nội nhãn hoặc với hệ thống camera nội nhãn hoặc đèn lạnh. Cắt dịch kính từ trung tâm ra chu biên, có thể nhuộm dịch kính bằng corticosteroid hoặc thuốc nhuộm để dễ quan sát dịch kính hơn. Làm bong dịch kính sau. Cắt sạch dịch kính.',
          use: ['vitM', 'light', 'prism', 'micro'],
          shots: [
            { view: 'eyeSection', turn: true, turnMs: 1800, cam: [380, 60, 1100, 619], dur: 5200, cap: 'Chuyển sang mặt cắt dọc nhãn cầu để thấy dịch kính, võng mạc và hoàng điểm: hai canuyn trocar nằm ở vùng pars plana.',
              fx: [{ id: 'vcU', k: 'fade', t: [.3, .45] }, { id: 'vcL', k: 'fade', t: [.3, .45] }, { id: 'vlab', k: 'fade', t: [.4, .6] }, { id: 'vhya', k: 'fade', to: .9, t: [.4, .6] }] },
            { cam: [380, 60, 1100, 619], dur: 10400, cap: 'Cắt dịch kính từ trung tâm ra chu biên dưới đèn nội nhãn.',
              tools: [{ inst: 'lightpipe', w: 1320, port: V_lo, portC: SC, kf: [[0, V_lo[0] - 300, V_lo[1] + 270, V_dL, 0], [.1, V_lo[0] + 40 * Math.cos(V_dL * Math.PI / 180), V_lo[1] + 40 * Math.sin(V_dL * Math.PI / 180), V_dL, 1], [.3, 860, 520, V_dL - 10, 1], [.6, 940, 470, V_dL - 20, 1], [.9, 900, 400, V_dL - 30, 1], [1, 900, 420, V_dL - 26, 1]] },
                      { inst: 'vitrector', w: 1320, port: V_up, portC: SC, wiggle: 1.2, kf: [[0, V_up[0] - 300, V_up[1] - 270, V_dU, 0], [.12, V_up[0] + 40 * Math.cos(V_dU * Math.PI / 180), V_up[1] + 40 * Math.sin(V_dU * Math.PI / 180), V_dU, 1], [.28, 900, 440, V_dU, 1], [.45, 960, 380, V_dU, 1], [.6, 1010, 500, V_dU, 1], [.75, 1080, 330, V_dU, 1], [.9, 1070, 590, V_dU, 1], [1, 1000, 450, V_dU, 1]] }],
              fx: [{ id: 'vlab', k: 'fade', from: 1, to: 0, t: [0, .1] }, { id: 'vfC', k: 'fade', from: .9, to: 0, t: [.25, .55] }, { id: 'vfP', k: 'fade', from: .9, to: 0, t: [.55, .95] }, { id: 'vgel', k: 'fade', from: .45, to: .12, t: [.3, .95] }] },
            { cam: [700, 160, 600, 338], dur: 8000, cap: 'Làm bong dịch kính sau: đầu cắt hút nhấc màng hyaloid sau khỏi bề mặt võng mạc, rồi cắt sạch dịch kính.',
              tools: [{ inst: 'lightpipe', w: 1320, port: V_lo, portC: SC, kf: [[0, 900, 420, V_dL - 26, 1], [1, 940, 470, V_dL - 18, 1]] },
                      { inst: 'vitrector', w: 1320, port: V_up, portC: SC, kf: [[0, 1000, 450, V_dU, 1], [.25, 1142, 446, V_dU, 1], [.6, 1080, 440, V_dU, 1], [.85, 1040, 360, V_dU, 1], [1, 1000, 450, V_dU, 1]] }],
              fx: [{ id: 'vhya', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, 0, .82, .82], c: SC, t: [.25, .6] }, { id: 'vhya', k: 'fade', from: .9, to: 0, t: [.6, .9] }, { id: 'vgel', k: 'fade', from: .12, to: 0, t: [.6, .95] }] }
          ] },
        { label: 'Nhuộm màng', no: '6.4', q: ilm ? 'Nhuộm màng trước võng mạc bằng thuốc nhuộm màng và/hoặc corticosteroid dạng huyền dịch' : 'Nhuộm màng trước võng mạc bằng thuốc nhuộm màng và/hoặc Corticosteroid dạng huyền dịch.',
          use: ['dye', 'syr'],
          shots: [
            { cam: [700, 160, 600, 338], dur: 6400, cap: 'Bơm thuốc nhuộm màng lên vùng hoàng điểm: màng bắt màu, dễ nhìn thấy để bóc.',
              tools: [{ inst: 'cannula', w: 760, port: V_up, portC: SC, kf: [[0, V_up[0] - 300, V_up[1] - 270, V_dU, 0], [.16, V_up[0] + 40 * Math.cos(V_dU * Math.PI / 180), V_up[1] + 40 * Math.sin(V_dU * Math.PI / 180), V_dU, 1], [.4, 1120, 440, V_dU, 1], [.75, 1124, 446, V_dU, 1], [1, V_up[0] - 300, V_up[1] - 270, V_dU, 0]] }],
              fx: [{ id: 'vstn', k: 'draw', t: [.42, .78] }] }
          ] },
        { label: 'Bóc ' + (ilm ? 'màng giới hạn trong' : 'màng trước võng mạc'), no: '6.5', q: 'Dùng dụng cụ tạo vạt bóc màng và kẹp nội nhãn bóc sạch ' + mem + '.',
          use: ['kvp', 'light'],
          mani: { g: 'kvp', img: 'p-forceps', n: 'Kìm vi phẫu MANI', code: (ilm ? 'Dạng ILM MIL25A28 · MIL27A28 · ' : '') + 'dạng tròn MRD · dạng vuông MSQ · 25G, 27G' },
          shots: [
            { cam: [560, 100, 800, 450], dur: 9000, cap: 'Đưa kìm vi phẫu qua canuyn khi đầu kìm đóng; đầu kìm tới bề mặt hoàng điểm, kẹp tạo vạt màng.',
              tools: [{ img: 'fp-full', w: 4790, port: V_up, portC: SC, kf: fpKf }],
              inset: { view: 'fundus', cam: [480, 250, 640, 360], label: 'Đáy mắt · vùng hoàng điểm đã nhuộm' },
              fx: [{ id: 'vfs', k: 'fade', to: .42, inset: true, t: [0, .15] }, { id: 'vflp', k: 'fade', t: [.66, .78] }, { id: 'vffl', k: 'fade', inset: true, t: [.66, .78] }, { id: 'vffr', k: 'tf', inset: true, from: [0, 0, -90, 1, 1], to: [0, 0, -90, 1, 1], c: FV }] },
            { cam: [0, 0, 1600, 900], dur: 15000, drift: false, demo: { anim: 'fpPosition', k: 'Kìm vi phẫu MANI · định vị chính xác', n: 'Kẹp màng đúng vị trí mục tiêu',
              pts: ['Đầu kìm đóng mở nhờ chuyển động tịnh tiến của thân kìm.', 'Đầu kìm luôn giữ ổn định trên trục, không bị co rút khi bóp tay cầm.', 'Giúp kẹp màng chính xác tại vị trí mục tiêu.'], at: [.12, .46, .64],
              src: 'Catalogue Kìm vi phẫu MANI S0038 (tiếng Việt)' } },
            { cam: [560, 100, 800, 450], dur: 11000, cap: 'Bóc ' + mem + ' theo vòng tròn quanh hoàng điểm: vạt màng được kéo vòng theo mép bóc tới khi bóc sạch vùng đã nhuộm.',
              tools: [{ img: 'fp-full', w: 4790, port: V_up, portC: SC, kf: [[0, V_tgt[0], V_tgt[1], Fang, 1], [.3, V_tgt[0] - 10, V_tgt[1] - 46, Fang, 1], [.6, V_tgt[0] - 12, V_tgt[1] + 40, Fang, 1], [.85, V_tgt[0] - 30, V_tgt[1] - 10, Fang, 1], [1, fpOut[0], fpOut[1], Fang, 0]] },
                      { inst: 'fpTop', w: 912, inset: true, lin: true, kf: V_fpKf }],
              inset: { view: 'fundus', cam: [480, 250, 640, 360], label: 'Đáy mắt · bóc màng theo vòng tròn' },
              fx: [{ id: 'vfs', k: 'fade', from: .42, to: .42, inset: true }, { id: 'vpm', k: 'fade', inset: true, t: [.17, .18] }, { id: 'vpm', k: 'fade', t: [.17, .18] },
                { id: 'vpm', k: 'draw', inset: true, t: [.18, .8], lin: true, show: false }, { id: 'vpm', k: 'draw', t: [.18, .8], lin: true, show: false },
                { id: 'vffr', k: 'tf', inset: true, from: [0, 0, -90, 1, 1], to: [0, 0, 240, 1, 1], c: FV, t: [.18, .8], lin: true }, { id: 'vffl', k: 'fade', from: 1, to: 0, inset: true, t: [.84, .92] },
                { id: 'vstn', k: 'fade', from: 1, to: .12, t: [.2, .85] }, { id: 'vflp', k: 'fade', from: 1, to: 0, t: [.85, .95] }] },
            { cam: [0, 0, 1600, 900], dur: 17000, drift: false, demo: { anim: 'fpRigid', k: 'Kìm vi phẫu MANI · ống gia cố', n: 'Độ cứng vượt trội',
              pts: ['Ống gia cố giúp dụng cụ 25G/27G đạt độ cứng tương đương mức 23G.', 'Ảnh độ võng của thân kìm dưới tải trọng 0,5 N: 27G có ống gia cố và 27G không có ống gia cố.', 'Thân kìm cứng vững: khi xoay quanh cổng trocar, đầu kìm tới đúng điểm cần kẹp, tăng khả năng kiểm soát và độ chính xác.'], at: [.1, .32, .66],
              src: 'Catalogue Kìm vi phẫu MANI S0038 (tiếng Việt) · phần trong mắt là hình minh họa cơ chế' } },
            { cam: [0, 0, 1600, 900], dur: 17000, drift: false, demo: { anim: 'fpSlider', k: 'Kìm vi phẫu MANI · nút trượt, hai dòng tay cầm', n: 'Chọn theo trục nhãn cầu',
              pts: ['Nút trượt điều chỉnh chiều dài phần thân kìm lộ ra.', 'Tay cầm bản rộng, thân kìm 28 mm: mắt có trục nhãn cầu bình thường; phần lộ ra 17 ± 1 đến 28 ± 1 mm.', 'Tay cầm mảnh, thân kìm 33 mm: mắt có trục nhãn cầu dài; phần lộ ra 22 ± 1 đến 33 ± 1 mm.'], at: [.08, .32, .72],
              src: 'Catalogue Kìm vi phẫu MANI S0038 (tiếng Việt) · tỉ lệ mắt 24 mm và 30 mm' } },
            { cam: [0, 0, 1600, 900], dur: 13000, drift: false, demo: { anim: 'fpTips', k: 'Kìm vi phẫu MANI · đầu kìm', n: 'Các dạng đầu kìm',
              pts: ['Dạng tròn, dạng vuông: 25G, 27G, cả hai dòng tay cầm.', 'Dạng ILM (bóc màng giới hạn trong): tay cầm bản rộng, MIL25A28 · MIL27A28.'], at: [.2, .45],
              src: 'Catalogue Kìm vi phẫu MANI S0038 (tiếng Việt)' } },
            { cam: [0, 0, 1600, 900], dur: 14000, drift: false, hero: { img: 'p-forceps', img2: 'fp-open', g: 'kvp', n: 'Kìm vi phẫu MANI', sub: 'Kẹp bóc màng nội nhãn trong quy trình',
              pts: ['Chính xác như đầu ngón tay: lực bóp được tối ưu giúp thao tác tự nhiên, dễ kiểm soát, đồng thời giảm run tay.', 'Lực bóp ban đầu được tối ưu giúp tránh đầu kìm di chuyển ngoài ý muốn; lực bóp ổn định trong suốt hành trình bóp.', 'Tay cầm bóp được sâu hơn, giúp kiểm soát việc mở và đóng đầu kìm tốt hơn.'],
              code: '10 mã · 25G, 27G · đưa vào và rút ra qua canuyn khi đầu kìm đóng · dùng canuyn cùng gauge với kìm' } }
          ] },
        { label: 'Rách võng mạc (nếu có)', no: '6.6', q: 'Trong trường hợp có rách võng mạc: đốt cầm máu, trao đổi khí - dịch, laser và/hoặc lạnh đông vết rách võng mạc.',
          use: ['cau', 'las', 'cry'],
          shots: [{ cam: [380, 60, 1100, 619], dur: 5200 }] },
        { label: 'Khí nở nội nhãn', no: '6.7', q: 'Bơm khí nở nội nhãn (nếu cần)' + (ilm ? '' : '.'),
          use: ['gas', 'syr'],
          shots: [
            { cam: [380, 60, 1100, 619], dur: 6400, cap: 'Bơm khí nở nội nhãn (nếu cần): khí thay thế dịch trong buồng dịch kính, áp lên vùng võng mạc vừa bóc màng.',
              fx: [{ id: 'vgas', k: 'fade', to: .85, t: [.1, .7] }, { id: 'vmen', k: 'fade', t: [.4, .7] }] }
          ] },
        { label: 'Rút trocar, đóng vết mổ', no: '6.8', q: 'Đóng vết mổ: rút trocar, có thể khâu đóng các vết mở nhãn cầu. Có thể tiêm kháng sinh kết hợp chống viêm cạnh nhãn cầu hoặc dưới kết mạc. Tra thuốc kháng sinh kết hợp chống viêm tại mắt. Băng mắt.',
          use: ['chi', 'ks', 'gauze', 'tape'],
          shots: [
            { view: 'eyeFront', turn: true, turnMs: 1800, cam: [160, 10, 1280, 720], dur: 7600, cap: 'Rút các canuyn trocar, kiểm tra vết mở nhãn cầu, có thể khâu đóng nếu cần.',
              fx: [{ id: 'vinf', k: 'fade', from: 1, to: 0, t: [.3, .45] }, { id: 'vinc', k: 'fade', from: 1, to: 0, t: [.3, .45] }, { id: 'vh8', k: 'fade', from: 1, to: 0, t: [.4, .5] }, { id: 'vh10', k: 'fade', from: 1, to: 0, t: [.52, .62] }, { id: 'vh2', k: 'fade', from: 1, to: 0, t: [.64, .74] }] },
            { cam: [160, 10, 1280, 720], dur: 5600, cap: 'Tra thuốc kháng sinh kết hợp chống viêm tại mắt. Băng mắt.',
              fx: [{ id: 'speU', k: 'fade', from: 1, to: 0, t: [.05, .3] }, { id: 'speL', k: 'fade', from: 1, to: 0, t: [.05, .3] }, { id: 'speS', k: 'fade', from: 1, to: 0, t: [.05, .3] },
                { id: 'drpU', k: 'fade', from: 1, to: 0, t: [.25, .5] }, { id: 'drpL', k: 'fade', from: 1, to: 0, t: [.25, .5] }, { id: 'lshU', k: 'fade', from: .12, to: .85, t: [.25, .5] }, { id: 'lshL', k: 'fade', from: .12, to: .85, t: [.25, .5] },
                { id: 'lidU', k: 'tf', from: LID_1, to: LID_U0, c: C, t: [.35, .9] }, { id: 'lidL', k: 'tf', from: LID_1, to: LID_L0, c: C, t: [.35, .9] }] }
          ] }
      ]
    };
  }
  var vrIlm = makeVR('ilm'), vrErm = makeVR('erm');

  window.STORIES = window.STORIES || {}; window.STORY_OF = window.STORY_OF || {}; // id kỹ thuật ⇒ kịch bản
  window.STORY_REG = function (key, story) { window.STORIES[key] = story; story.ids.forEach(function (id) { window.STORY_OF[id] = key; }); };
  window.STORY_REG('phaco', phaco);
  window.STORY_REG('trab', trab);
  window.STORY_REG('vr-ilm', vrIlm);
  window.STORY_REG('vr-erm', vrErm);
})();
