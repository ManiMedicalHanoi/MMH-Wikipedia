# MMH Wikipedia — quy tắc cho Claude

Kho CÔNG KHAI (GitHub Pages). Người dùng là nhân sự MANI Medical Hanoi — **trả lời bằng tiếng Việt**.
- **Mã truy cập cho người ngoài (v2.5, 14/12/2026, người dùng yêu cầu)**: `gate.js` (nạp đầu `<head>`) che app bằng màn nhập mã 6 số; đúng mã ⇒ nhớ 30 ngày (`localStorage mmhw_gate`);
  nhân sự có phiên Training Hub `mmh_tk` vào thẳng. Mã lưu dạng băm `HASH = sha256("mmhw:" + mã)`; đổi mã ⇒ thay `HASH` + tăng `GEN`. Chỉ chặn ở trình duyệt, KHÔNG phải bảo mật thật
  (ai đọc mã nguồn vẫn xem được dữ liệu) ⇒ kho chỉ chứa thông tin công khai như trước.
App tĩnh: `index.html` + `app.js` + `app.css`, dữ liệu `data/*.js` do `tools/build.py` sinh (không sửa tay). Quy trình đầy đủ: `README.md`.

- Phần **Thủ thuật** (v1.0, 22/11/2026): Mắt + Răng Hàm Mặt theo TT 23/2024/TT-BYT (PL01 + PL02, sửa bởi TT 25/2026), QTKT 2025 (QĐ 3517, QĐ 3634),
  giá 2025 (QĐ 311/QĐ-BYT Huế, QĐ 441/QĐ-BYT ĐHYD Hà Nội), BHYT (Luật BHYT VBHN 2026, 17/VBHN-BYT, 14/VBHN-BYT), sản phẩm MMH.
- **Hai khu tách riêng (v1.1, 22/11/2026, người dùng yêu cầu "đỡ bị lẫn")**: Nhãn khoa `#/mat…` và Nha khoa `#/rhm…` (`#/<khu>`, `/sp`, `/sp/<nhóm>`, `/bhyt`, `/vb`;
  chi tiết `#/k/<id>` tự theo khu của kỹ thuật). Nút chuyển khu `#sw` ở đầu trang, màu nhấn theo khu (`body[data-ck]`, `--acc`); tìm kiếm, sản phẩm, BHYT (cột khu `v[6]` của
  `meta.vtyt`), văn bản (cột 7 của `DOCS`) chỉ hiện nội dung khu đang mở; tìm không thấy ⇒ gợi ý "Có n kết quả ở khu kia". Trang chủ `#/` = chọn khu + tìm cả hai khu (kết quả chia 2 nhóm).
  Tính năng mới phải theo khu, không trộn 2 chuyên khoa trên cùng một danh sách.
- **Sổ tay minh họa (v1.2, 22/11/2026, người dùng yêu cầu — mẫu tờ học "Types of IOL")**: `nguon/notes/<id>.json` ⇒ `data/notes.js` ⇒ thẻ đầu tiên ở trang thủ thuật (`tabSo` trong app.js),
  chip + bộ lọc "Có sổ tay minh họa", dải `.sostrip` ở danh sách khu. Thí điểm: `m9-210` Cắt dịch kính qua pars plana. Hình mắt CHỈ vẽ bằng `eye.js` (khung cố định, cùng màu / nét / tỉ lệ cho MỌI thủ thuật
  — người dùng yêu cầu hình giống nhau giữa các thủ thuật); thiếu kiểu hình thì thêm vào `eye.js`, không vẽ SVG riêng trong JSON. Nha khoa sau này: làm bộ hình răng dùng chung tương tự (`tooth.js`).
  Mọi chữ trong sổ tay lấy từ QTKT (ghi mục 6.x) + MMH Library; số liệu thị trường / so sánh hãng / tài liệu `Confidential/` không đưa vào.
- Máy Claude bị chặn trang luật / Bộ Y tế ⇒ tải văn bản bằng workflow **Tải văn bản gốc** (thêm dòng vào `nguon/fetch/urls.tsv`, push).
- Đối chiếu sản phẩm: sửa `nguon/mmh/san-pham.json` (cụm từ `kw`, cụm chung trong `GENERIC` của build.py) rồi `python3 tools/build.py`.
  Không suy luận ngoài tài liệu: chữ "Theo QTKT" phải trích nguyên văn quy trình; "Gợi ý MMH" lấy từ MMH Library (`tools/import_mmh.py`).
- Không đưa giá MANI → NPP, số liệu nội bộ, tài liệu `Confidential/` vào kho này (công khai). Giá dịch vụ trong app là giá công bố của Bộ Y tế.
- Giao diện Style M (Aptos, navy `#2C4A5E`, steel `#5A84A6`, viền `#BCD4E6`, kem `#FBE9B7`), không emoji. Đổi file ⇒ tăng `VER` (app.js) + `?v=` (index.html) và `V` trong `sw.js` nếu đổi quy tắc lưu đệm.
- Kiểm thử: `python3 -m http.server` ở gốc kho + Playwright (1440 px và 390 px), không lỗi console.

- **Minh họa thủ thuật toàn màn hình (v2.0, 10/12/2026, người dùng yêu cầu — làm mẫu Phaco trước, chốt rồi mới nhân ra thủ thuật khác)**:
  trang thủ thuật có kịch bản (`window.STORY_OF[id]`) mở đầu bằng trình phát `cine.js` (+ `cine.css`): trái = danh sách dụng cụ · thiết bị lấy NGUYÊN VĂN mục
  "Thiết bị y tế" + "Thuốc" của quy trình Bộ Y tế (sáng lên theo bước đang làm, mờ khi đã dùng); giữa = hình giải phẫu biến đổi theo từng bước; dưới = các bước theo quy trình (6.1, 6.2…);
  chú thích = câu chữ quy trình (chạy từ từ) + thẻ sản phẩm MANI (ảnh thật, mã, lý do chọn theo MMH Library). Phím ← → Space, nút toàn màn hình, tự dừng khi cuộn khỏi màn hình.
  - `anat.js`: bộ hình giải phẫu NỔI dùng chung (vector, nét ở 4K; chỉ gradient, không filter nặng để máy quay phóng to mượt): `eyeFront`, `eyeSection` (bổ đôi, có cơ vận nhãn),
    `limbus` (mặt cắt vùng rìa phóng to, 1 mm ≈ 250), `gonio`, `toothSection` (răng trong khối xương hàm 3D), `toothCrown`. Thủ thuật mới chỉ thêm lớp phủ (`under` / `top`), không vẽ lại giải phẫu.
  - `inst.js`: dụng cụ KHÔNG phải MANI vẽ vector (biểu tượng cho danh sách + hình đầy đủ cho cảnh: phaco, I/A, chopper, cystotome, panh xé bao, kim bơm, chất nhầy, injector…).
    Sản phẩm MANI LUÔN là ảnh thật (`img/p/`).
  - `stories.js`: kịch bản — `kit` (dụng cụ theo quy trình; `mani` = sản phẩm MANI tương ứng), `steps[{label,no,q,use,mani,shots}]`, shot = `cam` [x,y,w,h] · `tools` (ảnh thật hoặc `inst`,
    khung hình chính `kf` [t, x, y, hướng mũi, độ mờ]) · `fx` (draw / fade / attr / tf trên phần tử lớp phủ) · `inset` (khung mặt cắt phụ) · `reveal` (ảnh sản phẩm toàn khung).
    Tua được chính xác (trạng thái mô = hiệu ứng các cảnh trước + cảnh hiện tại). Câu chữ: không viết kiểu quảng cáo ("Vì sao dao MANI" ⇒ "Công nghệ lưỡi dao MANI" — người dùng yêu cầu).
  - Ảnh: `tools/assets.py <mmh-library>` (ảnh web) + `tools/assets_hd.py <thư mục pdfimages>` (ảnh gốc catalogue ≤ 2400 px, ghép lớp trong suốt smask, tự đo mũi dụng cụ) ⇒ `tools/img_meta.py` ⇒ `img/p/meta.js`.
    Ảnh catalogue lấy bằng `pdfimages -png -f <trang> -l <trang>` từ catalogue dao MMH 11/2025, S0017, S0038, General Dental Catalog 2026 (không dùng `Confidential/`).
  - Phaco v2.0.1 (10/12/2026, phản hồi người dùng): mi mắt + miếng dán mi + vành mi móc dưới bờ mi (lớp `lids` trong stories.js, mi tự nhiên = co theo trục ngang `LID_U0` / `LID_L0`);
    chất nhầy = khối gel loang từ đầu kim (`ovdc`); xé bao = mép xé + vạt bao lật quay theo mép (`flp`) rồi gắp đĩa bao ra; IOL: càng ngoài đồng tử nét đứt (sau mống mắt), xích đạo túi bao `bag`,
    khung mặt cắt dọc (`eyeSection` + `o.lens`) cho thấy TTT trong túi bao; khâu = kim cong 3/8 vòng xoay quanh tâm kim (`ndlR1` / `ndlR2`, kìm kẹp kim đổi tay), chỉ thả lỏng.
    Dụng cụ vào tiền phòng khai `port: M | SP` ⇒ cine.js xoay thân quanh vết mổ (không đi lệch vết mổ phụ). Giới thiệu sản phẩm MANI (`hero`) đặt SAU cảnh dao / chỉ thao tác, 13 giây, chữ hiện từng dòng (người dùng chốt).
  - Đã có: Phaco (QĐ 3517 số 185; gắn m9-191, 192, 193, 195, 196, 189, 190, 188, 197, 198, 199, 137). Giao diện tổng thể kiểu MMH Market Radar (trang bìa 2 nhánh, nhóm thủ thuật, trang sản phẩm điện ảnh) — chưa làm, chờ người dùng chốt Phaco.
- **Bóc màng trước võng mạc (v2.1, 11/12/2026, người dùng yêu cầu — bản thử theo cách làm "gói tham chiếu")**: `stories-erm.js` (m9-207, QĐ 3517 số 201), 8 bước, 3 lớp hình:
  nhìn chính diện (3 cổng pars plana 3,5 mm) · mặt cắt dọc (`eyeSection` thêm `ora` = ora serrata đúng mm, `cav` = lớp trong buồng dịch kính: gel, mặt nạ cắt `vmc`, màng hyaloid sau) ·
  đáy mắt `fundus` (mắt phải, gai thị bên phải, `erm` = màng + nếp nhăn + mạch co kéo / bình thường + mép bóc `#a-ermFront`) kèm khung phụ `macula` (cắt lớp hoàng điểm trước / sau bóc).
  `cine.js`: `shot.toolClip = [cx, cy, r]` che phần dụng cụ ngoài vùng nhìn. Nguồn từng điểm vẽ: `docs/tham-chieu/<thủ thuật>.md` — thủ thuật mới làm gói tham chiếu này trước khi vẽ.
  Lưu ý kỹ thuật: `<clipPath>` không nhận `<g>` (đặt transform lên hình); 2 hiệu ứng cùng thuộc tính trong 1 cảnh sẽ đè nhau (bọc thêm 1 nhóm).
  v2.2 (11/12/2026, phản hồi người dùng: kìm mờ, vạt màng xanh lạ, phải bóc từ từ): kìm vi phẫu trong cảnh bóc = ảnh thật catalogue S0038 (VN) trang 2, đầu kìm mở / đóng (`img/p/kv-open`, `kv-shut`, dựng bằng `tools/assets_kv.py`, gần 1:1 nên nét),
  hai ảnh chồng tại cùng điểm kẹp, đổi qua lại theo độ mở ngàm. Bóc màng = mô hình `peelFx` trong stories-erm.js: mép bóc cong tiến dần (cắt vùng màng còn lại bằng `#a-ermFront`), phần đã tách gấp ngược trong mờ về phía ngàm,
  kẹp → kéo → nhả, kẹp lại → kéo → rời hẳn ⇒ nắm màng trong ngàm ⇒ rút ra ngoài qua cannula (màng không ở lại trong mắt). cine.js có thêm fx `k: 'fn'` (hàm tự vẽ theo tiến độ, tua chính xác).
  v2.3 (11/12/2026, người dùng: kìm di chuyển bị giật): vị trí kìm + mép bóc tính từ MỘT dòng thời gian cho cả 6 cảnh bóc (nội suy bậc ba đơn điệu, `stG` trong stories-erm.js; dụng cụ khai `at(p)` thay `kf`),
  không lấy mẫu kf dày (mỗi đoạn kf tự tăng tốc / hãm ⇒ giật). Bóng đổ SVG (`#a-tool`) trên ảnh / dụng cụ rất lớn làm chậm khung hình ×3 ⇒ kìm ảnh thật + đèn nội nhãn ở đáy mắt `shadow: false`;
  dụng cụ trong suốt được ẩn hẳn (`display: none`). Video: dựng theo đồng hồ ảo của Playwright (`clock.install` + `pauseAt`, mỗi khung 1/30 s, hiệu ứng CSS đặt `currentTime`) — không dùng `recordVideo` (rơi khung).
- **Mở bè từ phía trong bằng Móc mở vùng bè MANI (v2.4, 13/12/2026, người dùng yêu cầu — QĐ 3517 ngày 12/11/2025, quy trình 164, m9-168)**: `stories-trab.js`, 7 bước (5.4 chuẩn bị · 6.1 · 6.2 · 6.3 · 6.4 · 6.5 · kết quả theo định nghĩa mục 1),
  3 lớp hình: mắt nhìn thẳng (đường mổ chính 10 giờ, phụ 7 giờ, vùng rạch 2 → 6 giờ nét đứt; mi + vành mi lấy từ Phaco qua `window.STORY_PARTS`) · kính soi góc `gonio` (`o.top`, `o.noFrame` để máy quay xuống dưới y 900)
  · mặt cắt góc tiền phòng `angle` (mới trong anat.js, 1 mm ≈ 600: đường Schwalbe, vùng bè, ống Schlemm `A.P.angle.sc`, kênh góp, cựa củng mạc, thể mi, mống mắt).
  Đầu móc trong kính soi góc = ảnh thật catalogue S0017 (`img/p/hk-g` / `hk-g2` lật đối xứng, `tools/assets_hk.py`); đầu móc đi trước, dải vùng bè mở phía sau, vạt vùng bè lật về tiền phòng — theo hoạt ảnh MANI trong catalogue.
  Móc + vết rạch + vạt chạy theo MỘT dòng thời gian cho 5 cảnh (`timeline()` trong stories-trab.js). Gói tham chiếu + điểm cần bác sĩ duyệt (móc qua đường mổ nào, 1 hay 2 lượt rạch): `docs/tham-chieu/mo-be-tu-phia-trong.md`.
  `window.STORIES` / `STORY_OF` nay gộp (stories.js không ghi đè kịch bản file khác).
- **Sản phẩm MMH · giao diện điện ảnh (v2.5, 14/12/2026, người dùng yêu cầu)**: `#/<khu>/sp` = trang bìa tối (màu theo khu `.pc-mat` / `.pc-rhm`) + lưới thẻ ảnh thật `.pcard`
  (thẻ đầu rộng gấp đôi) + ma trận nhóm thủ thuật × sản phẩm; `#/<khu>/sp/<nhóm>` (`prodOne`) = khung lớn `.phero` (con số, ảnh lớn đổi theo ảnh nhỏ) · dải màu cán (dao) ·
  Dòng sản phẩm · Công nghệ (ảnh kính hiển vi khi có) · minh họa thủ thuật có sản phẩm · thủ thuật dùng theo nhóm · BHYT · nhóm trước / sau. Hiện dần khi cuộn (`.rv`, tắt khi giảm chuyển động).
  Nội dung + ảnh: `prodx.js` (`window.MW_PROD`), lấy từ dữ liệu sản phẩm MMH (catalogue, brochure, IFU) — không giá, thị phần, so hãng khác, lịch ra mắt, tài liệu Confidential.

- **Văn bản pháp quy tự cập nhật (v2.6, 16/12/2026, người dùng chọn giai đoạn 1 của bản rà soát `docs/review-2026-12-15.md`, CHỈ tầng 1 — quy tắc, không AI, không API)**: workflow `law-watch.yml` hằng ngày
  `tools/law/discover.py` (vanban.chinhphu.vn tìm theo từ khoá + kcb.vn; cấu hình `nguon/law/watch.json`) ⇒ `fetch.py` (tải, OCR Tesseract `vie` khi là bản scan; bản gốc ⇒ Release `law-src`) ⇒ `parse.py` (cây điều khoản, hiệu lực, quan hệ, sửa đổi, định nghĩa, thời hạn, thẻ chủ đề) ⇒ `build.py` (`data/law.js`, `data/law/<mã>.js`, `data/law-arts.js`, trạng thái tự tính).
  Danh sách văn bản chọn tay + ghi chú MMH: `nguon/law/registry.json` (thay biến `DOCS` cũ trong app.js); KHÔNG viết văn bản cứng trong mã nữa. Mã văn bản = số-năm-đuôi (`214-2025-nd-cp`, bỏ số 0 đầu, VBHN không năm ⇒ năm ban hành).
  Giao diện ở `law.js` (+ CSS `lw-*` trong app.css), app.js chỉ định tuyến (`#/<khu>/vb`, `#/vb/<mã>[/d<điều>]`) và cho mượn tiện ích qua `window.MW_APP`. Sửa luật phân tích ⇒ thêm ca vào `tools/law/test_parse.py`; sửa giao diện ⇒ chạy `tools/law/test_ui.cjs`.
  Luật quan hệ: trong 1 câu chỉ văn bản ĐẦU TIÊN (và văn bản liệt kê bằng "và", ",") là đối tượng; văn bản sau "của / theo / bởi …" chỉ là mô tả (tránh hiểu "TT A sửa TT B hướng dẫn NĐ C hết hiệu lực" thành NĐ C hết hiệu lực). Thông tư không thể làm Luật / Nghị định hết hiệu lực — nếu thấy thì là lỗi đọc.
  Giai đoạn 2 (chưa làm): lưu đồ văn bản, lưu đồ quy trình lựa chọn nhà thầu, thanh toán BHYT, cây quyết định TT 57, tra cứu tình huống.
