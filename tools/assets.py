"""Ảnh sản phẩm MANI thật cho phần minh họa (v2.0).
Chạy: python3 -I tools/assets.py <đường dẫn kho mmh-library>
Nguồn: ảnh catalogue / ảnh sản phẩm trong MMH Library (bản đã công khai trên wiki mmh-library ưu tiên).
- mode 'cut'  : nền trắng ⇒ trong suốt (loang từ mép ảnh, không ăn vào phần trắng của sản phẩm)
- mode 'keep' : giữ nguyên (ảnh nền trắng dùng ở thẻ sản phẩm)
- crop        : [x0,y0,x1,y1] theo tỉ lệ 0..1
- rot         : xoay (độ, ngược chiều kim đồng hồ) trước khi cắt viền thừa
"""
import sys, os, json
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
LIB = sys.argv[1] if len(sys.argv) > 1 else '../mmh-library'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'p')
W = 'wiki/public/img/'
OP = 'Ophthalmic product/'
DP = 'Dental product/'
MG = 'MMG product/Product pictures/'
A = [
  # --- dao nhãn khoa: dao nguyên cây (RGBA sẵn) + lưỡi phóng to (cắt nền)
  *[(f'k-{k}', W + f'dao/{k}-knife.webp', 'keep', None, 0, 1600) for k in ['msl','msl-sh','msl-ab','msl-sk','msp','mst','mcu','mcb','mgl','mvr','mrs','mdp','mlr']],
  *[(f'b-{k}', W + f'dao/{k}-blade.webp', 'cut', None, 0, 900) for k in ['msl','msl-ab','msp','mst','mcu','mcb','mgl','mvr','mrs','mdp','mlr']],
  ('tech-bevel', W + 'dao/bevel.webp', 'keep', None, 0, 700),
  ('tech-edge', W + 'dao/edge.webp', 'keep', None, 0, 700),
  ('tech-ng-front', W + 'dao/nonglare-front.webp', 'keep', None, 0, 700),
  ('tech-ng-back', W + 'dao/nonglare-back.webp', 'keep', None, 0, 700),
  ('tech-steel', W + 'dao/steel.webp', 'keep', None, 0, 700),
  ('knife-fan', W + 'dao/fan.webp', 'keep', None, 0, 1000),
  ('knife-msl-w', W + 'dao/msl.webp', 'keep', None, 0, 1100),
  # --- trocar, kìm, móc
  ('t-trocar', OP + 'Trocar Kit pictures/Trocar kit.webp', 'cut', [0.05, 0.3, 0.92, 0.7], 0, 1200),
  ('trocar-3', OP + 'Trocar Kit pictures/Trocar 3.webp', 'keep', None, 0, 900),
  ('trocar-use', OP + 'Trocar Kit pictures/Trocar 4 - how to use.webp', 'keep', None, 0, 900),
  ('t-forceps', OP + 'Micro Forceps pictures/print/forceps.png', 'keep', None, 0, 1800),
  ('forceps-tips', W + 'nhan-khoa/forceps-cat-tips.webp', 'keep', None, 0, 1000),
  ('forceps-sleeve', W + 'nhan-khoa/forceps-cat-sleeve.webp', 'keep', None, 0, 1000),
  ('forceps-wide', W + 'nhan-khoa/forceps-wide.webp', 'keep', None, 0, 1000),
  ('forceps-slim', W + 'nhan-khoa/forceps-slim.webp', 'keep', None, 0, 1000),
  ('t-hook', W + 'nhan-khoa/hook-product.webp', 'cut', [0.0, 0.35, 1.0, 0.65], 0, 1200),
  ('hook-tip', W + 'nhan-khoa/hook-tip.webp', 'keep', None, 0, 900),
  ('hook-curve', W + 'nhan-khoa/hook-cat-curve.webp', 'keep', None, 0, 900),
  ('hook-width', W + 'nhan-khoa/hook-cat-width.webp', 'keep', None, 0, 900),
  # --- chỉ khâu nhãn khoa
  ('s-nylon', W + 'chi/p-nylon.webp', 'cut', None, 0, 900),
  ('s-silk', W + 'chi/p-silk.webp', 'cut', None, 0, 900),
  ('s-pp', W + 'chi/p-pp.webp', 'cut', None, 0, 900),
  ('s-pga', W + 'chi/p-pga.webp', 'cut', None, 0, 900),
  ('chi-grind', W + 'chi/grind.webp', 'keep', None, 0, 800),
  ('chi-structure', W + 'chi/needle-structure.webp', 'keep', None, 0, 1100),
  ('chi-steel', W + 'chi/steel.webp', 'keep', None, 0, 800),
  ('chi-sem', W + 'chi/sem-rect-body.webp', 'keep', None, 0, 800),
  # --- nha khoa: mũi khoan kim cương (RGBA từng mã), JIZAI, trâm tay, carbide, chỉ
  *[(f'd-{k}', W + f'dia/ea-bur-{k}.webp', 'keep', None, 0, 1200) for k in ['EA-10','EA-L10','EA-13','EA-40']],
  *[(f'd-b{i}', DP + 'Dia Burs pictures/Dia Burs 2.webp', 'cut', [x0, 0.0, x1, 1.0], 0, 900) for i, (x0, x1) in enumerate([(0.29, 0.35), (0.36, 0.43), (0.44, 0.53), (0.54, 0.62), (0.63, 0.69)])],
  ('dia-row', DP + 'Dia Burs pictures/Dia Burs 2.webp', 'keep', None, 0, 1200),
  ('dia-hero', W + 'dia/ea-hero.webp', 'keep', None, 0, 1200),
  ('dia-grit', W + 'dia/photo-grit.webp', 'keep', None, 0, 1100),
  ('t-ipr', W + 'dia/ipr-bur.webp', 'cut', [0.0, 0.0, 0.5, 1.0], 0, 900),
  ('dia-cut', W + 'nha-khoa/diaburs-cut.webp', 'keep', None, 0, 1100),
  ('dia-ea', W + 'nha-khoa/dia-burs-ea.webp', 'keep', None, 0, 900),
  ('t-jizai', DP + 'Jizai pictures/Tách nền từ catalogue/JIZAI 020-04 đứng.png', 'keep', None, 0, 1600),
  ('jizai-fan', DP + 'Jizai pictures/Tách nền từ catalogue/3 trâm xếp quạt.png', 'keep', None, 0, 1200),
  ('jizai-5', W + 'nha-khoa/jizai-5.webp', 'keep', None, 0, 1100),
  ('handfiles', W + 'nha-khoa/handfiles-cut.webp', 'keep', None, 0, 1100),
  ('t-kfile', DP + 'K-Files pictures/Ảnh K files 1.webp', 'cut', [0.62, 0.02, 0.78, 0.98], 0, 1200),
  ('t-dfinder', DP + 'D Finders & Glide Finders pictures/D finders.webp', 'cut', [0.62, 0.02, 0.80, 0.98], 0, 1200),
  ('t-1559', DP + 'Surgical Burs pictures/Selectioning Burs 1559L (Surgical Burs 1559L).webp', 'cut', [0.4, 0.0, 0.6, 1.0], 0, 900),
  ('carbide', DP + 'Carbide Burs pictures/Carbide Burs.webp', 'keep', None, 0, 1000),
  ('t-dsuture', DP + 'Dental Sutures pictures/Dental suture.webp', 'cut', None, 0, 1100),
  ('dsutures', W + 'nha-khoa/sutures.webp', 'keep', None, 0, 1100),
  # --- MMG
  ('mmg-nano', MG + 'Bao bì mới/ManiFill/Overview Page/product_manifill_nano.webp', 'keep', None, 0, 1100),
  ('mmg-bulk', MG + 'Bao bì mới/ManiFill/Overview Page/product_manifill_bulk.webp', 'keep', None, 0, 1100),
  ('mmg-flowv', MG + 'Bao bì mới/ManiFill/Overview Page/product_manifill_flow-v.webp', 'keep', None, 0, 1100),
  ('mmg-hybrid', MG + 'Bao bì mới/ManiFill/Overview Page/product_manifill_hybrid-easy.webp', 'keep', None, 0, 1100),
  ('mmg-bond', MG + 'Bao bì cũ/Bond/Mani Bond - hộp và lọ (dọc).png', 'keep', None, 0, 1000),
  ('mmg-shine', MG + 'Bao bì mới/ManiShine/MANIShine Products.png', 'keep', None, 0, 1200),
  ('mmg-model-comp', MG + 'Models/model_komposite.webp', 'keep', None, 0, 1200),
  ('mmg-model-white', MG + 'Models/model_whitening.webp', 'keep', None, 0, 1200),
  ('mmg-model-bond', MG + 'Models/model_bonding.webp', 'keep', None, 0, 1200),
]

def cut_white(im):
    im = im.convert('RGBA'); a = np.array(im).astype(np.int16)
    h, w = a.shape[:2]
    rgb = a[:, :, :3]; mn = rgb.min(axis=2); mx = rgb.max(axis=2)
    near = (mn >= 232) & ((mx - mn) <= 14)   # gần trắng, ít màu
    # loang từ mép ảnh
    bg = np.zeros((h, w), bool); st = []
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x]: st.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x]: st.append((y, x))
    while st:
        y, x = st.pop()
        if bg[y, x] or not near[y, x]: continue
        bg[y, x] = True
        if y > 0: st.append((y - 1, x))
        if y < h - 1: st.append((y + 1, x))
        if x > 0: st.append((y, x - 1))
        if x < w - 1: st.append((y, x + 1))
    bg = np.array(Image.fromarray((bg * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    al = np.where(bg, 0, 255).astype(np.uint8)
    m = Image.fromarray(al).filter(ImageFilter.GaussianBlur(0.7))
    al2 = np.array(m)
    # mép: pha trộn theo độ trắng để không viền trắng
    edge = (al2 > 0) & (al2 < 255)
    out = a.copy(); out[:, :, 3] = al2
    whiteness = (mn.clip(200, 255) - 200) / 55.0
    out[:, :, 3] = np.where(edge, (al2 * (1 - 0.6 * whiteness)).astype(np.int16), out[:, :, 3])
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA')

def trim(im, pad=6):
    if im.mode != 'RGBA': return im
    bb = im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bb: return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))

def main():
    os.makedirs(OUT, exist_ok=True)
    man = {}
    for name, src, mode, crop, rot, mx in A:
        p = os.path.join(LIB, src)
        if not os.path.exists(p): print('THIẾU', src); continue
        Image.MAX_IMAGE_PIXELS = None
        im = Image.open(p)
        if crop:
            W0, H0 = im.size; im = im.crop((int(crop[0] * W0), int(crop[1] * H0), int(crop[2] * W0), int(crop[3] * H0)))
        if mode == 'cut': im = cut_white(im)
        if rot: im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
        if im.mode == 'RGBA': im = trim(im)
        if max(im.size) > mx:
            r = mx / max(im.size); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA')
        f = os.path.join(OUT, name + '.webp')
        im.save(f, 'WEBP', quality=88, method=6, lossless=False)
        man[name] = [im.width, im.height]
        print(name, im.size, im.mode, os.path.getsize(f) // 1024, 'KB')
    json.dump(man, open(os.path.join(OUT, '_size.json'), 'w'), ensure_ascii=False)


if __name__ == '__main__':
    main()
