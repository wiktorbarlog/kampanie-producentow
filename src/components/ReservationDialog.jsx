import { useState } from 'react'
import { toast } from 'sonner'
import { DatePicker } from '@/components/DatePicker'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field } from '@/components/ui-lofi'
import { TOP3_CLASSES, TOP3_SEASONS, formatLabel } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { activeProducers, campaignById, conflictsFor, producerById } from '@/lib/data'
import { formatShortDate } from '@/lib/format'
import { badgeRequiredBy, removePlacement, restorePlacements, savePlacement, useStore } from '@/lib/store'

const CAPACITY = { branding: 8, top3: 3 }
const FORMAT_OPTIONS = ['branding', 'top3', 'badge'].map((id) => ({ value: id, label: formatLabel(id) }))

/** Toast z „Cofnij” po zwolnieniu lub usunięciu rezerwacji (kompendium §12.8 pkt 4). */
export function undoToast(message, snapshot) {
  toast(message, { duration: 5000, action: { label: 'Cofnij', onClick: () => restorePlacements(snapshot) } })
}

/**
 * Rezerwacja formatu Branding, TOP 3 albo Oznaczenie (kompendium §6, §12.2).
 * initial: istniejąca rezerwacja albo szkic { campaignId?, formatId?, position?, top3Class?, top3Season?, start?, end? }.
 * lock: które pola są ustalone z miejsca, z którego otwieramy (kampania, format, pozycja).
 */
export function ReservationDialog({ initial, lock = {}, onClose, onOpenCampaign }) {
  const { canEdit } = useAuth()
  const { campaigns, placements, producers } = useStore()
  const [p, setP] = useState(() => {
    const c = campaignById[initial.campaignId]
    const cls = initial.top3Class ?? producerById[c?.producerId]?.segment ?? 'Premium'
    return { position: null, start: c?.start ?? '', end: c?.end ?? '', ...initial, top3Class: cls || 'Premium', top3Season: initial.top3Season ?? 'Zimowe' }
  })
  const [error, setError] = useState('')
  const isNew = !p.id
  const campaign = campaignById[p.campaignId]
  const [producerId, setProducerId] = useState(campaign?.producerId ?? '')
  const set = (patch) => {
    setP((x) => ({ ...x, ...patch }))
    setError('')
  }

  // Najpierw producent, potem jego kampania (bez modelu: kompendium D-27).
  const live = campaigns.filter((c) => c.status !== 'Odrzucony')
  const producerOptions = activeProducers(producers)
    .filter((x) => live.some((c) => c.producerId === x.id))
    .map((x) => ({ value: x.id, label: x.name }))
  const campaignOptions = live
    .filter((c) => c.producerId === producerId)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((c) => ({ value: c.id, label: c.name }))
  const pickCampaign = (id) => {
    const c = campaignById[id]
    set({ campaignId: id, start: c.start, end: c.end, ...(lock.position ? {} : { top3Class: producerById[c.producerId]?.segment || p.top3Class }) })
  }
  const pickProducer = (id) => {
    setProducerId(id)
    const own = live.filter((c) => c.producerId === id)
    if (own.length === 1) pickCampaign(own[0].id)
    else set({ campaignId: undefined })
  }

  // Pozycje z opisem zajętości w wybranych datach (§12.8 pkt 1).
  const occupant = (pos) => {
    if (!p.start || !p.end) return null
    const other = conflictsFor({ ...p, position: pos }, placements)[0]
    return other ? `${producerById[other.producerId]?.name} do ${formatShortDate(other.end)}` : null
  }
  const positionOptions = [
    { value: 'null', label: 'Do rozmieszczenia' },
    ...Array.from({ length: CAPACITY[p.formatId] ?? 0 }, (_, i) => {
      const who = occupant(i + 1)
      return { value: String(i + 1), label: `${i + 1}${who ? ` · zajęta: ${who}` : ' · wolna'}` }
    }),
  ]

  const collisions = p.formatId !== 'badge' && p.start && p.end ? conflictsFor(p, placements) : []
  const outside = campaign && p.start && p.end && (p.start < campaign.start || p.end > campaign.end)
  const required = !isNew && p.formatId === 'badge' ? badgeRequiredBy(p) : null

  const save = () => {
    if (!producerId && !lock.campaign) return setError('Wybierz producenta.')
    if (!p.campaignId) return setError('Wybierz kampanię.')
    if (!p.formatId) return setError('Wybierz format.')
    if (!p.start || !p.end) return setError('Podaj daty rezerwacji.')
    if (p.end < p.start) return setError('Koniec rezerwacji jest przed startem.')
    const clean = { ...p, producerId: campaign.producerId }
    delete clean.modelId
    if (clean.formatId !== 'top3') {
      delete clean.top3Class
      delete clean.top3Season
    }
    if (clean.formatId === 'badge') clean.position = null
    // Przypisanie z padu: jeśli kampania ma już rezerwację tego formatu „do rozmieszczenia”, dostaje ona pozycję.
    if (isNew && clean.position != null) {
      const waiting = placements.find(
        (x) => x.campaignId === clean.campaignId && x.formatId === clean.formatId && x.position == null && (clean.formatId !== 'top3' || (x.top3Class === clean.top3Class && x.top3Season === clean.top3Season)),
      )
      if (waiting) clean.id = waiting.id
    }
    savePlacement(clean)
    toast(collisions.length ? 'Zapisano rezerwację z kolizją' : 'Zapisano rezerwację')
    onClose()
  }

  const release = () => {
    const before = placements.filter((x) => x.id === p.id)
    savePlacement({ ...p, position: null })
    undoToast('Zwolniono pozycję', before)
    onClose()
  }

  const remove = () => {
    const res = removePlacement(p.id)
    if (res.error) return setError(res.error)
    undoToast('Usunięto rezerwację', res.removed)
    onClose()
  }

  const ranking = p.formatId === 'top3' ? ` · ${p.top3Class} · ${p.top3Season}` : ''
  const title = isNew && !lock.format ? 'Zarezerwuj format' : `${formatLabel(p.formatId)}${ranking}${p.position ? ` · pozycja ${p.position}` : ''}`

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-5 rounded-2xl p-7.5 sm:max-w-130 sm:p-10">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form id="reservation-form" className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save() }}>
          <fieldset disabled={!canEdit} className="contents">
            {lock.campaign ? (
              campaign && <p className="text-sm sm:col-span-2"><span className="text-muted-foreground">Kampania: </span>{campaign.name}</p>
            ) : (
              <>
                <Field label="Producent">
                  <SelectField placeholder="Wybierz producenta…" value={producerId} options={producerOptions} onChange={pickProducer} />
                </Field>
                <Field label="Kampania">
                  <SelectField
                    placeholder={producerId ? 'Wybierz kampanię…' : 'Najpierw wybierz producenta'}
                    disabled={!producerId}
                    value={p.campaignId ?? ''}
                    options={campaignOptions}
                    onChange={pickCampaign}
                  />
                </Field>
              </>
            )}
            {!lock.format && (
              <div className="sm:col-span-2">
                <Field label="Format">
                  <SelectField placeholder="Wybierz format…" value={p.formatId ?? ''} options={FORMAT_OPTIONS} onChange={(v) => set({ formatId: v, position: null })} />
                </Field>
              </div>
            )}
            {p.formatId === 'top3' && !lock.position && (
              <>
                <Field label="Klasa"><SelectField value={p.top3Class} options={TOP3_CLASSES} onChange={(v) => set({ top3Class: v })} /></Field>
                <Field label="Sezon"><SelectField value={p.top3Season} options={TOP3_SEASONS} onChange={(v) => set({ top3Season: v })} /></Field>
              </>
            )}
            {p.formatId && p.formatId !== 'badge' && !lock.position && (
              <div className="sm:col-span-2">
                <Field label="Pozycja">
                  <SelectField value={String(p.position ?? 'null')} options={positionOptions} onChange={(v) => set({ position: v === 'null' ? null : +v })} />
                </Field>
              </div>
            )}
            <Field label="Od"><DatePicker value={p.start} onChange={(v) => set({ start: v })} /></Field>
            <Field label="Do"><DatePicker value={p.end} onChange={(v) => set({ end: v })} /></Field>
          </fieldset>
          <div className="grid gap-2 sm:col-span-2">
            {collisions.map((x) => (
              <p key={x.id} role="status" className="rounded-lg bg-conflict px-[15px] py-2.5 text-sm text-conflict-foreground">
                Pozycja {p.position} jest zajęta przez {producerById[x.producerId]?.name} w dniach {formatShortDate(x.start)}–{formatShortDate(x.end)}. Zapis utworzy kolizję.
              </p>
            ))}
            {outside && <p role="status" className="rounded-lg bg-invoice-pending px-[15px] py-2.5 text-sm text-invoice-pending-foreground">Rezerwacja wykracza poza daty kampanii.</p>}
            {required && <p className="text-caption text-muted-foreground">Oznaczenie (wymagane przez {formatLabel(required)}). Nie można go usunąć, dopóki istnieje rezerwacja na stronie głównej.</p>}
            {error && <p role="alert" className="text-sm text-phase-warn-foreground">{error}</p>}
          </div>
        </form>
        <DialogFooter className="flex-wrap gap-2">
          {onOpenCampaign && p.campaignId && (
            <Button variant="ghost" className="sm:mr-auto" onClick={() => onOpenCampaign(p.campaignId)}>Otwórz media plan</Button>
          )}
          {canEdit && !isNew && p.position != null && <Button variant="outline" onClick={release}>Zwolnij pozycję</Button>}
          {canEdit && !isNew && <Button variant="outline" onClick={remove}>Usuń rezerwację</Button>}
          {canEdit && <Button type="submit" form="reservation-form">{collisions.length ? 'Zapisz mimo kolizji' : 'Zapisz'}</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
