/* MMH Wikipedia v2.0 — dụng cụ, thiết bị KHÔNG phải sản phẩm MANI, vẽ vector (sản phẩm MANI luôn dùng ảnh thật).
   INST.icon(k)  : biểu tượng nét mảnh 64×64 cho danh sách dụng cụ.
   INST.tool(k)  : hình dụng cụ đầy đủ để đưa vào cảnh hoạt ảnh — {svg, w, h, tip:[x,y], pt:hướng mũi (độ)}; toạ độ riêng, mũi ở bên trái.
   Hình minh họa mang tính sơ đồ, đúng hình dạng chức năng, không gắn nhãn hãng. */
(function () {
  'use strict';
  var M = 'url(#i-metal)', MD = 'url(#i-metalD)';
  var DEFS = '<defs>' +
    '<linearGradient id="i-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".35" stop-color="#c9d1d9"/><stop offset=".55" stop-color="#9aa6b2"/><stop offset=".8" stop-color="#d9e0e6"/><stop offset="1" stop-color="#8f9ba7"/></linearGradient>' +
    '<linearGradient id="i-metalD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd6dd"/><stop offset=".5" stop-color="#7d8995"/><stop offset="1" stop-color="#5f6a75"/></linearGradient>' +
    '<linearGradient id="i-ti" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".45" stop-color="#b5bfca"/><stop offset=".6" stop-color="#8794a3"/><stop offset="1" stop-color="#c3ccd6"/></linearGradient>' +
    '<linearGradient id="i-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3de"/><stop offset=".5" stop-color="#3f6fae"/><stop offset="1" stop-color="#2b5287"/></linearGradient>' +
    '<linearGradient id="i-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".5" stop-color="#e6eef5" stop-opacity=".85"/><stop offset="1" stop-color="#c9d6e2" stop-opacity=".9"/></linearGradient>' +
    '<linearGradient id="i-ovd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f5ff"/><stop offset="1" stop-color="#b9dcf7"/></linearGradient>' +
    '<linearGradient id="i-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff8d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="i-iol" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".6" stop-color="#e8f1fa" stop-opacity=".55"/><stop offset="1" stop-color="#c7d8ea" stop-opacity=".75"/></radialGradient>' +
    '</defs>';

  /* ---------- hình đầy đủ cho cảnh (đơn vị ~ thế giới 1600×900; 1 mm ≈ 30) ---------- */
  var TOOLS = {
    // dụng cụ dịch kính 25G (Ø 0,5 mm): thân mảnh 900, tay cầm 500; mũi ở trái. Tỷ lệ mặt cắt nhãn cầu 1 mm ≈ 27,5 ⇒ w 1400 (thân 14).
    vitrector: { w: 1400, h: 64, tip: [0, 32], pt: 180, svg:
      '<path d="M0 25 L900 25 L900 39 L0 39 Q-3 32 0 25 Z" fill="' + M + '" stroke="#7d8995" stroke-width="1"/>' +
      '<rect x="10" y="27" width="16" height="6" rx="2" fill="#1d2731"/>' +
      '<path d="M900 18 L960 10 L1400 10 L1400 54 L960 54 L900 46 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<path d="M1010 10 V54 M1060 10 V54 M1110 10 V54" stroke="#8c99a6" stroke-width="2"/>' +
      '<path d="M1400 22 L1600 18 M1400 42 L1600 46" stroke="#9fb4c8" stroke-width="5" fill="none" stroke-linecap="round"/>' },
    // đèn nội nhãn 25G: sợi quang trong thân, chùm sáng hình nón ra phía trước mũi
    lightpipe: { w: 1400, h: 64, tip: [0, 32], pt: 180, svg:
      '<path d="M0 32 L-260 -60 L-260 124 Z" fill="url(#i-beam)" opacity=".75"/>' +
      '<path d="M0 25 L900 25 L900 39 L0 39 Z" fill="' + M + '" stroke="#7d8995" stroke-width="1"/>' +
      '<circle cx="1" cy="32" r="6" fill="#fffbe6"/><circle cx="1" cy="32" r="14" fill="#fff6c8" opacity=".45"/>' +
      '<path d="M900 16 L1400 14 L1400 50 L900 48 Z" fill="#e9edf1" stroke="#a5b1bd"/><path d="M930 20 H1380" stroke="#ffffff" stroke-width="4" opacity=".8"/>' +
      '<path d="M1400 32 L1620 32" stroke="#ffd34d" stroke-width="6" stroke-linecap="round"/>' },
    // ống bơm thuốc nhuộm: kim đầu tù 25G, bơm tiêm nhỏ
    dyecan: { w: 1400, h: 70, tip: [0, 35], pt: 180, svg:
      '<path d="M0 29 L900 29 L900 41 L0 41 Z" fill="' + M + '" stroke="#7d8995" stroke-width="1"/>' +
      '<path d="M900 22 L940 20 L940 50 L900 48 Z" fill="#d4dbe2"/>' +
      '<rect x="940" y="8" width="380" height="54" rx="6" fill="url(#i-glass)" stroke="#9fb0c0" stroke-width="2"/>' +
      '<rect x="946" y="14" width="250" height="42" rx="4" fill="#2f63c9" opacity=".75"/>' +
      '<path d="M1320 35 H1400 M1400 6 V64" stroke="#9fb0c0" stroke-width="6" stroke-linecap="round"/>' },
    // ống bơm + kim tưới nước / bơm chất nhầy (kim cong ở đầu)
    cannula: { w: 760, h: 60, tip: [0, 30], pt: 180, svg:
      '<path d="M0 30 Q10 30 18 26 L120 26 L120 34 L18 34 Q10 34 0 30Z" fill="' + M + '"/>' +
      '<path d="M118 22 L170 20 L170 40 L118 38 Z" fill="#f0f3f6" stroke="#c4ccd4"/>' +
      '<rect x="170" y="12" width="420" height="36" rx="6" fill="url(#i-glass)" stroke="#b7c3cf"/>' +
      '<rect x="182" y="18" width="300" height="24" rx="4" fill="#ffffff" opacity=".6"/>' +
      '<rect x="590" y="6" width="14" height="48" rx="3" fill="#dfe5eb" stroke="#b7c3cf"/><rect x="604" y="24" width="120" height="12" fill="#d6dde4"/><rect x="724" y="10" width="14" height="40" rx="3" fill="#cfd7df"/>' },
    ovd: { w: 760, h: 60, tip: [0, 30], pt: 180, svg:
      '<path d="M0 30 Q10 30 18 26 L120 26 L120 34 L18 34 Q10 34 0 30Z" fill="' + M + '"/>' +
      '<path d="M118 22 L170 20 L170 40 L118 38 Z" fill="#f0f3f6" stroke="#c4ccd4"/>' +
      '<rect x="170" y="12" width="420" height="36" rx="6" fill="url(#i-glass)" stroke="#b7c3cf"/>' +
      '<rect x="176" y="16" width="330" height="28" rx="4" fill="url(#i-ovd)"/>' +
      '<rect x="590" y="6" width="14" height="48" rx="3" fill="#dfe5eb" stroke="#b7c3cf"/><rect x="604" y="24" width="120" height="12" fill="#d6dde4"/><rect x="724" y="10" width="14" height="40" rx="3" fill="#cfd7df"/>' },
    // kim xé bao (cystotome): mũi gập
    cystotome: { w: 640, h: 60, tip: [2, 40], pt: 180, svg:
      '<path d="M2 40 L10 30 L14 32 L10 37 L130 28 L130 33 L12 41 Z" fill="' + MD + '"/>' +
      '<path d="M128 24 L176 22 L176 38 L128 36 Z" fill="#eef2f5" stroke="#c4ccd4"/>' +
      '<rect x="176" y="14" width="440" height="30" rx="6" fill="url(#i-glass)" stroke="#b7c3cf"/>' },
    // panh xé bao (kiểu Utrata): 2 cành, mũi nhỏ gập
    rhexis: { w: 900, h: 90, tip: [0, 45], pt: 180, svg:
      '<path d="M0 45 L8 40 L24 42 L300 22 L560 30 L880 38 L880 46 L560 40 L300 32 L26 46 Z" fill="' + M + '"/>' +
      '<path d="M0 45 L8 50 L24 48 L300 68 L560 60 L880 52 L880 46 L560 50 L300 58 L26 44 Z" fill="' + MD + '"/>' +
      '<path d="M360 26 L700 34 M360 64 L700 56" stroke="#7f8b97" stroke-width="2" stroke-dasharray="3 5"/>' },
    // tay cầm phaco: đầu tip + ống silicon + thân
    phaco: { w: 1100, h: 120, tip: [0, 60], pt: 180, svg:
      '<path d="M0 60 L6 56 L90 54 L90 66 L6 64 Z" fill="' + M + '"/>' +
      '<path d="M44 50 L120 46 L140 44 L140 76 L120 74 L44 70 Q36 60 44 50Z" fill="#cde4f2" stroke="#9fc1d8"/>' +
      '<path d="M140 40 L260 32 L260 88 L140 80 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<rect x="260" y="26" width="620" height="68" rx="30" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<g stroke="#7d8a98" stroke-width="2" opacity=".7"><line x1="330" y1="30" x2="330" y2="90"/><line x1="350" y1="30" x2="350" y2="90"/><line x1="370" y1="30" x2="370" y2="90"/></g>' +
      '<rect x="880" y="40" width="80" height="40" rx="12" fill="#5f6b78"/><path d="M960 52 Q1030 60 1100 40" stroke="#4a5562" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M960 68 Q1030 78 1100 90" stroke="#7a8592" stroke-width="7" fill="none" stroke-linecap="round"/>' },
    // tay cầm rửa hút (I/A)
    ia: { w: 1040, h: 100, tip: [0, 50], pt: 180, svg:
      '<path d="M0 50 Q0 44 8 44 L120 42 L120 58 L8 56 Q0 56 0 50Z" fill="' + M + '"/><circle cx="14" cy="47" r="2.6" fill="#55606c"/>' +
      '<path d="M120 36 L220 30 L220 70 L120 64 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<rect x="220" y="22" width="600" height="56" rx="26" fill="url(#i-blue)" stroke="#2d5486"/>' +
      '<path d="M820 40 Q930 46 1040 30" stroke="#4a5562" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M820 60 Q930 66 1040 74" stroke="#7a8592" stroke-width="6" fill="none" stroke-linecap="round"/>' },
    // chopper: thân mảnh, đầu gập ngắn
    chopper: { w: 820, h: 70, tip: [0, 22], pt: 180, svg:
      '<path d="M0 22 L6 18 L10 24 L8 40 L180 38 L180 44 L4 46 L2 24 Z" fill="' + MD + '"/>' +
      '<path d="M178 34 L260 30 L260 52 L178 48 Z" fill="' + M + '"/>' +
      '<rect x="260" y="26" width="540" height="30" rx="8" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<g stroke="#8794a3" stroke-width="2" opacity=".6">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<line x1="' + (330 + i * 22) + '" y1="28" x2="' + (330 + i * 22) + '" y2="54"/>'; }).join('') + '</g>' },
    // injector (súng bơm IOL) + ống nạp
    injector: { w: 1080, h: 110, tip: [0, 55], pt: 180, svg:
      '<path d="M0 55 L12 46 L140 40 L140 70 L12 64 Z" fill="url(#i-glass)" stroke="#9fb2c5"/>' +
      '<rect x="140" y="30" width="90" height="50" rx="6" fill="#e9eef3" stroke="#a9b6c3"/>' +
      '<rect x="230" y="24" width="560" height="62" rx="12" fill="url(#i-glass)" stroke="#a9b6c3"/>' +
      '<rect x="240" y="44" width="520" height="22" rx="4" fill="#ffffff" opacity=".7"/>' +
      '<rect x="790" y="14" width="22" height="82" rx="6" fill="#dfe5eb" stroke="#a9b6c3"/>' +
      '<rect x="812" y="44" width="220" height="22" fill="#cdd5dd"/><circle cx="1050" cy="55" r="26" fill="#e3e8ee" stroke="#a9b6c3"/>' },
    // kim khâu + chỉ (không phải MANI — dùng khi minh họa chung)
    holder: { w: 860, h: 80, tip: [0, 40], pt: 180, svg:
      '<path d="M0 40 L30 34 L200 30 L200 50 L30 46 Z" fill="' + M + '"/>' +
      '<path d="M200 28 L600 20 L860 28 L860 34 L600 30 L200 38 Z M200 52 L600 60 L860 52 L860 46 L600 50 L200 42 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' }
  };

  /* ---------- biểu tượng nét mảnh cho danh sách ---------- */
  var S = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    micro: '<path d="M20 52h26M33 52V40M26 40h14M33 40l10-18M38 14l10 6-6 10-10-6zM22 28h10" ' + S + '/>',
    phacoM: '<rect x="12" y="20" width="40" height="28" rx="4" ' + S + '/><path d="M18 28h18M18 34h12M44 28v12M22 48v6M42 48v6" ' + S + '/>',
    speculum: '<path d="M10 22c8-10 36-10 44 0M10 42c8 10 36 10 44 0M10 22c-4 6-4 14 0 20M54 22c4 6 4 14 0 20" ' + S + '/><circle cx="32" cy="32" r="6" ' + S + '/>',
    scissors: '<path d="M8 32l30-6M8 32l30 6M38 26c6-2 12-4 16-2M38 38c6 2 12 4 16 2" ' + S + '/><circle cx="48" cy="22" r="5" ' + S + '/><circle cx="48" cy="42" r="5" ' + S + '/>',
    vannas: '<path d="M6 32l26-3M6 32l26 3M32 29c8-6 16-10 24-10M32 35c8 6 16 10 24 10" ' + S + '/>',
    chopper: '<path d="M10 26l4-6v10L58 30" ' + S + '/><path d="M24 30h34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    hook: '<path d="M8 26c0-4 4-4 6-2l2 6L58 30" ' + S + '/><path d="M26 30h32" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    spatula: '<path d="M6 31h10l4-2v4l-4-2" ' + S + '/><path d="M20 31h38" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    forceps: '<path d="M6 32l12-2 40-8M6 32l12 2 40 8M30 27l20 0M30 37l20 0" ' + S + '/>',
    tying: '<path d="M6 32l10-1 42-10M6 32l10 1 42 10" ' + S + '/><path d="M6 32h6" stroke="currentColor" stroke-width="3"/>',
    iolf: '<path d="M6 32l14-3 38-6M6 32l14 3 38 6" ' + S + '/><circle cx="12" cy="32" r="4" ' + S + '/>',
    holder: '<path d="M6 32l16-3h20l14-8M6 32l16 3h20l14 8" ' + S + '/><circle cx="50" cy="20" r="4" ' + S + '/><circle cx="50" cy="44" r="4" ' + S + '/>',
    capsc: '<path d="M6 30l24 0M6 34l24 0M30 28c10-6 18-8 26-6M30 36c10 6 18 8 26 6" ' + S + '/>',
    rhexis: '<path d="M6 32l4-2 2 2M10 30l48-6M12 32l46 8" ' + S + '/>',
    cannula2: '<path d="M6 29h30M6 35h30M36 26h20v12H36z" ' + S + '/>',
    cannula: '<path d="M6 32q4-4 8-2h22M36 27h22v10H36z" ' + S + '/>',
    syringe: '<path d="M14 26h30v12H14zM44 32h10M54 26v12M14 32H6M20 26v-4M26 26v-4M32 26v-4" ' + S + '/>',
    ovd: '<path d="M14 26h30v12H14z" ' + S + '/><path d="M16 28h20v8H16z" fill="currentColor" opacity=".35"/><path d="M44 32h10M54 26v12M14 32q-6 0-8-3" ' + S + '/>',
    iol: '<circle cx="32" cy="32" r="10" ' + S + '/><path d="M22 28c-10-4-14-12-8-16M42 36c10 4 14 12 8 16" ' + S + '/>',
    injector: '<path d="M6 32l10-4h30v8H16z M46 26h4v12h-4zM50 32h8" ' + S + '/>',
    phaco: '<path d="M6 32h10M16 27h8v10h-8zM24 25h28v14H24zM52 32q6 0 8 6" ' + S + '/>',
    ia: '<path d="M6 32h12M18 28h6v8h-6zM24 26h28v12H24zM52 32q6 0 8-6" ' + S + '/><circle cx="9" cy="30" r="1.4" fill="currentColor"/>',
    gloves: '<path d="M22 54V30l-4-12M28 30V12M34 30V12M40 30V14M46 34l6-8M22 54h20l4-20" ' + S + '/>',
    gauze: '<path d="M12 18h40v28H12z M12 28h40M12 38h40M24 18v28M36 18v28" ' + S + '/>',
    tape: '<circle cx="28" cy="32" r="14" ' + S + '/><circle cx="28" cy="32" r="6" ' + S + '/><path d="M42 32h14" ' + S + '/>',
    drop: '<path d="M32 12c8 12 14 20 14 28a14 14 0 0 1-28 0c0-8 6-16 14-28z" ' + S + '/>',
    drape: '<path d="M12 14h40v36H12z" ' + S + '/><ellipse cx="32" cy="30" rx="8" ry="5" ' + S + '/>',
    needle: '<path d="M10 44c8-18 26-26 44-22" ' + S + '/><path d="M54 22c-6 4-10 10-10 18" ' + S + ' stroke-dasharray="2 4"/>',
    vitrector: '<path d="M6 32h30M36 27h16v10H36zM52 32h6" ' + S + '/><path d="M10 30h4" stroke="currentColor" stroke-width="3"/>',
    lightpipe: '<path d="M14 32h26M40 28h14v8H40z" ' + S + '/><path d="M14 32L4 26M14 32L4 38M14 32H3" ' + S + ' opacity=".6"/>',
    lens: '<ellipse cx="32" cy="32" rx="18" ry="8" ' + S + '/><path d="M14 32c0-12 36-12 36 0" ' + S + '/><path d="M32 40v10" ' + S + '/>',
    camera: '<rect x="10" y="22" width="34" height="22" rx="4" ' + S + '/><path d="M44 28l10-5v18l-10-5z" ' + S + '/>',
    cautery: '<path d="M8 32h30M38 26h18v12H38z" ' + S + '/><path d="M12 24l4 4-4 4" ' + S + '/>',
    laser: '<path d="M8 32h28M36 26h20v12H36z" ' + S + '/><path d="M8 32l-2-6M8 32l-2 6" ' + S + '/><circle cx="8" cy="32" r="2" fill="currentColor"/>',
    cryo: '<path d="M8 32h28M36 26h20v12H36z" ' + S + '/><path d="M8 24v16M2 32h12M3 27l10 10M13 27L3 37" ' + S + ' opacity=".7"/>',
    gas: '<circle cx="32" cy="34" r="14" ' + S + '/><circle cx="27" cy="29" r="3" ' + S + '/><path d="M32 20v-8M26 12h12" ' + S + '/>',
    dye: '<path d="M14 26h30v12H14z" ' + S + '/><path d="M16 28h20v8H16z" fill="currentColor" opacity=".5"/><path d="M44 32h10M54 26v12M14 32H4" ' + S + '/>',
    set: '<rect x="8" y="18" width="48" height="28" rx="3" ' + S + '/><path d="M14 26h36M14 32h30M14 38h24" ' + S + '/>',
    knife: '<path d="M6 32l10-5 10 5-10 5z M26 32h32" ' + S + '/>'
  };
  window.INST = {
    defs: DEFS,
    tool: function (k) { return TOOLS[k]; },
    icon: function (k) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + (ICONS[k] || ICONS.knife) + '</svg>'; },
    has: function (k) { return !!TOOLS[k]; }
  };
})();
