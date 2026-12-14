export const fields = [
    ['grams', 'Вес с отходами, г', 50], ['kg', 'Цена пластика, ₽/кг', 1300], ['hours', 'Время печати, ч', 1.5], ['kw', 'Средняя мощность, кВт', .15], ['tariff', 'Электричество, ₽/кВт·ч', 7], ['printer', 'Стоимость принтера, ₽', 30000], ['life', 'Плановый ресурс, ч', 3000], ['labor', 'Ручная работа, мин', 15], ['rate', 'Цена труда, ₽/ч', 240], ['pack', 'Упаковка и прочие расходы, ₽', 25], ['reserve', 'Резерв на брак, %', 10], ['fee', 'Комиссии + налог от цены, %', 24], ['price', 'Цена продажи, ₽', 400], ['target', 'Целевой остаток, ₽', 100]
] as const;
export type CalcKey = typeof fields[number][0];
export const calcDefaults = Object.fromEntries(fields.map(([k, , v]) => [k, String(v)])) as Record<CalcKey, string>;
export function calculate(raw: Record<CalcKey, string>) { const v = (k: CalcKey) => Math.max(0, Number(raw[k]) || 0); const fee = v('fee') / 100; if (v('life') <= 0 || fee >= 1)
    return null; const base = v('grams') / 1000 * v('kg') + v('hours') * v('kw') * v('tariff') + v('printer') / v('life') * v('hours'); const cost = base * (1 + v('reserve') / 100) + v('labor') / 60 * v('rate') + v('pack'); const profit = v('price') * (1 - fee) - cost; return { cost, profit, targetPrice: (cost + v('target')) / (1 - fee), perHour: v('hours') > 0 ? profit / v('hours') : NaN }; }
export function videoInfo(url: string) { try {
    const u = new URL(url);
    if (u.protocol !== 'https:')
        return null;
    const rt = u.hostname === 'rutube.ru' && /^\/video\/([a-f0-9]{32})\/?$/.exec(u.pathname);
    if (rt)
        return { platform: 'RUTUBE', src: 'https://rutube.ru/play/embed/' + rt[1] };
    const yt = ['www.youtube.com', 'youtube.com'].includes(u.hostname) && u.pathname === '/watch' ? u.searchParams.get('v') : u.hostname === 'youtu.be' ? u.pathname.slice(1) : null;
    if (yt && /^[A-Za-z0-9_-]{11}$/.test(yt))
        return { platform: 'YouTube', src: 'https://www.youtube-nocookie.com/embed/' + yt };
    return null;
}
catch {
    return null;
} }
export function download(name: string, content: string, type: string) { const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
export const templates = [['products', 'Товары', ['SKU', 'Версия', 'Название', 'Лицензия / ссылка', 'Материал', 'Цвет', 'Граммы', 'Часы печати', 'Себестоимость ₽', 'Цена ₽', 'Остаток']], ['orders', 'Заказы', ['ID', 'Канал', 'SKU', 'Количество', 'Срок', 'Статус', 'Цена ₽', 'Расходы ₽', 'Трек']], ['prints', 'Печать', ['Дата', 'Принтер', 'Проект 3MF', 'Партия', 'Время ч', 'Граммы', 'Годные', 'Брак', 'Причина']], ['materials', 'Материалы', ['Код катушки', 'Тип', 'Цвет', 'Поставщик', 'Остаток г', 'Цена ₽', 'Дата вскрытия']]] as const;
