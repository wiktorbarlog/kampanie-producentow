import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { ProducerChip, producerFill } from '@/components/ProducerChip'
import { InvoicePill, StatusPill } from '@/components/Pills'
import { StatStrip } from '@/components/StatStrip'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { SettledToggle } from '@/components/SettledToggle'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Box } from '@/components/ui-lofi'
import { INVOICE_STATUSES, SETTLEMENT_METHODS, TOP3_SEASONS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { plannedCost, diffClass } from '@/lib/budget'
import { activeProducers, producerById, producerColor } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'
import { addModel, budgetOf, removeProducer, updateBudget, useStore } from '@/lib/store'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5

/** Oś roku z kampaniami producenta. */
function YearStrip({ year, list, producerId, onOpen }) {
  const start = dayNumber(`${year}-01-01`)
  const days = dayNumber(`${year + 1}-01-01`) - start
  const pct = (iso) => Math.min(100, Math.max(0, ((dayNumber(iso) - start) / days) * 100))
  return (
    <div className="mb-4 rounded-md border border-border">
      <div className="grid grid-cols-12 border-b border-border text-label uppercase text-muted-foreground">
        {MONTHS.map((m) => <span key={m} className="border-l border-dashed border-border px-1 py-1 first:border-l-0">{m}</span>)}
      </div>
      <div className="grid gap-1 py-2">
        {list.map((c) => {
          const left = pct(c.start)
          const width = Math.max(1.5, pct(c.end) - left)
          return (
            <div key={c.id} className="relative h-6">
              <button
                type="button"
                onClick={() => onOpen(c)}
                title={`${c.name} · ${formatDate(c.start)}–${formatDate(c.end)}`}
                className="absolute h-6 truncate rounded px-1.5 text-left text-caption font-medium text-white"
                style={{ left: `${left}%`, width: `${width}%`, background: producerColor(producerId) }}
              >
                {c.name}
              </button>
            </div>
          )
        })}
        {list.length === 0 && <p className="px-2 text-sm text-muted-foreground">Brak kampanii w {year}.</p>}
      </div>
    </div>
  )
}

/** Budżety: karta jednego producenta (umowa, media plany, rozliczenie, ustalenia). */
export function BudgetsView({ year, producerId }) {
  const { canEdit } = useAuth()
  const { budgets, producers, campaigns, models } = useStore()
  const [editing, setEditing] = useState(null)
  const [newModel, setNewModel] = useState({ name: '', season: 'Zimowe' })
  const [modelError, setModelError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const sorted = activeProducers(producers)
  const p = producerById[producerId] ?? sorted[0]
  const b = budgetOf(budgets, p.id, year)
  const set = (patch) => updateBudget(p.id, year, patch)
  const list = campaigns
    .filter((c) => (c.producerId === p.id || c.coProducerIds?.includes(p.id)) && c.year === year)
    .sort((a, c) => a.start.localeCompare(c.start))
  const contract = (+b.h1 || 0) + (+b.h2 || 0)
  const planned = plannedCost(p.id, year)
  const children = producers.filter((x) => x.parent === p.id)
  const parent = p.parent && producerById[p.parent]
  const groupPlanned = children.reduce((s, x) => s + plannedCost(x.id, year), 0)
  const diff = contract - planned - groupPlanned
  const ownModels = models.filter((m) => m.producerId === p.id)

  return (
    <>
      <nav aria-label="Producenci" className="-mx-1 mb-6 overflow-x-auto pb-1">
        <ul className="flex gap-1.5 p-1">
          {sorted.map((x) => (
            <li key={x.id} className="flex-none">
              <a
                href={`#budzety/${x.id}`}
                aria-current={x.id === p.id ? 'page' : undefined}
                className={`flex items-center rounded-full px-3 py-1.5 text-sm font-medium ${x.id === p.id ? 'ring-2 ring-foreground ring-offset-2' : 'hover:opacity-90'}`}
                style={producerFill(x.id)}
              >
                {x.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h1 className="flex flex-wrap items-center gap-2 text-h1"><ProducerChip id={p.id} className="px-3.5 py-1" /> {year}</h1>
          <p className="text-sm text-muted-foreground">
            {p.segment}
            {parent && <> · marka w grupie <a className="underline" href={`#budzety/${parent.id}`}>{parent.name}</a>, budżet w umowie grupy</>}
            {children.length > 0 && <> · grupa: {children.map((x, i) => <span key={x.id}>{i > 0 && ', '}<a className="underline" href={`#budzety/${x.id}`}>{x.name}</a></span>)}</>}
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            {list.length || campaigns.some((c) => c.producerId === p.id) ? (
              <Button variant="outline" onClick={() => toast(removeProducer(p.id) && p.archived ? 'Przywrócono producenta' : 'Zarchiwizowano producenta')}>
                {p.archived ? 'Przywróć z archiwum' : 'Archiwizuj'}
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setConfirmDelete(true)}>Usuń producenta</Button>
            )}
            {!p.archived && <Button onClick={() => setEditing('new')}>+ Media plan</Button>}
          </div>
        )}
      </div>
      {p.archived && (
        <p role="status" className="mb-6 rounded-lg bg-invoice-pending px-[15px] py-3 text-sm text-invoice-pending-foreground">
          Producent jest w archiwum: nie ma go na listach wyboru, ale jego kampanie zostają w historii.
        </p>
      )}

      <StatStrip
        items={[
          { label: `Umowa ${year}`, value: formatMoney(contract), note: `H1 ${formatMoney(+b.h1 || 0)} · H2 ${formatMoney(+b.h2 || 0)}` },
          { label: 'W media planach', value: formatMoney(planned), note: `${list.length} kampanii${children.length ? ` · marki grupy +${formatMoney(groupPlanned)}` : ''}` },
          { label: 'Różnica', value: contract ? formatMoney(diff) : '—', note: 'umowa minus media plany', className: diffClass(diff) },
          { label: 'Sell-out / kody', value: '—', note: 'brak danych' },
          { label: 'Faktura', value: <InvoicePill status={b.invoiceStatus} />, note: b.invoice || 'bez numeru' },
        ]}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Box title={`Media plany ${year}`}>
            <YearStrip year={year} list={list} producerId={p.id} onOpen={setEditing} />
            <ul className="divide-y divide-border">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setEditing(c)} className="grid w-full gap-1 py-3 text-left text-sm hover:bg-muted/50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <span>
                      <span className="block font-medium">{c.name}</span>
                      <span className="tabular-nums text-muted-foreground">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    </span>
                    <span className="flex items-center gap-3 sm:justify-end">
                      <StatusPill status={c.status} />
                      <span className="tabular-nums">{formatMoney(c.cost)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Box>
          <Box title="Modele opon" aside={<span className="text-sm text-muted-foreground">{ownModels.length}</span>}>
            {ownModels.length === 0 ? (
              <p className="text-sm text-muted-foreground">Brak modeli. Dodaj pierwszy poniżej.</p>
            ) : (
              <ul className="flex flex-wrap gap-2 text-sm">
                {ownModels.map((m) => <li key={m.id} className="rounded-full bg-background px-3 py-1">{m.name} <span className="text-muted-foreground">· {m.season}</span></li>)}
              </ul>
            )}
            {canEdit && (
              <form
                className="mt-[15px] flex flex-wrap items-start gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (ownModels.some((m) => m.name.toLowerCase() === newModel.name.trim().toLowerCase())) return setModelError('Ten producent ma już taki model.')
                  const res = addModel(p.id, newModel.name, newModel.season)
                  if (res.error) return setModelError(res.error)
                  setNewModel({ name: '', season: newModel.season })
                  setModelError('')
                  toast('Dodano model')
                }}
              >
                <Input aria-label="Nazwa modelu" placeholder="np. Ondrix Aero 2" className="min-w-0 flex-1 basis-40" value={newModel.name} onChange={(e) => { setNewModel({ ...newModel, name: e.target.value }); setModelError('') }} />
                <SelectField aria-label="Sezon modelu" className="w-36" value={newModel.season} options={TOP3_SEASONS} onChange={(v) => setNewModel({ ...newModel, season: v })} />
                <Button type="submit" variant="outline">+ Dodaj model</Button>
                {modelError && <p role="alert" className="basis-full text-caption text-phase-warn-foreground">{modelError}</p>}
              </form>
            )}
          </Box>
        </div>

        <div className="grid gap-6">
          <Box title={`Rozliczenie ${year}`}>
            <fieldset disabled={!canEdit} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
              <label htmlFor="b-h1" className="text-label uppercase text-muted-foreground">H1</label>
              <Input id="b-h1" type="number" step="1000" value={b.h1 || ''} onChange={(e) => set({ h1: +e.target.value || 0 })} />
              <label htmlFor="b-h2" className="text-label uppercase text-muted-foreground">H2</label>
              <Input id="b-h2" type="number" step="1000" value={b.h2 || ''} onChange={(e) => set({ h2: +e.target.value || 0 })} />
              <label htmlFor="b-method" className="text-label uppercase text-muted-foreground">Rozliczenie</label>
              <SelectField id="b-method" placeholder="—" value={b.method} onChange={(v) => set({ method: v })} options={SETTLEMENT_METHODS} />
              <label htmlFor="b-inv" className="text-label uppercase text-muted-foreground">Faktura</label>
              <SelectField id="b-inv" value={b.invoiceStatus} onChange={(v) => set({ invoiceStatus: v })} options={INVOICE_STATUSES} />
              <label htmlFor="b-no" className="text-label uppercase text-muted-foreground">Nr faktury</label>
              <Input id="b-no" value={b.invoice} onChange={(e) => set({ invoice: e.target.value })} />
              <span className="text-label uppercase text-muted-foreground">Wyniki</span>
              <span>
                <SettledToggle label="Wyniki" disabled={!canEdit} checked={b.resultsSettled} onChange={(v) => set({ resultsSettled: v })} />
              </span>
            </fieldset>
          </Box>
          <Box title={`Ustalenia i notatki ${year}`}>
            <Textarea
              aria-label="Ustalenia i notatki"
              disabled={!canEdit}
              className="h-40"
              value={b.terms}
              onChange={(e) => set({ terms: e.target.value })}
            />
          </Box>
        </div>
      </div>

      {editing && <MediaPlanEditor key={editing === 'new' ? 'new' : editing.id} campaign={editing === 'new' ? null : editing} defaultProducerId={p.id} year={year} onClose={(created) => setEditing(created ?? null)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Usunąć producenta?"
          confirmLabel="Usuń"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            removeProducer(p.id)
            setConfirmDelete(false)
            toast('Usunięto producenta')
            window.location.hash = 'budzety'
          }}
        >
          Usunąć „{p.name}” na stałe? Producent nie ma kampanii, więc zniknie razem z modelami.
        </ConfirmDialog>
      )}
    </>
  )
}
