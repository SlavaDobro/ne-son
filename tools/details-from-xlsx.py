# Описания, материалы и размеры работ из таблицы галереи → tools/details.json (коммитится, сборке Python не нужен).
# Запуск из папки tools: python details-from-xlsx.py "../Каталог casaricca/Для сайта 15.12.2026.xlsx"
import json, re, sys
import openpyxl

def title_of(name):
    m = re.search(r'«([^»]+)»?', name)
    return (m.group(1) if m else name).strip()

def paras(text):
    text = (text or '').replace('\r', '').strip()
    out = []
    for p in re.split(r'\n\s*\n|\n', text):
        p = re.sub(r'[ \t]{2,}', ' ', p).strip()
        if p:
            out.append(p)
    return out

def materials(text):
    main = aux = ''
    for line in (text or '').splitlines():
        line = line.strip().rstrip('.')
        if line.lower().startswith('основные материалы:'):
            main = re.sub(r'\s{2,}', ' ', line.split(':', 1)[1]).strip()
        elif line.lower().startswith('вспомогательные материалы:'):
            aux = re.sub(r'\s{2,}', ' ', line.split(':', 1)[1]).strip()
    return main, aux

DIRS = {'Флорентийская_мозаика': 'mosaic', 'Лаковая_живопись': 'lacquer'}
wb = openpyxl.load_workbook(sys.argv[1], read_only=True)
out = []
for ws in wb:
    rows = list(ws.iter_rows(values_only=True))
    hdr = [str(h).strip() if h else '' for h in rows[0]]
    col = {h: i for i, h in enumerate(hdr) if h}
    for r in rows[1:]:
        name = r[col['Название']]
        if not name:
            continue
        w, l = r[col['Ширина']], r[col['Длина']]
        main, aux = materials(r[col['Материал']])
        out.append({
            'dir': DIRS[ws.title],
            'title': title_of(name),
            'size': f'{w} × {l} см' if w and l else '',
            'materials': main,
            'base': aux,
            'description': paras(r[col['Детальное описание']]),
        })
json.dump(out, open('details.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'работ')
