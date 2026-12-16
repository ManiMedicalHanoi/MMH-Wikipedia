#!/usr/bin/env python3
"""Kiểm thử bộ phân tích văn bản (không cần mạng). Chạy: python3 tools/law/test_parse.py"""
import os, sys, tempfile, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse, common

SAMPLE = """BỘ Y TẾ
Số: 99/2026/TT-BYT
CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Hà Nội, ngày 05 tháng 3 năm 2026
THÔNG TƯ
Sửa đổi, bổ sung một số điều của Thông tư số 04/2017/TT-BYT
Căn cứ Luật Đấu thầu số 22/2023/QH15 được sửa đổi, bổ sung bởi Luật số
90/2025/QH15;
Căn cứ Nghị định số 214/2025/NĐCP ngày 04 tháng 8 năm 2025 của Chính phủ;
Bộ trưởng Bộ Y tế ban hành Thông tư.
Chương I
QUY ĐỊNH CHUNG
Điều 1. Giải thích từ ngữ
Trong Thông tư này, các từ ngữ dưới đây được hiểu như sau:
1. Thiết bị y tế là các loại thiết bị, vật tư dùng trong khám bệnh.
2. Gói thầu là một phần hoặc toàn bộ dự toán mua sắm.
Điều 2. Sửa đổi, bổ sung một số điều của Thông tư số 04/2017/TT-BYT
1. Sửa đổi, bổ sung khoản 2 Điều 5 như sau:
“2. Thiết bị y tế được thanh toán theo giá mua vào.
Điều 9. Nội dung trong ngoặc không phải điều mới của văn bản này.
a) Điểm trong ngoặc.”
2. Bãi bỏ Điều 7.
Chương II
ĐIỀU KHOẢN THI HÀNH
Điều 3. Hiệu lực thi hành
1. Thông tư này có hiệu lực thi hành kể từ ngày 01 tháng 7 năm 2026.
2. Thông tư số 50/2017/TT-BYT hết hiệu lực kể từ ngày Thông tư này có hiệu lực.
3. Điều 4 của Thông tư số 13/2020/TT-BYT hết hiệu lực.
Điều 4. Trách nhiệm thi hành
Cơ sở khám bệnh, chữa bệnh gửi báo cáo trong thời hạn 10 ngày làm việc kể từ ngày nhận văn bản; mức thanh toán tối đa 45 tháng lương cơ sở; tỷ lệ 80% giá dịch vụ; phí 1.500.000 đồng.
Theo quy định tại khoản 1 Điều 3 của Thông tư này và Điều 22 của Luật Bảo hiểm y tế.
Nơi nhận:
- Như Điều 4;
KT. BỘ TRƯỞNG
THỨ TRƯỞNG
Nguyễn Văn An
PHỤ LỤC
DANH MỤC THIẾT BỊ
STT Tên
1 Dao mổ
"""


def check(cond, msg):
    if not cond:
        print('✗', msg); sys.exit(1)
    print('✓', msg)


def main():
    with tempfile.TemporaryDirectory() as d:
        parse.TXT = d
        open(os.path.join(d, 't.txt'), 'w', encoding='utf-8').write(SAMPLE)
        r = parse.parse_one('t', {'title': 'Sửa đổi, bổ sung một số điều của Thông tư số 04/2017/TT-BYT', 'date': '2026-03-05'})
    dieus = []
    def walk(n):
        for c in n:
            if c['k'] == 'dieu': dieus.append(c)
            walk(c.get('c', []))
    walk(r['tree'])
    check([c['n'] for c in dieus] == ['1', '2', '3', '4'], 'tách đúng 4 điều, bỏ "Điều 9" nằm trong ngoặc kép: %s' % [c['n'] for c in dieus])
    check([c['k'] for c in r['tree']] == ['chuong', 'chuong'] and r['tree'][0]['t'] == 'QUY ĐỊNH CHUNG', 'tách 2 chương + tên chương')
    check(len(r['bases']) == 2 and '90/2025/QH15' in r['bases'][0], 'căn cứ: 2 dòng, dòng bị ngắt được nối lại')
    check(any(x['code'] == '214/2025/NĐ-CP' for x in r['rel']), 'sửa số hiệu mất gạch nối NĐCP ⇒ NĐ-CP')
    check(r['eff'] and r['eff'][0]['d'] == '2026-07-01', 'hiệu lực 01/07/2026')
    het = {x['code']: x for x in r['rel'] if x['t'] == 'het'}
    check('50/2017/TT-BYT' in het and not het['50/2017/TT-BYT'].get('part'), 'TT 50/2017 hết hiệu lực toàn bộ')
    check('13/2020/TT-BYT' in het and het['13/2020/TT-BYT'].get('part'), 'TT 13/2020 hết hiệu lực một phần (Điều 4)')
    check(any(x['t'] == 'sua' and x['code'] == '04/2017/TT-BYT' for x in r['rel']), 'quan hệ sửa đổi TT 04/2017 (từ trích yếu)')
    ops = [(a['op'], a['dieu']) for a in r['amend']]
    check(('sua doi', ['5']) in ops and ('bai bo', ['7']) in ops, 'thao tác sửa đổi: sửa Điều 5, bãi bỏ Điều 7 — %s' % ops)
    check([d_['term'] for d_ in r['defs']] == ['Thiết bị y tế', 'Gói thầu'], 'định nghĩa 2 thuật ngữ')
    f4 = [x[0] for x in r['facts'].get('4', [])]
    check('han' in f4 and 'tien' in f4 and 'tyle' in f4, 'số liệu Điều 4: thời hạn, số tiền, tỷ lệ')
    check('thau' in r['tags'].get('1', []) or 'tbyt' in r['tags'].get('1', []), 'thẻ chủ đề Điều 1')
    check(r['appx'] and 'DANH MỤC' in r['appx'][0]['t'], 'phụ lục sau phần ký')
    check(r['stats']['dieu'] == 4, 'thống kê số điều')
    q = [p for c in dieus if c['n'] == '2' for k in c['c'] for p in k.get('p', [])]
    check(any('Điều 9.' in p for p in q), 'nội dung trong ngoặc kép giữ trong khoản sửa đổi')
    # mã văn bản
    check(common.doc_id('04/2017/TT-BYT') == '4-2017-tt-byt', 'mã văn bản bỏ số 0 đầu')
    check(common.doc_id('14/VBHN-BYT', '2025-08-19') == '14-2025-vbhn-byt', 'VBHN không ghi năm ⇒ lấy năm ban hành')
    print('Tất cả kiểm thử đều đạt')


if __name__ == '__main__':
    main()
