"""Gộp kích thước ảnh + vị trí mũi dụng cụ ⇒ img/p/meta.js (window.IMGMETA). Chạy sau assets.py / assets_hd.py."""
import json, os, glob
from PIL import Image
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
hd = json.load(open(os.path.join(D, '_hd.json'))) if os.path.exists(os.path.join(D, '_hd.json')) else {}
pr = json.load(open(os.path.join(D, '_print.json'))) if os.path.exists(os.path.join(D, '_print.json')) else {}
hd.update(pr)
TIP = {  # ảnh nằm ngang mũi bên trái / dọc mũi ở dưới (đo tự động theo cách ghi)
}
out = {}
for f in sorted(glob.glob(os.path.join(D, '*.webp'))):
    k = os.path.basename(f)[:-5]
    if k in hd: out[k] = hd[k]; continue
    im = Image.open(f); m = {'w': im.width, 'h': im.height}
    if im.mode == 'RGBA' and (k.startswith(('t-', 'b-', 'k-', 'd-', 's-'))):
        a = np.array(im.split()[3]) > 60; ys, xs = np.nonzero(a)
        if len(xs):
            if im.height > im.width * 1.5:   # dọc: mũi ở dưới (mũi khoan), trâm tay mũi ở trên
                i = int(np.argmax(ys)) if not k.startswith(('t-kfile', 't-dfinder')) else int(np.argmin(ys))
            else: i = int(np.argmin(xs))
            tx, ty = int(xs[i]), int(ys[i]); import math
            m['tip'] = [round(tx / im.width, 4), round(ty / im.height, 4), round(math.degrees(math.atan2(ty - ys.mean(), tx - xs.mean())), 1)]
    out[k] = m
open(os.path.join(D, 'meta.js'), 'w').write('/* Tự sinh bởi tools/img_meta.py */\nwindow.IMGMETA=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out))
