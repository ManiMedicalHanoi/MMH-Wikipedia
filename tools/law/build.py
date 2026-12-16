#!/usr/bin/env python3
"""Dựng dữ liệu văn bản pháp quy cho app (tầng 1).

Vào: nguon/law/registry.json (chọn tay) · found.json (bot dò) · state.json (tải) · parsed/<id>.json (phân tích) · kcb.json · watch.json
Ra : data/law.js        window.MW_LAW = {built, topics, docs[], kcb[], recent[]}  (danh sách, trạng thái hiệu lực, quan hệ hai chiều)
     data/law/<id>.js   window.MW_LAWDOC[id] = {tree, bases, defs, facts, tags, eff, amend, appx, amby}  (tải khi mở văn bản)
     data/law-arts.js   window.MW_LAWARTS = [[id, số điều, tên điều, thẻ]]  (tìm theo điều luật)
     nguon/law/changes.json  nhật ký thay đổi (văn bản mới, file đổi, trạng thái đổi)
Trạng thái tự tính theo ngày dựng: chưa có hiệu lực · đang áp dụng · đã sửa đổi · hết hiệu lực (một phần / toàn bộ) do văn bản nào.
"""
import json, os, re, sys, time
from common import ROOT, LAW, jload, jsave, nrm

TODAY = os.environ.get('LAW_TODAY') or time.strftime('%Y-%m-%d')
DATA = os.path.join(ROOT, 'data'); DOCD = os.path.join(DATA, 'law')
REPO = 'ManiMedicalHanoi/MMH-Wikipedia'
RELEASE = 'https://github.com/%s/releases/download/law-src/' % REPO


def js(name, obj):
    return 'window.%s=%s;\n' % (name, json.dumps(obj, ensure_ascii=False, separators=(',', ':')))


def main():
    W = jload(os.path.join(LAW, 'watch.json'))
    reg = (jload(os.path.join(LAW, 'registry.json'), {}) or {}).get('docs', {})
    found = jload(os.path.join(LAW, 'found.json'), {}) or {}
    state = jload(os.path.join(LAW, 'state.json'), {}) or {}
    kcb = jload(os.path.join(LAW, 'kcb.json'), {}) or {}
    P = {}
    pdir = os.path.join(LAW, 'parsed')
    if os.path.isdir(pdir):
        for f in os.listdir(pdir):
            if f.endswith('.json'): P[f[:-5]] = jload(os.path.join(pdir, f))

    # 1. Hợp nhất danh sách: văn bản bot tìm (core, far) + sổ chọn tay (ưu tiên)
    D = {}
    for i, r in found.items():
        if r.get('level') not in ('core', 'far'): continue
        D[i] = {'id': i, 'code': r['code'], 'type': r.get('type', ''), 'org': r.get('org', ''), 'date': r.get('date', ''), 'title': r.get('title', ''),
                'topics': r.get('topics', []), 'level': r['level'], 'url': r.get('url', ''), 'files': r.get('files', []), 'signer': r.get('signer', ''),
                'first': r.get('first', '')}
    for i, r in reg.items():
        d = D.setdefault(i, {'id': i, 'level': 'core', 'files': [], 'first': ''})
        for k in ('code', 'type', 'org', 'date', 'title', 'note', 'note_html', 'ck', 'status_note', 'effective', 'date_note', 'consolidates', 'local'):
            if r.get(k): d[k] = r[k]
        if r.get('topics'): d['topics'] = list(r['topics']) + [x for x in d.get('topics', []) if x not in r['topics']]
        d['reg'] = 1
    known = set(D)
    code2id = {nrm(d['code']).replace(' ', ''): i for i, d in D.items() if d.get('code')}

    # tên luật ⇒ id (chọn văn bản cùng tên ban hành gần nhất trước ngày văn bản dẫn chiếu)
    named = {}
    for i, d in D.items():
        t = d.get('title', '')
        if d.get('type') == 'Luật' and re.match(r'^Luật [A-ZĐ]', t) and not re.search(r'sửa đổi|Sửa đổi', t):
            named.setdefault(nrm(t), []).append((d['date'], i))

    def by_name(name, before):
        L = sorted(named.get(nrm(name), []))
        L2 = [x for x in L if not before or x[0] <= before]
        return (L2 or L or [(None, None)])[-1][1]

    def target(r, src_date):
        if r.get('to') in known: return r['to']
        c = nrm(r.get('code', '')).replace(' ', '')
        if c in code2id: return code2id[c]
        if r.get('name'): return by_name(r['name'], src_date)
        # số hiệu đọc sai đuôi (OCR: 57/2024/QH59): cùng số + năm + 2 chữ đầu loại ⇒ nếu chỉ có 1 văn bản thì nhận
        m = re.match(r'^(\d+)-(\d{4})-(.+)$', r.get('to') or '')
        if m:   # chỉ khác chữ số trong đuôi (OCR "QH59" ⇒ QH15): đuôi bỏ số phải trùng
            sk = re.sub(r'\d', '', m.group(3))
            cand = [i for i in known if i.startswith('%s-%s-' % (m.group(1), m.group(2))) and re.sub(r'\d', '', i.split('-', 2)[2]) == sk]
            if len(cand) == 1: return cand[0]
        return None

    # thứ bậc hiệu lực pháp lý: văn bản cấp dưới không thể sửa đổi / thay thế / làm hết hiệu lực văn bản cấp trên
    def level(i_or_code):
        c = nrm(D[i_or_code]['code'] if i_or_code in D else i_or_code).replace(' ', '')
        if re.search(r'/qh\d*$|ubtvqh', c): return 0
        if re.search(r'nd-cp$|nq-cp$', c): return 1
        if re.search(r'qd-ttg$', c): return 2
        if re.search(r'/tt|ttlt', c): return 3
        return 4

    # 2. Quan hệ (xuôi + ngược)
    REL = {i: {} for i in D}; INV = {i: {} for i in D}; AMBY = {}
    for i, p in P.items():
        if i not in D: continue
        src_date = D[i].get('date', '')
        for r in p.get('rel', []):
            to = target(r, src_date)
            t = r['t']
            if to and t in ('sua', 'thay', 'het', 'baibo') and D[i].get('type') != 'Văn bản hợp nhất':
                if level(i) > level(to): continue   # lỗi đọc: cấp dưới không sửa / bãi bỏ được cấp trên
                if level(i) == level(to) == 3 and 'ttlt' not in i and 'ttlt' not in to and i.split('-', 3)[-1] != to.split('-', 3)[-1]:
                    continue   # thông tư bộ này không sửa / bãi bỏ thông tư bộ khác
            if not to or to == i:
                if t != 'dan' and r.get('code'):  # văn bản ngoài danh sách: giữ số hiệu để hiện chữ
                    REL[i].setdefault(t, [])
                    if r['code'] not in REL[i][t]: REL[i][t].append(r['code'])
                continue
            L = REL[i].setdefault(t, [])
            item = to if not r.get('part') else to + '#p'
            if item not in L and to not in L: L.append(item)
            if to in INV:
                IL = INV[to].setdefault(t, [])
                if i not in IL: IL.append(i if not r.get('part') else i + '#p')
        for a in p.get('amend', []):
            to = a.get('doc') if a.get('doc') in known else (by_name(a['name'], src_date) if a.get('name') else None)
            if not to and not a.get('doc') and not a.get('name'):
                # điều "Sửa đổi … của Luật X" không ghi số ⇒ lấy văn bản bị sửa duy nhất trong trích yếu
                s = [x for x in REL[i].get('sua', []) if x in known]
                to = s[0] if len(s) == 1 else None
            if not to: continue
            for dn in a.get('dieu', []) or ['*']:
                AMBY.setdefault(to, {}).setdefault(dn, []).append([i, a['at'], a['op']])
    for i, d in D.items():
        for t, L in INV[i].items():
            pass
    # văn bản hợp nhất
    for i, d in D.items():
        for c in d.get('consolidates', []):
            to = code2id.get(nrm(c).replace(' ', ''))
            if to and to in INV: INV[to].setdefault('hopnhat', []).append(i)

    # 3. Hiệu lực + trạng thái
    def eff_of(i):
        d = D[i]
        if d.get('effective'): return d['effective']
        p = P.get(i)
        if p and p.get('eff'):
            ds = [e['d'] for e in p['eff'] if e.get('d')]
            whole = [e['d'] for e in p['eff'] if e.get('d') and re.search(r'(Luật|Nghị định|Thông tư|Quyết định|Nghị quyết|Văn bản) này', e.get('x', ''))]
            if whole: return min(whole)
            if ds: return min(ds)
        return ''

    for i, d in D.items():
        d['eff'] = eff_of(i)
    status_rank = {'bad': 0, 'warn': 1, 'ok': 2}
    for i, d in D.items():
        st = None
        killers = []
        for t in ('thay', 'het', 'baibo'):
            for x in INV[i].get(t, []):
                part = x.endswith('#p'); j = x[:-2] if part else x
                if j in D: killers.append((D[j].get('eff') or D[j].get('date') or '', j, t, part))
        full = [k for k in killers if not k[3]]
        if d.get('type') == 'Văn bản hợp nhất':
            st = ('ref', 'Văn bản hợp nhất')
        elif full:
            k = sorted(full)[0]
            if k[0] and k[0] > TODAY: st = ('warn', 'Hết hiệu lực từ ' + k[0])
            else: st = ('bad', 'Hết hiệu lực')
            d['killed_by'] = k[1]
        elif d['eff'] and d['eff'] > TODAY:
            st = ('warn', 'Chưa có hiệu lực · áp dụng từ ' + d['eff'])
        elif killers:
            st = ('ok', 'Đang áp dụng · một phần đã hết hiệu lực')
        elif AMBY.get(i) or INV[i].get('sua'):
            st = ('ok', 'Đang áp dụng · đã được sửa đổi')
        elif d['eff']:
            st = ('ok', 'Đang áp dụng')
        elif P.get(i):
            st = ('ok', 'Đang áp dụng · chưa đọc được ngày hiệu lực')
        else:
            st = ('na', 'Chưa tải nội dung')
        if d.get('status_note') and st[0] != 'bad':
            st = ('ref' if d['status_note'] in ('Tham chiếu', 'Tham khảo') else 'warn' if 'Áp dụng từ' in d['status_note'] else 'bad' if 'Hết' in d['status_note'] else st[0], d['status_note'])
        d['st'] = list(st)

    # 4. Ghi file chi tiết + chỉ mục điều
    os.makedirs(DOCD, exist_ok=True)
    arts = []
    keep = set()
    for i, p in P.items():
        if i not in D: continue
        out = {k: p.get(k) for k in ('head', 'bases', 'tree', 'defs', 'facts', 'tags', 'eff', 'amend', 'appx', 'stats')}
        out['amby'] = AMBY.get(i, {})
        out['rel'] = [r for r in p.get('rel', []) if r['t'] != 'dan']
        dan = {}
        for r in p.get('rel', []):
            if r['t'] != 'dan': continue
            to = target(r, D[i].get('date', ''))
            dan.setdefault(r['at'], [])
            v = to if to else r['code']
            if v not in dan[r['at']]: dan[r['at']].append(v)
        out['dan'] = dan
        fn = os.path.join(DOCD, i + '.js'); keep.add(i + '.js')
        open(fn, 'w', encoding='utf-8').write('(window.MW_LAWDOC=window.MW_LAWDOC||{})[%s]=%s;\n' % (json.dumps(i), json.dumps(out, ensure_ascii=False, separators=(',', ':'))))

        def walk(n):
            for c in n:
                if c['k'] == 'dieu': arts.append([i, c['n'], c['t'][:160], (p.get('tags') or {}).get(c['n'], [])])
                walk(c.get('c', []))
        walk(p.get('tree', []))
    for f in os.listdir(DOCD):
        if f.endswith('.js') and f not in keep: os.remove(os.path.join(DOCD, f))

    # 5. Danh sách gọn cho app
    docs = []
    for i, d in sorted(D.items(), key=lambda kv: (kv[1].get('date') or '', kv[0]), reverse=True):
        s = state.get(i, {}); p = P.get(i)
        files = d.get('files', [])
        raw = ''
        if s.get('src') == 'web' and s.get('ext'): raw = RELEASE + i + '.' + s['ext']
        elif d.get('local'): raw = 'nguon/raw/' + d['local']
        o = {k: d[k] for k in ('id', 'code', 'type', 'org', 'date', 'title', 'topics', 'level', 'eff', 'st', 'first') if d.get(k)}
        for k in ('note', 'note_html', 'ck', 'signer', 'date_note', 'killed_by', 'reg'):
            if d.get(k): o[k] = d[k]
        if d.get('url'): o['url'] = d['url']
        off = [f for f in files if f.startswith('http')]
        if s.get('url'): off = [s['url']] + [f for f in off if f != s['url']]
        if off: o['file'] = off[0]
        if raw: o['raw'] = raw
        if p:
            o['has'] = 1; o['n'] = [p['stats']['dieu'], p['stats']['khoan']]
            if s.get('ocr'): o['ocr'] = s['ocr']
            if p.get('defs'): o['nd'] = len(p['defs'])
        rel = {t: L for t, L in REL[i].items() if t != 'dan' and L}
        inv = {t: L for t, L in INV[i].items() if L}
        if rel: o['rel'] = rel
        if inv: o['inv'] = inv
        if AMBY.get(i): o['nam'] = sum(len(v) for v in AMBY[i].values())
        docs.append(o)
    first_cut = time.strftime('%Y-%m-%d', time.localtime(time.mktime(time.strptime(TODAY, '%Y-%m-%d')) - 30 * 86400))
    recent = [o['id'] for o in docs if o.get('first', '') >= first_cut and o.get('date', '') and o['date'] >= time.strftime('%Y-%m-%d', time.localtime(time.mktime(time.strptime(o['first'], '%Y-%m-%d')) - 75 * 86400))]
    kl = sorted(({'t': v['title'], 'u': u, 'first': v.get('first', ''), 'seen': v.get('seen', '')} for u, v in kcb.items()), key=lambda x: x['first'], reverse=True)[:40]
    topics = {k: v['name'] for k, v in W['topics'].items()}
    meta = {'built': TODAY, 'topics': topics, 'docs': docs, 'recent': recent, 'kcb': kl,
            'stat': {'docs': len(docs), 'parsed': sum(1 for o in docs if o.get('has')), 'ocr': sum(1 for o in docs if o.get('ocr')), 'core': sum(1 for o in docs if o.get('level') == 'core')}}
    os.makedirs(DATA, exist_ok=True)
    open(os.path.join(DATA, 'law.js'), 'w', encoding='utf-8').write(js('MW_LAW', meta))
    open(os.path.join(DATA, 'law-arts.js'), 'w', encoding='utf-8').write(js('MW_LAWARTS', arts))

    # 6. Nhật ký thay đổi (trạng thái, văn bản mới)
    CP = os.path.join(LAW, 'changes.json')
    ch = jload(CP, {'last': {}, 'log': []}) or {'last': {}, 'log': []}
    last = ch.get('last', {})
    for o in docs:
        prev = last.get(o['id'])
        cur = o['st'][1]
        if prev is None and last:
            ch['log'].append({'d': TODAY, 'id': o['id'], 'k': 'moi', 'x': 'Văn bản mới: ' + o.get('code', '') + ' — ' + o.get('title', '')[:120]})
        elif prev is not None and prev != cur:
            ch['log'].append({'d': TODAY, 'id': o['id'], 'k': 'st', 'x': '%s: %s ⇒ %s' % (o.get('code', ''), prev, cur)})
        last[o['id']] = cur
    for i, s in state.items():
        if s.get('changed') and s.get('at', '')[:10] == TODAY and i in D:
            ch['log'].append({'d': TODAY, 'id': i, 'k': 'file', 'x': 'File văn bản trên cổng thông tin đã thay đổi: ' + D[i].get('code', '')})
    ch['last'] = last; ch['log'] = ch['log'][-400:]
    jsave(CP, ch)
    print('law.js: %d văn bản (%d chọn tay) · %d có phân tích · %d điều trong chỉ mục · %d mới 30 ngày' % (
        len(docs), sum(1 for o in docs if o.get('reg')), meta['stat']['parsed'], len(arts), len(recent)))


if __name__ == '__main__':
    main()
