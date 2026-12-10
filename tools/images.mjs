// Готовит фото из папки клиента для каталога: webp в нескольких ширинах.
// Запуск из папки tools: npm run images
// Результат: ../site/catalog/img/*.webp и .cache/images.json (размеры для сборки).
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { localSources } from './sources.mjs';
import { slugify } from './translit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'site/catalog/img');
const cacheFile = path.join(here, '.cache/images.json');

const WIDTHS = [480, 960, 1600, 2400];
const ZOOM = 3200; // только для крупных исходников мозаики и лака

await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(path.dirname(cacheFile), { recursive: true });

const manifest = {};
for (const src of localSources) {
  const key = src.slug ?? slugify(src.title);
  manifest[key] = [];
  for (const [i, rel] of src.files.entries()) {
    const file = path.join(root, rel);
    const img = sharp(file, { limitInputPixels: false }).rotate();
    const meta = await img.metadata();
    // EXIF-поворот: при orientation 5–8 стороны меняются местами
    const swap = (meta.orientation ?? 1) >= 5;
    const W = swap ? meta.height : meta.width;
    const H = swap ? meta.width : meta.height;
    const widths = WIDTHS.filter((w) => w <= W);
    // Самая крупная версия — для увеличения: полная ширина исходника, но не больше ZOOM
    const top = Math.min(W, ZOOM);
    if (!widths.length || top > widths.at(-1) * 1.1) widths.push(top);
    const files = {};
    for (const w of widths) {
      const name = `${key}-${i + 1}-${w}.webp`;
      const out = path.join(outDir, name);
      files[w] = `/catalog/img/${name}`;
      try {
        await fs.access(out);
        continue;
      } catch {}
      await sharp(file, { limitInputPixels: false })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w >= 2400 ? 82 : 78, effort: 5 })
        .toFile(out);
    }
    manifest[key].push({ w: W, h: H, files });
    console.log(key, i + 1, `${W}×${H}`, widths.join(','));
  }
}
await fs.writeFile(cacheFile, JSON.stringify(manifest, null, 1));
console.log('готово:', Object.keys(manifest).length, 'работ');
