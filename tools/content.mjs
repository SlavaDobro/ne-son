// Что галерея просила поменять в составе коллекции. Общее для build.mjs (каталог, страницы работ) и patch-home.mjs (главная).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// Сравнение названий без регистра, «ё», пробелов и знаков: «А.С. Пушкин» = «А. С. Пушкин»
export const norm = (t) => t.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, '');
export const sameWork = (a, b) => a.dir === b.dir && norm(a.title) === norm(b.title);

// Сняты с сайта по просьбе галереи 16.12.2026: «Хан» продан, «Майкл» и «Тамерлан» убрать из мозаики
export const REMOVED = [
  { dir: 'lacquer', title: 'Хан' },
  { dir: 'mosaic', title: 'Майкл' },
  { dir: 'mosaic', title: 'Тамерлан' },
];
// Камнерезное искусство: галерея 17.12.2026 оставила 11 работ, остальные сняты (проданы, у арт-дилеров, «Россия» — для закрытого круга).
// Порядок — как в её архиве «Фигурки»: так работы стоят в каталоге и в ленте главной.
export const STONE_ONLY = ['Пётр I', 'Щелкунчик', 'Антракт', 'А. С. Пушкин', 'Овинник', 'Цветение', 'Кактус', 'Мышиный король', 'Пушкарь', 'Сокольничий', 'Рыбак'];
export const stoneIndex = (title) => STONE_ONLY.findIndex((t) => norm(t) === norm(title));

export const isRemoved = (it) => REMOVED.some((r) => sameWork(r, it)) || (it.dir === 'stone' && stoneIndex(it.title) < 0);

// Новые работы в лентах главной. Фото без рамы, как у остальных работ на главной (папка клиента «Мозаика без рам 16.12»).
// replaces — карточка, на место которой встаёт работа
export const HOME_ADD = [
  { dir: 'mosaic', title: 'The Lovers II', replaces: 'Тамерлан', photo: 'Флорентийская мозаика. Панно  - The Lovers II.png' },
  { dir: 'mosaic', title: 'Вдумчивый подход к выбору вина', replaces: 'Майкл', photo: 'Флорентийская мозаика. Панно  - Вдумчивый подход к выбору вина(1).png' },
];
export const HOME_PHOTOS = 'Каталог casaricca/Мозаика без рам 16.12';

// Описания, материалы и размеры из таблицы галереи (python details-from-xlsx.py)
export const details = JSON.parse(fs.readFileSync(path.join(here, 'details.json'), 'utf8'));
// Описания, переписанные без примет машинного текста (17.12.2026), поверх текстов из таблицы.
// details.json перезаписывается из xlsx, поэтому правки лежат отдельно: descriptions.json, ключ «dir|название».
// В «from» — начало исходного текста: если в таблице описание поменялось, правка не применяется (и скрипт предупредит).
const rewritten = JSON.parse(fs.readFileSync(path.join(here, 'descriptions.json'), 'utf8'));
for (const d of details) {
  const r = rewritten[`${d.dir}|${d.title}`];
  if (!r || !d.description) continue;
  if (d.description.join(' ').startsWith(r.from)) d.description = r.text;
  else console.warn(`descriptions.json: описание «${d.title}» в таблице изменилось — показан текст из таблицы, правку нужно обновить`);
}
export const detailsOf = (it) => details.find((d) => sameWork(d, it));

// В таблице ширина и высота местами переставлены («Орёл», «Русский ковчег»): ставим их по пропорциям фото
// Только для плоских работ «ширина × высота»; объёмные размеры камня («30 × 20 × 18 см», «высота 26 см») — как в таблице
export function orientedSize(size, photo) {
  const m = size.match(/^(\d+)\s*×\s*(\d+) см$/);
  if (!m || !photo) return size;
  const [lo, hi] = [+m[1], +m[2]].sort((a, b) => a - b);
  return photo.w >= photo.h ? `${hi} × ${lo} см` : `${lo} × ${hi} см`;
}

// Счётчик Яндекс Метрики и метки подтверждения прав в Вебмастере (Яндекс, Google).
// Пусто — на сайте ничего нет. Заполнить и запустить node analytics.mjs (или всю сборку): код встанет на все страницы.
// На превью GitHub Pages счётчик не попадает (pages.mjs вырезает блок), чтобы не портить статистику.
export const METRIKA_ID = '114990882';
export const VERIFY = { yandex: 'd3c047cdb65f4c0d', google: '' };
