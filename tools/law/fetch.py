#!/usr/bin/env python3
"""Tải bản gốc ⇒ chữ (tầng 1, không AI).

Danh sách = registry.json (chọn tay) + found.json mức 'core'.
- Văn bản đã có trong kho (registry ▸ local) ⇒ dùng chữ ở nguon/txt (bản scan chưa có chữ thì OCR lại từ nguon/raw).
- Còn lại ⇒ tải file đính kèm của cổng văn bản Chính phủ (ưu tiên .docx/.doc vì chữ sạch, rồi .pdf).
- PDF ít chữ (bản scan) ⇒ OCR Tesseract tiếng Việt (pdftoppm 300 dpi).
Ra: nguon/law/txt/<id>.txt · nguon/law/state.json (nguồn, sha1, số trang, OCR, số ký tự) · work/raw/<id>.<đuôi> (workflow đưa lên Release 'law-src').
Chạy: python3 tools/law/fetch.py [--only id1,id2] [--recheck] [--max N]
"""
import argparse, hashlib, os, re, shutil, subprocess, sys, tempfile, time
from common import ROOT, LAW, get, jload, jsave

TXT = os.path.join(LAW, 'txt')
RAWOUT = os.path.join(ROOT, 'work', 'raw')
OLDRAW = os.path.join(ROOT, 'nguon', 'raw'); OLDTXT = os.path.join(ROOT, 'nguon', 'txt')
MIN_CHARS_PAGE = 350      # ít hơn ⇒ coi là bản scan
MAX_OCR_PAGES = 400       # văn bản quá dài (phụ lục bảng) chỉ OCR phần đầu


def kind(b):
    if b[:4] == b'%PDF': return 'pdf'
    if b[:8] == b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1': return 'doc'
    if b[:2] == b'PK': return 'docx'
    return ''


def pdf_pages(p):
    out = subprocess.run(['pdfinfo', p], capture_output=True, text=True).stdout
    m = re.search(r'Pages:\s+(\d+)', out)
    return int(m.group(1)) if m else 0


def pdf_text(p):
    r = subprocess.run(['pdftotext', '-enc', 'UTF-8', p, '-'], capture_output=True)
    return r.stdout.decode('utf-8', 'ignore')


def ocr(p, pages, first=1):
    """OCR (300 dpi, xám) song song nhiều trang ⇒ chữ. Trả về (chữ, số trang đã OCR)."""
    from concurrent.futures import ThreadPoolExecutor
    last = min(pages, first + MAX_OCR_PAGES - 1)
    env = dict(os.environ, OMP_THREAD_LIMIT='1')
    workers = max(1, (os.cpu_count() or 2))
    out = {}

    def one(args):
        pg, d = args
        base = os.path.join(d, 'p%04d' % pg)
        subprocess.run(['pdftoppm', '-r', '300', '-gray', '-singlefile', '-f', str(pg), '-l', str(pg), '-png', p, base], capture_output=True)
        img = base + '.png'
        if not os.path.exists(img): return pg, ''
        r = subprocess.run(['tesseract', img, '-', '-l', 'vie', '--psm', '6'], capture_output=True, env=env)
        os.remove(img)
        return pg, r.stdout.decode('utf-8', 'ignore')

    with tempfile.TemporaryDirectory() as d, ThreadPoolExecutor(workers) as ex:
        for k, (pg, t) in enumerate(ex.map(one, [(pg, d) for pg in range(first, last + 1)]), 1):
            out[pg] = t
            if k % 20 == 0: print('   OCR %d/%d' % (k, last - first + 1), flush=True)
    return '\f'.join(out[k] for k in sorted(out)), last - first + 1


def docx_text(p):
    import docx
    d = docx.Document(p)
    lines = [para.text for para in d.paragraphs]
    for t in d.tables:  # bảng: mỗi dòng 1 dòng chữ, ô cách " | "
        for row in t.rows:
            cells, prev = [], None
            for c in row.cells:
                if prev is not None and c._tc is prev: continue
                prev = c._tc; cells.append(c.text.strip())
            lines.append(' | '.join(cells))
    return '\n'.join(lines)


def to_text(path, ext):
    """⇒ (chữ, thông tin)"""
    info = {}
    if ext == 'pdf':
        n = pdf_pages(path); info['pages'] = n
        t = pdf_text(path)
        if n and len(re.sub(r'\s', '', t)) / n < MIN_CHARS_PAGE:
            print('   bản scan ⇒ OCR (%d trang)' % n, flush=True)
            t2, k = ocr(path, n)
            if len(t2) > len(t):
                t = t2; info['ocr'] = k
        return t, info
    if ext == 'doc':
        d = tempfile.mkdtemp()
        subprocess.run(['soffice', '--headless', '--convert-to', 'docx', '--outdir', d, path], capture_output=True, timeout=300)
        fs = [f for f in os.listdir(d) if f.endswith('.docx')]
        if not fs: raise RuntimeError('không đổi được .doc')
        path = os.path.join(d, fs[0])
    return docx_text(path), info


def pick_files(files):
    """docx/doc trước (chữ sạch), rồi pdf; bỏ file phụ lục ảnh nếu có bản chính."""
    def score(u):
        u2 = u.lower()
        s = 0 if re.search(r'\.docx?$', u2) else 1
        if re.search(r'(pl|phu-?luc|phuluc)', u2): s += 2
        return s
    return sorted(files, key=score)


def worklist(only):
    reg = (jload(os.path.join(LAW, 'registry.json'), {}) or {}).get('docs', {})
    found = jload(os.path.join(LAW, 'found.json'), {}) or {}
    W = {}
    for i, r in found.items():
        if r.get('level') == 'core': W[i] = {'files': r.get('files', []), 'url': r.get('url')}
    for i, r in reg.items():
        w = W.setdefault(i, {'files': []})
        if r.get('local'): w['local'] = r['local']
        if r.get('files'): w['files'] = r['files'] + w['files']
    if only: W = {i: w for i, w in W.items() if i in only}
    return W


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--recheck', action='store_true', help='tải lại cả văn bản đã có để phát hiện file đổi')
    ap.add_argument('--max', type=int, default=0, help='tối đa số văn bản tải mới / lượt')
    a = ap.parse_args()
    only = set(x for x in a.only.split(',') if x)
    os.makedirs(TXT, exist_ok=True); os.makedirs(RAWOUT, exist_ok=True)
    SP = os.path.join(LAW, 'state.json')
    st = jload(SP, {}) or {}
    W = worklist(only)
    done = 0
    for i, w in W.items():
        old = st.get(i, {})
        have = os.path.exists(os.path.join(TXT, i + '.txt'))
        if have and old.get('ok') and not a.recheck and not only: continue
        if a.max and done >= a.max: break
        print('•', i, flush=True)
        rec = {'at': time.strftime('%Y-%m-%d %H:%M')}
        try:
            if w.get('local'):
                base = w['local']; name = os.path.splitext(base)[0]; ext = os.path.splitext(base)[1][1:].lower()
                raw = os.path.join(OLDRAW, base); txt = os.path.join(OLDTXT, name + '.txt')
                t = open(txt, encoding='utf-8', errors='ignore').read() if os.path.exists(txt) else ''
                rec.update(src='local', file='nguon/raw/' + base)
                if os.path.exists(raw):
                    b = open(raw, 'rb').read(); rec['sha1'] = hashlib.sha1(b).hexdigest(); rec['bytes'] = len(b)
                    # đọc lại chữ từ bản gốc (không giữ bố cục 2 cột) để tách điều khoản chính xác
                    t2, info = to_text(raw, ext if ext in ('pdf', 'doc', 'docx') else 'pdf'); rec.update(info)
                    if len(re.sub(r'\s', '', t2)) > 0.5 * len(re.sub(r'\s', '', t)): t = t2
                if not t.strip(): raise RuntimeError('chưa có chữ')
            else:
                t = None
                for u in pick_files(w.get('files', [])):
                    try:
                        b = get(u, timeout=180)
                    except Exception as e:
                        rec.setdefault('tries', []).append({'url': u, 'err': str(e)[:200]}); continue
                    k = kind(b)
                    if not k:
                        rec.setdefault('tries', []).append({'url': u, 'err': 'không phải file văn bản'}); continue
                    sha = hashlib.sha1(b).hexdigest()
                    if old.get('sha1') == sha and have and not only:
                        rec = dict(old, at=rec['at'], same=True); t = False; break
                    p = os.path.join(RAWOUT, i + '.' + k)
                    open(p, 'wb').write(b)
                    t, info = to_text(p, k)
                    rec.update(info, src='web', url=u, ext=k, sha1=sha, bytes=len(b), changed=bool(old.get('sha1')))
                    if len(re.sub(r'\s', '', t)) < 400:  # quá ít chữ: thử file khác
                        rec.setdefault('tries', []).append({'url': u, 'err': 'ít chữ'}); t = None; continue
                    break
                if t is None: raise RuntimeError('không tải được file nào')
                if t is False:
                    st[i] = rec; continue
            open(os.path.join(TXT, i + '.txt'), 'w', encoding='utf-8').write(t)
            rec.update(ok=True, chars=len(t))
            done += 1
        except Exception as e:
            rec.update(ok=False, err=str(e)[:300])
            print('   LỖI', e, file=sys.stderr)
        st[i] = rec
        jsave(SP, dict(sorted(st.items())))
    jsave(SP, dict(sorted(st.items())))
    bad = [i for i, r in st.items() if not r.get('ok')]
    print('Xong: %d văn bản mới / đổi · %d lỗi%s' % (done, len(bad), (': ' + ', '.join(bad[:12])) if bad else ''))


if __name__ == '__main__':
    main()
