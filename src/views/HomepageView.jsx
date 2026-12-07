import { createContext, useContext, useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { ProducerDot } from '@/components/ProducerDot'
import { Segmented } from '@/components/Segmented'
import { SlotDialog } from '@/components/SlotDialog'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/DatePicker'
import { Box, PageTitle, PromotionTag } from '@/components/ui-lofi'
import { FORMATS, HALVES, TOP3_CLASSES, TOP3_SEASONS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { activeOn, campaignById, laneKey, modelName, placementLabel, producerById, producerColor } from '@/lib/data'
import { addDays, formatDate, formatShortDate, todayIso } from '@/lib/format'
import { useStore } from '@/lib/store'

// Otwieranie szczegółów nad stroną główną, bez przechodzenia do innej zakładki.
const OpenContext = createContext(() => {})
const label = (id) => FORMATS.find((f) => f.id === id).label

function Pad({ position, items, compact = false, formatId }) {
  const { canEdit } = useAuth()
  const open = useContext(OpenContext)
  const simple = FORMATS.find((f) => f.id === formatId)?.simple
  if (items.length === 0 && compact) {
    if (!canEdit) {
      return (
        <div className="min-h-20 rounded-lg border border-dashed border-neutral-400 bg-neutral-50 p-2 text-xs text-neutral-500">
          P{position}
          <span className="block">Wolne</span>
        </div>
      )
    }
    return (
      <button type="button" aria-label={`Pozycja ${position}: wolna, przypisz`} className="min-h-20 rounded-lg border border-dashed border-neutral-400 bg-neutral-50 p-2 text-left text-xs text-neutral-500">
        P{position}
        <span className="block">Wolne</span>
      </button>
    )
  }
  if (items.length === 0) {
    return (
      <div className={`flex flex-col items-start justify-between gap-2 rounded-lg border border-dashed border-neutral-400 bg-neutral-50 p-3 ${compact ? 'min-h-20' : 'min-h-28'}`}>
        <span className="text-xs text-muted-foreground">P{position} · Wolne</span>
        {canEdit && (
          <Button variant="outline" size="sm" onClick={() => simple && open({ formatId, position })}>
            Przypisz
          </Button>
        )}
      </div>
    )
  }
  const conflict = items.length > 1
  const p = items[0]
  const c = campaignById[p.campaignId]
  const draft = c?.status === 'Szkic' || c?.status === 'Do akceptacji'
  // Karta wypełniona kolorem producenta. Szkic: przerywana obwódka w tym kolorze. Kolizja: szara z grubą ramką.
  const filled = !conflict && !draft
  const color = producerColor(p.producerId)
  const muted = filled ? 'text-white/85' : 'text-muted-foreground'
  return (
    <div
      className={`relative flex min-w-0 flex-col items-start gap-1 rounded-lg p-3 text-left hover:opacity-90 ${compact ? 'min-h-20' : 'min-h-28'} ${conflict ? 'border-2 border-foreground bg-muted' : draft ? 'border-2 border-dashed bg-background' : 'text-white'}`}
      style={filled ? { background: color } : draft ? { borderColor: color } : undefined}
    >
      {/* Cała karta jest klikalna. Ikona „i” leży nad przyciskiem, bo przycisków nie wolno zagnieżdżać. */}
      <button
        type="button"
        onClick={() => open({ formatId, position, placement: p })}
        aria-label={`Pozycja ${position}: ${items.map((x) => producerById[x.producerId].name).join(', ')}`}
        className="absolute inset-0 rounded-lg"
      />
      <span className={`text-xs ${muted}`}>P{position}{conflict && ' · Kolizja'}</span>
      <strong className="max-w-full truncate text-sm font-semibold">{items.map((x) => producerById[x.producerId].name).join(' / ')}</strong>
      {!compact && (
        <>
          <span className={`max-w-full truncate text-xs ${muted}`}>{modelName(p) || c?.name}</span>
          <span className={`text-xs tabular-nums ${muted}`}>{formatShortDate(p.start)}–{formatShortDate(p.end)}{draft && ` · ${c.status}`}</span>
          {c && <PromotionTag promotion={c.promotion} inverted={filled} />}
        </>
      )}
    </div>
  )
}

function Section({ title, count, capacity, children, action }) {
  return (
    <Box title={title} aside={<span className="text-sm tabular-nums text-neutral-600">{count}/{capacity}{count >= capacity ? ' · brak wolnych pozycji' : ''}</span>}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">
        {children}
        {action}
      </div>
    </Box>
  )
}

export function HomepageView() {
  const { canEdit } = useAuth()
  const [date, setDate] = useState(todayIso())
  const [capacity, setCapacity] = useState({ new: 8, value: 8 })
  const [top3Class, setTop3Class] = useState('Premium')
  const [top3Season, setTop3Season] = useState('Zimowe')
  const [campaign, setCampaign] = useState(null)
  const [slot, setSlot] = useState(null)
  const placements = useStore((s) => s.placements)
  const active = activeOn(date, placements)
  const half = HALVES[+date.slice(5, 7) <= 6 ? 0 : 1]
  const open = ({ formatId, position, placement }) => {
    if (placement?.campaignId) setCampaign(campaignById[placement.campaignId])
    else setSlot({ formatId, position, placement, start: `${date.slice(0, 4)}-${half.from}`, end: `${date.slice(0, 4)}-${half.to}` })
  }

  const at = (formatId, position, extra = {}) =>
    active.filter((p) => p.formatId === formatId && p.position === position && Object.entries(extra).every(([k, v]) => p[k] === v))
  const occupied = (formatId, extra = {}) =>
    new Set(active.filter((p) => p.formatId === formatId && p.position != null && Object.entries(extra).every(([k, v]) => p[k] === v)).map(laneKey)).size

  const carousel = (formatId, title, cap, extendable) => (
    <Section
      title={title}
      count={occupied(formatId)}
      capacity={cap}
      action={
        !canEdit ? null : extendable ? (
          <button type="button" onClick={() => setCapacity((c) => ({ ...c, [formatId]: c[formatId] + 1 }))} className="min-h-28 rounded-lg border border-dashed border-neutral-400 text-sm text-neutral-700">
            + Dodaj pozycję
          </button>
        ) : (
          <button type="button" disabled title="Branding ma maksymalnie 8 pozycji." className="min-h-28 cursor-not-allowed rounded-lg border border-dashed border-neutral-300 text-sm text-neutral-400">
            + Dodaj pozycję
            <span className="block text-xs">maks. 8 pozycji</span>
          </button>
        )
      }
    >
      {Array.from({ length: cap }, (_, i) => (
        <Pad key={i} formatId={formatId} position={i + 1} items={at(formatId, i + 1)} />
      ))}
    </Section>
  )

  const badges = active.filter((p) => p.formatId === 'badge')
  const unplaced = active.filter((p) => p.formatId !== 'badge' && p.position == null)

  return (
    <>
      <PageTitle title="Strona główna">
        <div className="flex items-center gap-2">
          <Button variant="outline" aria-label="Poprzedni dzień" onClick={() => setDate(addDays(date, -1))}>←</Button>
          <DatePicker aria-label="Dzień" className="w-auto" value={date} onChange={setDate} />
          <Button variant="outline" aria-label="Następny dzień" onClick={() => setDate(addDays(date, 1))}>→</Button>
          <Button variant="ghost" onClick={() => setDate(todayIso())}>Dziś</Button>
        </div>
      </PageTitle>
      <p className="-mt-4 mb-6 text-sm text-neutral-600">Stan strony głównej na {formatDate(date)}.</p>

      <OpenContext.Provider value={open}>
      <div className="grid gap-6">
        {carousel('branding', label('branding'), 8, false)}
        <Box title={label('badge')} aside={<span className="text-sm text-neutral-600">{badges.length} kampanii</span>}>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => open({ formatId: 'badge', placement: b })} className="rounded-full border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-50">
                  <ProducerDot id={b.producerId} />
                  {producerById[b.producerId].name}
                </button>
              </li>
            ))}
          </ul>
        </Box>

        <Box title={label('top3')} aside={<span className="text-sm text-neutral-600">9 rankingów × 3 pozycje</span>}>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] table-fixed border-separate border-spacing-2 text-sm">
              <thead>
                <tr>
                  <th className="w-28" />
                  {TOP3_CLASSES.map((cls) => (
                    <th key={cls} className="text-left font-medium">{cls}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOP3_SEASONS.map((season) => (
                  <tr key={season}>
                    <th className="text-left align-top font-medium">{season}</th>
                    {TOP3_CLASSES.map((cls) => (
                      <td key={cls} className="align-top">
                        <div className="mb-1 text-xs tabular-nums text-neutral-500">{occupied('top3', { top3Class: cls, top3Season: season })}/3</div>
                        <div className="grid grid-cols-3 gap-1">
                          {[1, 2, 3].map((pos) => (
                            <Pad key={pos} compact formatId="top3" position={pos} items={at('top3', pos, { top3Class: cls, top3Season: season })} />
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            <Segmented label="Klasa" options={TOP3_CLASSES.map((v) => ({ value: v, label: v }))} value={top3Class} onChange={setTop3Class} />
            <Segmented label="Sezon" options={TOP3_SEASONS.map((v) => ({ value: v, label: v }))} value={top3Season} onChange={setTop3Season} />
            <div className="text-xs tabular-nums text-neutral-500">{occupied('top3', { top3Class, top3Season })}/3</div>
            <div className="grid gap-3">
              {[1, 2, 3].map((pos) => (
                <Pad key={pos} formatId="top3" position={pos} items={at('top3', pos, { top3Class, top3Season })} />
              ))}
            </div>
          </div>
        </Box>

        {carousel('new', label('new'), capacity.new, true)}
        {carousel('value', label('value'), capacity.value, true)}
        <Box title="Do rozmieszczenia" aside={<span className="text-sm text-neutral-600">{unplaced.length}</span>}>
          {unplaced.length === 0 ? (
            <p className="text-sm text-neutral-600">Wszystkie rezerwacje w tym dniu mają pozycję.</p>
          ) : (
            <ul className="grid gap-2">
              {unplaced.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-md border border-neutral-300 p-3 text-sm">
                  <span className="mr-auto">
                    <strong className="font-medium">{producerById[p.producerId].name}</strong> · {placementLabel(p)} · {formatShortDate(p.start)}–{formatShortDate(p.end)}
                  </span>
                  {canEdit && <Button variant="outline">Przypisz pozycję</Button>}
                </li>
              ))}
            </ul>
          )}
        </Box>
      </div>
      </OpenContext.Provider>
      {campaign && <MediaPlanEditor campaign={campaign} onClose={() => setCampaign(null)} />}
      {slot && <SlotDialog key={`${slot.formatId}-${slot.position}`} slot={slot} onClose={() => setSlot(null)} />}
    </>
  )
}
