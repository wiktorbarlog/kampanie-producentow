import { getState } from '@/lib/store'

/** Koszt kampanii producenta w roku (bez odrzuconych, koszt nieznany = 0). */
export function plannedCost(producerId, year, campaigns = getState().campaigns) {
  return campaigns
    .filter((c) => c.producerId === producerId && c.status !== 'Odrzucony' && c.year === year)
    .reduce((s, c) => s + (c.cost ?? 0), 0)
}

/** Kolor różnicy z tokenów diff-*: dodatnia zielona, ujemna pomarańczowa. Znak niesie tę samą informację. */
export function diffClass(value) {
  return value > 0 ? 'text-diff-positive' : value < 0 ? 'text-diff-negative' : ''
}
