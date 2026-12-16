#!/usr/bin/env python3
"""Phân tích văn bản pháp luật bằng QUY TẮC (tầng 1, không AI, không API).

Văn bản pháp luật Việt Nam có cấu trúc đều: Phần › Chương › Mục › Điều › Khoản (1.) › Điểm (a)).
Từ chữ (nguon/law/txt/<id>.txt) ⇒ nguon/law/parsed/<id>.json:
  head   : số hiệu, nơi + ngày ban hành, loại, người ký (đọc ở đầu / cuối văn bản)
  bases  : các căn cứ ban hành ("Căn cứ ...") + số hiệu văn bản được nêu
  tree   : cây Phần / Chương / Mục / Điều; mỗi Điều có khoản, điểm, đoạn
  eff    : hiệu lực (ngày, điều khoản nói về hiệu lực)
  rel    : quan hệ với văn bản khác — thay thế / hết hiệu lực / bãi bỏ / sửa đổi / hướng dẫn / căn cứ / dẫn chiếu
  amend  : (văn bản sửa đổi) từng thay đổi: sửa đổi / bổ sung / bãi bỏ — điều nào của văn bản nào, ở điều khoản nào của văn bản này
  defs   : thuật ngữ ở điều "Giải thích từ ngữ"
  facts  : thời hạn, số tiền, tỷ lệ theo từng Điều
  tags   : điều có nội dung liên quan đấu thầu / thiết bị y tế / BHYT / chuyên khoa của MMH
  appx   : phụ lục (tên, độ dài)
Chạy: python3 tools/law/parse.py [id ...]   (không có id = phân tích lại mọi văn bản có chữ)
"""
import os, re, sys, unicodedata
from common import LAW, jload, jsave, nrm, doc_id, codes_in

TXT = os.path.join(LAW, 'txt'); OUT = os.path.join(LAW, 'parsed')
VER = 3  # đổi luật phân tích ⇒ tăng để phân tích lại

ROMAN = r'[IVXLC]+'
RE_PHAN = re.compile(r'^(?:PHẦN|Phần)\s+(?:THỨ\s+|thứ\s+)?([IVXLC]+|[A-ZĐa-zđ]+|\d+)\b[.:]?\s*(.*)$')
RE_CHUONG = re.compile(r'^(?:CHƯƠNG|Chương)\s+(' + ROMAN + r'|\d+)\b[.:]?\s*(.*)$')
RE_MUC = re.compile(r'^(?:MỤC|Mục)\s+(\d+)\b[.:]?\s*(.*)$')
RE_DIEU = re.compile(r'^Điều\s+(\d+[a-zđ]?)\s*[.:]\s*(.*)$')
RE_KHOAN = re.compile(r'^(\d{1,3}[a-zđ]?)\.\s+(.*)$')
RE_DIEM = re.compile(r'^([a-zđ]{1,2}\d?)\)\s+(.*)$')
RE_END = re.compile(r'^(Nơi nhận\s*:|KT[.,]\s|TM[.,]\s|TL[.,]\s|Q\.\s|CHỦ TỊCH QUỐC HỘI\b|BỘ TRƯỞNG\s*$|THỦ TƯỚNG\s*$|PHÓ THỦ TƯỚNG\s*$|THỨ TRƯỞNG\s*$|CHỦ NHIỆM\s*$|XÁC THỰC VĂN BẢN HỢP NHẤT)')
RE_APPX = re.compile(r'^(PHỤ LỤC|Phụ lục)\b(.*)$')
MONTHS = r'(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{4})'

# Thuật ngữ gắn nhãn điều khoản (so trên chữ bỏ dấu)
TAGS = {
    'thau': r'goi thau|nha thau|ho so moi thau|ho so yeu cau|ho so du thau|chi dinh thau|chao hang canh tranh|mua sam truc tiep|dau thau rong rai|dau thau han che|ke hoach lua chon nha thau|du toan|gia goi thau|bao dam du thau|danh gia ho so|mua sam tap trung|dam phan gia|lua chon nha thau|thoa thuan khung|hop dong',
    'tbyt': r'thiet bi y te|vat tu y te|trang thiet bi|so luu hanh|hop chuan|danh gia su phu hop|tieu chuan ky thuat|xuat xu|ma so luu hanh|cong bo tieu chuan',
    'bhyt': r'bao hiem y te|quy bao hiem|muc huong|thanh toan|ty le thanh toan|pham vi duoc huong|gia dich vu',
    'chuyenkhoa': r'(?<![\wÀ-ỹ])(mắt|nhãn khoa|thủy tinh thể|thuỷ tinh thể|phaco|răng hàm mặt|nha khoa|răng|chỉ khâu|kim khâu|dao mổ|dao phẫu thuật|ghim khâu|ghim da)(?![\wÀ-ỹ])',
}
TAGRE = {k: re.compile(v) for k, v in TAGS.items()}

RE_DEADLINE = re.compile(r'((?:trong thời hạn|trong vòng|chậm nhất(?: là)?|không quá|tối đa|tối thiểu|ít nhất|trước|sau)\s+(?:\d+|\d+\s*\(\s*[^)]{1,20}\))\s*(?:ngày làm việc|ngày|tháng|năm|giờ)(?:\s+(?:kể từ|tính từ|trước|sau)[^.;:]{0,90})?)', re.I)
RE_MONEY = re.compile(r'(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)\s*(đồng|triệu đồng|tỷ đồng)\b')
RE_PCT = re.compile(r'(\d+(?:,\d+)?)\s*%')

# Tên luật thường được gọi không kèm số hiệu ⇒ tìm theo tên (giải quyết ở build theo ngày)
NAMED = [
    ('Luật Đấu thầu', r'Luật Đấu thầu'), ('Luật Bảo hiểm y tế', r'Luật Bảo hiểm y tế'),
    ('Luật Khám bệnh, chữa bệnh', r'Luật Khám bệnh,? chữa bệnh'), ('Luật Tiêu chuẩn và quy chuẩn kỹ thuật', r'Luật Tiêu chuẩn và [Qq]uy chuẩn kỹ thuật'),
    ('Luật Giá', r'Luật Giá\b'), ('Luật Ngân sách nhà nước', r'Luật Ngân sách nhà nước'), ('Luật Chất lượng sản phẩm, hàng hóa', r'Luật Chất lượng sản phẩm,? hàng hóa'),
    ('Luật Ban hành văn bản quy phạm pháp luật', r'Luật Ban hành văn bản quy phạm pháp luật'), ('Luật Dược', r'Luật Dược\b'),
    ('Luật Quản lý, sử dụng tài sản công', r'Luật Quản lý,? sử dụng tài sản công'), ('Luật Đầu tư công', r'Luật Đầu tư công'),
]


# Lỗi OCR hay gặp trong văn bản pháp luật (dạng sai không bao giờ đúng trong văn bản chuẩn)
OCR_FIX = [
    (r'\b(Đ|đ)(?:âu|ầu|ẩu) th(?:âu|ầu|ầâu|ấu|âú)\b', r'\1ấu thầu'), (r'\bth(?:âu|ấu|ẩu|âù)\b', 'thầu'), (r'\bTH(?:ÂU|ÁU|ẨU)\b', 'THẦU'),
    (r'\b(Đ|đ)iêu\b', r'\1iều'), (r'\bĐIÊU\b', 'ĐIỀU'), (r'\b(T|t)hâm (định|quyền)', r'\1hẩm \2'), (r'\b(H|h)ô sơ\b', r'\1ồ sơ'),
    (r'\bchỉ tiết\b', 'chi tiết'), (r'\bchi tiêt\b', 'chi tiết'), (r'\b(Đ|đ)ôi với\b', r'\1ối với'), (r'\bsô (\d|lượng|hiệu)', r'số \1'),
    (r'\bmột sô\b', 'một số'), (r'\bquyên\b', 'quyền'), (r'\bkê hoạch\b', 'kế hoạch'), (r'\bkêt quả\b', 'kết quả'), (r'\bhợp đông\b', 'hợp đồng'),
    (r'\bHỢP ĐÓNG\b', 'HỢP ĐỒNG'), (r'\b(T|t)hị hành\b', r'\1hi hành'), (r'\bTHỊ HÀNH\b', 'THI HÀNH'), (r'\bsửa đối\b', 'sửa đổi'), (r'\bbố sung\b', 'bổ sung'),
    (r'\bbỗ sung\b', 'bổ sung'), (r'\b(?:bỏ|bổ|bồ|bô) s(?:ưng|ung|ủng)\b', 'bổ sung'), (r'\bsửa đỗi\b', 'sửa đổi'), (r'\b(S|s)ửa (?:đôi|đối|đỗi|đồi|đi)(?=,| bổ| một|$)', r'\1ửa đổi'), (r'\bBồ sung\b', 'Bổ sung'), (r'\bBô sung\b', 'Bổ sung'), (r'\bBỏ sung\b', 'Bổ sung'), (r'\bbao gôm\b', 'bao gồm'), (r'\bthông mạng\b', 'thống mạng'), (r'\bHệ thông\b', 'Hệ thống'), (r'\bquôc gia\b', 'quốc gia'),
    (r'\bdự thâu\b', 'dự thầu'), (r'\bthi (?:bành|hảnh|hãnh)\b', 'thi hành'), (r'\bs[óỏ] (?=\d)', 'số '), (r'\bk[êềếẻ] từ ngày\b', 'kể từ ngày'), (r'\bkế từ ngày\b', 'kể từ ngày'), (r'\bKế từ ngày\b', 'Kể từ ngày'), (r'\btô chức\b', 'tổ chức'), (r'\btông\b(?= (thể|hợp|số|giá))', 'tổng'),
]
OCR_FIX = [(re.compile(a), b) for a, b in OCR_FIX]


def fix_text(t):
    t = unicodedata.normalize('NFC', t).replace('\r', '').replace(' ', ' ').replace('Ðiều', 'Điều').replace('Ð', 'Đ')
    t = re.sub(r'[​﻿]', '', t)
    for rx, b in OCR_FIX: t = rx.sub(b, t)
    # dòng đầu trang Công báo chen vào nội dung
    t = re.sub(r'CÔNG BÁO\s*/\s*Số\s*\d+\s*\+?\s*\S{0,6}\s*/\s*Ngày\s*[\d\-/]+', ' ', t)
    # số chương bị OCR đọc sai: "Chương ]", "Chương l", "Chương 1I"
    t = re.sub(r'(?m)^([-_.\s]*)(Chương|CHƯƠNG)\s+([IVXLC\]\[|l1]{1,6})\s*$', lambda m: m.group(2) + ' ' + re.sub(r'[\]\[|l1]', 'I', m.group(3)), t)
    # số hiệu bị mất gạch nối khi xuống dòng: 214/2025/NĐCP ⇒ NĐ-CP, TTBYT ⇒ TT-BYT
    t = re.sub(r'(\d+/(?:\d{4}/)?)(NĐ|TT|QĐ|NQ|CT)(CP|BYT|BTC|BKHĐT|BKHCN|TTg|BCT|BNV|BXD|BQP|BCA)\b', r'\1\2-\3', t)
    t = re.sub(r'(\d+/(?:\d{4}/)?)(VBHN)(BYT|BTC|VPQH|BKHĐT|BKHCN)\b', r'\1\2-\3', t)
    t = re.sub(r'-\s*\n\s*(CP|BYT|BTC|TTg|QH\d+)\b', r'-\1', t)
    t = re.sub(r'(\d+/\d{4}/[A-ZĐ]{2,5})-\s*\n\s*([A-ZĐ]{2,6})\b', r'\1-\2', t)
    # chữ số trong ngày tháng bị OCR đọc sai: "tháng § năm" ⇒ 8, O/o ⇒ 0, l/I ⇒ 1
    t = re.sub(r'(ngày|tháng)\s+([0-9§OoIl]{1,2})\s+(?=(?:tháng|năm)\b)', lambda m: m.group(1) + ' ' + m.group(2).replace('§', '8').replace('O', '0').replace('o', '0').replace('I', '1').replace('l', '1') + ' ', t)
    # khoản OCR "1," ⇒ "1."
    t = re.sub(r'(?m)^(\s*_*\s*)(\d{1,2}),\s+(?=[A-ZĐÀ-Ỹ])', r'\2. ', t)
    # OCR hay đọc "Điều" thành "Điểu", "Ðiều", "Diều"
    t = re.sub(r'(?m)^(?:Điểu|Diều|Đều|Điêu|Điểù)\s+(\d)', r'Điều \1', t)
    return t


def lines_of(t):
    out = []
    for ln in t.split('\n'):
        ln = re.sub(r'[ \t]+', ' ', ln).strip()
        if not ln: out.append(''); continue
        if re.fullmatch(r'[-_=.•]{3,}', ln): continue
        if re.fullmatch(r'\d{1,4}', ln): continue           # số trang
        if re.fullmatch(r'\f+', ln): continue
        ln = ln.replace('\f', '')
        # nhiễu OCR: ký tự rác cuối / đầu dòng ("|", "¬", "ˆ", "_", "Ộ ")
        ln = re.sub(r'[\s|¬ˆ˜`~_\\]+$', '', ln)
        ln = re.sub(r'^[|¬ˆ˜`~_:.;,\s]+(?=[A-ZĐ0-9a-zđ“"(])', '', ln)
        m = re.match(r'^((?:[^\s]{1,2}[\s._\-|:;]+){1,3})(Điều\s+\d+[a-zđ]?\s*[.:]\s+[A-ZĐÀ-Ỹ])', ln)
        if m and not re.search(r'\b(và|là|do|có|ở|tại|của)\b', m.group(1)):
            ln = ln[len(m.group(1)):]
        if ln: out.append(ln)
    return out


def roman(n):
    out = ''
    for v, r in ((1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')):
        while n >= v: out += r; n -= v
    return out


RE_CH_FUZZY = re.compile(r'(?:^|[^\wÀ-ỹ])(?:Chương|CHƯƠNG|Khương|Chuong)\s*([IVXLCHỊl1\]\[|]{1,6}|\d{1,2})?(?![\wÀ-ỹ])')
RE_MUC_FUZZY = re.compile(r'(?:^|[^\wÀ-ỹ])(?:Mục|MỤC)\s*([0-9]{1,2}|[IVXỊl\]\[|]{1,4})?(?![\wÀ-ỹ])')
RE_ROMAN_OK = re.compile(r'^(X{0,3})(IX|IV|V?I{0,3})$')


def fix_headings(L):
    """Tiêu đề Chương / Mục bị OCR nhiễu ("` + L` Chương IV £ ^", "„ MụcI -") ⇒ chuẩn; số chương sai ⇒ theo thứ tự;
    khối chữ HOA ngay trước "Mục 1" mà thiếu dòng "Chương" ⇒ suy ra 1 chương."""
    out = []
    ch = 0; muc = 0
    for i, ln in enumerate(L):
        short = len(ln) <= 40
        m = RE_CH_FUZZY.search(ln) if short else None
        if m and not re.search(r'chương trình', ln, re.I) and len(re.sub(r'[^A-Za-zÀ-ỹĐđ]', '', ln)) <= 16:
            raw = (m.group(1) or '').upper()
            rv = _rv(raw) if raw and RE_ROMAN_OK.match(raw) else (int(raw) if raw.isdigit() else 0)
            ch = rv if rv > ch else ch + 1   # số đọc được mà lùi / sai ⇒ theo thứ tự
            out.append('Chương ' + roman(ch)); muc = 0; continue
        if ch == 0 and RE_DIEU.match(ln):
            e = len(out)
            while e > 0 and not out[e - 1].strip(): e -= 1
            j = e
            while j > 0 and is_caps(out[j - 1]) and len(out[j - 1]) > 6: j -= 1
            if e - j >= 2 and sum(len(x) for x in out[j:e]) >= 40:
                ch = 1; out.insert(j, 'Chương I')   # tên chương bị mất dòng "Chương I" (OCR)
        m = RE_MUC_FUZZY.search(ln) if short else None
        if m and len(re.sub(r'[^A-Za-zÀ-ỹĐđ]', '', ln)) <= 8 and not RE_DIEU.match(ln):
            raw = m.group(1) or ''
            k = int(raw) if raw.isdigit() else (1 if raw else muc + 1)
            if k == 1 and out and not any(x.startswith('Chương ') for x in out[-6:]):
                # "Mục 1" mới mà chưa thấy tiêu đề chương ⇒ chương bị mất dòng: tìm khối chữ HOA phía trước
                j = len(out)
                while j > 0 and out[j - 1].isupper() and len(out[j - 1]) > 6: j -= 1
                if len(out) - j >= 2:
                    ch += 1; out.insert(j, 'Chương ' + roman(ch))
            muc = k
            out.append('Mục %d' % k); continue
        out.append(ln)
    return out


def _rv(r):
    v = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100}; n = 0
    for a, b in zip(r, r[1:] + ' '):
        n += -v[a] if b != ' ' and v.get(b, 0) > v[a] else v[a]
    return n


HEADING = re.compile(r'^(Điều\s+\d+[a-zđ]?\s*[.:]|(?:CHƯƠNG|Chương|MỤC|Mục|PHẦN|Phần)\s+\S+)')


def struct_start(ln):
    return bool(RE_PHAN.match(ln) or RE_CHUONG.match(ln) or RE_MUC.match(ln) or RE_DIEU.match(ln)
                or RE_KHOAN.match(ln) or RE_DIEM.match(ln) or ln.startswith(('- ', '+ ', '“', '"', 'Căn cứ', 'Theo đề nghị', 'Xét đề nghị')))


def is_caps(s):
    return s.isupper() and len(re.sub(r'[^A-Za-zÀ-ỹĐđ]', '', s)) >= 5


def join_wrapped(L):
    """Gộp dòng bị ngắt do khổ giấy: dòng sau không phải đầu mục mới và dòng trước chưa kết thúc câu."""
    out = []
    for ln in L:
        if not ln:
            out.append(''); continue
        if out and out[-1] and not struct_start(ln) and not RE_END.match(ln):
            prev = out[-1]
            if is_caps(ln) and len(ln) < 160 and not is_caps(prev):
                out.append(ln); continue   # dòng chữ HOA (tiêu đề, PHỤ LỤC) không nối vào dòng thường
            if is_caps(prev) and len(prev) < 160 and not is_caps(ln):
                out.append(ln); continue   # dòng tiêu đề viết hoa (PHỤ LỤC, CHƯƠNG …) không nhận dòng thường
            if HEADING.match(prev) and len(prev) < 220:
                # tiêu đề Điều / Chương / Mục chỉ nối khi dòng sau viết thường (tiêu đề bị ngắt dòng)
                if ln[:1].islower(): out[-1] = prev + ' ' + ln; continue
                out.append(ln); continue
            if not re.search(r'[.:;!?”"]$', prev) or (ln[:1].islower()):
                out[-1] = prev + ' ' + ln; continue
        out.append(ln)
    return [x for x in out if x]


def head(L, txt):
    h = {}
    top = '\n'.join(L[:40])
    m = re.search(r'Số\s*:?\s*(\d+/[\w\-/Đđ]+)', top)
    if m: h['code'] = m.group(1).rstrip('.,;')
    m = re.search(r'(?:Hà Nội|Thành phố Hồ Chí Minh|[A-ZĐ][a-zà-ỹ]+(?: [A-ZĐ][a-zà-ỹ]+)*),\s*ngày\s*' + MONTHS, top)
    if m: h['date'] = '%s-%02d-%02d' % (m.group(3), int(m.group(2)), int(m.group(1)))
    for ty in ('LUẬT', 'NGHỊ ĐỊNH', 'THÔNG TƯ LIÊN TỊCH', 'THÔNG TƯ', 'QUYẾT ĐỊNH', 'NGHỊ QUYẾT', 'VĂN BẢN HỢP NHẤT', 'CHỈ THỊ'):
        if re.search(r'(?m)^' + ty + r'\s*$', top): h['type'] = ty.capitalize(); break
    # người ký: dòng tên (Viết Hoa Từng Chữ) sau khối chức danh ở cuối phần chính
    tail = txt[-6000:] if len(txt) > 6000 else txt
    m = None
    for m in re.finditer(r'\n(?:KT\.|TM\.|Q\.)?\s*(?:[A-ZĐÀ-Ỹ ,]{4,60})\n(?:[A-ZĐÀ-Ỹ ,]{4,60}\n)?(?:\(Đã ký\)\s*\n)?\s*([A-ZĐÀ-Ỹ][a-zà-ỹ]+(?: [A-ZĐÀ-Ỹ][a-zà-ỹ]+){1,4})\s*\n', tail):
        pass
    if m: h['signer'] = m.group(1)
    return h


def parse_body(L):
    """⇒ (bases, tree, appx, endline). Đoạn trong ngoặc kép (nội dung được sửa đổi) không tách cấu trúc."""
    bases, nodes, appx = [], [], []
    i = 0
    while i < len(L) and not RE_DIEU.match(L[i]) and not RE_CHUONG.match(L[i]) and not RE_PHAN.match(L[i]):
        if L[i].startswith('Căn cứ'): bases.append(L[i].rstrip(';,.'))
        i += 1
    root = {'k': 'root', 'c': []}
    cur = {'phan': None, 'chuong': None, 'muc': None}
    dieu = khoan = diem = None
    end = len(L)

    def container():
        return cur['muc'] or cur['chuong'] or cur['phan'] or root

    def add_text(s):
        tgt = diem or khoan or dieu
        if tgt is None:
            return
        tgt.setdefault('p', []).append(s)

    quote = False
    prev_colon = False
    AMEND_OP = re.compile(r'^\d{1,3}\.\s+(Sửa đổi|Bổ sung|Bãi bỏ|Thay thế|Thay cụm từ|Bỏ cụm từ|Điều chỉnh)')
    qlines = 0
    while i < len(L):
        ln = L[i]
        if quote:
            # thoát đoạn trích dẫn: gặp dấu đóng, hoặc gặp thao tác sửa đổi kế tiếp / điều mới về hiệu lực (OCR mất dấu đóng)
            dm = RE_DIEU.match(ln)
            if AMEND_OP.match(ln) or (dm and re.search(r'hieu luc|thi hanh|sua doi|bo sung', nrm(dm.group(2)))) or qlines > 400:
                quote = False
            else:
                add_text(ln); qlines += 1
                if re.search(r'[”"]\s*[.;,]?\s*$', ln): quote = False
                prev_colon = False
                i += 1; continue
        if RE_END.match(ln):
            end = i; break
        if ln.startswith(('“', '"')) and prev_colon and dieu is not None:
            add_text(ln)
            if not re.search(r'[”"]\s*[.;,]?\s*$', ln) or len(ln) < 3:
                quote = True; qlines = 0
            prev_colon = False
            i += 1; continue
        m = RE_PHAN.match(ln)
        if m and (ln.isupper() or ln.startswith('Phần')) and len(ln) < 160:
            n = {'k': 'phan', 'n': m.group(1), 't': m.group(2).strip(), 'c': []}
            root['c'].append(n); cur.update(phan=n, chuong=None, muc=None); dieu = khoan = diem = None
        elif RE_CHUONG.match(ln) and len(ln) < 200:
            m = RE_CHUONG.match(ln)
            t = m.group(2).strip()
            if not t and i + 1 < len(L) and (L[i + 1].isupper() or not struct_start(L[i + 1])) and not RE_DIEU.match(L[i + 1]):
                t = L[i + 1]; i += 1
            n = {'k': 'chuong', 'n': m.group(1), 't': t, 'c': []}
            (cur['phan'] or root)['c'].append(n); cur.update(chuong=n, muc=None); dieu = khoan = diem = None
        elif RE_MUC.match(ln) and len(ln) < 200 and (dieu is None or not khoan or re.fullmatch(r'Mục \d+', ln)):
            m = RE_MUC.match(ln)
            t = m.group(2).strip()
            if not t and i + 1 < len(L) and not struct_start(L[i + 1]):
                t = L[i + 1]; i += 1
            n = {'k': 'muc', 'n': m.group(1), 't': t, 'c': []}
            (cur['chuong'] or cur['phan'] or root)['c'].append(n); cur['muc'] = n; dieu = khoan = diem = None
        elif RE_DIEU.match(ln):
            m = RE_DIEU.match(ln)
            dieu = {'k': 'dieu', 'n': m.group(1), 't': m.group(2).strip(), 'c': []}
            container()['c'].append(dieu); khoan = diem = None
        elif dieu is not None and RE_KHOAN.match(ln):
            m = RE_KHOAN.match(ln)
            khoan = {'k': 'khoan', 'n': m.group(1), 'p': [m.group(2)], 'c': []}
            dieu['c'].append(khoan); diem = None
        elif dieu is not None and RE_DIEM.match(ln):
            m = RE_DIEM.match(ln)
            diem = {'k': 'diem', 'n': m.group(1), 'p': [m.group(2)]}
            (khoan or dieu)['c'].append(diem)
        else:
            add_text(ln)
        prev_colon = ln.rstrip().endswith(':')
        i += 1
    # phụ lục
    for j in range(end, len(L)):
        m = RE_APPX.match(L[j])
        if m and len(L[j]) < 400 and (L[j].isupper() or re.match(r'^Phụ lục\s+[IVX\d]+', L[j])):
            t = re.split(r'\(Ban hành|\(Kèm theo|\(kèm theo', m.group(2))[0].strip(' .:-')
            nxt = L[j + 1] if j + 1 < len(L) else ''
            if (not t or re.fullmatch(r'[IVX\d]+', t)) and nxt.isupper(): t = (t + ' ' + nxt).strip()
            appx.append({'t': t[:200], 'line': j})
    for a in range(len(appx)):
        stop = appx[a + 1]['line'] if a + 1 < len(appx) else len(L)
        appx[a]['chars'] = sum(len(x) for x in L[appx[a]['line']:stop])
        del appx[a]['line']
    # tiêu đề Điều bị ngắt dòng: phần đầu đoạn đầu tiên viết thường ⇒ nối vào tiêu đề
    for d in walk(root, 'dieu'):
        if d.get('p') and not d['c'] and False: pass
        if d['t'] and not re.search(r'[.:]$', d['t']) and d.get('p') and d['p'][0][:1].islower() and len(d['p'][0]) < 80:
            d['t'] = d['t'] + ' ' + d['p'].pop(0)
    return bases, root, appx, end


def walk(n, k=None):
    for c in n.get('c', []):
        if k is None or c['k'] == k: yield c
        yield from walk(c, k)


def walk_anc(n, anc=None):
    anc = anc or []
    for c in n.get('c', []):
        if c['k'] == 'dieu': yield c, anc
        else: yield from walk_anc(c, anc + [c])


def node_text(n):
    s = ' '.join(n.get('p', []))
    for c in n.get('c', []): s += ' ' + node_text(c)
    return s


def resolve_code(c, date=''):
    return doc_id(c, date if not re.search(r'/(19|20)\d\d/', c) else '')


LISTED = re.compile(r'(?:,|\bvà|;|\bhoặc)\s*(?:các\s+)?(?:Luật|Bộ luật|Nghị định|Thông tư liên tịch|Thông tư|Quyết định|Nghị quyết|Văn bản hợp nhất)?\s*(?:số\s*)?:?\s*$', re.I)


def primary_codes(text):
    """Số hiệu là ĐỐI TƯỢNG của câu: số hiệu đầu tiên + các số hiệu liệt kê ("và", ","); bỏ số hiệu đứng sau "của …" (chỉ mô tả)."""
    cs = codes_in(text)
    out = []
    for k, (pos, c) in enumerate(cs):
        if k == 0: out.append((pos, c)); continue
        prev_end = cs[k - 1][0] + len(cs[k - 1][1])
        between = text[prev_end:pos]
        if LISTED.search(between[-40:]) and not re.search(r'\b(cua|boi)\s+(luat|nghi dinh|thong tu|quyet dinh)[^,;]*$', nrm(between)):
            out.append((pos, c))
        elif not re.search(r'\b(cua|theo|tai|boi|duoc sua doi|quy dinh chi tiet|huong dan)\b', nrm(between)):
            out.append((pos, c))
    return out


def named_target(title):
    """Luật bị sửa / được hướng dẫn nêu trong trích yếu: chỉ khi đối tượng đứng ngay sau "của" là Luật (không phải "các Nghị định …")."""
    m = re.search(r'(?:sửa đổi, bổ sung|quy định chi tiết|hướng dẫn|biện pháp thi hành)[^,;]*?\b(?:của\s+)?(Luật\b.*|Bộ luật\b.*|các Nghị định.*|Nghị định.*|Thông tư.*|Quyết định.*)$', title, re.I)
    if not m: return []
    rest = m.group(1)
    if not re.match(r'(Bộ )?Luật\b', rest): return []
    return [nm for nm, rx in NAMED if re.search(rx, rest)]


def analyse(tree, bases, title, own_id, date):
    rel = []   # {t: thay|het|baibo|sua|huongdan|cancu|dan, to: id|name, code, at}
    seen = set()

    def addr(t, c, at, ctx=''):
        k = (t, c, at)
        if k in seen: return False
        seen.add(k)
        rel.append({'t': t, 'code': c, 'to': resolve_code(c), 'at': at, 'x': ctx[:220]})
        return True

    def named(s):
        return [nm for nm, rx in NAMED if re.search(rx, s)]

    for b in bases:
        for _, c in codes_in(b): addr('cancu', c, 'cc', b)
        for nm in named(b):
            if not codes_in(b): rel.append({'t': 'cancu', 'name': nm, 'at': 'cc', 'x': b[:220]})
    ntitle = nrm(title)
    # quan hệ đọc từ trích yếu
    if re.search(r'^(luat )?sua doi|sua doi, bo sung', ntitle):
        seg = re.split(r'(?i)quy định chi tiết|hướng dẫn thi hành', title)[0]
        for _, c in primary_codes(re.sub(r'(?i)^.*?sửa đổi, bổ sung', '', seg)): addr('sua', c, 'tt', title)
        for nm in named_target(title): rel.append({'t': 'sua', 'name': nm, 'at': 'tt', 'x': title[:220]})
    elif re.search(r'quy dinh chi tiet|huong dan|bien phap thi hanh', ntitle):
        for _, c in primary_codes(title): addr('huongdan', c, 'tt', title)
        for nm in named_target(title): rel.append({'t': 'huongdan', 'name': nm, 'at': 'tt', 'x': title[:220]})
    if re.search(r'^bai bo', ntitle):
        for _, c in primary_codes(title): addr('baibo', c, 'tt', title)

    facts, tags, defs, eff, amend = {}, {}, [], [], []
    for d, anc in walk_anc(tree):
        dn = d['n']; full = node_text(d); nf = nrm(full); nt = nrm(d['t'])
        # thẻ chủ đề
        low = (full + ' ' + d['t']).lower()
        tg = [k for k, rx in TAGRE.items() if (len(rx.findall(low)) >= 1 if k == 'chuyenkhoa' else (len(rx.findall(nf + ' ' + nt)) >= 2 or rx.search(nt)))]
        if tg: tags[dn] = tg
        # số liệu
        f = []
        for m in RE_DEADLINE.finditer(full): f.append(['han', m.group(1).strip()])
        for m in RE_MONEY.finditer(full): f.append(['tien', m.group(0)])
        for m in RE_PCT.finditer(full): f.append(['tyle', m.group(0)])
        if f:
            uniq = []
            for x in f:
                if x not in uniq: uniq.append(x)
            facts[dn] = uniq[:12]
        # hiệu lực
        if re.search(r'hieu luc|thi hanh|dieu khoan chuyen tiep', nt) or re.search(r'co hieu luc', nf):
            for m in re.finditer(r'([^.;]{0,160}?)có hiệu lực(?: thi hành)?(?: (?:\w{2,3} )?từ ngày)?\s*' + MONTHS + r'([^.;]{0,120})', full):
                if not (1 <= int(m.group(2)) <= 31 and 1 <= int(m.group(3)) <= 12 and 1990 <= int(m.group(4)) <= 2040): continue   # OCR đọc sai số
                eff.append({'d': '%s-%02d-%02d' % (m.group(4), int(m.group(3)), int(m.group(2))), 'at': dn, 'x': (m.group(1) + 'có hiệu lực từ ' + m.group(2) + '/' + m.group(3) + '/' + m.group(4) + m.group(5)).strip()[:260]})
            if re.search(r'co hieu luc(?: thi hanh)? (?:\w{2,3} )?tu ngay ky', nf):
                eff.append({'d': date or '', 'at': dn, 'x': 'có hiệu lực từ ngày ký', 'sign': 1})
            # văn bản hết hiệu lực / bị thay thế / bãi bỏ (chỉ trong điều về hiệu lực, thi hành)
            if re.search(r'hieu luc|thi hanh|to chuc thuc hien|dieu khoan|bai bo', nt) or re.search(r'(luat|nghi dinh|thong tu|quyet dinh|nghi quyet) nay co hieu luc', nf):
                def kind_of(ns):
                    return 'het' if 'het hieu luc' in ns else 'thay' if re.search(r'thay the', ns) else 'baibo' if 'bai bo' in ns else ''

                def scan(text, lead_kind=''):
                    for sent in re.split(r'(?<=[.;:])\s+', text):
                        ns = nrm(sent)
                        kind = kind_of(ns) or lead_kind
                        if not kind: continue
                        for pos, c in primary_codes(sent):
                            if resolve_code(c) == own_id: continue
                            pre = nrm(sent[:pos])
                            pre = re.sub(r'(luat|nghi dinh|thong tu|quyet dinh|nghi quyet) nay', '', pre)
                            part = bool(re.search(r'\b(dieu \d|khoan \d|diem [a-z]\b|phu luc|danh muc \d|muc \d|chuong [ivx\d]|cum tu|mau so|mot so quy dinh|mot so dieu)', pre))
                            if addr(kind, c, dn, sent) and part: rel[-1]['part'] = 1

                # từng đoạn / khoản / điểm riêng; câu dẫn "… các văn bản sau đây hết hiệu lực:" áp cho các điểm bên dưới
                scan(' '.join(d.get('p', [])))
                for k in d.get('c', []):
                    lead = ' '.join(k.get('p', []))
                    scan(lead)
                    lk = kind_of(nrm(lead)) if re.search(r'sau day|nhu sau|:\s*$', lead) else ''
                    for m_ in k.get('c', []):
                        scan(' '.join(m_.get('p', [])), lk)
        # định nghĩa
        if re.search(r'giai thich tu ngu|thuat ngu|dinh nghia', nt):
            for k in d.get('c', []):
                s = ' '.join(k.get('p', []))
                m = re.match(r'(.{2,90}?)\s+(?:là|được hiểu là|bao gồm)\s+(.+)', s)
                if m: defs.append({'term': m.group(1).strip(' :'), 'def': m.group(2).strip()[:600], 'at': dn + '.' + k.get('n', '')})
        # sửa đổi: "Điều 1. Sửa đổi, bổ sung một số điều của Luật X" + khoản "Sửa đổi, bổ sung khoản 2 Điều 5 như sau"
        if re.search(r'sua doi|bo sung|bai bo|thay the', nt) or any(re.search(r'sua doi|bo sung', nrm(a.get('t', ''))) for a in anc):
            tgt_codes = [c for _, c in primary_codes(d['t'])]
            tgt_named = named_target(d['t']) or ([] if tgt_codes else named(d['t'])[:1])
            if not tgt_codes and not tgt_named:
                for a in reversed(anc):   # văn bản bị sửa ghi ở tên Chương / Mục
                    at_ = a.get('t', '')
                    if not re.search(r'sua doi|bo sung|bai bo', nrm(at_)): continue
                    tgt_codes = [c for _, c in primary_codes(at_)][:1]
                    tgt_named = [] if tgt_codes else (named_target(at_.title()) or named(at_.title())[:1])
                    if tgt_codes or tgt_named: break
            tgt = (resolve_code(tgt_codes[0]) if tgt_codes else None)
            mt = re.match(r'(Sửa đổi, bổ sung|Sửa đổi|Bổ sung|Bãi bỏ, sửa đổi, bổ sung|Bãi bỏ|Thay thế)\b(.*)$', d['t'])
            title_dieus = re.findall(r'Điều\s+(\d+[a-zđ]?)', mt.group(2))[:6] if mt else []
            if mt and title_dieus:
                op0 = nrm(mt.group(1))
                amend.append({'op': 'bai bo' if op0.startswith('bai bo') and ',' not in op0 else 'bo sung' if op0 == 'bo sung' else 'sua doi',
                              'what': mt.group(2).strip()[:160], 'dieu': re.findall(r'Điều\s+(\d+[a-zđ]?)', mt.group(2))[:6], 'doc': tgt,
                              'name': (tgt_named[0] if tgt_named and not tgt else ''), 'at': dn})
            for c in tgt_codes: addr('sua', c, dn, d['t'])
            for nm in tgt_named:
                if not tgt_codes: rel.append({'t': 'sua', 'name': nm, 'at': dn, 'x': d['t'][:220]})
            for k in d.get('c', []):
                s = ' '.join(k.get('p', []))[:400]
                m = re.match(r'(Sửa đổi, bổ sung|Sửa đổi|Bổ sung|Bãi bỏ|Thay thế|Thay cụm từ|Bỏ cụm từ)\s+(.{0,160}?)(?: như sau|:|\.|$)', s)
                if not m: continue
                op = nrm(m.group(1))
                where = m.group(2)
                dieus = re.findall(r'Điều\s+(\d+[a-zđ]?)', where) or title_dieus
                amend.append({'op': 'bai bo' if 'bai bo' in op else 'bo sung' if op == 'bo sung' else 'sua doi',
                              'what': where.strip()[:160], 'dieu': dieus[:6], 'doc': tgt, 'name': (tgt_named[0] if tgt_named and not tgt else ''),
                              'at': dn + '.' + k.get('n', '')})
        # dẫn chiếu văn bản khác trong nội dung
        for _, c in codes_in(full):
            if resolve_code(c) != own_id: addr('dan', c, dn)
    return rel, facts, tags, defs, eff, amend


def parse_one(i, meta):
    p = os.path.join(TXT, i + '.txt')
    raw = open(p, encoding='utf-8', errors='ignore').read()
    t = fix_text(raw)
    L = join_wrapped(fix_headings(lines_of(t)))
    h = head(L, t)
    bases, tree, appx, end = parse_body(L)
    title = meta.get('title') or ''
    date = meta.get('date') or h.get('date', '')
    rel, facts, tags, defs, eff, amend = analyse(tree, bases, title, i, date)
    nd = sum(1 for _ in walk(tree, 'dieu'))
    nk = sum(1 for _ in walk(tree, 'khoan'))
    body_chars = sum(len(x) for x in L[:end])
    ok = nd > 0
    return {'v': VER, 'id': i, 'head': h, 'bases': bases, 'tree': tree['c'], 'appx': appx, 'rel': rel, 'facts': facts, 'tags': tags,
            'defs': defs, 'eff': eff, 'amend': amend, 'stats': {'dieu': nd, 'khoan': nk, 'chars': body_chars, 'appx_chars': sum(a['chars'] for a in appx)},
            'ok': ok}


def metas():
    reg = (jload(os.path.join(LAW, 'registry.json'), {}) or {}).get('docs', {})
    found = jload(os.path.join(LAW, 'found.json'), {}) or {}
    M = {i: dict(r) for i, r in found.items()}
    for i, r in reg.items(): M.setdefault(i, {}).update(r)
    return M


def main():
    os.makedirs(OUT, exist_ok=True)
    M = metas()
    ids = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(TXT) if f.endswith('.txt'))
    for i in ids:
        try:
            r = parse_one(i, M.get(i, {}))
        except Exception as e:
            print('LỖI', i, e); continue
        jsave(os.path.join(OUT, i + '.json'), r, indent=None)
        s = r['stats']
        print('%-26s %3d điều %4d khoản  %2d quan hệ  %2d sửa đổi  %2d định nghĩa  hiệu lực %s%s' % (
            i, s['dieu'], s['khoan'], len(r['rel']), len(r['amend']), len(r['defs']), ','.join(sorted({e['d'] for e in r['eff']}))[:40], '' if r['ok'] else '  ⚠ không tách được điều'))


if __name__ == '__main__':
    main()
