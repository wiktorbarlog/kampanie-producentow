import { useState } from 'react'
import { Segmented } from '@/components/Segmented'
import { Box, PageTitle } from '@/components/ui-lofi'
import { TOP3_CLASSES, TOP3_SEASONS } from '@/config/variant'
import { placements } from '@/data/mock'
import { campaignById, placementLabel, positionConflicts, producerById } from '@/lib/data'
import { formatShortDate, todayIso } from '@/lib/format'

const RANGES = [
  { value: 'wrz-gru', label: 'Wrz–Gru', from: '09-01', to: '12-31' },
  { value: 'mar-sie', label: 'Mar–Sie', from: '03-01', to: '08-31' },
  { value: 'h1', label: 'H1', from: '01-01', to: '06-30' },
  { value: 'h2', label: 'H2', from: '07-01', to: '12-31' },
  { value: 'rok', label: 'Cały rok', from: '01-01', to: '12-31' },
]
const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']

const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5

function Track({ items, stacked = false, scale }) {
  const { pct, total, today, from, to } = scale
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
  const height = stacked ? Math.max(1, rows.length) * 28 + 8 : 36
  return (
    <div className="relative flex-1 border-l border-neutral-200" style={{ height }}>
      {placed.map(({ p, r }) => {
        const c = campaignById[p.campaignId]
        const draft = c.status === 'Szkic' || c.status === 'Do akceptacji'
        const left = Math.max(0, pct(p.start))
        const right = Math.min(100, pct(p.end) + 100 / total)
        return (
          <a
            key={p.id}
            href={`#media-plany/${p.campaignId}`}
            title={`${producerById[p.producerId].name} · ${c.name} · ${formatShortDate(p.start)}–${formatShortDate(p.end)}`}
            className={`absolute h-6 truncate rounded px-1 text-left text-xs ${draft ? 'border border-dashed border-neutral-600 bg-white text-neutral-800' : 'bg-neutral-500 text-white'}`}
            style={{ left: `${left}%`, width: `${right - left}%`, top: 6 + r * 28 }}
          >
            {producerById[p.producerId].name}
          </a>
        )
      })}
      {today >= from && today <= to && <i aria-hidden className="absolute inset-y-0 w-0.5 bg-neutral-900" style={{ left: `${pct(today)}%` }} />}
    </div>
  )
}

function Row({ label, sub, items, stacked, scale }) {
  return (
    <div className="flex border-t border-neutral-200">
      <div className="sticky left-0 z-10 w-36 flex-none bg-white px-2 py-2 text-sm md:w-44">
        <div>{label}</div>
        {sub && <div className="text-xs text-neutral-500">{sub}</div>}
      </div>
      <Track items={items} stacked={stacked} scale={scale} />
    </div>
  )
}

function GroupTitle({ children }) {
  return <div className="sticky left-0 border-t border-neutral-300 bg-neutral-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-600">{children}</div>
}

export function CalendarView({ year }) {
  const [rangeId, setRangeId] = useState('wrz-gru')
  const range = RANGES.find((r) => r.value === rangeId)
  const from = `${year}-${range.from}`
  const to = `${year}-${range.to}`
  const total = dayNumber(to) - dayNumber(from) + 1
  const pct = (iso) => ((dayNumber(iso) - dayNumber(from)) / total) * 100

  const months = []
  for (let m = +range.from.slice(0, 2); m <= +range.to.slice(0, 2); m++) {
    const days = new Date(Date.UTC(year, m, 0)).getUTCDate()
    months.push({ label: `${MONTHS[m - 1]} ${year}`, width: (days / total) * 100 })
  }

  const inRange = placements.filter((p) => p.end >= from && p.start <= to && campaignById[p.campaignId]?.status !== 'Odrzucony')
  const conflicts = positionConflicts().filter((c) => c.end >= from && c.start <= to)
  const today = todayIso()
  const scale = { pct, total, today, from, to }

  const lane = (filter) => inRange.filter(filter)
  const positionsOf = (formatId, min) => Math.max(min, ...inRange.filter((p) => p.formatId === formatId).map((p) => p.position ?? 0))

  const unplaced = (formatId) => lane((p) => p.formatId === formatId && p.position == null)

  return (
    <>
      <PageTitle title="Kalendarz formatów">
        <Segmented label="Zakres" options={RANGES} value={rangeId} onChange={setRangeId} />
      </PageTitle>

      <Box title={`Kolizje (${conflicts.length})`} className="mb-6">
        {conflicts.length === 0 ? (
          <p className="text-sm text-neutral-600">Brak kolizji w tym zakresie.</p>
        ) : (
          <ul className="grid gap-2">
            {conflicts.map((c) => (
              <li key={`${c.a.id}-${c.b.id}`} className="rounded-md border border-neutral-400 bg-neutral-50 p-3 text-sm">
                <strong className="font-medium">{placementLabel(c.a)}</strong>
                <span className="block text-neutral-600">
                  {formatShortDate(c.start)}–{formatShortDate(c.end)} · {producerById[c.a.producerId].name} i {producerById[c.b.producerId].name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Box>

      <div className="overflow-x-auto rounded-lg border border-neutral-300">
        <div className="min-w-[960px]">
          <div className="flex bg-neutral-100 text-xs text-neutral-600">
            <div className="sticky left-0 z-10 w-36 flex-none bg-neutral-100 px-2 py-2 md:w-44">Format · pozycja</div>
            <div className="flex flex-1">
              {months.map((m) => (
                <div key={m.label} className="border-l border-neutral-300 px-2 py-2" style={{ width: `${m.width}%` }}>
                  {m.label}
                </div>
              ))}
            </div>
          </div>

          {[
            { id: 'branding', label: 'Branding', min: 8, max: 8 },
            { id: 'new', label: 'Nowe', min: 8 },
            { id: 'value', label: 'Polecane modele: cena/jakość', min: 8 },
          ].map((f) => {
            const count = f.max ?? positionsOf(f.id, f.min)
            return (
              <div key={f.id}>
                <GroupTitle>{f.label}</GroupTitle>
                {Array.from({ length: count }, (_, i) => (
                  <Row key={i} scale={scale} label={`Pozycja ${i + 1}`} items={lane((p) => p.formatId === f.id && p.position === i + 1)} />
                ))}
                {unplaced(f.id).length > 0 && <Row scale={scale} label="Do rozmieszczenia" items={unplaced(f.id)} stacked />}
              </div>
            )
          })}

          <GroupTitle>TOP 3</GroupTitle>
          {TOP3_CLASSES.flatMap((cls) =>
            TOP3_SEASONS.map((season) => {
              const items = lane((p) => p.formatId === 'top3' && p.top3Class === cls && p.top3Season === season)
              return (
                <details key={`${cls}-${season}`} className="border-t border-neutral-200">
                  <summary className="sticky left-0 cursor-pointer px-2 py-2 text-sm">
                    {cls} · {season} <span className="text-neutral-500">({items.length} rezerwacji)</span>
                  </summary>
                  {[1, 2, 3].map((pos) => (
                    <Row key={pos} scale={scale} label={`Pozycja ${pos}`} items={items.filter((p) => p.position === pos)} />
                  ))}
                </details>
              )
            }),
          )}

          <GroupTitle>Oznaczenia</GroupTitle>
          <Row scale={scale} label="Listing i karta produktu" sub={`${lane((p) => p.formatId === 'badge').length} kampanii`} items={lane((p) => p.formatId === 'badge')} stacked />
        </div>
      </div>
      <p className="mt-3 text-xs text-neutral-500">Pionowa linia: dziś. Ramka przerywana: szkic lub kampania do akceptacji.</p>
    </>
  )
}
