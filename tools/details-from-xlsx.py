# Описания, материалы и размеры работ из таблицы галереи → tools/details.json (коммитится, сборке Python не нужен).
# Запуск из папки tools, все таблицы галереи сразу:
# python details-from-xlsx.py "../Каталог casaricca/Для сайта 15.12.2026.xlsx" "../Каталог casaricca/Выгрузка для сайта 17.12.2026.xlsx"
import json, re, sys
import openpyxl

# Названия в таблице, которые на сайте короче
ALIASES = {'Муза вдохновения. Антракт': 'Антракт'}

def title_of(name):
    m = re.search(r'«([^»]+)»?', name)
    t = (m.group(1) if m else name).strip()
    return ALIASES.get(t, t)

def paras(text):
    text = (text or '').replace('\r', '').strip()
    out = []
    # Заголовок, слитый с текстом без точки: «Пушкарь»: ода мужеству в камне Скульптура является… — на странице он лишний
    text = re.sub(r'^«[^»]+»:[^.\n]{0,60}?\s(?=[А-ЯЁ][а-яё])', '', text)
    for p in re.split(r'\n\s*\n|\n', text):
        p = re.sub(r'[ \t]{2,}', ' ', p).strip()
        if p:
            out.extend(split_long(p))
    return out

# Сплошной текст в 1500+ знаков на странице не читается: делим по предложениям на абзацы около 500 знаков
def split_long(p, size=500):
    if len(p) <= size * 1.4:
        return [p]
    parts, cur = [], ''
    for s in re.split(r'(?<=[.!?…])\s+(?=[«А-ЯЁA-Z])', p):
        if cur and len(cur) + len(s) > size:
            parts.append(cur)
            cur = s
        else:
            cur = f'{cur} {s}'.strip()
    if cur:
        if parts and len(cur) < 160:
            parts[-1] += ' ' + cur
        else:
            parts.append(cur)
    return parts

def materials(text):
    main = aux = ''
    for line in (text or '').splitlines():
        line = line.strip().rstrip('.')
        if line.lower().startswith('основные материалы:'):
            main = re.sub(r'\s{2,}', ' ', line.split(':', 1)[1]).strip()
        elif line.lower().startswith('вспомогательные материалы:'):
            aux = re.sub(r'\s{2,}', ' ', line.split(':', 1)[1]).strip()
        elif line.lower().startswith('вставки:'):
            main = (main + '; вставки: ' if main else '') + re.sub(r'\s{2,}', ' ', line.split(':', 1)[1]).strip()
    return main, aux

DIRS = {'Флорентийская_мозаика': 'mosaic', 'Лаковая_живопись': 'lacquer', 'Камнерезная композиция': 'stone'}
out = []
sheets = [ws for f in sys.argv[1:] for ws in openpyxl.load_workbook(f, read_only=True)]
for ws in sheets:
    rows = list(ws.iter_rows(values_only=True))
    hdr = [str(h).strip() if h else '' for h in rows[0]]
    col = {h: i for i, h in enumerate(hdr) if h}
    for r in rows[1:]:
        name = r[col['Название']]
        if not name:
            continue
        if 'Размер' in col:  # камень: размер одной строкой, «30 х 20 х 18 см» или только высота «26,5 см»
            raw = re.sub(r'\s+', ' ', str(r[col['Размер']] or '')).strip()
            size = re.sub(r'\s*[хx×]\s*', ' × ', raw)
            if size and re.fullmatch(r'[\d,]+ см', size):
                size = 'высота ' + size
        else:
            w, l = r[col['Ширина']], r[col['Длина']]
            size = f'{w} × {l} см' if w and l else ''
        main, aux = materials(r[col['Материал']])
        main = re.sub(r',(?=\S)', ', ', main)  # «кахолонг,обсидиан»
        main = re.sub(r'\.\s*Вставки:', '; вставки:', main)
        desc = r[col['Детальное описание']] if 'Детальное описание' in col else r[col[next(h for h in col if h.startswith('Описание'))]]
        out.append({
            'dir': DIRS[ws.title],
            'title': title_of(name),
            'size': size,
            'materials': main,
            'base': aux,
            'description': paras(desc),
        })
json.dump(out, open('details.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'работ')
