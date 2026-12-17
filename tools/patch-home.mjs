// Правки анимаций главной: берёт файлы из ../original (копия ne-son.ru как есть)
// и пишет исправленные в ../site. Каждая правка — точная замена строки в собранном коде;
// если строка не найдена (сайт пересобрали), скрипт остановится и скажет, какая.
// Запуск из папки tools: node patch-home.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { addCollection } from './collection-link.mjs';
import { isRemoved, HOME_ADD, norm } from './content.mjs';
import { fixContacts, dropCatalogPopover } from './contacts.mjs';
import { HOME_TEXT, retext, redirs } from './texts.mjs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const orig = path.resolve(here, '../original');
const site = path.resolve(here, '../site');
const JS = '_astro/index.astro_astro_type_script_index_0_lang.CDBAhR2-.js';

const patch = (src, list, file) => {
  for (const [why, from, to] of list) {
    const n = src.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: «${why}» — найдено ${n} совпадений вместо 1`);
    src = src.replace(from, to);
  }
  return src;
};

// ---------- JS ----------
const jsFixes = [
  [
    '1. Заставка: короче (≈1,1 с вместо 2,9 с), первый экран начинает появляться, пока шторка уходит',
    "onComplete:()=>{t.remove(),Cc.classList.remove(`has-intro`),Oc(!1);try{sessionStorage.setItem(`ns-intro`,`1`)}catch{}e()}}).from(`.preloader__line--t, .preloader__line--b`,{scaleX:0,duration:1.4,ease:`expo.inOut`,stagger:.1},0).from(`.preloader__line--l, .preloader__line--r`,{scaleY:0,duration:1.4,ease:`expo.inOut`,stagger:.1},.1).fromTo(`.preloader__emblem`,{opacity:0,scale:.86,filter:`blur(14px)`},{opacity:1,scale:1,filter:`blur(0px)`,duration:1.4,ease:`power3.out`},.15).to(r,{v:100,duration:1.5,ease:`power2.inOut`,onUpdate:()=>n.textContent=`${Math.round(r.v)}%`},0).to(t,{clipPath:`inset(0 0 100% 0)`,duration:1.1,ease:`expo.inOut`},`+=0.25`)",
    "onComplete:()=>{t.remove(),Cc.classList.remove(`has-intro`),Oc(!1);try{sessionStorage.setItem(`ns-intro`,`1`)}catch{}}}).from(`.preloader__line--t, .preloader__line--b`,{scaleX:0,duration:.9,ease:`expo.inOut`,stagger:.08},0).from(`.preloader__line--l, .preloader__line--r`,{scaleY:0,duration:.9,ease:`expo.inOut`,stagger:.08},.08).fromTo(`.preloader__emblem`,{opacity:0,scale:.92,filter:`blur(8px)`},{opacity:1,scale:1,filter:`blur(0px)`,duration:.9,ease:`power3.out`},.1).to(r,{v:100,duration:1,ease:`power2.inOut`,onUpdate:()=>n.textContent=`${Math.round(r.v)}%`},0).call(e,null,`+=0.1`).to(t,{clipPath:`inset(0 0 100% 0)`,duration:.8,ease:`expo.inOut`},`<`)",
  ],
  [
    '2. Первый экран: строки заголовка и подпись появляются быстрее',
    "to(`[data-hero-line]`,{y:0,duration:1.5,stagger:.12},.1).to(`[data-hero-fade]`,{opacity:1,duration:1.2,stagger:.12,ease:`power2.out`},.6)",
    "to(`[data-hero-line]`,{y:0,duration:1.1,stagger:.08},.15).to(`[data-hero-fade]`,{opacity:1,duration:.8,stagger:.1,ease:`power2.out`},.45)",
  ],
  [
    '3. Эпиграф: текст становится полностью читаемым, когда он посередине экрана, а не у верхнего края; без двойного сглаживания',
    'scrollTrigger:{trigger:e,start:`top 78%`,end:`bottom 55%`,scrub:.6}',
    'scrollTrigger:{trigger:e,start:`top 85%`,end:`center 58%`,scrub:!0}',
  ],
  [
    '4. Меню: открывается за 0,6 с вместо 0,9 с, пункты быстрее',
    'clipPath:`inset(0 0 0% 0)`,duration:.9,ease:`expo.inOut`}).fromTo(t,{yPercent:110},{yPercent:0,duration:1.1,ease:`expo.out`,stagger:.06},`-=0.35`).fromTo(n,{opacity:0,y:16},{opacity:1,y:0,duration:.8,ease:`power2.out`},`-=0.8`)',
    'clipPath:`inset(0 0 0% 0)`,duration:.6,ease:`expo.out`}).fromTo(t,{yPercent:110},{yPercent:0,duration:.8,ease:`expo.out`,stagger:.04},`-=0.4`).fromTo(n,{opacity:0,y:12},{opacity:1,y:0,duration:.5,ease:`power2.out`},`-=0.6`)',
  ],
  [
    '5. Меню: закрывается за 0,45 с вместо 1,05 с',
    'Fc.to(t,{yPercent:-110,duration:.5,ease:`power3.in`,stagger:.03}).to(Mc,{clipPath:`inset(0 0 100% 0)`,duration:.8,ease:`expo.inOut`},`-=0.25`)',
    'Fc.to(t,{yPercent:-110,duration:.2,ease:`power2.in`,stagger:.015}).to(Mc,{clipPath:`inset(0 0 100% 0)`,duration:.45,ease:`power3.out`},`-=0.1`)',
  ],
  [
    '6. Пункт меню: прокрутка к разделу начинается почти сразу (0,15 с вместо 0,45 с) и идёт быстрее',
    'setTimeout(()=>kc(r),i?450:0)',
    'setTimeout(()=>kc(r),i?150:0)',
  ],
  ['6б. Плавная прокрутка к разделу: 1,1 с вместо 1,4 с', 'Dc.scrollTo(e,{duration:1.4})', 'Dc.scrollTo(e,{duration:1.1})'],
  [
    '7. Окно «Связаться» не закрывается от случайного сдвига страницы (Lenis ещё доезжает после клика, на телефоне дрожит адресная строка) — только после прокрутки на 80 px',
    'window.addEventListener(`scroll`,()=>Lc.forEach(e=>e.matches(`:popover-open`)&&e.hidePopover()),{passive:!0})',
    'Lc.forEach(e=>e.addEventListener(`toggle`,t=>{t.newState===`open`&&(e.dataset.y=window.scrollY)})),window.addEventListener(`scroll`,()=>Lc.forEach(e=>e.matches(`:popover-open`)&&Math.abs(window.scrollY-(+e.dataset.y||0))>80&&e.hidePopover()),{passive:!0})',
  ],
  [
    '8. Счётчики «30 лет»: ширина числа фиксирована, подпись «лет» не прыгает при переходе 9 → 10',
    'e.textContent=`0`,mi.to(n,{v:t,',
    'e.style.minWidth=e.offsetWidth+`px`,e.style.textAlign=`right`,e.textContent=`0`,mi.to(n,{v:t,',
  ],
  [
    '9. Гармошка направлений: позиции анимаций при прокрутке пересчитываются, как только панель раскрылась',
    'setTimeout(()=>$.refresh(),850)',
    't.querySelector(`.dir__panel`)?.addEventListener(`transitionend`,e=>e.propertyName===`grid-template-rows`&&$.refresh(),{once:!0})',
  ],
];

// ---------- HTML ----------
const items = JSON.parse(await fs.readFile(path.join(here, '.cache/items.json'), 'utf8'));
const byTitle = new Map(items.map((i) => [`${i.dir}|${norm(i.title)}`, i]));
const homePhotos = JSON.parse(await fs.readFile(path.join(here, 'home-photos.json'), 'utf8'));
let html = await fs.readFile(path.join(orig, 'index.html'), 'utf8');
html = patch(
  html,
  [
    ['стили правок', '<link rel="stylesheet" href="_astro/index.BsvzqLH5.css">', '<link rel="stylesheet" href="_astro/index.BsvzqLH5.css"><link rel="stylesheet" href="_astro/motion-fixes.css">'],
  ],
  'index.html',
);
html = html.replace(/Полный\s+каталог\s+коллекции\s+—\s+по\s+запросу/, 'Работы коллекции на&nbsp;одной странице');
// Карта Google и маршрут в Яндекс Картах (contacts.mjs)
html = dropCatalogPopover(fixContacts(html));
// Тексты без примет машинного текста (texts.mjs, 17.12.2026)
html = redirs(html);
for (const [prefix, text] of HOME_TEXT) html = retext(html, prefix, text);
// wget превратил якоря в «index.html#about» — возвращаем как на живом сайте, иначе не работает плавная прокрутка
html = html.replace(/href="index\.html#/g, 'href="#');
// «Смотреть коллекцию» вместо «Запросить каталог»: полного каталога пока нет, кнопку галерея попросила убрать (17.12.2026)
html = html.replace(
  /<button class="btn btn--solid"([^>]*popovertarget="catalog-popover"[^>]*>)Запросить каталог<\/button>/,
  '<span class="dirs__cta-actions"><a class="btn btn--solid" href="/catalog/">Смотреть коллекцию</a></span>',
);
// работы в лентах направлений ведут на страницы изделий
const dirOf = { stone: 'stone', mosaic: 'mosaic', lacquer: 'lacquer' };
let linked = 0;
html = html.replace(/<li class="dir[ "][\s\S]*?(?=<li class="dir[ "]|<\/ol>)/g, (block) => {
  const dir = block.match(/id="dir-btn-(\w+)"/)?.[1];
  // 19. Камень: лента собирается заново — 11 работ галереи (17.12.2026) в порядке её архива,
  // на новых обработанных фото (первый ракурс из каталога). Разметка карточки — как у живого сайта.
  if (dir === 'stone') {
    const cards = [...block.matchAll(/<li class="work"[^>]*>[\s\S]*?<\/li>/g)];
    if (!cards.length) throw new Error('нет карточек камня на главной');
    const tpl = cards[0][0];
    const altPrefix = tpl.match(/alt="([^«"]*)«/)?.[1] ?? '';
    const stone = items.filter((i) => i.dir === 'stone');
    const html = stone
      .map((it) => {
        const img = it.images[0];
        const ws = Object.keys(img.files).map(Number).filter((w) => w <= 1600).sort((a, b) => a - b);
        const url = (w) => img.files[w].replace(/^\//, '');
        return tpl
          .replace(/--ar:\s*[\d.]+/, `--ar: ${(img.w / img.h).toFixed(4)}`)
          .replace(/ src="[^"]*"/, ` src="${url(ws.find((w) => w >= 960) ?? ws.at(-1))}"`)
          .replace(/srcset="[^"]*"/, `srcset="${ws.map((w) => `${url(w)} ${w}w`).join(', ')}"`)
          .replace(/alt="[^"]*"/, `alt="${altPrefix}«${it.title}»"`)
          .replace(/ width="\d+"/, ` width="${img.w}"`)
          .replace(/ height="\d+"/, ` height="${img.h}"`)
          .replace(/(class="work__title"[^>]*>)[\s\S]*?(<\/span>)/, `$1«${it.title}»$2`);
      })
      .join('');
    const start = cards[0].index;
    const end = cards.at(-1).index + cards.at(-1)[0].length;
    block = block.slice(0, start) + html + block.slice(end);
  }
  // 18. Состав лент по просьбе галереи (content.mjs): снятые работы убираем, новые встают на их место
  block = block.replace(/(<li class="work"[^>]*>)([\s\S]*?)(<\/li>)/g, (m, open, body) => {
    const title = body.match(/class="work__title"[^>]*>([\s\S]*?)<\/span>/)?.[1].replace(/&nbsp;| /g, ' ').replace(/^«|»$/g, '').trim();
    if (!isRemoved({ dir, title })) return m;
    const add = HOME_ADD.find((a) => a.dir === dir && a.replaces === title);
    if (!add) return '';
    const it = byTitle.get(`${dir}|${norm(add.title)}`);
    const ph = homePhotos[add.title];
    if (!it || !ph) throw new Error('нет данных для новой работы на главной: ' + add.title);
    const ws = Object.keys(ph.files).map(Number).sort((a, b) => a - b);
    const srcset = ws.map((w) => `${ph.files[w]} ${w}w`).join(', ');
    const src = ph.files[ws.find((w) => w >= 960) ?? ws.at(-1)];
    const alt = `${it.dirName} «${it.title}»`;
    return m
      .replace(/--ar:\s*[\d.]+/, `--ar: ${(ph.w / ph.h).toFixed(4)}`)
      .replace(/ src="[^"]*"/, ` src="${src}"`)
      .replace(/srcset="[^"]*"/, `srcset="${srcset}"`)
      .replace(/alt="[^"]*"/, `alt="${alt}"`)
      .replace(/sizes="[^"]*"/, 'sizes="(min-width: 900px) 18vw, 84vw"')
      .replace(/ width="\d+"/, ` width="${ph.w}"`)
      .replace(/ height="\d+"/, ` height="${ph.h}"`)
      .replace(/(class="work__title"[^>]*>)[\s\S]*?(<\/span>)/, `$1«${it.title}»$2`)
      .replace(/(class="work__meta[^"]*"[^>]*>)[\s\S]*?(<\/span>)/, `$1${it.size}$2`);
  });
  return block.replace(/(<li class="work"[^>]*>)([\s\S]*?)(<\/li>)/g, (m, open, body, close) => {
    const title = body.match(/class="work__title"[^>]*>([\s\S]*?)<\/span>/)?.[1].replace(/&nbsp;| /g, ' ').replace(/^«|»$/g, '').trim();
    const it = byTitle.get(`${dirOf[dir]}|${norm(title)}`);
    if (!it) return m;
    // размер из таблицы галереи, если он отличается от живого сайта («Родник»)
    if (it.size) body = body.replace(/(class="work__meta[^"]*"[^>]*>)[\s\S]*?(<\/span>)/, `$1${it.size}$2`);
    linked++;
    // 17. «Подробнее» под подписью: видно, что в работу можно перейти.
    // Широкие панно на ПК занимают до половины экрана — для них нужны картинки крупнее, чем у узких фигур
    const ar = parseFloat(open.match(/--ar:\s*([\d.]+)/)?.[1] ?? '1');
    let b = body.replace(/(<p class="work__caption"[^>]*>[\s\S]*?)(<\/p>)/, `$1<span class="work__more t-label" aria-hidden="true">Подробнее<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" focusable="false"><path d="M2 8h11M9 4l4 4-4 4"/></svg></span>$2`);
    if (ar > 1.2) b = b.replace(/sizes="[^"]*"/, 'sizes="(min-width: 900px) 46vw, 80vw"');
    return `${open}<a class="work__link" href="${it.url}">${b}</a>${close}`;
  });
});
if (linked < 30) throw new Error('ссылок на работы меньше ожидаемого: ' + linked);
// 15. Стрелки у лент работ; подсказка «Листайте» остаётся скрытой от экранных дикторов, а кнопки — нет
const arrow = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="${d}"/></svg>`;
const nav = `<span class="works-nav"><button class="works-nav__btn" type="button" data-works-prev aria-label="Предыдущие работы">${arrow('M15 5l-7 7 7 7')}</button><button class="works-nav__btn" type="button" data-works-next aria-label="Следующие работы">${arrow('M9 5l7 7-7 7')}</button></span>`;
let hints = 0;
html = html.replace(/<div class="works-hint" data-works-hint aria-hidden="true" (data-astro-cid-\w+)><span class="works-hint__track" \1>([\s\S]*?)<\/span><\/span><span class="works-hint__cue t-label" \1>([\s\S]*?)<\/span><\/div>/g, (m, cid, track, cue) => {
  hints++;
  return `<div class="works-hint" data-works-hint ${cid}><span class="works-hint__track" aria-hidden="true" ${cid}>${track}</span></span><span class="works-hint__cue t-label" aria-hidden="true" ${cid}>${cue}</span>${nav}</div>`;
});
if (hints !== 3) throw new Error('лент со стрелками: ' + hints);
html = addCollection(html);
html = html.replace(/(<script type="module" src="_astro\/index\.astro[^"]*"><\/script>)/, '$1<script type="module" src="_astro/works-nav.js"></script>');
if (!html.includes('works-nav.js')) throw new Error('не подключил works-nav.js');


let js = await fs.readFile(path.join(orig, JS), 'utf8');
js = patch(js, jsFixes, JS);

await fs.writeFile(path.join(site, 'index.html'), html);
await fs.writeFile(path.join(site, JS), js);
await fs.copyFile(path.join(here, 'motion-fixes.css'), path.join(site, '_astro/motion-fixes.css'));
await fs.copyFile(path.join(here, 'works-nav.js'), path.join(site, '_astro/works-nav.js'));
console.log('главная: правок JS', jsFixes.length, '· ссылок на работы', linked);
for (const [why] of jsFixes) console.log(' ', why);
