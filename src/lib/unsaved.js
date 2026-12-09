import { useEffect, useId, useSyncExternalStore } from 'react'

// Niezapisane zmiany w formularzach (D-31). Widok zgłasza je hookiem useUnsavedChanges(dirty).
// Zmiana zakładki, roku albo zamknięcie karty przy niezapisanych zmianach najpierw pyta o potwierdzenie.
const dirty = new Set()
let pending = null // akcja czekająca na potwierdzenie
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

export const hasUnsaved = () => dirty.size > 0

/** Wykonuje akcję od razu albo, przy niezapisanych zmianach, po potwierdzeniu w oknie. */
export function guard(action) {
  if (!hasUnsaved()) return action()
  pending = action
  emit()
}

export function confirmLeave() {
  const action = pending
  pending = null
  dirty.clear()
  emit()
  action?.()
}

export function cancelLeave() {
  pending = null
  emit()
}

export function usePendingLeave() {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    () => pending !== null,
  )
}

/** Widok zgłasza niezapisane zmiany; przy zamykaniu lub odświeżaniu karty przeglądarka pyta. */
export function useUnsavedChanges(isDirty) {
  const id = useId()
  useEffect(() => {
    if (!isDirty) return
    dirty.add(id)
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => {
      dirty.delete(id)
      window.removeEventListener('beforeunload', warn)
    }
  }, [id, isDirty])
}
