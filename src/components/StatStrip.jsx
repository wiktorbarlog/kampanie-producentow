/**
 * Pasek podsumowania (components.md §3.4): tło card, kafle z separatorem border-subtle.
 * items = [{ label, value, note, className }]
 */
export function StatStrip({ items }) {
  return (
    <dl className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] overflow-hidden rounded-xl bg-card">
      {items.map((s) => (
        <div key={s.label} className="min-w-0 border-b border-border-subtle p-5 sm:border-r sm:border-b-0 last:border-0">
          <dt className="text-label text-muted-foreground uppercase">{s.label}</dt>
          <dd className={`mt-2.5 text-stat tabular-nums ${s.className ?? ''}`}>{s.value}</dd>
          {s.note && <dd className="mt-1.5 text-caption text-muted-foreground">{s.note}</dd>}
        </div>
      ))}
    </dl>
  )
}
