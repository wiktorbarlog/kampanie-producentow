import { FORMATS, PROMOTION_TYPES, formatLabel } from '@/config/variant'
import { placementLabel, producerById } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'
import { slugify } from '@/lib/text'

// Pobieranie media planu: Excel (.xlsx) i PDF (wydruk przeglądarki). Oba korzystają z tych samych danych,
// zbudowanych z bieżącego stanu edytora, więc niezapisane zmiany też trafiają do pliku.

const date = (iso) => (iso ? formatDate(iso) : '')
const formatName = (id) => FORMATS.find((f) => f.id === id)?.label ?? ''

function promotionRows(promo = {}) {
  const t = promo.type ?? 'none'
  const rows = [['Typ', PROMOTION_TYPES[t]?.label ?? t]]
  if (promo.prize) rows.push([t === 'gift' ? 'Gadżet' : 'Nagroda', promo.prize])
  if (promo.registrationUrl) rows.push(['Link rejestracji', promo.registrationUrl])
  if (t === 'discount') {
    if (promo.discountKind === 'code') rows.push(['Kod rabatowy', promo.discountCode ?? ''])
    else rows.push(['Rabat', promo.discountValue ? `${promo.discountValue}%` : ''])
  }
  if (t === 'custom') {
    rows.push(['Nazwa', promo.customName ?? ''])
    if (promo.description) rows.push(['Opis', promo.description])
  }
  return rows
}

/**
 * Dane media planu do pobrania.
 * d: szkic z edytora, reservations: rezerwacje kampanii, sentence: zdanie warunków (to samo co „Podgląd”), models: modele producenta.
 */
export function mediaPlanDocument({ d, reservations = [], sentence, models = [] }) {
  const producer = producerById[d.producerId]
  const co = (d.coProducerIds ?? []).map((id) => producerById[id]?.name).filter(Boolean)
  const c = d.conditions ?? {}
  const pickedModels = models.filter((m) => c.modelIds?.includes(m.id)).map((m) => m.name)
  const basics = [
    ['Producent', producer?.name ?? ''],
    ...(co.length ? [['Współfinansowanie', co.join(', ')]] : []),
    ['Kampania', d.name],
    ['Status', d.status],
    ['Pakiet', d.package],
    ['Start', date(d.start)],
    ['Koniec', date(d.end)],
    ['Koszt kampanii', d.cost == null ? 'nieznany' : formatMoney(d.cost)],
    ['Uwagi do kosztu', d.costNote],
    ['Data media planu', date(d.planDate)],
    ['Zakres produktów', d.tireModel],
  ].filter(([, v]) => v)
  const conditions = [
    ['Warunek', sentence],
    ['Zakres', c.scope === 'models' ? `Wybrane modele: ${pickedModels.join(', ') || '—'}` : 'Wszystkie produkty marki'],
    ['Sezony', c.seasons?.length ? c.seasons.join(', ') : 'bez ograniczenia'],
    ['Minimalna liczba sztuk', String(c.minQty ?? 1)],
    ...(c.minSize || c.maxSize ? [['Rozmiar', c.minSize && c.maxSize ? `${c.minSize}–${c.maxSize}″` : c.minSize ? `od ${c.minSize}″` : `do ${c.maxSize}″`]] : []),
    ...(c.other ? [['Inne warunki', c.other]] : []),
  ]
  return {
    title: d.name || 'Media plan',
    producer: producer?.name ?? '',
    fileName: `media-plan-${slugify(d.name || producer?.name || 'kampania')}`,
    sections: [
      { title: 'Dane podstawowe', rows: basics },
      { title: 'Typ kampanii', rows: promotionRows(d.promotion) },
      { title: 'Warunki promocji', rows: conditions },
    ],
    actions: {
      head: ['Lp.', 'Kategoria', 'Działanie', 'Format', 'Od', 'Do', 'Informacje'],
      rows: (d.actions ?? []).map((a, i) => [
        String(i + 1), a.category ?? '', a.action ?? '', formatName(a.formatId),
        date(a.start || d.start), date(a.end || d.end), a.info ?? '',
      ]),
    },
    placements: {
      head: ['Format', 'Pozycja', 'Od', 'Do'],
      rows: reservations.map((p) => [
        p.formatId === 'badge' ? formatLabel('badge') : placementLabel(p).replace(/ · P\d+$/, ''),
        p.formatId === 'badge' ? '—' : p.position ? String(p.position) : 'do rozmieszczenia',
        date(p.start), date(p.end),
      ]),
    },
    usage: (d.usage ?? []).map((u) => [u.label, `${formatMoney(u.used)} z ${formatMoney(u.pool)} (${u.pool ? Math.round((u.used / u.pool) * 100) : 0}%)`]),
  }
}

/** Plik .xlsx: jeden arkusz w układzie dokumentu (sekcje, potem tabele działań i rezerwacji). */
export async function downloadXlsx(doc) {
  const { default: writeExcelFile } = await import('write-excel-file/universal')
  const bold = (value) => ({ value, fontWeight: 'bold' })
  const head = (cells) => cells.map((v) => ({ value: v, fontWeight: 'bold', backgroundColor: '#E8E8E6' }))
  const rows = [[{ value: doc.title, fontWeight: 'bold', fontSize: 14 }], []]
  for (const s of doc.sections) {
    rows.push([bold(s.title)])
    s.rows.forEach(([k, v]) => rows.push([k, { value: v ?? '', wrap: true }]))
    rows.push([])
  }
  rows.push([bold(`Działania (${doc.actions.rows.length})`)], head(doc.actions.head), ...doc.actions.rows.map((r) => r.map((v) => ({ value: v, wrap: true }))), [])
  rows.push([bold('Formaty na stronie')], head(doc.placements.head), ...doc.placements.rows, [])
  if (doc.usage.length) rows.push([bold('Sell-out')], ...doc.usage)
  // Jednakowa liczba kolumn w każdym wierszu (wymóg biblioteki przy pustych komórkach).
  const width = Math.max(...rows.map((r) => r.length))
  const data = rows.map((r) => [...r.map((c) => (c === '' ? null : c)), ...Array(width - r.length).fill(null)])
  const blob = await writeExcelFile(data, {
    sheet: 'Media plan',
    columns: [{ width: 24 }, { width: 26 }, { width: 34 }, { width: 16 }, { width: 12 }, { width: 12 }, { width: 34 }],
  }).toBlob()
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: `${doc.fileName}.xlsx` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
