"""Đầu Kìm vi phẫu MANI đóng / mở trong buồng dịch kính ⇒ img/p/kv-open.webp, kv-shut.webp (+ mũi trong _hd.json).
Nguồn: ảnh chụp đầu kìm trong catalogue Kìm vi phẫu MANI S0038 (VN), trang 2 (mục "Định vị chính xác"):
  pdfimages -png -f 1 -l 2 "<mmh-library>/Ophthalmic product/Micro Forceps document/Kìm vi phẫu MANI - Catalogue S0038 (VN).pdf" <thư mục>/c
  ⇒ c-025.png (+ c-026 smask) = đầu kìm mở, c-027.png (+ c-028) = đầu kìm đóng (ống thân kìm đã tịnh tiến ra trước).
Thân kìm kéo dài bằng cách lặp đúng đoạn ống thép cuối ảnh (không vẽ thêm). Mốc "mũi" = điểm kẹp (giữa 2 đầu ngàm khi mở, mũi khi đóng) ⇒ 2 ảnh trùng mốc,
nên khi đổi ảnh đóng / mở, đầu kìm đứng yên còn ống thân kìm tiến ra — đúng cơ chế trong catalogue.
Dùng: python3 tools/assets_kv.py <thư mục chứa c-025.png …>"""
import sys, os, json
from PIL import Image
S = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
EXT = 2300
def build(img, mask, tip, out):
    im = Image.open(os.path.join(S, img)).convert('RGB'); al = Image.open(os.path.join(S, mask)).convert('L'); im.putalpha(al)
    W, H = im.size; seg = im.crop((W - 24, 0, W, H)); c = Image.new('RGBA', (W + EXT, H), (0, 0, 0, 0)); c.paste(im, (0, 0))
    for x in range(W, W + EXT, 24): c.paste(seg, (x, 0))
    bb = c.getbbox(); c = c.crop((0, bb[1] - 6, c.width, bb[3] + 6)); oy = bb[1] - 6
    c.save(os.path.join(D, out + '.webp'), quality=92, method=6)
    return {'w': c.width, 'h': c.height, 'tip': [round(tip[0] / c.width, 4), round((tip[1] - oy) / c.height, 4), 180]}
hd = json.load(open(os.path.join(D, '_hd.json'))) if os.path.exists(os.path.join(D, '_hd.json')) else {}
hd['kv-open'] = build('c-025.png', 'c-026.png', (48, 134), 'kv-open')
hd['kv-shut'] = build('c-027.png', 'c-028.png', (83, 135.5), 'kv-shut')
json.dump(hd, open(os.path.join(D, '_hd.json'), 'w'), ensure_ascii=False)
print(hd['kv-open'], hd['kv-shut'])
