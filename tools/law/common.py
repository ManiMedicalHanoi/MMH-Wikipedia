"""Hàm dùng chung cho bot văn bản pháp quy (tầng 1: quy tắc, không AI)."""
import json, os, re, ssl, time, unicodedata, urllib.request, urllib.parse, http.cookiejar, html as H

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LAW = os.path.join(ROOT, 'nguon', 'law')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'


def jload(p, d=None):
    try:
        with open(p, encoding='utf-8') as f: return json.load(f)
    except FileNotFoundError:
        return d


def jsave(p, o, indent=1):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(o, f, ensure_ascii=False, indent=indent)
        f.write('\n')
    os.replace(tmp, p)


def opener():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [('User-Agent', UA), ('Accept-Language', 'vi,en;q=0.8')]
    return op


def get(url, data=None, op=None, timeout=90, tries=3):
    op = op or opener()
    err = None
    for i in range(tries):
        try:
            with op.open(url, data, timeout=timeout) as r:
                return r.read()
        except Exception as e:  # mạng chập chờn: thử lại
            err = e; time.sleep(3 * (i + 1))
    raise err


def nrm(s):
    """Bỏ dấu, chữ thường, gộp khoảng trắng (để so khớp)."""
    s = unicodedata.normalize('NFD', str(s or '')).replace('đ', 'd').replace('Đ', 'D')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', s.lower()).strip()


def clean(s):
    return re.sub(r'\s+', ' ', H.unescape(str(s or ''))).strip()


def dmy(s):
    """'10/12/2026' | '10-12-2026' ⇒ '2026-12-10'."""
    m = re.search(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', s or '')
    return '%s-%02d-%02d' % (m.group(3), int(m.group(2)), int(m.group(1))) if m else ''


TYPE_OF = [  # (mẫu trong số ký hiệu, loại)
    (r'/QH\d*$', 'Luật'), (r'/UBTVQH\d*$', 'Nghị quyết'), (r'NQ-CP$', 'Nghị quyết'),
    (r'VBHN', 'Văn bản hợp nhất'), (r'NĐ-CP$', 'Nghị định'), (r'QĐ-TTg$', 'Quyết định'),
    (r'/TT', 'Thông tư'), (r'TTLT', 'Thông tư liên tịch'), (r'QĐ-', 'Quyết định'), (r'CT-TTg$', 'Chỉ thị'),
]


def doc_type(code):
    c = code.replace(' ', '')
    for p, t in TYPE_OF:
        if re.search(p, c): return t
    return ''


def doc_id(code, date=''):
    """Số ký hiệu ⇒ mã ổn định: '22/2023/QH15' ⇒ '22-2023-qh15'; '14/VBHN-BYT' (2025) ⇒ '14-2025-vbhn-byt'."""
    c = nrm(code).replace(' ', '')
    parts = c.split('/')
    num = str(int(re.sub(r'\D', '', parts[0]))) if re.sub(r'\D', '', parts[0]) else parts[0]
    year = ''
    rest = parts[1:]
    if rest and re.fullmatch(r'(19|20)\d\d', rest[0]):
        year = rest[0]; rest = rest[1:]
    if not year and date: year = date[:4]
    suf = '-'.join(rest)
    return re.sub(r'[^a-z0-9]+', '-', '%s-%s-%s' % (num, year, suf)).strip('-')


# Số ký hiệu văn bản trong câu chữ: "Luật số 22/2023/QH15", "Nghị định số 214/2025/NĐ-CP", "Thông tư số 04/2017/TT-BYT"
CODE_RE = re.compile(r'(?<![\w/])(\d{1,5}/(?:(?:19|20)\d\d/)?(?:QH\d{1,2}|UBTVQH\d{1,2}|[A-ZĐ]{1,6}(?:-[A-ZĐa-z]{1,8}){0,3}))(?![\w/])')


def codes_in(text):
    out = []
    for m in CODE_RE.finditer(text):
        c = m.group(1)
        if not re.search(r'(QH|NĐ|ND|TT|QĐ|QD|VBHN|NQ|CT|TTLT)', c): continue
        out.append((m.start(), c))
    return out
