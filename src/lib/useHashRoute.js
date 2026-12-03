import { useEffect, useState } from 'react'

/** Bieżący widok z adresu (#kalendarz, #strona-glowna…). */
export function useHashRoute(defaultRoute) {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || defaultRoute)

  useEffect(() => {
    const onChange = () => setRoute(window.location.hash.slice(1) || defaultRoute)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [defaultRoute])

  return route
}
