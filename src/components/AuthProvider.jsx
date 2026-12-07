import { useCallback, useMemo, useState } from 'react'
import { users } from '@/data/users'
import { AuthContext } from '@/lib/auth'

const KEY = 'kp.session'

/**
 * Logowanie makiety: sprawdza konta demo w przeglądarce i pamięta sesję w localStorage.
 * To nie jest zabezpieczenie, tylko symulacja ról na danych fikcyjnych.
 * W wersji na realnych danych zastąpi je logowanie z bazy (np. Supabase Auth z politykami RLS: odczyt dla zalogowanych, zapis tylko dla roli Edycja).
 */
export function AuthProvider({ children }) {
  const [userId, setUserId] = useState(() => localStorage.getItem(KEY))
  const user = users.find((u) => u.id === userId) ?? null

  const login = useCallback((email, password) => {
    const found = users.find((u) => u.password && u.email === email.trim().toLowerCase() && u.password === password)
    if (!found) return false
    localStorage.setItem(KEY, found.id)
    setUserId(found.id)
    return true
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(KEY)
    setUserId(null)
    window.location.hash = ''
  }, [])

  const value = useMemo(() => ({ user, canEdit: user?.role === 'editor', login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
