import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

/** Zalogowany użytkownik i uprawnienia: { user, canEdit, login, logout }. */
export function useAuth() {
  return useContext(AuthContext)
}
