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
  window.STORY_PARTS = { lids: lids, LID_U0: LID_U0, LID_L0: LID_L0, LID_1: LID_1 }; // dùng lại ở kịch bản khác (mở vùng bè)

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
            code: 'Dải bề rộng 1,0 đến 3,5 mm · bản đầu ngắn MSL-SH · bản an toàn MSL-SK · cán màu đỏ' } }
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
        ] },
      { label: 'Công nghệ lưỡi dao MANI', q: 'Mặt vát MANI, cạnh cắt mài ngang và xử lý chống chói là ba đặc điểm của lưỡi dao, giúp đường rạch sạch, ổn định và dễ quan sát dưới kính hiển vi.',
        use: ['msl', 'mst'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 15000, reveal: [
            { img: 'tech-bevel', n: 'Mặt vát MANI', d: 'Mũi dao đi gần thẳng, cạnh bên chìm nhẹ, vết rạch dễ tự đóng' },
            { img: 'tech-edge', n: 'Cạnh cắt mài ngang', d: 'Hướng mài vuông góc với cạnh lưỡi: cạnh cắt sắc, vết cắt đồng đều' },
            { img: 'tech-ng-front', n: 'Xử lý chống chói', d: 'Ngăn phản xạ ánh sáng dưới kính hiển vi, tỷ lệ phản xạ ≤ 6,5 %' }] }
        ] }
    ]
  };

  window.STORIES = window.STORIES || {}; window.STORIES.phaco = phaco;
  window.STORY_OF = window.STORY_OF || {}; // id kỹ thuật ⇒ kịch bản
  Object.keys(window.STORIES).forEach(function (k) { window.STORIES[k].ids.forEach(function (id) { window.STORY_OF[id] = k; }); });
})();
