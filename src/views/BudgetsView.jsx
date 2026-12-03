import { PageTitle } from '@/components/ui-lofi'
import { budgets, campaigns } from '@/data/mock'
import { producerById } from '@/lib/data'
import { formatMoney } from '@/lib/format'

export function BudgetsView({ year }) {
  const planned = (producerId) =>
    campaigns
      .filter((c) => c.producerId === producerId && c.status !== 'Odrzucony' && c.start.startsWith(String(year)))
      .reduce((s, c) => s + (c.cost ?? 0), 0)
  const rows = budgets
    .map((b) => ({ ...b, contract: b.h1 + b.h2, planned: planned(b.producerId) }))
    .sort((a, b) => b.contract - a.contract)
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0)
  const stats = [
    { label: 'Umowy H1 + H2', value: formatMoney(sum('contract')) },
    { label: 'W media planach', value: formatMoney(sum('planned')) },
    { label: 'Niezaplanowane', value: formatMoney(sum('contract') - sum('planned')) },
    { label: 'Faktury opłacone', value: `${rows.filter((r) => r.invoiceStatus === 'opłacona').length} / ${rows.length}` },
  ]

  return (
    <>
      <PageTitle title={`Budżety i rozliczenia ${year}`} />
      <dl className="mb-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-neutral-300 bg-neutral-300 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white p-4">
            <dt className="text-xs uppercase text-neutral-600">{s.label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto rounded-lg border border-neutral-300">
        <table className="w-full min-w-[880px] text-sm">
          <thead className="bg-neutral-100 text-left text-xs uppercase text-neutral-600">
            <tr>
              <th className="px-3 py-2 font-medium">Producent</th>
              <th className="px-3 py-2 text-right font-medium">H1</th>
              <th className="px-3 py-2 text-right font-medium">H2</th>
              <th className="px-3 py-2 text-right font-medium">Umowa</th>
              <th className="px-3 py-2 text-right font-medium">W media planach</th>
              <th className="px-3 py-2 text-right font-medium">Różnica</th>
              <th className="px-3 py-2 font-medium">Rozliczenie</th>
              <th className="px-3 py-2 font-medium">Faktura</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.producerId} className="border-t border-neutral-200">
                <td className="whitespace-nowrap px-3 py-3 font-medium">{producerById[r.producerId].name}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatMoney(r.h1)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatMoney(r.h2)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatMoney(r.contract)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatMoney(r.planned)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatMoney(r.contract - r.planned)}</td>
                <td className="whitespace-nowrap px-3 py-3">{r.method}</td>
                <td className="whitespace-nowrap px-3 py-3">{r.invoiceStatus}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-neutral-400 font-semibold">
            <tr>
              <td className="px-3 py-3">Suma</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('h1'))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('h2'))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('contract'))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('planned'))}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('contract') - sum('planned'))}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  )
}
