# MMH Wikipedia · Thủ thuật

App tra cứu **thủ thuật, phẫu thuật nhãn khoa và răng hàm mặt** theo văn bản Bộ Y tế mới nhất, kèm **giá, BHYT, vật tư** và **sản phẩm MMH đáp ứng** từng thủ thuật.
Hai khu tách riêng: **Nhãn khoa** (`#/mat`) và **Nha khoa · Răng hàm mặt** (`#/rhm`), mỗi khu có danh sách, tìm kiếm, sản phẩm MMH, BHYT & vật tư, văn bản riêng.
Trang tĩnh (GitHub Pages, không cần máy chủ): `index.html` + `app.js` + `app.css` + dữ liệu `data/*.js`.

## Nội dung
| Phần | Nguồn |
|---|---|
| Danh mục kỹ thuật | TT 23/2024/TT-BYT — Phụ lục 01 (mã hiện hành, đến 31/12/2027) + Phụ lục 02 (theo hệ cơ quan, từ 01/01/2028, sửa bởi TT 25/2026/TT-BYT). Mắt: PL02 chương 9 + PL01 chương 14; Răng Hàm Mặt: PL02 chương 11 (phần răng – hàm mặt) + PL01 chương 16 |
| Quy trình kỹ thuật | QĐ 3517/QĐ-BYT (Mắt tập 1, 342 quy trình), QĐ 3634/QĐ-BYT (Răng Hàm Mặt tập 1, 320 quy trình) — chỉ định, thiết bị y tế, các bước |
| Giá 2025 | QĐ 311/QĐ-BYT (BV Trường ĐH Y Dược Huế), QĐ 441/QĐ-BYT (BV ĐH Y Dược – ĐHQG Hà Nội): mã tương đương, mức giá, ghi chú "chưa bao gồm…" |
| Văn bản pháp quy | Bot tự dò Cổng văn bản Chính phủ + kcb.vn mỗi ngày (đấu thầu, thiết bị y tế, BHYT, kỹ thuật, giá) — xem mục "Văn bản pháp quy tự cập nhật" |
| BHYT | Luật BHYT (VBHN 2026, Điều 21–23), TT 35/2016 (VBHN 17/VBHN-BYT), TT 04/2017 + TT 24/2025 (VBHN 14/VBHN-BYT) |
| Sản phẩm MMH | `nguon/mmh/san-pham.json` (nhóm sản phẩm, cụm từ nhận diện, nhóm thiết bị y tế BHYT) + `nguon/mmh/profiles.json` (từ MMH Library: dao / chỉ theo ca mổ, DIA-BURS theo thủ thuật, đối chiếu QĐ 3207) |

Mức đối chiếu sản phẩm: **Theo QTKT** (quy trình Bộ Y tế ghi rõ, trích nguyên văn) · **QTKT ghi chung** ("dao / chỉ / mũi khoan các loại") · **Gợi ý MMH** (tài liệu sản phẩm, đào tạo MMH).

## Sổ tay minh họa (v1.2)
Thẻ đầu tiên ở trang thủ thuật có sổ tay: giải phẫu cần nhớ · chỉ định · các bước có hình vẽ + sản phẩm MANI từng bước · so sánh trong nhóm (tự lấy từ dữ liệu) · chọn sản phẩm · ôn nhanh + câu nhớ · BHYT · nguồn. Có nút In / lưu PDF.
- Nội dung: `nguon/notes/<id kỹ thuật>.json` (mẫu: `m9-210.json`, Cắt dịch kính qua pars plana). Chữ theo quy trình kỹ thuật Bộ Y tế + tài liệu sản phẩm MMH Library, không suy luận thêm.
- Hình vẽ: `eye.js` — bộ hình mắt DÙNG CHUNG (`section` mặt cắt · `front` nhìn chính diện · `retina` phóng to võng mạc), khung và tỉ lệ cố định ⇒ mọi thủ thuật nhìn giống nhau. Thủ thuật mới chỉ khai báo lớp phủ (cổng, dụng cụ, chất độn, nhãn neo theo tên điểm giải phẫu), không vẽ lại giải phẫu. Sản phẩm MANI luôn màu vàng đậm.
- Màn hình hẹp và bản in: nhãn đổi thành số chú thích, chữ ở danh sách dưới hình.
- `python3 tools/build.py` đọc `nguon/notes/*.json` ⇒ `data/notes.js` (bảng so sánh lấy tên, số quy trình, mức sản phẩm, giá từ dữ liệu).

## Cập nhật dữ liệu
1. Văn bản gốc: thêm đường dẫn vào `nguon/fetch/urls.tsv` ⇒ workflow **Tải văn bản gốc** (GitHub Actions) tải về `nguon/raw/` + chữ `nguon/txt/` (máy Claude bị chặn các trang luật).
2. Tách bảng: `tools/extract_tt23.py`, `tools/extract_qtkt.py`, `tools/extract_gia.py`, `tools/extract_vtyt.py` ⇒ `nguon/data/*.json` (cần `pip install pdfplumber`).
3. Kiến thức sản phẩm: `python3 tools/import_mmh.py <đường dẫn mmh-library>`; sửa luật nhận diện ở `nguon/mmh/san-pham.json`.
4. Dựng: `python3 tools/build.py` ⇒ `data/*.js`. Tăng `VER` trong `app.js` + `?v=` trong `index.html`.

Dữ liệu trích tự động để tra cứu nhanh — khi dùng chính thức, đối chiếu văn bản gốc (bản lưu ở `nguon/raw/`, nguồn ghi ở `nguon/fetch/log.json`).

## Văn bản pháp quy tự cập nhật (v2.6, giai đoạn 1 — tầng 1: quy tắc, không AI, không API trả phí)
Workflow **Văn bản pháp quy — tự cập nhật** (`.github/workflows/law-watch.yml`) chạy 05:17 mỗi sáng, khi sửa `tools/law/**` / `nguon/law/registry.json` / `nguon/law/watch.json`, hoặc bấm tay:
1. `tools/law/discover.py` — dò **Cổng văn bản Chính phủ** (vanban.chinhphu.vn, tìm theo từng từ khoá ở `nguon/law/watch.json`) + **kcb.vn** (quy trình kỹ thuật, văn bản Cục Quản lý KCB). Phân loại bằng quy tắc theo trích yếu: chủ đề (đấu thầu · thiết bị y tế · BHYT · danh mục / quy trình kỹ thuật · giá · KCB), mức `core` (hiện ở app) / `far` (liên quan xa) / `loai` ⇒ `nguon/law/found.json`, `kcb.json`.
2. `tools/law/fetch.py` — tải file gốc (ưu tiên .docx, rồi .pdf), đổi sang chữ; **PDF scan ⇒ OCR Tesseract tiếng Việt** song song nhiều trang ⇒ `nguon/law/txt/<mã>.txt`, `state.json` (nguồn, sha1, số trang, OCR). Bản gốc ⇒ Release **law-src** (không đưa PDF vào git). Chủ nhật tải lại để phát hiện file đổi.
3. `tools/law/parse.py` — tách cấu trúc Phần › Chương › Mục › Điều › Khoản › Điểm; căn cứ; hiệu lực; quan hệ (hướng dẫn · sửa đổi · thay thế · hết hiệu lực toàn bộ / một phần · bãi bỏ · dẫn chiếu) — chỉ văn bản là đối tượng của câu, bỏ văn bản nêu sau "của …"; từng thao tác sửa đổi (điều nào của văn bản nào); định nghĩa; thời hạn / số tiền / tỷ lệ; thẻ điều liên quan đấu thầu, thiết bị y tế, BHYT, chuyên khoa MMH; phụ lục. Sửa lỗi OCR hay gặp (thâu ⇒ thầu, "tháng § năm", số chương sai, dòng "Chương" bị mất…). Kiểm thử: `python3 tools/law/test_parse.py`.
4. `tools/law/build.py` — gộp `registry.json` (chọn tay, ghi chú MMH) + bot ⇒ `data/law.js` (danh sách, **trạng thái tự tính theo ngày**: chưa có hiệu lực · đang áp dụng · đã sửa đổi · hết hiệu lực do văn bản nào), `data/law/<mã>.js` (cây điều khoản, điều bị sửa bởi văn bản nào), `data/law-arts.js` (chỉ mục điều để tìm), `nguon/law/changes.json` (nhật ký).

App (`law.js`): `#/<khu>/vb` danh sách theo chủ đề, lọc trạng thái, tìm theo số hiệu / tên văn bản / **tên điều luật**, mục "Mới phát hiện 30 ngày", tin kcb.vn · `#/vb/<mã>` trang văn bản: thông tin, quan hệ hai chiều, dòng thời gian hiệu lực, mục lục cây, từng điều (nhãn chủ đề, "đã được sửa đổi bởi…", thời hạn, dẫn chiếu bấm được), tìm trong văn bản, lọc điều theo chủ đề / đã sửa đổi, thuật ngữ, nội dung sửa đổi · `#/vb/<mã>/d<số>` tới thẳng một điều. Kiểm thử giao diện: `python3 -m http.server 8795` rồi `NODE_PATH=$(npm root -g) node tools/law/test_ui.cjs`.
Thêm văn bản không có trên Cổng Chính phủ (quyết định quy trình kỹ thuật, bảng giá bệnh viện…): thêm vào `nguon/law/registry.json` (trường `local` = file đã tải bằng workflow Tải văn bản gốc, hoặc `files` = đường dẫn). Đổi từ khoá / luật phân loại: `nguon/law/watch.json`.

## Minh họa thủ thuật toàn màn hình (v2.0)
Trang thủ thuật có kịch bản mở đầu bằng phần minh họa: danh sách dụng cụ, thiết bị theo quy trình Bộ Y tế (bên trái) · hình giải phẫu nổi biến đổi theo từng bước (giữa) · các bước của quy trình (dưới).
Sản phẩm MANI dùng ảnh thật từ catalogue; dụng cụ khác vẽ vector. Mẫu đầu tiên: Phẫu thuật Phaco (`#/k/m9-191`). Mã: `anat.js`, `inst.js`, `stories.js`, `cine.js`, `cine.css`; ảnh `img/p/` (công cụ ở `tools/assets*.py`, `tools/img_meta.py`).
