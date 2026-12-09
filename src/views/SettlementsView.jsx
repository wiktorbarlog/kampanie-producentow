import { useEffect, useState } from 'react'
import { PencilIcon } from 'lucide-react'
import { toast } from 'sonner'
import { InvoicePill } from '@/components/Pills'
import { AddProducerDrawer } from '@/components/AddProducerDrawer'
import { ProducerChip } from '@/components/ProducerChip'
import { StatStrip } from '@/components/StatStrip'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { InfoHint } from '@/components/InfoHint'
import { SettledToggle } from '@/components/SettledToggle'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { PageTitle } from '@/components/ui-lofi'
import { INVOICE_STATUSES, SETTLEMENT_METHODS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { diffClass, plannedCost } from '@/lib/budget'
import { activeProducers, producerById } from '@/lib/data'
import { formatMoney } from '@/lib/format'
import { budgetOf, updateBudget, useStore } from '@/lib/store'

// Pole w komórce: bez ramki do najechania, żeby tabela była czytelna.
// Pole w komórce (components.md §2.2): przezroczyste, tło field dopiero po najechaniu. Tekst w linii z nagłówkiem kolumny.
const cellInput = 'h-8 bg-transparent pr-2 pl-2 hover:bg-field focus-visible:bg-field-on-card disabled:hover:bg-transparent'

/**
 * Rozliczenia: umowy wszystkich producentów, sposób rozliczenia, faktury i wyniki.
 * Domyślnie tylko do odczytu; „Edytuj” włącza pola w całej tabeli, „Zapisz” zapisuje wszystkie zmiany naraz (D-30).
 */
const countLabel = (n) => `${n} ${n === 1 ? 'producent' : 'producentów'}`

export function SettlementsView({ year }) {
  const { canEdit } = useAuth()
  const { budgets, producers, campaigns } = useStore()
  const [adding, setAdding] = useState(false)
  const [openTerms, setOpenTerms] = useState(null)
  const [draft, setDraft] = useState(null) // null = podgląd; obiekt { producerId: budżet } = edycja
  const editing = draft !== null
  const startEdit = () => setDraft(Object.fromEntries(activeProducers(producers).map((p) => [p.id, { ...budgetOf(budgets, p.id, year) }])))
  const cancel = () => { setDraft(null); setOpenTerms(null) }
  const KEYS = ['h1', 'h2', 'method', 'invoiceStatus', 'invoice', 'resultsSettled', 'terms']
  const patchOf = (id, b) => {
    const before = budgetOf(budgets, id, year)
    return Object.fromEntries(KEYS.filter((k) => b[k] !== before[k]).map((k) => [k, b[k]]))
  }
  const changed = editing ? Object.entries(draft).filter(([id, b]) => Object.keys(patchOf(id, b)).length) : []
  const save = () => {
    changed.forEach(([id, b]) => updateBudget(id, year, patchOf(id, b)))
    toast(changed.length ? `Zapisano zmiany (${countLabel(changed.length)})` : 'Bez zmian')
    cancel()
  }
  // Niezapisane zmiany: przeglądarka pyta przed zamknięciem lub odświeżeniem karty.
  const dirty = changed.length > 0
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  const rows = activeProducers(producers)
    .map((p) => {
      const b = draft?.[p.id] ?? budgetOf(budgets, p.id, year)
      const contract = (+b.h1 || 0) + (+b.h2 || 0)
      const planned = plannedCost(p.id, year, campaigns)
      return { p, b, contract, planned, diff: contract - planned }
    })
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0)
  const withContract = rows.filter((r) => r.contract > 0)
  const settled = withContract.filter((r) => r.b.resultsSettled)
  const noInvoice = withContract.filter((r) => r.b.invoiceStatus === 'brak' || r.b.invoiceStatus === 'do wystawienia')

  return (
    <>
      <PageTitle title={`Rozliczenia ${year}`}>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            {editing ? (
              <>
                <Button variant="ghost" onClick={cancel}>Anuluj</Button>
                <Button onClick={save}>Zapisz</Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setAdding(true)}>+ Producent</Button>
                <Button onClick={startEdit}><PencilIcon />Edytuj</Button>
              </>
            )}
          </div>
        )}
      </PageTitle>
      <p className="-mt-4 mb-6 max-w-3xl text-sm text-muted-foreground">
        Umowy z producentami, sposób rozliczenia i faktury. „W media planach” sumuje koszty kampanii {year} bez odrzuconych.
      </p>
      <StatStrip
        items={[
          { label: 'Umowy H1 + H2', value: formatMoney(sum('contract')), note: `H1 ${formatMoney(rows.reduce((s, r) => s + (+r.b.h1 || 0), 0))} · H2 ${formatMoney(rows.reduce((s, r) => s + (+r.b.h2 || 0), 0))}` },
          { label: 'W media planach', value: formatMoney(sum('planned')) },
          { label: 'Niezaplanowane', value: formatMoney(sum('diff')), note: 'umowy minus media plany', className: diffClass(sum('diff')) },
          { label: 'Wyniki rozliczone', value: `${settled.length} / ${withContract.length}`, note: formatMoney(settled.reduce((s, r) => s + r.contract, 0)) },
          { label: 'Bez faktury', value: formatMoney(noInvoice.reduce((s, r) => s + r.contract, 0)), note: 'status „brak” lub „do wystawienia”' },
        ]}
      />
      <div className="overflow-hidden rounded-lg border border-border">
        <Table className="min-w-280 table-fixed">
          {/* Stałe szerokości: tabela mieści się w 1440 px, a warunki dostają resztę miejsca. */}
          <colgroup>
            <col className="w-37.5" />
            <col />
            <col className="w-30" />
            <col className="w-30" />
            <col className="w-28" />
            <col className="w-28" />
            <col className="w-26" />
            <col className="w-36" />
            <col className="w-40" />
            <col className="w-32" />
          </colgroup>
          <TableHeader className="bg-muted text-label uppercase">
            <TableRow>
              <TableHead>Producent</TableHead>
              <TableHead>Ustalone warunki</TableHead>
              <TableHead className="text-right">H1</TableHead>
              <TableHead className="text-right">H2</TableHead>
              <TableHead className="text-right">Razem</TableHead>
              <TableHead className="whitespace-normal text-right leading-tight">W media planach</TableHead>
              <TableHead className="text-right">Różnica</TableHead>
              <TableHead>Rozliczenie</TableHead>
              <TableHead>Faktura</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  Wyniki
                  <InfoHint label="Wyniki">Czy wyniki kampanii (sprzedaż, wykorzystanie kodów, sell-out) zostały rozliczone z producentem. W trybie edycji kliknij, żeby zmienić.</InfoHint>
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ p, b, contract, planned, diff }) => {
              const set = (patch) => setDraft((x) => ({ ...x, [p.id]: { ...x[p.id], ...patch } }))
              return (
                <TableRow key={p.id} className="align-top">
                  <TableCell className="whitespace-nowrap px-3 py-3">
                    <a href={`#budzety/${p.id}`} className="hover:opacity-90"><ProducerChip id={p.id} className="text-sm" /></a>
                    <span className="mt-1 block pl-2.5 text-caption text-muted-foreground">{p.segment}{p.parent && ` · grupa ${producerById[p.parent]?.name ?? ''}`}</span>
                  </TableCell>
                  <TableCell className="whitespace-normal px-3 py-3">
                    {editing && openTerms === p.id ? (
                      <Textarea autoFocus aria-label={`Ustalone warunki: ${p.name}`} className="h-24 w-full" value={b.terms} onChange={(e) => set({ terms: e.target.value })} onBlur={() => setOpenTerms(null)} />
                    ) : !editing && openTerms === p.id ? (
                      <button type="button" onClick={() => setOpenTerms(null)} className="whitespace-pre-wrap text-left text-foreground/80">{b.terms}</button>
                    ) : (
                      <button type="button" onClick={() => setOpenTerms(p.id)} title={editing ? 'Kliknij, aby edytować' : 'Kliknij, aby rozwinąć'} className="line-clamp-3 text-left text-foreground/80 hover:text-foreground">
                        {b.terms || <span className="text-muted-foreground/70">— brak ustaleń —</span>}
                      </button>
                    )}
                  </TableCell>
                  {editing ? (
                    <>
                      <TableCell className="px-1 py-2"><Input type="number" step="1000" aria-label={`H1: ${p.name}`} className={`${cellInput} text-right tabular-nums`} value={b.h1 || ''} onChange={(e) => set({ h1: +e.target.value || 0 })} /></TableCell>
                      <TableCell className="px-1 py-2"><Input type="number" step="1000" aria-label={`H2: ${p.name}`} className={`${cellInput} text-right tabular-nums`} value={b.h2 || ''} onChange={(e) => set({ h2: +e.target.value || 0 })} /></TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatMoney(+b.h1 || 0)}</TableCell>
                      <TableCell className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatMoney(+b.h2 || 0)}</TableCell>
                    </>
                  )}
                  <TableCell className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatMoney(contract)}</TableCell>
                  <TableCell className="whitespace-nowrap px-3 py-3 text-right tabular-nums"><a href={`#budzety/${p.id}`} className="underline decoration-muted-foreground">{formatMoney(planned)}</a></TableCell>
                  <TableCell className={`whitespace-nowrap px-3 py-3 text-right tabular-nums ${diffClass(diff)}`}>{contract || planned ? formatMoney(diff) : '—'}</TableCell>
                  {editing ? (
                    <>
                      <TableCell className="px-1 py-2">
                        <SelectField aria-label={`Sposób rozliczenia: ${p.name}`} className={`w-full ${cellInput}`} placeholder="—" value={b.method} onChange={(v) => set({ method: v })} options={SETTLEMENT_METHODS} />
                      </TableCell>
                      <TableCell className="px-1 py-2">
                        <SelectField aria-label={`Status faktury: ${p.name}`} className={`w-full ${cellInput}`} value={b.invoiceStatus} onChange={(v) => set({ invoiceStatus: v })} options={INVOICE_STATUSES} />
                        <Input aria-label={`Numer faktury: ${p.name}`} placeholder="nr faktury / korekty" className={`${cellInput} text-caption`} value={b.invoice} onChange={(e) => set({ invoice: e.target.value })} />
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        <SettledToggle label={`Wyniki ${p.name}`} checked={b.resultsSettled} onChange={(v) => set({ resultsSettled: v })} />
                      </TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell className="px-3 py-3">{b.method || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell className="px-3 py-3">
                        <InvoicePill status={b.invoiceStatus} />
                        <span className="mt-1 block truncate text-caption text-muted-foreground">{b.invoice || 'bez numeru'}</span>
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        <SettledToggle label={`Wyniki ${p.name}`} disabled checked={b.resultsSettled} onChange={() => {}} />
                      </TableCell>
                    </>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="px-3 py-3" colSpan={2}>Suma</TableCell>
              <TableCell className="px-3 py-3 text-right tabular-nums">{formatMoney(rows.reduce((s, r) => s + (+r.b.h1 || 0), 0))}</TableCell>
              <TableCell className="px-3 py-3 text-right tabular-nums">{formatMoney(rows.reduce((s, r) => s + (+r.b.h2 || 0), 0))}</TableCell>
              <TableCell className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('contract'))}</TableCell>
              <TableCell className="px-3 py-3 text-right tabular-nums">{formatMoney(sum('planned'))}</TableCell>
              <TableCell className={`px-3 py-3 text-right tabular-nums ${diffClass(sum('diff'))}`}>{formatMoney(sum('diff'))}</TableCell>
              <TableCell colSpan={3} />
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      {editing && (
        // Pasek akcji przyklejony do dołu ekranu: „Zapisz” jest zawsze pod ręką, także na końcu długiej tabeli (D-31).
        <div role="region" aria-label="Zapis zmian" className="sticky bottom-4 z-30 mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-foreground px-5 py-3 text-background shadow-lg">
          <span className="mr-auto text-sm">
            <strong className="font-medium">Tryb edycji</strong>
            {' · '}
            {dirty ? `niezapisane zmiany: ${countLabel(changed.length)}` : 'brak zmian'}
          </span>
          <Button variant="ghost" className="text-background hover:bg-background/15 hover:text-background" onClick={cancel}>Anuluj</Button>
          <Button variant="secondary" onClick={save}>Zapisz</Button>
        </div>
      )}
      <AddProducerDrawer open={adding} year={year} onClose={() => setAdding(false)} />
    </>
  )
}
