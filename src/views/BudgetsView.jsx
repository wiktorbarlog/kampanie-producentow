import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { ProducerDot } from '@/components/ProducerDot'
import { InvoicePill, Stats } from '@/components/Stats'
import { Box, Button, StatusTag, inputClass } from '@/components/ui-lofi'
import { INVOICE_STATUSES, SETTLEMENT_METHODS } from '@/config/variant'
import { campaigns, models, producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { plannedCost, diffClass } from '@/lib/budget'
import { producerById, producerColor } from '@/lib/data'
import { formatDate, formatMoney } from '@/lib/format'
import { budgetOf, updateBudget, useStore } from '@/lib/store'

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const sorted = [...producers].sort((a, b) => a.name.localeCompare(b.name, 'pl'))
const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5

/** Oś roku z kampaniami producenta. */
function YearStrip({ year, list, producerId, onOpen }) {
  const start = dayNumber(`${year}-01-01`)
  const days = dayNumber(`${year + 1}-01-01`) - start
  const pct = (iso) => Math.min(100, Math.max(0, ((dayNumber(iso) - start) / days) * 100))
  return (
    <div className="mb-4 rounded-md border border-neutral-300">
      <div className="grid grid-cols-12 border-b border-neutral-200 text-[11px] uppercase text-neutral-500">
        {MONTHS.map((m) => <span key={m} className="border-l border-dashed border-neutral-200 px-1 py-1 first:border-l-0">{m}</span>)}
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
                className="absolute h-6 truncate rounded px-1.5 text-left text-xs font-medium text-white"
                style={{ left: `${left}%`, width: `${width}%`, background: producerColor(producerId) }}
              >
                {c.name}
              </button>
            </div>
          )
        })}
        {list.length === 0 && <p className="px-2 text-sm text-neutral-500">Brak kampanii w {year}.</p>}
      </div>
    </div>
  )
}

/** Budżety: karta jednego producenta (umowa, media plany, rozliczenie, ustalenia). */
export function BudgetsView({ year, producerId }) {
  const { canEdit } = useAuth()
  const budgets = useStore((s) => s.budgets)
  const [editing, setEditing] = useState(null)
  const p = producerById[producerId] ?? sorted[0]
  const b = budgetOf(budgets, p.id, year)
  const set = (patch) => updateBudget(p.id, year, patch)
  const list = campaigns
    .filter((c) => (c.producerId === p.id || c.coProducerIds?.includes(p.id)) && c.start.startsWith(String(year)))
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
      <nav aria-label="Producenci" className="-mx-4 mb-6 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        <ul className="flex gap-1.5">
          {sorted.map((x) => (
            <li key={x.id} className="flex-none">
              <a
                href={`#budzety/${x.id}`}
                aria-current={x.id === p.id ? 'page' : undefined}
                className={`flex items-center rounded-full border px-3 py-1.5 text-sm ${x.id === p.id ? 'border-neutral-900 bg-neutral-900 font-medium text-white' : 'border-neutral-300 hover:bg-neutral-100'}`}
              >
                <ProducerDot id={x.id} />
                {x.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h1 className="text-2xl font-semibold"><ProducerDot id={p.id} className="size-3.5" />{p.name} · {year}</h1>
          <p className="text-sm text-neutral-600">
            {p.segment}
            {parent && <> · marka w grupie <a className="underline" href={`#budzety/${parent.id}`}>{parent.name}</a>, budżet w umowie grupy</>}
            {children.length > 0 && <> · grupa: {children.map((x, i) => <span key={x.id}>{i > 0 && ', '}<a className="underline" href={`#budzety/${x.id}`}>{x.name}</a></span>)}</>}
          </p>
        </div>
        {canEdit && <Button onClick={() => setEditing('new')}>+ Media plan</Button>}
      </div>

      <Stats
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
            <ul className="divide-y divide-neutral-200">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setEditing(c)} className="grid w-full gap-1 py-3 text-left text-sm hover:bg-neutral-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <span>
                      <span className="block font-medium">{c.name}</span>
                      <span className="tabular-nums text-neutral-600">{formatDate(c.start)} – {formatDate(c.end)}</span>
                    </span>
                    <span className="flex items-center gap-3 sm:justify-end">
                      <StatusTag status={c.status} />
                      <span className="tabular-nums">{formatMoney(c.cost)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Box>
          <Box title="Modele opon" aside={<span className="text-sm text-neutral-600">{ownModels.length}</span>}>
            {ownModels.length === 0 ? (
              <p className="text-sm text-neutral-600">Brak modeli.</p>
            ) : (
              <ul className="flex flex-wrap gap-2 text-sm">
                {ownModels.map((m) => <li key={m.id} className="rounded-full border border-neutral-300 px-3 py-1">{m.name} <span className="text-neutral-500">· {m.season}</span></li>)}
              </ul>
            )}
          </Box>
        </div>

        <div className="grid gap-6">
          <Box title={`Rozliczenie ${year}`}>
            <fieldset disabled={!canEdit} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
              <label htmlFor="b-h1" className="text-xs uppercase text-neutral-600">H1</label>
              <input id="b-h1" type="number" step="1000" className={inputClass} value={b.h1 || ''} onChange={(e) => set({ h1: +e.target.value || 0 })} />
              <label htmlFor="b-h2" className="text-xs uppercase text-neutral-600">H2</label>
              <input id="b-h2" type="number" step="1000" className={inputClass} value={b.h2 || ''} onChange={(e) => set({ h2: +e.target.value || 0 })} />
              <label htmlFor="b-method" className="text-xs uppercase text-neutral-600">Rozliczenie</label>
              <select id="b-method" className={inputClass} value={b.method} onChange={(e) => set({ method: e.target.value })}>
                <option value="">—</option>
                {SETTLEMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <label htmlFor="b-inv" className="text-xs uppercase text-neutral-600">Faktura</label>
              <select id="b-inv" className={inputClass} value={b.invoiceStatus} onChange={(e) => set({ invoiceStatus: e.target.value })}>
                {INVOICE_STATUSES.map((m) => <option key={m}>{m}</option>)}
              </select>
              <label htmlFor="b-no" className="text-xs uppercase text-neutral-600">Nr faktury</label>
              <input id="b-no" className={inputClass} value={b.invoice} onChange={(e) => set({ invoice: e.target.value })} />
              <span className="text-xs uppercase text-neutral-600">Wyniki</span>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={b.resultsSettled} onChange={(e) => set({ resultsSettled: e.target.checked })} /> rozliczone z producentem
              </label>
            </fieldset>
          </Box>
          <Box title={`Ustalenia i notatki ${year}`}>
            <textarea
              aria-label="Ustalenia i notatki"
              disabled={!canEdit}
              className={`${inputClass} h-40 py-2`}
              value={b.terms}
              onChange={(e) => set({ terms: e.target.value })}
            />
          </Box>
        </div>
      </div>

      {editing && <MediaPlanEditor campaign={editing === 'new' ? null : editing} defaultProducerId={p.id} onClose={() => setEditing(null)} />}
    </>
  )
}
