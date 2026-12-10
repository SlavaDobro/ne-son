# Вырезает фон у фото объёмных работ (камень, шкатулки): серая студия → прозрачность.
# Модель BiRefNet (rembg, birefnet-general). Запуск из папки tools: python cutout.py
# Вход: .cache/items.json (после node build.mjs) и самые крупные webp из ../site.
# Выход: .cache/cut/<slug>-<n>.png — RGBA, обрезано по объекту с небольшим полем.
import json, sys, time
from pathlib import Path
from PIL import Image
from rembg import remove, new_session

sys.stdout.reconfigure(encoding='utf-8')
here = Path(__file__).parent
site = here.parent / 'site'
out = here / '.cache' / 'cut'
out.mkdir(parents=True, exist_ok=True)

OBJECT_DIRS = {'stone', 'boxes'}
items = json.loads((here / '.cache' / 'items.json').read_text(encoding='utf-8'))
jobs = []
for it in items:
    if it['dir'] not in OBJECT_DIRS:
        continue
    for n, img in enumerate(it['images'], 1):
        biggest = max(img['files'], key=lambda w: int(w))
        jobs.append((it['slug'], n, site / img['files'][biggest].lstrip('/')))

session = new_session('birefnet-general')
for k, (slug, n, src) in enumerate(jobs, 1):
    dst = out / f'{slug}-{n}.png'
    if dst.exists():
        continue
    t = time.time()
    im = Image.open(src).convert('RGB')
    cut = remove(im, session=session)
    # обрезка по объекту: поле 3% от большей стороны объекта
    a = cut.getchannel('A').point(lambda v: 255 if v > 10 else 0)
    l, t2, r, b = a.getbbox()
    pad = round(max(r - l, b - t2) * 0.03)
    cut = cut.crop((max(0, l - pad), max(0, t2 - pad), min(cut.width, r + pad), min(cut.height, b + pad)))
    cut.save(dst, optimize=False)
    print(f'[{k}/{len(jobs)}] {slug}-{n} {cut.size} {time.time() - t:.1f}s', flush=True)
print('готово', len(jobs))
