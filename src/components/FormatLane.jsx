import { TimelineBar } from '@/components/TimelineBar'

export const LANE_LABEL_W = 'w-36 md:w-55'

/** Tor rezerwacji: paski w wierszach co 24 px, linie miesięcy i linia „dziś”. */
function Track({ items, stacked = false, scale, onOpen, gridLines = [] }) {
  const { pct, today, from, to } = scale
  const rows = []
  const placed = items
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((p) => {
      let r = stacked ? rows.findIndex((end) => end < p.start) : 0
      if (stacked && r < 0) r = rows.push(p.end) - 1
      else if (stacked) rows[r] = p.end
      return { p, r }
    })
  const height = stacked ? Math.max(1, rows.length) * 24 + 12 : 36
  return (
    <div className="relative flex-1 bg-background" style={{ height }}>
      {gridLines.map((x) => <i key={x} aria-hidden className="pointer-events-none absolute inset-y-0 border-l border-dashed border-border-subtle" style={{ left: `${x}%` }} />)}
      {placed.map(({ p, r }) => <TimelineBar key={p.id} p={p} row={r} scale={scale} onOpen={onOpen} />)}
      {today >= from && today <= to && <i aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-today" style={{ left: `${pct(today)}%` }} />}
    </div>
  )
}

/** Tor formatu w kalendarzu (components.md §3.7): etykieta przyklejona po lewej i tor z paskami. */
export function FormatLane({ label, sub, onLabel, indent = 0, ...track }) {
  return (
    <div className="flex border-t border-border-subtle">
      <div className={`sticky left-0 z-10 flex-none bg-background py-2 pr-2 text-sm font-medium ${LANE_LABEL_W}`} style={{ paddingLeft: 15 + indent * 16 }}>
        {onLabel ? (
          <button type="button" onClick={onLabel} className="text-left underline decoration-border underline-offset-2 hover:decoration-foreground">{label}</button>
        ) : (
          <div>{label}</div>
        )}
        {sub && <div className="text-caption font-normal text-muted-foreground">{sub}</div>}
      </div>
      <Track {...track} />
    </div>
  )
}
