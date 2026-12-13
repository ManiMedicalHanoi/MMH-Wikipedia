/* MMH Wikipedia v2.0 — bộ hình giải phẫu NỔI dùng chung (vector, nét ở mọi độ phân giải kể cả 4K).
   Khung thế giới 1600 × 900. Ánh sáng chung: từ trên-trái. Chỉ dùng gradient (không filter nặng) để máy quay phóng to mượt.
   Mỗi view trả về chuỗi SVG <g>; điểm giải phẫu đặt tên ở ANAT.P[view] để kịch bản (stories.js) neo dụng cụ, đường rạch.
   Views: eyeFront (nhãn cầu nhìn chính diện) · eyeSection (mặt cắt dọc, giác mạc quay trái) · gonio (góc tiền phòng qua kính soi góc)
          toothSection (răng hàm lớn cắt dọc) · toothCrown (răng hàm nhìn ngoài, trên lợi)
          fundus (đáy mắt qua hệ thống góc rộng) · macula (mặt cắt hoàng điểm phóng to, các lớp võng mạc) */
(function () {
  'use strict';
  var R = Math.PI / 180;
  function f(n) { return Math.round(n * 10) / 10; }
  function pol(cx, cy, r, deg) { return [cx + r * Math.cos(deg * R), cy + r * Math.sin(deg * R)]; }
  function arc(cx, cy, r, a0, a1) { var p = pol(cx, cy, r, a0), q = pol(cx, cy, r, a1), lg = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0; return 'M' + f(p[0]) + ' ' + f(p[1]) + 'A' + r + ' ' + r + ' 0 ' + lg + ' ' + sw + ' ' + f(q[0]) + ' ' + f(q[1]); }
  function ring(cx, cy, r1, r2, a0, a1) { var p1 = pol(cx, cy, r2, a0), p2 = pol(cx, cy, r2, a1), p3 = pol(cx, cy, r1, a1), p4 = pol(cx, cy, r1, a0), lg = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'A' + r2 + ' ' + r2 + ' 0 ' + lg + ' 1 ' + f(p2[0]) + ' ' + f(p2[1]) + 'L' + f(p3[0]) + ' ' + f(p3[1]) + 'A' + r1 + ' ' + r1 + ' 0 ' + lg + ' 0 ' + f(p4[0]) + ' ' + f(p4[1]) + 'Z'; }
  // giả ngẫu nhiên ổn định (hình giống nhau mỗi lần vẽ)
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- defs chung ---------- */
  var DEFS = '<defs>' +
    // nhãn cầu
    '<radialGradient id="a-scl" cx=".38" cy=".30" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f3f5f8"/><stop offset=".82" stop-color="#d9e0e8"/><stop offset="1" stop-color="#aebccb"/></radialGradient>' +
    '<radialGradient id="a-ao" cx=".72" cy=".80" r=".75"><stop offset="0" stop-color="#4b5d72" stop-opacity=".24"/><stop offset="1" stop-color="#4b5d72" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="a-irs" cx=".5" cy=".5" r=".5"><stop offset=".38" stop-color="#8cc7ee"/><stop offset=".55" stop-color="#3f8bcd"/><stop offset=".82" stop-color="#1b5394"/><stop offset="1" stop-color="#0b2a52"/></radialGradient>' +
    '<radialGradient id="a-irsh" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>' +
    '<radialGradient id="a-pup" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#1b0d0d"/><stop offset=".7" stop-color="#050709"/><stop offset="1" stop-color="#000"/></radialGradient>' +
    '<radialGradient id="a-cor" cx=".32" cy=".26" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".92"/><stop offset=".28" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="a-limb" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#9fb0c2" stop-opacity="0"/><stop offset=".94" stop-color="#8a9db2" stop-opacity=".55"/><stop offset="1" stop-color="#c9d3de" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="a-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0e1724" stop-opacity=".22"/><stop offset="1" stop-color="#0e1724" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="a-conj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d6d2"/><stop offset="1" stop-color="#eebcb6"/></linearGradient>' +
    '<linearGradient id="a-ptery" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9a59c"/><stop offset=".7" stop-color="#f1c3bb"/><stop offset="1" stop-color="#f7ddd6"/></linearGradient>' +
    // mặt cắt
    '<linearGradient id="a-sclS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef1f4"/><stop offset="1" stop-color="#d3dbe3"/></linearGradient>' +
    '<radialGradient id="a-vit" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f6fa"/><stop offset="1" stop-color="#e3edf5"/></radialGradient>' +
    '<linearGradient id="a-ret" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2b48f"/><stop offset="1" stop-color="#e48f6a"/></linearGradient>' +
    '<linearGradient id="a-chor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c3a36"/><stop offset="1" stop-color="#6e2220"/></linearGradient>' +
    '<radialGradient id="a-lens" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fffdf5"/><stop offset=".6" stop-color="#f6efd9"/><stop offset="1" stop-color="#e5d8b4"/></radialGradient>' +
    '<linearGradient id="a-cil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e4a3c"/><stop offset="1" stop-color="#b8705e"/></linearGradient>' +
    '<linearGradient id="a-aq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef7fc"/><stop offset="1" stop-color="#e2f0f8"/></linearGradient>' +
    '<linearGradient id="a-corS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6fbff"/><stop offset="1" stop-color="#dfeaf3"/></linearGradient>' +
    '<linearGradient id="a-nerve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e7c9"/><stop offset=".5" stop-color="#efd9ad"/><stop offset="1" stop-color="#e0c48e"/></linearGradient>' +
    // răng
    '<linearGradient id="a-enam" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#f6f4ee"/><stop offset=".85" stop-color="#e4e3dc"/><stop offset="1" stop-color="#d4d6d0"/></linearGradient>' +
    '<linearGradient id="a-dent" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf0d6"/><stop offset=".6" stop-color="#f1deb4"/><stop offset="1" stop-color="#e2c993"/></linearGradient>' +
    '<linearGradient id="a-pulp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f08a86"/><stop offset=".6" stop-color="#d9564f"/><stop offset="1" stop-color="#b8403b"/></linearGradient>' +
    '<linearGradient id="a-ging" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4b4b2"/><stop offset=".6" stop-color="#eb9c9b"/><stop offset="1" stop-color="#de8b8a"/></linearGradient>' +
    '<linearGradient id="a-bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead3"/><stop offset="1" stop-color="#e6d3ad"/></linearGradient>' +
    '<linearGradient id="a-cav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb486"/><stop offset="1" stop-color="#a8885a"/></linearGradient>' +
    '<linearGradient id="a-car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a2a"/><stop offset="1" stop-color="#9c7342"/></linearGradient>' +
    '<linearGradient id="a-comp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".6" stop-color="#f3efe3"/><stop offset="1" stop-color="#e3ddca"/></linearGradient>' +
    '<linearGradient id="a-bond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c14e" stop-opacity=".9"/><stop offset="1" stop-color="#e3a832" stop-opacity=".9"/></linearGradient>' +
    '<linearGradient id="a-crown" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#f7f5ef"/><stop offset=".8" stop-color="#e2e1da"/><stop offset="1" stop-color="#c9ccc6"/></linearGradient>' +
    '<linearGradient id="a-prep" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fbf1da"/><stop offset=".55" stop-color="#efdcae"/><stop offset="1" stop-color="#d6bd85"/></linearGradient>' +
    '<radialGradient id="a-light" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#8ec5ff" stop-opacity=".75"/><stop offset="1" stop-color="#8ec5ff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="a-hl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    // góc tiền phòng (kính soi góc)
    '<linearGradient id="a-gTM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b58a6e"/><stop offset="1" stop-color="#7a5544"/></linearGradient>' +
    '<linearGradient id="a-gCB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d4a42"/><stop offset="1" stop-color="#3d302b"/></linearGradient>' +
    '<linearGradient id="a-gIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b78b5"/><stop offset="1" stop-color="#1a4a80"/></linearGradient>' +
    '<radialGradient id="a-cav2" cx=".46" cy=".44" r=".62"><stop offset="0" stop-color="#fbfdff"/><stop offset=".62" stop-color="#eef4f9"/><stop offset=".9" stop-color="#d8e4ee"/><stop offset="1" stop-color="#c3d3e1"/></radialGradient>' +
    '<linearGradient id="a-mus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0837a"/><stop offset=".5" stop-color="#c9584f"/><stop offset="1" stop-color="#a8433c"/></linearGradient>' +
    '<linearGradient id="a-boneTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c2c0"/><stop offset="1" stop-color="#e9a19f"/></linearGradient>' +
    '<linearGradient id="a-cort" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe0c2"/><stop offset=".5" stop-color="#fbf3e2"/><stop offset="1" stop-color="#efe0c2"/></linearGradient>' +
    '<linearGradient id="a-limbGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f8f9fa"/><stop offset=".27" stop-color="#f1f3f5"/><stop offset=".36" stop-color="#e9f1f8"/><stop offset="1" stop-color="#e2edf6"/></linearGradient>' +
    '<linearGradient id="a-limbFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3f6f9" stop-opacity="0"/><stop offset=".45" stop-color="#eef3f7" stop-opacity=".9"/><stop offset="1" stop-color="#e6eef5" stop-opacity="0"/></linearGradient>' +
    '<filter id="a-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>' +
    '<filter id="a-tool" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dx="6" dy="14" stdDeviation="9" flood-color="#0e1724" flood-opacity=".28"/></filter>' +
    '</defs>';

  var P = {};

  /* ---------- 1 · Nhãn cầu nhìn chính diện ---------- */
  var E = { cx: 800, cy: 470, R: 380, limb: 172, iris: 160, pup: 88 };
  P.eyeFront = { c: [E.cx, E.cy], limb: E.limb, at: function (clock, r) { var deg = clock * 30 - 90; return pol(E.cx, E.cy, r == null ? E.limb : r, deg); } };
  function eyeFront(o) {
    o = o || {}; var g = '', i, a, rr = rnd(7), PUP = o.pup || E.pup;
    g += '<ellipse cx="' + E.cx + '" cy="868" rx="300" ry="24" fill="url(#a-shadow)"/>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.R + '" fill="url(#a-scl)"/>';
    // mạch máu kết mạc
    g += '<g fill="none" stroke="#cf6f6a" stroke-linecap="round" opacity=".32">';
    for (i = 0; i < 26; i++) {
      a = rr() * 360; var r0 = E.limb + 40 + rr() * 40, r1 = E.R - 10 - rr() * 30, p0 = pol(E.cx, E.cy, r0, a), p1 = pol(E.cx, E.cy, r1, a + (rr() - .5) * 18), m = pol(E.cx, E.cy, (r0 + r1) / 2, a + (rr() - .5) * 22);
      g += '<path d="M' + f(p1[0]) + ' ' + f(p1[1]) + 'Q' + f(m[0]) + ' ' + f(m[1]) + ' ' + f(p0[0]) + ' ' + f(p0[1]) + '" stroke-width="' + f(1 + rr() * 1.6) + '"/>';
    }
    g += '</g>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.R + '" fill="url(#a-ao)"/>';
    if (o.ptery) g += o.ptery; // lớp mộng (nằm trên kết mạc, dưới giác mạc)
    // vùng rìa + mống mắt
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + (E.limb + 14) + '" fill="url(#a-limb)"/>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.iris + '" fill="url(#a-irs)"/>';
    g += '<g stroke="#d9efff" stroke-linecap="round">';
    for (i = 0; i < 120; i++) { a = i * 3 + rr() * 2; var q0 = pol(E.cx, E.cy, PUP + 6 + rr() * 8, a), q1 = pol(E.cx, E.cy, E.iris - 4 - rr() * 18, a + (rr() - .5) * 4); g += '<line x1="' + f(q0[0]) + '" y1="' + f(q0[1]) + '" x2="' + f(q1[0]) + '" y2="' + f(q1[1]) + '" stroke-width="' + f(.5 + rr() * 1.1) + '" stroke-opacity="' + f(.12 + rr() * .3) + '"/>'; }
    g += '</g>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + (PUP + 20) + '" fill="none" stroke="#2a6db0" stroke-width="3" stroke-opacity=".55" stroke-dasharray="5 4"/>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.iris + '" fill="url(#a-irsh)"/>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.iris + '" fill="none" stroke="#0b2347" stroke-width="3" opacity=".6"/>';
    g += '<circle id="a-pupil" cx="' + E.cx + '" cy="' + E.cy + '" r="' + PUP + '" fill="url(#a-pup)"/>';
    if (o.under) g += o.under; // lớp nằm trên mống mắt, dưới bề mặt giác mạc
    // giác mạc: phản quang
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + (E.limb + 4) + '" fill="url(#a-cor)"/>';
    g += '<path d="M' + (E.cx - 92) + ' ' + (E.cy - 84) + 'q34 -34 82 -40 q-14 22 -12 44 q-34 2 -70 -4z" fill="#fff" opacity=".78"/>';
    g += '<circle cx="' + (E.cx + 66) + '" cy="' + (E.cy + 72) + '" r="5" fill="#fff" opacity=".7"/>';
    g += '<ellipse cx="' + (E.cx - 150) + '" cy="' + (E.cy - 170) + '" rx="110" ry="48" fill="#fff" opacity=".55" transform="rotate(-32 ' + (E.cx - 150) + ' ' + (E.cy - 170) + ')" filter="url(#a-soft)"/>';
    g += '<circle cx="' + E.cx + '" cy="' + E.cy + '" r="' + E.R + '" fill="none" stroke="#c7d1dc" stroke-width="1.5"/>';
    if (o.top) g += o.top;
    return '<g class="a-eyeFront">' + g + '</g>';
  }

  /* ---------- 2 · Mặt cắt dọc nhãn cầu (bổ đôi, giác mạc quay sang trái) ---------- */
  // 1 mm ≈ 27,5 (bán kính trong ~12 mm); S.mm = số độ cung ứng với 1 mm trên mặt ngoài. Rìa giác mạc nửa trên ở góc ≈ 209,6°.
  var S = { cx: 880, cy: 450, R: 330, t: 20, ch: 9, rt: 9, mm: 4.775 };
  P.eyeSection = {
    c: [S.cx, S.cy], R: S.R,
    at: function (deg, r) { return pol(S.cx, S.cy, r == null ? S.R : r, deg); },
    parsUp: pol(S.cx, S.cy, S.R, 222), parsLo: pol(S.cx, S.cy, S.R, 138),
    macula: [S.cx + S.R - S.t - S.ch - S.rt - 3, S.cy], angleUp: [611, 302], schlemmUp: [598, 291], corApex: [520, 450],
    // góc (độ) của điểm cách rìa d mm trên mặt ngoài nhãn cầu; nửa trên (up) / nửa dưới
    limbDeg: function (d, lower) { var a = 209.6 + d * S.mm; return lower ? 360 - a : a; }, mmPx: 27.5, ri: S.R - S.t - S.ch - S.rt, disc: [1176, 514]
  };
  function eyeSection(o) {
    o = o || {}; var g = '', rr = rnd(11), i, ri = S.R - S.t - S.ch - S.rt;
    var C = [741, 450], cr = 221;
    g += '<ellipse cx="' + (S.cx - 20) + '" cy="842" rx="420" ry="28" fill="url(#a-shadow)"/>';
    // cơ thẳng trên / dưới (nằm phía sau, bám vào củng mạc)
    g += '<path d="M700 160 C760 120 900 96 1120 120 L1150 150 C960 136 820 150 740 196 Z" fill="url(#a-mus)" opacity=".95"/>';
    g += '<path d="M700 740 C760 780 900 804 1120 780 L1150 750 C960 764 820 750 740 704 Z" fill="url(#a-mus)" opacity=".95"/>';
    g += '<g stroke="#f3b3a8" stroke-width="1.2" opacity=".5" fill="none"><path d="M740 172 C840 132 960 122 1120 132"/><path d="M750 184 C850 146 960 138 1130 142"/><path d="M740 728 C840 768 960 778 1120 768"/><path d="M750 716 C850 754 960 762 1130 758"/></g>';
    // thần kinh thị + bao
    g += '<path d="M1188 472 C1260 484 1330 502 1480 524 L1480 604 C1330 588 1260 568 1183 548 Z" fill="url(#a-nerve)"/>';
    g += '<path d="M1188 472 C1260 484 1330 502 1480 524" stroke="#fff6e4" stroke-width="5" fill="none" opacity=".9"/>';
    g += '<path d="M1196 492 C1262 504 1332 520 1480 540 M1192 530 C1262 546 1332 564 1480 584" stroke="#c9a46a" stroke-width="1.6" fill="none" opacity=".5"/>';
    // mặt ngoài khối cầu (phần sau, nhìn thấy viền)
    g += '<circle cx="' + S.cx + '" cy="' + S.cy + '" r="' + (S.R + 6) + '" fill="url(#a-scl)"/>';
    // thể dịch kính: mặt trong lõm (tối dần ra mép)
    g += '<circle cx="' + S.cx + '" cy="' + S.cy + '" r="' + (S.R - S.t) + '" fill="url(#a-cav2)"/>';
    // hắc mạc + võng mạc (từ ora serrata vòng ra sau) — dải có bóng
    // o.ora: góc ora serrata (độ, nửa trên); mặc định 213 như bản Phaco. o.ora ⇒ vẽ thêm biểu mô pars plana từ rìa + 2 mm tới ora.
    var oA = o.ora || 213, oB = 720 - oA;
    g += '<path d="' + ring(S.cx, S.cy, S.R - S.t - S.ch, S.R - S.t, oA, oB) + '" fill="url(#a-chor)"/>';
    if (o.ora) {
      var pp0 = 209.6 + 2 * S.mm;
      g += '<path d="' + ring(S.cx, S.cy, S.R - S.t - 6, S.R - S.t, pp0, oA + .5) + '" fill="#6d3a2c"/><path d="' + ring(S.cx, S.cy, S.R - S.t - 6, S.R - S.t, 720 - oA - .5 - 360, 360 - pp0) + '" fill="#6d3a2c"/>';
      g += '<path d="' + arc(S.cx, S.cy, S.R - S.t - 6, pp0, oA) + '" stroke="#a7665a" stroke-width="1.4" fill="none"/><path d="' + arc(S.cx, S.cy, S.R - S.t - 6, 360 - oA, 360 - pp0) + '" stroke="#a7665a" stroke-width="1.4" fill="none"/>';
    }
    if (o.cav) g += o.cav; // lớp trong buồng dịch kính (gel, dịch truyền, khí) — nằm dưới võng mạc, dụng cụ vẽ ở lớp top
    g += '<path id="a-retina" d="' + ring(S.cx, S.cy, ri, S.R - S.t - S.ch, oA, oB) + '" fill="url(#a-ret)"/>';
    g += '<path d="' + arc(S.cx, S.cy, ri + 1, oA + 5, oB - 5) + '" stroke="#fbd2b6" stroke-width="2" fill="none" opacity=".9"/>';
    // mạch máu võng mạc trên mặt trong (gợi cảm giác lõm)
    g += '<g fill="none" stroke="#c4504a" stroke-linecap="round" opacity=".55">';
    for (i = 0; i < 7; i++) { var a0 = -60 + i * 20, p0 = pol(S.cx, S.cy, ri - 2, a0 * .2 + 8), p1 = pol(S.cx, S.cy, ri - 34 - rr() * 30, a0), p2 = pol(S.cx, S.cy, ri - 6, a0 * 1.6); g += '<path d="M1180 508 Q' + f(p1[0]) + ' ' + f(p1[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]) + '" stroke-width="' + f(1.6 + rr() * 1.6) + '"/>'; }
    g += '</g>';
    // hoàng điểm + gai thị
    g += '<ellipse cx="' + f(S.cx + ri - 1) + '" cy="' + S.cy + '" rx="6" ry="24" fill="#d98a5e"/><ellipse cx="' + f(S.cx + ri + 1) + '" cy="' + S.cy + '" rx="3" ry="9" fill="#a8532f" opacity=".75"/>';
    g += '<ellipse cx="1176" cy="514" rx="9" ry="22" fill="#f6e2bf"/><ellipse cx="1178" cy="514" rx="4" ry="12" fill="#e9c98e"/>';
    // màng giới hạn trong (bóc màng) — lớp mỏng sáng trên bề mặt võng mạc quanh hoàng điểm
    g += '<path id="a-ilm" d="' + arc(S.cx, S.cy, ri - 2, -26, 26) + '" stroke="#ffffff" stroke-width="3" fill="none" opacity=".85"/>';
    // củng mạc cắt (dải trắng có vân sợi)
    g += '<path d="' + ring(S.cx, S.cy, S.R - S.t, S.R, 210, 510) + '" fill="url(#a-sclS)" stroke="#bfcad5" stroke-width="1.2"/>';
    g += '<g stroke="#dfe5eb" stroke-width="1" fill="none">';
    for (i = 0; i < 10; i++) { g += '<path d="' + arc(S.cx, S.cy, S.R - S.t + 2 + i * 1.8, 214 + i * 2.5, 505 - i * 3) + '"/>'; }
    g += '</g>';
    // thể mi
    g += '<path d="M604 292 C620 272 640 246 660 222 L646 214 L598 282 Z" fill="url(#a-cil)"/>';
    g += '<path d="M604 608 C620 628 640 654 660 678 L646 686 L598 618 Z" fill="url(#a-cil)"/>';
    g += '<g fill="#c47a64">' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<ellipse cx="' + (622 + k * 6.5) + '" cy="' + (286 - k * 10) + '" rx="5" ry="2.6" transform="rotate(-52 ' + (622 + k * 6.5) + ' ' + (286 - k * 10) + ')"/><ellipse cx="' + (622 + k * 6.5) + '" cy="' + (614 + k * 10) + '" rx="5" ry="2.6" transform="rotate(52 ' + (622 + k * 6.5) + ' ' + (614 + k * 10) + ')"/>'; }).join('') + '</g>';
    // tiền phòng
    g += '<path d="M603 300 C566 330 552 390 552 450 C552 510 566 570 603 600 L620 590 C640 560 646 520 646 450 C646 380 640 340 620 310 Z" fill="url(#a-aq)"/>';
    // dây chằng Zinn
    g += '<g stroke="#d6c39a" stroke-width="1" opacity=".8">';
    for (i = 0; i < 10; i++) { g += '<line x1="' + (650 + i * 2) + '" y1="' + (350 + i * 1.4) + '" x2="' + (634 + i * 3) + '" y2="' + (258 + i * 4) + '"/><line x1="' + (650 + i * 2) + '" y1="' + (550 - i * 1.4) + '" x2="' + (634 + i * 3) + '" y2="' + (642 - i * 4) + '"/>'; }
    g += '</g>';
    // thủy tinh thể (trong, có bao)
    g += '<ellipse id="a-lens" cx="656" cy="450" rx="52" ry="108" fill="url(#a-lens)"/>';
    g += '<ellipse cx="656" cy="450" rx="52" ry="108" fill="none" stroke="#cbbb8e" stroke-width="2.2"/>';
    g += '<ellipse cx="660" cy="456" rx="30" ry="70" fill="#efe2bd" opacity=".5"/>';
    g += '<ellipse cx="640" cy="404" rx="14" ry="40" fill="#fff" opacity=".8"/>';
    if (o.lens) g += o.lens; // lớp thay thủy tinh thể (túi bao, TTT nhân tạo) — nằm dưới mống mắt
    // mống mắt (có độ dày, bóng)
    g += '<path d="M609 296 C616 322 624 350 632 382 L622 386 C612 354 603 326 597 300 Z" fill="url(#a-gIris)"/><path d="M609 296 C616 322 624 350 632 382" stroke="#7fb4e4" stroke-width="2" fill="none" opacity=".7"/>';
    g += '<path d="M609 604 C616 578 624 550 632 518 L622 514 C612 546 603 574 597 600 Z" fill="url(#a-gIris)"/><path d="M609 604 C616 578 624 550 632 518" stroke="#7fb4e4" stroke-width="2" fill="none" opacity=".7"/>';
    // vùng bè + ống Schlemm
    g += '<path d="M599 297 L610 300 L604 311 Z" fill="#a77b62"/><ellipse cx="597" cy="290" rx="6.5" ry="2.8" transform="rotate(-58 597 290)" fill="#7fa0c8" stroke="#3d5f8c" stroke-width=".9"/>';
    g += '<path d="M599 603 L610 600 L604 589 Z" fill="#a77b62"/><ellipse cx="597" cy="610" rx="6.5" ry="2.8" transform="rotate(58 597 610)" fill="#7fa0c8" stroke="#3d5f8c" stroke-width=".9"/>';
    // giác mạc (vòm trong, có độ dày + phản quang)
    var cA = pol(C[0], C[1], cr, 180 + 48), cB = pol(C[0], C[1], cr, 180 - 48);
    g += '<path id="a-cornea" d="M' + f(cA[0]) + ' ' + f(cA[1]) + 'A' + cr + ' ' + cr + ' 0 0 0 ' + f(cB[0]) + ' ' + f(cB[1]) + 'L' + f(cB[0] + 11) + ' ' + f(cB[1] - 8) + 'A' + (cr - 15) + ' ' + (cr - 15) + ' 0 0 1 ' + f(cA[0] + 11) + ' ' + f(cA[1] + 8) + 'Z" fill="url(#a-corS)" stroke="#aac0d3" stroke-width="1.4"/>';
    g += '<path d="M546 352 C533 388 528 420 528 452" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>';
    g += '<path d="M538 520 C544 548 552 566 560 580" stroke="#9fb6cb" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>';
    // kết mạc
    g += '<path d="' + arc(S.cx, S.cy, S.R + 5, 213, 238) + '" stroke="url(#a-conj)" stroke-width="7" fill="none" stroke-linecap="round"/>';
    g += '<path d="' + arc(S.cx, S.cy, S.R + 5, 122, 147) + '" stroke="url(#a-conj)" stroke-width="7" fill="none" stroke-linecap="round"/>';
    // viền sáng khối cầu
    g += '<path d="' + arc(S.cx, S.cy, S.R + 2, 236, 300) + '" stroke="#fff" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"/>';
    if (o.top) g += o.top;
    return '<g class="a-eyeSection">' + g + '</g>';
  }

  /* ---------- 2b · Mặt cắt vùng rìa giác mạc phóng to (1 mm ≈ 250) — đường rạch, đường hầm giác mạc ---------- */
  // mặt ngoài nhãn cầu = đường cong bậc 3 lấy mẫu; giác mạc (dày 140 ≈ 0,55 mm) bên phải, củng mạc (dày 200 ≈ 0,8 mm) bên trái, vùng rìa x ≈ 520
  var LB = (function () {
    var P0 = [0, 610], P1 = [420, 520], P2 = [900, 380], P3 = [1600, 300], pts = [];
    for (var i = 0; i <= 80; i++) { var t = i / 80, u = 1 - t; pts.push([u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]]); }
    function y(x) { for (var i = 1; i < pts.length; i++) if (pts[i][0] >= x) { var a = pts[i - 1], b = pts[i], k = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * k; } return pts[pts.length - 1][1]; }
    function th(x) { return x <= 440 ? 200 : x >= 600 ? 140 : 200 - (x - 440) * 60 / 160; }
    function line(x0, x1, dy, step) { var d = '', st = step || 16; for (var x = x0; x <= x1 + .1; x += st) d += (d ? 'L' : 'M') + f(x) + ' ' + f(y(x) + (typeof dy === 'function' ? dy(x) : dy)); return d; }
    function back(x0, x1, dy, step) { var d = '', st = step || 16; for (var x = x1; x >= x0 - .1; x -= st) d += 'L' + f(x) + ' ' + f(y(x) + (typeof dy === 'function' ? dy(x) : dy)); return d; }
    return { y: y, th: th, line: line, back: back };
  })();
  P.limbus = { y: LB.y, th: LB.th, limbX: 520 };
  function limbusSection(o) {
    o = o || {}; var g = '', i, x;
    g += '<rect width="1600" height="900" fill="#f7f9fb"/>';
    // tiền phòng
    g += '<path d="' + LB.line(0, 1600, LB.th) + 'L1600 900L0 900Z" fill="url(#a-aq)"/>';
    // mống mắt, thể mi, vùng bè, ống Schlemm
    g += '<path d="M420 900 C430 850 450 812 490 800 C660 790 1000 806 1600 826 L1600 858 C1000 840 660 834 540 842 C500 850 480 878 476 900 Z" fill="url(#a-gIris)"/>';
    g += '<path d="M490 800 C660 790 1000 806 1600 826" stroke="#8cbbe8" stroke-width="3" fill="none" opacity=".7"/>';
    var ax = 455, ay = LB.y(455) + LB.th(455);
    g += '<path d="M300 900 L362 ' + f(LB.y(362) + 200) + ' L452 ' + f(ay) + ' L448 806 C420 830 380 866 360 900 Z" fill="url(#a-cil)"/>';
    // củng mạc + giác mạc (một khối, đổi màu ở vùng rìa)
    g += '<path d="' + LB.line(0, 1600, 0) + LB.back(0, 1600, LB.th) + 'Z" fill="url(#a-limbGrad)"/>';
    // lớp giác mạc: biểu mô, Bowman, lá nhu mô, Descemet, nội mô
    g += '<path d="' + LB.line(560, 1600, 7) + '" stroke="#d3e3f0" stroke-width="13" fill="none"/>';
    g += '<path d="' + LB.line(560, 1600, 14) + '" stroke="#b9cfe2" stroke-width="2" fill="none"/>';
    g += '<g stroke="#d6e4ef" stroke-width="1.3" fill="none">'; for (i = 0; i < 8; i++) g += '<path d="' + LB.line(600 + (i % 3) * 40, 1600, 28 + i * 13) + '"/>'; g += '</g>';
    g += '<path d="' + LB.line(560, 1600, function (x) { return LB.th(x) - 3; }) + '" stroke="#9db6cc" stroke-width="3" fill="none"/>';
    g += '<g fill="#bdd0e2">'; for (x = 580; x < 1600; x += 24) g += '<ellipse cx="' + x + '" cy="' + f(LB.y(x) + LB.th(x) + 1) + '" rx="9" ry="3"/>'; g += '</g>';
    // vân sợi củng mạc + kết mạc
    g += '<g stroke="#e3e7ec" stroke-width="1.3" fill="none">'; for (i = 0; i < 8; i++) g += '<path d="' + LB.line(0, 470 - i * 12, 26 + i * 21) + '"/>'; g += '</g>';
    g += '<path d="' + LB.line(0, 500, -6) + '" stroke="url(#a-conj)" stroke-width="15" fill="none" stroke-linecap="round"/>';
    g += '<path d="' + LB.line(0, 486, -12) + '" stroke="#fbe3df" stroke-width="3" fill="none" stroke-linecap="round"/>';
    g += '<path d="' + LB.line(540, 1600, -1) + '" stroke="#ffffff" stroke-width="4" fill="none"/>';
    // vùng bè + ống Schlemm ở góc tiền phòng
    g += '<path d="M' + (ax - 40) + ' ' + f(ay + 6) + ' L' + (ax + 20) + ' ' + f(ay - 8) + ' L' + (ax - 14) + ' ' + f(ay + 34) + ' Z" fill="#a77b62"/>';
    g += '<ellipse cx="' + (ax - 34) + '" cy="' + f(ay - 22) + '" rx="24" ry="8" transform="rotate(-14 ' + (ax - 34) + ' ' + f(ay - 22) + ')" fill="#86a6cc" stroke="#3d5f8c" stroke-width="1.6"/>';
    if (o.top) g += o.top;
    return '<g class="a-limbus">' + g + '</g>';
  }

  /* ---------- 3 · Góc tiền phòng qua kính soi góc ---------- */
  P.gonio = { c: [800, 1650], rTM: 1080, rSL: 1120, rSS: 1040 };
  function gonio(o) {
    o = o || {}; var cx = 800, cy = 1650, g = '', i, rr = rnd(5);
    g += '<rect x="0" y="0" width="1600" height="' + (o.noFrame ? 1200 : 900) + '" fill="#f4f6f8"/>';
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="1230" fill="#eef3f7"/>';
    // giác mạc mặt sau (phía trên), đường Schwalbe
    g += '<path d="' + ring(cx, cy, 1120, 1230, 200, 340) + '" fill="#e9f1f7"/>';
    g += '<path d="' + arc(cx, cy, 1120, 200, 340) + '" stroke="#f9f2df" stroke-width="7" fill="none"/>';
    // vùng bè (dải sắc tố)
    g += '<path id="a-tm" d="' + ring(cx, cy, 1040, 1118, 200, 340) + '" fill="url(#a-gTM)"/>';
    g += '<g stroke="#5a3b2c" stroke-width="1.2" opacity=".35">';
    for (i = 0; i < 160; i++) { var a = 202 + i * .86, p0 = pol(cx, cy, 1044 + rr() * 8, a), p1 = pol(cx, cy, 1110 - rr() * 10, a + rr() * .5); g += '<line x1="' + f(p0[0]) + '" y1="' + f(p0[1]) + '" x2="' + f(p1[0]) + '" y2="' + f(p1[1]) + '"/>'; }
    g += '</g>';
    // cựa củng mạc + dải thể mi
    g += '<path d="' + arc(cx, cy, 1036, 200, 340) + '" stroke="#f5f3ee" stroke-width="10" fill="none"/>';
    g += '<path d="' + ring(cx, cy, 960, 1031, 200, 340) + '" fill="url(#a-gCB)"/>';
    // chân mống mắt
    g += '<path d="' + ring(cx, cy, 700, 962, 200, 340) + '" fill="url(#a-gIris)"/>';
    g += '<g stroke="#9cc8ef" stroke-opacity=".25">';
    for (i = 0; i < 90; i++) { var b = 202 + i * 1.53, q0 = pol(cx, cy, 760, b), q1 = pol(cx, cy, 958, b + (rr() - .5)); g += '<line x1="' + f(q0[0]) + '" y1="' + f(q0[1]) + '" x2="' + f(q1[0]) + '" y2="' + f(q1[1]) + '" stroke-width="' + f(1 + rr() * 2) + '"/>'; }
    g += '</g>';
    if (o.top) g += o.top;
    // viền kính soi góc
    if (!o.noFrame) g += '<rect x="0" y="0" width="1600" height="900" fill="none" stroke="#dfe5ec" stroke-width="30"/>';
    return '<g class="a-gonio">' + g + '</g>';
  }

  /* ---------- 4 · Răng hàm lớn cắt dọc (mặt cắt gần – xa) ---------- */
  P.toothSection = { occl: [800, 205], chamber: [800, 380], mesialApex: [672, 812], distalApex: [930, 812], mesialOrif: [728, 452], distalOrif: [872, 452] };
  var T_OUT = 'M612 300 C604 250 612 214 640 200 C664 190 686 206 702 224 C722 200 746 188 772 200 C788 207 796 214 800 220 C808 206 826 194 852 196 C876 198 894 214 900 226 C916 206 936 194 960 202 C990 214 998 250 990 300 C984 360 972 408 962 440 C958 520 950 620 946 700 C944 760 940 800 928 826 C918 846 900 842 896 820 C884 740 868 640 846 560 C832 532 816 528 800 528 C784 528 766 534 754 562 C734 640 718 740 704 820 C700 842 682 846 672 826 C660 800 654 760 652 700 C648 620 642 520 638 440 C628 408 616 360 612 300 Z';
  var T_DEJ = 'M646 300 C642 262 650 240 668 232 C684 228 694 240 706 258 C724 238 748 230 770 238 C784 244 794 252 800 260 C808 248 826 236 850 236 C872 238 886 250 894 262 C908 244 928 234 948 240 C964 248 962 272 956 304 C952 352 946 392 940 432 L660 432 C652 392 648 352 646 300 Z';
  var T_PULP = 'M712 360 C708 328 720 314 734 322 C746 330 754 346 764 350 C786 344 814 344 836 350 C846 346 854 330 866 322 C880 314 892 328 888 360 C886 392 876 420 866 446 C872 520 884 620 900 720 C906 760 914 790 930 814 L926 818 C906 796 894 764 886 722 C866 640 850 540 842 470 L758 470 C750 540 734 640 714 722 C706 764 694 796 674 818 L670 814 C686 790 694 760 700 720 C716 620 728 520 734 446 C724 420 714 392 712 360 Z';
  function toothSection(o) {
    o = o || {}; var g = '', rr = rnd(23), i, D = [64, -56];
    var crest = 'M470 486 C520 470 586 462 636 470 C646 474 650 480 652 486 L948 486 C950 480 954 474 964 470 C1014 462 1080 470 1130 486';
    g += '<ellipse cx="830" cy="872" rx="440" ry="22" fill="url(#a-shadow)"/>';
    // mặt bên phải khối (xương vỏ + lợi)
    g += '<path d="M1130 486 L' + (1130 + D[0]) + ' ' + (486 + D[1]) + ' L' + (1130 + D[0]) + ' ' + (800 + D[1]) + ' Q' + (1130 + D[0]) + ' ' + (850 + D[1]) + ' ' + (1100 + D[0]) + ' ' + (850 + D[1]) + ' L1100 850 Q1130 850 1130 820 Z" fill="#e5cf9f"/>';
    g += '<path d="M1130 486 L' + (1130 + D[0]) + ' ' + (486 + D[1]) + ' L' + (1130 + D[0]) + ' ' + (560 + D[1]) + ' L1130 560 Z" fill="#e39391"/>';
    // mặt trên: lợi phối cảnh
    g += '<path d="M470 486 L' + (470 + D[0]) + ' ' + (486 + D[1]) + ' L' + (1130 + D[0]) + ' ' + (486 + D[1]) + ' L1130 486 Z" fill="url(#a-boneTop)"/>';
    g += '<path d="M' + (480 + D[0]) + ' ' + (480 + D[1]) + ' L' + (1124 + D[0]) + ' ' + (480 + D[1]) + '" stroke="#fde0de" stroke-width="4" opacity=".8"/>';
    // nửa sau thân răng (mặt ngoài) nhô lên khỏi lợi
    g += '<clipPath id="a-tbk"><rect x="0" y="0" width="1600" height="' + (446) + '"/></clipPath>';
    g += '<g clip-path="url(#a-tbk)"><path d="' + T_OUT + '" transform="translate(' + (D[0] * .55) + ' ' + (D[1] * .55) + ')" fill="url(#a-crown)" stroke="#c9ccc5" stroke-width="1.5"/></g>';
    g += '<path d="M' + (620 + D[0] * .55) + ' ' + (440 + D[1] * .55) + ' C700 ' + (452 + D[1] * .55) + ' 900 ' + (452 + D[1] * .55) + ' ' + (980 + D[0] * .55) + ' ' + (440 + D[1] * .55) + '" stroke="#e7a3a1" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>';
    // mặt cắt phía trước: xương ổ răng
    g += '<path d="' + crest + ' L1130 820 Q1130 850 1100 850 L500 850 Q470 850 470 820 Z" fill="url(#a-bone)"/>';
    g += '<g fill="#e8d4ab" opacity=".9">';
    for (i = 0; i < 120; i++) { var x = 486 + rr() * 630, y = 520 + rr() * 320; if (x > 632 && x < 968 && (x < 748 || x > 852 || y < 600)) continue; g += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(5 + rr() * 13) + '" ry="' + f(3 + rr() * 8) + '" transform="rotate(' + f(rr() * 180) + ' ' + f(x) + ' ' + f(y) + ')"/>'; }
    g += '</g>';
    g += '<path d="M470 820 L470 500 M1130 500 L1130 820 M500 850 L1100 850" stroke="url(#a-cort)" stroke-width="16" fill="none"/>';
    g += '<path d="M760 590 C780 562 820 562 840 590" stroke="#f3e6cb" stroke-width="10" fill="none" stroke-linecap="round"/>';
    // dây chằng quanh răng
    g += '<path d="' + T_OUT + '" fill="none" stroke="#efbfb1" stroke-width="10" opacity=".8"/>';
    // răng: ngà
    g += '<path id="a-tooth" d="' + T_OUT + '" fill="url(#a-dent)" stroke="#d6bd8f" stroke-width="2"/>';
    g += '<path d="M660 470 C664 560 672 660 682 760 M940 470 C936 560 928 660 918 760" stroke="#fff7e6" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>';
    // men răng
    g += '<path id="a-enamel" d="M612 300 C604 250 612 214 640 200 C664 190 686 206 702 224 C722 200 746 188 772 200 C788 207 796 214 800 220 C808 206 826 194 852 196 C876 198 894 214 900 226 C916 206 936 194 960 202 C990 214 998 250 990 300 C984 360 972 408 962 440 L940 432 C946 392 952 352 956 304 C962 272 964 248 948 240 C928 234 908 244 894 262 C886 250 872 238 850 236 C826 236 808 248 800 260 C794 252 784 244 770 238 C748 230 724 238 706 258 C694 240 684 228 668 232 C650 240 642 262 646 300 C648 352 652 392 660 432 L638 440 C628 408 616 360 612 300 Z" fill="url(#a-enam)" stroke="#c9cdc5" stroke-width="1.5"/>';
    // tủy
    if (!o.noPulp) { g += '<path id="a-pulp" d="' + T_PULP + '" fill="url(#a-pulp)"/>'; g += '<path d="M740 372 C770 360 830 360 860 372" stroke="#f7b0aa" stroke-width="4" fill="none" opacity=".7"/>'; }
    if (o.mid) g += o.mid;
    // lợi (mặt cắt): ôm cổ răng
    g += '<path d="M470 486 C520 470 586 462 636 470 C650 478 654 500 646 528 C600 520 530 522 470 540 Z" fill="url(#a-ging)"/>';
    g += '<path d="M1130 486 C1080 470 1014 462 964 470 C950 478 946 500 954 528 C1000 520 1070 522 1130 540 Z" fill="url(#a-ging)"/>';
    g += '<path d="M478 482 C530 468 590 462 630 470" stroke="#fdd6d4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M1122 482 C1070 468 1010 462 970 470" stroke="#fdd6d4" stroke-width="4" fill="none" stroke-linecap="round"/>';
    // phản quang men
    g += '<path d="M628 238 C640 214 660 204 678 208" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>';
    g += '<path d="M944 214 C964 222 978 238 980 264" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>';
    if (o.top) g += o.top;
    return '<g class="a-toothSection">' + g + '</g>';
  }

  /* ---------- 5 · Răng hàm nhìn ngoài (cùi răng mài làm mão) ---------- */
  P.toothCrown = { c: [800, 360] };
  var CR_OUT = 'M600 470 C590 400 596 330 616 280 C632 244 662 226 694 232 C716 214 748 210 774 222 C790 212 812 210 828 220 C852 208 884 212 904 230 C938 224 968 244 984 282 C1004 330 1010 400 1000 470 C996 520 980 560 960 580 L640 580 C620 560 604 520 600 470 Z';
  var CR_PREP = 'M650 560 C640 480 642 400 652 340 C660 300 684 282 714 280 L886 280 C916 282 940 300 948 340 C958 400 960 480 950 560 Z';
  P.toothCrown.out = CR_OUT; P.toothCrown.prep = CR_PREP;
  function toothCrown(o) {
    o = o || {}; var g = '';
    g += '<ellipse cx="800" cy="860" rx="440" ry="22" fill="url(#a-shadow)"/>';
    // răng bên cạnh (mờ)
    g += '<path d="M250 560 C236 470 250 350 300 300 C340 262 400 262 440 290 C480 262 540 270 560 330 C578 400 572 500 556 580 Z" fill="url(#a-crown)" opacity=".85"/>';
    g += '<path d="M1044 580 C1028 500 1022 400 1040 330 C1060 270 1120 262 1160 290 C1200 262 1260 262 1300 300 C1350 350 1364 470 1350 560 Z" fill="url(#a-crown)" opacity=".85"/>';
    // lợi + xương
    g += '<path d="M150 600 C300 560 420 600 560 586 C620 580 640 600 660 610 C720 640 880 640 940 610 C960 600 980 580 1040 586 C1180 600 1300 560 1450 600 L1450 900 L150 900 Z" fill="url(#a-ging)"/>';
    g += '<path d="M150 600 C300 560 420 600 560 586 C620 580 640 600 660 610 C720 640 880 640 940 610 C960 600 980 580 1040 586 C1180 600 1300 560 1450 600" stroke="#fbd3d1" stroke-width="6" fill="none"/>';
    // cùi (bên dưới), mão nguyên (bên trên) — kịch bản làm mờ dần mão để lộ cùi
    g += '<path id="a-prep" d="' + CR_PREP + '" fill="url(#a-prep)" stroke="#cdb07a" stroke-width="2"/>';
    g += '<path id="a-prep-hl" d="M672 330 C676 304 692 292 716 290" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>';
    g += '<g id="a-crownFull"><path d="' + CR_OUT + '" fill="url(#a-crown)" stroke="#c9cdc6" stroke-width="2"/>' +
      '<path d="M650 300 C664 262 690 246 716 248" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".95"/>' +
      '<path d="M700 250 C740 300 760 320 800 316 C840 320 860 300 900 250" stroke="#d6d8d1" stroke-width="3" fill="none"/>' +
      '<path d="M800 228 L800 316" stroke="#dcddd6" stroke-width="2"/></g>';
    if (o.top) g += o.top;
    return '<g class="a-toothCrown">' + g + '</g>';
  }


  /* ---------- 6 · Đáy mắt phẫu thuật viên nhìn qua hệ thống góc rộng / thấu kính (mắt phải, gai thị bên phải) ----------
     Tỷ lệ 1 mm ≈ 40. Gai thị Ø ≈ 1,8 mm (r 36); hố trung tâm cách bờ thái dương gai thị ≈ 2,5 đường kính gai thị (≈ 4,5 mm tâm–tâm), thấp hơn tâm gai ~0,5 mm.
     Cung mạch thái dương trên / dưới ôm hoàng điểm. o.erm ⇒ thêm màng trước võng mạc (#a-erm: tấm màng, nếp nhăn tỏa tia, vạch nhuộm #a-ermS)
     và 2 bộ mạch quanh hoàng điểm: bị co kéo ngoằn ngoèo (#a-fvT) / bình thường (#a-fvN). Vùng còn màng: clip #a-ermClip ▸ path #a-ermFront (kịch bản vẽ lại mép bóc theo tiến độ bằng fx 'fn'). */
  var FU = { cx: 800, cy: 450, r: 405, disc: [952, 440], dr: 36, fov: [772, 462] };
  P.fundus = { c: [FU.cx, FU.cy], r: FU.r, disc: FU.disc, fov: FU.fov, mm: 40 };
  function crs(pts) { // đường cong mượt qua các điểm (Catmull-Rom ⇒ Bézier)
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length; i++) { var p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]); }
    return d;
  }
  // mạch máu: thân nhỏ dần theo từng đoạn; tĩnh mạch sẫm, rộng; động mạch sáng hơn, hẹp, có ánh phản quang giữa lòng
  function crsPts(pts, k) { // lấy mẫu dày trên đường Catmull-Rom
    var out = [pts[0]];
    for (var i = 1; i < pts.length; i++) { var p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)];
      for (var j = 1; j <= k; j++) { var t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (c) { return .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3); })); } }
    return out;
  }
  // mạch máu: thân nhỏ dần từ gốc ra ngọn; tĩnh mạch sẫm, rộng; động mạch sáng hơn, hẹp, có ánh phản quang giữa lòng
  function vessel(pts, w0, w1, vein) {
    var q = crsPts(pts, 8), col = vein ? '#7e1d1c' : '#bd3f2b', hl = vein ? '#a3403a' : '#ec9a83', g = '', N = 6, n = q.length - 1;
    for (var c = 0; c < N; c++) { var a = Math.floor(c * n / N), b = Math.floor((c + 1) * n / N), d = '';
      for (var i = a; i <= b; i++) d += (i === a ? 'M' : 'L') + f(q[i][0]) + ' ' + f(q[i][1]);
      g += '<path d="' + d + '" stroke="' + col + '" stroke-width="' + f(w0 + (w1 - w0) * c / (N - 1)) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; }
    var all = q.map(function (p, i) { return (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }).join('');
    return g + '<path d="' + all + '" stroke="' + hl + '" stroke-width="' + f(Math.max(.8, w1 * .3)) + '" fill="none" stroke-linecap="round" opacity="' + (vein ? .45 : .8) + '"/>';
  }
  // mạch nhỏ quanh hoàng điểm: bình thường (thẳng, tỏa về phía hố trung tâm) và bị màng co kéo (ngoằn ngoèo, kéo về tâm co)
  var FV = [[[700, 330], [716, 368], [728, 402], [736, 428]], [[612, 352], [640, 388], [672, 420], [700, 440]], [[560, 410], [610, 430], [660, 446], [700, 456]],
    [[704, 598], [718, 560], [730, 526], [738, 500]], [[612, 574], [642, 540], [676, 510], [702, 488]], [[560, 516], [610, 500], [662, 484], [702, 474]],
    [[860, 346], [846, 380], [830, 410], [814, 432]], [[870, 580], [852, 544], [834, 512], [816, 490]]];
  function fvSet(tort) {
    return FV.map(function (L, k) {
      var pts = L.map(function (p, i) {
        if (!tort || i === 0) return p;
        var dx = FU.fov[0] + 4 - p[0], dy = FU.fov[1] - 2 - p[1], pull = .12 * i, s = (i % 2 ? 1 : -1) * (7 + k % 3 * 2);
        var L0 = Math.hypot(dx, dy) || 1; return [p[0] + dx * pull + (-dy / L0) * s, p[1] + dy * pull + (dx / L0) * s];
      });
      if (tort) { var q = []; for (var i = 0; i < pts.length - 1; i++) { q.push(pts[i]); var a = pts[i], b = pts[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L1 = Math.hypot(dx, dy) || 1, s2 = (i % 2 ? -1 : 1) * 9; q.push([mx - dy / L1 * s2, my + dx / L1 * s2]); } q.push(pts[pts.length - 1]); pts = q; }
      return vessel(pts, 3.6, 2.2, k % 2 === 0);
    }).join('');
  }
  var ERMR = [];
  function ermBlob(cx, cy, r, seed) { var rr = rnd(seed), pts = []; ERMR = []; for (var i = 0; i < 14; i++) { var a = i / 14 * 360, k = r * (.82 + rr() * .3); ERMR.push(k); pts.push(pol(cx, cy, k, a)); } pts.push(pts[0], pts[1], pts[2]); return crs(pts) + 'Z'; }
  // bán kính màng theo hướng (độ) — để kịch bản tìm chỗ mép bóc cắt bờ màng
  P.fundus.ermR = function (a) { if (!ERMR.length) ermBlob(FU.fov[0], FU.fov[1], 132, 5); var x = ((a % 360) + 360) % 360 / (360 / 14), i = Math.floor(x), t = x - i; return ERMR[i % 14] * (1 - t) + ERMR[(i + 1) % 14] * t; };
  function fundus(o) {
    o = o || {}; var g = '', i, rr = rnd(23), D = FU.disc, Fv = FU.fov;
    g += '<defs><clipPath id="a-fclip"><circle cx="' + FU.cx + '" cy="' + FU.cy + '" r="' + FU.r + '"/></clipPath>' +
      '<radialGradient id="a-fund" cx=".6" cy=".48" r=".62"><stop offset="0" stop-color="#ef8a4c"/><stop offset=".45" stop-color="#dd6b34"/><stop offset=".8" stop-color="#b8461f"/><stop offset="1" stop-color="#7d2a12"/></radialGradient>' +
      '<radialGradient id="a-mac" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6e2410" stop-opacity=".75"/><stop offset=".45" stop-color="#8a3216" stop-opacity=".45"/><stop offset="1" stop-color="#8a3216" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="a-disc" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4dc"/><stop offset=".38" stop-color="#fbe0b2"/><stop offset=".72" stop-color="#f2b67f"/><stop offset="1" stop-color="#e3925e"/></radialGradient>' +
      '<radialGradient id="a-fvig" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset=".93" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>' +
      '<radialGradient id="a-ermG" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff" stop-opacity=".42"/><stop offset=".6" stop-color="#f3f6fa" stop-opacity=".26"/><stop offset="1" stop-color="#e9eef4" stop-opacity=".14"/></radialGradient>' +
      '<clipPath id="a-ermClip"><path id="a-ermFront" d="M0 0H1600V900H0Z"/></clipPath></defs>';
    g += '<rect x="-900" y="-700" width="3400" height="2300" fill="#05070a"/>';
    g += '<g clip-path="url(#a-fclip)">';
    g += '<circle cx="' + FU.cx + '" cy="' + FU.cy + '" r="' + FU.r + '" fill="url(#a-fund)"/>';
    // vân hắc mạc (rất mờ)
    g += '<g fill="#a63a18" opacity=".16">';
    for (i = 0; i < 90; i++) { var p = pol(FU.cx, FU.cy, 120 + rr() * 300, rr() * 360); g += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" rx="' + f(14 + rr() * 26) + '" ry="' + f(5 + rr() * 8) + '" transform="rotate(' + f(rr() * 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
    g += '</g>';
    // hoàng điểm sẫm màu + hố trung tâm
    g += '<circle cx="' + Fv[0] + '" cy="' + Fv[1] + '" r="150" fill="url(#a-mac)"/>';
    g += '<circle id="a-fovR" cx="' + Fv[0] + '" cy="' + Fv[1] + '" r="4" fill="#fff6e8" opacity=".85"/><circle cx="' + Fv[0] + '" cy="' + Fv[1] + '" r="18" fill="none" stroke="#ffd9b8" stroke-width="1.4" opacity=".35"/>';
    // mạch lớn: cung thái dương trên / dưới, mạch phía mũi
    var VV = [
      [[[D[0] - 10, D[1] - 18], [906, 372], [836, 326], [740, 304], [632, 316], [530, 352], [440, 404]], 9, 5.5, 1],
      [[[D[0] - 16, D[1] - 10], [890, 388], [826, 348], [734, 330], [640, 340], [546, 374], [462, 420]], 6.4, 3.8, 0],
      [[[D[0] - 10, D[1] + 18], [904, 516], [834, 572], [738, 596], [628, 588], [528, 552], [444, 500]], 9, 5.5, 1],
      [[[D[0] - 16, D[1] + 10], [888, 500], [822, 548], [730, 572], [636, 566], [544, 532], [466, 486]], 6.4, 3.8, 0],
      [[[D[0] + 6, D[1] - 22], [990, 366], [1040, 300], [1096, 226], [1140, 170]], 7.6, 4.6, 1],
      [[[D[0] + 12, D[1] - 16], [1004, 378], [1066, 318], [1130, 262], [1188, 214]], 5.6, 3.4, 0],
      [[[D[0] + 6, D[1] + 22], [992, 512], [1046, 584], [1100, 660], [1140, 720]], 7.6, 4.6, 1],
      [[[D[0] + 12, D[1] + 16], [1006, 500], [1070, 560], [1136, 620], [1196, 668]], 5.6, 3.4, 0],
      [[[D[0] + 30, D[1] - 2], [1060, 432], [1140, 424], [1210, 420]], 4.8, 3, 1],
      [[[D[0] + 30, D[1] + 6], [1060, 452], [1142, 458], [1210, 466]], 3.8, 2.4, 0]
    ];
    VV.forEach(function (v) { g += vessel(v[0], v[1], v[2], !!v[3]); });
    // nhánh nhỏ từ cung mạch ra chu biên
    [[[530, 352], [470, 300], [420, 260]], [[632, 316], [610, 250], [598, 190]], [[528, 552], [470, 600], [420, 640]], [[628, 588], [606, 650], [596, 710]], [[740, 304], [744, 240], [752, 170]], [[738, 596], [742, 660], [750, 730]]]
      .forEach(function (v, k) { g += vessel(v, 3.4, 2.4, k % 2 === 0); });
    // mạch quanh hoàng điểm
    if (o.erm) g += '<g id="a-fvN" opacity="0">' + fvSet(false) + '</g><g id="a-fvT">' + fvSet(true) + '</g>';
    else g += fvSet(false);
    // gai thị: viền, lõm gai, mạch đi ra
    g += '<circle cx="' + D[0] + '" cy="' + D[1] + '" r="' + (FU.dr + 4) + '" fill="#f0c38e" opacity=".55"/>';
    g += '<circle cx="' + D[0] + '" cy="' + D[1] + '" r="' + FU.dr + '" fill="url(#a-disc)"/>';
    g += '<ellipse cx="' + (D[0] + 4) + '" cy="' + D[1] + '" rx="13" ry="15" fill="#fffaf0" opacity=".9"/>';
    g += '<path d="M' + (D[0] - 2) + ' ' + (D[1] - 30) + ' L' + (D[0] - 4) + ' ' + (D[1] + 30) + '" stroke="#8f2622" stroke-width="5" opacity=".75"/>';
    if (o.erm) {
      // màng trước võng mạc: tấm màng óng ánh phủ vùng hoàng điểm, nếp nhăn tỏa tia từ tâm co kéo
      var blob = ermBlob(Fv[0], Fv[1], 132, 5), st = '', rs = rnd(31);
      for (i = 0; i < 7; i++) { var c0 = pol(Fv[0], Fv[1], 50 + rs() * 50, rs() * 360), c1 = pol(c0[0], c0[1], 40 + rs() * 30, rs() * 360), c2 = pol(c0[0], c0[1], 30, rs() * 360); st += '<path d="M' + f(c1[0]) + ' ' + f(c1[1]) + 'Q' + f(c2[0]) + ' ' + f(c2[1]) + ' ' + f(c0[0]) + ' ' + f(c0[1]) + '" stroke-width="1.2"/>'; }
      for (i = 0; i < 18; i++) { var a = i / 18 * 360 + rs() * 12, r0 = 22 + rs() * 18, r1 = 80 + rs() * 44, m = pol(Fv[0], Fv[1], (r0 + r1) / 2, a + (rs() - .5) * 10), q0 = pol(Fv[0], Fv[1], r0, a), q1 = pol(Fv[0], Fv[1], r1, a + (rs() - .5) * 6);
        st += '<path d="M' + f(q0[0]) + ' ' + f(q0[1]) + 'Q' + f(m[0]) + ' ' + f(m[1]) + ' ' + f(q1[0]) + ' ' + f(q1[1]) + '" stroke-width="' + f(1 + rs() * 1.4) + '"/>'; }
      g += '<g id="a-erm" clip-path="url(#a-ermClip)"><path d="' + blob + '" fill="url(#a-ermG)" stroke="#ffffff" stroke-opacity=".24" stroke-width="2"/>' +
        '<g id="a-ermStr" stroke="#ffffff" stroke-opacity=".3" fill="none" stroke-linecap="round">' + st + '</g>' +
        '<path id="a-ermS" d="' + blob + '" fill="#2f63c9" opacity="0"/>' +
        '<ellipse cx="' + (Fv[0] - 40) + '" cy="' + (Fv[1] - 46) + '" rx="46" ry="14" fill="#ffffff" opacity=".28" transform="rotate(-24 ' + (Fv[0] - 40) + ' ' + (Fv[1] - 46) + ')"/></g>';
    }
    if (o.under) g += o.under;
    g += '</g>';
    g += '<circle cx="' + FU.cx + '" cy="' + FU.cy + '" r="' + FU.r + '" fill="url(#a-fvig)"/>';
    g += '<circle cx="' + FU.cx + '" cy="' + FU.cy + '" r="' + (FU.r + 2) + '" fill="none" stroke="#1d2530" stroke-width="5"/>';
    if (o.top) g += o.top;
    return '<g class="a-fundus">' + g + '</g>';
  }

  /* ---------- 7 · Mặt cắt hoàng điểm phóng to (kiểu ảnh cắt lớp OCT vẽ màu theo mô học) ----------
     Các lớp từ trong (phía dịch kính, trên) ra ngoài: sợi thần kinh · hạch · rối trong · nhân trong · rối ngoài · nhân ngoài · màng giới hạn ngoài / vùng ellipsoid · đoạn ngoài tế bào cảm thụ · biểu mô sắc tố, rồi hắc mạc.
     Hố trung tâm ở x = 800 (các lớp trong mỏng dần, lớp nhân ngoài dày lên). o.erm ⇒ thêm trạng thái có màng: võng mạc dày, hố trung tâm nông, bề mặt nhăn (#a-retE),
     màng sáng trên bề mặt (#a-ermL) + mũi tên co kéo (#a-ermArr); trạng thái sau bóc (#a-retN, mặc định ẩn khi o.erm). */
  P.macula = { fov: [800, 0], base: 640, surf: function (x, erm) { return MAC.surf(x, erm); } };
  var MAC = (function () {
    var BASE = 640, LAY = [['#6b2a20', 10], ['#e7ab92', 16], ['#fbe6db', 7], ['#e9b39f', 74, 'onl']];
    var INNER = [['#f0c4b2', 16], ['#e2a28f', 40], ['#f1c9b9', 34], ['#e6af9c', 34], ['#f7dfd3', 38]]; // rối ngoài · nhân trong · rối trong · hạch · sợi thần kinh
    function gp(x, w) { var u = (x - 800) / w; return Math.exp(-u * u); }
    function bounds(x, erm) {
      var g = gp(x, erm ? 170 : 150), y = BASE, out = [y], k;
      for (k = 0; k < LAY.length; k++) { var t = LAY[k][1]; if (LAY[k][2] === 'onl') t = t * (1 + .35 * g) * (erm ? 1.25 : 1); y -= t; out.push(y); }
      var nfl = 1 + .5 * clamp01((x - 800) / 800); // sợi thần kinh dày hơn về phía gai thị (bên phải)
      for (k = 0; k < INNER.length; k++) { var ti = INNER[k][1] * (1 - (erm ? .3 : .94) * g) * (erm ? 1.5 : 1) * (k === 4 ? nfl : 1); y -= ti; out.push(y); }
      if (erm) { var amp = 7 * Math.max(0, 1 - Math.abs(x - 800) / 620), wv = Math.sin(x / 23) * amp + Math.sin(x / 9.5) * amp * .35; out = out.map(function (v, i) { return i > 4 ? v + wv * (i - 4) / 5 : v; }); }
      return out;
    }
    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function surf(x, erm) { var b = bounds(x, erm); return b[b.length - 1]; }
    function layers(erm, id) {
      var xs = [], x, k, cols = LAY.map(function (l) { return l[0]; }).concat(INNER.map(function (l) { return l[0]; })), B = [];
      for (x = -40; x <= 1640; x += 8) { xs.push(x); B.push(bounds(x, erm)); }
      var g = '<g id="' + id + '">';
      for (k = 0; k < cols.length; k++) {
        var d = '';
        for (var i = 0; i < xs.length; i++) d += (i ? 'L' : 'M') + xs[i] + ' ' + f(B[i][k]);
        for (i = xs.length - 1; i >= 0; i--) d += 'L' + xs[i] + ' ' + f(B[i][k + 1]);
        g += '<path d="' + d + 'Z" fill="' + cols[k] + '"/>';
      }
      // vạch ranh giới mảnh + màng giới hạn trong (đường sáng trên cùng)
      var top = '', ezl = '';
      for (i = 0; i < xs.length; i++) { top += (i ? 'L' : 'M') + xs[i] + ' ' + f(B[i][B[i].length - 1]); ezl += (i ? 'L' : 'M') + xs[i] + ' ' + f(B[i][3]); }
      g += '<path d="' + ezl + '" stroke="#fff4ec" stroke-width="2.4" fill="none" opacity=".9"/><path d="' + top + '" stroke="#fff6f0" stroke-width="3" fill="none"/>';
      return g + '</g>';
    }
    return { surf: surf, layers: layers, BASE: BASE };
  })();
  function macula(o) {
    o = o || {}; var g = '', rr = rnd(41), i;
    g += '<rect x="-200" y="-400" width="2000" height="1700" fill="#eef4f9"/>';
    // hắc mạc + củng mạc
    g += '<rect x="-200" y="' + MAC.BASE + '" width="2000" height="150" fill="url(#a-chor)"/><rect x="-200" y="' + (MAC.BASE + 150) + '" width="2000" height="400" fill="url(#a-sclS)"/>';
    g += '<g fill="#5a1714" opacity=".55">';
    for (i = 0; i < 46; i++) { var x = -150 + rr() * 1900, y = MAC.BASE + 30 + rr() * 100; g += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(10 + rr() * 18) + '" ry="' + f(6 + rr() * 8) + '"/>'; }
    g += '</g>';
    if (o.erm) {
      g += MAC.layers(false, 'a-retN').replace('<g id="a-retN">', '<g id="a-retN" opacity="0">') + MAC.layers(true, 'a-retE');
      // màng trước võng mạc: dải trắng bám bề mặt, có nếp gấp nhỏ
      var d = '', dA = '';
      for (var x2 = 120; x2 <= 1480; x2 += 6) { var y2 = MAC.surf(x2, true) - 5 - Math.abs(Math.sin(x2 / 31)) * 3; d += (x2 === 120 ? 'M' : 'L') + x2 + ' ' + f(y2); }
      g += '<g id="a-ermL"><path d="' + d + '" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#9db4c9" stroke-width="1.6" fill="none" opacity=".8" transform="translate(0 4)"/></g>';
      g += '<g id="a-ermArr" fill="#b23c38">' + [[330, 1], [560, 1], [1040, -1], [1270, -1]].map(function (q) { var y3 = MAC.surf(q[0], true) - 34, s = q[1]; return '<path d="M' + (q[0] - 40 * s) + ' ' + f(y3) + ' L' + (q[0] + 26 * s) + ' ' + f(y3) + '" stroke="#b23c38" stroke-width="5"/><path d="M' + (q[0] + 44 * s) + ' ' + f(y3) + ' L' + (q[0] + 22 * s) + ' ' + f(y3 - 12) + ' L' + (q[0] + 22 * s) + ' ' + f(y3 + 12) + 'Z"/>'; }).join('') + '</g>';
    } else g += MAC.layers(false, 'a-retN');
    if (o.top) g += o.top;
    return '<g class="a-macula">' + g + '</g>';
  }


  /* ---------- 7 · Mặt cắt góc tiền phòng phóng đại (vùng bè, ống Schlemm) — 1 mm ≈ 600 ----------
     Mặt phẳng cắt đi qua trục nhãn cầu (cắt dọc). Trên trái = khối củng mạc ⇄ giác mạc; dưới phải = tiền phòng.
     Mặt trong: giác mạc ⇒ đường Schwalbe (tận cùng màng Descemet) ⇒ vùng bè (dài ≈ 0,75 mm, dày dần về phía sau) ⇒ cựa củng mạc ⇒ thể mi, chân mống mắt.
     Ống Schlemm nằm ngay ngoài phần sau của vùng bè (dài ≈ 0,3 mm), có kênh góp đi ra ngoài củng mạc. */
  P.angle = (function () {
    var SW = [1040, 250], SS = [640, 560], L = Math.hypot(SS[0] - SW[0], SS[1] - SW[1]);
    var u = [(SS[0] - SW[0]) / L, (SS[1] - SW[1]) / L], n = [-u[1], u[0]]; // n: từ mặt trong đi vào khối mô (ra ngoài nhãn cầu)
    function at(t, d) { return [SW[0] + (SS[0] - SW[0]) * t + n[0] * d, SW[1] + (SS[1] - SW[1]) * t + n[1] * d]; }
    function th(t) { return 26 + 92 * t; }
    var sct = .6, scd = th(.6) + 18;
    return { sw: SW, ss: SS, u: u, n: n, at: at, th: th, sc: at(sct, scd), sct: sct, scd: scd, scL: [.4, .8], scRx: 104, scRy: 17, rot: Math.atan2(u[1], u[0]) * 180 / Math.PI, mm: 600 };
  })();
  function angleView(o) {
    o = o || {}; var g = '', rr = rnd(43), i, j, A = P.angle, at = A.at;
    function pt(p) { return f(p[0]) + ' ' + f(p[1]); }
    var ag = '<defs><linearGradient id="a-agS" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0"><stop offset="0" stop-color="#f6f7f9"/><stop offset=".55" stop-color="#eff2f5"/><stop offset=".7" stop-color="#e7eff6"/><stop offset="1" stop-color="#dce8f2"/></linearGradient>' +
      '<linearGradient id="a-agTM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfc3a8"/><stop offset=".55" stop-color="#c39a78"/><stop offset="1" stop-color="#a87b59"/></linearGradient>' +
      '<linearGradient id="a-agSC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9fd"/><stop offset="1" stop-color="#d3e2ef"/></linearGradient>' +
      '<linearGradient id="a-agAQ" gradientUnits="userSpaceOnUse" x1="600" y1="200" x2="1600" y2="900"><stop offset="0" stop-color="#d9eaf7"/><stop offset="1" stop-color="#c3dbef"/></linearGradient></defs>';
    g += ag + '<rect width="1600" height="900" fill="url(#a-agAQ)"/>';
    var SW = A.sw, SS = A.ss;
    // khối củng mạc ⇄ giác mạc: mặt trong giác mạc đi lên phải từ đường Schwalbe; phía sau cựa là mặt ngoài thể mi
    var inner = 'C1250 175 1440 128 1640 96';
    g += '<path d="M-20 -20 L1640 -20 L1640 96 C1440 128 1250 175 ' + pt(SW) + ' L' + pt(SS) + ' L' + pt(at(1.12, 30)) + ' C' + pt(at(1.3, 70)) + ' 620 780 600 920 L-20 920 Z" fill="url(#a-agS)"/>';
    // vân sợi củng mạc (cong theo nhãn cầu) + lá nhu mô giác mạc
    g += '<g stroke="#dfe4ea" stroke-width="2" fill="none">';
    for (i = 0; i < 11; i++) g += '<path d="M-20 ' + (40 + i * 52) + ' C200 ' + (20 + i * 48) + ' 420 ' + (-10 + i * 42) + ' 700 ' + (-40 + i * 34) + '"/>';
    g += '</g><g stroke="#d8e6f1" stroke-width="1.6" fill="none">';
    for (i = 0; i < 7; i++) g += '<path d="M' + (980 - i * 40) + ' ' + (150 - i * 26) + ' C1200 ' + (110 - i * 24) + ' 1420 ' + (70 - i * 22) + ' 1640 ' + (44 - i * 20) + '"/>';
    g += '</g>';
    // nội mô + màng Descemet: dừng ở đường Schwalbe
    g += '<path d="M1640 96 ' + 'C1440 128 1250 175 ' + pt(SW) + '" stroke="#9fb9d0" stroke-width="4" fill="none"/>';
    g += '<path d="M' + pt(at(-.03, 6)) + 'L' + pt(at(.03, -4)) + '" stroke="#f2e6c4" stroke-width="12" stroke-linecap="round"/>';
    // kênh góp: từ thành ngoài ống Schlemm đi ra ngoài củng mạc
    var c1 = A.at(.5, A.scd + 14), c2 = A.at(.72, A.scd + 14);
    g += '<g id="a-agCC" stroke="#bfd0e0" stroke-width="16" fill="none" stroke-linecap="round"><path d="M' + pt(c1) + ' C' + pt(at(.46, A.scd + 110)) + ' ' + pt(at(.32, A.scd + 160)) + ' ' + pt(at(.2, A.scd + 260)) + '"/><path d="M' + pt(c2) + ' C' + pt(at(.74, A.scd + 120)) + ' ' + pt(at(.66, A.scd + 200)) + ' ' + pt(at(.6, A.scd + 300)) + '"/></g>';
    g += '<g stroke="#eef4fa" stroke-width="8" fill="none" stroke-linecap="round"><path d="M' + pt(c1) + ' C' + pt(at(.46, A.scd + 110)) + ' ' + pt(at(.32, A.scd + 160)) + ' ' + pt(at(.2, A.scd + 260)) + '"/><path d="M' + pt(c2) + ' C' + pt(at(.74, A.scd + 120)) + ' ' + pt(at(.66, A.scd + 200)) + ' ' + pt(at(.6, A.scd + 300)) + '"/></g>';
    // ống Schlemm
    g += '<g transform="rotate(' + f(A.rot) + ' ' + pt(A.sc) + ')"><ellipse id="a-agSCe" cx="' + f(A.sc[0]) + '" cy="' + f(A.sc[1]) + '" rx="' + A.scRx + '" ry="' + A.scRy + '" fill="url(#a-agSC)" stroke="#5f84ad" stroke-width="3.5"/></g>';
    // vùng bè: lưới nhiều lớp (lá bè + khoang), mỏng ở đường Schwalbe, dày dần về cựa củng mạc
    var d = 'M' + pt(at(0, 0)); for (i = 1; i <= 24; i++) d += 'L' + pt(at(i / 24, 0)); for (i = 24; i >= 0; i--) d += 'L' + pt(at(i / 24, A.th(i / 24))); d += 'Z';
    g += '<path id="a-agTMp" d="' + d + '" fill="url(#a-agTM)"/>';
    g += '<g stroke="#7b5238" stroke-width="1.5" opacity=".45" fill="none">';
    for (i = 0; i < 8; i++) { var dd = 'M' + pt(at(.02, (i + .5) * A.th(.02) / 8)); for (j = 1; j <= 24; j++) dd += 'L' + pt(at(j / 24, (i + .5) * A.th(j / 24) / 8 + (rr() - .5) * 3)); g += '<path d="' + dd + '"/>'; }
    g += '</g><g fill="#f5ead9" opacity=".75">';
    for (i = 0; i < 70; i++) { var tt = .04 + rr() * .94, p0 = at(tt, rr() * A.th(tt) * .92); g += '<ellipse cx="' + f(p0[0]) + '" cy="' + f(p0[1]) + '" rx="' + f(3 + rr() * 5) + '" ry="' + f(1.6 + rr() * 2) + '" transform="rotate(' + f(A.rot) + ' ' + f(p0[0]) + ' ' + f(p0[1]) + ')"/>'; }
    g += '</g>';
    // cựa củng mạc
    g += '<path d="' + 'M' + pt(at(.96, 4)) + ' L' + pt(at(1.03, -12)) + ' L' + pt(at(1.12, 30)) + ' L' + pt(at(1.02, 78)) + ' Z" fill="#f2f0ea" stroke="#d9d4c9" stroke-width="2"/>';
    // thể mi (bám vào cựa củng mạc) + chân mống mắt
    g += '<path d="M' + pt(at(1.12, 30)) + ' C' + pt(at(1.3, 70)) + ' 620 780 600 920 L880 920 C860 830 820 720 770 668 C740 640 710 600 ' + pt(at(1.12, 30)) + ' Z" fill="url(#a-cil)"/>';
    g += '<g stroke="#7a3a30" stroke-width="2" opacity=".35" fill="none"><path d="M660 640 C690 720 700 800 690 920"/><path d="M700 630 C740 720 760 820 760 920"/></g>';
    g += '<path d="M716 616 C820 604 1000 620 1640 664 L1640 734 C1100 706 900 690 800 680 C760 672 730 650 716 616 Z" fill="url(#a-gIris)"/>';
    g += '<path d="M716 616 C820 604 1000 620 1640 664" stroke="#8cbbe8" stroke-width="3" fill="none" opacity=".7"/>';
    g += '<g stroke="#0e2f5a" stroke-opacity=".25" fill="none" stroke-width="2">'; for (i = 0; i < 9; i++) g += '<path d="M' + (840 + i * 90) + ' ' + f(622 + i * 4) + ' q 16 30 0 ' + f(60 - i * 1.5) + '"/>'; g += '</g>';
    if (o.top) g += o.top;
    return '<g class="a-angle">' + g + '</g>';
  }

  var VIEWS = { eyeFront: eyeFront, eyeSection: eyeSection, limbus: limbusSection, gonio: gonio, toothSection: toothSection, toothCrown: toothCrown, fundus: fundus, macula: macula, angle: angleView };
  window.ANAT = {
    defs: DEFS, P: P, pol: pol, arc: arc, ring: ring, f: f,
    draw: function (view, o) { return (VIEWS[view] || eyeFront)(o); }, crs: crs,
    T_PULP: T_PULP, T_OUT: T_OUT, T_DEJ: T_DEJ
  };
})();
