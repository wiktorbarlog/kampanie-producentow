import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { ProducerDot } from '@/components/ProducerDot'
import { Box, Button, PageTitle, PromotionTag, StatusTag, inputClass } from '@/components/ui-lofi'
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
        <input type="search" aria-label="Szukaj kampanii lub producenta" placeholder="Szukaj kampanii lub producenta" className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="grid gap-4">
        {groups.map(([producerId, list]) => (
          <Box key={producerId} title={<><ProducerDot id={producerId} />{producerById[producerId].name}</>} aside={<span className="text-sm tabular-nums text-neutral-600">Łączny koszt: {formatMoney(list.reduce((s, c) => s + (c.status === 'Odrzucony' ? 0 : c.cost ?? 0), 0))}</span>}>
            <ul className="grid gap-2">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setEditing(c)} className="grid w-full gap-2 rounded-md border border-neutral-200 p-3 text-left text-sm hover:bg-neutral-50 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_auto_auto_minmax(0,1fr)] md:items-center">
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums text-neutral-600">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    <StatusTag status={c.status} />
                    <PromotionTag promotion={c.promotion} />
                    <span className="tabular-nums md:text-right">{formatMoney(c.cost)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Box>
        ))}
        {groups.length === 0 && <p className="text-sm text-neutral-600">Brak media planów dla „{query}”.</p>}
      </div>
      {editing && <MediaPlanEditor campaign={editing === 'new' ? null : editing} onClose={close} />}
    </>
  )
}
