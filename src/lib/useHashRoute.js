import { useEffect, useRef, useState } from 'react'
import { guard } from '@/lib/unsaved'

/**
 * Bieżący widok z adresu (#kalendarz, #strona-glowna…).
 * Przy niezapisanych zmianach adres wraca na chwilę do poprzedniego, a przejście następuje po potwierdzeniu.
 */
export function useHashRoute(defaultRoute) {
  const read = () => window.location.hash.slice(1) || defaultRoute
  const [route, setRoute] = useState(read)
  const current = useRef(route)

  useEffect(() => {
    const onChange = () => {
      const next = read()
      if (next === current.current) return
      const target = window.location.hash
      // Cofnij adres bez nowego zdarzenia; przejdź dopiero po potwierdzeniu.
      history.replaceState(null, '', `#${current.current}`)
      guard(() => {
        history.replaceState(null, '', target)
        current.current = next
        setRoute(next)
      })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [defaultRoute]) // eslint-disable-line react-hooks/exhaustive-deps

  return route
}
