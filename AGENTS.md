# AGENTS.md: ne-son.ru

Статическая копия сайта ne-son.ru (Astro, исходников нет) с доработками поверх собранных файлов. Ответы пользователю по-русски.

## Запуск (из корня проекта)

```bash
npm install --prefix tools         # один раз: sharp
node tools/serve.mjs site 4321     # рабочая копия → http://localhost:4321/
node tools/serve.mjs original 4322 # живой сайт как есть, для сравнения
```

В Claude Code: `preview_start` с именем `ne-son-site` (настроено в `.claude/launch.json`). Если порт 4321 занят другим проектом (его же берёт Astro у ilab-clinic.ru), превью выдаёт соседний порт через переменную `PORT`, `serve.mjs` её слушается. Адрес смотри в ответе `preview_start`.

## Сборка (из папки `tools/`)

Готовые файлы лежат в `site/` и закоммичены. Пересобирай после правок:

- `node patch-home.mjs` пересобирает главную из `original/` + `motion-fixes.css`, `works-nav.js`, `collection-link.mjs`. Нужен `.cache/items.json`.
- `node build.mjs` пересобирает каталог и 59 страниц работ (`templates.mjs`). Нужны `.cache/home.html`, `.cache/images.json`, `.cache/cutouts.json`.
- `node analytics.mjs` ставит на все страницы счётчик Яндекс Метрики и метки Вебмастера из `content.mjs` (METRIKA_ID, VERIFY). Запускать после `build.mjs` и `patch-home.mjs`: они пересоздают страницы без счётчика. На превью GitHub Pages блок вырезается.
- `node release.mjs` собирает архив для заказчика `releases/ne-son-site-ДАТА.zip` (в git нет): папка `site` без неиспользуемых картинок и инструкция по загрузке на хостинг. Порядок: `build.mjs` → `patch-home.mjs` → `analytics.mjs` → `release.mjs`.
- `node pages.mjs` собирает копию для GitHub Pages с префиксом `/ne-son/` в `.cache/pages`. Локально нужен только для проверки: на GitHub это делает Actions.

Фото меняются редко, это отдельный конвейер. Ему нужна папка клиента `Каталог casaricca/`, её нет в git:
`npm run images` → `node build.mjs`. Вырезка фона (`python cutout.py` → `python cutclean.py` → `node cutouts.mjs` → `CUTOUTS=1 node build.mjs`) выключена с 15.12: оставляла ореол по контуру. Без `CUTOUTS=1` камень и шкатулки на студийных фото.
Python запускать без `-I`: пакеты стоят в user site-packages.
Python нужен и для `release.mjs` (упаковка zip), и для `details-from-xlsx.py`. В сессии Claude Code команда `python` попадает на заглушку Microsoft Store («Python was not found»): перед запуском поставь настоящий первым в PATH, в bash `export PATH="/c/Python314:$PATH"`. В обычном терминале пользователя `python` работает.
После переустановки Windows 19.12.2026 из пакетов стоит только `openpyxl`. Для вырезки фона (выключена) понадобятся `rembg`, `pillow`, `numpy`, `scipy`: ставить, только если её вернут.

Состав коллекции и тексты:
- `tools/content.mjs`: снятые работы (REMOVED), состав и порядок камня (STONE_ONLY) и новые работы в лентах главной (HOME_ADD). После правки запусти `node build.mjs`, затем `node patch-home.mjs`. Страницы снятых работ build.mjs удаляет сам.
- Описания работ на сайте переписаны (без примет ИИ-текста) и лежат в `tools/descriptions.json` поверх таблицы. Новое описание из таблицы для работы с правкой не покажется, пока не удалите её строку из `descriptions.json` (build.mjs предупредит). Тексты главной и направлений: `tools/texts.mjs`.
- Описания, материалы и размеры берутся из таблиц галереи, всех сразу: `python details-from-xlsx.py "../Каталог casaricca/Для сайта 15.12.2026.xlsx" "../Каталог casaricca/Выгрузка для сайта 17.12.2026.xlsx"` → `tools/details.json` (коммитится).
- Если фото работы поменялись, а адрес тот же, сначала удали её старые `site/catalog/img/<slug>-*.webp`: `npm run images` готовые файлы не перезаписывает.
- Фото новых работ для главной: `node home-photos.mjs` → `site/_astro/extra/` и `tools/home-photos.json`.

`tools/.cache/` в git нет. Если пропал `home.html`, восстанови его одним запросом: `curl -s https://ne-son.ru/ -o tools/.cache/home.html`.

## Проверка

Автотестов нет. Каждую правку интерфейса проверяй в браузере на ~1440 и 390 (и 320 на переполнение) реальной прокруткой. Смотри консоль и горизонтальную прокрутку (`scrollWidth`).
Скрипты сборки сами падают, если не нашли место правки. Сообщение об ошибке говорит, что сломалось.

## Нельзя без прямой просьбы пользователя

- **`git push`**: любой пуш в `main` сразу обновляет превью для заказчика https://slavadobro.github.io/ne-son/. Разрешение действует на один пуш; коммитить локально можно.
- Трогать живой сайт ne-son.ru: ничего туда не публиковать. Читать можно, по одному запросу с паузами.
- Коммитить материалы клиента: `Каталог casaricca/`, брендбук PDF, отчёты `.docx` (в `.gitignore`).
- Упоминать Claude в коммитах и PR, ставить `Co-Authored-By`, менять `git config` (коммиты только от имени пользователя).
- Править `original/`: это эталонная копия живого сайта, все правки идут в `tools/` и пересобираются в `site/`.
