import { useSyncExternalStore } from 'react'
import { budgets as seedBudgets, placements as seedPlacements } from '@/data/mock'

// Wspólny stan makiety: zmiany w jednym widoku od razu widać w pozostałych.
// Stan żyje w pamięci i znika po odświeżeniu. Zapis w localStorage przychodzi w etapie 4.
let state = { budgets: seedBudgets, placements: seedPlacements }
const listeners = new Set()

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function set(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

export function useStore(select) {
  return select(useSyncExternalStore(subscribe, () => state))
}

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

export function savePlacement(placement) {
  const exists = state.placements.some((p) => p.id === placement.id)
  set({ placements: exists ? state.placements.map((p) => (p.id === placement.id ? placement : p)) : [...state.placements, placement] })
}

export function removePlacement(id) {
  set({ placements: state.placements.filter((p) => p.id !== id) })
}

