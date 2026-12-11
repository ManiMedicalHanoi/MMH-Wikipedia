"""Ảnh in ấn độ phân giải cao (nền trong suốt) trong MMH Library ⇒ img/p (v2.1: kìm vi phẫu cho minh họa cắt dịch kính, bóc màng).
Chạy: python3 -I tools/assets_print.py <thư mục mmh-library> ⇒ img/p/<tên>.webp + img/p/_print.json (kích thước, mũi dụng cụ)."""
import sys, os, json, math
from PIL import Image
import numpy as np
Image.MAX_IMAGE_PIXELS = None
LIB = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
P = 'Ophthalmic product/Micro Forceps pictures/print/'
LIST = {  # tên ⇒ (tệp, cạnh dài tối đa, cách đo mũi)
  'fp-full': (P + 'forceps.png', 3600, 'l'),
  'fp-open': (P + 'tip-open.png', 2400, 'l'),
  'fp-tip-rd': (P + 'tip-round.png', 1400, 'l'), 'fp-tip-sq': (P + 'tip-square.png', 1400, 'l'), 'fp-tip-il': (P + 'tip-ilm.png', 1400, 'l'),
  'fp-grip-w': (P + 'grip-wide.png', 1200, 'l'), 'fp-grip-s': (P + 'grip-slim.png', 1200, 'l'),
}
def tip_of(im, how):
    a = np.array(im.split()[3]) > 60; ys, xs = np.nonzero(a)
    i = int(np.argmax(-xs if how == 'l' else ys)); tx, ty = int(xs[i]), int(ys[i]); cx, cy = xs.mean(), ys.mean()
    return [round(tx / im.width, 4), round(ty / im.height, 4), round(math.degrees(math.atan2(ty - cy, tx - cx)), 1)]
meta = {}
for name, (f, mx, how) in LIST.items():
    im = Image.open(os.path.join(LIB, f)).convert('RGBA')
    bb = im.split()[3].point(lambda v: 255 if v > 10 else 0).getbbox(); im = im.crop((max(0, bb[0] - 8), max(0, bb[1] - 8), min(im.width, bb[2] + 8), min(im.height, bb[3] + 8)))
    if max(im.size) > mx: r = mx / max(im.size); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=90, method=6)
    meta[name] = {'w': im.width, 'h': im.height, 'tip': tip_of(im, how)}
    print(name, im.size, meta[name]['tip'], os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
json.dump(meta, open(os.path.join(OUT, '_print.json'), 'w'), ensure_ascii=False, indent=0)
