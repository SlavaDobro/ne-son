// Ставит на все страницы site/ счётчик Яндекс Метрики и метки Вебмастера из content.mjs.
// Повторный запуск безопасен: старый блок между метками ne-son:analytics заменяется новым.
// Запуск из папки tools после build.mjs и patch-home.mjs: node analytics.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { METRIKA_ID, VERIFY } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.join(here, '../site');
const OPEN = '<!-- ne-son:analytics -->';
const CLOSE = '<!-- /ne-son:analytics -->';
const strip = (html) => html.replace(new RegExp(`${OPEN}[\\s\\S]*?${CLOSE}`, 'g'), '');

if (METRIKA_ID && !/^\d+$/.test(METRIKA_ID)) throw new Error('METRIKA_ID — только цифры: ' + METRIKA_ID);
const meta = [
  VERIFY.yandex && `<meta name="yandex-verification" content="${VERIFY.yandex}">`,
  VERIFY.google && `<meta name="google-site-verification" content="${VERIFY.google}">`,
].filter(Boolean).join('');
// Код счётчика — как выдаёт Метрика (тот же набор настроек, что прислали)
const counter = METRIKA_ID
  ? `<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}','ym');ym(${METRIKA_ID},'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});</script>`
  : '';
const noscript = METRIKA_ID
  ? `<noscript><div><img src="https://mc.yandex.ru/watch/${METRIKA_ID}" style="position:absolute;left:-9999px" alt=""></div></noscript>`
  : '';

let pages = 0;
const walk = async (dir) => {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (e.name.endsWith('.html')) {
      let html = strip(await fs.readFile(p, 'utf8'));
      if (meta || counter) {
        // 404 не считаем в Вебмастере, но посещения считаем: ошибочные адреса видно в Метрике
        if (!/<head>/.test(html) || !/<body[^>]*>/.test(html)) throw new Error('нет <head> или <body>: ' + p);
        html = html.replace('<head>', `<head>${OPEN}${meta}${counter}${CLOSE}`);
        if (noscript) html = html.replace(/<body[^>]*>/, (b) => `${b}${OPEN}${noscript}${CLOSE}`);
      }
      await fs.writeFile(p, html);
      pages++;
    }
  }
};
await walk(site);
console.log(
  'аналитика:',
  pages,
  'страниц ·',
  METRIKA_ID ? `Метрика ${METRIKA_ID}` : 'Метрики нет',
  '·',
  VERIFY.yandex ? 'Вебмастер Яндекса' : 'без метки Яндекса',
  '·',
  VERIFY.google ? 'Google' : 'без метки Google',
);
