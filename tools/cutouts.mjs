// Вырезанные фото предметов (после python cutout.py) → webp с прозрачностью в нескольких ширинах.
// Запуск из папки tools: node cutouts.mjs
// Результат: ../site/catalog/cut/*.webp и .cache/cutouts.json { slug: [{ w, h, files }] }.
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const inDir = path.join(here, '.cache/cut');
const outDir = path.join(here, '../site/catalog/cut');
await fs.mkdir(outDir, { recursive: true });

const WIDTHS = [320, 640, 960, 1400];
const manifest = {};
const names = (await fs.readdir(inDir)).filter((f) => f.endsWith('.png')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
for (const name of names) {
  const [, slug, n] = name.match(/^(.+)-(\d+)\.png$/);
  const file = path.join(inDir, name);
  const { width: W, height: H } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w < W);
  widths.push(Math.min(W, 2000));
  const files = {};
  for (const w of widths) {
    const out = `${slug}-${n}-${w}.webp`;
    files[w] = `/catalog/cut/${out}`;
    try {
      await fs.access(path.join(outDir, out));
      continue;
    } catch {}
    await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90, effort: 5 }).toFile(path.join(outDir, out));
  }
  (manifest[slug] ??= [])[+n - 1] = { w: W, h: H, files };
}
await fs.writeFile(path.join(here, '.cache/cutouts.json'), JSON.stringify(manifest, null, 1));
console.log('вырезано:', Object.keys(manifest).length, 'работ,', names.length, 'фото');
