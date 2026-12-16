#!/usr/bin/env python3
"""Bot dò văn bản mới (tầng 1, không AI).

Nguồn 1 — Cổng văn bản Chính phủ (vanban.chinhphu.vn, văn bản quy phạm pháp luật):
  tìm theo từng từ khoá ở nguon/law/watch.json ▸ search (500 dòng / trang), đọc trang chi tiết văn bản mới
  (loại, cơ quan ban hành, người ký, file đính kèm) ⇒ phân loại chủ đề bằng quy tắc.
Nguồn 2 — kcb.vn (Cục Quản lý Khám, chữa bệnh): quy trình kỹ thuật, văn bản pháp quy — chỉ ghi nhận tin (tiêu đề + link).

Kết quả: nguon/law/found.json  { "<id>": {code, date, title, type, org, signer, files, docid, url, topics, level, first, seen} }
         nguon/law/kcb.json    { "<url>": {title, first, seen} }
Chạy: python3 tools/law/discover.py [--pages N] [--only "từ khoá"]
"""
import argparse, re, sys, time, urllib.parse
from common import LAW, get, opener, jload, jsave, clean, nrm, dmy, doc_id, doc_type
import os, html as H

BASE = 'https://vanban.chinhphu.vn/he-thong-van-ban?classid=1&mode=1'
P = 'ctrl_191017_163$'
TODAY = time.strftime('%Y-%m-%d')


def form_fields(s):
    f = {}
    for m in re.finditer(r'<input[^>]+>', s):
        tag = m.group(0)
        n = re.search(r'name="([^"]+)"', tag); v = re.search(r'value="([^"]*)"', tag); ty = re.search(r'type="([^"]+)"', tag)
        if n and (not ty or ty.group(1) in ('hidden', 'text')):
            f[H.unescape(n.group(1))] = H.unescape(v.group(1)) if v else ''
    return f


ROW = re.compile(r"<a href='/\?pageid=27160&docid=(\d+)[^']*'>\s*<span class=\"code\">([^<]+)</span>\s*<span class=\"issue-v2\">([^<]*)</span>.*?"
                 r"<span class=\"substract\">([^<]+)</span>(.*?)</tr>", re.S)


def rows_of(s):
    out = []
    for m in ROW.finditer(s):
        files = re.findall(r'class="bl-doc-file"><a href="([^"]+)"', m.group(5))
        out.append({'docid': m.group(1), 'code': clean(m.group(2)), 'date': dmy(m.group(3)), 'title': clean(m.group(4)), 'files': [H.unescape(x) for x in files]})
    return out


def search(op, kw, pages):
    s = get(BASE, op=op).decode('utf-8', 'ignore')
    f = form_fields(s)
    f.update({P + 'txtSearchKeyword': kw, P + 'drdRecordPerPage': '500', P + 'drdDocCategory': '0', P + 'drdDocOrg': '0', P + 'drdDocYear': '0', P + 'btnSearch': 'Tìm kiếm'})
    s = get(BASE, urllib.parse.urlencode(f).encode(), op=op, timeout=150).decode('utf-8', 'ignore')
    out = rows_of(s)
    for pg in range(2, pages + 1):
        if 'Page$%d' % pg not in s: break
        f = form_fields(s)
        for k in (P + 'btnSearch',): f.pop(k, None)
        f.update({'__EVENTTARGET': P + 'grvDocument', '__EVENTARGUMENT': 'Page$%d' % pg})
        s = get(BASE, urllib.parse.urlencode(f).encode(), op=op, timeout=150).decode('utf-8', 'ignore')
        out += rows_of(s)
    return out


def detail(op, docid):
    s = get('https://vanban.chinhphu.vn/?pageid=27160&docid=' + docid, op=op).decode('utf-8', 'ignore')
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
    t = H.unescape(re.sub(r'<[^>]+>', '|', t)); t = re.sub(r'\s*\|[\s|]*', '|', t)
    meta = {}
    for lab, key in (('Số ký hiệu', 'code'), ('Ngày ban hành', 'date'), ('Loại văn bản', 'kind'), ('Cơ quan ban hành', 'org'), ('Người ký', 'signer'), ('Trích yếu', 'title')):
        m = re.search(re.escape(lab) + r'\|([^|]+)\|', t)
        if m: meta[key] = clean(m.group(1))
    if 'date' in meta: meta['date'] = dmy(meta['date'])
    files = re.findall(r'href="(https://datafiles\.chinhphu\.vn/[^"]+)"', s)
    meta['files'] = list(dict.fromkeys(H.unescape(x) for x in files if re.search(r'\.(pdf|docx?|zip)$', x, re.I)))
    return meta


def classify(rec, W):
    t = nrm(rec.get('title', ''))
    tops = [k for k, v in W['topics'].items() if re.search(v['re'], t)]
    if not tops: return [], 'loai'
    if re.search(W['exclude_hard'], t): return tops, 'loai'
    if re.search(W['exclude'], t) and not (re.search(W['protect'], t) and not re.search(r'lua chon nha dau tu', t)):
        return tops, 'loai'
    if not re.search(W['code_ok'], rec['code'].replace(' ', '')):
        return tops, 'loai'
    if rec.get('org') and not any(o == rec['org'] or rec['org'].startswith(o) for o in W['orgs_ok']):
        return tops, 'loai'
    if tops == ['kcb'] and not re.search(r'^luat|quy dinh chi tiet', t):
        return tops, 'far'
    if re.search(W['far'], t): return tops, 'far'
    return tops, 'core'


def kcb(W, store):
    n = 0
    for src in W.get('kcb_vn', []):
        try:
            s = get(src['url']).decode('utf-8', 'ignore')
        except Exception as e:
            print('kcb.vn lỗi', src['url'], e, file=sys.stderr); continue
        for h, t in re.findall(r'<a[^>]+href="([^"]+\.html[^"]*)"[^>]*>\s*([^<]{15,300})', s):
            t = clean(t); u = urllib.parse.urljoin(src['url'], H.unescape(h)).split('?')[0]
            if not re.search(src['keep'], nrm(t)): continue
            r = store.setdefault(u, {'title': t, 'first': TODAY})
            r['seen'] = TODAY; n += 1
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pages', type=int, default=0)
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    W = jload(os.path.join(LAW, 'watch.json'))
    FP = os.path.join(LAW, 'found.json')
    found = jload(FP, {}) or {}
    op = opener()
    kws = [a.only] if a.only else W['search']
    pages = a.pages or W.get('pages', 2)
    got, new = 0, []
    for kw in kws:
        try:
            rs = search(op, kw, pages)
        except Exception as e:
            print('Lỗi tìm "%s": %s' % (kw, e), file=sys.stderr); continue
        print('"%s": %d văn bản' % (kw, len(rs)), flush=True)
        for r in rs:
            if r['date'][:4] and int(r['date'][:4] or 0) < W.get('from_year', 2013): continue
            i = doc_id(r['code'], r['date'])
            old = found.get(i)
            if old:
                old['seen'] = TODAY
                kws_ = set(old.get('kw', [])); kws_.add(kw); old['kw'] = sorted(kws_)
                continue
            rec = dict(r, id=i, first=TODAY, seen=TODAY, kw=[kw], url='https://vanban.chinhphu.vn/?pageid=27160&docid=' + r['docid'])
            found[i] = rec; new.append(i); got += 1
    # Trang chi tiết chỉ đọc cho văn bản mới có chủ đề (giảm số lượt gọi)
    for i in new:
        rec = found[i]
        tops, lv = classify(rec, W)
        if lv != 'loai':
            try:
                rec.update({k: v for k, v in detail(op, rec['docid']).items() if v})
                time.sleep(0.6)
            except Exception as e:
                rec['detail_err'] = str(e)[:200]
    for i, rec in found.items():
        rec['type'] = rec.get('kind') or doc_type(rec['code'])
        rec['topics'], rec['level'] = classify(rec, W)
    jsave(FP, dict(sorted(found.items(), key=lambda kv: (kv[1].get('date', ''), kv[0]), reverse=True)))
    KP = os.path.join(LAW, 'kcb.json')
    kst = jload(KP, {}) or {}
    nk = kcb(W, kst)
    jsave(KP, kst)
    core = [i for i in new if found[i]['level'] == 'core']
    print('Mới: %d văn bản (%d thuộc chủ đề) · kcb.vn: %d tin khớp' % (got, len(core), nk))
    for i in core: print('  +', found[i]['code'], found[i]['date'], found[i]['title'][:90])


if __name__ == '__main__':
    main()
