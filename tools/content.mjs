// Что галерея просила поменять в составе коллекции. Общее для build.mjs (каталог, страницы работ) и patch-home.mjs (главная).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const norm = (t) => t.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
export const sameWork = (a, b) => a.dir === b.dir && norm(a.title) === norm(b.title);

// Сняты с сайта по просьбе галереи 16.12.2026: «Хан» продан, «Майкл» и «Тамерлан» убрать из мозаики
export const REMOVED = [
  { dir: 'lacquer', title: 'Хан' },
  { dir: 'mosaic', title: 'Майкл' },
  { dir: 'mosaic', title: 'Тамерлан' },
];
export const isRemoved = (it) => REMOVED.some((r) => sameWork(r, it));

// Новые работы в лентах главной. Фото без рамы, как у остальных работ на главной (папка клиента «Мозаика без рам 16.12»).
// replaces — карточка, на место которой встаёт работа
export const HOME_ADD = [
  { dir: 'mosaic', title: 'The Lovers II', replaces: 'Тамерлан', photo: 'Флорентийская мозаика. Панно  - The Lovers II.png' },
  { dir: 'mosaic', title: 'Вдумчивый подход к выбору вина', replaces: 'Майкл', photo: 'Флорентийская мозаика. Панно  - Вдумчивый подход к выбору вина(1).png' },
];
export const HOME_PHOTOS = 'Каталог casaricca/Мозаика без рам 16.12';

// Описания, материалы и размеры из таблицы галереи (python details-from-xlsx.py)
export const details = JSON.parse(fs.readFileSync(path.join(here, 'details.json'), 'utf8'));
export const detailsOf = (it) => details.find((d) => sameWork(d, it));

// В таблице ширина и высота местами переставлены («Орёл», «Русский ковчег»): ставим их по пропорциям фото
export function orientedSize(size, photo) {
  const m = size.match(/(\d+)\s*×\s*(\d+)/);
  if (!m || !photo) return size;
  const [lo, hi] = [+m[1], +m[2]].sort((a, b) => a - b);
  return photo.w >= photo.h ? `${hi} × ${lo} см` : `${lo} × ${hi} см`;
}
