// Фото новых работ для лент главной (без рамы, как остальные на главной) → webp в нескольких ширинах.
// Запуск из папки tools: node home-photos.mjs. Нужна папка клиента (HOME_PHOTOS в content.mjs).
// Результат: ../site/_astro/extra/*.webp и home-photos.json (размеры для patch-home.mjs, коммитится).
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOME_ADD, HOME_PHOTOS } from './content.mjs';
import { slugify } from './translit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '../site/_astro/extra');
const WIDTHS = [320, 480, 640, 960, 1280, 1600];
await fs.mkdir(outDir, { recursive: true });

const manifest = {};
for (const add of HOME_ADD) {
  const src = path.join(here, '..', HOME_PHOTOS, add.photo);
  // прозрачные поля по краям фото обрезаем, чтобы мозаика стояла в ленте вровень с соседями
  const base = sharp(src).trim({ threshold: 1 });
  const buf = await base.png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const slug = slugify(add.title);
  const files = {};
  for (const w of WIDTHS.filter((w) => w <= width)) {
    const name = `${slug}-${w}.webp`;
    await sharp(buf).resize({ width: w }).webp({ quality: 82 }).toFile(path.join(outDir, name));
    files[w] = `/_astro/extra/${name}`;
  }
  manifest[add.title] = { w: width, h: height, files };
  console.log(add.title, `${width}×${height}`, Object.keys(files).join(' '));
}
await fs.writeFile(path.join(here, 'home-photos.json'), JSON.stringify(manifest, null, 1));
