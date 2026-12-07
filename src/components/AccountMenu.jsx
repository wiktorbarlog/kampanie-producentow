import { useEffect, useRef, useState } from 'react'
import { ROLES } from '@/config/variant'
import { useAuth } from '@/lib/auth'

/** Ikona konta: imię, rola, Użytkownicy i Wyloguj. Użytkownicy nie zajmują miejsca w głównym pasku. */
export function AccountMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Konto: ${user.name}`}
        onClick={() => setOpen((v) => !v)}
        className="grid size-10 place-items-center rounded-full border border-neutral-300 hover:bg-neutral-100"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
        </svg>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-60 rounded-lg border border-neutral-300 bg-white p-2 text-sm shadow-lg">
          <div className="border-b border-neutral-200 px-2 pb-2">
            <div className="font-medium">{user.name}</div>
            <div className="text-xs text-neutral-500">{user.email} · {ROLES[user.role].label}</div>
          </div>
          <a role="menuitem" href="#uzytkownicy" onClick={() => setOpen(false)} className="mt-1 block rounded-md px-2 py-2 hover:bg-neutral-100">
            Użytkownicy
          </a>
          <button role="menuitem" type="button" onClick={logout} className="block w-full rounded-md px-2 py-2 text-left hover:bg-neutral-100">
            Wyloguj
          </button>
        </div>
      )}
    </div>
  )
}
