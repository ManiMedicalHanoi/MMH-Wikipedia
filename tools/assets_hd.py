"""Ảnh sản phẩm MANI độ phân giải cao (≤ 2400 px, đủ nét cho màn 4K) trích từ catalogue PDF trong MMH Library.
Bước 1 (ngoài repo): pdfimages -png -f <trang> -l <trang> <catalogue.pdf> <thư mục>/p<trang>  ⇒ ảnh + lớp mặt nạ (smask) liền sau.
Bước 2: python3 -I tools/assets_hd.py <thư mục chứa các thư mục số> ⇒ img/p/<tên>.webp + img/p/_hd.json (kích thước, mũi dụng cụ, hướng mũi).
Bảng HD: tên ⇒ (thư mục/ảnh, kiểu: 'a' = ghép mặt nạ, 'w' = tách nền trắng, 'k' = giữ, cách đo mũi: 'dl' dưới-trái · 'l' trái · 'b' dưới · None)."""
import sys, os, json, math
from PIL import Image
import numpy as np
Image.MAX_IMAGE_PIXELS = None
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HD = {
  # dao nhãn khoa (catalogue dao MMH 11/2025): ảnh góc 3D, nền trong suốt
  'p-msl': ('8/p1-112', 'a', 'dl'), 'p-msp': ('8/p1-110', 'a', 'dl'), 'p-mst': ('8/p1-114', 'a', 'dl'), 'p-mcu': ('8/p1-108', 'a', 'dl'),
  'p-mgl': ('8/p1-118', 'a', 'l'), 'p-mvr': ('8/p1-120', 'a', 'l'), 'p-msl-full': ('8/p1-002', 'a', 'dl'),
  'hd-fan': ('9/p1-001', 'k', None),
  # kìm vi phẫu (S0038), móc mở vùng bè (S0017)
  'p-forceps': ('14/p1-014', 'a', 'dr'), 'p-forceps-side': ('14/p1-008', 'a', 'l'),
  'p-hook': ('13/p1-003', 'w', 'dl'), 'hook-gonio': ('13/p2-004', 'k', None),
  # minh họa lợi ích (v2.1): chuỗi đầu kìm khép dần, 3 dạng đầu kìm, ảnh đo độ võng, đầu móc nhìn nghiêng
  'f-jaw0': ('14/p2-032', 'a', 'l'), 'f-jaw1': ('14/p2-034', 'a', 'l'), 'f-jaw2': ('14/p2-036', 'a', 'l'), 'f-jaw3': ('14/p2-038', 'a', 'l'),
  'f-tip-rd': ('14/p2-000', 'a', 'l'), 'f-tip-sq': ('14/p2-002', 'a', 'l'), 'f-tip-il': ('14/p2-004', 'a', 'l'),
  'f-defl-s': ('14/p2-021', 'k', None), 'f-defl-n': ('14/p2-022', 'k', None),
  'hk-side': ('13/p2-007', 'w', 'l'), 'hk-3d': ('13/p2-010', 'w', 'l'), 'hook-gonio2': ('13/p2-005', 'k', None),
  # nha khoa (General Dental Catalog 2026)
  'p-kfile': ('1/p7-000', 'a', 'u'), 'p-dfinder': ('1/p7-011', 'a', 'u'),
  'p-jizai': ('2/p1-005', 'a', 'l'), 'p-jizai2': ('2/p1-020', 'a', 'l'),
}
def load(stem, mode):
    d, n = stem.split('/'); base, idx = n.split('-'); f = os.path.join(SRC, d, n + '.png')
    im = Image.open(f)
    if mode == 'a':
        sm = os.path.join(SRC, d, '%s-%03d.png' % (base, int(idx) + 1))
        m = Image.open(sm)
        if m.mode != 'L' or m.size != im.size: raise SystemExit('không có mặt nạ cho ' + stem)
        im = im.convert('RGB'); im.putalpha(m)
    elif mode == 'w':
        from assets import cut_white
        im = cut_white(im.convert('RGB'))
    else:
        im = im.convert('RGB')
    return im
def tip_of(im, how):
    a = np.array(im.split()[3]) > 60; ys, xs = np.nonzero(a)
    if not len(xs): return None
    if how == 'dl': s = ys - xs
    elif how == 'dr': s = ys + xs
    elif how == 'l': s = -xs
    elif how == 'u': s = -ys
    else: s = ys
    i = int(np.argmax(s)); tx, ty = int(xs[i]), int(ys[i])
    cx, cy = xs.mean(), ys.mean()
    ang = math.degrees(math.atan2(ty - cy, tx - cx))  # hướng từ thân tới mũi
    return [round(tx / im.width, 4), round(ty / im.height, 4), round(ang, 1)]
meta = {}
for name, (stem, mode, how) in HD.items():
    try: im = load(stem, mode)
    except Exception as e: print('LỖI', name, e); continue
    if im.mode == 'RGBA':
        bb = im.split()[3].point(lambda v: 255 if v > 10 else 0).getbbox()
        if bb: im = im.crop((max(0, bb[0] - 8), max(0, bb[1] - 8), min(im.width, bb[2] + 8), min(im.height, bb[3] + 8)))
    mx = 2400
    if max(im.size) > mx:
        r = mx / max(im.size); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    tip = tip_of(im, how) if (how and im.mode == 'RGBA') else None
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=90, method=6)
    meta[name] = {'w': im.width, 'h': im.height, 'tip': tip}
    print(name, im.size, im.mode, tip, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
json.dump(meta, open(os.path.join(OUT, '_hd.json'), 'w'))
