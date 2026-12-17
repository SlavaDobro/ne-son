// Копия сайта для показа заказчику на GitHub Pages: https://slavadobro.github.io/ne-son/
// Запуск из папки tools: node pages.mjs  →  .cache/pages (её содержимое уходит в ветку gh-pages)
// Что меняется относительно site/:
//  - пути от корня (/catalog/, /_astro/, /works/…) получают префикс /ne-son/ — сайт живёт в подпапке;
//  - noindex и robots.txt: превью не должно попасть в поиск рядом с живым ne-son.ru;
//  - без счётчика Метрики и меток Вебмастера: превью не должно попадать в статистику;
//  - .nojekyll: иначе Pages не отдаст папку _astro (Jekyll пропускает папки с «_»).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/ne-son/';
const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, '../site');
const out = path.join(here, '.cache/pages');

// .git в папке выкладки сохраняем, остальное пересоздаём
await fs.mkdir(out, { recursive: true });
for (const name of await fs.readdir(out)) if (name !== '.git') await fs.rm(path.join(out, name), { recursive: true, force: true });
await fs.cp(src, out, { recursive: true });

const rewrite = (html) =>
  html
    // счётчик Метрики и метки Вебмастера — только для живого ne-son.ru (analytics.mjs)
    .replace(/<!-- ne-son:analytics -->[\s\S]*?<!-- \/ne-son:analytics -->/g, '')
    // атрибуты: href="/x", src="/x", srcset="/x …", content="/x"; но не "//host"
    .replace(/((?:href|src|srcset|content|action|poster)=")\/(?!\/)/g, `$1${BASE}`)
    // остальные кандидаты в srcset: ", /x 960w"
    .replace(/(srcset="[^"]*")/g, (s) => s.replace(/, \/(?!\/)(?!ne-son\/)/g, `, ${BASE}`))
    // JSON внутри страниц (данные лайтбокса): "src":"/x"
    .replace(/(":")\/(?!\/)/g, `$1${BASE}`)
    .replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');

let pages = 0;
const walk = async (dir) => {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== '.git') await walk(p);
    } else if (e.name.endsWith('.html')) {
      await fs.writeFile(p, rewrite(await fs.readFile(p, 'utf8')));
      pages++;
    }
  }
};
await walk(out);
await fs.writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
await fs.writeFile(path.join(out, '.nojekyll'), '');
console.log('страниц:', pages, '→', out);
