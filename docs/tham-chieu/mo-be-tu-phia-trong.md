# Gói tham chiếu · Mở bè từ phía trong bằng Móc mở vùng bè MANI (m9-168)

Minh họa: `stories-trab.js` (hình dùng chung: `anat.js` ▸ `eyeFront`, `gonio` (tuỳ chọn `top`, `noFrame`), `angle` (mặt cắt góc tiền phòng, mới); lớp mi mắt + vành mi dùng lại từ Phaco qua `window.STORY_PARTS`).
Thứ bậc nguồn: 1 quy trình Bộ Y tế ⇒ 2 tài liệu sản phẩm MANI ⇒ 3 tài liệu đào tạo, học thuật. Câu chữ hiện trên hình lấy từ 1 và 2; nguồn 3 chỉ dùng để vẽ đúng hình thái và thứ tự thao tác.

## 1 · Quy trình Bộ Y tế
- QĐ 3517/QĐ-BYT ngày 12/11/2025, Hướng dẫn quy trình kỹ thuật về Mắt, tập 1, quy trình 164 "Mở bè từ phía trong": định nghĩa (mục 1), thuốc (5.2), thiết bị (5.3, có "Dao mở bè (Kahook Dual Blade hoặc Tanito microhook)"),
  người bệnh (5.4: pilocarpin 1-2% trước mổ 30 phút, mặt phẳng mống mắt nghiêng 30-45 độ), bước 6.1 → 6.5. Bản trích: `data/qtkt-mat.js` (stt 164), văn bản gốc `nguon/txt/qtkt-mat-tap1.txt`.

## 2 · Sản phẩm MANI (MMH Library)
- Catalogue Móc mở vùng bè MANI S0017 (VN): 4 đặc điểm (đầu móc bo cong nâng khỏi thành ngoài ống Schlemm · cán cầm to, vạch đánh dấu hướng đầu móc, qua đường rạch cổng bên từ 1 mm · dải rạch đủ rộng · mặt trong đánh bóng, hai mặt bên chống lóa), mã MTH-S, thân móc 20 mm, tổng chiều dài 121 mm, 3 cái/hộp.
- Ảnh đầu móc nhìn nghiêng trong cảnh kính soi góc = ảnh trong catalogue S0017 trang 2 (`pdfimages` c-013) ⇒ `img/p/hk-g.webp` / `hk-g2.webp` (`tools/assets_hk.py`). Ảnh móc đầy đủ `p-hook` (MMH Library).
- Hoạt ảnh của MANI trong catalogue (ảnh 1920 × 1080, trang 2: trước / trong khi rạch): đầu móc đi TRƯỚC theo hướng di chuyển, phía sau là dải vùng bè đã mở, vạt vùng bè bị nâng lên lật về phía tiền phòng ⇒ vẽ đúng như vậy.
- Hồ sơ sản phẩm `Ophthalmic product/Trabeculotomy Hook document/Móc mở vùng bè MANI - Hồ sơ sản phẩm.md`; MANI Ophthalmic Academy Tập 5 (mở vùng bè bằng móc qua kính soi góc, rạch khoảng 90 đến 120°).
- Dao MSL (đường mổ chính), MST15 (đường mổ phụ): catalogue dao phẫu thuật nhãn khoa MMH 11/2025. Chỉ 10-0 Nylon 1406 · 2002: catalogue chỉ khâu nhãn khoa MMH.

## 3 · Học thuật (dùng để vẽ)
| Điểm vẽ | Nguồn |
|---|---|
| Móc nhỏ đưa qua đường mổ giác mạc, đầu móc cắm vào ống Schlemm rồi đẩy theo chu vi góc để rạch thành trong ống Schlemm; mỗi lần rạch vùng góc phía đối diện đường mổ | Tanito M. và cs., Clinical Ophthalmology 2018 (PMC5745152); Sci Rep 2021 (PMC8390659) |
| Vùng bè dài ≈ 0,75 mm từ đường Schwalbe tới cựa củng mạc, dày dần về phía sau; ống Schlemm nằm ngay ngoài phần sau vùng bè; kênh góp đi từ thành ngoài ống Schlemm ra củng mạc | EyeWiki (AAO) "Trabecular Meshwork", "Schlemm Canal" |
| Qua kính soi góc trực tiếp: đường Schwalbe ⇒ vùng bè ⇒ cựa củng mạc ⇒ dải thể mi ⇒ chân mống mắt | EyeWiki (AAO) "Gonioscopy" |

## Cách vẽ đã chọn (cần bác sĩ duyệt)
- Mắt phải, đường mổ chính 10 giờ (phía thái dương), đường mổ phụ 7 giờ (vuông góc). Vùng rạch 120° = 2 giờ → 6 giờ, giữa là 4 giờ (đối diện đường mổ chính, QTKT 6.3).
- Móc đưa qua **đường mổ chính** để tới đúng góc đối diện (QTKT không ghi móc đi qua đường mổ nào; catalogue ghi móc qua được đường rạch cổng bên từ 1 mm, MANI Academy Tập 5 ghi đưa móc qua cổng bên khi kết hợp Phaco). Nếu bác sĩ muốn đưa móc qua đường mổ phụ thì đổi `port: M` ⇒ `SP` và vùng rạch đối diện cổng đó.
- Rạch 2 lượt từ điểm giữa (4 giờ) về 2 phía, mỗi lượt ≈ 60°, giữa 2 lượt rút đầu móc ra, xoay móc đổi hướng đầu móc (vạch đánh dấu trên cán). Bác sĩ có thể rạch 1 lượt hoặc dùng 2 cổng: cần duyệt.
- Khung kính soi góc vẽ gọn (120° trên nhãn cầu thu vào khung bằng hệ số 0,33) — tỉ lệ chiều dọc (độ dày vùng bè, bề rộng đầu móc) giữ đúng hơn tỉ lệ chiều ngang.
- Mặt cắt góc (1 mm ≈ 600): đầu móc nằm dọc theo ống Schlemm nên trên mặt cắt chỉ thấy tiết diện đầu móc trong lòng ống; thân móc vẽ nét đứt mờ (nằm ngoài mặt phẳng cắt).
- Chưa vẽ: xuất huyết tiền phòng do máu trào ngược từ ống Schlemm (chỉ nêu trong chú thích theo QTKT 6.4), khâu giác mạc 1 mũi 10/0 (chỉ nêu khi cần).
