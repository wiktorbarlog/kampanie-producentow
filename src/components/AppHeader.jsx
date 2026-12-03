import { APP_NAME, NAV } from '@/config/variant'
import { Segmented } from '@/components/Segmented'

export function AppHeader({ route, year, onYearChange }) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-300 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-6">
        <a href="#kalendarz" className="rounded-md border-2 border-neutral-900 px-3 py-1 text-sm font-semibold">
          {APP_NAME}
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
        <div className="ml-auto">
          <Segmented label="Rok" options={[{ value: 2026, label: '2026' }, { value: 2027, label: '2027' }]} value={year} onChange={onYearChange} />
        </div>
      </div>
    </header>
  )
}
