import { useEffect, useState } from 'react'
import { todayIso } from '@/lib/format'
import { cancelLeave, confirmLeave, guard, usePendingLeave } from '@/lib/unsaved'
import { toast } from 'sonner'
import { AppHeader } from '@/components/AppHeader'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { HIDDEN_ROUTES, NAV } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { resetDemo, useStore } from '@/lib/store'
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
  // Subskrypcja całego stanu: każda zmiana danych odświeża widoki.
  useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const [hash, param] = useHashRoute(NAV[0].id).split('/')
  // Stary adres #producenci prowadzi do Budżetów.
  const known = hash === 'producenci' ? 'budzety' : hash
  const route = NAV.some((n) => n.id === known) || HIDDEN_ROUTES.includes(known) ? known : NAV[0].id
  const [year, setYear] = useState(() => +todayIso().slice(0, 4))
  const leaving = usePendingLeave()
  // Nowy widok lub inny producent zaczyna się od góry strony.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route, param])

  return (
    <div className="min-h-dvh">
      <AppHeader route={route} year={year} onYearChange={(y) => guard(() => setYear(y))} />
      {!canEdit && (
        <p role="status" className="border-b border-border bg-muted px-4 py-2 text-center text-sm">
          Masz dostęp tylko do podglądu. Edytować mogą osoby z rolą Edycja.
        </p>
      )}
      <main className="mx-auto max-w-app px-page py-section">
        {route === 'kalendarz' && <CalendarView year={year} />}
        {route === 'strona-glowna' && <HomepageView />}
        {route === 'media-plany' && <MediaPlansView key={`${param ?? ''}-${year}`} openId={param} year={year} />}
        {route === 'budzety' && <BudgetsView key={param ?? ''} year={year} producerId={param} />}
        {route === 'rozliczenia' && <SettlementsView year={year} />}
        {route === 'uzytkownicy' && <UsersView />}
      </main>
      <footer className="mx-auto flex max-w-app flex-wrap items-center gap-x-4 gap-y-1 px-page pb-8 text-caption text-muted-foreground">
        <span>Makieta · dane demonstracyjne: fikcyjni producenci i kwoty</span>
        {canEdit && (
          <button type="button" onClick={() => setConfirmReset(true)} className="underline underline-offset-2 hover:text-foreground">
            Przywróć dane demo
          </button>
        )}
      </footer>
      {leaving && (
        <ConfirmDialog title="Wyjść bez zapisu?" confirmLabel="Wyjdź bez zapisu" onCancel={cancelLeave} onConfirm={confirmLeave}>
          Masz niezapisane zmiany. Jeśli wyjdziesz, zostaną utracone. Kliknij „Anuluj”, żeby wrócić i zapisać.
        </ConfirmDialog>
      )}
      {confirmReset && (
        <ConfirmDialog
          title="Przywrócić dane demo?"
          confirmLabel="Przywróć"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetDemo()
            setConfirmReset(false)
            toast('Przywrócono dane demo')
          }}
        >
          Wszystkie zmiany (producenci, media plany, rezerwacje, budżety) zostaną zastąpione danymi demonstracyjnymi. Tego nie da się cofnąć.
        </ConfirmDialog>
      )}
    </div>
  )
}
