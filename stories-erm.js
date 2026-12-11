/* MMH Wikipedia v2.1 — kịch bản minh họa: BÓC MÀNG TRƯỚC VÕNG MẠC (QĐ 3517/QĐ-BYT · quy trình số 201 · mã m9-207).
   NGUỒN (ghi ở S.src, hiện trên trang):
   - Các bước, thiết bị, thuốc: NGUYÊN VĂN quy trình kỹ thuật Bộ Y tế (data/qtkt-mat.js, quy trình 201).
   - Sản phẩm MANI: catalogue Kìm vi phẫu MANI S0038 (VN), IFU Micro Forceps Ver.1, catalogue Trocar Kit, catalogue chỉ khâu nhãn khoa 08/2025,
     MANI Ophthalmic Academy Tập 8 (cắt dịch kính qua pars plana) — MMH Library.
   - Giải phẫu, hình thái bệnh (dùng để vẽ, không đưa thành câu trích): vị trí cổng 3,5 mm sau rìa (QTKT 6.1); ora serrata ≈ 6–7 mm sau rìa;
     gai thị Ø ≈ 1,8 mm, hố trung tâm cách tâm gai ≈ 4,5 mm; màng trước võng mạc: lớp óng ánh, nếp nhăn tỏa tia, mạch quanh hoàng điểm ngoằn ngoèo,
     võng mạc dày lên, hố trung tâm nông (EyeWiki AAO "Epiretinal Membrane"); thứ tự thao tác cắt dịch kính 3 cổng, bong dịch kính sau, bóc màng theo
     hướng tiếp tuyến (EyeRounds ĐH Iowa, Moran CORE ĐH Utah, Cybersight – Orbis). Ghi chép nguồn: docs/tham-chieu/boc-mang-truoc-vong-mac.md.
   Toạ độ: eyeFront (1 mm ≈ 30, tâm 800,470, rìa r 172) · eyeSection (1 mm ≈ 27,5, tâm 880,450) · fundus (1 mm ≈ 40) · macula (cắt lớp phóng to). */
(function () {
  'use strict';
  var A = window.ANAT, pol = A.pol, f = A.f;
  function dir(a) { var r = a * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; }
  function add(p, v, d) { return [p[0] + v[0] * d, p[1] + v[1] * d]; }
  function angTo(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; }
  var TXT = 'font-family="BVP,system-ui" font-weight="600"';
  function label(x, y, t, o) { o = o || {}; var s = o.s || 30, an = o.a || 'start', c = o.c || '#0e1724', h = o.h || '#ffffff';
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + an + '" font-size="' + s + '" ' + TXT + ' fill="' + c + '" stroke="' + h + '" stroke-width="' + (o.hw || 7) + '" stroke-linejoin="round" paint-order="stroke">' + t + '</text>'; }
  function lead(p, q, c) { return '<path d="M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]) + '" stroke="' + (c || '#0e1724') + '" stroke-width="2.4" fill="none"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="5" fill="' + (c || '#0e1724') + '"/>'; }

  /* ================= 1 · Nhìn chính diện: 3 cổng pars plana ================= */
  var FC = A.P.eyeFront.c, RP = 172 + 3.5 * 30; // cổng cách rìa 3,5 mm (mắt còn thể thủy tinh)
  var PT = { 8: A.P.eyeFront.at(8, RP), 10: A.P.eyeFront.at(10, RP), 2: A.P.eyeFront.at(2, RP) };
  function inDir(p) { return dir(angTo(p, FC)); }
  function hub(k) { var p = PT[k]; return '<g id="hub' + k + '" opacity="0"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="15" fill="#2f7fd9" stroke="#1a4f99" stroke-width="3"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="6" fill="#dfeaf6"/><path d="M' + f(p[0] - 4) + ' ' + f(p[1]) + 'h8" stroke="#1a4f99" stroke-width="2"/></g>' +
    '<g id="pm' + k + '" opacity="0"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="5" fill="#d9a59e"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="10" fill="none" stroke="#e0b1aa" stroke-width="2"/></g>'; }
  var m10 = A.P.eyeFront.at(10, 172), m10b = A.P.eyeFront.at(10, RP);
  var frontTop =
    '<circle id="ppr" cx="' + FC[0] + '" cy="' + FC[1] + '" r="' + RP + '" fill="none" stroke="#2c4a5e" stroke-width="2.4" stroke-dasharray="10 9" opacity="0"/>' +
    '<g id="ppm" opacity="0"><path d="M' + f(m10[0]) + ' ' + f(m10[1]) + 'L' + f(m10b[0]) + ' ' + f(m10b[1]) + '" stroke="#b23c38" stroke-width="4"/>' +
      '<circle cx="' + f(m10[0]) + '" cy="' + f(m10[1]) + '" r="6" fill="#b23c38"/><circle cx="' + f(m10b[0]) + '" cy="' + f(m10b[1]) + '" r="6" fill="#b23c38"/>' +
      label(f((m10[0] + m10b[0]) / 2 - 14), f((m10[1] + m10b[1]) / 2 + 44), '3,5 mm', { a: 'end', c: '#b23c38', s: 34 }) +
      label(FC[0], FC[1] - RP - 22, 'Vòng pars plana · 3,5 mm sau rìa', { a: 'middle', s: 30, c: '#2c4a5e' }) + '</g>' +
    '<path id="infl" d="M' + f(PT[8][0]) + ' ' + f(PT[8][1]) + 'C' + f(PT[8][0] - 80) + ' ' + f(PT[8][1] + 50) + ' 360 720 120 830" stroke="#9fc3e6" stroke-width="9" fill="none" stroke-linecap="round" opacity="0"/>' +
    hub(8) + hub(10) + hub(2) +
    '<g id="hlab" opacity="0">' + label(f(PT[10][0] - 30), f(PT[10][1] - 30), 'Cổng dụng cụ', { a: 'end', s: 28 }) + label(f(PT[2][0] + 30), f(PT[2][1] - 30), 'Cổng đèn nội nhãn', { s: 28 }) + label(f(PT[8][0] - 30), f(PT[8][1] + 50), 'Cổng truyền dịch', { a: 'end', s: 28 }) + '</g>';
  function trocKf(k, t0, t1) { // trocar vào cổng k trong khoảng [t0, t1]
    var p = PT[k], u = inDir(p), a = angTo(p, FC), out = add(p, u, -900), near = add(p, u, -60), deep = add(p, u, 26), dt = t1 - t0;
    return [[t0, out[0], out[1], a, 0], [t0 + dt * .2, near[0], near[1], a, 1], [t0 + dt * .45, deep[0], deep[1], a, 1], [t0 + dt * .62, deep[0], deep[1], a, 1], [t0 + dt * .85, near[0], near[1], a, 1], [t1, out[0], out[1], a, 0]];
  }

  /* ================= 2 · Mặt cắt dọc: dịch kính, bong dịch kính sau ================= */
  var SP = A.P.eyeSection, SC = SP.c, RI = SP.ri;
  var aU = SP.limbDeg(3.5), aL = SP.limbDeg(3.5, true), ORA = SP.limbDeg(6.5);
  var PU = SP.at(aU), PL = SP.at(aL);
  function cannula(a, id, op) { var o = SP.at(a, 344), i = SP.at(a, 210), c = SP.at(a, 352);
    return '<g id="' + id + '"' + (op != null ? ' opacity="' + op + '"' : '') + '><path d="M' + f(o[0]) + ' ' + f(o[1]) + 'L' + f(i[0]) + ' ' + f(i[1]) + '" stroke="#8aa6c2" stroke-width="20" stroke-linecap="butt"/><path d="M' + f(o[0]) + ' ' + f(o[1]) + 'L' + f(i[0]) + ' ' + f(i[1]) + '" stroke="#e6eef6" stroke-width="12"/>' +
      '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="17" fill="#2f7fd9" stroke="#1a4f99" stroke-width="3"/></g>'; }
  var fib = ''; (function () { var rr = 3; function r() { rr = (rr * 16807) % 2147483647; return (rr - 1) / 2147483646; }
    for (var i = 0; i < 16; i++) { var y = 210 + i * 32, d = 'M640 ' + y; for (var x = 680; x <= 1180; x += 40) d += ' Q' + (x - 20) + ' ' + f(y + (r() - .5) * 26) + ' ' + x + ' ' + f(y + (r() - .5) * 14); fib += '<path d="' + d + '"/>'; } })();
  var specks = ''; (function () { var s = 9; function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (var i = 0; i < 90; i++) { var p = pol(SC[0], SC[1], 120 + r() * 160, r() * 360); specks += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(1.6 + r() * 2.2) + '"/>'; }
    for (i = 0; i < 40; i++) { var q = pol(SC[0], SC[1], RI - 6 - r() * 6, -52 + r() * 104); specks += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(1.8 + r() * 2) + '"/>'; } })();
  var secCav =
    '<defs><mask id="vmask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect x="0" y="0" width="1600" height="900" fill="#fff"/><circle id="vmc" cx="' + SC[0] + '" cy="' + SC[1] + '" r="0" fill="#000"/></mask></defs>' +
    '<g id="vgel" mask="url(#vmask)"><circle cx="' + SC[0] + '" cy="' + SC[1] + '" r="' + RI + '" fill="#d9e3ec" opacity=".75"/><g stroke="#c2d0dc" stroke-width="2" fill="none" opacity=".9">' + fib + '</g></g>' +
    // màng hyaloid sau: bám bề mặt võng mạc vùng cực sau, bong ra phía trước khi hút
    '<g id="hya"><path d="' + A.arc(SC[0], SC[1], RI - 3, -56, 56) + '" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="' + A.arc(SC[0], SC[1], RI - 3, -56, 56) + '" stroke="#9fb3c6" stroke-width="1.4" fill="none" transform="translate(-3 0)"/></g>' +
    '<g id="tA" opacity="0" fill="#ffffff" stroke="#c9d6e2" stroke-width=".6">' + specks + '</g>';
  var infA = 360 - SP.limbDeg(3.5) + 0; // cổng truyền dịch dưới (mặt cắt vẽ chung cổng 8 giờ)
  var secTop = cannula(aU, 'scU') + cannula(aL, 'scL') +
    '<path id="sinfl" d="M' + f(SP.at(aL, 352)[0]) + ' ' + f(SP.at(aL, 352)[1]) + 'C 560 760 470 800 380 860" stroke="#9fc3e6" stroke-width="9" fill="none" stroke-linecap="round"/>' +
    '<g id="sjet" opacity="0" fill="#5d9fd8">' + [0, 1, 2].map(function (k) { var p = SP.at(aL, 196 - k * 26), d = dir(aL + 180); return '<path d="M' + f(p[0] + d[0] * 0) + ' ' + f(p[1]) + 'l' + f(d[0] * 18 - d[1] * 9) + ' ' + f(d[1] * 18 + d[0] * 9) + 'l' + f(d[1] * 18) + ' ' + f(-d[0] * 18) + 'z"/>'; }).join('') + '</g>' +
    '<g id="slab" opacity="0">' + lead(SP.at(aU, 362), [860, 128]) + label(870, 137, 'Cổng ở pars plana · 3,5 mm sau rìa', { s: 27 }) +
      lead(SP.at(ORA, RI + 4), [860, 172]) + label(870, 181, 'Ora serrata · nơi võng mạc bắt đầu', { s: 27 }) +
      lead([1000, 360], [1290, 300]) + label(1300, 309, 'Dịch kính', { s: 27 }) + '</g>' +
    '<g id="slab2" opacity="0">' + lead([1150, 395], [1260, 250]) + label(1260, 236, 'Màng hyaloid sau', { a: 'middle', s: 27 }) + lead(SP.disc, [1320, 640]) + label(1320, 676, 'Gai thị', { a: 'middle', s: 27 }) + '</g>' +
    '<g id="slab3" opacity="0">' + label(870, 224, 'Sơ đồ: 3 cổng vẽ chung trên một mặt cắt', { s: 21, c: '#5a6b7b' }) + '</g>';
  function inU(a) { return dir(a + 180); } // hướng từ cổng vào trong nhãn cầu
  var uU = inU(aU), uL = inU(aL), outU = add(PU, uU, -700), outL = add(PL, uL, -700);

  /* ================= 3 · Đáy mắt + mặt cắt hoàng điểm ================= */
  var FD = A.P.fundus, FV = FD.fov, PA = 32;            // hướng bóc màng: từ mép trên thái dương xuống dưới mũi (32°)
  var E0 = pol(FV[0], FV[1], 128, PA + 180);             // mép màng nơi tạo vạt
  var pd = dir(PA);
  function FR(d) { return [pd[0] * d, pd[1] * d, PA, 1, 1]; } // mép bóc dịch d theo hướng bóc
  var flap = '<g id="flap" opacity="0"><g transform="translate(' + f(E0[0]) + ' ' + f(E0[1]) + ') rotate(' + PA + ')">' +
    '<path d="M2 0 C-14 -16 -40 -22 -66 -14 C-88 -6 -104 10 -92 26 C-80 40 -52 34 -32 24 C-16 16 -4 10 2 0 Z" fill="#dbe6f7" fill-opacity=".85" stroke="#ffffff" stroke-width="2"/>' +
    '<path d="M-6 2 C-24 -6 -48 -6 -70 2 M-12 10 C-32 16 -56 22 -80 16" stroke="#7d9bd0" stroke-width="2" fill="none"/>' +
    '<path d="M2 0 C-14 -16 -40 -22 -66 -14 C-88 -6 -104 10 -92 26 C-80 40 -52 34 -32 24 C-16 16 -4 10 2 0 Z" fill="#2f63c9" opacity=".28"/></g></g>';
  var dye = '<g id="dyeG"><circle id="dyeC" cx="' + (FV[0] - 40) + '" cy="' + (FV[1] - 36) + '" r="0" fill="#2f63c9" opacity="0"/></g>';
  var funLab = '<g id="flab" opacity="0">' + label(FD.disc[0] + 50, FD.disc[1] + 96, 'Gai thị', { c: '#ffffff', h: '#3a1408' }) +
    label(FV[0] - 70, FV[1] + 214, 'Màng trước võng mạc phủ hoàng điểm', { a: 'middle', c: '#ffffff', h: '#3a1408' }) +
    label(468, 300, 'Cung mạch thái dương trên', { a: 'middle', c: '#ffffff', h: '#3a1408', s: 26 }) + '</g>';
  var macTop = '<g id="mlab">' + label(330, 300, 'Màng trước võng mạc', { a: 'middle', s: 34 }) + lead([800, 520], [800, 372]) + label(800, 356, 'Hố trung tâm', { a: 'middle', s: 32 }) +
    label(1300, 300, 'Co kéo trên bề mặt võng mạc', { a: 'middle', s: 30, c: '#b23c38' }) + '</g>' +
    '<g id="mlab2" opacity="0">' + label(800, 300, 'Hết co kéo · võng mạc mỏng dần trong các tuần, tháng sau mổ', { a: 'middle', s: 32, c: '#1e6b3a' }) + '</g>';

  var TR = 'MANI Trocar Kit 25G';
  var erm = {
    id: 'erm', ck: 'mat', title: 'Bóc màng trước võng mạc', short: 'Bóc màng trước võng mạc',
    qd: 'Quy trình kỹ thuật Bộ Y tế · QĐ 3517/QĐ-BYT · số 201',
    ids: ['m9-207'], main: 'm9-207',
    src: 'Bước, thiết bị, thuốc: QĐ 3517/QĐ-BYT (Quy trình kỹ thuật chuyên ngành Mắt, tập 1, quy trình 201). Sản phẩm MANI: catalogue Kìm vi phẫu MANI S0038 (VN), IFU Micro Forceps Ver.1, catalogue Trocar Kit, catalogue chỉ phẫu thuật nhãn khoa MMH 08/2025, MANI Ophthalmic Academy Tập 8. Hình thái giải phẫu, bệnh: EyeWiki (AAO) Epiretinal Membrane; EyeRounds (ĐH Iowa); Moran CORE (ĐH Utah); Cybersight (Orbis).',
    pace: 1.1,
    views: { eyeFront: { top: frontTop }, eyeSection: { ora: ORA, cav: secCav, top: secTop }, fundus: { erm: 1, under: dye + flap, top: funLab }, macula: { erm: 1, top: macTop } },
    insetViews: ['eyeSection', 'macula'],
    kit: [
      { k: 'troc', n: 'Trocar 23G/25G/27G (bước 6.1)', mani: { g: 'trocar', n: 'MANI Trocar Kit 23G · 25G · 27G', thumb: 't-trocar' } },
      { k: 'mvr', n: 'Dao chọc củng mạc', mani: { g: 'dao', n: 'Dao MVR (kỹ thuật 2 bước)', thumb: 'p-mvr' } },
      { k: 'kep', n: 'Dụng cụ tạo vạt, kẹp bóc màng nội nhãn', mani: { g: 'kvp', n: 'Kìm vi phẫu MANI 25G · 27G', thumb: 't-forceps' } },
      { k: 'chi', n: 'Chỉ phẫu thuật các loại', mani: { g: 'chi', n: 'Chỉ 1421 · 2058 · 2090 · 3370', thumb: 's-nylon' } },
      { k: 'micro', grp: 'tb', icon: 'micro', n: 'Kính hiển vi phẫu thuật' },
      { k: 'lensS', grp: 'tb', icon: 'lens', n: 'Bộ lăng kính phẫu thuật' },
      { k: 'vit', grp: 'tb', icon: 'vitrector', n: 'Máy cắt dịch kính và các vật tư đi kèm' },
      { k: 'light', grp: 'tb', icon: 'lightpipe', n: 'Nguồn phát sáng và các vật tư đi kèm' },
      { k: 'cam', grp: 'tb', icon: 'camera', n: 'Máy camera nội nhãn và các vật tư đi kèm' },
      { k: 'caut', grp: 'tb', icon: 'cautery', n: 'Máy điện đông và các vật tư đi kèm' },
      { k: 'laser', grp: 'tb', icon: 'laser', n: 'Máy laser và các vật tư đi kèm' },
      { k: 'cryo', grp: 'tb', icon: 'cryo', n: 'Máy lạnh đông và các vật tư đi kèm' },
      { k: 'set', grp: 'vp', icon: 'set', n: 'Bộ dụng cụ mổ bán phần sau' },
      { k: 'dye', grp: 'vt', icon: 'dye', n: 'Chất nhuộm dịch kính, nhuộm màng' },
      { k: 'gas', grp: 'vt', icon: 'gas', n: 'Khí nở nội nhãn' },
      { k: 'ovd', grp: 'vt', icon: 'cannula', n: 'Chất nhầy, kim tưới nước' },
      { k: 'tbd', grp: 'vt', icon: 'syringe', n: 'Bơm, kim tiêm, dây truyền dịch các loại' },
      { k: 'glv', grp: 'vt', icon: 'gloves', n: 'Găng tay khám, găng tay vô trùng' },
      { k: 'gauze', grp: 'vt', icon: 'gauze', n: 'Tăm bông, gạc miếng vô trùng' },
      { k: 'blot', grp: 'vt', icon: 'gauze', n: 'Vật tư thấm máu' },
      { k: 'tape', grp: 'vt', icon: 'tape', n: 'Băng dính, dán mi' },
      { k: 'ks', grp: 'th', icon: 'drop', n: 'Kháng sinh, chống viêm' },
      { k: 'hem', grp: 'th', icon: 'drop', n: 'Thuốc cầm máu, thuốc co mạch' },
      { k: 'bss', grp: 'th', icon: 'drop', n: 'Dung dịch truyền đẳng trương' },
      { k: 'nms', grp: 'th', icon: 'drop', n: 'Nước muối sinh lý' },
      { k: 'sat', grp: 'th', icon: 'drop', n: 'Dung dịch sát trùng' },
      { k: 'te', grp: 'th', icon: 'drop', n: 'Thuốc tê tại chỗ' }
    ],
    steps: [
      { label: 'Đặt 3 cổng qua pars plana', no: '6.1', q: 'Tạo đường vào nhãn cầu bằng dao chọc củng mạc hoặc trocar 23G/25G/27G theo 3 đường qua vùng pars plana (cách rìa 3,5 mm với mắt còn thể thủy tinh và 3 mm với mắt đã lấy thể thủy tinh hoặc đặt thể thủy tinh nhân tạo; có thể cách rìa <3 mm trong trường hợp cụ thể).',
        use: ['troc', 'micro', 'sat', 'te'],
        mani: { g: 'trocar', img: 't-trocar', n: TR, code: 'Cán có thước đo 3,0 / 4,0 mm · cannula có van' },
        shots: [
          { view: 'eyeFront', cam: [250, 70, 1100, 619], dur: 5200, cap: 'Cổng đặt ở pars plana, cách rìa 3,5 mm với mắt còn thể thủy tinh (3 mm với mắt đã lấy thể thủy tinh hoặc đặt thể thủy tinh nhân tạo).',
            fx: [{ id: 'ppr', k: 'draw', t: [.05, .55] }, { id: 'ppm', k: 'fade', t: [.45, .7] }] },
          { cam: [250, 70, 1100, 619], dur: 10500, cap: 'Phẫu thuật không khâu dùng trocar 23G/25G/27G thì không cần mở kết mạc: lưỡi trocar xuyên qua kết mạc, củng mạc vào buồng dịch kính, rút lưỡi để lại cannula có van tại cổng.',
            tools: [{ img: 't-trocar', w: 5000, kf: trocKf(8, 0, .33).concat(trocKf(10, .34, .66), trocKf(2, .67, 1)) }],
            fx: [{ id: 'ppm', k: 'fade', from: 1, to: 0, t: [0, .1] }, { id: 'hub8', k: 'fade', t: [.17, .22] }, { id: 'hub10', k: 'fade', t: [.51, .56] }, { id: 'hub2', k: 'fade', t: [.84, .89] }, { id: 'hlab', k: 'fade', t: [.9, 1] }] },
          { cam: [250, 70, 1100, 619], dur: 13000, drift: false, hero: { img: 'trocar-3', img2: 't-trocar', g: 'trocar', n: 'MANI Trocar Kit', sub: 'Trocar 23G/25G/27G trong quy trình',
            pts: ['Cán có thước đo 3,0 / 4,0 mm để đặt trocar cách rìa đúng vị trí.', 'Cannula có van; thân dây được làm phẳng một phần (có bằng sáng chế) giúp giảm rò qua van.', 'Lưỡi trocar cùng nền tảng với dao phẫu thuật nhãn khoa MANI.'],
            code: 'Cỡ 23G · 25G · 27G · mỗi gói 3 trocar + 1 cannula truyền dịch dài 200 mm · màu nắp theo cỡ' } }
        ] },
      { label: 'Cố định kim truyền dịch', no: '6.2', q: 'Cố định kim truyền dịch vào nhãn cầu. Đặt đèn chandelier (nếu cần).',
        use: ['tbd', 'bss', 'troc'],
        shots: [
          { cam: [240, 300, 760, 428], dur: 5200, cap: 'Nối dây truyền dịch vào cannula ở cổng dưới thái dương. Dịch truyền đẳng trương giữ nhãn áp trong suốt cuộc mổ.',
            fx: [{ id: 'hlab', k: 'fade', from: 1, to: 0, t: [0, .15] }, { id: 'infl', k: 'draw', t: [.1, .6] }] },
          { cam: [240, 300, 760, 428], dur: 7000, cap: 'Kiểm tra đầu cannula nằm trong buồng dịch kính trước khi mở dịch truyền (nếu đầu kim nằm dưới hắc mạc phải chuyển sang vị trí khác).',
            inset: { view: 'eyeSection', cam: [440, 470, 560, 315], label: 'Mặt cắt · đầu cannula truyền dịch trong buồng dịch kính' },
            fx: [{ id: 'sjet', k: 'fade', inset: true, t: [.35, .55] }] }
        ] },
      { label: 'Cắt dịch kính · làm bong dịch kính sau', no: '6.3', q: 'Tiến hành cắt dịch kính dưới sinh hiển vi phẫu thuật với hệ thống lăng kính gián tiếp và đèn nội nhãn hoặc với hệ thống camera nội nhãn hoặc đèn lạnh. Cắt dịch kính từ trung tâm ra chu biên, có thể nhuộm dịch kính bằng corticosteroid hoặc thuốc nhuộm để dễ quan sát dịch kính hơn. Làm bong dịch kính sau. Cắt sạch dịch kính.',
        use: ['vit', 'light', 'lensS', 'micro', 'bss'],
        shots: [
          { view: 'eyeSection', cam: [340, 110, 1100, 619], dur: 5600, cap: 'Mặt cắt dọc nhãn cầu: 3 cổng nằm ở pars plana, trước ora serrata, nên không chạm võng mạc. Buồng dịch kính chứa gel dịch kính bám vào võng mạc.',
            fx: [{ id: 'slab', k: 'fade', t: [.05, .25] }, { id: 'slab3', k: 'fade', t: [.1, .3] }] },
          { cam: [340, 110, 1100, 619], dur: 8000, cap: 'Đưa đầu cắt dịch kính và đèn nội nhãn qua cannula. Cắt dịch kính từ trung tâm ra chu biên.',
            tools: [{ inst: 'vitrector', w: 1400, port: PU, portC: SC, kf: [[0, outU[0], outU[1], aU + 180, 0], [.15, add(PU, uU, 60)[0], add(PU, uU, 60)[1], aU + 180, 1], [.35, 860, 420, angTo(PU, [860, 420]), 1], [.55, 960, 380, angTo(PU, [960, 380]), 1], [.75, 940, 540, angTo(PU, [940, 540]), 1], [1, 1010, 470, angTo(PU, [1010, 470]), 1]] },
                    { inst: 'lightpipe', w: 1400, port: PL, portC: SC, kf: [[0, outL[0], outL[1], aL + 180, 0], [.15, add(PL, uL, 60)[0], add(PL, uL, 60)[1], aL + 180, 1], [.4, 820, 540, angTo(PL, [820, 540]), 1], [1, 860, 520, angTo(PL, [860, 520]), 1]] }],
            fx: [{ id: 'slab', k: 'fade', from: 1, to: 0, t: [0, .12] }, { id: 'vmc', k: 'attr', attr: 'r', from: 0, to: 190, t: [.3, 1] }] },
          { cam: [340, 110, 1100, 619], dur: 9500, cap: 'Nhuộm dịch kính bằng corticosteroid để thấy rõ dịch kính. Làm bong dịch kính sau: dùng lực hút của đầu cắt ở cạnh gai thị nâng màng hyaloid sau, tách khỏi bề mặt võng mạc.',
            tools: [{ inst: 'vitrector', w: 1400, port: PU, portC: SC, kf: [[0, 1010, 470, angTo(PU, [1010, 470]), 1], [.3, 1140, 492, angTo(PU, [1140, 492]), 1], [.42, 1140, 492, angTo(PU, [1140, 492]), 1], [.85, 990, 470, angTo(PU, [990, 470]), 1], [1, 960, 460, angTo(PU, [960, 460]), 1]] },
                    { inst: 'lightpipe', w: 1400, port: PL, portC: SC, kf: [[0, 860, 520, angTo(PL, [860, 520]), 1], [.4, 920, 540, angTo(PL, [920, 540]), 1], [1, 900, 530, angTo(PL, [900, 530]), 1]] }],
            fx: [{ id: 'tA', k: 'fade', t: [0, .2] }, { id: 'slab2', k: 'fade', t: [.15, .3] }, { id: 'hya', k: 'tf', from: [0, 0, 0, 1, 1], to: [0, 0, 0, .74, .8], c: SC, t: [.42, .88] }] },
          { cam: [340, 110, 1100, 619], dur: 7000, cap: 'Cắt sạch dịch kính, kể cả màng hyaloid sau đã bong, tới chu biên.',
            tools: [{ inst: 'vitrector', w: 1400, port: PU, portC: SC, kf: [[0, 960, 460, angTo(PU, [960, 460]), 1], [.3, 1080, 300, angTo(PU, [1080, 300]), 1], [.6, 1060, 640, angTo(PU, [1060, 640]), 1], [.85, 760, 640, angTo(PU, [760, 640]), 1], [1, add(PU, uU, 40)[0], add(PU, uU, 40)[1], aU + 180, 1]] },
                    { inst: 'lightpipe', w: 1400, port: PL, portC: SC, kf: [[0, 900, 530, angTo(PL, [900, 530]), 1], [.5, 980, 420, angTo(PL, [980, 420]), 1], [1, 900, 480, angTo(PL, [900, 480]), 1]] }],
            fx: [{ id: 'slab2', k: 'fade', from: 1, to: 0, t: [0, .1] }, { id: 'hya', k: 'fade', from: 1, to: 0, t: [.05, .35] }, { id: 'tA', k: 'fade', from: 1, to: 0, t: [.1, .6] }, { id: 'vmc', k: 'attr', attr: 'r', from: 190, to: 282, t: [.1, .9] }, { id: 'slab3', k: 'fade', from: 1, to: 0, t: [.85, 1] }] }
        ] },
      { label: 'Nhuộm màng trước võng mạc', no: '6.4', q: 'Nhuộm màng trước võng mạc bằng thuốc nhuộm màng và/hoặc Corticosteroid dạng huyền dịch.',
        use: ['dye', 'light', 'lensS'],
        shots: [
          { view: 'fundus', cam: [0, 0, 1600, 900], dur: 7600, cap: 'Hoàng điểm nhìn qua lăng kính: màng trước võng mạc là lớp óng ánh phủ hoàng điểm, nếp nhăn tỏa ra từ tâm co kéo, mạch máu nhỏ quanh hoàng điểm bị kéo ngoằn ngoèo.',
            inset: { view: 'macula', cam: [140, 190, 1320, 742], label: 'Mặt cắt hoàng điểm · võng mạc dày lên, hố trung tâm nông' },
            fx: [{ id: 'flab', k: 'fade', t: [.1, .3] }] },
          { cam: [360, 170, 880, 495], dur: 7400, toolClip: [800, 450, 405], cap: 'Bơm thuốc nhuộm màng lên vùng hoàng điểm; màng bắt màu, tách biệt rõ với võng mạc.',
            tools: [{ inst: 'dyecan', w: 2000, kf: [[0, 300, 110, PA, 0], [.18, 560, 270, PA, 1], [.3, 700, 380, PA, 1], [.62, 708, 386, PA, 1], [.82, 560, 270, PA, 1], [1, 300, 110, PA, 0]] },
                    { inst: 'lightpipe', w: 2000, kf: [[0, 1300, 60, 145, 0], [.15, 1080, 240, 145, 1], [1, 1050, 262, 145, 1]] }],
            fx: [{ id: 'flab', k: 'fade', from: 1, to: 0, t: [0, .12] }, { id: 'dyeC', k: 'fade', from: 0, to: .55, t: [.3, .42] }, { id: 'dyeC', k: 'attr', attr: 'r', from: 0, to: 190, t: [.3, .7] }, { id: 'dyeG', k: 'fade', from: 1, to: 0, t: [.66, .95] },
              { id: 'a-ermS', k: 'fade', from: 0, to: .42, t: [.45, .9] }] }
        ] },
      { label: 'Bóc màng trước võng mạc', no: '6.5', q: 'Dùng dụng cụ tạo vạt bóc màng và kẹp nội nhãn bóc sạch màng trước võng mạc.',
        use: ['kep', 'light', 'lensS'],
        mani: { g: 'kvp', img: 't-forceps', n: 'Kìm vi phẫu MANI · dạng đầu tròn / vuông', code: 'MRD25A28 · MSQ25A28 · MRD27A28 · MSQ27A28 …' },
        shots: [
          { cam: [470, 250, 600, 338], dur: 7600, toolClip: [800, 450, 405], cap: 'Tạo vạt: đưa kìm vào qua cannula khi đầu kìm đóng, kẹp nhẹ mép màng để nâng một vạt màng.',
            tools: [{ img: 't-forceps', w: 7200, kf: [[0, E0[0] - pd[0] * 520, E0[1] - pd[1] * 520, PA, 0], [.2, E0[0] - pd[0] * 120, E0[1] - pd[1] * 120, PA, 1], [.45, E0[0] + 2, E0[1] + 2, PA, 1], [.65, E0[0] + 2, E0[1] + 2, PA, 1], [1, E0[0] + pd[0] * 30, E0[1] + pd[1] * 30 - 6, PA, 1]] },
                    { inst: 'lightpipe', w: 2000, kf: [[0, 1050, 262, 145, 1], [.5, 1010, 300, 145, 1], [1, 1000, 310, 145, 1]] }],
            fx: [{ id: 'a-ermFront', k: 'tf', from: FR(0), to: FR(40), c: FV, t: [.6, 1] }, { id: 'flap', k: 'fade', t: [.6, .75] }, { id: 'flap', k: 'tf', from: [0, 0, 0, .25, .25], to: [pd[0] * 30, pd[1] * 30 - 6, 0, .45, .45], c: E0, t: [.6, 1] }] },
          { cam: [440, 210, 680, 382], dur: 11000, toolClip: [800, 450, 405], cap: 'Kìm giữ vạt, kéo màng theo hướng song song với bề mặt võng mạc, bóc sạch màng. Hết co kéo, mạch máu quanh hoàng điểm bớt ngoằn ngoèo, nếp nhăn mất dần.',
            inset: { view: 'macula', cam: [140, 190, 1320, 742], label: 'Mặt cắt hoàng điểm · màng được bóc khỏi bề mặt võng mạc' },
            tools: [{ img: 't-forceps', w: 7200, kf: (function () { var k = []; for (var i = 0; i <= 10; i++) { var d = 30 + 290 * i / 10; k.push([i / 10, E0[0] + pd[0] * d, E0[1] + pd[1] * d - 6, PA, 1]); } return k; })() },
                    { inst: 'lightpipe', w: 2000, kf: [[0, 1000, 310, 145, 1], [.5, 1010, 330, 150, 1], [1, 1040, 360, 155, 1]] }],
            fx: [{ id: 'a-ermFront', k: 'tf', from: FR(40), to: FR(330), c: FV, lin: true },
              { id: 'flap', k: 'tf', from: [pd[0] * 30, pd[1] * 30 - 6, 0, .45, .45], to: [pd[0] * 320, pd[1] * 320 - 6, 0, 1.25, 1.25], c: E0, lin: true },
              { id: 'a-fvT', k: 'fade', from: 1, to: 0, t: [.25, .95] }, { id: 'a-fvN', k: 'fade', from: 0, to: 1, t: [.25, .95] },
              { id: 'a-ermL', k: 'tf', inset: true, from: [0, 0, 0, 1, 1], to: [0, -150, 0, 1, 1], c: [800, 400], t: [.1, .9] }, { id: 'a-ermL', k: 'fade', inset: true, from: 1, to: 0, t: [.7, .95] },
              { id: 'a-ermArr', k: 'fade', inset: true, from: 1, to: 0, t: [.05, .3] }, { id: 'a-retE', k: 'fade', inset: true, from: 1, to: 0, t: [.3, .95] }, { id: 'a-retN', k: 'fade', inset: true, from: 0, to: 1, t: [.3, .95] },
              { id: 'mlab', k: 'fade', inset: true, from: 1, to: 0, t: [0, .2] }, { id: 'mlab2', k: 'fade', inset: true, t: [.75, .95] }] },
          { cam: [360, 170, 880, 495], dur: 4200, toolClip: [800, 450, 405], cap: 'Rút kìm có giữ màng ra qua cannula khi đầu kìm đóng.',
            tools: [{ img: 't-forceps', w: 7200, kf: [[0, E0[0] + pd[0] * 320, E0[1] + pd[1] * 320 - 6, PA, 1], [.7, E0[0] - pd[0] * 260, E0[1] - pd[1] * 260, PA, 1], [1, E0[0] - pd[0] * 560, E0[1] - pd[1] * 560, PA, 0]] },
                    { inst: 'lightpipe', w: 2000, kf: [[0, 1040, 360, 155, 1], [1, 1050, 300, 148, 1]] }],
            fx: [{ id: 'flap', k: 'tf', from: [pd[0] * 320, pd[1] * 320 - 6, 0, 1.25, 1.25], to: [-pd[0] * 260, -pd[1] * 260, 0, 1, 1], c: E0, t: [0, .7] }, { id: 'flap', k: 'fade', from: 1, to: 0, t: [.6, .8] }] },
          { cam: [360, 170, 880, 495], dur: 13500, drift: false, hero: { img: 'p-forceps-side', img2: 'forceps-tips', g: 'kvp', n: 'Kìm vi phẫu MANI', sub: 'Kẹp bóc màng nội nhãn trong quy trình',
            pts: ['Đầu kìm đóng mở nhờ chuyển động tịnh tiến của thân kìm, nên luôn giữ ổn định trên trục, giúp kẹp màng chính xác tại vị trí mục tiêu.', 'Ống gia cố giúp dụng cụ 25G/27G đạt độ cứng tương đương mức 23G.', 'Ba dạng đầu kìm: tròn, vuông, ILM (bóc màng giới hạn trong); nút trượt điều chỉnh chiều dài phần thân kìm lộ ra.'],
            code: 'Tay cầm bản rộng, thân kìm 28 mm (mắt có trục nhãn cầu bình thường) · tay cầm mảnh, thân kìm 33 mm (mắt có trục nhãn cầu dài) · 25G · 27G · 5 cái/hộp' } }
        ] },
      { label: 'Kiểm tra võng mạc chu biên', no: '6.6 – 6.7', q: 'Trong trường hợp có rách võng mạc: đốt cầm máu, trao đổi khí-dịch, laser và/hoặc lạnh đông vết rách võng mạc. Bơm khí nở nội nhãn (nếu cần).',
        use: ['light', 'caut', 'laser', 'cryo', 'gas'],
        shots: [
          { view: 'eyeSection', cam: [340, 110, 1100, 619], dur: 7600, cap: 'Soi lại võng mạc tới chu biên. Có rách võng mạc thì đốt cầm máu, trao đổi khí – dịch, laser và/hoặc lạnh đông vết rách; bơm khí nở nội nhãn nếu cần.',
            tools: [{ inst: 'lightpipe', w: 1400, port: PL, portC: SC, kf: [[0, outL[0], outL[1], aL + 180, 0], [.15, 820, 480, angTo(PL, [820, 480]), 1], [.4, 900, 330, angTo(PL, [900, 330]), 1], [.65, 990, 380, angTo(PL, [990, 380]), 1], [.9, 980, 540, angTo(PL, [980, 540]), 1], [1, 900, 520, angTo(PL, [900, 520]), 1]] }] }
        ] },
      { label: 'Đóng vết mổ', no: '6.8', q: 'Đóng vết mổ: rút trocar, có thể khâu đóng các vết mở nhãn cầu. Có thể tiêm kháng sinh kết hợp chống viêm cạnh nhãn cầu hoặc dưới kết mạc. Tra thuốc kháng sinh kết hợp chống viêm tại mắt. Băng mắt.',
        use: ['chi', 'ks', 'tbd', 'gauze', 'tape'],
        mani: { g: 'chi', img: 's-nylon', n: 'Chỉ khâu cổng MANI · 1421 (8-0 Nylon) · 2058 (7-0 Nylon)', code: '2090 (8-0 PGA) khâu kết mạc tại cổng · khi cổng rò sau rút trocar' },
        shots: [
          { view: 'eyeFront', cam: [250, 70, 1100, 619], dur: 8000, cap: 'Rút từng cannula; cổng nhỏ thường tự đóng. Cổng rò thì khâu đóng, sau đó tiêm, tra thuốc kháng sinh kết hợp chống viêm và băng mắt.',
            fx: [{ id: 'hub10', k: 'fade', from: 1, to: 0, t: [.1, .2] }, { id: 'pm10', k: 'fade', t: [.15, .25] }, { id: 'hub2', k: 'fade', from: 1, to: 0, t: [.3, .4] }, { id: 'pm2', k: 'fade', t: [.35, .45] },
              { id: 'infl', k: 'fade', from: 1, to: 0, t: [.5, .62] }, { id: 'hub8', k: 'fade', from: 1, to: 0, t: [.6, .7] }, { id: 'pm8', k: 'fade', t: [.65, .75] }] }
        ] },
      { label: 'Trước và sau bóc màng', q: 'So sánh hoàng điểm trước và sau khi bóc màng trước võng mạc.',
        use: [],
        shots: [
          { view: 'fundus', cam: [0, 0, 1600, 900], dur: 7600, cap: 'Sau bóc màng: lớp màng óng ánh và nếp nhăn không còn, mạch máu quanh hoàng điểm trở lại đường đi gần bình thường. Thị lực phục hồi dần theo thời gian.',
            inset: { view: 'macula', cam: [140, 190, 1320, 742], label: 'Mặt cắt hoàng điểm · sau bóc màng' } }
        ] }
    ]
  };

  window.STORIES = window.STORIES || {}; window.STORY_OF = window.STORY_OF || {};
  window.STORIES.erm = erm; erm.ids.forEach(function (id) { window.STORY_OF[id] = 'erm'; });
})();
