import { AccountMenu } from '@/components/AccountMenu'
import { Segmented } from '@/components/Segmented'
import { APP_NAME, LOGO_SRC, NAV } from '@/config/variant'
import { todayIso } from '@/lib/format'
import { useStore } from '@/lib/store'

/** Lata w przełączniku: bieżący i następny oraz każdy rok, w którym są kampanie lub budżety. Nowy rok pojawia się sam. */
function useYears() {
  const { campaigns, budgets } = useStore()
  const now = +todayIso().slice(0, 4)
  const years = new Set([now, now + 1, ...campaigns.map((c) => c.year), ...budgets.map((b) => b.year)])
  return [...years].filter(Boolean).sort((a, b) => a - b).map((y) => ({ value: y, label: String(y) }))
}

export function AppHeader({ route, year, onYearChange }) {
  const years = useYears()
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-header backdrop-blur-md">
      <div className="mx-auto flex min-h-header max-w-app flex-wrap items-center gap-x-6 gap-y-3 px-page py-3">
        <a href={`#${NAV[0].id}`} aria-label={`${APP_NAME}: strona startowa`} className="block rounded-md">
          <img src={LOGO_SRC} alt="" className="h-8 w-auto dark:invert" />
        </a>
        <nav aria-label="Widoki" className="order-last -mx-4 basis-full overflow-x-auto px-4 lg:order-none lg:mx-0 lg:basis-auto lg:px-0">
          <ul className="flex gap-1">
            {NAV.map((item) => (
              <li key={item.id} className="flex-none">
                <a
                  href={`#${item.id}`}
                  aria-current={route === item.id ? 'page' : undefined}
                  className={`block rounded-md px-3 py-2 text-ui font-medium ${route === item.id ? 'bg-foreground text-background' : 'text-foreground hover:bg-accent'}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Segmented label="Rok" options={years} value={year} onChange={onYearChange} />
          <AccountMenu />
        </div>
      </div>
    </header>
  )
}
