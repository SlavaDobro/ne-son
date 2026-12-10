// Какие фото из папки клиента «Каталог casaricca» идут в каталог.
// Работы, которые уже есть на сайте, связываются по названию (title) —
// для них берутся фото в высоком разрешении и дополнительные ракурсы.
// Работы, которых на сайте нет, добавляются как новые (dir + title).

const ROOT = 'Каталог casaricca/Каталог casaricca';
const STONE = `${ROOT}/Камнерезные работы`;
const BOX = `${ROOT}/Шкатулки`;
const MOS = `${ROOT}/1.Флорентийская мозаика`;
const LAC = `${ROOT}/2. Лаковая живопись`;

const shots = (dir, files) => files.map((f) => `${dir}/${f}`);

export const localSources = [
  // Камнерезное искусство: совпадают с сайтом — берём все ракурсы
  { dir: 'stone', title: 'Щелкунчик', files: shots(`${STONE}/Щелкунчик`, ['IMG_3154.jpeg', 'IMG_3155.jpeg', 'IMG_3157.jpeg']) },
  { dir: 'stone', title: 'А. С. Пушкин', files: shots(`${STONE}/Пушкин`, ['IMG_3178.jpeg', 'IMG_3179.jpeg', 'IMG_3180.jpeg']) },
  { dir: 'stone', title: 'Кактус', files: shots(`${STONE}/Кактус`, ['IMG_3169.jpeg', 'IMG_3170.jpeg']) },
  { dir: 'stone', title: 'Пушкарь', files: shots(`${STONE}/Пушкарь`, ['IMG_3190.jpeg', 'IMG_3191.jpeg', 'IMG_3193.jpeg']) },
  // Камнерезное искусство: новых на сайте нет
  { dir: 'stone', title: 'Пётр I', slug: 'petr-i', files: shots(`${STONE}/Петр 1`, ['IMG_3183.jpeg', 'IMG_3184.jpeg', 'IMG_3186.jpeg']) },
  { dir: 'stone', title: 'Выпуск птиц на волю', slug: 'vypusk-ptic-na-volyu', files: shots(`${STONE}/Выпуск птиц на волю`, ['IMG_3410.jpeg', 'IMG_3411.jpeg', 'IMG_3426.jpeg']) },
  { dir: 'stone', title: 'Крысиный король', slug: 'krysinyj-korol', files: shots(`${STONE}/Крысиный король`, ['IMG_3427.jpeg', 'IMG_3428.jpeg']) },
  { dir: 'stone', title: 'Курочка Ряба', slug: 'kurochka-ryaba', files: shots(`${STONE}/Курочка Ряба`, ['IMG_3414.jpeg', 'IMG_3415.jpeg', 'IMG_3425.jpeg']) },
  { dir: 'stone', title: 'Лев', slug: 'lev', files: shots(`${STONE}/Лев`, ['IMG_3164.jpeg', 'IMG_3165.jpeg', 'IMG_3166.jpeg']) },
  { dir: 'stone', title: 'Носорог', slug: 'nosorog', files: shots(`${STONE}/Носорог`, ['IMG_3401.jpeg', 'IMG_3402.jpeg']) },
  { dir: 'stone', title: 'Овинник', slug: 'ovinnik', files: shots(`${STONE}/Овинник`, ['IMG_3176.jpeg', 'IMG_3177.jpeg']) },
  { dir: 'stone', title: 'Роза', slug: 'roza', files: shots(`${STONE}/Роза`, ['IMG_3405.jpeg', 'IMG_3406.jpeg']) },
  { dir: 'stone', title: 'Россия', slug: 'rossiya', files: shots(`${STONE}/Россия`, ['IMG_3198.jpeg', 'IMG_3199.jpeg', 'IMG_3200.jpeg', 'IMG_3201.jpeg']) },
  { dir: 'stone', title: 'Сокол и заяц', slug: 'sokol-i-zayac', files: shots(`${STONE}/Сокол и заяц`, ['IMG_3397.jpeg', 'IMG_3398.jpeg', 'IMG_3429.jpeg']) },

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
