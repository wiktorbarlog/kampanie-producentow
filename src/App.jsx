import { useEffect, useState } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { HIDDEN_ROUTES, NAV } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { useHashRoute } from '@/lib/useHashRoute'
import { BudgetsView } from '@/views/BudgetsView'
import { CalendarView } from '@/views/CalendarView'
import { HomepageView } from '@/views/HomepageView'
import { LoginView } from '@/views/LoginView'
import { MediaPlansView } from '@/views/MediaPlansView'
import { SettlementsView } from '@/views/SettlementsView'
import { UsersView } from '@/views/UsersView'

export default function App() {
  const { user } = useAuth()
  return user ? <Workspace /> : <LoginView />
}

function Workspace() {
  const { canEdit } = useAuth()
  const [hash, param] = useHashRoute('kalendarz').split('/')
  // Stary adres #producenci prowadzi do Budżetów.
  const known = hash === 'producenci' ? 'budzety' : hash
  const route = NAV.some((n) => n.id === known) || HIDDEN_ROUTES.includes(known) ? known : 'kalendarz'
  const [year, setYear] = useState(2026)
  // Nowy widok lub inny producent zaczyna się od góry strony.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route, param])

  return (
    <div className="min-h-dvh">
      <AppHeader route={route} year={year} onYearChange={setYear} />
      {!canEdit && (
        <p role="status" className="border-b border-neutral-300 bg-neutral-100 px-4 py-2 text-center text-sm">
          Masz dostęp tylko do podglądu. Edytować mogą osoby z rolą Edycja.
        </p>
      )}
      <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-6">
        {route === 'kalendarz' && <CalendarView year={year} />}
        {route === 'strona-glowna' && <HomepageView />}
        {route === 'media-plany' && <MediaPlansView key={param ?? ''} openId={param} />}
        {route === 'budzety' && <BudgetsView key={param ?? ''} year={year} producerId={param} />}
        {route === 'rozliczenia' && <SettlementsView year={year} />}
        {route === 'uzytkownicy' && <UsersView />}
      </main>
      <footer className="mx-auto max-w-[1440px] px-4 pb-8 text-xs text-neutral-500 md:px-6">
        Makieta lo-fi · dane demonstracyjne: fikcyjni producenci i kwoty.
      </footer>
    </div>
  )
}
