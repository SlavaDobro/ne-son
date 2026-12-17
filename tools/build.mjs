// Собирает каталог и страницы изделий в ../site из настоящих данных сайта.
// Источники: .cache/home.html (главная ne-son.ru как есть), .cache/images.json (npm run images).
// Запуск из папки tools: npm run build
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { localSources } from './sources.mjs';
import { slugify } from './translit.mjs';
import { pages } from './templates.mjs';
import { fixContacts, dropCatalogPopover } from './contacts.mjs';
import { DIR_TEXT } from './texts.mjs';
import { isRemoved, detailsOf, orientedSize, norm, stoneIndex } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../site');
const home = await fs.readFile(path.join(here, '.cache/home.html'), 'utf8');
const local = JSON.parse(await fs.readFile(path.join(here, '.cache/images.json'), 'utf8'));

const decode = (s) =>
  s
    .replace(/&nbsp;| /g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&amp;/g, '&')
    .trim();
const strip = (s) => decode(s.replace(/<[^>]+>/g, ''));
const unquote = (s) => s.replace(/^«|»$/g, '');

// ---------- 1. Направления и работы с главной ----------
const DIR_NAMES = { stone: 'Камнерезное искусство', mosaic: 'Флорентийская мозаика', lacquer: 'Лаковая миниатюра', jewelry: 'Ювелирное литьё', boxes: 'Шкатулки' };
const DIR_SHORT = { stone: 'Камень', mosaic: 'Мозаика', lacquer: 'Лак', boxes: 'Шкатулки' };

const dirs = {};
const chunks = home.split(/(?=<li class="dir[ "])/).slice(1);
for (const chunk of chunks) {
  const id = chunk.match(/id="dir-btn-(\w+)"/)?.[1];
  if (!id) continue;
  const textBlock = chunk.match(/<div class="dir__text"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  const paragraphs = [...textBlock.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => strip(m[1]));
  const works = [];
  for (const m of chunk.matchAll(/<li class="work"([^>]*)>([\s\S]*?)<\/li>/g)) {
    const body = m[2];
    const srcset = body.match(/srcset="([^"]+)"/)[1];
    const sources = srcset.split(',').map((s) => {
      const [url, w] = s.trim().split(/\s+/);
      return [url, parseInt(w)];
    });
    const w = +body.match(/ width="(\d+)"/)[1];
    const h = +body.match(/ height="(\d+)"/)[1];
    const files = Object.fromEntries(sources.map(([u, sw]) => [sw, u]));
    works.push({
      title: unquote(strip(body.match(/class="work__title"[^>]*>([\s\S]*?)<\/span>/)[1])),
      size: body.match(/class="work__meta[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] ? strip(body.match(/class="work__meta[^"]*"[^>]*>([\s\S]*?)<\/span>/)[1]) : '',
      images: [{ w, h, files }],
      fromSite: true,
    });
  }
  dirs[id] = { id, name: DIR_NAMES[id] ?? id, short: DIR_SHORT[id] ?? id, paragraphs: DIR_TEXT[id] ?? paragraphs, works };
}

dirs.boxes = {
  id: 'boxes',
  name: DIR_NAMES.boxes,
  short: DIR_SHORT.boxes,
  // Текста о шкатулках на сайте нет. Черновик: заменить текстом галереи
  paragraphs: ['Шкатулки ручной работы из&nbsp;натурального камня: малахита, лазурита, чароита, тигрового глаза. Крышки украшены сюжетами, набранными из&nbsp;камня.', 'Каждая шкатулка представлена в&nbsp;галерее, подробности сообщим по&nbsp;запросу.'],
  works: [],
  noteDraft: true,
};

// ---------- 2. Фото клиента: высокое разрешение, ракурсы, новые работы ----------
for (const src of localSources) {
  const key = src.slug ?? slugify(src.title);
  const imgs = local[key];
  if (!imgs) {
    console.warn('нет фото для', key, '— запустите npm run images');
    continue;
  }
  const dir = dirs[src.dir];
  const existing = dir.works.find((w) => norm(w.title) === norm(src.title));
  if (existing) {
    existing.images = imgs;
    existing.hiRes = true;
  } else {
    dir.works.push({ title: src.title, size: '', images: imgs, fromSite: false, hiRes: true });
  }
}

// Камень — в порядке архива галереи (STONE_ONLY), работы вне списка ниже снимаются
dirs.stone.works.sort((a, b) => (stoneIndex(a.title) + 1 || 99) - (stoneIndex(b.title) + 1 || 99));

// ---------- 3. Плоский список изделий ----------
const ORDER = ['stone', 'mosaic', 'lacquer', 'boxes'];
const items = [];
for (const id of ORDER) {
  for (const w of dirs[id].works) {
    if (isRemoved({ dir: id, title: w.title })) continue;
    // Описание, материалы и размер из таблицы галереи (мозаика, лак, камень)
    const d = detailsOf({ dir: id, title: w.title });
    if (d) {
      if (d.size) w.size = id === 'stone' ? d.size : orientedSize(d.size, w.images[0]);
      Object.assign(w, { materials: d.materials, base: d.base, description: d.description });
    }
    const slug = slugify(w.title);
    const sizeCm = w.size.match(/(\d+)\s*×\s*(\d+)/);
    items.push({
      ...w,
      slug,
      dir: id,
      dirName: dirs[id].name,
      dirShort: dirs[id].short,
      sizeCm: sizeCm ? { w: +sizeCm[1], h: +sizeCm[2] } : null,
      url: `/works/${slug}/`,
    });
  }
}
// Одинаковые названия в разных направлениях («Сокол»): адрес уточняется направлением
const SLUG_TAIL = { stone: 'kamen', mosaic: 'mozaika', lacquer: 'lak', boxes: 'shkatulka' };
const seen = new Set();
for (const it of items) {
  if (seen.has(it.slug)) {
    it.slug = `${it.slug}-${SLUG_TAIL[it.dir]}`;
    it.url = `/works/${it.slug}/`;
  }
  if (seen.has(it.slug)) throw new Error('повтор адреса ' + it.slug);
  seen.add(it.slug);
}

// Предметы без студийного фона (tools/cutout.py → cutouts.mjs): те же ракурсы, но прозрачный фон.
// Выключено 2026-12-15: у вырезки нейросетью остаётся светлый ореол по контуру (галерея заметила
// на «Демоне»), поэтому камень и шкатулки снова на исходных студийных фото. Включить: CUTOUTS=1 node build.mjs
let cut = {};
if (process.env.CUTOUTS === '1') try {
  cut = JSON.parse(await fs.readFile(path.join(here, '.cache/cutouts.json'), 'utf8'));
} catch {
  console.warn('нет .cache/cutouts.json — предметы будут на студийном фоне');
}
for (const it of items) if (cut[it.slug]?.length === it.images.length) it.cut = cut[it.slug];

// ---------- 4. Шапка и подвал сайта для новых страниц ----------
const toHome = (html) =>
  html
    .replace(/href="#top"/g, 'href="/"')
    .replace(/href="#(\w+)"/g, 'href="/#$1"')
    .replace('«Не Сон» — в начало страницы', '«Не Сон» — на главную');
const header = toHome(home.slice(home.indexOf('<header'), home.indexOf('<main')));
const footer = fixContacts(toHome(home.slice(home.indexOf('<footer'), home.indexOf('</footer>') + 9)));
const popovers = dropCatalogPopover(home.slice(home.indexOf('</footer>') + 9, home.indexOf('<script type="module"')));

// Эмблема из брендбука (четырёхлепестковый знак) — та же, что в меню сайта
const emblem = home.match(/<svg[^>]*class="menu__emblem"[^>]*>([\s\S]*?)<\/svg>/)?.[1];
if (!emblem) throw new Error('не нашёл эмблему в меню');

const ctx = { items, dirs, ORDER, header, footer, popovers, emblem };

// ---------- 5. Запись страниц ----------
const out = pages(ctx);
for (const [file, html] of Object.entries(out)) {
  const p = path.join(site, file);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, html);
}
// Карта сайта для поисковиков (robots.txt живого сайта ссылается на /sitemap.xml)
const urls = ['/', '/catalog/', ...items.map((i) => i.url)];
const today = new Date().toISOString().slice(0, 10);
await fs.writeFile(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>https://ne-son.ru${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
);
// Настройки для хостинга на Apache: страница 404, сжатие, кэш (инструкция для заказчика — в архиве сайта)
await fs.writeFile(
  path.join(site, '.htaccess'),
  [
    'ErrorDocument 404 /404.html',
    'AddDefaultCharset utf-8',
    'AddType image/webp .webp',
    'AddType font/woff2 .woff2',
    '<IfModule mod_deflate.c>',
    '  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript image/svg+xml application/xml text/xml text/plain',
    '</IfModule>',
    '<IfModule mod_expires.c>',
    '  ExpiresActive On',
    '  ExpiresDefault "access plus 1 hour"',
    '  ExpiresByType text/html "access plus 0 seconds"',
    '  # файлы с хешем в имени (_astro) не меняются — можно кэшировать надолго',
    '  ExpiresByType image/webp "access plus 30 days"',
    '  ExpiresByType image/jpeg "access plus 30 days"',
    '  ExpiresByType image/png "access plus 30 days"',
    '  ExpiresByType image/svg+xml "access plus 30 days"',
    '  ExpiresByType video/mp4 "access plus 30 days"',
    '  ExpiresByType font/woff2 "access plus 1 year"',
    '  ExpiresByType text/css "access plus 7 days"',
    '  ExpiresByType application/javascript "access plus 7 days"',
    '  ExpiresByType text/javascript "access plus 7 days"',
    '</IfModule>',
    '',
  ].join('\n'),
);

// Страницы снятых с продажи или удалённых работ не должны оставаться на сайте
const live = new Set(items.map((i) => i.slug));
for (const slug of await fs.readdir(path.join(site, 'works'))) {
  if (!live.has(slug)) {
    await fs.rm(path.join(site, 'works', slug), { recursive: true });
    console.log('удалена страница', slug);
  }
}
await fs.writeFile(path.join(here, '.cache/items.json'), JSON.stringify(items, null, 1));
console.log('страниц:', Object.keys(out).length, '· работ:', items.length);
for (const id of ORDER) console.log(' ', dirs[id].name, items.filter((i) => i.dir === id).length);
