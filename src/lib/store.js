import { useSyncExternalStore } from 'react'
import { buildSeed } from '@/lib/seed'
import { normalizeHex, normalizeName, slugify } from '@/lib/text'

// Wspólny stan aplikacji: producenci, modele, kampanie, rezerwacje, budżety i pojemności formatów.
// Zapis w localStorage (kompendium §12.8 pkt 9): odświeżenie strony nie gubi zmian. „Przywróć dane demo” wraca do seed.
const KEY = 'kp.data.v1'
const listeners = new Set()

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.version === 1) return saved
  } catch {
    // uszkodzony zapis: wracamy do danych demo
  }
  return buildSeed()
}

let state = load()

export const getState = () => state

function set(patch) {
  state = { ...state, ...patch }
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useStore(select = (s) => s) {
  return select(useSyncExternalStore(subscribe, () => state))
}

export function resetDemo() {
  set(buildSeed())
}

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const now = () => new Date().toISOString()
const HOMEPAGE = ['branding', 'new', 'value', 'top3']

// ---------- Budżety ----------

const emptyBudget = (producerId, year) => ({ producerId, year, h1: 0, h2: 0, method: '', invoiceStatus: 'brak', invoice: '', resultsSettled: false, terms: '' })

export function budgetOf(budgets, producerId, year) {
  return budgets.find((b) => b.producerId === producerId && b.year === year) ?? emptyBudget(producerId, year)
}

export function updateBudget(producerId, year, patch) {
  const exists = state.budgets.some((b) => b.producerId === producerId && b.year === year)
  set({
    budgets: exists
      ? state.budgets.map((b) => (b.producerId === producerId && b.year === year ? { ...b, ...patch } : b))
      : [...state.budgets, { ...emptyBudget(producerId, year), ...patch }],
  })
}

// ---------- Producenci i modele (kompendium §9) ----------

/** Dodaje producenta. Zwraca { producer } albo { error }. Duplikat bez względu na wielkość liter i polskie znaki. */
export function addProducer({ name, segment = '', parent = '', terms = '', color: hex = '' }, year) {
  const clean = name.trim()
  if (clean.length < 2 || clean.length > 60) return { error: 'Nazwa producenta ma od 2 do 60 znaków.' }
  if (state.producers.some((p) => normalizeName(p.name) === normalizeName(clean))) return { error: 'Taki producent już istnieje.' }
  let id = slugify(clean)
  while (state.producers.some((p) => p.id === id)) id += '-2'
  if (hex && !normalizeHex(hex)) return { error: 'Kolor wpisz jako HEX, np. #1A73E8.', field: 'color' }
  const used = new Set(state.producers.filter((p) => !p.archived).map((p) => p.color))
  const color = normalizeHex(hex) ?? Array.from({ length: 14 }, (_, i) => i + 1).find((n) => !used.has(n)) ?? (state.producers.length % 14) + 1
  const producer = { id, name: clean, segment, parent: parent || undefined, color, archived: false }
  set({
    producers: [...state.producers, producer],
    budgets: terms ? [...state.budgets, { ...emptyBudget(id, year), terms }] : state.budgets,
  })
  return { producer }
}

/**
 * Usuwa producenta razem z jego modelami, budżetami, kampaniami i rezerwacjami.
 * W kampaniach współfinansowanych znika tylko z listy współproducentów. Zwraca migawkę do „Cofnij”.
 */
export function removeProducer(id) {
  const snapshot = { producers: state.producers, models: state.models, budgets: state.budgets, campaigns: state.campaigns, placements: state.placements }
  const gone = new Set(state.campaigns.filter((c) => c.producerId === id).map((c) => c.id))
  set({
    producers: state.producers.filter((p) => p.id !== id).map((p) => (p.parent === id ? { ...p, parent: undefined } : p)),
    models: state.models.filter((m) => m.producerId !== id),
    budgets: state.budgets.filter((b) => b.producerId !== id),
    campaigns: state.campaigns
      .filter((c) => !gone.has(c.id))
      .map((c) => (c.coProducerIds?.includes(id) ? { ...c, coProducerIds: c.coProducerIds.filter((x) => x !== id) } : c)),
    placements: state.placements.filter((p) => !gone.has(p.campaignId) && p.producerId !== id),
  })
  return snapshot
}

/** Ile kampanii i rezerwacji zniknie razem z producentem (do okna potwierdzenia). */
export function producerFootprint(id) {
  const gone = new Set(state.campaigns.filter((c) => c.producerId === id).map((c) => c.id))
  return { campaigns: gone.size, placements: state.placements.filter((p) => gone.has(p.campaignId) || p.producerId === id).length }
}

/** Przywraca stan sprzed usunięcia producenta (toast „Cofnij”). */
export function restoreSnapshot(snapshot) {
  set(snapshot)
}

/** Dodaje model (nazwa unikalna w obrębie producenta). Zwraca { model } albo { error }. */
export function addModel(producerId, name, season = 'Zimowe') {
  const clean = name.trim()
  if (!clean) return { error: 'Wpisz nazwę modelu.' }
  const existing = state.models.find((m) => m.producerId === producerId && normalizeName(m.name) === normalizeName(clean))
  if (existing) return { model: existing }
  const model = { id: uid('m'), producerId, name: clean, season }
  set({ models: [...state.models, model] })
  return { model }
}

// ---------- Rezerwacje (kompendium §6) ----------

/** Zapisuje rezerwację. Rezerwacja kampanii na stronie głównej ma automatyczne oznaczenie na te same daty (R-F5). */
export function savePlacement(placement) {
  const p = { ...placement, id: placement.id ?? uid('p') }
  const isNew = !state.placements.some((x) => x.id === p.id)
  let list = isNew ? [...state.placements, p] : state.placements.map((x) => (x.id === p.id ? p : x))
  if (p.campaignId && HOMEPAGE.includes(p.formatId)) {
    const badge = list.find((x) => x.requiredBy === p.id)
    if (badge) list = list.map((x) => (x === badge ? { ...x, start: p.start, end: p.end } : x))
    else list = [...list, { id: uid('b'), campaignId: p.campaignId, producerId: p.producerId, formatId: 'badge', position: null, start: p.start, end: p.end, requiredBy: p.id }]
  }
  set({ placements: list })
  return p
}

/** Czy oznaczenie jest wymagane przez rezerwację na stronie głównej (R-F5). Zwraca id formatu albo null. */
export function badgeRequiredBy(badge) {
  const owner = badge.requiredBy && state.placements.find((x) => x.id === badge.requiredBy)
  if (owner) return owner.formatId
  const any = state.placements.find((x) => x.campaignId === badge.campaignId && HOMEPAGE.includes(x.formatId))
  return any ? any.formatId : null
}

/** Usuwa rezerwację razem z jej oznaczeniem. Oznaczenia wymaganego przez stronę główną nie da się usunąć (AC-2). */
export function removePlacement(id) {
  const p = state.placements.find((x) => x.id === id)
  if (!p) return { removed: [] }
  if (p.formatId === 'badge' && badgeRequiredBy(p)) return { error: 'Oznaczenie jest wymagane przez rezerwację na stronie głównej. Najpierw usuń tę rezerwację.' }
  const removed = state.placements.filter((x) => x.id === id || x.requiredBy === id)
  set({ placements: state.placements.filter((x) => !removed.includes(x)) })
  return { removed }
}

/** Przywraca usunięte lub zmienione rezerwacje (toast „Cofnij”). */
export function restorePlacements(list) {
  const ids = new Set(list.map((p) => p.id))
  set({ placements: [...state.placements.filter((p) => !ids.has(p.id)), ...list] })
}

export function setCapacity(formatId, value) {
  set({ capacity: { ...state.capacity, [formatId]: Math.max(8, value) } })
}

// ---------- Kampanie (kompendium §10–11) ----------

/**
 * Zapisuje kampanię. Działania z formatem Branding, TOP 3 albo Oznaczenie tworzą rezerwację „do rozmieszczenia” (R-F6),
 * jeśli kampania nie ma jeszcze rezerwacji tego formatu. Nowe i Cena/jakość rezerwuje się w kalendarzu (D-11).
 */
export function saveCampaign(draft, userName) {
  const c = { ...draft, id: draft.id ?? uid('c'), updatedAt: now(), updatedBy: userName }
  const exists = state.campaigns.some((x) => x.id === c.id)
  set({ campaigns: exists ? state.campaigns.map((x) => (x.id === c.id ? c : x)) : [...state.campaigns, c] })
  if (c.status !== 'Odrzucony') {
    const producer = state.producers.find((p) => p.id === c.producerId)
    c.actions.forEach((a) => {
      if (!['branding', 'top3', 'badge'].includes(a.formatId)) return
      if (state.placements.some((p) => p.campaignId === c.id && p.formatId === a.formatId)) return
      const cls = ['Premium', 'Medium', 'Budżet'].find((k) => a.action.includes(k)) ?? producer?.segment ?? 'Premium'
      savePlacement({
        campaignId: c.id,
        producerId: c.producerId,
        formatId: a.formatId,
        position: null,
        start: a.start || c.start,
        end: a.end || c.end,
        ...(a.formatId === 'top3' ? { top3Class: cls || 'Premium', top3Season: +c.start.slice(5, 7) >= 7 ? 'Zimowe' : 'Letnie' } : {}),
      })
    })
  }
  return c
}

/** Usuwa kampanię razem z jej rezerwacjami. */
export function deleteCampaign(id) {
  set({ campaigns: state.campaigns.filter((c) => c.id !== id), placements: state.placements.filter((p) => p.campaignId !== id) })
}

const shiftYear = (iso, n) => {
  if (!iso) return iso
  const md = iso.slice(5) === '02-29' ? '02-28' : iso.slice(5)
  return `${+iso.slice(0, 4) + n}-${md}`
}

/** Kopia kampanii na kolejny rok: status Szkic, daty +1 rok, rok w nazwie podmieniony (kompendium §11). */
export function duplicateCampaign(id, userName) {
  const c = state.campaigns.find((x) => x.id === id)
  const copy = {
    ...c,
    id: uid('c'),
    year: c.year + 1,
    status: 'Szkic',
    copiedFrom: c.id,
    name: c.name.replaceAll(String(c.year), String(c.year + 1)),
    start: shiftYear(c.start, 1),
    end: shiftYear(c.end, 1),
    planDate: '',
    actions: c.actions.map((a) => ({ ...a, start: shiftYear(a.start, 1), end: shiftYear(a.end, 1) })),
    usage: [],
    updatedAt: now(),
    updatedBy: userName,
  }
  set({ campaigns: [...state.campaigns, copy] })
  return copy
}
