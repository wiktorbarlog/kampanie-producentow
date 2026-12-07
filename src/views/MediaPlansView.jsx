import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { producerFill } from '@/components/ProducerChip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PhasePill, StatusPill } from '@/components/Pills'
import { PageTitle, PromotionTag } from '@/components/ui-lofi'
import { useAuth } from '@/lib/auth'
import { phaseOf, producerById } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'
import { useStore } from '@/lib/store'

export function MediaPlansView({ openId, year }) {
  const { canEdit } = useAuth()
  const campaigns = useStore((s) => s.campaigns)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(() => campaigns.find((c) => c.id === openId) ?? null)
  const close = () => {
    setEditing(null)
    if (openId) window.history.replaceState(null, '', '#media-plany')
  }
  const q = query.trim().toLowerCase()
  // Rok z przełącznika w pasku; wyszukiwarka po nazwie kampanii, producencie i działaniach.
  const visible = campaigns.filter(
    (c) => c.year === year && (!q || [c.name, producerById[c.producerId]?.name, ...c.actions.map((a) => a.action)].some((t) => t?.toLowerCase().includes(q))),
  )
  const groups = Object.entries(Object.groupBy(visible, (c) => c.producerId)).sort(([a], [b]) => (producerById[a]?.name ?? '').localeCompare(producerById[b]?.name ?? '', 'pl'))

  return (
    <>
      <PageTitle title={`Media plany ${year}`}>
        {canEdit && <Button onClick={() => setEditing('new')}>Nowy media plan</Button>}
      </PageTitle>
      <div className="mb-6 max-w-sm">
        <Input type="search" aria-label="Szukaj kampanii lub producenta" placeholder="Szukaj kampanii lub producenta" className="h-10" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="grid gap-4">
        {groups.map(([producerId, list]) => (
          <section key={producerId} className="overflow-hidden rounded-xl bg-card">
            <header className="flex flex-wrap items-center gap-2 px-4 py-2.5" style={producerFill(producerId)}>
              <h2 className="mr-auto text-h3">{producerById[producerId]?.name}</h2>
              <span className="text-sm tabular-nums text-white/85">Łączny koszt: {formatMoney(list.reduce((s, c) => s + (c.status === 'Odrzucony' ? 0 : c.cost ?? 0), 0))}</span>
            </header>
            <div className="p-4">
            <ul className="grid gap-2">
              {list.map((c) => (
                <li key={c.id}>
                  <div className="relative grid w-full gap-2 rounded-lg bg-background p-3 text-left text-sm hover:bg-muted/50 md:grid-cols-[minmax(0,1fr)_--spacing(56)_--spacing(44)_--spacing(44)_--spacing(28)] md:items-center md:gap-4">
                    {/* Cały wiersz otwiera edytor. Ikona „i” leży nad przyciskiem, bo przycisków nie wolno zagnieżdżać. */}
                    <button type="button" onClick={() => setEditing(c)} aria-label={`Otwórz media plan: ${c.name}`} className="absolute inset-0 rounded-md" />
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums text-muted-foreground">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    <span className="flex flex-wrap gap-1"><StatusPill status={c.status} />{phaseOf(c) && phaseOf(c) !== 'trwa' && <PhasePill phase={phaseOf(c)} />}</span>
                    <PromotionTag promotion={c.promotion} />
                    <span className="font-mono text-num md:text-right">{formatMoney(c.cost)}</span>
                  </div>
                </li>
              ))}
            </ul>
            </div>
          </section>
        ))}
        {groups.length === 0 && (
          <p className="rounded-xl bg-card p-10 text-center text-sm text-muted-foreground">
            {q ? `Brak media planów dla „${query}”.` : `Brak media planów w ${year}.`}{canEdit && ' Dodaj nowy przyciskiem „Nowy media plan”.'}
          </p>
        )}
      </div>
      {editing && <MediaPlanEditor key={editing === 'new' ? 'new' : editing.id} campaign={editing === 'new' ? null : editing} year={year} onClose={(created) => (created ? setEditing(created) : close())} />}
    </>
  )
}
