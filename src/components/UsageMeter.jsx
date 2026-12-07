import { formatMoney } from '@/lib/format'

/** Wykorzystanie puli sell-out lub kodów (components.md §3.10). */
export function UsageMeter({ label, used, pool }) {
  const pct = pool ? used / pool : 0
  const over = pct > 1
  return (
    <div className="grid gap-1">
      <span className={`text-caption font-medium ${over ? 'text-diff-negative' : ''}`}>
        {label}: {formatMoney(used)} z {formatMoney(pool)} ({Math.round(pct * 100)}%){over && ` · przekroczenie ${formatMoney(used - pool)}`}
      </span>
      <span className="block h-1.5 max-w-65 overflow-hidden rounded-xs bg-occ-empty" aria-hidden>
        <i className={`block h-full ${over ? 'bg-occ-conflict' : 'bg-primary'}`} style={{ width: `${Math.min(100, pct * 100)}%` }} />
      </span>
    </div>
  )
}
