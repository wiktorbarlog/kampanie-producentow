import { useState } from 'react'
import { CreatableCombobox } from '@/components/CreatableCombobox'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field } from '@/components/ui-lofi'
import { formatLabel } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { activeProducers, modelName } from '@/lib/data'
import { addModel, removePlacement, savePlacement, useStore } from '@/lib/store'


/**
 * Pozycja w formatach „Nowe opony” i „Cena/jakość”: tylko producent i model opony.
 * slot = { formatId, position, placement?, start, end }. Nowa pozycja dostaje okres widoku (półrocze).
 */
export function SlotDialog({ slot, onClose }) {
  const { canEdit } = useAuth()
  const { producers, models } = useStore()
  const producerOptions = activeProducers(producers).map((p) => ({ value: p.id, label: p.name }))
  const existing = slot.placement
  const [producerId, setProducerId] = useState(existing?.producerId ?? '')
  const [model, setModel] = useState(existing ? modelName(existing) : '')
  const [error, setError] = useState('')
  const suggestions = models.filter((m) => m.producerId === producerId).map((m) => m.name)

  const save = () => {
    if (!producerId || !model.trim()) {
      setError('Wybierz producenta i wpisz model opony.')
      return
    }
    // Nowy model trafia do katalogu producenta (kompendium §9: ten sam wzorzec dodawania co przy producencie).
    const { model: known } = addModel(producerId, model)
    savePlacement({
      id: existing?.id ?? `s-${Date.now()}`,
      formatId: slot.formatId,
      position: slot.position,
      start: existing?.start ?? slot.start,
      end: existing?.end ?? slot.end,
      producerId,
      modelId: known.id,
    })
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-5 rounded-2xl p-7.5 sm:max-w-130 sm:p-10">
        <DialogHeader>
          <DialogTitle>{formatLabel(slot.formatId)} · pozycja {slot.position}</DialogTitle>
        </DialogHeader>
        <form id="slot-form" className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save() }}>
          <fieldset disabled={!canEdit} className="contents">
            <Field label="Producent">
              <SelectField placeholder="Wybierz producenta…" value={producerId} onChange={(v) => { setProducerId(v); setError('') }} options={producerOptions} />
            </Field>
            <Field label="Model opony (bieżnik)">
              <CreatableCombobox value={model} onChange={(v) => { setModel(v); setError('') }} options={suggestions} placeholder="np. Nebula Core" addLabel="Dodaj model" />
            </Field>
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </form>
        {canEdit && (
          <DialogFooter>
            {existing && (
              <Button variant="outline" className="sm:mr-auto" onClick={() => { removePlacement(existing.id); onClose() }}>
                Zwolnij pozycję
              </Button>
            )}
            <Button type="submit" form="slot-form">Zapisz</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
