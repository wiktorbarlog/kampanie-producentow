import { formatDate } from '@/lib/format'

/** Kolizja formatu (components.md §3.9): tło conflict, pasek 4 px occ-conflict po lewej, tekst się zawija. */
export function ConflictCard({ title, start, end, children }) {
  return (
    <li className="rounded-lg border-l-4 border-occ-conflict bg-conflict p-[15px] text-conflict-foreground">
      <strong className="block text-sm font-medium">{title}</strong>
      <span className="block font-mono text-num whitespace-normal">{formatDate(start)} – {formatDate(end)}</span>
      {children && <span className="mt-1 block text-sm">{children}</span>}
    </li>
  )
}
