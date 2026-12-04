import { APP_NAME, NAV } from '@/config/variant'
import { Segmented } from '@/components/Segmented'
import { LOGO_SRC, ROLES } from '@/config/variant'
import { useAuth } from '@/lib/auth'

export function AppHeader({ route, year, onYearChange }) {
  const { user, logout } = useAuth()
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-300 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-6">
        <a href="#kalendarz" aria-label={`${APP_NAME}: strona startowa`} className="block rounded-md">
          <img src={LOGO_SRC} alt="" className="h-8 w-auto" />
        </a>
        <nav aria-label="Widoki" className="order-last -mx-4 basis-full overflow-x-auto px-4 md:order-none md:mx-0 md:basis-auto md:px-0">
          <ul className="flex gap-1">
            {NAV.map((item) => (
              <li key={item.id} className="flex-none">
                <a
                  href={`#${item.id}`}
                  aria-current={route === item.id ? 'page' : undefined}
                  className={`block rounded-md px-3 py-2 text-sm ${route === item.id ? 'bg-neutral-200 font-medium' : 'hover:bg-neutral-100'}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Segmented label="Rok" options={[{ value: 2026, label: '2026' }, { value: 2027, label: '2027' }]} value={year} onChange={onYearChange} />
          <span className="hidden text-right text-xs leading-tight sm:block">
            <span className="block font-medium">{user.name}</span>
            <span className="text-neutral-500">{ROLES[user.role].label}</span>
          </span>
          <button type="button" onClick={logout} aria-label={`Wyloguj: ${user.name}`} className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100">
            Wyloguj
          </button>
        </div>
      </div>
    </header>
  )
}
