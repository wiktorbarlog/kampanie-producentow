import { formatLabel } from '@/config/variant'
import { getState } from '@/lib/store'
import { todayIso } from '@/lib/format'

// Wyszukiwanie po id zawsze w bieżącym stanie (zmiany z magazynu są od razu widoczne).
const cache = new WeakMap()
function index(list) {
  if (!cache.has(list)) cache.set(list, Object.fromEntries(list.map((x) => [x.id, x])))
  return cache.get(list)
}
const lookup = (key) => new Proxy({}, { get: (_, id) => index(getState()[key])[id] })

export const producerById = lookup('producers')
export const modelById = lookup('models')
export const campaignById = lookup('campaigns')

/** Producenci do list wyboru: bez archiwalnych, alfabetycznie. */
export function activeProducers(producers = getState().producers) {
  return producers.filter((p) => !p.archived).sort((a, b) => a.name.localeCompare(b.name, 'pl'))
}

// Kolor producenta: numer z palety design systemu (1–14, biały tekst) albo własny HEX z „Dodaj producenta”.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const DARK_TEXT = '#1a1a1a'

/** Czytelniejszy tekst na tle HEX (biały albo prawie czarny) i jego kontrast WCAG. */
export function textOn(hex) {
  const l = luminance(hex)
  const onWhite = 1.05 / (l + 0.05)
  const onDark = (l + 0.05) / (luminance(DARK_TEXT) + 0.05)
  return onWhite >= onDark ? { color: 'white', contrast: onWhite } : { color: DARK_TEXT, contrast: onDark }
}

/** Kolor producenta: zmienna CSS z palety albo własny HEX. Nieznany producent: szary. */
export function producerColor(producerId) {
  const c = producerById[producerId]?.color
  if (typeof c === 'string') return c
  return c ? `var(--producer-${c})` : 'var(--muted-foreground)'
}

/** Kolor tekstu na tle producenta: biały dla palety (kontrast ≥ 4.5:1), dla HEX liczony. */
export function producerTextColor(producerId) {
  const c = producerById[producerId]?.color
  return typeof c === 'string' ? textOn(c).color : 'white'
}

/** Nazwa modelu z pozycji: model z katalogu albo wpisany ręcznie. */
export function modelName(p) {
  return modelById[p.modelId]?.name ?? p.modelName ?? ''
}

const rejected = (p) => campaignById[p.campaignId]?.status === 'Odrzucony'

/** Rezerwacje aktywne w danym dniu (R-F7: bez kampanii „Odrzucony”). */
export function activeOn(date, list = getState().placements) {
  return list.filter((p) => p.start <= date && date <= p.end && !rejected(p))
}

/** Klucz toru: format, ranking TOP 3 i pozycja. */
export function laneKey(p) {
  const ranking = p.formatId === 'top3' ? [p.top3Class, p.top3Season] : ['', '']
  return [p.formatId, ...ranking, p.position ?? 'x'].join('|')
}

const overlap = (a, b) => {
  const start = a.start > b.start ? a.start : b.start
  const end = a.end < b.end ? a.end : b.end
  return start <= end ? { start, end } : null
}

/** Kolizje pozycji: dwie rezerwacje na tym samym torze w nakładających się dniach (R-F4: dozwolona, ale zgłaszana). */
export function positionConflicts(list = getState().placements) {
  const placed = list.filter((p) => p.position != null && !rejected(p))
  const out = []
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i]
      const b = placed[j]
      if (laneKey(a) !== laneKey(b)) continue
      const o = overlap(a, b)
      if (o) out.push({ a, b, ...o })
    }
  }
  return out
}

/** Rezerwacje, z którymi kolidowałaby rezerwacja `p` (do ostrzeżenia przed zapisem). */
export function conflictsFor(p, list = getState().placements) {
  if (p.position == null) return []
  return list.filter((x) => x.id !== p.id && laneKey(x) === laneKey(p) && !rejected(x) && overlap(x, p))
}

/** Etykieta toru, np. „TOP 3 · Premium · Zimowe · P3”. */
export function placementLabel(p) {
  const ranking = p.formatId === 'top3' ? ` · ${p.top3Class} · ${p.top3Season}` : ''
  const pos = p.position ? ` · P${p.position}` : ''
  return `${formatLabel(p.formatId)}${ranking}${pos}`
}

const CLOSED = ['Zakończony', 'Rozliczony', 'Odrzucony']

/** Faza kampanii z dzisiejszej daty (kompendium §11). Pusta = brak pigułki. */
export function phaseOf(c, today = todayIso()) {
  if (!c.start || !c.end) return 'bez dat'
  if (today < c.start) return 'przed startem'
  if (today <= c.end) return 'trwa'
  return CLOSED.includes(c.status) ? '' : 'minęła data końca'
}
