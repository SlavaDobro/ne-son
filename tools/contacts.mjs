// Блок «Контакты» (главная и подвал всех страниц): карта Google вместо Яндекс Карт, без рекламы,
// а ссылка ведёт на построение маршрута в Яндекс Картах (просьба галереи 17.12.2026).
// Общая правка для patch-home.mjs (главная) и build.mjs (подвал каталога и страниц работ).
export const GEO = { lat: 55.755479, lon: 37.402598 };
export const ROUTE_URL = `https://yandex.ru/maps/?rtext=~${GEO.lat}%2C${GEO.lon}&rtt=auto`;
const MAP_URL = `https://maps.google.com/maps?q=${GEO.lat},${GEO.lon}&amp;hl=ru&amp;z=16&amp;output=embed`;

export function fixContacts(html) {
  const before = html;
  html = html
    .replace('<!-- Яндекс Карта (виджет без ключа API), приглушена под палитру бренда -->', '<!-- Карта Google (без ключа API), приглушена под палитру бренда; маршрут — в Яндекс Картах -->')
    .replace(/(<iframe class="contacts__map-frame"[^>]*?) src="https:\/\/yandex\.ru\/map-widget\/[^"]*"/, `$1 src="${MAP_URL}" referrerpolicy="no-referrer-when-downgrade"`)
    .replace(/(<a class="contacts__map-link[^"]*" href=")https:\/\/yandex\.ru\/maps\/\?text=[^"]*("[^>]*>)Открыть в Яндекс Картах ↗/, `$1${ROUTE_URL}$2Построить маршрут в&nbsp;Яндекс Картах ↗`);
  if (html === before || html.includes('map-widget') || !html.includes(ROUTE_URL)) throw new Error('contacts.mjs: не нашёл карту или ссылку на Яндекс Карты в блоке контактов');
  return html;
}

// Окно «Запросить каталог»: кнопку галерея попросила убрать (полного каталога пока нет), окно без кнопки не нужно
export function dropCatalogPopover(html) {
  const out = html.replace(/<div class="contact-pop" id="catalog-popover"[^>]*>[\s\S]*?<\/ul><\/div>/, '');
  if (out === html) throw new Error('contacts.mjs: не нашёл окно «Запросить каталог»');
  return out;
}
