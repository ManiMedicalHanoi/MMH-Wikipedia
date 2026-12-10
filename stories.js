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

  var nuc = '<circle id="nqb" cx="800" cy="470" r="80" fill="url(#p-nuc)"/>' + [0, 1, 2, 3].map(function (k) { return '<path id="nq' + k + '" d="' + wedge(80, -90 + k * 90, k * 90) + '" fill="url(#p-nuc)" stroke="#c8913c" stroke-width="1.5" stroke-opacity="0"/>'; }).join('');
  var under =
    '<defs><radialGradient id="p-nuc" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9a24a"/><stop offset=".6" stop-color="#e7c27a"/><stop offset="1" stop-color="#efd9a6"/></radialGradient>' +
    '<radialGradient id="p-cort" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#f3ecd8" stop-opacity=".2"/><stop offset=".8" stop-color="#efe6cc" stop-opacity=".85"/><stop offset="1" stop-color="#e5dcc0" stop-opacity=".95"/></radialGradient>' +
    '<radialGradient id="p-iol" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".7" stop-color="#dce9f6" stop-opacity=".12"/><stop offset="1" stop-color="#b9cfe6" stop-opacity=".35"/></radialGradient>' +
    '<radialGradient id="p-ovd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d7ecfb" stop-opacity=".25"/><stop offset="1" stop-color="#bfdff6" stop-opacity=".55"/></radialGradient></defs>' +
    // thủy tinh thể đục: vỏ (trắng ngà) + nhân (vàng)
    '<circle id="cort" cx="800" cy="470" r="' + PUP + '" fill="url(#p-cort)"/>' +
    '<g id="nuc">' + nuc + '<path id="ng1" d="M800 392 L800 548" stroke="#b37a2a" stroke-width="7" stroke-linecap="round" fill="none" opacity="0"/><path id="ng2" d="M722 470 L878 470" stroke="#b37a2a" stroke-width="7" stroke-linecap="round" fill="none" opacity="0"/></g>' +
    // bao trước trong vòng xé
    '<circle id="capd" cx="800" cy="470" r="' + RHX + '" fill="#ffffff" opacity="0"/>' +
    '<path id="rhx" d="' + arcD(RHX, -100, 259) + '" stroke="#ffffff" stroke-width="3.5" fill="none" opacity="0" stroke-linecap="round"/>' +
    // sóng dịch tách nước
    '<circle id="hydw" cx="800" cy="470" r="70" fill="none" stroke="#bfe0ff" stroke-width="6" opacity="0"/>' +
    // thể thủy tinh nhân tạo (quang học 6 mm + 2 càng chữ C)
    '<g id="iol" opacity="0"><path d="M884 440 C960 420 1000 470 980 560 C960 620 900 640 856 640" stroke="#a9c3dc" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M716 500 C640 520 600 470 620 380 C640 320 700 300 744 300" stroke="#a9c3dc" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="800" cy="470" r="90" fill="url(#p-iol)" stroke="#a9c4de" stroke-width="2.5"/><path d="' + arcD(78, 200, 260) + '" stroke="#fff" stroke-width="6" fill="none" opacity=".9" stroke-linecap="round"/></g>' +
    // chất nhầy phủ tiền phòng
    '<circle id="ovd" cx="800" cy="470" r="166" fill="url(#p-ovd)" opacity="0"/>';
  var top =
    // đường hầm giác mạc (dải xám nhạt từ vùng rìa vào trong) + mép rạch
    '<path id="tun" d="M' + f(at(10, 172)[0]) + ' ' + f(at(10, 172)[1]) + 'L' + f(at(9.62, 172)[0]) + ' ' + f(at(9.62, 172)[1]) + 'L' + f(at(9.68, 108)[0]) + ' ' + f(at(9.68, 108)[1]) + 'L' + f(at(10.32, 108)[0]) + ' ' + f(at(10.32, 108)[1]) + 'L' + f(at(10.38, 172)[0]) + ' ' + f(at(10.38, 172)[1]) + 'Z" fill="#c9d6e2" opacity="0"/>' +
    '<path id="mainx" d="' + arcD(LIMB, 198, 222) + '" stroke="#5d7690" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="mainx2" d="' + arcD(LIMB - 64, 202, 218) + '" stroke="#7d93a9" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0" stroke-dasharray="1 0"/>' +
    '<path id="sidex" d="' + arcD(LIMB, -64, -56) + '" stroke="#5d7690" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>' +
    // bơm phù mép mổ: viền trắng đục quanh mép
    '<path id="hydr" d="' + arcD(LIMB - 4, 196, 224) + '" stroke="#ffffff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<path id="hydr2" d="' + arcD(LIMB - 3, -66, -54) + '" stroke="#ffffff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>' +
    // mũi khâu 10/0 (nếu cần)
    '<path id="sut" d="M' + f(at(10.05, 196)[0]) + ' ' + f(at(10.05, 196)[1]) + 'L' + f(at(10.0, 146)[0]) + ' ' + f(at(10.0, 146)[1]) + '" stroke="#1d2530" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0"/>' +
    '<g id="sutk" opacity="0"><circle cx="' + f(at(10.03, 172)[0]) + '" cy="' + f(at(10.03, 172)[1]) + '" r="5" fill="#1d2530"/></g>' +
    // vành mi
    '<g id="spec" opacity="0"><path d="' + A.arc(800, 470, 352, 222, 318) + '" stroke="url(#i-metal)" stroke-width="16" fill="none" stroke-linecap="round"/>' +
    '<path d="' + A.arc(800, 470, 352, 42, 138) + '" stroke="url(#i-metal)" stroke-width="16" fill="none" stroke-linecap="round"/>' +
    '<path d="M538 236 C430 300 400 400 380 470 C400 540 430 640 538 704" stroke="url(#i-metalD)" stroke-width="10" fill="none" stroke-linecap="round"/>' +
    '<circle cx="380" cy="470" r="16" fill="url(#i-metal)" stroke="#7d8995"/></g>';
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
    views: { eyeFront: { pup: PUP, under: under, top: top }, limbus: { top: secTop } },
    insetViews: ['limbus'],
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
      { label: 'Sản phẩm MANI', q: 'Quy trình dùng hai loại dao cho đường rạch chính và đường phẫu thuật phụ, cùng chỉ 10/0 khi cần khâu mép mổ.',
        use: ['msl', 'mst', 'chi'],
        shots: [
          { view: 'eyeFront', cam: [160, 10, 1280, 720], dur: 5200, reveal: [
            { img: 'p-msl', n: 'Dao rạch MSL', d: 'Dao phẫu thuật 2.8 mm hoặc 2.2 mm' },
            { img: 'p-mst', n: 'Dao thẳng MST15', d: 'Dao 15º' },
            { img: 's-nylon', n: 'Chỉ 10-0 Nylon', d: 'Chỉ phẫu thuật các loại' }] }
        ] },
      { label: 'Chuẩn bị', no: 'Thuốc', q: 'Sát trùng, tra thuốc giãn đồng tử và thuốc tê tại chỗ.',
        use: ['sat', 'gdt', 'te', 'glv', 'gauze'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 3800, fx: [{ id: 'a-pupil', k: 'attr', attr: 'r', from: 64, to: PUP, t: [.15, .9] }, { id: 'cort', k: 'attr', attr: 'r', from: 64, to: PUP, t: [.15, .9] }] }
        ] },
      { label: 'Bộc lộ nhãn cầu', no: '6.1', q: 'Bộc lộ nhãn cầu, cố định cơ trực (nếu cần).',
        use: ['spec', 'drape', 'micro'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 3800, fx: [{ id: 'spec', k: 'fade', t: [0, .45] }, { id: 'spec', k: 'tf', from: [0, -40, 0, 1.06, 1.06], to: [0, 0, 0, 1, 1], c: [800, 470], t: [0, .6] }] }
        ] },
      { label: 'Đường hầm vào tiền phòng', no: '6.2', q: 'Tạo đường hầm vào tiền phòng.',
        use: ['msl', 'micro'],
        mani: { g: 'dao', img: 'p-msl', n: 'Dao rạch MSL · 2,2 đến 3,0 mm', code: 'Phổ biến MSL22, MSL24 · bản an toàn MSL-SK', why: 'Góc gập 45°, dùng cho đường rạch chính giác mạc trong. Đường hầm trong nhu mô giúp vết rạch tự đóng.' },
        shots: [
          { cam: [420, 190, 640, 360], dur: 6200, cap: 'Tạo đường hầm từ giác mạc: dùng dao phẫu thuật phaco đi trực tiếp tại vùng giác mạc trong ở rìa. Đường hầm trong giác mạc dài khoảng 2-2,5 mm.',
            tools: [{ img: 'p-msl', w: 560, kf: [[0, M_out[0], M_out[1], MD, 0], [.18, M_out[0] + 220 * Math.cos(MD * Math.PI / 180), M_out[1] + 220 * Math.sin(MD * Math.PI / 180), MD, 1], [.42, M[0], M[1], MD, 1], [.72, M_in[0], M_in[1], MD, 1], [.86, M[0] - 30, M[1] - 18, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'tun', k: 'fade', to: .55, t: [.42, .72] }, { id: 'mainx', k: 'draw', t: [.4, .62] }, { id: 'mainx2', k: 'draw', t: [.6, .74] }] },
          { cam: [420, 190, 640, 360], dur: 5600, cap: 'Kích thước đường rạch tùy theo loại đầu tip phaco để sử dụng các loại dao tương ứng.',
            inset: { view: 'limbus', cam: [300, 230, 1240, 698], label: 'Mặt cắt vùng rìa · đường hầm trong giác mạc' },
            fx: [{ id: 'stun', k: 'draw', inset: true, t: [.05, .5] }, { id: 'sbr', k: 'fade', inset: true, t: [.4, .6] }, { id: 'sarw', k: 'fade', inset: true, t: [.6, .8] }] }
        ] },
      { label: 'Bơm chất nhầy', no: '6.3', q: 'Bơm dịch nhầy vào tiền phòng.',
        use: ['ovd', 'syr'],
        shots: [
          { cam: [500, 250, 600, 338], dur: 4600,
            tools: [{ inst: 'ovd', w: 760, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0] - 40, M[1] - 24, MD, 1], [.45, 770, 452, MD, 1], [.8, 770, 452, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', to: 1, t: [.35, .85] }] }
        ] },
      { label: 'Đường phẫu thuật phụ', no: '6.4', q: 'Mở đường phẫu thuật phụ bằng dao 15 độ (thường vuông góc với đường rạch chính).',
        use: ['mst'],
        mani: { g: 'dao', img: 'p-mst', n: 'Dao thẳng MST15 (15°)', code: 'MST15 · MST15MK có vạch 1,0 và 1,2 mm · hoặc dao tạo cổng bên MSP10', why: 'Dao thẳng có năm góc đầu lưỡi 0° đến 45°; bản MK có vạch làm mốc bề rộng cổng bên.' },
        shots: [
          { cam: [700, 200, 440, 248], dur: 5200,
            tools: [{ img: 'p-mst', w: 520, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.2, SP[0] - 140 * Math.cos(SD * Math.PI / 180), SP[1] - 140 * Math.sin(SD * Math.PI / 180), SD, 1], [.45, SP[0], SP[1], SD, 1], [.68, SP_in[0], SP_in[1], SD, 1], [.84, SP[0], SP[1], SD, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'sidex', k: 'draw', t: [.44, .66] }] }
        ] },
      { label: 'Xé bao thể thủy tinh', no: '6.5', q: 'Xé bao TTT: có thể xé bao bằng kim hoặc bằng kẹp phẫu tích xé bao. Đường kính xé bao từ 5,5-6 mm.',
        use: ['rhex', 'syr'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 7000, cap: 'Xé bao TTT: có thể xé bao bằng kim hoặc bằng kẹp phẫu tích xé bao. Đường kính xé bao từ 5,5-6 mm. Trong những trường hợp khó nhìn thấy bao trước thì trước khi xé bao có thể phải nhuộm bao để nhìn rõ hơn.',
            tools: [{ inst: 'cystotome', w: 640, kf: [[0, M_out[0], M_out[1], MD, 0], [.12, M[0], M[1], MD, 1]].concat(rh.map(function (p, j) { return [.2 + j * .055, p[0], p[1], MD + (j - 6) * 3, 1]; })).concat([[.94, M[0], M[1], MD, 1], [1, M_out[0], M_out[1], MD, 0]]) }],
            fx: [{ id: 'rhx', k: 'draw', t: [.2, .86], lin: true }, { id: 'capd', k: 'fade', from: 0, to: .22, t: [.2, .5] }, { id: 'capd', k: 'fade', from: .22, to: 0, t: [.86, 1] }] }
        ] },
      { label: 'Tách nhân bằng nước', no: '6.6', q: 'Tách nhân TTT bằng nước cho đến khi xoay khối nhân được dễ dàng.',
        use: ['kim', 'syr', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 5200,
            tools: [{ inst: 'cannula', w: 760, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0], M[1], MD, 1], [.38, 748, 430, MD, 1], [.75, 748, 430, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'hydw', k: 'fade', from: 0, to: .9, t: [.38, .5] }, { id: 'hydw', k: 'attr', attr: 'r', from: 70, to: 112, t: [.38, .7] }, { id: 'hydw', k: 'fade', from: .9, to: 0, t: [.7, .82] }, { id: 'nuc', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, 38, 1, 1], c: [800, 470], t: [.62, 1] }] }
        ] },
      { label: 'Tán nhuyễn nhân', no: '6.7', q: 'Dùng đầu phaco để tán nhuyễn nhân TTT. Các kỹ thuật thông dụng: cắt nhân thành 4 mảnh (divide and conquer), bổ nhân (phaco chop), giữ và bổ nhân (stop and chop).',
        use: ['phacoM', 'chop', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 6000, cap: 'Dùng đầu phaco để tán nhuyễn nhân TTT. Kỹ thuật cắt nhân thành 4 mảnh (divide and conquer): tạo rãnh chữ thập rồi tách nhân.',
            tools: [{ inst: 'phaco', w: 1100, spin: true, kf: [[0, M_out[0], M_out[1], MD, 0], [.15, M[0], M[1], MD, 1], [.25, 784, 420, MD, 1], [.45, 812, 516, MD, 1], [.55, 760, 470, MD, 1], [.75, 850, 470, MD, 1], [1, 800, 470, MD, 1]] },
                    { inst: 'chopper', w: 820, kf: [[0, SP_out[0], SP_out[1], SD, 0], [.2, SP[0], SP[1], SD, 1], [.5, 840, 430, SD, 1], [1, 830, 440, SD, 1]] }],
            fx: [{ id: 'ng1', k: 'draw', t: [.25, .5] }, { id: 'ng2', k: 'draw', t: [.55, .8] }, { id: 'nuc', k: 'tf', from: [0, 0, 38, 1, 1], to: [0, 0, 38, 1, 1], c: [800, 470] }] },
          { cam: [520, 270, 560, 315], dur: 6400, cap: 'Từng mảnh nhân được đưa ra trung tâm và hút ra bằng đầu phaco; chopper qua đường phụ hỗ trợ.',
            tools: [{ inst: 'phaco', w: 1100, spin: true, kf: [[0, 800, 470, MD, 1], [.25, 790, 455, MD, 1], [.5, 810, 470, MD, 1], [.75, 795, 480, MD, 1], [.9, 800, 470, MD, 1], [1, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'chopper', w: 820, kf: [[0, 830, 440, SD, 1], [.3, 850, 470, SD, 1], [.6, 820, 500, SD, 1], [.9, 840, 450, SD, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'nqb', k: 'fade', from: 1, to: 0, t: [0, .04] }, { id: 'nq0', k: 'fade', from: 1, to: 0, t: [.05, .25] }, { id: 'nq1', k: 'fade', from: 1, to: 0, t: [.25, .45] }, { id: 'nq2', k: 'fade', from: 1, to: 0, t: [.45, .65] }, { id: 'nq3', k: 'fade', from: 1, to: 0, t: [.65, .85] }, { id: 'ng1', k: 'fade', from: 1, to: 0, t: [.8, .9] }, { id: 'ng2', k: 'fade', from: 1, to: 0, t: [.8, .9] }] }
        ] },
      { label: 'Hút sạch chất nhân', no: '6.8', q: 'Dùng đầu hút hút sạch chất nhân.',
        use: ['phacoM', 'bss'],
        shots: [
          { cam: [520, 270, 560, 315], dur: 5200,
            tools: [{ inst: 'ia', w: 1040, kf: [[0, M_out[0], M_out[1], MD, 0], [.15, M[0], M[1], MD, 1], [.3, 742, 418, MD, 1], [.5, 870, 450, MD, 1], [.7, 790, 540, MD, 1], [.88, 760, 470, MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'cort', k: 'fade', from: 1, to: 0, t: [.25, .9] }, { id: 'ovd', k: 'fade', from: 1, to: 0, t: [.1, .4] }] }
        ] },
      { label: 'Đặt thể thủy tinh nhân tạo', no: '6.9', q: 'Bơm dịch nhầy, sau đó đặt TTT nhân tạo vào trong túi bao.',
        use: ['ovd', 'iol', 'iolf', 'syr'],
        shots: [
          { cam: [500, 250, 600, 338], dur: 6200,
            tools: [{ inst: 'ovd', w: 760, kf: [[0, M_out[0], M_out[1], MD, 0], [.1, M[0] - 30, M[1] - 18, MD, 1], [.25, 770, 452, MD, 1], [.35, M[0] - 30, M[1] - 18, MD, 1], [.42, M_out[0], M_out[1], MD, 0]] },
                    { inst: 'rhexis', w: 900, kf: [[0, M_out[0], M_out[1], MD, 0], [.42, M_out[0], M_out[1], MD, 0], [.55, M[0], M[1], MD, 1], [.72, 760, 450, MD, 1], [.86, M[0], M[1], MD, 1], [1, M_out[0], M_out[1], MD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', to: 1, t: [.12, .3] }, { id: 'iol', k: 'fade', t: [.5, .7] }, { id: 'iol', k: 'tf', from: [-90, -50, -70, .35, .2], to: [0, 0, 0, 1, 1], c: [800, 470], t: [.5, .92] }] }
        ] },
      { label: 'Đóng vết mổ', no: '6.10', q: 'Rửa sạch chất nhầy, sau đó đóng vết mổ bằng cách bơm phù mép mổ. Kiểm tra độ kín mép mổ, có thể khâu mép mổ bằng chỉ 10/0 nếu cần; tái tạo tiền phòng.',
        use: ['phacoM', 'kim', 'syr', 'bss'],
        shots: [
          { cam: [470, 220, 520, 292], dur: 6000, cap: 'Rửa sạch chất nhầy, sau đó đóng vết mổ bằng cách bơm phù mép mổ. Kiểm tra độ kín mép mổ.',
            tools: [{ inst: 'cannula', w: 760, kf: [[0, M_out[0], M_out[1], MD, 0], [.2, M[0] + 6, M[1] + 2, MD + 18, 1], [.45, M[0] + 6, M[1] + 2, MD + 18, 1], [.6, SP[0] - 8, SP[1] + 6, SD - 14, 1], [.85, SP[0] - 8, SP[1] + 6, SD - 14, 1], [1, SP_out[0], SP_out[1], SD, 0]] }],
            fx: [{ id: 'ovd', k: 'fade', from: 1, to: 0, t: [0, .2] }, { id: 'hydr', k: 'fade', to: .55, t: [.25, .45] }, { id: 'hydr2', k: 'fade', to: .5, t: [.62, .8] }] },
          { cam: [440, 230, 500, 281], dur: 6200, cap: 'Có thể khâu mép mổ bằng chỉ 10/0 nếu cần; tái tạo tiền phòng.',
            use: ['chi', 'hold', 'tyf', 'van'],
            mani: { g: 'chi', img: 's-nylon', n: 'Chỉ 10-0 Nylon MANI · 1406 · 2002', code: '1406: kim hình thang ZE06-14 · 2002: ZE065-20', why: 'Dùng khi rò thủy dịch, thủng sớm hoặc ca trẻ em (mô mềm, khó tự đóng).' },
            tools: [{ img: 's-nylon1', w: 200, kf: [[0, M[0] - 160, M[1] - 120, 40, 0], [.2, at(10.05, 200)[0], at(10.05, 200)[1], 40, 1], [.5, at(10.0, 146)[0], at(10.0, 146)[1], 40, 1], [.7, at(10.0, 120)[0], at(10.0, 120)[1], 40, 1], [1, at(10.0, 100)[0], at(10.0, 100)[1], 40, 0]] }],
            fx: [{ id: 'sut', k: 'draw', t: [.2, .55] }, { id: 'sutk', k: 'fade', t: [.7, .85] }] }
        ] },
      { label: 'Sau phẫu thuật', no: '6.10', q: 'Dùng thuốc kháng sinh, kháng viêm tại chỗ sau phẫu thuật. Băng mắt hoặc đeo kính bảo vệ sau phẫu thuật.',
        use: ['ks', 'cv', 'gauze', 'tape'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 4400, fx: [{ id: 'spec', k: 'fade', from: 1, to: 0, t: [.1, .5] }] }
        ] },
      { label: 'Công nghệ lưỡi dao MANI', q: 'Mặt vát MANI, cạnh cắt mài ngang và xử lý chống chói là ba đặc điểm của lưỡi dao, giúp đường rạch sạch, ổn định và dễ quan sát dưới kính hiển vi.',
        use: ['msl', 'mst'],
        shots: [
          { cam: [160, 10, 1280, 720], dur: 6500, reveal: [
            { img: 'tech-bevel', n: 'Mặt vát MANI', d: 'Mũi dao đi gần thẳng, cạnh bên chìm nhẹ, vết rạch dễ tự đóng' },
            { img: 'tech-edge', n: 'Cạnh cắt mài ngang', d: 'Hướng mài vuông góc với cạnh lưỡi: cạnh cắt sắc, vết cắt đồng đều' },
            { img: 'tech-ng-front', n: 'Xử lý chống chói', d: 'Ngăn phản xạ ánh sáng dưới kính hiển vi, tỷ lệ phản xạ ≤ 6,5 %' }] }
        ] }
    ]
  };

  window.STORIES = { phaco: phaco };
  window.STORY_OF = {}; // id kỹ thuật ⇒ kịch bản
  Object.keys(window.STORIES).forEach(function (k) { window.STORIES[k].ids.forEach(function (id) { window.STORY_OF[id] = k; }); });
})();
