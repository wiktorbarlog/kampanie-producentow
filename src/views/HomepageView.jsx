import { useState } from 'react'
import { MediaPlanEditor } from '@/components/MediaPlanEditor'
import { AddSlotPad, SlotGrid, SlotPad } from '@/components/SlotPads'
import { producerFill } from '@/components/ProducerChip'
import { Segmented } from '@/components/Segmented'
import { SlotDialog } from '@/components/SlotDialog'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/DatePicker'
import { Box, PageTitle } from '@/components/ui-lofi'
import { FORMATS, HALVES, TOP3_CLASSES, TOP3_SEASONS } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { activeOn, campaignById, laneKey, placementLabel, producerById } from '@/lib/data'
import { addDays, formatDate, formatShortDate, todayIso } from '@/lib/format'
import { useStore } from '@/lib/store'

const label = (id) => FORMATS.find((f) => f.id === id).label

function Section({ title, count, capacity, children }) {
  return (
    <Box title={title} aside={<span className="font-mono text-num text-muted-foreground">{count}/{capacity}{count >= capacity ? ' · brak wolnych pozycji' : ''}</span>}>
      <SlotGrid>{children}</SlotGrid>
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

  // Pad otwiera szczegóły nad stroną. Wolny pad: przypisanie działa w prostych formatach (producent + model).
  const padOpen = (formatId) => ({ position, placement }) => {
    if (placement || FORMATS.find((f) => f.id === formatId)?.simple) open({ formatId, position, placement })
  }
  const pad = (formatId, position, items, compact = false) => (
    <SlotPad key={position} position={position} items={items} compact={compact} canAssign={canEdit} onOpen={padOpen(formatId)} />
  )

  const carousel = (formatId, title, cap, extendable) => (
    <Section title={title} count={occupied(formatId)} capacity={cap}>
      {Array.from({ length: cap }, (_, i) => pad(formatId, i + 1, at(formatId, i + 1)))}
      {canEdit && (
        <AddSlotPad
          extendable={extendable}
          onAdd={() => setCapacity((c) => ({ ...c, [formatId]: c[formatId] + 1 }))}
          limitHint="Branding ma maksymalnie 8 pozycji."
        />
      )}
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
      <p className="-mt-4 mb-6 text-sm text-muted-foreground">Stan strony głównej na {formatDate(date)}.</p>

      <div className="grid gap-6">
        {carousel('branding', label('branding'), 8, false)}
        <Box title={label('badge')} aside={<span className="font-mono text-num text-muted-foreground">{badges.length} kampanii</span>}>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => open({ formatId: 'badge', placement: b })} className="rounded-full px-3 py-1 text-sm font-medium hover:opacity-90" style={producerFill(b.producerId)}>
                  {producerById[b.producerId].name}
                </button>
              </li>
            ))}
          </ul>
        </Box>

        <Box title={label('top3')} aside={<span className="text-sm text-muted-foreground">9 rankingów × 3 pozycje</span>}>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-180 table-fixed border-separate border-spacing-2 text-sm">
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
                        <div className="mb-1 font-mono text-num text-muted-foreground">{occupied('top3', { top3Class: cls, top3Season: season })}/3</div>
                        <div className="grid grid-cols-3 gap-1">
                          {[1, 2, 3].map((pos) => (
                            pad('top3', pos, at('top3', pos, { top3Class: cls, top3Season: season }), true)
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
            <div className="font-mono text-num text-muted-foreground">{occupied('top3', { top3Class, top3Season })}/3</div>
            <div className="grid gap-3">
              {[1, 2, 3].map((pos) => (
                pad('top3', pos, at('top3', pos, { top3Class, top3Season }))
              ))}
            </div>
          </div>
        </Box>

        {carousel('new', label('new'), capacity.new, true)}
        {carousel('value', label('value'), capacity.value, true)}
        <Box title="Do rozmieszczenia" aside={<span className="font-mono text-num text-muted-foreground">{unplaced.length}</span>}>
          {unplaced.length === 0 ? (
            <p className="text-sm text-muted-foreground">Wszystkie rezerwacje w tym dniu mają pozycję.</p>
          ) : (
            <ul className="grid gap-2">
              {unplaced.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-background p-3 text-sm">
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
      {campaign && <MediaPlanEditor campaign={campaign} onClose={() => setCampaign(null)} />}
      {slot && <SlotDialog key={`${slot.formatId}-${slot.position}`} slot={slot} onClose={() => setSlot(null)} />}
    </>
  )
}
