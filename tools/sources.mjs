// Какие фото из папки клиента «Каталог casaricca» идут в каталог.
// Работы, которые уже есть на сайте, связываются по названию (title) —
// для них берутся фото в высоком разрешении и дополнительные ракурсы.
// Работы, которых на сайте нет, добавляются как новые (dir + title).

const ROOT = 'Каталог casaricca/Каталог casaricca';
const STONE = `${ROOT}/Камнерезные работы`;
const FIG = 'Каталог casaricca/Фигурки 17.12/Фигурки';
const BOX = `${ROOT}/Шкатулки`;
const MOS = `${ROOT}/1.Флорентийская мозаика`;
const LAC = `${ROOT}/2. Лаковая живопись`;

const shots = (dir, files) => files.map((f) => `${dir}/${f}`);

export const localSources = [
  // Камнерезное искусство: 11 работ, которые галерея оставила на сайте 17.12.2026, в порядке её архива «Фигурки».
  // Обработанные фото на едином бежевом фоне. Остальные камнерезные работы сняты (STONE_ONLY в content.mjs).
  { dir: 'stone', title: 'Пётр I', slug: 'petr-i', files: shots(`${FIG}/1.Петр 1`, ['Петр1.jpeg', 'Петр 2.jpeg', 'Петр3.jpeg']) },
  { dir: 'stone', title: 'Щелкунчик', files: shots(`${FIG}/2.Щелкунчик/После обработки`, ['Щелкунчик 1.jpeg', 'Щелкунчик 2.jpeg', 'Щелкунчик 3.jpeg']) },
  { dir: 'stone', title: 'Антракт', files: shots(`${FIG}/3.Антракт`, ['Антракт 1.jpeg', 'Антракт2.jpeg']) },
  { dir: 'stone', title: 'А. С. Пушкин', files: shots(`${FIG}/4.Пушкин/Полсе обработки`, ['Пушкин 1.jpeg', 'Пушкин 2.jpeg', 'Пушкин 3.jpeg']) },
  { dir: 'stone', title: 'Овинник', slug: 'ovinnik', files: shots(`${FIG}/5.Амбарный/После обработки`, ['Амбарный 1.jpeg', 'Амбарный 2.jpeg']) },
  { dir: 'stone', title: 'Цветение', slug: 'cvetenie', files: shots(`${FIG}/6.Ваза с розой/После обработки`, ['1.jpeg', '2.jpeg', '3.jpeg']) },
  { dir: 'stone', title: 'Кактус', files: shots(`${FIG}/7.Кактус/После обработки`, ['Кактус 1.jpeg', 'Кактус 2.jpeg']) },
  { dir: 'stone', title: 'Мышиный король', slug: 'myshinyj-korol', files: shots(`${FIG}/8.Мышинный король/После обработки`, ['Мышинный король1.jpeg', 'Мышинный король2.jpeg', 'Мышинный король3.jpeg']) },
  { dir: 'stone', title: 'Пушкарь', files: shots(`${FIG}/9.Пушкарь/Обработанные фото`, ['Пушкарь 1.jpeg', 'Пушкарь2.jpeg', 'Пушкарь 3.jpeg']) },
  { dir: 'stone', title: 'Сокольничий', slug: 'sokolnichij', files: shots(`${FIG}/10.Сокольничий/Полсе обработки`, ['Сокольничий.jpeg', 'Сокольничий2.jpeg', 'Сокольничий3.jpeg']) },
  { dir: 'stone', title: 'Рыбак', slug: 'rybak', files: shots(`${FIG}/11.Рыбак/Рыбак`, ['Рыбак1.jpeg', 'Рыбак2.jpeg', 'Рыбак3.jpeg']) },

  // Шкатулки — отдельная папка у клиента, на сайте их пока нет
  { dir: 'boxes', title: 'Малахит', slug: 'malahit', files: shots(`${BOX}/Малахит`, ['IMG_3124.jpeg', 'IMG_3125.jpeg', 'IMG_3126.jpeg']) },
  { dir: 'boxes', title: 'Лазурит', slug: 'lazurit', files: shots(`${BOX}/Лазурит`, ['IMG_3119.jpeg', 'IMG_3120.jpeg', 'IMG_3127.jpeg']) },
  { dir: 'boxes', title: 'Чароит', slug: 'charoit', files: shots(`${BOX}/Чароит`, ['IMG_3084.JPG', 'IMG_3085.JPG', 'IMG_3087.JPG']) },
  { dir: 'boxes', title: 'Тигровый глаз', slug: 'tigrovyj-glaz', files: shots(`${BOX}/Тигровый глаз`, ['IMG_3072 теплый.jpg', 'IMG_3078.JPG', 'IMG_3079.JPG']) },
  { dir: 'boxes', title: 'Василёк', slug: 'vasilek', files: shots(`${BOX}/Василек`, ['IMG_3109.jpeg', 'IMG_3110.jpeg', 'IMG_3111.jpeg']) },
  { dir: 'boxes', title: 'Колли', slug: 'kolli', files: shots(`${BOX}/Колли`, ['IMG_3100.JPG', 'IMG_3101.JPG', 'IMG_3102.JPG']) },
  { dir: 'boxes', title: 'Красный диван', slug: 'krasnyj-divan', files: shots(`${BOX}/Красный диван`, ['IMG_3112.jpeg', 'IMG_3114.jpeg']) },
  { dir: 'boxes', title: 'Лес', slug: 'les', files: shots(`${BOX}/Лес`, ['IMG_3137.jpeg', 'IMG_3138.jpeg', 'IMG_3139.jpeg']) },
  { dir: 'boxes', title: 'Лимон', slug: 'limon', files: shots(`${BOX}/Лимон`, ['IMG_3134.jpeg', 'IMG_3135.jpeg', 'IMG_3136.jpeg']) },
  { dir: 'boxes', title: 'Лотос', slug: 'lotos', files: shots(`${BOX}/Лотос`, ['IMG_3146.jpeg', 'IMG_3147.jpeg', 'IMG_3148.jpeg']) },
  { dir: 'boxes', title: 'Сальвадор Дали', slug: 'salvador-dali', files: shots(`${BOX}/Сальвадор Дали`, ['IMG_3095.JPG', 'IMG_3096.JPG', 'IMG_3098.JPG']) },

  // Флорентийская мозаика: исходники в высоком разрешении для увеличения
  { dir: 'mosaic', title: 'Цветы в терракотовой вазе', files: [`${MOS}/14. Цветы в терракотовой вазе/флорентийская мозаика голандские цветы.png`] },
  { dir: 'mosaic', title: 'Грация в движении', files: [`${MOS}/7. Грация в движении (балерина 1)/Флорентийская мозаика. Панно  - Грация в движении.png`] },
  { dir: 'mosaic', title: 'Сокол', files: [`${MOS}/13. Сокол/Флорентийская мозаика. Панно  - Сокол.png`] },
  { dir: 'mosaic', title: 'Лицо горы', files: [`${MOS}/16. Лицо горы/Флорентийская мозаика. Панно   лицо - горы.png`] },
  { dir: 'mosaic', title: 'Ловец снов', files: [`${MOS}/11. ловец снов/Флорентийская мозаика. Панно  - Ловец снов.png`] },
  { dir: 'mosaic', title: 'Осознание', files: [`${MOS}/2. Осознание/Флорентийская мозаика. Панно  - осознание.png`] },
  { dir: 'mosaic', title: 'Орёл', files: [`${MOS}/12. Орел/Флорентийская мозаика. Панно  - Орел.png`] },
  { dir: 'mosaic', title: 'Скала', files: [`${MOS}/10. Скала (голова лошади)/флорентийская мозаика Лошадь.png`] },
  { dir: 'mosaic', title: 'Состояние танго', files: [`${MOS}/6. Состояние танго/Флорентийская мозаика. Панно  - Танго.png`] },
  { dir: 'mosaic', title: 'Африка', slug: 'afrika', files: [`${MOS}/1. Африка/Флорентийская мозаика. Панно  - Африка.png`] },
  { dir: 'mosaic', title: 'The Lovers II', slug: 'the-lovers-ii', files: [`${MOS}/3. The Lovers II/Флорентийская мозаика. Панно  - The Lovers II.png`] },
  { dir: 'mosaic', title: 'Вдумчивый подход к выбору вина', slug: 'vybor-vina', files: [`${MOS}/4. Вдумчивый подход к выбору вина/Флорентийская мозаика. Панно  - Вдумчивый подход к выбору вина.png`] },
  { dir: 'mosaic', title: 'Две стороны истины', slug: 'dve-storony-istiny', files: [`${MOS}/5. Две стороны истины/Флорентийская мозаика. Панно  - Две стороны истины.png`] },
  { dir: 'mosaic', title: 'Тигрёнок', slug: 'tigrenok', files: [`${MOS}/15. Тигренок/Флорентийская мозаика. Панно  - тигренок.jpg`] },

  // Лаковая миниатюра
  { dir: 'lacquer', title: 'Большой театр', files: [`${LAC}/Панно Большой театр.png`] },
  { dir: 'lacquer', title: 'Маски', files: [`${LAC}/Панно Маски.png`] },
  { dir: 'lacquer', title: '1812 год', files: [`${LAC}/Панно 1812 год.png`] },
  { dir: 'lacquer', title: 'Уральские сказы', files: [`${LAC}/Панно Уральские сказы.png`] },
  { dir: 'lacquer', title: 'Русский ковчег', files: [`${LAC}/Панно Русский ковчег.png`] },
  { dir: 'lacquer', title: 'Часы времени', files: [`${LAC}/Панно Часы времени.png`] },
];
