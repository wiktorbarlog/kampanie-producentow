import { useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { Button, Field, PageTitle, inputClass } from '@/components/ui-lofi'
import { TOP3_CLASSES } from '@/config/variant'
import { campaigns, models, producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { producerById } from '@/lib/data'

export function ProducersView() {
  const [query, setQuery] = useState('')
  const { canEdit } = useAuth()
  const [adding, setAdding] = useState(false)
  const q = query.trim().toLowerCase()
  const list = producers
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'))

  return (
    <>
      <PageTitle title="Producenci">
        {canEdit && <Button onClick={() => setAdding(true)}>Dodaj producenta</Button>}
      </PageTitle>
      <div className="mb-6 max-w-sm">
        <input type="search" aria-label="Szukaj producenta" placeholder="Szukaj producenta" className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="overflow-x-auto rounded-lg border border-neutral-300">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-neutral-100 text-left text-xs uppercase text-neutral-600">
            <tr>
              <th className="px-3 py-2 font-medium">Producent</th>
              <th className="px-3 py-2 font-medium">Segment</th>
              <th className="px-3 py-2 font-medium">Grupa</th>
              <th className="px-3 py-2 text-right font-medium">Modele</th>
              <th className="px-3 py-2 text-right font-medium">Kampanie</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-neutral-200">
                <td className="whitespace-nowrap px-3 py-3 font-medium">{p.name}</td>
                <td className="px-3 py-3">{p.segment ?? '—'}</td>
                <td className="px-3 py-3">{p.parent ? producerById[p.parent].name : '—'}</td>
                <td className="px-3 py-3 text-right tabular-nums">{models.filter((m) => m.producerId === p.id).length}</td>
                <td className="px-3 py-3 text-right tabular-nums">{campaigns.filter((c) => c.producerId === p.id || c.coProducerIds?.includes(p.id)).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Drawer
        open={adding}
        title="Dodaj producenta"
        onClose={() => setAdding(false)}
        footer={<Button onClick={() => setAdding(false)}>Dodaj producenta</Button>}
      >
        <div className="grid max-w-xl gap-4">
          <Field label="Nazwa"><input className={inputClass} placeholder="np. Ondrix" /></Field>
          <Field label="Segment (domyślna klasa TOP 3)">
            <select className={inputClass} defaultValue="">
              <option value="">Wybierz segment…</option>
              {TOP3_CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Grupa (opcjonalnie)">
            <select className={inputClass} defaultValue="">
              <option value="">Bez grupy</option>
              {producers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <div className="rounded-md border border-dashed border-neutral-400 bg-neutral-50 p-4 text-sm text-neutral-600">Modele: lista z przyciskiem „+ Dodaj model”.</div>
        </div>
      </Drawer>
    </>
  )
}
