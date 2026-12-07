import { useState } from 'react'
import { AddProducerDrawer } from '@/components/AddProducerDrawer'
import { ProducerDot } from '@/components/ProducerDot'
import { Stats } from '@/components/Stats'
import { Button, PageTitle } from '@/components/ui-lofi'
import { INVOICE_STATUSES, SETTLEMENT_METHODS } from '@/config/variant'
import { producers } from '@/data/mock'
import { useAuth } from '@/lib/auth'
import { diffClass, plannedCost } from '@/lib/budget'
import { producerById } from '@/lib/data'
import { formatMoney } from '@/lib/format'
import { budgetOf, updateBudget, useStore } from '@/lib/store'

const cellInput = 'w-full min-w-0 rounded border border-transparent bg-transparent px-1.5 py-1 hover:border-neutral-300 focus:border-neutral-900 disabled:hover:border-transparent'

/** Rozliczenia: umowy wszystkich producentów, sposób rozliczenia, faktury i wyniki. Edycja w wierszu. */
export function SettlementsView({ year }) {
  const { canEdit } = useAuth()
  const budgets = useStore((s) => s.budgets)
  const [adding, setAdding] = useState(false)
  const [openTerms, setOpenTerms] = useState(null)
  const rows = [...producers]
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'))
    .map((p) => {
      const b = budgetOf(budgets, p.id, year)
      const contract = (+b.h1 || 0) + (+b.h2 || 0)
      const planned = plannedCost(p.id, year)
      return { p, b, contract, planned, diff: contract - planned }
    })
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0)
  const withContract = rows.filter((r) => r.contract > 0)
  const settled = withContract.filter((r) => r.b.resultsSettled)
  const noInvoice = withContract.filter((r) => r.b.invoiceStatus === 'brak' || r.b.invoiceStatus === 'do wystawienia')

  return (
    <>
      <PageTitle title={`Rozliczenia ${year}`}>{canEdit && <Button variant="outline" onClick={() => setAdding(true)}>+ Producent</Button>}</PageTitle>
      <p className="-mt-4 mb-6 max-w-3xl text-sm text-neutral-600">
        Umowy z producentami, sposób rozliczenia i faktury. „W media planach” sumuje koszty kampanii {year} bez odrzuconych.
      </p>
      <Stats
        items={[
          { label: 'Umowy H1 + H2', value: formatMoney(sum('contract')), note: `H1 ${formatMoney(rows.reduce((s, r) => s + (+r.b.h1 || 0), 0))} · H2 ${formatMoney(rows.reduce((s, r) => s + (+r.b.h2 || 0), 0))}` },
          { label: 'W media planach', value: formatMoney(sum('planned')) },
          { label: 'Niezaplanowane', value: formatMoney(sum('diff')), note: 'umowy minus media plany', className: diffClass(sum('diff')) },
          { label: 'Wyniki rozliczone', value: `${settled.length} / ${withContract.length}`, note: formatMoney(settled.reduce((s, r) => s + r.contract, 0)) },
          { label: 'Bez faktury', value: formatMoney(noInvoice.reduce((s, r) => s + r.contract, 0)), note: 'status „brak” lub „do wystawienia”' },
        ]}
      />
      <div className="overflow-x-auto rounded-lg border border-neutral-300">
        <table className="w-full min-w-[1180px] text-sm">
          <thead className="bg-neutral-100 text-left text-xs uppercase text-neutral-600">
            <tr>
              <th className="px-3 py-2 font-medium">Producent</th>
              <th className="px-3 py-2 font-medium">Ustalone warunki</th>
              <th className="w-28 px-3 py-2 text-right font-medium">H1</th>
              <th className="w-28 px-3 py-2 text-right font-medium">H2</th>
              <th className="px-3 py-2 text-right font-medium">Razem</th>
              <th className="px-3 py-2 text-right font-medium">W media planach</th>
              <th className="px-3 py-2 text-right font-medium">Różnica</th>
              <th className="w-40 px-3 py-2 font-medium">Rozliczenie</th>
              <th className="w-40 px-3 py-2 font-medium">Faktura</th>
              <th className="px-3 py-2 text-center font-medium">Wyniki rozl.</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, b, contract, planned, diff }) => {
              const set = (patch) => updateBudget(p.id, year, patch)
              return (
                <tr key={p.id} className="border-t border-neutral-200 align-top">
                  <td className="whitespace-nowrap px-3 py-3">
                    <a href={`#budzety/${p.id}`} className="font-medium hover:underline"><ProducerDot id={p.id} />{p.name}</a>
                    <span className="block pl-[18px] text-xs text-neutral-500">{p.segment}{p.parent && ` · grupa ${producerById[p.parent].name}`}</span>
                  </td>
                  <td className="max-w-xs px-3 py-3">
                    {openTerms === p.id ? (
                      <textarea autoFocus aria-label={`Ustalone warunki: ${p.name}`} disabled={!canEdit} className="h-24 w-72 rounded border border-neutral-900 p-1.5" value={b.terms} onChange={(e) => set({ terms: e.target.value })} onBlur={() => setOpenTerms(null)} />
                    ) : (
                      <button type="button" onClick={() => setOpenTerms(p.id)} title="Kliknij, aby rozwinąć" className="line-clamp-3 text-left text-neutral-700 hover:text-neutral-900">
                        {b.terms || <span className="text-neutral-400">— brak ustaleń —</span>}
                      </button>
                    )}
                  </td>
                  <td className="px-2 py-2"><input type="number" step="1000" aria-label={`H1: ${p.name}`} disabled={!canEdit} className={`${cellInput} text-right tabular-nums`} value={b.h1 || ''} onChange={(e) => set({ h1: +e.target.value || 0 })} /></td>
                  <td className="px-2 py-2"><input type="number" step="1000" aria-label={`H2: ${p.name}`} disabled={!canEdit} className={`${cellInput} text-right tabular-nums`} value={b.h2 || ''} onChange={(e) => set({ h2: +e.target.value || 0 })} /></td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatMoney(contract)}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums"><a href={`#budzety/${p.id}`} className="underline decoration-neutral-400">{formatMoney(planned)}</a></td>
                  <td className={`whitespace-nowrap px-3 py-3 text-right tabular-nums ${diffClass(diff)}`}>{contract || planned ? formatMoney(diff) : '—'}</td>
                  <td className="px-2 py-2">
                    <select aria-label={`Sposób rozliczenia: ${p.name}`} disabled={!canEdit} className={cellInput} value={b.method} onChange={(e) => set({ method: e.target.value })}>
                      <option value="">—</option>
                      {SETTLEMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <select aria-label={`Status faktury: ${p.name}`} disabled={!canEdit} className={cellInput} value={b.invoiceStatus} onChange={(e) => set({ invoiceStatus: e.target.value })}>
                      {INVOICE_STATUSES.map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <input aria-label={`Numer faktury: ${p.name}`} disabled={!canEdit} placeholder="nr faktury / korekty" className={`${cellInput} text-xs`} value={b.invoice} onChange={(e) => set({ invoice: e.target.value })} />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <input type="checkbox" aria-label={`Wyniki rozliczone: ${p.name}`} disabled={!canEdit} checked={b.resultsSettled} onChange={(e) => set({ resultsSettled: e.target.checked })} />
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className="border-t-2 border-neutral-400 font-semibold">
            <tr>
              <td className="px-3 py-3" colSpan={2}>Suma</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(rows.reduce((s, r) => s + (+r.b.h1 || 0), 0))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(rows.reduce((s, r) => s + (+r.b.h2 || 0), 0))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('contract'))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('planned'))}</td>
              <td className={`px-3 py-3 text-right tabular-nums ${diffClass(sum('diff'))}`}>{formatMoney(sum('diff'))}</td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </div>
      <AddProducerDrawer open={adding} onClose={() => setAdding(false)} />
    </>
  )
}
