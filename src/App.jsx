import { useState } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { NAV } from '@/config/variant'
import { useHashRoute } from '@/lib/useHashRoute'
import { BudgetsView } from '@/views/BudgetsView'
import { CalendarView } from '@/views/CalendarView'
import { HomepageView } from '@/views/HomepageView'
import { MediaPlansView } from '@/views/MediaPlansView'
import { ProducersView } from '@/views/ProducersView'

export default function App() {
  const [hash, param] = useHashRoute('kalendarz').split('/')
  const route = NAV.some((n) => n.id === hash) ? hash : 'kalendarz'
  const [year, setYear] = useState(2026)

  return (
    <div className="min-h-dvh">
      <AppHeader route={route} year={year} onYearChange={setYear} />
      <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-6">
        {route === 'kalendarz' && <CalendarView year={year} />}
        {route === 'strona-glowna' && <HomepageView />}
        {route === 'media-plany' && <MediaPlansView key={param ?? ''} openId={param} />}
        {route === 'producenci' && <ProducersView />}
        {route === 'budzety' && <BudgetsView year={year} />}
      </main>
      <footer className="mx-auto max-w-[1440px] px-4 pb-8 text-xs text-neutral-500 md:px-6">
        Makieta lo-fi · dane demonstracyjne: fikcyjni producenci i kwoty.
      </footer>
    </div>
  )
}
