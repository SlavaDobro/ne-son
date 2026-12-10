// 16. «Коллекция» в большом меню — на главной и на внутренних страницах одинаково (в шапке её нет: шапка остаётся как на живом сайте).
// Пункты меню I–V ведут к разделам главной; коллекция — отдельная страница, поэтому вместо номера стрелка.
const ARROW = '<svg class="menu__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';

export function addCollection(html, href = '/catalog/') {
  const cid = html.match(/class="menu__item" (data-astro-cid-\w+)/)?.[1];
  if (!cid) throw new Error('не нашёл пункты меню');
  const item = `<li class="menu__item menu__item--page" ${cid}><a class="menu__link" href="${href}" ${cid}><span class="menu__mask" ${cid}><span class="menu__text" ${cid}><span class="menu__num t-label" ${cid}>${ARROW}</span>Коллекция</span></span></a></li>`;
  const out = html.replace(/(<ol class="menu__list"[\s\S]*?)(<\/ol>)/, `$1${item}$2`);
  if (!out.includes('menu__item--page')) throw new Error('не добавил «Коллекцию» в меню');
  return out;
}
