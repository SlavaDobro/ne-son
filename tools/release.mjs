// Архив сайта для заказчика: releases/ne-son-site-ГГГГ-ММ-ДД.zip
// Внутри: папка site (содержимое — в корень домена) и инструкция по загрузке на хостинг.
// Неиспользуемые картинки (старые фото с главной, вырезки фона, лишние размеры) в архив не попадают.
// Запуск из папки tools после сборки (build.mjs → patch-home.mjs → analytics.mjs): node release.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { METRIKA_ID, VERIFY } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(here, '../site');
const day = new Date().toISOString().slice(0, 10);
const name = `ne-son-site-${day}`;
const stage = path.join(here, '.cache/release', name);
const zip = path.join(here, '../releases', `${name}.zip`);

const files = [];
const walk = async (d) => {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    e.isDirectory() ? await walk(p) : files.push(p);
  }
};
await walk(site);
const text = (await Promise.all(files.filter((f) => /\.(html|css|js|json|xml|webmanifest)$/.test(f)).map((f) => fs.readFile(f, 'utf8')))).join('\n');
const media = /\.(webp|jpe?g|png|avif|gif|mp4|webm|woff2?)$/i;
const prunable = (rel) => /^(_astro|catalog[\\/](img|cut))[\\/]/.test(rel);
let kept = 0, skipped = 0, bytes = 0;
await fs.rm(path.dirname(stage), { recursive: true, force: true });
for (const f of files) {
  const rel = path.relative(site, f);
  if (prunable(rel) && media.test(f) && !text.includes(path.basename(f))) {
    skipped++;
    continue;
  }
  const to = path.join(stage, 'site', rel);
  await fs.mkdir(path.dirname(to), { recursive: true });
  await fs.copyFile(f, to);
  kept++;
  bytes += (await fs.stat(f)).size;
}

const counter = METRIKA_ID ? `стоит счётчик Яндекс Метрики № ${METRIKA_ID}` : 'счётчика Яндекс Метрики пока нет';
const marks = [VERIFY.yandex && 'Яндекс Вебмастера', VERIFY.google && 'Google Search Console'].filter(Boolean);
await fs.writeFile(
  path.join(stage, 'ИНСТРУКЦИЯ-ХОСТИНГ.txt'),
  `САЙТ ГАЛЕРЕИ «НЕ СОН» — КАК ЗАГРУЗИТЬ НА ХОСТИНГ
Сборка от ${day.split('-').reverse().join('.')}

Сайт статический: HTML, CSS, JS, картинки и видео. PHP и база данных не нужны.

1. Загрузите СОДЕРЖИМОЕ папки «site» (а не саму папку) в корневую папку домена.
   Обычно она называется public_html, www или по имени домена.
   Сайт должен открываться в корне домена: https://ne-son.ru/, а не в подпапке.
   Старые файлы сайта перед загрузкой лучше удалить, чтобы не остались снятые работы.

2. Обязательно загрузите скрытый файл .htaccess из папки «site».
   На Mac скрытые файлы показываются сочетанием Cmd + Shift + . (точка).
   FileZilla и панели хостинга показывают и загружают его сами.
   Он включает страницу 404, сжатие и кэширование (для серверов Apache).
   Если хостинг на nginx без Apache, попросите поддержку добавить в настройки:
       error_page 404 /404.html;

3. Включите HTTPS: выпустите в панели хостинга бесплатный сертификат Let's Encrypt
   и включите перенаправление с http:// на https://.

4. Проверьте после загрузки:
   — https://ne-son.ru/ открывается, фото и видео загружаются;
   — https://ne-son.ru/catalog/ — коллекция, из неё открываются страницы работ;
   — https://ne-son.ru/любой-несуществующий-адрес показывает страницу «Такой страницы нет».

5. Поиск и статистика.
   — Карта сайта: https://ne-son.ru/sitemap.xml (${'главная, коллекция и страницы всех работ'}).
     Добавьте её в Яндекс Вебмастер и Google Search Console.
   — На всех страницах ${counter}.
   — ${marks.length ? `Метки подтверждения прав стоят для: ${marks.join(', ')}.` : 'Меток подтверждения прав Вебмастера в этой сборке нет.'}

ВАЖНО: сайт собран для домена ne-son.ru. Если домен будет другим,
сообщите разработчику: нужна пересборка (адреса в карте сайта и превью ссылок содержат домен).
`.replace(/\n/g, '\r\n'),
);

await fs.mkdir(path.dirname(zip), { recursive: true });
await fs.rm(zip, { force: true });
// zip через Python: имена файлов в UTF-8 и с «/», архив открывается и на Windows, и на Mac
execFileSync('python', ['-c', `
import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for root, dirs, fs in os.walk(src):
        dirs.sort()
        for f in sorted(fs):
            p = os.path.join(root, f)
            z.write(p, os.path.relpath(p, os.path.dirname(src)).replace(os.sep, '/'))
`, stage, zip]);
const size = (await fs.stat(zip)).size;
console.log(`архив: ${path.relative(path.join(here, '..'), zip)} · файлов ${kept} (${(bytes / 1e6).toFixed(1)} МБ), без неиспользуемых ${skipped} · zip ${(size / 1e6).toFixed(1)} МБ`);
console.log(METRIKA_ID ? `Метрика ${METRIKA_ID}` : 'ВНИМАНИЕ: без счётчика Метрики', '·', marks.length ? marks.join(', ') : 'без меток Вебмастера');
