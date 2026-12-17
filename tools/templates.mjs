import { addCollection } from './collection-link.mjs';
// Шаблоны новых страниц: каталог (три варианта показа) и страница изделия.
// Обрезка по слову для meta description
const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:—–\s]+$/, '') + '…');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
const works = (n) => `${n} ${plural(n, 'работа', 'работы', 'работ')}`;

const widths = (img) => Object.keys(img.files).map(Number).sort((a, b) => a - b);
const srcset = (img, max = Infinity) =>
  widths(img)
    .filter((w) => w <= max)
    .map((w) => `${img.files[w]} ${w}w`)
    .join(', ');
const pick = (img, target) => {
  const ws = widths(img);
  return img.files[ws.find((w) => w >= target) ?? ws.at(-1)];
};
const biggest = (img) => img.files[widths(img).at(-1)];
const ar = (img) => (img.w / img.h).toFixed(4);
const quoted = (t) => `«${t}»`;
const altOf = (it, i = 0) => `${it.dirName}: ${quoted(it.title)}${i ? `, ракурс ${i + 1}` : ''}`;

// Объёмные работы (камень, шкатулки) стоят «на полке»: фото без студийного фона.
// Плоские (мозаика, лак) «висят на стене»: прямоугольник в настоящих пропорциях.
const isObject = (it) => it.dir === 'stone' || it.dir === 'boxes';
const shots = (it) => it.cut ?? it.images;
const isCut = (it) => Boolean(it.cut);

const img = (it, i, { sizes, cls = '', lazy = true, max = 1600, priority = false, alt = altOf(it, i) }) => {
  const im = shots(it)[i];
  return `<img class="${cls}" src="${pick(im, 960)}" srcset="${srcset(im, max)}" sizes="${sizes}" width="${im.w}" height="${im.h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}${priority ? ' fetchpriority="high"' : ''} decoding="async">`;
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function pages({ items, dirs, ORDER, header, footer, popovers, emblem }) {
  const mark = (cls) => `<svg class="${cls}" viewBox="0 0 146 146" fill="currentColor" aria-hidden="true" focusable="false">${emblem}</svg>`;
  const head = ({ title, description, canonical }) => `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#f9f7ef"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="canonical" href="https://ne-son.ru${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Галерея «Не Сон»"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><link rel="preload" href="/_astro/bona-nova-sc-cyrillic-400-normal.DketRq6C.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/_astro/cormorant-garamond-cyrillic-500-normal.CyAY5ZLS.woff2" as="font" type="font/woff2" crossorigin><script>document.documentElement.classList.add('js')</script><link rel="stylesheet" href="/_astro/typo.CgSZnB7c.css"><link rel="stylesheet" href="/_astro/index.BsvzqLH5.css"><link rel="stylesheet" href="/catalog/catalog.css"></head>`;

  const pageHeader = addCollection(header);

  const layout = ({ title, description, canonical, body, bodyClass = '', after = '' }) =>
    `${head({ title, description, canonical })}<body class="${bodyClass}"><a class="skip-link t-label" href="#main">К содержанию</a>${pageHeader}<main id="main">${body}</main>${footer}${popovers}${after}<script src="/catalog/catalog.js" defer></script></body></html>`;

  const byDir = Object.fromEntries(ORDER.map((d) => [d, items.filter((it) => it.dir === d)]));

  // ---------- каталог: залы «полка» (предметы) и «стена» (картины) ----------
  const SUB = {
    stone: 'Натуральный камень, металл и&nbsp;ювелирные вставки',
    mosaic: 'Картины из&nbsp;минералов природного цвета, без окраски',
    lacquer: 'Многослойное письмо с&nbsp;сусальным золотом и&nbsp;перламутром',
    boxes: 'Малахит, лазурит, чароит, тигровый глаз и&nbsp;крышки с&nbsp;сюжетами из&nbsp;камня',
  };

  const catHead = `
<section class="cat-head container">
  <nav class="crumbs t-label" aria-label="Вы здесь"><a class="link" href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Коллекция</span></nav>
  <h1 class="cat-head__title t-giant">Коллекция</h1>
  <p class="cat-head__lead t-lead">${works(items.length)} из&nbsp;камня, мозаики и&nbsp;лака. Цены сообщаем по&nbsp;запросу, каждую работу можно увидеть в&nbsp;галерее.</p>
</section>
<div class="filters" data-filters>
  <div class="filters__inner container" role="group" aria-label="Залы коллекции">
    <button class="chip" type="button" data-filter="all" aria-pressed="true">Вся коллекция<span class="chip__count">${items.length}</span></button>
    ${ORDER.map((d) => `<button class="chip" type="button" data-filter="${d}" aria-pressed="false">${dirs[d].name}<span class="chip__count">${byDir[d].length}</span></button>`).join('')}
  </div>
</div>`;

  // подпись как музейная этикетка: название, ниже курсивом размер (если известен)
  const label = (it) =>
    `<span class="lbl"><span class="lbl__title">${esc(it.title)}</span>${it.size ? `<span class="lbl__meta">${it.size}</span>` : ''}</span>`;

  // предмет на полке: все стоят на одной линии, высота общая, ширина по пропорции кадра
  const shelfItem = (it, k) => {
    const im = shots(it)[0];
    return `<li class="obj${isCut(it) ? ' is-cut' : ''}" style="--ar:${ar(im)};--i:${k}"><a class="obj__link" href="${it.url}"><span class="obj__stand">${img(it, 0, { sizes: '(min-width: 900px) 20vw, 40vw', cls: 'obj__img', max: 960, lazy: k > 7, alt: '' })}</span>${label(it)}</a></li>`;
  };
  // картина на стене: прямоугольник в настоящих пропорциях, ряды одной высоты
  const wallItem = (it, k) => {
    const im = shots(it)[0];
    return `<li class="pic" style="--ar:${ar(im)};--i:${k}"><a class="pic__link" href="${it.url}"><span class="pic__frame">${img(it, 0, { sizes: '(min-width: 900px) 30vw, 60vw', cls: 'pic__img', max: 1600, alt: '' })}</span>${label(it)}</a></li>`;
  };

  const hall = (d, n) => {
    const shelf = byDir[d].every(isObject);
    return `
<section class="hall hall--${shelf ? 'shelf' : 'wall'}" data-group="${d}" aria-labelledby="g-${d}">
  <div class="container">
    <header class="hall__head">
      <h2 class="hall__title t-h2" id="g-${d}">${dirs[d].name}</h2>
      <p class="hall__sub">${SUB[d] ?? ''}</p>
      <p class="hall__count t-label">${works(byDir[d].length)}</p>
    </header>
    <ul class="${shelf ? 'shelf' : 'wall'}" role="list">
      ${byDir[d].map((it, k) => (shelf ? shelfItem(it, n === 0 ? k : 99) : wallItem(it, 99))).join('')}
      <li class="row-filler" aria-hidden="true"></li>
    </ul>
  </div>
</section>`;
  };

  const catalogBody = ORDER.map(hall).join('');

  const out = {};
  out['catalog/index.html'] = layout({
    title: 'Коллекция — галерея «Не Сон»',
    description: `${works(items.length)} галереи «Не Сон»: камнерезное искусство, флорентийская мозаика, лаковая миниатюра и шкатулки.`,
    canonical: '/catalog/',
    bodyClass: 'page-catalog',
    body: `${catHead}<div class="cat-body" data-catalog>${catalogBody}<p class="cat-empty container" data-empty hidden>В этом зале пока нет работ.</p></div>`,
  });

  // ---------- страница 404 (Apache: ErrorDocument в .htaccess; GitHub Pages берёт 404.html сам) ----------
  out['404.html'] = layout({
    title: 'Такой страницы нет — галерея «Не Сон»',
    description: 'Страница не найдена. Вся коллекция галереи «Не Сон» — на странице коллекции.',
    canonical: '/404.html',
    bodyClass: 'page-404',
    body: `<section class="cat-head container">
  <h1 class="cat-head__title t-giant">Такой страницы нет</h1>
  <p class="cat-head__lead t-lead">Возможно, работа уже продана или адрес набран с&nbsp;ошибкой. Все работы, которые можно увидеть в&nbsp;галерее, собраны на&nbsp;странице коллекции.</p>
  <p class="nf__actions"><a class="btn btn--solid" href="/catalog/">Смотреть коллекцию</a><a class="btn btn--line" href="/">На главную</a></p>
</section>`,
  }).replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">');

  for (const it of items) out[`works/${it.slug}/index.html`] = workPage(it);

  function workPage(it) {
    const list = byDir[it.dir];
    const idx = list.indexOf(it);
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    const similar = [1, 2, 3, 4].map((k) => list[(idx + k) % list.length]).filter((x) => x !== it);
    const pics = shots(it);
    const many = pics.length > 1;
    const msg = `Здравствуйте! Интересует работа ${quoted(it.title)} (${it.dirName.toLowerCase()}). Подскажите, пожалуйста, цену и наличие. https://ne-son.ru${it.url}`;
    const lbData = pics.map((im, i) => ({ src: pick(im, 1600), big: biggest(im), w: im.w, h: im.h, alt: altOf(it, i) }));
    const specs = [
      ['Направление', `<a class="link" href="/catalog/?dir=${it.dir}">${it.dirName}</a>`],
      it.size ? ['Размер', it.size] : null,
      it.materials ? ['Материалы', esc(it.materials)] : null,
      it.base ? ['Основа и рама', esc(it.base)] : null,
      ['Где посмотреть', 'в&nbsp;галерее, Москва, Рублёвское шоссе,&nbsp;52А'],
    ].filter(Boolean);
    const firstAr = pics[0].w / pics[0].h;

    const body = `
<article class="work-page container" data-work>
  <nav class="crumbs t-label" aria-label="Вы здесь"><a class="link" href="/">Главная</a><span aria-hidden="true">/</span><a class="link" href="/catalog/">Коллекция</a><span aria-hidden="true">/</span><a class="link" href="/catalog/?dir=${it.dir}">${it.dirName}</a></nav>
  <div class="wp">
    <section class="wp__gallery${firstAr > 1.2 ? ' is-wide' : ''}" aria-label="Фотографии работы">
      <div class="wp__stage" data-gallery>
        <ul class="wp__track" role="list" data-track>
          ${pics
            .map(
              (im, i) => `<li class="wp__slide${isCut(it) ? ' is-cut' : isObject(it) ? ' is-object' : ''}" style="--ar:${ar(im)}"><button class="wp__zoom" type="button" data-open="${i}" aria-label="Открыть фото ${i + 1} крупно">${img(it, i, { sizes: firstAr > 1.2 ? '(min-width: 1024px) 62vw, 100vw' : '(min-width: 1024px) 46vw, 100vw', cls: 'wp__img', lazy: i > 0, priority: i === 0 })}</button></li>`,
            )
            .join('')}
        </ul>
        <p class="wp__hint t-label"><span class="wp__hint-icon" aria-hidden="true"></span>Нажмите, чтобы рассмотреть детали</p>
        ${many ? `<p class="wp__counter t-label" aria-hidden="true"><span data-current>1</span> / ${pics.length}</p>` : ''}
      </div>
      ${
        many
          ? `<div class="wp__thumbs" role="group" aria-label="Ракурсы">${pics
              .map(
                (im, i) => `<button class="wp__thumb${isCut(it) ? ' is-cut' : isObject(it) ? ' is-object' : ''}" type="button" data-go="${i}" aria-label="Ракурс ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}><img src="${pick(im, 480)}" alt="" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"></button>`,
              )
              .join('')}</div>`
          : ''
      }
    </section>

    <section class="wp__info" aria-labelledby="work-title">
      <div class="wp__sticky">
        ${mark('wp__mark')}
        <p class="wp__dir">${it.dirName}</p>
        <h1 class="wp__title t-h2" id="work-title">${quoted(it.title)}</h1>
        ${it.size ? `<p class="wp__size t-lead">${it.size}</p>` : ''}
        <div class="wp__buy">
          <p class="wp__price">Цена по&nbsp;запросу</p>
          <p class="wp__price-note t-small t-soft">Напишите в&nbsp;мессенджер или позвоните&nbsp;— расскажем о&nbsp;стоимости, наличии и&nbsp;истории работы.</p>
          <div class="wp__actions">
            <button class="btn btn--solid" type="button" popovertarget="ask-popover" data-contact-trigger>Узнать цену</button>
            <a class="btn btn--line" href="#visit">Посмотреть в&nbsp;галерее</a>
          </div>
        </div>
        <dl class="wp__specs">
          ${specs.map(([k, v]) => `<div class="wp__spec"><dt class="t-label">${k}</dt><dd>${v}</dd></div>`).join('')}
        </dl>
        ${it.materials ? '' : `<p class="wp__more t-small t-soft">${it.size ? 'Материалы' : 'Размеры, материалы'} и&nbsp;историю создания расскажем в&nbsp;ответе на&nbsp;запрос.</p>`}
      </div>
    </section>
  </div>

  <section class="wp__about" aria-labelledby="about-tech">
    <h2 class="t-h3" id="about-tech">${it.description ? 'О работе' : it.dir === 'boxes' ? 'О шкатулках' : 'О технике'}</h2>
    <div class="wp__about-text">${(it.description ? it.description.map(esc) : dirs[it.dir].paragraphs).map((p) => `<p class="t-body">${p}</p>`).join('')}</div>
  </section>

  <section class="wp__visit" id="visit" aria-labelledby="visit-title">
    <h2 class="t-h3" id="visit-title">Увидеть вживую</h2>
    <p class="t-body-l">Работа представлена в&nbsp;галерее: Москва, Рублёвское шоссе,&nbsp;52А, Casa&nbsp;Ricca&nbsp;Expo (−1&nbsp;этаж), с&nbsp;10:00 до&nbsp;21:00. Предупредите о&nbsp;визите, и&nbsp;мы подготовим работу к&nbsp;показу.</p>
    <div class="wp__visit-links"><a class="link" href="tel:+79164833946">+7 916 483-39-46</a><a class="link" href="https://yandex.ru/maps/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D0%A0%D1%83%D0%B1%D0%BB%D1%91%D0%B2%D1%81%D0%BA%D0%BE%D0%B5%20%D1%88%D0%BE%D1%81%D1%81%D0%B5%2C%2052%D0%90" target="_blank" rel="noopener">Маршрут в&nbsp;Яндекс Картах ↗</a></div>
  </section>

  <nav class="wp__pager" aria-label="Другие работы направления">
    <a class="wp__pager-link" href="${prev.url}" rel="prev"><span class="t-label">Предыдущая</span><span class="wp__pager-title">${quoted(prev.title)}</span></a>
    <a class="wp__pager-link wp__pager-link--next" href="${next.url}" rel="next"><span class="t-label">Следующая</span><span class="wp__pager-title">${quoted(next.title)}</span></a>
  </nav>
</article>

<section class="similar section--linen" aria-labelledby="similar-title">
  <div class="container">
    <div class="similar__head"><h2 class="t-h2" id="similar-title">Ещё из&nbsp;направления</h2><a class="link t-label" href="/catalog/?dir=${it.dir}">Все работы направления</a></div>
    <ul class="similar__list" role="list">
      ${similar
        .map(
          (s) => `<li class="similar__item"><a class="similar__link" href="${s.url}"><span class="similar__frame${isCut(s) ? ' is-cut' : isObject(s) ? ' is-object' : ''}" style="--ar:${ar(shots(s)[0])}">${img(s, 0, { sizes: '(min-width: 900px) 22vw, 60vw', cls: 'similar__img', alt: '' })}</span><span class="similar__title">${quoted(s.title)}</span>${s.size ? `<span class="similar__meta t-label">${s.size}</span>` : ''}</a></li>`,
        )
        .join('')}
    </ul>
  </div>
</section>`;

    const ask = `
<div class="contact-pop" id="ask-popover" popover data-contact-popover data-astro-cid-sws2tldw>
  <p class="t-label t-mute" data-astro-cid-sws2tldw>Узнать цену ${esc(quoted(it.title))}</p>
  <p class="t-small t-soft" data-astro-cid-sws2tldw>В WhatsApp сообщение с&nbsp;названием работы уже написано, останется отправить.</p>
  <ul class="contact-pop__list" role="list" data-astro-cid-sws2tldw>
    <li data-astro-cid-sws2tldw><a class="contact-pop__link" href="https://wa.me/79164833946?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" data-astro-cid-sws2tldw><span data-astro-cid-sws2tldw>WhatsApp</span><span aria-hidden="true" data-astro-cid-sws2tldw>↗</span></a></li>
    <li data-astro-cid-sws2tldw><a class="contact-pop__link" href="https://t.me/EvgeniyZas" target="_blank" rel="noopener" data-astro-cid-sws2tldw><span data-astro-cid-sws2tldw>Telegram</span><span aria-hidden="true" data-astro-cid-sws2tldw>↗</span></a></li>
    <li data-astro-cid-sws2tldw><a class="contact-pop__link" href="https://max.ru/u/f9LHodD0cOIPK7hs8m4C6o240d0Pr5StZiKwfY_PoL0ViU4OpWl02KALOF0" target="_blank" rel="noopener" data-astro-cid-sws2tldw><span data-astro-cid-sws2tldw>MAX</span><span aria-hidden="true" data-astro-cid-sws2tldw>↗</span></a></li>
    <li data-astro-cid-sws2tldw><a class="contact-pop__link" href="tel:+79164833946" data-astro-cid-sws2tldw><span data-astro-cid-sws2tldw>Позвонить</span><span aria-hidden="true" data-astro-cid-sws2tldw>+7 916 483-39-46</span></a></li>
  </ul>
</div>
<dialog class="lb" data-lightbox aria-label="Фотографии ${esc(quoted(it.title))}">
  <div class="lb__viewport" data-lb-viewport><img class="lb__img" data-lb-img alt=""></div>
  <div class="lb__bar">
    <p class="lb__caption t-label" data-lb-caption aria-live="polite"></p>
    <p class="lb__tip t-label" data-lb-tip>Нажмите на фото или «+», чтобы приблизить</p>
    ${many ? `<div class="lb__nav"><button class="lb__btn" type="button" data-lb-prev aria-label="Предыдущее фото"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button><button class="lb__btn" type="button" data-lb-next aria-label="Следующее фото"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button></div>` : ''}
  </div>
  <button class="lb__close" type="button" data-lb-close aria-label="Закрыть просмотр"><span aria-hidden="true"></span></button>
</dialog>
<script type="application/json" id="lightbox-data">${JSON.stringify(lbData)}</script>`;

    return layout({
      title: `${quoted(it.title)} — ${it.dirName.toLowerCase()} — галерея «Не Сон»`,
      description: it.description ? clip(it.description.find((p) => p.length > 60) ?? it.description[0], 158) : `${it.dirName}, ${quoted(it.title)}${it.size ? `, ${it.size}` : ''}. Работа из коллекции галереи «Не Сон». Цена по запросу.`,
      canonical: it.url,
      bodyClass: 'page-work',
      body,
      after: ask,
    });
  }

  return out;
}
