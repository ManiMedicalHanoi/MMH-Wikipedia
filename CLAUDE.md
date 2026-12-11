# MMH Wikipedia — quy tắc cho Claude

Kho CÔNG KHAI (GitHub Pages). Người dùng là nhân sự MANI Medical Hanoi — **trả lời bằng tiếng Việt**.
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
- **v2.1 (11/12/2026, người dùng yêu cầu làm trước mở bè + bóc màng)**: thêm 3 kịch bản trong `stories.js` (cùng bộ quy tắc Phaco):
  **Mở bè từ phía trong** (`trab`, QĐ 3517 số 164, m9-168): co đồng tử pilocarpin, đường mổ chính 10 giờ (MSL) + đường mổ phụ 7 giờ (MST15), chất nhầy, kính soi góc (`tlens`,
  hình vẽ minh họa — chờ ảnh thật kính soi góc Volk), móc MANI qua đường mổ phụ rạch vùng bè 1 ⇒ 5 giờ (≈ 120°), khung kính soi góc (`gonio` nhận `o.top`: dải vùng bè mở `gst`),
  khung phụ mặt cắt góc tiền phòng (`angle`, ảnh thật `hk-side`). **Bóc màng giới hạn trong** (`vr-ilm`, số 202, m9-208) + **trước võng mạc** (`vr-erm`, số 201, m9-207, `card:false`) dựng chung `makeVR`:
  3 trocar cách rìa 3,5 mm (mắt nhìn thẳng, r ≈ 262) ⇒ `turn` sang mặt cắt dọc (đèn nội nhãn + đầu cắt, dịch kính trung tâm ⇒ chu biên, bong dịch kính sau, nhuộm màng) ⇒ kìm vi phẫu ảnh thật `fp-full`
  (×1,33 ⇒ 27,5 px/mm) + khung đáy mắt bóc vòng tròn (mặt nạ `v-pm`, fx áp cả khung chính lẫn khung phụ vì id trùng) ⇒ khí nở ⇒ `turn` về mắt nhìn thẳng, rút trocar.
  **Lợi ích sản phẩm hiện ngay sau bước dùng** (người dùng yêu cầu): cảnh `demo` = hoạt ảnh `demos.js` (`window.DEMOS[k] = {init, frame(g, p)}`, khung 1000 × 640: `hookLift`, `hookWidth`, `fpRigid`, `fpSlider`,
  `fpPosition`, `fpTips`) + gạch đầu dòng nguyên văn catalogue tiếng Việt; Phaco: "Công nghệ lưỡi dao MANI" chuyển vào bước 6.2 ngay sau dao MSL.
  Bộ máy: `shot.turn` (xoay góc nhìn), `inset.lg` (khung phụ lớn), tool `lin: true` (kf tuyến tính, đánh dấu `'e'` ở phần tử 6 = đoạn đó có làm mượt) — dụng cụ đi theo cung (vùng bè, mép bóc) phải có kf dày theo cung,
  `portC` (tâm nhãn cầu cho dụng cụ xoay quanh cổng, mặt cắt dùng `A.P.eyeSection.c`), `flipY` ảnh dụng cụ. Công cụ vector mới: `hookF`, `hookG`, `trocarV` (đúng tỉ lệ), `lightpipe`, `vitrector`, `gonioLens`, `fpTop`.
  Ảnh mới: `tools/assets_print.py` (ảnh in kìm vi phẫu từ MMH Library ▸ `Micro Forceps pictures/print`) + mục mới trong `tools/assets_hd.py` (đầu kìm, độ võng, móc).
