import { useSyncExternalStore } from 'react'

// Motyw: 'light' | 'dark' | 'system'. Wybór w localStorage, klasa .dark na <html>.
// Ten sam kod (wersja skrócona) działa w index.html przed startem Reacta, żeby strona nie mignęła na jasno.
const KEY = 'kp.theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

export const THEMES = [
  { value: 'light', label: 'Jasny' },
  { value: 'dark', label: 'Ciemny' },
  { value: 'system', label: 'Jak w systemie' },
]

function read() {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'system'
}

function apply() {
  const t = read()
  const dark = t === 'dark' || (t === 'system' && media.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

media.addEventListener('change', () => {
  apply()
  listeners.forEach((fn) => fn())
})

export function setTheme(value) {
  if (value === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, value)
  apply()
  listeners.forEach((fn) => fn())
}

/** Wybrany motyw i motyw faktycznie widoczny ('light' albo 'dark'). */
export function useTheme() {
  const theme = useSyncExternalStore((fn) => (listeners.add(fn), () => listeners.delete(fn)), read)
  const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
  return { theme, resolved }
}
