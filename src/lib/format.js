import { CURRENCY } from '@/config/variant'

const money = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 0,
})

/** Kwota w walucie wariantu, np. „38 000 USD”. Brak wartości: „—”. */
export function formatMoney(value) {
  if (value == null) return '—'
  return money.format(value)
}

/** „2026-12-03” → „03.12.2026” */
export function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

/** „2026-12-03” → „03.12” */
export function formatShortDate(iso) {
  if (!iso) return '—'
  const [, m, d] = iso.split('-')
  return `${d}.${m}`
}

/** Dzisiejsza data lokalna jako „YYYY-MM-DD”. */
export function todayIso() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Przesuwa datę ISO o podaną liczbę dni. */
export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return date.toISOString().slice(0, 10)
}
