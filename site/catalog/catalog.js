// Каталог и страница изделия «Не Сон»: шапка, меню, фильтр, быстрый просмотр, галерея с увеличением.
(() => {
  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- шапка: прячется при прокрутке вниз ----------
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    html.classList.toggle('is-scrolled', y > 24);
    if (!html.classList.contains('menu-open')) html.classList.toggle('header-hidden', y > 320 && y > lastY);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- меню ----------
  const menu = $('[data-menu]');
  const toggle = $('[data-menu-toggle]');
  const label = $('[data-menu-label]');
  const setMenu = (open) => {
    html.classList.toggle('menu-open', open);
    html.classList.remove('header-hidden');
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Закрыть' : 'Меню';
    html.style.overflow = open ? 'hidden' : '';
  };
  if (menu && toggle) {
    toggle.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
    menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && html.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // ---------- всплывающее окно связи: рядом с кнопкой, на телефоне снизу ----------
  let trigger = null;
  $$('[popovertarget]').forEach((b) => b.addEventListener('click', () => (trigger = b)));
  $$('[data-contact-popover]').forEach((pop) =>
    pop.addEventListener('toggle', (e) => {
      if (e.newState !== 'open' || !trigger) return;
      const r = trigger.getBoundingClientRect();
      const w = pop.offsetWidth, h = pop.offsetHeight;
      if (innerWidth < 600) {
        Object.assign(pop.style, { left: '1rem', right: '1rem', bottom: '1rem', top: 'auto', width: 'auto' });
        return;
      }
      const below = r.bottom + 12 + h < innerHeight;
      Object.assign(pop.style, {
        left: `${Math.min(Math.max(16, r.left), innerWidth - w - 16)}px`,
        top: below ? `${r.bottom + 12}px` : `${Math.max(16, r.top - h - 12)}px`,
        right: 'auto',
        bottom: 'auto',
        width: '',
      });
    }),
  );

  // ---------- фильтр по направлениям ----------
  const filters = $('[data-filters]');
  if (filters) {
    const chips = $$('[data-filter]', filters);
    const groups = $$('[data-group]');
    const empty = $('[data-empty]');
    const apply = (dir, { scroll = false } = {}) => {
      if (!chips.some((c) => c.dataset.filter === dir)) dir = 'all';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === dir)));
      let shown = 0;
      groups.forEach((g) => {
        const on = dir === 'all' || g.dataset.group === dir;
        g.hidden = !on;
        if (on) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      const url = new URL(location.href);
      if (dir === 'all') url.searchParams.delete('dir');
      else url.searchParams.set('dir', dir);
      history.replaceState(null, '', url);
      // после смены фильтра список начинается сразу под панелью
      // (прокрутка вверх возвращает шапку, поэтому её высоту вычитаем всегда)
      if (scroll) {
        const top = $('[data-catalog]').getBoundingClientRect().top + scrollY - filters.offsetHeight - $('.header').offsetHeight;
        if (scrollY > top) scrollTo({ top, behavior: 'instant' });
      }
      // выбранный пункт целиком в поле зрения ленты (и при открытии по ссылке с ?dir=)
      const on = chips.find((c) => c.dataset.filter === dir);
      const strip = on.parentElement;
      const l = on.offsetLeft - strip.offsetLeft, r = l + on.offsetWidth;
      if (l < strip.scrollLeft || r > strip.scrollLeft + strip.clientWidth)
        strip.scrollTo({ left: l - 16, behavior: scroll && !reduce.matches ? 'smooth' : 'instant' });
      document.dispatchEvent(new CustomEvent('catalog:filter'));
    };
    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter, { scroll: true })));
    apply(new URLSearchParams(location.search).get('dir') ?? 'all');
  }

  // ---------- страница изделия: ракурсы ----------
  const track = $('[data-track]');
  if (track) {
    const slides = $$('.wp__slide', track);
    const thumbs = $$('[data-go]');
    const counter = $('[data-current]');
    const go = (i) => track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth' });
    thumbs.forEach((t) => t.addEventListener('click', () => go(+t.dataset.go)));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = slides.indexOf(e.target);
          thumbs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
          if (counter) counter.textContent = i + 1;
        }),
      { root: track, threshold: 0.6 },
    );
    slides.forEach((s) => io.observe(s));
  }

  // ---------- страница изделия: просмотр с увеличением ----------
  const lb = $('[data-lightbox]');
  if (lb) {
    const shots = JSON.parse($('#lightbox-data').textContent);
    const vp = $('[data-lb-viewport]', lb);
    const im = $('[data-lb-img]', lb);
    const cap = $('[data-lb-caption]', lb);
    const tip = $('[data-lb-tip]', lb);
    const ZOOM = 2.6;
    let idx = 0, zoomed = false, x = 0, y = 0, opener = null;

    const apply = () => (im.style.transform = zoomed ? `translate(${x}px, ${y}px) scale(${ZOOM})` : '');
    const clamp = () => {
      // картинка не уезжает за край окна
      const w = im.offsetWidth * ZOOM, h = im.offsetHeight * ZOOM;
      const vw = vp.clientWidth, vh = vp.clientHeight;
      const ox = im.offsetLeft, oy = im.offsetTop;
      const minX = Math.min(vw - w - ox, (vw - w) / 2 - ox), maxX = Math.max(-ox, (vw - w) / 2 - ox);
      const minY = Math.min(vh - h - oy, (vh - h) / 2 - oy), maxY = Math.max(-oy, (vh - h) / 2 - oy);
      x = Math.min(maxX, Math.max(minX, x));
      y = Math.min(maxY, Math.max(minY, y));
    };
    const zoomAt = (cx, cy) => {
      const r = vp.getBoundingClientRect();
      const px = cx - r.left - im.offsetLeft, py = cy - r.top - im.offsetTop;
      // точка под пальцем остаётся на месте
      x = px - px * ZOOM;
      y = py - py * ZOOM;
      zoomed = true;
      clamp();
      vp.classList.add('is-zoomed');
      if (im.dataset.big && im.src !== im.dataset.big) {
        const hi = new Image();
        hi.src = im.dataset.big;
        hi.decode().then(() => zoomed && (im.src = hi.src), () => {});
      }
      tip.textContent = 'Двигайте фото мышью или стрелками, «−» отдаляет';
      apply();
    };
    const unzoom = () => {
      zoomed = false;
      x = y = 0;
      vp.classList.remove('is-zoomed');
      tip.textContent = 'Нажмите на фото или «+», чтобы приблизить';
      apply();
    };
    const show = (i) => {
      idx = (i + shots.length) % shots.length;
      unzoom();
      const s = shots[idx];
      im.src = s.src;
      im.dataset.big = s.big;
      im.alt = s.alt;
      cap.textContent = shots.length > 1 ? `${s.alt.split(': ').pop()} — ${idx + 1} из ${shots.length}` : s.alt.split(': ').pop();
    };
    $$('[data-open]').forEach((b) =>
      b.addEventListener('click', () => {
        opener = b;
        show(+b.dataset.open);
        lb.showModal();
        html.style.overflow = 'hidden';
      }),
    );
    lb.addEventListener('close', () => {
      html.style.overflow = '';
      opener?.focus();
    });
    $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
    $('[data-lb-prev]', lb)?.addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', lb)?.addEventListener('click', () => show(idx + 1));
    // клавиатура: «+» приближает к центру, «−»/«0» отдаляет; при увеличении стрелки двигают фото, без него листают
    const PAN = 80;
    lb.addEventListener('keydown', (e) => {
      if (e.key === '+' || e.key === '=') {
        const r = im.getBoundingClientRect();
        if (!zoomed) zoomAt(r.left + r.width / 2, r.top + r.height / 2);
        return;
      }
      if ((e.key === '-' || e.key === '0') && zoomed) return unzoom();
      const arrows = { ArrowLeft: [PAN, 0], ArrowRight: [-PAN, 0], ArrowUp: [0, PAN], ArrowDown: [0, -PAN] };
      if (!(e.key in arrows)) return;
      if (zoomed) {
        e.preventDefault();
        x += arrows[e.key][0];
        y += arrows[e.key][1];
        clamp();
        apply();
      } else if (shots.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) show(idx + (e.key === 'ArrowLeft' ? -1 : 1));
    });

    // нажатие — приблизить/отдалить; перетаскивание — двигать; свайп без увеличения — листать
    let down = null, moved = false;
    vp.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, sx: x, sy: y };
      moved = false;
      vp.setPointerCapture(e.pointerId);
    });
    vp.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        vp.classList.add('is-dragging');
      }
      if (moved && zoomed) {
        x = down.sx + dx;
        y = down.sy + dy;
        clamp();
        apply();
      }
    });
    const up = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      vp.classList.remove('is-dragging');
      if (!moved) {
        // при захвате указателя target — всегда окно просмотра, поэтому попадание считаем по координатам
        const r = im.getBoundingClientRect();
        const onImg = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (onImg || zoomed) zoomed ? unzoom() : zoomAt(e.clientX, e.clientY);
        else lb.close();
      } else if (!zoomed && shots.length > 1 && Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      down = null;
    };
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', () => {
      down = null;
      vp.classList.remove('is-dragging');
    });
    addEventListener('resize', () => zoomed && (clamp(), apply()));
  }
})();
