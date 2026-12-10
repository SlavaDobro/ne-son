// 15. Ленты работ в «Направлениях»: мышью тянутся, стрелки листают по одной карточке.
// Копируется в site/_astro/works-nav.js скриптом patch-home.mjs.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

for (const strip of document.querySelectorAll('[data-drag-scroll]')) {
  // Карточки — ссылки с фото, и браузер начинал перетаскивать их как файл:
  // перетаскивание ленты сразу обрывалось. Запрещаем родное перетаскивание внутри ленты.
  strip.addEventListener('dragstart', (e) => e.preventDefault());

  const hint = strip.parentElement?.querySelector('[data-works-hint]');
  const prev = hint?.querySelector('[data-works-prev]');
  const next = hint?.querySelector('[data-works-next]');
  if (!prev || !next) continue;

  const step = () => {
    const card = strip.querySelector('.work');
    const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    return card ? card.offsetWidth + gap : strip.clientWidth * 0.8;
  };
  const go = (dir) => strip.scrollBy({ left: dir * step(), behavior: reduce.matches ? 'instant' : 'smooth' });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  const sync = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = strip.scrollLeft >= max - 2;
  };
  strip.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(strip);
  sync();
}
