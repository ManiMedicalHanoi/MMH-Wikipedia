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
    '<radialGradient id="i-iol" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".6" stop-color="#e8f1fa" stop-opacity=".55"/><stop offset="1" stop-color="#c7d8ea" stop-opacity=".75"/></radialGradient>' +
    '</defs>';

  /* ---------- hình đầy đủ cho cảnh (đơn vị ~ thế giới 1600×900; 1 mm ≈ 30) ---------- */
  var TOOLS = {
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
    // v2.1 · cắt dịch kính (mặt cắt dọc, 1 mm ≈ 27,5): thân 25G ≈ 0,5 mm ⇒ 14
    lightpipe: { w: 1320, h: 300, tip: [260, 150], pt: 180, svg:
      '<defs><linearGradient id="i-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fffbe6" stop-opacity=".85"/><stop offset=".6" stop-color="#fff6d0" stop-opacity=".28"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="M260 150 L0 40 L0 260 Z" fill="url(#i-beam)"/>' +
      '<rect x="260" y="143" width="840" height="14" rx="3" fill="' + M + '" stroke="#8c99a6" stroke-width="1"/><circle cx="262" cy="150" r="7" fill="#fff8d6"/>' +
      '<rect x="1100" y="128" width="120" height="44" rx="10" fill="#e4e9ef" stroke="#a9b6c3"/><path d="M1220 150 C1260 150 1290 170 1320 200" stroke="#9aa6b2" stroke-width="10" fill="none"/>' },
    vitrector: { w: 1320, h: 90, tip: [0, 45], pt: 180, svg:
      '<rect x="0" y="38" width="900" height="14" rx="6" fill="' + M + '" stroke="#8c99a6" stroke-width="1"/><rect x="14" y="38" width="16" height="7" rx="2" fill="#39424c"/>' +
      '<path d="M900 30 L960 20 L1260 20 L1260 70 L960 70 L900 60 Z" fill="url(#i-ti)" stroke="#8c99a6"/><path d="M1260 32 C1290 32 1300 20 1320 10 M1260 58 C1290 58 1300 70 1320 80" stroke="#b7c2cd" stroke-width="7" fill="none"/>' },
    // kính soi góc phẫu thuật (nhìn từ trên): mặt kính tròn + vòng kim loại + cán — hình minh họa, chờ ảnh thật
    gonioLens: { w: 960, h: 420, tip: [210, 210], pt: 180, svg:
      '<defs><radialGradient id="i-gl" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".55" stop-color="#e5f0f9" stop-opacity=".35"/><stop offset="1" stop-color="#b7cee3" stop-opacity=".55"/></radialGradient></defs>' +
      '<path d="M392 196 L900 176 Q940 176 940 210 Q940 244 900 244 L392 224 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<circle cx="210" cy="210" r="196" fill="url(#i-gl)" stroke="#9aa6b2" stroke-width="10"/><circle cx="210" cy="210" r="184" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/>' +
      '<path d="M90 120 Q140 60 230 52" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".85"/>' },
    // móc mở vùng bè nhìn từ trên (mắt nhìn thẳng, 1 mm ≈ 31,7): thân móc 20 mm, đầu móc bo cong hướng xuống mô
    hookF: { w: 1400, h: 90, tip: [0, 45], pt: 180, svg:
      '<ellipse cx="6" cy="45" rx="9" ry="8" fill="#eef2f6" stroke="#8c99a6"/><path d="M6 38 L640 37 L640 53 L6 52 Z" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<path d="M640 37 L760 22 L760 68 L640 53 Z" fill="url(#i-ti)" stroke="#8c99a6"/><rect x="760" y="14" width="640" height="62" rx="26" fill="#3d63c9" stroke="#2c4fa3"/><rect x="800" y="22" width="560" height="10" rx="5" fill="#7d9ae6" opacity=".7"/>' },
    // móc mở vùng bè nhìn qua kính soi góc (khung góc tiền phòng phóng to): thân móc đi từ tiền phòng, đầu móc bo cong đặt lên vùng bè
    hookG: { w: 980, h: 80, tip: [0, 40], pt: 180, svg:
      '<path d="M26 16 L980 6 L980 74 L26 64 Z" fill="url(#i-ti)" stroke="#7f8c99" stroke-width="2"/><path d="M40 28 L980 22" stroke="#ffffff" stroke-width="5" opacity=".55"/>' +
      '<path d="M30 14 C6 14 0 26 0 40 C0 54 6 66 30 66 Z" fill="#f4f7fa" stroke="#7f8c99" stroke-width="2"/><path d="M14 26 C8 34 8 46 14 54" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>' },
    // trocar MANI (vẽ theo hình sản phẩm, đúng tỉ lệ mắt nhìn thẳng 1 mm ≈ 31,7): lưỡi + canuyn có van (25G, mã màu xanh) + tay cầm trắng
    trocarV: { w: 1500, h: 220, tip: [0, 110], pt: 180, svg:
      '<path d="M0 110 L46 104 L46 116 Z" fill="' + M + '" stroke="#7f8c99"/><rect x="46" y="102" width="130" height="16" rx="3" fill="url(#i-ti)" stroke="#8c99a6"/>' +
      '<rect x="176" y="86" width="44" height="48" rx="8" fill="#3a7bd5" stroke="#2c5fa8"/><rect x="186" y="96" width="24" height="28" rx="4" fill="#e9f1fb"/>' +
      '<path d="M220 96 L330 70 L1480 54 Q1500 54 1500 74 L1500 146 Q1500 166 1480 166 L330 150 L220 124 Z" fill="#f4f6f8" stroke="#c3cbd3" stroke-width="2"/>' +
      '<g stroke="#d4dae0" stroke-width="10">' + [480, 520, 560, 600, 640].map(function (x) { return '<line x1="' + x + '" y1="70" x2="' + x + '" y2="150"/>'; }).join('') + '</g><path d="M340 84 L1460 70" stroke="#ffffff" stroke-width="8" opacity=".8"/>' },
    // đầu kìm nhìn từ trên (khung đáy mắt phóng to)
    fpTop: { w: 760, h: 60, tip: [0, 30], pt: 180, svg:
      '<path d="M0 26 L60 20 L120 22 L120 38 L60 40 L0 34 Z" fill="' + M + '" stroke="#6f7b87"/><rect x="120" y="22" width="640" height="16" rx="4" fill="' + M + '" stroke="#8c99a6"/>' },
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
    knife: '<path d="M6 32l10-5 10 5-10 5z M26 32h32" ' + S + '/>',
    vitM: '<rect x="10" y="16" width="44" height="30" rx="4" ' + S + '/><path d="M18 46v6M46 46v6M18 26h18M18 34h28" ' + S + '/>',
    light: '<path d="M8 32h28" ' + S + '/><path d="M36 32l18-10v20z" ' + S + '/>',
    camera: '<rect x="10" y="20" width="34" height="24" rx="4" ' + S + '/><path d="M44 28l12-6v20l-12-6" ' + S + '/>',
    cautery: '<path d="M8 32h30M38 32l8-8M38 32l8 8M46 24l8 8-8 8" ' + S + '/>',
    laser: '<path d="M8 32h24M32 26h10v12H32zM42 32h14" ' + S + '/><path d="M50 22l4-4M50 42l4 4" ' + S + '/>',
    cryo: '<path d="M32 10v44M14 21l36 22M14 43l36-22" ' + S + '/>',
    gonio: '<circle cx="26" cy="32" r="16" ' + S + '/><path d="M42 30h16v4H42" ' + S + '/><path d="M18 26q6-6 14-6" ' + S + '/>',
    gas: '<circle cx="26" cy="38" r="10" ' + S + '/><circle cx="42" cy="24" r="7" ' + S + '/><circle cx="20" cy="18" r="4" ' + S + '/>',
    dye: '<path d="M10 40h26M36 34h14v12H36zM50 40h6" ' + S + '/><path d="M16 22c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" ' + S + '/>',
    prism: '<path d="M12 46L32 14l20 32z" ' + S + '/><path d="M22 36h20" ' + S + '/>',
    trocar: '<path d="M6 32h12M18 28h8v8h-8zM26 26h28v12H26z" ' + S + '/><path d="M6 30l-2 2 2 2" ' + S + '/>',
    oil: '<path d="M22 14h20v8l6 6v24H16V28l6-6z" ' + S + '/><path d="M16 36h32" ' + S + '/>',
    lens2: '<circle cx="32" cy="32" r="18" ' + S + '/><path d="M20 28q6-8 16-8" ' + S + '/>'
  };
  window.INST = {
    defs: DEFS,
    tool: function (k) { return TOOLS[k]; },
    icon: function (k) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + (ICONS[k] || ICONS.knife) + '</svg>'; },
    has: function (k) { return !!TOOLS[k]; }
  };
})();
