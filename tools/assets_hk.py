"""Đầu Móc mở vùng bè MANI (nhìn nghiêng) cho cảnh kính soi góc ⇒ img/p/hk-g.webp (đầu móc hướng sang trái khi thân móc dựng đứng),
hk-g2.webp (lật đối xứng: đầu móc hướng sang phải) + mốc mũi trong _hd.json.
Nguồn: ảnh đầu móc trong catalogue Móc mở vùng bè MANI S0017 (VN), trang 2 (mục "Dễ quan sát hơn"):
  pdfimages -png -f 2 -l 2 "<mmh-library>/Ophthalmic product/Trabeculotomy Hook document/Móc mở vùng bè MANI - Catalogue S0017 (VN).pdf" <thư mục>/c
  ⇒ c-013.png (694 × 391, nền trắng). Tách nền theo độ trắng; thân móc kéo dài bằng cách lặp đúng đoạn thân cuối ảnh (không vẽ thêm).
Mốc "mũi" = đầu cong của móc (phần nằm trong ống Schlemm khi rạch), hướng mũi gốc 180° (thân móc nằm ngang, đầu móc bên trái).
Dùng: python3 tools/assets_hk.py <thư mục chứa c-013.png>"""
import sys, os, json
from PIL import Image
import numpy as np
S = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
EXT = 1400
im = np.asarray(Image.open(os.path.join(S, 'c-013.png')).convert('RGB')).astype(float)
lum = im.min(axis=2)
a = np.clip((246 - lum) / 26, 0, 1) * 255
rgba = np.dstack([im, a]).astype(np.uint8)
I = Image.fromarray(rgba, 'RGBA')
bb = I.getbbox(); I = I.crop((bb[0] - 4, bb[1] - 4, bb[2], bb[3] + 4)); ox, oy = bb[0] - 4, bb[1] - 4
W, H = I.size
seg = I.crop((W - 16, 0, W, H)); c = Image.new('RGBA', (W + EXT, H), (0, 0, 0, 0)); c.paste(I, (0, 0))
for x in range(W - 16, W + EXT, 16): c.paste(seg, (x, 0))
c = c.crop((0, 0, W + EXT - 16, H))
# đầu cong: điểm thấp nhất của phần cong (bên trái)
A = np.asarray(c.split()[3]) > 120; ys, xs = np.nonzero(A[:, :160])
i = int(np.argmax(ys)); tip = (int(xs[i]), int(ys[i]))
hd = json.load(open(os.path.join(D, '_hd.json'))) if os.path.exists(os.path.join(D, '_hd.json')) else {}
c.save(os.path.join(D, 'hk-g.webp'), quality=92, method=6)
hd['hk-g'] = {'w': c.width, 'h': c.height, 'tip': [round(tip[0] / c.width, 4), round(tip[1] / c.height, 4), 180]}
c2 = c.transpose(Image.FLIP_TOP_BOTTOM); c2.save(os.path.join(D, 'hk-g2.webp'), quality=92, method=6)
hd['hk-g2'] = {'w': c.width, 'h': c.height, 'tip': [round(tip[0] / c.width, 4), round(1 - tip[1] / c.height, 4), 180]}
json.dump(hd, open(os.path.join(D, '_hd.json'), 'w'), ensure_ascii=False)
print(hd['hk-g'], hd['hk-g2'], 'shaft rows', np.nonzero(A[:, -20])[0].min(), np.nonzero(A[:, -20])[0].max())
