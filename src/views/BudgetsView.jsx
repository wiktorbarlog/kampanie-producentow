import { useState } from 'react'
import { PencilIcon } from 'lucide-react'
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
import { INVOICE_STATUSES, SETTLEMENT_METHODS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { plannedCost, diffClass } from '@/lib/budget'
import { activeProducers, producerById } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'
import { useUnsavedChanges } from '@/lib/unsaved'
import { budgetOf, producerFootprint, removeProducer, restoreSnapshot, updateBudget, useStore } from '@/lib/store'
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
                className="absolute h-6 truncate rounded px-1.5 text-left text-caption font-medium"
                style={{ left: `${left}%`, width: `${width}%`, ...producerFill(producerId) }}
              >
                {c.name}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const EditButton = ({ onClick }) => (
  <Button variant="outline" size="sm" onClick={onClick}><PencilIcon />Edytuj</Button>
)
const EditFooter = ({ onCancel, onSave }) => (
  <div className="mt-4 flex justify-end gap-2">
    <Button variant="ghost" onClick={onCancel}>Anuluj</Button>
    <Button onClick={onSave}>Zapisz</Button>
  </div>
)

/** Rozliczenie roku: podgląd, a po „Edytuj” pola z „Zapisz” i „Anuluj” (D-30). */
function SettlementCard({ b, year, canEdit, onSave }) {
  const [draft, setDraft] = useState(null)
  useUnsavedChanges(!!draft && ['h1', 'h2', 'method', 'invoiceStatus', 'invoice', 'resultsSettled'].some((k) => draft[k] !== b[k]))
  const v = draft ?? b
  const set = (patch) => setDraft((x) => ({ ...x, ...patch }))
  const label = 'text-label uppercase text-muted-foreground'
  return (
    <Box title={`Rozliczenie ${year}`} aside={canEdit && !draft && <EditButton onClick={() => setDraft({ ...b })} />}>
      {draft ? (
        <>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
            <label htmlFor="b-h1" className={label}>H1</label>
            <Input id="b-h1" type="number" step="1000" value={v.h1 || ''} onChange={(e) => set({ h1: +e.target.value || 0 })} />
            <label htmlFor="b-h2" className={label}>H2</label>
            <Input id="b-h2" type="number" step="1000" value={v.h2 || ''} onChange={(e) => set({ h2: +e.target.value || 0 })} />
            <label htmlFor="b-method" className={label}>Rozliczenie</label>
            <SelectField id="b-method" placeholder="—" value={v.method} onChange={(x) => set({ method: x })} options={SETTLEMENT_METHODS} />
            <label htmlFor="b-inv" className={label}>Faktura</label>
            <SelectField id="b-inv" value={v.invoiceStatus} onChange={(x) => set({ invoiceStatus: x })} options={INVOICE_STATUSES} />
            <label htmlFor="b-no" className={label}>Nr faktury</label>
            <Input id="b-no" value={v.invoice} onChange={(e) => set({ invoice: e.target.value })} />
            <span className={label}>Wyniki</span>
            <span><SettledToggle label="Wyniki" checked={v.resultsSettled} onChange={(x) => set({ resultsSettled: x })} /></span>
          </div>
          <EditFooter onCancel={() => setDraft(null)} onSave={() => { onSave(draft); setDraft(null); toast('Zapisano rozliczenie') }} />
        </>
      ) : (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
          <dt className={label}>H1</dt><dd className="tabular-nums">{formatMoney(+b.h1 || 0)}</dd>
          <dt className={label}>H2</dt><dd className="tabular-nums">{formatMoney(+b.h2 || 0)}</dd>
          <dt className={label}>Rozliczenie</dt><dd>{b.method || '—'}</dd>
          <dt className={label}>Faktura</dt><dd><InvoicePill status={b.invoiceStatus} /></dd>
          <dt className={label}>Nr faktury</dt><dd>{b.invoice || <span className="text-muted-foreground">bez numeru</span>}</dd>
          <dt className={label}>Wyniki</dt><dd><SettledToggle label="Wyniki" disabled checked={b.resultsSettled} onChange={() => {}} /></dd>
        </dl>
      )}
    </Box>
  )
}

/** Ustalenia i notatki: tekst, a po „Edytuj” pole z „Zapisz” i „Anuluj”. */
function NotesCard({ terms, year, canEdit, onSave }) {
  const [draft, setDraft] = useState(null)
  useUnsavedChanges(draft !== null && draft !== (terms ?? ''))
  return (
    <Box title={`Ustalenia i notatki ${year}`} aside={canEdit && draft === null && <EditButton onClick={() => setDraft(terms ?? '')} />}>
      {draft !== null ? (
        <>
          <Textarea aria-label="Ustalenia i notatki" autoFocus className="h-40" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <EditFooter onCancel={() => setDraft(null)} onSave={() => { onSave(draft); setDraft(null); toast('Zapisano notatki') }} />
        </>
      ) : (
        <p className="whitespace-pre-wrap text-sm">{terms || <span className="text-muted-foreground">— brak ustaleń —</span>}</p>
      )}
    </Box>
  )
}

/** Budżety: karta jednego producenta (umowa, media plany, rozliczenie, ustalenia). */
export function BudgetsView({ year, producerId }) {
  const { canEdit } = useAuth()
  const { budgets, producers, campaigns } = useStore()
  const [editing, setEditing] = useState(null)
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
  const footprint = confirmDelete ? producerFootprint(p.id) : null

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
            <Button variant="outline" onClick={() => setConfirmDelete(true)}>Usuń producenta</Button>
            <Button onClick={() => setEditing('new')}>+ Media plan</Button>
          </div>
        )}
      </div>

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
            {list.length > 0 ? <YearStrip year={year} list={list} producerId={p.id} onOpen={setEditing} /> : <p className="text-sm text-muted-foreground">Brak kampanii w {year}.</p>}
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
        </div>

        <div className="grid gap-6">
          <SettlementCard key={`s-${p.id}-${year}`} b={b} year={year} canEdit={canEdit} onSave={set} />
          <NotesCard key={`n-${p.id}-${year}`} terms={b.terms} year={year} canEdit={canEdit} onSave={(terms) => set({ terms })} />
        </div>
      </div>

      {editing && <MediaPlanEditor key={editing === 'new' ? 'new' : editing.id} campaign={editing === 'new' ? null : editing} defaultProducerId={p.id} year={year} onClose={(created) => setEditing(created ?? null)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Usunąć producenta?"
          confirmLabel="Usuń"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            const snapshot = removeProducer(p.id)
            setConfirmDelete(false)
            toast(`Usunięto producenta ${p.name}`, { duration: 5000, action: { label: 'Cofnij', onClick: () => restoreSnapshot(snapshot) } })
            window.location.hash = 'budzety'
          }}
        >
          Usunąć „{p.name}”? {footprint.campaigns ? `Razem z nim znikną kampanie (${footprint.campaigns}) i rezerwacje (${footprint.placements}).` : 'Producent nie ma kampanii.'} Przez 5 sekund można to cofnąć.
        </ConfirmDialog>
      )}
    </>
  )
}
