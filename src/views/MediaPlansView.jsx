import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { producerFill } from '@/components/ProducerChip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusPill } from '@/components/Pills'
import { PageTitle, PromotionTag } from '@/components/ui-lofi'
import { campaigns } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { producerById } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'

export function MediaPlansView({ openId }) {
  const { canEdit } = useAuth()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(() => campaigns.find((c) => c.id === openId) ?? null)
  const close = () => {
    setEditing(null)
    if (openId) window.history.replaceState(null, '', '#media-plany')
  }
  const q = query.trim().toLowerCase()
  const visible = campaigns.filter((c) => !q || c.name.toLowerCase().includes(q) || producerById[c.producerId].name.toLowerCase().includes(q))
  const groups = Object.entries(Object.groupBy(visible, (c) => c.producerId)).sort(([a], [b]) => producerById[a].name.localeCompare(producerById[b].name, 'pl'))

  return (
    <>
      <PageTitle title="Media plany">
        {canEdit && <Button onClick={() => setEditing('new')}>Nowy media plan</Button>}
      </PageTitle>
      <div className="mb-6 max-w-sm">
        <Input type="search" aria-label="Szukaj kampanii lub producenta" placeholder="Szukaj kampanii lub producenta" className="h-10" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="grid gap-4">
        {groups.map(([producerId, list]) => (
          <section key={producerId} className="overflow-hidden rounded-lg border border-border">
            <header className="flex flex-wrap items-center gap-2 px-4 py-2.5" style={producerFill(producerId)}>
              <h2 className="mr-auto font-semibold">{producerById[producerId].name}</h2>
              <span className="text-sm tabular-nums text-white/85">Łączny koszt: {formatMoney(list.reduce((s, c) => s + (c.status === 'Odrzucony' ? 0 : c.cost ?? 0), 0))}</span>
            </header>
            <div className="p-4">
            <ul className="grid gap-2">
              {list.map((c) => (
                <li key={c.id}>
                  <div className="relative grid w-full gap-2 rounded-md border border-border p-3 text-left text-sm hover:bg-muted/50 md:grid-cols-[minmax(0,1fr)_--spacing(56)_--spacing(32)_--spacing(44)_--spacing(28)] md:items-center md:gap-4">
                    {/* Cały wiersz otwiera edytor. Ikona „i” leży nad przyciskiem, bo przycisków nie wolno zagnieżdżać. */}
                    <button type="button" onClick={() => setEditing(c)} aria-label={`Otwórz media plan: ${c.name}`} className="absolute inset-0 rounded-md" />
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums text-muted-foreground">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    <StatusPill status={c.status} />
                    <PromotionTag promotion={c.promotion} />
                    <span className="font-mono text-num md:text-right">{formatMoney(c.cost)}</span>
                  </div>
                </li>
              ))}
            </ul>
            </div>
          </section>
        ))}
        {groups.length === 0 && <p className="text-sm text-muted-foreground">Brak media planów dla „{query}”.</p>}
      </div>
      {editing && <MediaPlanEditor campaign={editing === 'new' ? null : editing} onClose={close} />}
    </>
  )
}
