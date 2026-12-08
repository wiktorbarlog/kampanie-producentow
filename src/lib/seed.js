import { ACTION_FORMAT, PACKAGES } from '@/config/variant'
import { ANCHOR, budgets, campaigns, models, placements, producers } from '@/data/mock'
import { addDays, todayIso } from '@/lib/format'

const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5

/** Działania z pakietu, z formatem podpowiedzianym z nazwy (R-F6). */
export function packageActions(name) {
  return (PACKAGES[name] ?? []).map(([category, action, info = '']) => ({ category, action, info, start: '', end: '', formatId: ACTION_FORMAT[action] ?? '' }))
}

/**
 * Dane demo. Wszystkie daty przesuwamy o różnicę między dziś a ANCHOR,
 * żeby scenariusze (Branding 7/8, Nowe 8/8, TOP 3 3/3) zawsze dotyczyły dnia uruchomienia.
 */
export function buildSeed(today = todayIso()) {
  const shift = dayNumber(today) - dayNumber(ANCHOR)
  const d = (iso) => (iso ? addDays(iso, shift) : iso)
  return {
    version: 1,
    producers: producers.map((p) => ({ archived: false, ...p })),
    models: models.map((m) => ({ ...m })),
    campaigns: campaigns.map((c) => ({
      coProducerIds: [],
      tireModel: '',
      costNote: '',
      notes: '',
      usage: [],
      conditions: {},
      ...c,
      year: +d(c.start).slice(0, 4),
      start: d(c.start),
      end: d(c.end),
      planDate: d(c.planDate) ?? '',
      actions: packageActions(c.package),
      updatedAt: null,
      updatedBy: null,
    })),
    placements: placements.map((p) => ({ ...p, start: d(p.start), end: d(p.end) })),
    budgets: budgets.map((b) => ({ ...b, year: b.year + (+d(ANCHOR).slice(0, 4) - +ANCHOR.slice(0, 4)) })),
    capacity: { new: 8, value: 8 },
  }
}
