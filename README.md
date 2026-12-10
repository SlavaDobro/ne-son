# ne-son.ru: доработка сайта

Превью для согласования: https://slavadobro.github.io/ne-son/ (закрыто от поисковиков). Живой сайт ne-son.ru не затрагивается.

- `site/`: готовый статический сайт (главная с исправленными анимациями, каталог, 59 страниц работ).
- `original/`: копия живого сайта, из которой собирается главная.
- `tools/`: скрипты сборки. `patch-home.mjs` правит главную, `build.mjs` собирает каталог и страницы работ, `cutout.py` → `cutclean.py` → `cutouts.mjs` убирают фон с фото, `pages.mjs` готовит копию для GitHub Pages.

Локально: `cd tools && npm install && node serve.mjs`, затем http://localhost:4321/.
Каждый пуш в `main` пересобирает превью на GitHub Pages.
