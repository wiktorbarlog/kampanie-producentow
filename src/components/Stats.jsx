/** Pasek kafli z podsumowaniem. items = [{ label, value, note }] */
export function Stats({ items }) {
  return (
    <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-neutral-300 bg-neutral-300 lg:grid-cols-5">
      {items.map((s) => (
        <div key={s.label} className="min-w-0 bg-white p-3 last:col-span-2 lg:p-4 lg:last:col-span-1">
          <dt className="text-xs uppercase text-neutral-600">{s.label}</dt>
          <dd className={`mt-1 text-xl font-semibold tabular-nums ${s.className ?? ''}`}>{s.value}</dd>
          {s.note && <dd className="mt-0.5 text-xs text-neutral-600">{s.note}</dd>}
        </div>
      ))}
    </dl>
  )
}

export function InvoicePill({ status }) {
  const styles = {
    brak: 'border border-neutral-500',
    'do wystawienia': 'border border-dashed border-neutral-500',
    wystawiona: 'bg-neutral-200',
    opłacona: 'bg-neutral-800 text-white',
  }
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${styles[status] ?? ''}`}>{status}</span>
}
