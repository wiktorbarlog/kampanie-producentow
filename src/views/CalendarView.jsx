import { useState } from 'react'
import { ConflictCard } from '@/components/ConflictCard'
import { FormatLane, LANE_LABEL_W } from '@/components/FormatLane'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { Segmented } from '@/components/Segmented'
import { SlotDialog } from '@/components/SlotDialog'
import { Box, PageTitle } from '@/components/ui-lofi'
import { FORMATS, HALVES, TOP3_CLASSES, TOP3_SEASONS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { activeOn, campaignById, placementLabel, positionConflicts, producerById } from '@/lib/data'
import { todayIso } from '@/lib/format'
import { useStore } from '@/lib/store'

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const QUARTERS = [
  { label: 'Q1', from: '01-01', to: '03-31' },
  { label: 'Q2', from: '04-01', to: '06-30' },
  { label: 'Q3', from: '07-01', to: '09-30' },
  { label: 'Q4', from: '10-01', to: '12-31' },
]

const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5

function GroupTitle({ children, aside }) {
  return (
    <div className="sticky left-0 flex items-center gap-2 border-t border-border-subtle bg-card px-[15px] py-2 text-label font-medium text-muted-foreground uppercase">
      {children}
      {aside && <span className="font-normal normal-case">{aside}</span>}
    </div>
  )
}

/** Zwijana grupa. Poziom 0: format, 1: klasa TOP 3, 2: sezon. */
function Fold({ title, aside, open = false, level = 0, children }) {
  const styles = [
    'border-t border-border-subtle bg-card text-label font-medium text-muted-foreground uppercase',
    'border-t border-border-subtle bg-background text-sm font-medium',
    'border-t border-border-subtle bg-background text-sm',
  ]
  return (
    <details open={open}>
      <summary className={`flex cursor-pointer list-none items-center gap-2 py-2 pr-2 [&::-webkit-details-marker]:hidden ${styles[level]}`} style={{ paddingLeft: 15 + level * 16 }}>
        <span aria-hidden className="inline-block transition-transform [[open]>summary>&]:rotate-90">▸</span>
        {title}
        {aside && <span className="text-caption font-normal text-muted-foreground normal-case">{aside}</span>}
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
  const cell = 'absolute inset-y-0 truncate border-l border-border-subtle px-2 py-1.5'
  const label = `sticky left-0 z-10 flex-none bg-card py-1.5 pr-2 pl-[15px] ${LANE_LABEL_W}`
  return (
    <div className="bg-card text-label text-muted-foreground uppercase">
      <div className="flex">
        <div className={label}>Kwartał</div>
        <div className="relative h-7 flex-1">
          {QUARTERS.map((q) => {
            const style = span(q.from, q.to)
            return style && <div key={q.label} className={`${cell} font-semibold text-foreground`} style={style}>{q.label} {year}</div>
          })}
        </div>
      </div>
      <div className="flex border-t border-border-subtle">
        <div className={label}>Sezon</div>
        <div className="relative h-7 flex-1">
          {seasons.map((s) => {
            const style = span(s.from, s.to)
            return style && <div key={s.label} className="absolute inset-y-1 truncate rounded-xs bg-foreground/15 px-2 py-0.5 text-foreground normal-case" style={style}>{s.label}</div>
          })}
        </div>
      </div>
      <div className="flex border-t border-border-subtle">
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
  const { placements, capacity } = useStore()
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
  const positionsOf = (formatId) => Math.max(capacity[formatId] ?? 8, ...inRange.filter((p) => p.formatId === formatId).map((p) => p.position ?? 0))
  // Obłożenie dziś: zajęte pozycje / pojemność (kolor nigdy nie jest jedynym nośnikiem informacji).
  const now = activeOn(today, placements)
  const occToday = (formatId, cap, match = () => true) =>
    `dziś ${new Set(now.filter((p) => p.formatId === formatId && p.position != null && match(p)).map((p) => p.position)).size}/${cap}`

  const open = (p) => (p.campaignId ? setCampaign(campaignById[p.campaignId]) : setSlot({ formatId: p.formatId, position: p.position, placement: p }))
  const openSlot = (formatId, position) => {
    const current = at(formatId, position)[0]
    if (current) setSlot({ formatId, position, placement: current })
    else if (canEdit) setSlot({ formatId, position, ...newSlotDates })
  }
  // Linie początku miesięcy w torach.
  const gridLines = []
  for (let m = +range.from.slice(0, 2) + 1; m <= +range.to.slice(0, 2); m++) gridLines.push(pct(`${year}-${String(m).padStart(2, '0')}-01`))
  const track = { scale, onOpen: open, gridLines }
  const label = (id) => FORMATS.find((f) => f.id === id).label
  const top3Count = (filter) => lane((p) => p.formatId === 'top3' && filter(p)).length
  const badges = lane((p) => p.formatId === 'badge')

  return (
    <>
      <PageTitle title="Kalendarz formatów">
        <Segmented label="Okres" options={HALVES} value={rangeId} onChange={setRangeId} />
      </PageTitle>

      <Box title={`Kolizje (${conflicts.length})`} className="mb-6">
        {conflicts.length === 0 ? (
          <p role="status" className="rounded-lg bg-status-approved px-[15px] py-3 text-sm text-status-approved-foreground">Brak kolizji w tym okresie: w żadnym formacie dwie kampanie nie zajmują tej samej pozycji.</p>
        ) : (
          <ul className="grid gap-2.5">
            {conflicts.map((c) => (
              <ConflictCard key={`${c.a.id}-${c.b.id}`} title={placementLabel(c.a)} start={c.start} end={c.end}>
                {[c.a, c.b].map((x, i) => (
                  <span key={x.id}>
                    {i > 0 && ' i '}
                    <button type="button" onClick={() => open(x)} className="underline underline-offset-2">{producerById[x.producerId].name}</button>
                  </span>
                ))}
              </ConflictCard>
            ))}
          </ul>
        )}
      </Box>

      <div className="overflow-x-auto rounded-xl bg-card">
        <div className="min-w-240">
          <TimeHeader year={year} range={range} scale={scale} />

          <GroupTitle aside={`8 pozycji · ${occToday('branding', 8)}`}>{label('branding')}</GroupTitle>
          {Array.from({ length: 8 }, (_, i) => (
            <FormatLane key={i} label={`Pozycja ${i + 1}`} items={at('branding', i + 1)} {...track} />
          ))}
          {at('branding', null).length > 0 && <FormatLane label="Do rozmieszczenia" items={at('branding', null)} stacked {...track} />}

          <GroupTitle aside={`${badges.length} kampanii`}>{label('badge')}</GroupTitle>
          <FormatLane label="Listing i karta produktu" items={badges} stacked {...track} />

          <Fold title={label('top3')} aside="klasa → sezon → 3 pozycje" open>
            {TOP3_CLASSES.map((cls) => (
              <Fold key={cls} level={1} title={cls} aside={`${top3Count((p) => p.top3Class === cls)} rezerwacji`}>
                {TOP3_SEASONS.map((season) => {
                  const match = (p) => p.top3Class === cls && p.top3Season === season
                  return (
                    <Fold key={season} level={2} title={season} aside={`${top3Count(match)} rezerwacji · ${occToday('top3', 3, match)}`}>
                      {[1, 2, 3].map((pos) => (
                        <FormatLane key={pos} indent={3} label={`Pozycja ${pos}`} items={at('top3', pos, match)} {...track} />
                      ))}
                    </Fold>
                  )
                })}
              </Fold>
            ))}
          </Fold>

          {['new', 'value'].map((id) => {
            const count = positionsOf(id)
            return (
              <Fold key={id} title={label(id)} aside={`${occToday(id, count)} · producent i model`}>
                {Array.from({ length: count }, (_, i) => (
                  <FormatLane key={i} label={`Pozycja ${i + 1}`} onLabel={() => openSlot(id, i + 1)} items={at(id, i + 1)} {...track} />
                ))}
              </Fold>
            )
          })}
        </div>
      </div>
      <p className="mt-3 text-caption text-muted-foreground">
        Pionowa linia: dziś. Ramka przerywana: szkic lub kampania do akceptacji. Kolor paska: producent. Kliknięcie paska otwiera szczegóły bez wychodzenia z kalendarza.
      </p>

      {campaign && <MediaPlanEditor key={campaign.id} campaign={campaign} onClose={() => setCampaign(null)} />}
      {slot && <SlotDialog key={`${slot.formatId}-${slot.position}`} slot={slot} onClose={() => setSlot(null)} />}
    </>
  )
}
