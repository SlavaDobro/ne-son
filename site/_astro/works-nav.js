// 15, 17. Ленты работ в «Направлениях»: мышью тянутся, стрелки листают по одной карточке,
// под лентой — миниатюры всех работ направления; текущая подсвечена, по клику лента едет к работе.
// Копируется в site/_astro/works-nav.js скриптом patch-home.mjs.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const behavior = () => (reduce.matches ? 'instant' : 'smooth');

for (const strip of document.querySelectorAll('[data-drag-scroll]')) {
  // Карточки — ссылки с фото, и браузер начинал перетаскивать их как файл:
  // перетаскивание ленты сразу обрывалось. Запрещаем родное перетаскивание внутри ленты.
  strip.addEventListener('dragstart', (e) => e.preventDefault());

  const hint = strip.parentElement?.querySelector('[data-works-hint]');
  const prev = hint?.querySelector('[data-works-prev]');
  const next = hint?.querySelector('[data-works-next]');
  if (!prev || !next) continue;
  const cards = [...strip.querySelectorAll('.work')];

  // Позиция карточки в координатах прокрутки ленты (с учётом отступа прокрутки на телефоне)
  const padStart = () => parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
  const leftOf = (card) => strip.scrollLeft + card.getBoundingClientRect().left - strip.getBoundingClientRect().left - padStart();

  const step = () => {
    const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    return cards[0] ? cards[0].offsetWidth + gap : strip.clientWidth * 0.8;
  };
  prev.addEventListener('click', () => strip.scrollBy({ left: -step(), behavior: behavior() }));
  next.addEventListener('click', () => strip.scrollBy({ left: step(), behavior: behavior() }));

  // Миниатюры: берём самый маленький вариант фото из srcset карточки
  const thumbs = cards.map((card, i) => {
    const img = card.querySelector('img');
    const title = card.querySelector('.work__title')?.textContent.trim() ?? '';
    const src = (img?.getAttribute('srcset') || img?.getAttribute('src') || '').split(',')[0].trim().split(' ')[0];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'works-thumb';
    b.style.setProperty('--ar', card.style.getPropertyValue('--ar') || '1');
    b.setAttribute('aria-label', `Показать ${title}`);
    b.innerHTML = `<img src="${src}" alt="" loading="lazy" decoding="async" draggable="false">`;
    b.addEventListener('click', () => strip.scrollTo({ left: leftOf(card), behavior: behavior() }));
    return b;
  });
  if (thumbs.length > 1) {
    const row = document.createElement('div');
    row.className = 'works-thumbs';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Все работы направления');
    row.append(...thumbs);
    hint.insertBefore(row, hint.querySelector('.works-nav'));
    hint.classList.add('has-thumbs');
  }

  let current = -1;
  const sync = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = strip.scrollLeft >= max - 2;
    if (thumbs.length < 2) return;
    // текущая — та, чей левый край ближе всего к началу ленты; в самом конце — последняя
    let i = 0;
    if (next.disabled) i = cards.length - 1;
    else {
      let best = Infinity;
      cards.forEach((c, k) => {
        const d = Math.abs(c.getBoundingClientRect().left - strip.getBoundingClientRect().left - padStart());
        if (d < best) (best = d), (i = k);
      });
    }
    if (i === current) return;
    current = i;
    thumbs.forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    // на телефоне ряд миниатюр сам прокручивается к текущей
    const row = thumbs[i].parentElement;
    const t = thumbs[i];
    if (t.offsetLeft < row.scrollLeft || t.offsetLeft + t.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: t.offsetLeft - row.clientWidth / 2 + t.offsetWidth / 2, behavior: behavior() });
    }
  };
  let raf = 0;
  strip.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  new ResizeObserver(() => sync()).observe(strip);
  sync();
}
