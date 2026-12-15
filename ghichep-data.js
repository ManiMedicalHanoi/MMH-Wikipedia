/* MMH Wikipedia — nội dung Ghi chép minh họa (v2.6, 15/12/2026). Viết tay như stories.js (không do build.py sinh).
   Quy tắc: chữ trong khung "QTKT" trích NGUYÊN VĂN quy trình Bộ Y tế; ghi chú khác lấy từ MMH Library (ghi nguồn);
   sản phẩm: đặc tính ⇒ vì sao ⇒ lợi ích, mỗi câu chỉ dùng 1 lần trên toàn bộ dữ liệu (kiểm bằng tools/gc_check.js).
   Hình: chỉ khai báo tham số cho bộ hình dùng chung trong ghichep.js (art: ridge | buccal | xray | icon | sut). */
window.MW_GC = {
  k: {
    'r11-429': {
      title: 'Tái tạo xương có hướng dẫn để cấy ghép implant nha khoa',
      qd: 'QĐ 3634/QĐ-BYT', qn: 156,
      lead: 'Là kỹ thuật sử dụng vật liệu ghép và màng nhằm tăng thể tích xương hàm để cấy ghép Implant đạt kết quả tối ưu chức năng ăn nhai và thẩm mỹ.',
      blocks: [
        { t: 'h', text: 'Khi nào làm: thiếu xương có ích' },
        { t: 'figs', qn: 'QTKT mục 2', q: '- Thiếu chiều cao xương có ích. - Thiếu chiều rộng xương có ích. - Thiếu kích thước xương có ích, bao gồm cả thiếu chiều cao và chiều rộng.',
          figs: [
            { art: 'ridge', def: 'w', ideal: 1, seed: 101, cap: 'Thiếu chiều rộng', alt: 'Mặt cắt sống hàm thiếu chiều rộng phía ngoài',
              labels: [{ x: -36, y: 70, t: 'đường viền\nxương cần có', c: 'red', to: [92, 170], via: [40, 150] }] },
            { art: 'ridge', def: 'h', ideal: 1, seed: 121, cap: 'Thiếu chiều cao', alt: 'Mặt cắt sống hàm thiếu chiều cao' },
            { art: 'ridge', def: 'hw', ideal: 1, seed: 141, cap: 'Thiếu cả chiều cao và chiều rộng', alt: 'Mặt cắt sống hàm thiếu cả chiều cao và chiều rộng' }
          ] },
        { t: 'h', text: 'Đồ nghề theo quy trình' },
        { t: 'kit', src: 'Danh mục thiết bị y tế và thuốc của quy trình 156 (QĐ 3634/QĐ-BYT), giữ nguyên tên gọi.',
          groups: [
            { name: 'Vật tư', items: [
              { ic: 'ppe', t: 'Phương tiện bảo hộ cá nhân' }, { ic: 'syringe', t: 'Bơm tiêm, kim tiêm tê' }, { ic: 'gauze', t: 'Bông, gạc vô khuẩn' },
              { ic: 'suture', t: 'Chỉ khâu phẫu thuật', mani: 'chink' }, { ic: 'graft', t: 'Vật liệu ghép (xương nhân tạo, xương tự thân)' },
              { ic: 'membrane', t: 'Màng các loại' }, { ic: 'iv', t: 'Dịch truyền' }, { ic: 'clean', t: 'Các vật tư làm sạch và khử khuẩn' } ] },
            { name: 'Dụng cụ', items: [
              { ic: 'exam', t: 'Bộ dụng cụ khám' }, { ic: 'bur', t: 'Mũi khoan các loại' }, { ic: 'handpiece', t: 'Tay khoan Implant' },
              { ic: 'water', t: 'Dây nước phẫu thuật' }, { ic: 'boneset', t: 'Bộ dụng cụ phẫu thuật xương' }, { ic: 'softset', t: 'Bộ dụng cụ phẫu thuật phần mềm' } ] },
            { name: 'Thiết bị', items: [
              { ic: 'chair', t: 'Ghế máy nha khoa' }, { ic: 'motor', t: 'Máy khoan Implant' }, { ic: 'suction', t: 'Máy hút phẫu thuật' },
              { ic: 'monitor', t: 'Máy theo dõi người bệnh' }, { ic: 'clean', t: 'Các thiết bị làm sạch và khử khuẩn', seed: 77 } ] },
            { name: 'Thuốc', items: [ { ic: 'anesth', t: 'Thuốc tê' }, { ic: 'antiseptic', t: 'Thuốc sát khuẩn' } ] }
          ] },
        { t: 'h', text: 'Các bước' },
        { t: 'step', no: '6.1', title: 'Sát khuẩn', q: 'Sát khuẩn.',
          tools: [{ t: 'Thuốc sát khuẩn' }, { t: 'Bông, gạc vô khuẩn' }] },
        { t: 'step', no: '6.2', title: 'Bộc lộ xương hàm vùng nhận',
          q: 'Bộc lộ xương hàm vùng nhận bằng một số loại vạt thường dùng (vạt bao, vạt hình thang...).',
          figs: [
            { art: 'buccal', cut: 'envelope', seed: 201, cap: 'Vạt bao: không có đường rạch dọc', alt: 'Đường rạch vạt bao nhìn từ phía ngoài' },
            { art: 'buccal', cut: 'trapezoid', seed: 221, cap: 'Vạt hình thang: thêm 2 đường rạch dọc', alt: 'Đường rạch vạt hình thang nhìn từ phía ngoài',
              labels: [{ x: 280, y: 214, t: 'vùng ghép', c: 'graft', anchor: 'middle', sz: 24 }] },
            { art: 'ridge', gum: 'open', def: 'w', seed: 241, cap: 'Lật vạt ⇒ thấy chỗ thiếu xương', alt: 'Mặt cắt sống hàm đã lật vạt',
              labels: [{ x: -30, y: 120, t: 'vạt ngoài', c: 'gumd' }, { x: 330, y: 150, t: 'vạt trong', c: 'gumd' }] }
          ],
          tools: [{ t: 'Bộ dụng cụ phẫu thuật phần mềm' }],
          note: { h: 'Ghi chú:', t: 'rạch niêm mạc màng xương dọc sống hàm, bóc tách bộc lộ xương.', src: 'MMH Library · Tuyến đào tạo nha khoa, tập 17' } },
        { t: 'step', no: '6.3', title: 'Sửa soạn bề mặt xương nơi nhận',
          q: 'Sửa soạn bề mặt xương nơi nhận, dùng mũi khoan tạo các điểm chảy máu.',
          figs: [{ art: 'ridge', gum: 'open', def: 'w', holes: 1, bur: 1, seed: 261, cap: 'Các điểm chảy máu trên bề mặt xương', alt: 'Mũi khoan tạo các điểm chảy máu trên xương',
            labels: [{ x: 330, y: 40, t: 'mũi khoan', c: 'ink2' }] }],
          tools: [{ t: 'Mũi khoan các loại' }, { t: 'Tay khoan Implant' }, { t: 'Máy khoan Implant' }, { t: 'Dây nước phẫu thuật' }, { t: 'Máy hút phẫu thuật' }] },
        { t: 'step', no: '6.4', title: 'Đặt bột xương nhân tạo và màng, khâu đóng vạt',
          q: 'Đặt bột xương nhân tạo và màng: - Trộn bột xương với máu người bệnh hoặc nước muối sinh lý hoặc kháng sinh. - Đặt bột xương đã trộn vào bề mặt xương hàm đã sửa soạn với khối lượng phù hợp. - Đặt màng che phủ khối xương ghép và cố định màng. - Khâu đóng vạt.',
          figs: [
            { art: 'ridge', gum: 'open', def: 'w', graft: 1, mem: 1, pins: 1, seed: 281, cap: 'Bột xương + màng, cố định màng', alt: 'Bột xương ghép phủ màng và đinh cố định',
              labels: [{ x: 300, y: 50, t: 'màng', c: 'grn', to: [262, 106] }, { x: -36, y: 56, t: 'bột xương', c: 'graft', to: [104, 168], via: [60, 120] }] },
            { art: 'ridge', gum: 'closed', def: 'w', graft: 1, mem: 1, suture: '2', seed: 301, cap: 'Khâu đóng vạt kín phía trên màng', alt: 'Vạt được khâu kín phủ màng và xương ghép',
              labels: [{ x: 250, y: 40, t: 'chỉ khâu', c: 'ink2', to: [212, 94] }] }
          ],
          tools: [{ t: 'Vật liệu ghép' }, { t: 'Màng các loại' }, { t: 'Chỉ khâu phẫu thuật', mani: 1 }],
          note: { h: 'Khi khâu:', t: 'giải phóng vạt để đóng không căng; khâu kín hai lớp mũi (mũi đệm ngang giảm căng, mũi đơn khép bờ).', src: 'MMH Library · Tuyến đào tạo nha khoa, tập 17' },
          mani: [{ g: 'chink', t: 'Chỉ khâu nha khoa MANI', d: 'Quy trình ghi chung "Chỉ khâu phẫu thuật". Tài liệu đào tạo MMH gợi ý cho khâu đóng sau cấy implant, ghép xương:',
            codes: [['Polyester bện xanh lá', 'số 4 (YH-18mm, 5-0) · số 8 (RE-18mm, 4-0) · số 9 (TH-18mm, 5-0)'],
              ['Nylon sợi đơn đen', 'số 18 (RE-11mm, 4-0) · số 19 (RE-13mm, 5-0) · số 21 (RH-16mm, 4-0) · số 23 (RE-18mm, 4-0)'],
              ['Nylon bện đen, cho mũi đệm', 'số 7 (RE-13mm, 4-0) · số 15, 16 (AH-16mm, 4-0 và 3-0)']],
            src: 'MMH Library · tập 17; danh mục đặt hàng MANI Sutures' }] },
        { t: 'step', no: '6.5', title: 'Tháo màng (nếu cần)',
          q: 'Tháo màng (nếu cần). Trong trường hợp sử dụng màng không tiêu, sau thời gian tích hợp xương cần phải phẫu thuật tháo màng theo các bước sau: - Gây tê tại chỗ. - Tạo vạt niêm mạc bộc lộ màng. - Tháo màng. - Khâu đóng vạt niêm mạc.',
          figs: [{ art: 'ridge', gum: 'open', def: 'w', graft: 1, mem: 'lift', seed: 321, cap: 'Màng không tiêu: mở vạt, gỡ màng', alt: 'Tháo màng không tiêu',
            labels: [{ x: 290, y: 46, t: 'gỡ màng', c: 'grn' }] }],
          tools: [{ t: 'Thuốc tê' }, { t: 'Bộ dụng cụ phẫu thuật phần mềm' }, { t: 'Chỉ khâu phẫu thuật', mani: 1 }] },
        { t: 'step', no: '6.6', title: 'Kết thúc quy trình',
          q: 'Kết thúc quy trình - Đánh giá tình trạng người bệnh sau khi thực hiện kỹ thuật: + Toàn thân: các chỉ số sinh tồn ổn định. + Tại chỗ: không chảy máu, vùng xương ghép ổn định. - Chụp phim X-quang kiểm tra. - Hướng dẫn, dặn dò người bệnh sau phẫu thuật, hẹn cắt chỉ. - Hẹn tái khám. - Hoàn thiện ghi chép bệnh án, lưu hồ sơ.',
          figs: [{ art: 'xray', seed: 341, cap: 'Phim X-quang kiểm tra · hẹn cắt chỉ, tái khám', alt: 'Phim X-quang và lịch hẹn' }],
          tools: [{ t: 'Máy theo dõi người bệnh' }] },
        { t: 'warn', h: 'Tai biến cần nhớ', src: 'QTKT mục 7.2, 7.3 (trích nguyên văn)',
          items: ['Chảy máu: cầm máu.', 'Nhiễm trùng: kháng sinh toàn thân và chăm sóc tại chỗ.', 'Lộ màng: theo dõi.', 'Biến chứng muộn: Hoại tử xương ghép: lấy bỏ xương ghép và điều trị lại.'] }
      ],
      foot: 'Chữ trong khung QTKT trích nguyên văn quy trình 156, QĐ 3634/QĐ-BYT (Răng Hàm Mặt tập 1). Ghi chú có ghi nguồn MMH Library lấy từ tài liệu đào tạo nội bộ MMH.'
    }
  },
  sp: {
    chink: {
      name: 'Chỉ khâu nha khoa MANI',
      title: 'Chỉ khâu nha khoa MANI: từ đặc tính tới lợi ích khi khâu vạt',
      lead: 'Mỗi đặc tính có một hình vẽ giải thích, rồi nói thẳng nó giúp gì khi khâu trên ghế.',
      groups: [
        { h: 'Cây kim', items: [
          { art: 'swage', feat: 'Kim gắn liền chỉ, điểm nối làm bằng laser (Lasered Needle)',
            why: 'Kim xỏ lỗ kéo theo mắt kim và 2 sợi chỉ gập đôi; kim gắn liền chỉ chỉ để lại 1 sợi, chỗ nối trơn.',
            gain: 'Đường xuyên trên vạt gọn bằng thân kim, chỉ theo sau đi êm, mép vạt mỏng không bị xé rộng thêm.',
            src: 'Brochure MANI Sutures · Surgical Needles: Lasered Needle; danh mục MANI: kim gắn sẵn' },
          { art: 'point', feat: 'Mũi kim nhọn, mặt vát mài chéo (cross lapped)',
            why: 'Mặt mài vuông góc với lưỡi cắt cho cạnh rất sắc và đầu mũi thật nhọn.',
            gain: 'Mũi kim cắm vào lợi sừng hóa dày chỉ với lực đẩy nhẹ, tay giữ vạt không phải ghì nên vạt ít bị xô lệch.',
            src: 'Brochure MANI Surgical Needles: sharp point, cross lapped surface edge' },
          { art: 'glide', feat: 'Bề mặt kim được xử lý đặc biệt, phần côn thuôn đều',
            why: 'Bề mặt trơn giảm ma sát giữa thân kim và mô; độ côn đều nên lực cản khi đi qua mô nhỏ.',
            gain: 'Thân kim lướt theo mũi, rút ra không bị rít, xoay cổ tay theo cung kim mà mép vạt không bị giật.',
            src: 'Brochure MANI Surgical Needles: special surface treatment, minimal resisting taper' },
          { art: 'steel', feat: 'Thép không gỉ 18-8 chất lượng cao (MANI hard-fiber stainless)',
            why: 'Loại thép vừa cứng vừa đàn hồi, chống ăn mòn: kim chịu uốn rồi trở lại hình dạng, khó gãy.',
            gain: 'Ở vùng răng sau, mô dai và góc khâu khó, kim vẫn giữ được cung cong, giảm nguy cơ gãy kim trong mô.',
            src: 'Brochure MANI Surgical Needles: 18-8 stainless steel, non-breaking hardness' },
          { art: 'holder', feat: 'Sống kim bo tròn',
            why: 'Phần lưng kim được bo tròn để hàm kìm kẹp kim khó làm hỏng.',
            gain: 'Đường khâu dài phải kẹp lại kim nhiều lần mà thân kim không bị mẻ, xước, giữ đúng hình dạng tới mũi cuối.',
            src: 'Brochure MANI Surgical Needles: non-damaging rounded cutting edge by needle holder' }
        ] },
        { h: 'Chọn kim theo mô', items: [
          { art: 'tips', feat: '5 kiểu đầu kim',
            why: 'R cắt ngược: cạnh cắt ở mặt ngoài cung kim · Y cắt chóp: đầu tam giác, thân tròn · T tròn nhỏ: đầu mảnh · A tròn lớn: đầu dày, chịu uốn · P lancet: 4 cạnh cắt, cho vi phẫu.',
            gain: 'Lợi sừng hóa dày, khó xuyên: chọn R. Mô dai mà muốn ít cản: Y. Vạt mỏng, mô mềm cần ít tổn thương: T. Mô cứng, xương ổ: A. Nhú lợi dưới kính lúp: P.',
            src: 'Brochure MANI Sutures (mô tả từng kiểu đầu kim); danh mục chỉ khâu nha khoa MANI' },
          { art: 'curves', feat: '4 độ cong, kim dài từ 7 đến 25 mm',
            why: 'S thẳng · E 3/8 vòng · H 1/2 vòng · J cong móc 4/5. Đọc mã: RE-13mm = cắt ngược, 3/8 vòng, dài 13 mm.',
            gain: 'Không gian rộng thì kim 3/8 dễ xoay theo cổ tay; khoảng hẹp, kẽ răng thì kim 1/2 vòng quay ra được trong quãng ngắn; mũi treo quanh chân răng cần kim cong móc.',
            src: 'Danh mục chỉ khâu nha khoa MANI; MMH Library · tập 15' }
        ] },
        { h: 'Sợi chỉ', items: [
          { art: 'mats', feat: '4 loại sợi chỉ không tiêu',
            why: 'Lụa bện: mềm, dễ thao tác · Polyester bện: nút chắc, bền kéo, ít phản ứng mô · Nylon bện: nút chắc, bền kéo · Nylon sợi đơn: trơn, dẻo, đi qua mô êm, phản ứng mô thấp.',
            gain: 'Ca ngắn cần thắt nhanh: lụa. Vạt trên implant, khối ghép phải giữ nhiều ngày: polyester. Mũi đệm cần lực giữ: nylon bện. Bờ vạt cần sạch, ít bám mảng bám, dễ cắt: nylon sợi đơn.',
            src: 'Brochure MANI Sutures: đặc tính từng loại chỉ; MMH Library · tập 17' },
          { art: 'color', feat: 'Sợi màu đen và xanh lá',
            why: 'Sợi tối màu tương phản với lợi hồng và máu.',
            gain: 'Dễ dõi theo sợi khi thắt nút; đến buổi cắt chỉ tìm ra từng nút ngay, không để sót chỉ trong mô.',
            src: 'Danh mục MANI (Black / Green); MMH Library · tập 17' },
          { art: 'sizes', feat: 'Cỡ chỉ từ 2-0 đến 7-0',
            why: 'Sợi 2-0 dày khoảng 0,30 mm, sợi 7-0 chỉ khoảng 0,05 mm (đường kính nhỏ nhất theo danh mục).',
            gain: 'Vùng chịu căng dùng sợi to cho chắc; nhú lợi, ghép mô mềm dưới kính lúp dùng 6-0, 7-0 để mép mô khép khít, lành đẹp.',
            src: 'Danh mục chỉ khâu nha khoa MANI; MMH Library · tập 15' },
          { art: 'pack', feat: 'Tiệt trùng sẵn, dùng một lần',
            why: 'Mỗi gói 1 kim gắn chỉ dài 45 cm; hộp 12 gói.',
            gain: 'Mở gói là khâu, không xỏ chỉ, không tiệt trùng lại. Chỉ không tiêu nên nhớ hẹn người bệnh quay lại cắt chỉ.',
            src: 'Danh mục chỉ khâu nha khoa MANI; MMH Library · tập 17' }
        ] }
      ],
      use: { h: 'Áp vào ca ghép xương:', t: 'xem bước 6.4 "Khâu đóng vạt" trong ghi chép', link: 'Tái tạo xương có hướng dẫn để cấy ghép implant', href: '#/k/r11-429/gc' },
      foot: 'Nguồn: brochure MANI Sutures · Surgical Needles; danh mục đặt hàng chỉ khâu nha khoa MANI; tài liệu đào tạo MMH (tập 15, 17). Thông tin để tra cứu, không thay hướng dẫn sử dụng đi kèm sản phẩm.'
    }
  }
};
