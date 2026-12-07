import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { Segmented } from '@/components/Segmented'
import { SlotDialog } from '@/components/SlotDialog'
import { Box, PageTitle } from '@/components/ui-lofi'
import { FORMATS, HALVES, TOP3_CLASSES, TOP3_SEASONS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { campaignById, modelName, placementLabel, positionConflicts, producerById, producerColor } from '@/lib/data'
import { formatShortDate, todayIso } from '@/lib/format'
import { useStore } from '@/lib/store'

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const QUARTERS = [
  { label: 'Q1', from: '01-01', to: '03-31' },
  { label: 'Q2', from: '04-01', to: '06-30' },
  { label: 'Q3', from: '07-01', to: '09-30' },
  { label: 'Q4', from: '10-01', to: '12-31' },
]

const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5
const isDraft = (c) => c?.status === 'Szkic' || c?.status === 'Do akceptacji'
const LABEL_W = 'w-36 md:w-48'

/** Pasek w osi czasu. Kliknięcie otwiera edycję nad kalendarzem, bez zmiany zakładki. */
function Bar({ p, r, scale, onOpen }) {
  const { pct, total } = scale
  const c = campaignById[p.campaignId]
  const left = Math.max(0, pct(p.start))
  const right = Math.min(100, pct(p.end) + 100 / total)
  const name = producerById[p.producerId]?.name ?? '?'
  const model = modelName(p)
  const text = !p.campaignId && model ? `${name} · ${model}` : name
  const color = producerColor(p.producerId)
  return (
    <button
      type="button"
      onClick={() => onOpen(p)}
      title={`${text}${c ? ` · ${c.name}` : ''} · ${formatShortDate(p.start)}–${formatShortDate(p.end)}${isDraft(c) ? ` · ${c.status}` : ''}`}
      className="absolute h-6 truncate rounded px-1.5 text-left text-xs font-medium"
      style={{
        left: `${left}%`,
        width: `${right - left}%`,
        top: 6 + r * 28,
        ...(isDraft(c) ? { background: 'white', color: 'var(--color-neutral-900)', border: `1.5px dashed ${color}` } : { background: color, color: 'white' }),
      }}
    >
      {text}
    </button>
  )
}

function Track({ items, stacked = false, scale, onOpen }) {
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
  const height = stacked ? Math.max(1, rows.length) * 28 + 8 : 36
  return (
    <div className="relative flex-1 border-l border-neutral-200" style={{ height }}>
      {placed.map(({ p, r }) => <Bar key={p.id} p={p} r={r} scale={scale} onOpen={onOpen} />)}
      {today >= from && today <= to && <i aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-neutral-900" style={{ left: `${pct(today)}%` }} />}
    </div>
  )
}

function Row({ label, sub, onLabel, indent = 0, ...track }) {
  return (
    <div className="flex border-t border-neutral-200">
      <div className={`sticky left-0 z-10 flex-none bg-white py-2 pr-2 text-sm ${LABEL_W}`} style={{ paddingLeft: 8 + indent * 16 }}>
        {onLabel ? (
          <button type="button" onClick={onLabel} className="text-left underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">{label}</button>
        ) : (
          <div>{label}</div>
        )}
        {sub && <div className="text-xs text-neutral-500">{sub}</div>}
      </div>
      <Track {...track} />
    </div>
  )
}

function GroupTitle({ children, aside }) {
  return (
    <div className="sticky left-0 flex items-center gap-2 border-t border-neutral-300 bg-neutral-100 px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600">
      {children}
      {aside && <span className="font-normal normal-case tracking-normal text-neutral-500">{aside}</span>}
    </div>
  )
}

/** Zwijana grupa. Poziom 0: format, 1: klasa TOP 3, 2: sezon. */
function Fold({ title, aside, open = false, level = 0, children }) {
  const styles = [
    'border-t border-neutral-300 bg-neutral-100 text-xs font-semibold uppercase tracking-wide text-neutral-600',
    'border-t border-neutral-200 bg-neutral-50 text-sm font-medium',
    'border-t border-neutral-200 bg-white text-sm',
  ]
  return (
    <details open={open}>
      <summary className={`flex cursor-pointer list-none items-center gap-2 py-1.5 pr-2 [&::-webkit-details-marker]:hidden ${styles[level]}`} style={{ paddingLeft: 8 + level * 16 }}>
        <span aria-hidden className="inline-block transition-transform [[open]>summary>&]:rotate-90">▸</span>
        {title}
        {aside && <span className="text-xs font-normal normal-case tracking-normal text-neutral-500">{aside}</span>}
      </summary>
      {children}
    </details>
  )
}

/** Nagłówek osi: kwartały, sezon sprzedaży i miesiące. */
function TimeHeader({ year, range, scale }) {
  const span = (a, b) => {
    const left = Math.max(0, scale.pct(`${year}-${a}`))
    const right = Math.min(100, scale.pct(`${year}-${b}`) + 100 / scale.total)
    return right > left ? { left: `${left}%`, width: `${right - left}%` } : null
  }
  const months = []
  for (let m = +range.from.slice(0, 2); m <= +range.to.slice(0, 2); m++) {
    const mm = String(m).padStart(2, '0')
    months.push({ label: MONTHS[m - 1], style: span(`${mm}-01`, `${mm}-${new Date(Date.UTC(year, m, 0)).getUTCDate()}`) })
  }
  const seasons = range.season ? [range.season] : HALVES.filter((h) => h.season).map((h) => h.season)
  const cell = 'absolute inset-y-0 truncate border-l border-neutral-300 px-2 py-1.5'
  const label = `sticky left-0 z-10 flex-none bg-neutral-100 px-2 py-1.5 ${LABEL_W}`
  return (
    <div className="bg-neutral-100 text-xs text-neutral-600">
      <div className="flex">
        <div className={label}>Kwartał</div>
        <div className="relative h-7 flex-1">
          {QUARTERS.map((q) => {
            const style = span(q.from, q.to)
            return style && <div key={q.label} className={`${cell} font-semibold text-neutral-800`} style={style}>{q.label} {year}</div>
          })}
        </div>
      </div>
      <div className="flex border-t border-neutral-200">
        <div className={label}>Sezon</div>
        <div className="relative h-7 flex-1">
          {seasons.map((s) => {
            const style = span(s.from, s.to)
            return style && <div key={s.label} className="absolute inset-y-1 truncate rounded bg-neutral-300 px-2 py-0.5 text-neutral-800" style={style}>{s.label}</div>
          })}
        </div>
      </div>
      <div className="flex border-t border-neutral-200">
        <div className={label}>Format · pozycja</div>
        <div className="relative h-7 flex-1">
          {months.map((m) => m.style && <div key={m.label} className={cell} style={m.style}>{m.label}</div>)}
        </div>
      </div>
    </div>
  )
}

export function CalendarView({ year }) {
  const { canEdit } = useAuth()
  const placements = useStore((s) => s.placements)
  const [rangeId, setRangeId] = useState(() => (+todayIso().slice(5, 7) <= 6 ? 'h1' : 'h2'))
  const [campaign, setCampaign] = useState(null)
  const [slot, setSlot] = useState(null)
  const range = HALVES.find((r) => r.value === rangeId)
  const from = `${year}-${range.from}`
  const to = `${year}-${range.to}`
  const total = dayNumber(to) - dayNumber(from) + 1
  const pct = (iso) => ((dayNumber(iso) - dayNumber(from)) / total) * 100
  const today = todayIso()
  const scale = { pct, total, today, from, to }

  // Nowa pozycja w prostych formatach dostaje półrocze z widoku (przy „Cały rok”: bieżące półrocze).
  const half = rangeId === 'rok' ? HALVES[+today.slice(5, 7) <= 6 ? 0 : 1] : range
  const newSlotDates = { start: `${year}-${half.from}`, end: `${year}-${half.to}` }

  const inRange = placements.filter((p) => p.end >= from && p.start <= to && campaignById[p.campaignId]?.status !== 'Odrzucony')
  const conflicts = positionConflicts(placements).filter((c) => c.end >= from && c.start <= to)
  const lane = (filter) => inRange.filter(filter)
  const at = (formatId, position, extra = () => true) => lane((p) => p.formatId === formatId && p.position === position && extra(p))
  const positionsOf = (formatId, min) => Math.max(min, ...inRange.filter((p) => p.formatId === formatId).map((p) => p.position ?? 0))

  const open = (p) => (p.campaignId ? setCampaign(campaignById[p.campaignId]) : setSlot({ formatId: p.formatId, position: p.position, placement: p }))
  const openSlot = (formatId, position) => {
    const current = at(formatId, position)[0]
    if (current) setSlot({ formatId, position, placement: current })
    else if (canEdit) setSlot({ formatId, position, ...newSlotDates })
  }
  const track = { scale, onOpen: open }
  const label = (id) => FORMATS.find((f) => f.id === id).label
  const top3Count = (filter) => lane((p) => p.formatId === 'top3' && filter(p)).length
  const badges = lane((p) => p.formatId === 'badge')

  return (
    <>
      <PageTitle title="Kalendarz formatów">
        <Segmented label="Okres" options={HALVES} value={rangeId} onChange={setRangeId} />
      </PageTitle>
      <p className="-mt-4 mb-6 text-sm text-neutral-600">
        Producenci płacą za półrocze: H1 to Q1–Q2 (sezon letni), H2 to Q3–Q4 (sezon zimowy).
      </p>

      <Box title={`Kolizje (${conflicts.length})`} className="mb-6">
        {conflicts.length === 0 ? (
          <p className="text-sm text-neutral-600">Brak kolizji w tym okresie.</p>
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
          <TimeHeader year={year} range={range} scale={scale} />

          <GroupTitle aside="8 pozycji">{label('branding')}</GroupTitle>
          {Array.from({ length: 8 }, (_, i) => (
            <Row key={i} label={`Pozycja ${i + 1}`} items={at('branding', i + 1)} {...track} />
          ))}
          {at('branding', null).length > 0 && <Row label="Do rozmieszczenia" items={at('branding', null)} stacked {...track} />}

          <GroupTitle aside={`${badges.length} kampanii`}>{label('badge')}</GroupTitle>
          <Row label="Listing i karta produktu" items={badges} stacked {...track} />

          <Fold title={label('top3')} aside="klasa → sezon → 3 pozycje" open>
            {TOP3_CLASSES.map((cls) => (
              <Fold key={cls} level={1} title={cls} aside={`${top3Count((p) => p.top3Class === cls)} rezerwacji`}>
                {TOP3_SEASONS.map((season) => {
                  const match = (p) => p.top3Class === cls && p.top3Season === season
                  return (
                    <Fold key={season} level={2} title={season} aside={`${top3Count(match)} rezerwacji`}>
                      {[1, 2, 3].map((pos) => (
                        <Row key={pos} indent={3} label={`Pozycja ${pos}`} items={at('top3', pos, match)} {...track} />
                      ))}
                    </Fold>
                  )
                })}
              </Fold>
            ))}
          </Fold>

          {['new', 'value'].map((id) => {
            const count = positionsOf(id, 8)
            const taken = new Set(lane((p) => p.formatId === id && p.position != null).map((p) => p.position)).size
            return (
              <Fold key={id} title={label(id)} aside={`${taken}/${count} zajęte · producent i model`}>
                {Array.from({ length: count }, (_, i) => (
                  <Row key={i} label={`Pozycja ${i + 1}`} onLabel={() => openSlot(id, i + 1)} items={at(id, i + 1)} {...track} />
                ))}
              </Fold>
            )
          })}
        </div>
      </div>
      <p className="mt-3 text-xs text-neutral-500">
        Pionowa linia: dziś. Ramka przerywana: szkic lub kampania do akceptacji. Kolor paska: producent. Kliknięcie paska otwiera szczegóły bez wychodzenia z kalendarza.
      </p>

      {campaign && <MediaPlanEditor campaign={campaign} onClose={() => setCampaign(null)} />}
      {slot && <SlotDialog key={`${slot.formatId}-${slot.position}`} slot={slot} onClose={() => setSlot(null)} />}
    </>
  )
}
