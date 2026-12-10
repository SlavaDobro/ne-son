# Чистка вырезок: убирает мелкие оторванные пятна (крошки фона) и заново обрезает по объекту.
# Запуск из папки tools: python cutclean.py  (после cutout.py, перед node cutouts.mjs)
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

sys.stdout.reconfigure(encoding='utf-8')
for f in sorted((Path(__file__).parent / '.cache' / 'cut').glob('*.png')):
    im = Image.open(f)
    a = np.array(im)
    mask = a[..., 3] > 10
    lab, n = ndimage.label(mask)
    if n <= 1:
        continue
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    keep = sizes >= sizes.max() * 0.015
    drop = ~keep[lab - 1] & mask
    if not drop.any():
        continue
    a[drop, 3] = 0
    ys, xs = np.nonzero(a[..., 3] > 10)
    pad = round(max(xs.max() - xs.min(), ys.max() - ys.min()) * 0.03)
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(a.shape[1], xs.max() + pad + 1), min(a.shape[0], ys.max() + pad + 1))
    out = Image.fromarray(a).crop(box)
    print(f.name, 'убрано пятен:', int((~keep).sum()), im.size, '→', out.size)
    out.save(f)
