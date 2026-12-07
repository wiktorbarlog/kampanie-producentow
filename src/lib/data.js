import { formatLabel } from '@/config/variant'
import { campaigns, models, placements, producers } from '@/data/mock'

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]))

export const producerById = byId(producers)
export const modelById = byId(models)
export const campaignById = byId(campaigns)

/** Kolor producenta jako zmienna CSS. Nieznany producent: szary. */
export function producerColor(producerId) {
  const n = producerById[producerId]?.color
  return n ? `var(--producer-${n})` : 'var(--color-neutral-500)'
}

/** Nazwa modelu z pozycji: model z katalogu albo wpisany ręcznie. */
export function modelName(p) {
  return modelById[p.modelId]?.name ?? p.modelName ?? ''
}

/** Rezerwacje aktywne w danym dniu (bez kampanii „Odrzucony”). */
export function activeOn(date, list = placements) {
  return list.filter(
    (p) => p.start <= date && date <= p.end && campaignById[p.campaignId]?.status !== 'Odrzucony',
  )
}

/** Klucz toru: format, ranking TOP 3 i pozycja. */
export function laneKey(p) {
  return [p.formatId, p.top3Class ?? '', p.top3Season ?? '', p.position ?? 'x'].join('|')
}

/** Kolizje pozycji: dwie rezerwacje na tym samym torze w nakładających się dniach (reguła R-F4: kolizja jest dozwolona, ale zgłaszana). */
export function positionConflicts(list = placements) {
  const placed = list.filter((p) => p.position != null && campaignById[p.campaignId]?.status !== 'Odrzucony')
  const out = []
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i]
      const b = placed[j]
      if (laneKey(a) !== laneKey(b)) continue
      const start = a.start > b.start ? a.start : b.start
      const end = a.end < b.end ? a.end : b.end
      if (start <= end) out.push({ a, b, start, end })
    }
  }
  return out
}

/** Etykieta toru, np. „TOP 3 · Premium · Zimowe · P3”. */
export function placementLabel(p) {
  const name = formatLabel(p.formatId)
  const ranking = p.formatId === 'top3' ? ` · ${p.top3Class} · ${p.top3Season}` : ''
  const pos = p.position ? ` · P${p.position}` : ''
  return `${name}${ranking}${pos}`
}
